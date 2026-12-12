export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isSafeIdempotencyKey(value) {
  return typeof value === "string"
    && /^[A-Za-z0-9_-]{16,128}$/.test(value);
}

export function resolveOperationClaim(operation, email, nowMs = Date.now()) {
  const normalizedEmail = normalizeEmail(email);
  if (!operation) return { outcome: "claimed" };
  if (normalizeEmail(operation.email) !== normalizedEmail) {
    return { outcome: "conflict" };
  }
  if (operation.status === "completed" && operation.expires_at_ms > nowMs) {
    return {
      outcome: "completed",
      response_status: operation.response_status,
      response_body: operation.response_body,
    };
  }
  if (operation.status === "in_progress" && operation.expires_at_ms > nowMs) {
    return { outcome: "in_progress" };
  }
  return { outcome: "claimed" };
}

export async function findExistingEmail(fetchPage, email, maxPages = 10000) {
  const normalized = normalizeEmail(email);
  if (!normalized) return { found: false, error: "invalid_email" };

  for (let page = 1; page <= maxPages; page += 1) {
    const result = await fetchPage(page);
    if (result.error) return { found: false, error: "pagination_error" };

    const users = Array.isArray(result.users) ? result.users : [];
    if (users.some((user) => normalizeEmail(user?.email) === normalized)) {
      return { found: true, page };
    }

    if (typeof result.nextPage === "number") {
      if (result.nextPage <= page) break;
      page = result.nextPage - 1;
      continue;
    }
    if (users.length === 0 || (typeof result.pageSize === "number" && users.length < result.pageSize)) {
      break;
    }
  }
  return { found: false };
}
