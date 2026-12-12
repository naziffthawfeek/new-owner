import { base44 } from "@/api/base44Client";
import { supabase } from "@/lib/supabaseClient";

class ProfileFieldError extends Error {
  /** @param {string} message @param {Record<string,string>} [fieldErrors] */
  constructor(message, fieldErrors) {
    super(message);
    this.fieldErrors = fieldErrors || {};
  }
}

export const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
export const USERNAME_HINT = "3–20 characters. Letters, numbers and underscores only.";
export const BIO_LIMIT = 500;
export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;

export const CONTACT_OPTIONS = [
  {
    value: "platform_only",
    label: "Platform messages only (recommended)",
    note: "Buyers reach you through New Owner messages.",
  },
  {
    value: "email",
    label: "Open to email enquiries",
    note: "Open to email — your address is never shown publicly.",
  },
  {
    value: "phone",
    label: "Open to phone calls",
    note: "Open to calls — your number is never shown publicly.",
  },
];

export const contactOption = (value) =>
  CONTACT_OPTIONS.find((option) => option.value === value) || CONTACT_OPTIONS[0];

export const normalizeUsername = (value) => String(value || "").trim().toLowerCase();

/**
 * @param {{display_name?:string,username?:string,bio?:string,location?:string,phone?:string}} values
 * @returns {Record<string,string>}
 */
export function validateProfile(values) {
  /** @type {Record<string,string>} */
  const errors = {};
  const displayName = String(values.display_name || "").trim();
  const username = String(values.username || "").trim();
  const bio = String(values.bio || "").trim();
  const location = String(values.location || "").trim();
  const phone = String(values.phone || "").trim();

  if (displayName.length < 2) {
    errors.display_name = "Add the name buyers and sellers will see (at least 2 characters).";
  } else if (displayName.length > 60) {
    errors.display_name = "Keep your display name under 60 characters.";
  }

  if (!username) {
    errors.username = "Choose a username — it becomes your public profile link.";
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username = USERNAME_HINT;
  }

  if (bio.length > BIO_LIMIT) {
    errors.bio = `Keep your biography under ${BIO_LIMIT} characters.`;
  }
  if (location.length > 60) {
    errors.location = "Keep your location under 60 characters.";
  }
  if (phone && !/^[+0-9()\- ]{6,20}$/.test(phone)) {
    errors.phone = "Use digits, spaces, +, - or brackets only.";
  }

  return errors;
}

/**
 * @param {{username?:string,display_name?:string,avatar_url?:string,bio?:string,location?:string,contact_preference?:string}} values
 * @returns {Record<string,string>}
 */
export const publicProfileFields = (values) => {
  /** @type {Record<string,string>} */
  const fields = {
    username: String(values.username || "").trim(),
    username_lower: normalizeUsername(values.username),
    display_name: String(values.display_name || "").trim(),
    avatar_url: values.avatar_url || "",
    bio: String(values.bio || "").trim(),
    location: String(values.location || "").trim(),
    contact_preference: values.contact_preference || "platform_only",
  };
  return fields;
};

export async function isUsernameTaken(username, userId) {
  const value = String(username || "").trim();
  const lower = normalizeUsername(value);
  if (!lower || !USERNAME_PATTERN.test(value)) return false;
  const page = await base44.entities.PublicProfile.filter({ username_lower: lower }, { limit: 10 });
  return (page.items || []).some((record) => record.created_by_id !== userId);
}

export async function fetchPublicProfile(username) {
  const lower = normalizeUsername(username);
  if (!lower) return null;
  const page = await base44.entities.PublicProfile.filter(
    { username_lower: lower },
    { sort: "created_date", limit: 5 }
  );
  return (page.items || [])[0] || null;
}

export async function fetchMyPublicProfile(userId) {
  if (!userId) return null;
  const page = await base44.entities.PublicProfile.filter(
    { created_by_id: userId },
    { sort: "created_date", limit: 5 }
  );
  return (page.items || [])[0] || null;
}

const ensuring = new Map();

export async function ensurePublicProfile(user) {
  if (!user?.id) return null;
  if (ensuring.has(user.id)) return ensuring.get(user.id);

  const task = (async () => {
    const existing = await fetchMyPublicProfile(user.id);
    if (existing) return existing;
    if (!USERNAME_PATTERN.test(String(user.username || "").trim())) return null;
    if (await isUsernameTaken(user.username, user.id)) return null;
    return base44.entities.PublicProfile.create(
      publicProfileFields({ ...user, display_name: user.display_name || user.full_name })
    );
  })();

  ensuring.set(user.id, task);
  try {
    return await task;
  } finally {
    ensuring.delete(user.id);
  }
}

export async function saveProfile(user, values) {
  const errors = validateProfile(values);
  if (Object.keys(errors).length) {
    const error = new ProfileFieldError("Please check the highlighted fields.", errors);
    throw error;
  }

  const username = values.username.trim();
  const lower = normalizeUsername(username);
  const previousUsername = String(user?.username || "");

  if (await isUsernameTaken(username, user.id)) {
    const error = new ProfileFieldError("That username is already taken.", {
      username: "That username belongs to another account. Please choose a different one.",
    });
    throw error;
  }

  const payload = {
    display_name: values.display_name.trim(),
    username,
    bio: String(values.bio || "").trim(),
    location: String(values.location || "").trim(),
    phone: String(values.phone || "").trim(),
    avatar_url: values.avatar_url || "",
    contact_preference: values.contact_preference || "platform_only",
  };

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: payload.display_name,
      bio: payload.bio,
      location: payload.location,
      phone: payload.phone,
      avatar_url: payload.avatar_url,
      contact_preference: payload.contact_preference,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);
  if (profileError) throw profileError;

  const fields = publicProfileFields(payload);
  const existing = await fetchMyPublicProfile(user.id);

  let record;
  try {
    record = existing
      ? await base44.entities.PublicProfile.update(existing.id, fields)
      : await base44.entities.PublicProfile.create(fields);
  } catch (error) {
    if (previousUsername) {
      const previousProfile = await fetchMyPublicProfile(user.id);
      if (previousProfile) {
        await base44.entities.PublicProfile.update(previousProfile.id, {
          username: previousUsername,
          username_lower: normalizeUsername(previousUsername),
        });
      }
    }
    throw error;
  }

  // Two saves can race for the same username. The earliest claim wins; the
  // later writer removes its own record and reverts to its previous username.
  const claims = await base44.entities.PublicProfile.filter(
    { username_lower: lower },
    { sort: "created_date", limit: 10 }
  );
  const winner = (claims.items || [])[0];
  if (winner && winner.id !== record.id) {
    await base44.entities.PublicProfile.delete(record.id);
    const error = new ProfileFieldError("That username was just claimed by another account.", {
      username: "Someone claimed that username a moment ago. Please choose another.",
    });
    throw error;
  }

  return payload;
}