import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

type WorkerRequest = {
  method: string;
  // Include any query string so that an unexpected query cannot be ignored.
  target: string;
  headers: Headers;
  body: Uint8Array;
};

const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

// Verifies authenticity and freshness only. The caller must atomically consume the ID.
export function verifyWorkerHmac(
  request: WorkerRequest,
  secret: string | null | undefined,
  nowSeconds = Math.floor(Date.now() / 1000),
): boolean {
  if (typeof secret !== "string" || !secret.trim()) return false;
  if (!Number.isSafeInteger(nowSeconds) || nowSeconds < 0) return false;

  const { method, target, headers, body } = request;
  if (method !== "POST" || target !== "/api/internal/auction-finalization") return false;
  // Check raw bytes before decoding to exclude a BOM or JSON whitespace.
  if (body?.length !== 2 || body[0] !== 0x7b || body[1] !== 0x7d) return false;

  const timestamp = headers.get("x-qrbid-worker-timestamp");
  const requestId = headers.get("x-qrbid-worker-request-id");
  const signature = headers.get("x-qrbid-worker-signature");
  if (!timestamp || !/^(0|[1-9][0-9]{0,15})$/.test(timestamp)) return false;
  if (!requestId || !uuidV4.test(requestId)) return false;
  if (!signature || signature.length !== 67 || !/^v1=[0-9a-f]{64}$/.test(signature)) return false;

  const seconds = Number(timestamp);
  if (!Number.isSafeInteger(seconds) || seconds < nowSeconds - 300 || seconds > nowSeconds + 30) {
    return false;
  }

  const message = ["v1", method, target, timestamp, requestId, "{}"].join("\n");
  const expected = createHmac("sha256", secret).update(message, "utf8").digest();
  return timingSafeEqual(expected, Buffer.from(signature.slice(3), "hex"));
}
