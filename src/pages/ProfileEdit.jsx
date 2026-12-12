import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, Check, Eye, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import AvatarUploadDialog from "@/components/profile/AvatarUploadDialog";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import { DISTRICTS } from "@/lib/marketplace";
import {
  BIO_LIMIT,
  CONTACT_OPTIONS,
  USERNAME_HINT,
  USERNAME_PATTERN,
  isUsernameTaken,
  normalizeUsername,
  saveProfile,
} from "@/lib/profile";

/** @type {{display_name:string,username:string,bio:string,location:string,phone:string,avatar_url:string,contact_preference:string}} */
const EMPTY_FORM = {
  display_name: "",
  username: "",
  bio: "",
  location: "",
  phone: "",
  avatar_url: "",
  contact_preference: "platform_only",
};

export default function ProfileEdit() {
  const { user, checkUserAuth } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(
    /** @type {{display_name:string,username:string,bio:string,location:string,phone:string,avatar_url:string,contact_preference:string}} */
    (EMPTY_FORM)
  );
  const [errors, setErrors] = useState(/** @type {Record<string,string>} */({}));
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [usernameCheck, setUsernameCheck] = useState({ state: "idle" });

  useEffect(() => {
    if (!user) return;
    setForm({
      display_name: user.display_name || user.full_name || "",
      username: user.username || "",
      bio: user.bio || "",
      location: user.location || "",
      phone: user.phone || "",
      avatar_url: user.avatar_url || "",
      contact_preference: user.contact_preference || "platform_only",
    });
    // Only re-run when the account changes, so typing is never overwritten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    const value = form.username.trim();
    if (!value || normalizeUsername(value) === normalizeUsername(user?.username) || !USERNAME_PATTERN.test(value)) {
      setUsernameCheck({ state: "idle" });
      return undefined;
    }
    let active = true;
    setUsernameCheck({ state: "checking" });
    const timer = setTimeout(async () => {
      try {
        const taken = await isUsernameTaken(value, user.id);
        if (active) setUsernameCheck({ state: taken ? "taken" : "available" });
      } catch {
        if (active) setUsernameCheck({ state: "idle" });
      }
    }, 500);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.username, user?.id, user?.username]);

  const setField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    setFormError("");
    setErrors({});
    setSaving(true);
    try {
      await saveProfile(user, form);
      await checkUserAuth();
      toast({ title: "Profile saved", description: "Your changes are live on your profile." });
      navigate("/profile");
    } catch (error) {
      if (error?.fieldErrors) setErrors(error.fieldErrors);
      setFormError(error?.message || "We could not save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <Link
        to="/profile"
        className="inline-flex items-center gap-1.5 text-[12px] font-medium text-navy/60 transition hover:text-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to my profile
      </Link>

      <h1 className="mt-3 font-display text-[26px] leading-tight text-navy sm:text-[32px]">
        Edit profile
      </h1>
      <p className="mt-2 text-[13px] text-muted-foreground">
        Your email, role and account permissions can’t be changed here.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-5">
        {formError ? (
          <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-[12.5px] text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {formError}
          </div>
        ) : null}

        <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <h2 className="text-[13px] font-medium text-navy">Profile picture</h2>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <ProfileAvatar src={form.avatar_url} name={form.display_name || user?.full_name} size="lg" />
            <div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={() => setAvatarOpen(true)}
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  {form.avatar_url ? "Change photo" : "Upload photo"}
                </Button>
                {form.avatar_url ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-1.5 text-navy/60"
                    onClick={() => setField("avatar_url", "")}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </Button>
                ) : null}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                JPG, PNG or WebP up to 5 MB. Profile photos are stored publicly — anyone with the link
                can open them.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <h2 className="text-[13px] font-medium text-navy">Public identity</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="display_name" className="text-[12.5px]">
                Full name <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="display_name"
                value={form.display_name}
                onChange={(event) => setField("display_name", event.target.value)}
                maxLength={60}
                className="mt-1.5 text-[13px]"
                aria-invalid={Boolean(errors.display_name)}
              />
              {errors.display_name ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.display_name}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="username" className="text-[12.5px]">
                Username <span className="text-rose-600">*</span>
              </Label>
              <div className="mt-1.5 flex items-center rounded-md border border-input bg-white focus-within:ring-1 focus-within:ring-ring">
                <span className="pl-3 text-[13px] text-navy/40">@</span>
                <Input
                  id="username"
                  value={form.username}
                  onChange={(event) => setField("username", event.target.value.replace(/\s/g, ""))}
                  maxLength={20}
                  placeholder="nimal_perera"
                  className="border-0 bg-transparent text-[13px] focus-visible:ring-0"
                  aria-invalid={Boolean(errors.username)}
                />
              </div>
              {errors.username ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.username}</p>
              ) : usernameCheck.state === "taken" ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">
                  That username is already taken.
                </p>
              ) : usernameCheck.state === "available" ? (
                <p className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] text-emerald-700">
                  <Check className="h-3 w-3" /> @{form.username.trim()} is available
                </p>
              ) : usernameCheck.state === "checking" ? (
                <p className="mt-1.5 text-[11.5px] text-muted-foreground">Checking availability…</p>
              ) : (
                <p className="mt-1.5 text-[11px] text-muted-foreground">{USERNAME_HINT}</p>
              )}
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="bio" className="text-[12.5px]">
              Short biography
            </Label>
            <Textarea
              id="bio"
              value={form.bio}
              onChange={(event) => setField("bio", event.target.value)}
              rows={4}
              maxLength={BIO_LIMIT}
              placeholder="Optional — the sectors you know, how you work with buyers or sellers."
              className="mt-1.5 resize-none text-[13px]"
            />
            <div className="mt-1 flex items-center justify-between gap-2">
              <p className="text-[11px] text-muted-foreground">
                Shown on your public profile.
                {errors.bio ? <span className="ml-1 text-rose-700">{errors.bio}</span> : null}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {form.bio.length}/{BIO_LIMIT}
              </p>
            </div>
          </div>

          <div className="mt-4 sm:max-w-xs">
            <Label htmlFor="location" className="text-[12.5px]">
              General location
            </Label>
            <select
              id="location"
              value={form.location}
              onChange={(event) => setField("location", event.target.value)}
              className="mt-1.5 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
            >
              <option value="">Not specified</option>
              {DISTRICTS.map((district) => (
                <option key={district.name} value={`${district.name} District`}>
                  {district.name} District
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              A district is enough — never share a street address.
            </p>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <h2 className="text-[13px] font-medium text-navy">Contact preferences</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="contact_preference" className="text-[12.5px]">
                How people can reach you
              </Label>
              <select
                id="contact_preference"
                value={form.contact_preference}
                onChange={(event) => setField("contact_preference", event.target.value)}
                className="mt-1.5 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
              >
                {CONTACT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Only your preference is public. Your email and phone stay private either way.
              </p>
            </div>
            <div>
              <Label htmlFor="phone" className="text-[12.5px]">
                Phone (private)
              </Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                maxLength={20}
                placeholder="+94 7X XXX XXXX"
                className="mt-1.5 text-[13px]"
              />
              {errors.phone ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.phone}</p>
              ) : (
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  Never shown publicly or in listing data.
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving || usernameCheck.state === "taken"} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save changes
          </Button>
          <Button type="button" variant="ghost" asChild>
            <Link to="/profile">Cancel</Link>
          </Button>
          {user?.username ? (
            <Link
              to={`/u/${user.username}`}
              className="ml-auto inline-flex items-center gap-1.5 text-[12px] font-medium text-navy/60 transition hover:text-navy"
            >
              <Eye className="h-3.5 w-3.5" /> Preview public profile
            </Link>
          ) : null}
        </div>
      </form>

      <AvatarUploadDialog
        open={avatarOpen}
        onOpenChange={setAvatarOpen}
        currentUrl={form.avatar_url}
        onSaved={(url) => setField("avatar_url", url)}
      />
    </div>
  );
}