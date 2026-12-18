import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { timingSafeEqual } from "node:crypto";
import test from "node:test";
import { AsyncLocalStorage } from "node:async_hooks";
import { createRequire } from "node:module";
import { defineRouting } from "next-intl/routing";
import * as keys from "@clerk/shared/keys";
import ts from "typescript";

// Next's server testing utilities expect this runtime global even outside Next.
globalThis.AsyncLocalStorage ??= AsyncLocalStorage;
const require = createRequire(import.meta.url);
const next = require("next/server");
const { unstable_doesMiddlewareMatch } = require("next/experimental/testing/server");
const endpoint = "/api/internal/auction-finalization";

const production = {
  QRBID_NOTIFICATION_WORKER_MODE: "live",
  NODE_ENV: "production",
  VERCEL: "1",
  VERCEL_ENV: "production",
  VERCEL_TARGET_ENV: "production",
};

const valid = {
  QRBID_APP_URL: "https://getqrbid.com/",
  NEXT_PUBLIC_SUPABASE_URL: "https://hylkwkpuwkpdvqczlkma.supabase.co",
  QRBID_WORKER_SECRET: "synthetic-worker",
  RESEND_API_KEY: "re_synthetic",
  SUPABASE_SECRET_KEY: "sb_secret_synthetic",
  CLERK_SECRET_KEY: "sk_live_synthetic",
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_live_" + Buffer.from("clerk.example.test$").toString("base64"),
};

// Load the actual TS modules with a private environment and no fallback to real services.
function load(file, env, imports, buildUrl = env.NEXT_PUBLIC_SUPABASE_URL) {
  const source = readFileSync(new URL("../lib/notifications/" + file, import.meta.url), "utf8");
  // Model Next.js build-time substitution only for direct references.
  const compiledSource = source.replaceAll(
    "process.env.NEXT_PUBLIC_SUPABASE_URL", () => JSON.stringify(buildUrl) ?? "undefined",
  );
  const { outputText } = ts.transpileModule(compiledSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  const resolve = (name) => {
    if (name === "server-only") return {};
    if (!Object.hasOwn(imports, name)) throw new Error("Unexpected dependency");
    return imports[name];
  };
  new Function("exports", "require", "process", "fetch", outputText)(
    exports, resolve, { env }, () => assert.fail("Unexpected fetch"),
  );
  return exports;
}

const template = load("../email/auction-result-email.ts", {}, {});

function fixture(overrides = {}, base = { ...production, ...valid }, buildUrl) {
  const events = [];
  const env = { ...base, ...overrides };
  const clientUrls = [];
  const config = load("worker-config.ts", env, { "@clerk/shared/keys": keys }, buildUrl);
  const supabase = load("../supabase/server.ts", env, {
    "@supabase/supabase-js": {
      createClient(url) {
        clientUrls.push(url);
        events.push("supabase");
        return {
          rpc(name, args) {
            events.push(name);
            if (name === "claim_notification_outbox") {
              assert.equal(args.p_limit, 10);
              return { data: [{ job_id: "fake" }] };
            }
            return { data: true };
          },
        };
      },
    },
  });
  const clerkUser = load("../clerk-user.ts", env, {
    "@clerk/nextjs/server": {
      clerkClient() {
        events.push("contact");
        return { users: { getUser: () => ({
          fullName: "Synthetic User",
          primaryEmailAddress: { emailAddress: "synthetic@example.test", verification: { status: "verified" } },
        }) } };
      },
    },
  });
  const worker = load("process-auction-outbox.ts", env, {
    "./worker-config": config,
    resend: {
      Resend: class {
        constructor() { events.push("resend"); }
        emails = { send: () => { events.push("send"); return { data: { id: "fake" } }; } };
      },
    },
    "@/lib/supabase/server": supabase,
    "@/lib/clerk-user": clerkUser,
    "@/lib/email/auction-result-email": {
      buildAuctionResultEmail(job, url) {
        events.push("render");
        if (env.QRBID_NOTIFICATION_WORKER_MODE !== "simulate") return {};
        const email = template.buildAuctionResultEmail(job, url);
        assert.match(email.text, /https:\/\/simulation.example.test\/sk\/my-bids/);
        assert.match(email.html, /QRBid simulation/);
        return email;
      },
    },
  });
  const route = load("../../app/api/internal/auction-finalization/route.ts", env, {
    "node:crypto": { timingSafeEqual },
    "@/lib/notifications/process-auction-outbox": worker,
  });
  const proxy = load("../../proxy.ts", env, {
    "next/server": next,
    "@/i18n/routing": load("../../i18n/routing.ts", env, { "next-intl/routing": { defineRouting } }),
    "next-intl/middleware": { default: () => () => {
      events.push("locale");
      return next.NextResponse.next();
    } },
    "@clerk/nextjs/server": {
      clerkMiddleware: (handler) => (request) => {
        events.push("clerk");
        return handler({ protect: ({ unauthenticatedUrl }) => events.push(unauthenticatedUrl) }, request);
      },
    },
  });
  function dispatch(path, secret, handle) {
    const request = new next.NextRequest(new URL(path, "https://local.example.test"), {
      method: handle ? "POST" : "GET",
      headers: secret ? { "x-qrbid-worker-secret": secret } : {},
    });
    if (unstable_doesMiddlewareMatch({ config: proxy.config, url: request.url })) {
      return proxy.default(request);
    }
    return handle?.(request);
  }
  const post = (secret, path = endpoint) => dispatch(path, secret, route.POST);
  return { events, clientUrls, run: worker.processAuctionNotificationOutbox, post, dispatch };
}

async function rejectsBeforeClaim(overrides, buildUrl) {
  const { events, run } = fixture(overrides, undefined, buildUrl);
  await assert.rejects(run(), (error) => {
    assert.equal(error.message, "Invalid notification worker configuration.");
    assert.doesNotMatch(error.stack, /synthetic|example\.test|sensitive/);
    return true;
  });
  assert.deepEqual(events, []);
}

for (const name of Object.keys(valid)) {
  test(name + " is required before claim", async () => {
    for (const value of [undefined, "", "   ", "sensitive\nvalue"]) {
      await rejectsBeforeClaim({ [name]: value });
    }
  });
}

test("malformed origins and credentials fail without exposing values", async () => {
  for (const name of ["QRBID_APP_URL", "NEXT_PUBLIC_SUPABASE_URL"]) {
    for (const value of ["https://", "http://example.test", "https://sensitive@example.test",
      "https://example.test/path", "https://example.test?sensitive", "https://example.test#sensitive"]) {
      await rejectsBeforeClaim({ [name]: value });
    }
  }
  for (const overrides of [
    { RESEND_API_KEY: "sensitive" },
    { RESEND_API_KEY: "re_" },
    { SUPABASE_SECRET_KEY: "sb_secret_" },
    { SUPABASE_SECRET_KEY: "legacy.jwt.synthetic" },
    { CLERK_SECRET_KEY: "sk_live_" },
    { SUPABASE_SECRET_KEY: "sb_publishable_sensitive" },
    { CLERK_SECRET_KEY: "sk_test_sensitive" },
    { NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: "pk_test_sensitive" },
  ]) await rejectsBeforeClaim(overrides);
});

const productionUrl = valid.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "");
const developmentUrl = "https://dev.example.test";

for (const [scenario, buildUrl, runtimeUrl] of [
  ["production build with development runtime", productionUrl, developmentUrl],
  ["development build with production runtime", developmentUrl, productionUrl],
  ["production build without runtime URL", productionUrl, undefined],
]) {
  test(scenario + " stops before any service call", async () => {
    await rejectsBeforeClaim({ NEXT_PUBLIC_SUPABASE_URL: runtimeUrl }, buildUrl);
  });
}

test("matching production origins pass the exact validated origin to Supabase", async () => {
  const { run, clientUrls } = fixture({ NEXT_PUBLIC_SUPABASE_URL: productionUrl + "/" },
    undefined, productionUrl);
  assert.equal((await run()).sent, 1);
  assert.deepEqual(clientUrls, [productionUrl]);
});

test("valid configuration prepares clients before claim and processes one mock job", async () => {
  const { events, run } = fixture();
  assert.deepEqual(await run(), { claimed: 1, permanentFailure: 0, retry: 0, sent: 1 });
  assert.deepEqual(events, ["resend", "supabase", "claim_notification_outbox", "contact",
    "render", "send", "mark_notification_outbox_sent"]);
});

test("disabled and invalid modes never initialize clients, even with live credentials", async () => {
  for (const base of [{}, { ...production, ...valid }]) {
    for (const mode of [undefined, "", " ", "disabled", "LIVE", "live ", "unknown"]) {
      const { post, events } = fixture({
        QRBID_WORKER_SECRET: valid.QRBID_WORKER_SECRET,
        QRBID_NOTIFICATION_WORKER_MODE: mode,
      }, base);
      const response = await post(valid.QRBID_WORKER_SECRET);
      assert.deepEqual(await response.json(), { mode: "disabled" });
      assert.deepEqual(events, []);
    }
  }
});

test("simulate renders only synthetic content without any service configuration", async () => {
  for (const base of [{}, { ...production, ...valid }]) {
    const { run, events } = fixture({ QRBID_NOTIFICATION_WORKER_MODE: "simulate" }, base);
    assert.deepEqual(await run(), { mode: "simulate", simulated: 1 });
    assert.deepEqual(events, ["render"]);
  }
});

test("all modes require authentication before configuration or rendering", async () => {
  for (const mode of ["disabled", "simulate", "live"]) {
    for (const secret of [undefined, "wrong", "synthetic-failed", valid.QRBID_WORKER_SECRET]) {
      const { post, events } = fixture({
        QRBID_NOTIFICATION_WORKER_MODE: mode,
        QRBID_WORKER_SECRET: secret === valid.QRBID_WORKER_SECRET ? undefined : valid.QRBID_WORKER_SECRET,
      });
      const response = await post(secret);
      assert.equal(response.status, 401);
      assert.deepEqual(await response.json(), { error: "Unauthorized" });
      assert.deepEqual(events, []);
    }
  }
});

test("live rejects local, preview, custom targets and mismatched services", async () => {
  for (const overrides of [
    { VERCEL: undefined, VERCEL_ENV: undefined, VERCEL_TARGET_ENV: undefined },
    { VERCEL: "0" },
    { VERCEL_ENV: "preview" },
    { VERCEL_TARGET_ENV: "staging" },
    { VERCEL_TARGET_ENV: undefined },
    { QRBID_APP_URL: "https://localhost" },
    { QRBID_APP_URL: "https://getqrbid.com.example.test" },
    { NEXT_PUBLIC_SUPABASE_URL: "https://cealdwrazwbfjygazsle.supabase.co" },
    { CLERK_SECRET_KEY: "sk_test_synthetic",
      NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: valid.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY.replace("pk_live_", "pk_test_") },
  ]) await rejectsBeforeClaim(overrides);
});

test("authenticated live POST returns only counters in simulated production", async () => {
  const { post, events } = fixture();
  const response = await post(valid.QRBID_WORKER_SECRET);
  assert.deepEqual(await response.json(), { claimed: 1, permanentFailure: 0, retry: 0, sent: 1 });
  assert.equal(events.filter((event) => event === "send").length, 1);
});

test("only the worker path skips Clerk, including query and canonicalized variants", async () => {
  for (const path of [endpoint, endpoint + "/", endpoint + "?test=1", endpoint + "/?test=1",
    "/api/internal/other/../auction-finalization"]) {
    for (const mode of ["disabled", "simulate"]) {
      const { post, events } = fixture({
        QRBID_NOTIFICATION_WORKER_MODE: mode, QRBID_WORKER_SECRET: valid.QRBID_WORKER_SECRET,
      }, {});
      const response = await post(valid.QRBID_WORKER_SECRET, path);
      assert.deepEqual(await response.json(), mode === "disabled" ? { mode } : { mode, simulated: 1 });
      assert.deepEqual(events, mode === "disabled" ? [] : ["render"]);
    }
  }
});

test("neighboring, nested, encoded and future API routes still use Clerk", async () => {
  for (const path of [endpoint + "-test", endpoint + "2", endpoint + "/child", endpoint + ".json",
    endpoint + "%2Fchild", "/api/internal/auction%2Dfinalization", "/api/internal/other",
    "/api/internal", "/api/future", "/trpc/example"]) {
    const { dispatch, events } = fixture();
    await dispatch(path);
    assert.deepEqual(events, ["clerk"], path);
  }
});

test("private pages retain localized Clerk protection and public redirects", async () => {
  for (const path of ["/sk/my-bids", "/en/my-auctions", "/sk/my-auctions/123/share"]) {
    const { dispatch, events } = fixture();
    await dispatch(path);
    const login = new URL("/" + path.split("/")[1] + "/sign-in", "https://local.example.test");
    login.searchParams.set("redirect_url", path);
    assert.deepEqual(events, ["clerk", login.href, "locale"]);
  }
  const { dispatch, events } = fixture();
  const response = await dispatch("/help?q=1");
  assert.equal(response.headers.get("location"), "https://local.example.test/en/help?q=1");
  assert.deepEqual(events, ["clerk"]);
});

test("authenticated preview POST cannot reach the outbox in live mode", async () => {
  const { post, events } = fixture({ VERCEL_ENV: "preview" });
  await assert.rejects(post(valid.QRBID_WORKER_SECRET), /Invalid notification worker configuration/);
  assert.deepEqual(events, []);
});

test("opaque provider suffixes are not restricted to an invented alphabet", async () => {
  const { run } = fixture({ RESEND_API_KEY: "re_synthetic.test", SUPABASE_SECRET_KEY: "sb_secret_fake.test" });
  assert.equal((await run()).sent, 1);
});
