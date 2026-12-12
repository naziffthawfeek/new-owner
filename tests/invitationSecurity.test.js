import test from "node:test";
import assert from "node:assert/strict";

import {
  findExistingEmail,
  isSafeIdempotencyKey,
  resolveOperationClaim,
} from "../src/lib/invitationSecurity.js";

test("rejects unsafe idempotency keys", () => {
  assert.equal(isSafeIdempotencyKey("abcdefghijklmnop"), true);
  assert.equal(isSafeIdempotencyKey("short"), false);
  assert.equal(isSafeIdempotencyKey("contains spaces here"), false);
});

test("replays completed operation and blocks active operation", () => {
  assert.deepEqual(resolveOperationClaim({
    email: "nuranaz77@gmail.com",
    status: "completed",
    expires_at_ms: 5000,
    response_status: 202,
    response_body: { status: "invited" },
  }, "nuranaz77@gmail.com", 1000), {
    outcome: "completed",
    response_status: 202,
    response_body: { status: "invited" },
  });
  assert.deepEqual(resolveOperationClaim({
    email: "nuranaz77@gmail.com",
    status: "in_progress",
    expires_at_ms: 5000,
  }, "nuranaz77@gmail.com", 1000), { outcome: "in_progress" });
});

test("allows retry after failure or expiry and rejects email mismatch", () => {
  assert.deepEqual(resolveOperationClaim({
    email: "nuranaz77@gmail.com",
    status: "failed",
    expires_at_ms: 5000,
  }, "nuranaz77@gmail.com", 1000), { outcome: "claimed" });
  assert.deepEqual(resolveOperationClaim({
    email: "nuranaz77@gmail.com",
    status: "in_progress",
    expires_at_ms: 500,
  }, "nuranaz77@gmail.com", 1000), { outcome: "claimed" });
  assert.deepEqual(resolveOperationClaim({
    email: "nuranaz77@gmail.com",
    status: "completed",
    expires_at_ms: 5000,
  }, "tnaziff2005@gmail.com", 1000), { outcome: "conflict" });
});

test("finds duplicate email on first or later pages", async () => {
  const first = await findExistingEmail(async (page) => ({
    users: page === 1 ? [{ email: "NuranAz77@gmail.com" }] : [],
    pageSize: 100,
    nextPage: page === 1 ? 2 : null,
  }), "nuranaz77@gmail.com");
  assert.deepEqual(first, { found: true, page: 1 });

  const later = await findExistingEmail(async (page) => ({
    users: page === 2 ? [{ email: "tnaziff2005@gmail.com" }] : [],
    pageSize: 100,
    nextPage: page === 1 ? 2 : null,
  }), "tnaziff2005@gmail.com");
  assert.deepEqual(later, { found: true, page: 2 });
});

test("detects users beyond 1000 records and handles pagination errors", async () => {
  const beyond = await findExistingEmail(async (page) => ({
    users: page === 11 ? [{ email: "naziff2005@gmail.com" }] : [],
    pageSize: 100,
    nextPage: page < 11 ? page + 1 : null,
  }), "naziff2005@gmail.com");
  assert.deepEqual(beyond, { found: true, page: 11 });

  const error = await findExistingEmail(async () => ({
    error: "pagination_error",
  }), "nuranaz77@gmail.com");
  assert.deepEqual(error, { found: false, error: "pagination_error" });
});

test("returns no match for exhausted pagination", async () => {
  const result = await findExistingEmail(async (page) => ({
    users: [],
    pageSize: 100,
    nextPage: page < 2 ? page + 1 : null,
  }), "nuranaz77@gmail.com");
  assert.deepEqual(result, { found: false });
});
