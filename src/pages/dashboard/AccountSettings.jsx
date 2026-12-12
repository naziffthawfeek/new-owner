import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowUpRight, ImagePlus, Loader2, LogOut, ShieldCheck, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import AvatarUploadDialog from "@/components/profile/AvatarUploadDialog";
import { DISTRICTS } from "@/lib/marketplace";
import { BIO_LIMIT, CONTACT_OPTIONS, USERNAME_HINT, saveProfile } from "@/lib/profile";

/** @type {{display_name:string,username:string,phone:string,location:string,bio:string,avatar_url:string,contact_preference:string}} */
const EMPTY_ACCOUNT_FORM = {
  display_name: "",
  username: "",
  phone: "",
  location: "",
  bio: "",
  avatar_url: "",
  contact_preference: "platform_only",
};

export default function AccountSettings() {
  const { user, logout, checkUserAuth } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState(
    /** @type {{display_name:string,username:string,phone:string,location:string,bio:string,avatar_url:string,contact_preference:string}} */
    (EMPTY_ACCOUNT_FORM)
  );
  const [saving, setSaving] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [errors, setErrors] = useState(/** @type {Record<string,string>} */({}));
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!user) return;
    setForm({
      display_name: user.display_name || user.full_name || "",
      username: user.username || "",
      phone: user.phone || "",
      location: user.location || "",
      bio: user.bio || "",
      avatar_url: user.avatar_url || "",
      contact_preference: user.contact_preference || "platform_only",
    });
  }, [user?.id]);

  const setField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const save = async (event) => {
    event.preventDefault();
    setErrors({});
    setFormError("");
    setSaving(true);
    try {
      await saveProfile(user, form);
      await checkUserAuth();
      toast({ title: "Profile updated", description: "Your account details have been saved." });
    } catch (err) {
      if (err?.fieldErrors) setErrors(err.fieldErrors);
      setFormError(err?.message || "Could not save changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">Account</p>
          <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">
            Profile and settings
          </h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            The same account buys and sells. Your email is never shown publicly.
          </p>
        </div>
        <Button asChild variant="outline" className="w-full gap-1.5 sm:w-auto">
          <Link to="/profile">
            View my profile <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>

      <form onSubmit={save} className="mt-7 space-y-6">
        {formError ? (
          <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-[12.5px] text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {formError}
          </div>
        ) : null}

        <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <h2 className="text-[13px] font-medium text-navy">Public profile</h2>

          <div className="mt-4 flex flex-wrap items-center gap-4">
            <ProfileAvatar
              src={form.avatar_url}
              name={form.display_name || user?.full_name}
              size="lg"
            />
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
              <p className="mt-1.5 text-[10.5px] text-muted-foreground">
                Optional. Stored publicly — anyone with the link can open it.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="display_name" className="text-[12.5px]">
                Display name <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="display_name"
                value={form.display_name}
                onChange={(event) => setField("display_name", event.target.value)}
                className="mt-1.5 text-[13px]"
                maxLength={60}
              />
              {errors.display_name ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.display_name}</p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="username" className="text-[12.5px]">
                Username <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="username"
                value={form.username}
                onChange={(event) => setField("username", event.target.value.replace(/\s/g, ""))}
                placeholder="nimal_perera"
                className="mt-1.5 text-[13px]"
                maxLength={20}
              />
              {errors.username ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.username}</p>
              ) : (
                <p className="mt-1.5 text-[11px] text-muted-foreground">{USERNAME_HINT}</p>
              )}
            </div>
            <div>
              <Label htmlFor="phone" className="text-[12.5px]">
                Phone (private)
              </Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                placeholder="+94 7X XXX XXXX"
                className="mt-1.5 text-[13px]"
                maxLength={20}
              />
              {errors.phone ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.phone}</p>
              ) : null}
            </div>
            <div>
              <Label htmlFor="location" className="text-[12.5px]">
                Location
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
            </div>
          </div>

          <div className="mt-4">
            <Label htmlFor="bio" className="text-[12.5px]">
              About you
            </Label>
            <Textarea
              id="bio"
              value={form.bio}
              onChange={(event) => setField("bio", event.target.value)}
              rows={3}
              maxLength={BIO_LIMIT}
              placeholder="Optional — for example the sectors you are interested in."
              className="mt-1.5 resize-none text-[13px]"
            />
            {errors.bio ? <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.bio}</p> : null}
          </div>

          <div className="mt-4 sm:max-w-sm">
            <Label htmlFor="contact_preference" className="text-[12.5px]">
              Contact preference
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
              Your email and phone are never included in public listing data.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <Button type="submit" disabled={saving} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Save changes
          </Button>
          <Button type="button" variant="ghost" className="gap-1.5 text-navy/60" onClick={() => logout()}>
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </Button>
        </div>
      </form>

      <div className="mt-8 rounded-lg border border-border bg-card p-5">
        <h2 className="text-[13px] font-medium text-navy">Account details</h2>
        <dl className="mt-3 space-y-2.5 text-[12.5px]">
          <div className="grid gap-0.5 sm:flex sm:justify-between sm:gap-3">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="break-all text-navy">{user?.email}</dd>
          </div>
          <div className="grid gap-0.5 sm:flex sm:justify-between sm:gap-3">
            <dt className="text-muted-foreground">Account type</dt>
            <dd className="text-navy">Unified buyer and seller account</dd>
          </div>
          <div className="grid gap-0.5 sm:flex sm:justify-between sm:gap-3">
            <dt className="text-muted-foreground">Role</dt>
            <dd className="inline-flex items-center gap-1.5 capitalize text-navy">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-600" /> {user?.role || "user"}
            </dd>
          </div>
        </dl>
      </div>

      <AvatarUploadDialog
        open={avatarOpen}
        onOpenChange={setAvatarOpen}
        currentUrl={form.avatar_url}
        onSaved={(url) => setField("avatar_url", url)}
      />
    </div>
  );
}