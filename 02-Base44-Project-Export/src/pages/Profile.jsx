import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Bookmark,
  Building2,
  CalendarDays,
  Eye,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Pencil,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import { contactOption, ensurePublicProfile } from "@/lib/profile";
import { formatDate } from "@/lib/marketplace";

const SHORTCUTS = [
  {
    to: "/dashboard/listings",
    label: "My listings",
    description: "Drafts, live listings and review status.",
    icon: Building2,
  },
  {
    to: "/dashboard/saved",
    label: "Saved businesses",
    description: "The opportunities you are tracking.",
    icon: Bookmark,
  },
  {
    to: "/dashboard/inquiries",
    label: "Messages",
    description: "Your buyer and seller conversations.",
    icon: MessageSquare,
  },
  {
    to: "/dashboard/settings",
    label: "Account settings",
    description: "Email, sign-in and account details.",
    icon: UserCog,
  },
];

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    ensurePublicProfile(user)
      .then((record) => {
        if (active) setProfile(record);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.id, user?.username]);

  const name = profile?.display_name || user?.display_name || user?.full_name || "Your profile";
  const username = profile?.username || user?.username || "";
  const contact = contactOption(profile?.contact_preference);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">My profile</p>
          <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">
            How others see you
          </h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Your name, photo, biography and general location appear on your public profile.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <Button asChild className="w-full gap-1.5 sm:w-auto">
            <Link to="/profile/edit">
              <Pencil className="h-3.5 w-3.5" /> Edit profile
            </Link>
          </Button>
          {username ? (
            <Button asChild variant="outline" className="w-full gap-1.5 sm:w-auto">
              <Link to={`/u/${username}`}>
                <Eye className="h-3.5 w-3.5" /> Public view
              </Link>
            </Button>
          ) : null}
        </div>
      </div>

      {loading ? (
        <div className="mt-6 flex items-center gap-2 rounded-lg border border-border bg-card p-6 text-[13px] text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading your profile…
        </div>
      ) : (
        <>
          {!username ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] text-amber-900">
              <span>
                Choose a username to activate your public profile link and start publishing listings.
              </span>
              <Link to="/profile/edit" className="inline-flex items-center gap-1 font-medium underline">
                Choose username <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : null}

          <div className="mt-6 rounded-lg border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <ProfileAvatar src={profile?.avatar_url || user?.avatar_url} name={name} size="xl" />
              <div className="min-w-0 flex-1">
                <h2 className="break-words font-display text-[22px] leading-tight text-navy sm:text-[24px]">{name}</h2>
                {username ? (
                  <p className="mt-1 break-all text-[13px] text-muted-foreground">@{username}</p>
                ) : (
                  <p className="mt-1 text-[13px] text-muted-foreground">No username yet</p>
                )}

                {profile?.bio ? (
                  <p className="mt-3 max-w-xl break-words text-[13.5px] leading-relaxed text-navy/75">{profile.bio}</p>
                ) : (
                  <p className="mt-3 text-[13px] text-muted-foreground">
                    Add a short biography so buyers and sellers know what you focus on.
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-muted-foreground">
                  {profile?.location ? (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} /> {profile.location}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Member since {formatDate(user?.created_date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">{contact.note}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-lg border border-border bg-card p-5 sm:p-6">
            <h2 className="text-[13px] font-medium text-navy">Private account details</h2>
            <p className="mt-1 text-[11.5px] text-muted-foreground">
              These never appear on your public profile or in listing data.
            </p>
            <dl className="mt-4 space-y-3 text-[12.5px]">
              <div className="grid gap-1 border-b border-border/70 pb-3 sm:flex sm:flex-wrap sm:justify-between sm:gap-2">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="inline-flex min-w-0 break-all text-left items-center gap-1.5 text-navy">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-navy/40" /> {user?.email}
                </dd>
              </div>
              <div className="grid gap-1 border-b border-border/70 pb-3 sm:flex sm:flex-wrap sm:justify-between sm:gap-2">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="text-navy">{user?.phone || "Not added"}</dd>
              </div>
              <div className="grid gap-1 sm:flex sm:flex-wrap sm:justify-between sm:gap-2">
                <dt className="text-muted-foreground">Role and account type</dt>
                <dd className="inline-flex min-w-0 break-words items-start gap-1.5 capitalize text-navy sm:items-center">
                  <ShieldCheck className="h-3.5 w-3.5 text-gold-600" /> {user?.role || "user"} · unified buyer
                  and seller account
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {SHORTCUTS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-start gap-3 rounded-lg border border-border bg-card p-4 transition hover:border-navy/25 hover:bg-sand/40"
              >
                <span className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-md bg-sand text-navy">
                  <item.icon className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-[13px] font-medium text-navy">
                    {item.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
                  </span>
                  <span className="mt-0.5 block text-[11.5px] text-muted-foreground">
                    {item.description}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}