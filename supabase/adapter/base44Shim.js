// ============================================================================
// Reference adapter: a Base44-shaped API on top of Supabase.
//
// This file is NOT used by the app while it still runs on Base44. It exists so
// the self-hosted build can keep most of its 58 Base44-touching files unchanged:
// copy it to src/api/base44Client.js and the pages that call
//   base44.entities.X.filter/create/update/delete/subscribe
//   base44.auth.*
//   base44.integrations.Core.UploadPrivateFile / CreateFileSignedUrl
// keep working with the Supabase tables and auth.
//
// Adapt and test it on your own host. Calls it cannot cover are marked TODO and
// throw a clear error instead of failing silently.
// ============================================================================
import { supabase } from "@/lib/supabaseClient.js";

const TABLES = {
  BusinessListing: "business_listings",
  InvestmentOpportunity: "investment_opportunities",
  Inquiry: "inquiries",
  Message: "messages",
  InvestmentInquiry: "investment_inquiries",
  InvestmentDocument: "investment_documents",
  SavedListing: "saved_listings",
  Report: "reports",
  Notification: "notifications",
  PolicyAcceptance: "policy_acceptances",
  PublicProfile: "public_profiles",
  VerificationRequest: "verification_requests",
  Category: "categories",
  PlatformSetting: "platform_settings",
  User: "profiles",
};

const PUBLIC_BUCKET = "listing-photos";
const AVATAR_BUCKET = "avatars";
const PRIVATE_BUCKET = "private-documents";

const nowIso = () => new Date().toISOString();
const newId = () =>
  globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  return data?.session?.user?.id ?? null;
}

// --- Base44 (Mongo-style) filters -> Supabase query builder -----------------
function applyClause(builder, key, value) {
  if (value === null || value === undefined) return builder.is(key, null);
  if (Array.isArray(value)) return builder.in(key, value);
  if (typeof value !== "object") return builder.eq(key, value);

  let next = builder;
  if ("$in" in value) next = next.in(key, value.$in);
  if ("$nin" in value) next = next.not(key, "in", `(${value.$nin.join(",")})`);
  if ("$ne" in value) next = next.neq(key, value.$ne);
  if ("$gt" in value) next = next.gt(key, value.$gt);
  if ("$gte" in value) next = next.gte(key, value.$gte);
  if ("$lt" in value) next = next.lt(key, value.$lt);
  if ("$lte" in value) next = next.lte(key, value.$lte);
  if ("$exists" in value) next = value.$exists ? next.not(key, "is", null) : next.is(key, null);
  if ("$regex" in value) {
    next = next.ilike(key, `%${String(value.$regex).replace(/[%_]/g, "")}%`);
  }
  return next;
}

function orClause(key, value) {
  if (value === null) return `${key}.is.null`;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return `${key}.eq.${value}`;
  }
  if (typeof value === "object") {
    if ("$in" in value) return `${key}.in.(${value.$in.join(",")})`;
    if ("$ne" in value) return `${key}.neq.${value.$ne}`;
  }
  return null;
}

function applyFilters(builder, query) {
  let next = builder;
  for (const [key, value] of Object.entries(query || {})) {
    if (key === "$or" && Array.isArray(value)) {
      const parts = value
        .flatMap((clause) => Object.entries(clause).map(([k, v]) => orClause(k, v)))
        .filter(Boolean);
      if (parts.length) next = next.or(parts.join(","));
      continue;
    }
    next = applyClause(next, key, value);
  }
  return next;
}

// --- entity API ------------------------------------------------------------
function entity(name) {
  const table = TABLES[name];
  if (!table) throw new Error(`Unknown entity: ${name}`);

  const select = (query, options = {}) => {
    let builder = applyFilters(supabase.from(table).select("*", { count: "exact" }), query);
    if (options.sort) {
      const descending = String(options.sort).startsWith("-");
      builder = builder.order(descending ? options.sort.slice(1) : options.sort, {
        ascending: !descending,
      });
    }
    if (options.limit) builder = builder.limit(options.limit);
    return builder;
  };

  return {
    // Base44: filter(query) -> array, filter(query, options) -> page
    async filter(query = {}, options) {
      const { data, error } = await select(query, options || {});
      if (error) throw error;
      if (!options) return data;
      return { items: data, has_more: false, next_cursor: null };
    },
    async list(options = {}) {
      const { data, error } = await select({}, options);
      if (error) throw error;
      return options.limit ? { items: data, has_more: false, next_cursor: null } : data;
    },
    async get(id) {
      const { data, error } = await supabase.from(table).select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
    async count(query = {}) {
      const { count, error } = await applyFilters(
        supabase.from(table).select("*", { count: "exact", head: true }),
        query
      );
      if (error) throw error;
      return count ?? 0;
    },
    async create(payload) {
      if (name === "User" && payload && Object.prototype.hasOwnProperty.call(payload, "role")) {
        throw new Error("Client role updates are forbidden; use the trusted app_admins workflow.");
      }
      const row = {
        id: payload.id || newId(),
        created_date: nowIso(),
        updated_date: nowIso(),
        created_by_id: await currentUserId(),
        ...payload,
      };
      const { data, error } = await supabase.from(table).insert(row).select().single();
      if (error) throw error;
      return data;
    },
    async bulkCreate(payloads) {
      if (name === "User" && payloads?.some((payload) => payload && Object.prototype.hasOwnProperty.call(payload, "role"))) {
        throw new Error("Client role updates are forbidden; use the trusted app_admins workflow.");
      }
      const userId = await currentUserId();
      const rows = payloads.map((payload) => ({
        id: payload.id || newId(),
        created_date: nowIso(),
        updated_date: nowIso(),
        created_by_id: userId,
        ...payload,
      }));
      const { data, error } = await supabase.from(table).insert(rows).select();
      if (error) throw error;
      return data;
    },
    async update(id, payload) {
      if (name === "User" && payload && Object.prototype.hasOwnProperty.call(payload, "role")) {
        throw new Error("Client role updates are forbidden; use the trusted app_admins workflow.");
      }
      const { data, error } = await supabase
        .from(table)
        .update({ ...payload, updated_date: nowIso() })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    async updateMany(query, change) {
      if (name === "User") {
        const patch = { ...(change?.$set || change), updated_date: nowIso() };
        if (Object.prototype.hasOwnProperty.call(patch, "role")) {
          throw new Error("Client role updates are forbidden; use the trusted app_admins workflow.");
        }
      }
      const patch = { ...(change?.$set || change), updated_date: nowIso() };
      const { data, error } = await applyFilters(supabase.from(table).update(patch), query).select();
      if (error) throw error;
      return data;
    },
    async delete(id) {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
      return { success: true };
    },
    async deleteMany(query) {
      const { data, error } = await applyFilters(supabase.from(table).delete(), query).select();
      if (error) throw error;
      return { success: true, deleted: data?.length ?? 0 };
    },
    aggregate() {
      throw new Error("aggregate() is not covered by this adapter: rewrite the call as count() or a select().");
    },
    subscribe(callback) {
      const channel = supabase
        .channel(`${table}-changes`)
        .on("postgres_changes", { event: "*", schema: "public", table }, (payload) => {
          callback({
            type: payload.eventType,
            id: payload.new && "id" in payload.new ? payload.new.id :
              payload.old && "id" in payload.old ? payload.old.id : undefined,
            data: payload.new ?? payload.old,
          });
        })
        .subscribe();
      return () => supabase.removeChannel(channel);
    },
  };
}

// --- auth API --------------------------------------------------------------
const auth = {
  async me() {
    const { data } = await supabase.auth.getSession();
    const user = data?.session?.user;
    if (!user) throw Object.assign(new Error("Not authenticated"), { status: 401 });
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    const { data: isAdmin } = await supabase.rpc("is_admin");
    return {
      id: user.id,
      email: user.email,
      full_name: profile?.full_name || user.user_metadata?.full_name || "",
      role: isAdmin ? "admin" : "user",
      ...(profile || {}),
    };
  },
  async isAuthenticated() {
    const { data } = await supabase.auth.getSession();
    return Boolean(data?.session);
  },
  async logout(redirectUrl) {
    await supabase.auth.signOut();
    window.location.href = redirectUrl || "/";
  },
  redirectToLogin(nextUrl) {
    const target = nextUrl || `${window.location.pathname}${window.location.search}`;
    window.location.href = `/login?returnTo=${encodeURIComponent(target)}`;
  },
  async updateMe(payload) {
    const userId = await currentUserId();
    if (!userId) throw new Error("Not authenticated");
    if (payload && Object.prototype.hasOwnProperty.call(payload, "role")) {
      throw new Error("Client role updates are forbidden; use the trusted app_admins workflow.");
    }
    const { data, error } = await supabase
      .from("profiles")
      .update(payload)
      .eq("id", userId)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  async register({ email, password }) {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });
    if (error) throw error;
    return { ok: true };
  },
  async verifyOtp({ email, otpCode }) {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otpCode,
      type: "signup",
    });
    if (error) throw error;
    return { access_token: data?.session?.access_token };
  },
  async resendOtp(email) {
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) throw error;
    return { ok: true };
  },
  async resetPasswordRequest(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
    return { ok: true };
  },
  async resetPassword({ newPassword }) {
    // The recovery link establishes a session on /reset-password first
    // (supabase.auth.exchangeCodeForSession or verifyOtp with type "recovery").
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    return { ok: true };
  },
  async loginViaEmailPassword(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return { ok: true };
  },
  async loginWithProvider(provider, returnTo) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}${returnTo || "/"}` },
    });
    if (error) throw error;
  },
  setToken() {
    // Supabase persists the session itself (persistSession + autoRefreshToken),
    // so the Base44 "store this access token" step is no longer needed.
  },
};

// --- integrations ----------------------------------------------------------
const integrations = {
  Core: {
    async UploadPrivateFile({ file }) {
      const userId = (await currentUserId()) || "anonymous";
      const path = `${userId}/${newId()}-${file.name}`;
      const { error } = await supabase.storage.from(PRIVATE_BUCKET).upload(path, file, { upsert: false });
      if (error) throw error;
      return { file_uri: `${PRIVATE_BUCKET}/${path}` };
    },
    async UploadPublicFile({ file, bucket = PUBLIC_BUCKET }) {
      const userId = (await currentUserId()) || "anonymous";
      const path = `${userId}/${newId()}-${file.name}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false });
      if (error) throw error;
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      return { file_url: data.publicUrl };
    },
    async CreateFileSignedUrl({ file_uri, expires_in = 300 }) {
      const [bucket, ...rest] = String(file_uri).split("/");
      const { data, error } = await supabase.storage.from(bucket).createSignedUrl(rest.join("/"), expires_in);
      if (error) throw error;
      return { signed_url: data.signedUrl };
    },
    InvokeLLM() {
      throw new Error("InvokeLLM has no Supabase equivalent: call it through an Edge Function with your own AI provider key.");
    },
  },
};

/** @type {Record<string, ReturnType<typeof entity>>} */
const compatEntities = new Proxy({}, { get: (_target, name) => entity(String(name)) });

export const base44 = {
  entities: compatEntities,
  auth,
  app: {
    async getPublicSettings() {
      const { data, error } = await supabase
        .from("platform_settings")
        .select("*")
        .eq("key", "site")
        .maybeSingle();
      if (error) throw error;
      return data ? { id: data.id, public_settings: data } : null;
    },
  },
  integrations,
  users: {
    inviteUser() {
      throw new Error("Invite users from an Edge Function using the service role key (supabase.auth.admin.inviteUserByEmail).");
    },
  },
  analytics: { track() {} },
};