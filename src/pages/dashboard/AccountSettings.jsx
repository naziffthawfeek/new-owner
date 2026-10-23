import React, { useEffect, useState } from "react";
import { Loader2, LogOut, Upload, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const PREFERENCES = [
  { value: "platform_only", label: "Platform messages only (recommended)" },
  { value: "email", label: "Email me about inquiries" },
  { value: "phone", label: "Phone calls are acceptable" },
];

export default function AccountSettings() {
  const { user, logout, checkUserAuth } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({
    display_name: "",
    username: "",
    phone: "",
    location: "",
    bio: "",
    avatar_url: "",
    contact_preference: "platform_only",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState({});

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

  const uploadAvatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await base44.integrations.Core.UploadPublicFile({ file });
      if (result?.file_url) setField("avatar_url", result.file_url);
    } catch (err) {
      console.error(err);
      toast({ title: "Photo upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.display_name.trim()) nextErrors.display_name = "Add the name buyers and sellers will see.";
    if (form.username && !/^[a-z0-9_.]{3,24}$/.test(form.username)) {
      nextErrors.username = "Use 3–24 characters: lowercase letters, numbers, underscore or dot.";
    }
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      await base44.auth.updateMe({
        display_name: form.display_name.trim(),
        username: form.username.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        bio: form.bio.trim(),
        avatar_url: form.avatar_url,
        contact_preference: form.contact_preference,
      });
      await checkUserAuth();
      toast({ title: "Profile updated", description: "Your account details have been saved." });
    } catch (err) {
      console.error(err);
      toast({ title: "Could not save changes", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">Account</p>
      <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">
        Profile and settings
      </h1>
      <p className="mt-2 text-[13px] text-muted-foreground">
        The same account buys and sells. Your email is never shown publicly.
      </p>

      <form onSubmit={save} className="mt-7 space-y-6">
        <div className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <h2 className="text-[13px] font-medium text-navy">Public profile</h2>

          <div className="mt-4 flex items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-navy text-lg font-medium text-sand">
              {form.avatar_url ? (
                <Image src={form.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                (form.display_name || user?.email || "N").slice(0, 2).toUpperCase()
              )}
            </span>
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                disabled={uploading}
                onClick={() => document.getElementById("avatar-file")?.click()}
              >
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                Change photo
              </Button>
              <input id="avatar-file" type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />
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
                Username
              </Label>
              <Input
                id="username"
                value={form.username}
                onChange={(event) => setField("username", event.target.value.toLowerCase())}
                placeholder="e.g. nimal.perera"
                className="mt-1.5 text-[13px]"
                maxLength={24}
              />
              {errors.username ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">{errors.username}</p>
              ) : null}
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
                maxLength={30}
              />
            </div>
            <div>
              <Label htmlFor="location" className="text-[12.5px]">
                Location
              </Label>
              <Input
                id="location"
                value={form.location}
                onChange={(event) => setField("location", event.target.value)}
                placeholder="District or city"
                className="mt-1.5 text-[13px]"
                maxLength={60}
              />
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
              maxLength={500}
              placeholder="Optional — for example the sectors you are interested in."
              className="mt-1.5 resize-none text-[13px]"
            />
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
              {PREFERENCES.map((option) => (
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
        <dl className="mt-3 space-y-2 text-[12.5px]">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="text-navy">{user?.email}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Account type</dt>
            <dd className="text-navy">Unified buyer and seller account</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Role</dt>
            <dd className="inline-flex items-center gap-1.5 text-navy capitalize">
              <ShieldCheck className="h-3.5 w-3.5 text-gold-600" /> {user?.role || "user"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}