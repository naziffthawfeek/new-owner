import React from "react";
import { Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import { useSavedListings } from "@/hooks/useSavedListings";

/**
 * @param {{
 *   listing: {id: string},
 *   className?: string,
 *   withLabel?: boolean,
 *   kind?: "business"|"investment",
 *   path?: string
 * }} props
 */
export default function SaveButton({
  listing,
  className,
  withLabel = false,
  kind = "business",
  path,
}) {
  const { isAuthenticated } = useAuth();
  const { isSaved, toggle, isToggling } = useSavedListings();
  const saved = isSaved(listing.id);
  const label = kind === "investment" ? "Save opportunity" : "Save business";
  const target = path || `/business/${listing.id}`;

  const handleClick = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isAuthenticated) {
      window.location.href = `/login?returnTo=${encodeURIComponent(target)}`;
      return;
    }
    try {
      await toggle(listing, kind);
    } catch (error) {
      console.error(error);
    }
  };

  if (withLabel) {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={isToggling}
        aria-pressed={saved}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md border border-border bg-white px-4 py-2.5 text-sm font-medium text-navy transition hover:border-navy/30 hover:bg-sand/60 disabled:opacity-60",
          className
        )}
      >
        <Bookmark className={cn("h-4 w-4", saved && "fill-navy")} strokeWidth={1.6} />
        {saved ? "Saved" : label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isToggling}
      aria-label={saved ? "Remove from saved" : label}
      aria-pressed={saved}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-navy shadow-sm backdrop-blur transition hover:bg-white focus-visible:ring-offset-0",
        className
      )}
    >
      <Bookmark className={cn("h-4 w-4", saved && "fill-navy")} strokeWidth={1.7} />
    </button>
  );
}