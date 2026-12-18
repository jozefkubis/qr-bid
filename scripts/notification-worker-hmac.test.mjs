import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync(new URL("../lib/notifications/worker-hmac.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const moduleExports = {};
new Function("exports", "require", outputText)(moduleExports, (name) => {
  if (name === "server-only") return {};
  assert.equal(name, "node:crypto");
  return crypto;
});
const { verifyWorkerHmac } = moduleExports;

const time = 1797595200;
const id = "11111111-2222-4333-8444-555555555555";
const secret = "synthetic-test-key";
// Independently calculated with Python hmac.digest over the six literal UTF-8 lines.
const vector = "v1=4ea45a46f180131096334407a0e576c38f9d59e5e92c6c3ec51e95fe2b7e34b8";
const target = "/api/internal/auction-finalization";

function fixture(overrides = {}, key = secret) {
  const values = { method: "POST", target, timestamp: String(time), id, body: "{}", ...overrides };
  const message = ["v1", values.method, values.target, values.timestamp, values.id, values.body].join("\n");
  const signature = "v1=" + crypto.createHmac("sha256", key).update(message).digest("hex");
  const headers = new Headers({
    "x-qrbid-worker-timestamp": values.timestamp,
    "x-qrbid-worker-request-id": values.id,
    "x-qrbid-worker-signature": overrides.signature ?? signature,
  });
  return { method: values.method, target: values.target, headers, body: Buffer.from(values.body) };
}

test("independent v1 vector is valid, freshness alone allows reuse", () => {
  const request = fixture({ signature: vector });
  assert.equal(verifyWorkerHmac(request, secret, time), true);
  assert.equal(verifyWorkerHmac(request, secret, time + 1), true);
});

test("wrong digest, changed signed fields and wrong key fail", () => {
  for (const change of [{ signature: "v1=" + "0".repeat(64) },
    { timestamp: String(time + 1) }, { id: id.replace(/^1/, "2") }]) {
    assert.equal(verifyWorkerHmac(fixture({ signature: vector, ...change }), secret, time), false);
  }
  assert.equal(verifyWorkerHmac(fixture(), "wrong", time), false);
});

test("reject absent or blank secrets even if signed with an empty or whitespace key", () => {
  for (const key of [undefined, null, "", " ", "\t\n"]) {
    assert.equal(verifyWorkerHmac(fixture({}, key ?? ""), key, time), false);
  }
});

test("UTF-8 secret bytes are preserved", () => {
  const key = " skúška ";
  assert.equal(verifyWorkerHmac(fixture({}, key), key, time), true);
});

test("reject missing and duplicate headers", () => {
  for (const name of fixture().headers.keys()) {
    const request = fixture();
    request.headers.append(name, request.headers.get(name));
    assert.equal(verifyWorkerHmac(request, secret, time), false);
    request.headers.delete(name);
    assert.equal(verifyWorkerHmac(request, secret, time), false);
  }
});

test("reject noncanonical signatures before hex decoding", () => {
  for (const signature of ["", vector.slice(3), vector.slice(0, -1), vector + "00",
    vector.replace("v1", "v2"), vector.replace("a", "A"), vector.slice(0, -1) + "z"]) {
    assert.equal(verifyWorkerHmac(fixture({ signature }), secret, time), false);
  }
});

test("reject correctly signed malformed timestamps", () => {
  for (const timestamp of ["", "NaN", "-1", "+" + time, "0" + time, time + ".0",
    time + "e0", time + "000", "9007199254740992"]) {
    assert.equal(verifyWorkerHmac(fixture({ timestamp }), secret, time), false);
  }
});

test("require canonical lowercase UUID v4 and RFC variant", () => {
  for (const value of ["", "invalid", "A" + id.slice(1), id.replace("-4", "-3"), id.replace("-8", "-7")]) {
    assert.equal(verifyWorkerHmac(fixture({ id: value }), secret, time), false);
  }
});

test("reject even correctly signed alternate methods, targets and raw bodies", () => {
  for (const change of [{ method: "GET" }, { target: target + "/" }, { target: target + "?a=1" },
    ...["", " { }", "{ }", "{} ", "{}\n", "\uFEFF{}", "[]"].map((body) => ({ body }))]) {
    assert.equal(verifyWorkerHmac(fixture(change), secret, time), false);
  }
});

for (const [age, valid] of [[301, false], [300, true], [-30, true], [-31, false]]) {
  test("request age " + age + " seconds", () => {
    assert.equal(verifyWorkerHmac(fixture({ signature: vector }), secret, time + age), valid);
  });
}
