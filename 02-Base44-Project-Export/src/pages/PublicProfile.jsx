import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Loader2, Lock, MapPin, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ListingCard from "@/components/listings/ListingCard";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import { contactOption, fetchPublicProfile } from "@/lib/profile";
import { formatDate } from "@/lib/marketplace";

export default function PublicProfile() {
  const { username } = useParams();
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const record = await fetchPublicProfile(username);
        if (!active) return;
        setProfile(record);
        if (record) {
          const page = await base44.entities.BusinessListing.filter(
            { created_by_id: record.created_by_id, status: "published" },
            { sort: "-published_date", limit: 12 }
          );
          if (active) setListings(page.items || []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [username]);

  if (loading) {
    return (
      <div className="container-page flex min-h-[50vh] items-center justify-center py-20">
        <span className="inline-flex items-center gap-2 text-[13px] text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading profile…
        </span>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto max-w-md rounded-lg border border-border bg-card p-8 text-center">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-sand text-navy/50">
            <Search className="h-5 w-5" />
          </span>
          <h1 className="mt-4 font-display text-[22px] text-navy">Profile not found</h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            There is no New Owner member with the username “{username}”.
          </p>
          <Link
            to="/explore"
            className="mt-5 inline-flex rounded-md bg-navy px-4 py-2.5 text-[13px] font-medium text-sand transition hover:bg-navy-800"
          >
            Browse businesses
          </Link>
        </div>
      </div>
    );
  }

  const contact = contactOption(profile.contact_preference);

  return (
    <div>
      <section className="border-b border-border bg-navy text-sand">
        <div className="container-page py-12 sm:py-16">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <ProfileAvatar src={profile.avatar_url} name={profile.display_name} size="xl" />
            <div className="min-w-0">
              <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-500">
                Member profile
              </p>
              <h1 className="mt-2 break-words font-display text-[26px] leading-tight sm:text-[36px]">
                {profile.display_name}
              </h1>
              <p className="mt-1 break-all text-[13px] text-sand/60">@{profile.username}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-sand/70">
                {profile.location ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} /> {profile.location}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Member since {formatDate(profile.created_date)}
                </span>
              </div>
            </div>
          </div>

          {profile.bio ? (
            <p className="mt-8 max-w-2xl break-words text-[14px] leading-relaxed text-sand/75">{profile.bio}</p>
          ) : null}
        </div>
      </section>

      <div className="container-page py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-[22px] leading-tight text-navy sm:text-[26px]">
              Businesses for sale
            </h2>
            <p className="mt-1.5 text-[13px] text-muted-foreground">
              Published listings from this member.
            </p>
          </div>
          <span className="inline-flex max-w-full items-start gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-[11px] leading-relaxed text-muted-foreground sm:items-center">
            <Lock className="h-3 w-3" /> {contact.note}
          </span>
        </div>

        {listings.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-border bg-card p-8 text-center">
            <p className="text-[13px] text-muted-foreground">
              This member has no published businesses for sale right now.
            </p>
            <Link
              to="/explore"
              className="mt-4 inline-flex text-[13px] font-medium text-navy underline decoration-gold-500 decoration-1 underline-offset-4"
            >
              Explore other businesses
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}