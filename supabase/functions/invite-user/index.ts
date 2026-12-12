import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED_EMAILS = new Set([
  "thawfeeknaziff1@gmail.com",
  "nuranaz77@gmail.com",
  "tnaziff2005@gmail.com",
  "naziff2005@gmail.com",
]);

function normalizeEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function jsonResponse(status: number, body: Record<string, unknown>, corsOrigin: string | null) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (corsOrigin) {
    headers.set("Access-Control-Allow-Origin", corsOrigin);
    headers.set("Vary", "Origin");
    headers.set("Access-Control-Allow-Headers", "authorization, content-type, idempotency-key");
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function safeIdempotencyKey(value: string | null) {
  if (!value) return null;
  return /^[A-Za-z0-9_-]{16,128}$/.test(value) ? value : null;
}

Deno.serve(async (request) => {
  const requestOrigin = request.headers.get("origin");
  const allowedOrigin = Deno.env.get("INVITE_ALLOWED_ORIGIN");
  const corsOrigin = requestOrigin && allowedOrigin && requestOrigin === allowedOrigin
    ? requestOrigin
    : null;
  if (request.method === "OPTIONS") {
    return jsonResponse(204, {}, corsOrigin);
  }
  if (request.method !== "POST") {
    return jsonResponse(405, { error: "method_not_allowed" }, corsOrigin);
  }

  const authorization = request.headers.get("authorization") || "";
  const jwt = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!jwt) return jsonResponse(401, { error: "authentication_required" }, corsOrigin);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(503, { error: "service_unavailable" }, corsOrigin);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerError } = await admin.auth.getUser(jwt);
  const caller = callerData?.user;
  if (callerError || !caller) {
    return jsonResponse(401, { error: "authentication_required" }, corsOrigin);
  }

  const { data: adminRow, error: adminError } = await admin
    .from("app_admins")
    .select("user_id")
    .eq("user_id", caller.id)
    .maybeSingle();
  if (adminError || !adminRow) {
    return jsonResponse(403, { error: "forbidden" }, corsOrigin);
  }
  const { data: rateAllowed, error: rateError } = await admin.rpc(
    "consume_invitation_rate_limit",
    { p_caller_id: caller.id, p_limit: 5, p_window_seconds: 600 },
  );
  if (rateError || rateAllowed !== true) {
    if (rateError) return jsonResponse(503, { error: "rate_limit_unavailable" }, corsOrigin);
    return jsonResponse(429, { error: "rate_limited" }, corsOrigin);
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return jsonResponse(415, { error: "unsupported_media_type" }, corsOrigin);
  }
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (contentLength > 4096) {
    return jsonResponse(413, { error: "payload_too_large" }, corsOrigin);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: "invalid_request" }, corsOrigin);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return jsonResponse(400, { error: "invalid_request" }, corsOrigin);
  }
  const keys = Object.keys(body as Record<string, unknown>);
  if (keys.length !== 1 || keys[0] !== "email") {
    return jsonResponse(400, { error: "invalid_request" }, corsOrigin);
  }
  const email = normalizeEmail((body as Record<string, unknown>).email);
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return jsonResponse(400, { error: "invalid_email" }, corsOrigin);
  }
  if (!ALLOWED_EMAILS.has(email)) {
    return jsonResponse(403, { error: "email_not_allowlisted" }, corsOrigin);
  }

  const idempotencyKey = safeIdempotencyKey(request.headers.get("Idempotency-Key"));
  if (!idempotencyKey) {
    return jsonResponse(400, { error: "idempotency_key_required" }, corsOrigin);
  }
  const attemptId = crypto.randomUUID();

  const { data: operationRows, error: operationError } = await admin.rpc(
    "begin_invitation_operation",
    {
      p_caller_id: caller.id,
      p_idempotency_key: idempotencyKey,
      p_email: email,
      p_attempt_id: attemptId,
      p_ttl_seconds: 86400,
    },
  );
  if (operationError || !Array.isArray(operationRows) || operationRows.length !== 1) {
    return jsonResponse(503, { error: "idempotency_unavailable" }, corsOrigin);
  }
  const operation = operationRows[0];
  if (operation.status === "completed") {
    return jsonResponse(
      operation.response_status || 200,
      operation.response_body || { status: "completed" },
      corsOrigin,
    );
  }
  if (operation.outcome !== "claimed") {
    return jsonResponse(409, { error: "invitation_operation_conflict" }, corsOrigin);
  }

  let existing = false;
  for (let page = 1; page <= 10000; page += 1) {
    const { data: usersResult, error: listError } = await admin.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (listError) {
      return jsonResponse(503, { error: "service_unavailable" }, corsOrigin);
    }
    const users = usersResult?.users || [];
    existing = users.some((user) => normalizeEmail(user.email) === email);
    if (existing) break;
    const nextPage = usersResult?.nextPage;
    if (typeof nextPage === "number") {
      if (nextPage <= page) break;
      if (nextPage !== page + 1) page = nextPage - 1;
      continue;
    }
    if (users.length === 0) break;
    if (users.length < 100) break;
  }
  if (existing) {
    const result = { status: 200, body: { status: "existing" } };
    await admin.rpc("complete_invitation_operation", {
      p_caller_id: caller.id,
      p_attempt_id: attemptId,
      p_idempotency_key: idempotencyKey,
      p_email: email,
      p_response_status: result.status,
      p_response_body: result.body,
    });
    return jsonResponse(result.status, result.body, corsOrigin);
  }

  const redirectTo = Deno.env.get("INVITE_REDIRECT_TO");
  const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
    ...(redirectTo ? { redirectTo } : {}),
  });
  if (inviteError) {
    await admin.rpc("complete_invitation_operation", {
      p_caller_id: caller.id,
      p_attempt_id: attemptId,
      p_idempotency_key: idempotencyKey,
      p_email: email,
      p_response_status: 503,
      p_response_body: { status: "failed" },
    });
    return jsonResponse(503, { error: "invitation_not_completed" }, corsOrigin);
  }

  const result = { status: 202, body: { status: "invited" } };
  await admin.rpc("complete_invitation_operation", {
    p_caller_id: caller.id,
    p_attempt_id: attemptId,
    p_idempotency_key: idempotencyKey,
    p_email: email,
    p_response_status: result.status,
    p_response_body: result.body,
  });
  return jsonResponse(result.status, result.body, corsOrigin);
});
