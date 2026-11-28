import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ExternalLink, Flag, MoreVertical, RotateCcw } from "lucide-react";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import StatusBadge from "@/components/common/StatusBadge";
import { INQUIRY_STATUS_META } from "@/lib/marketplace";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ChatHeader({
  photo,
  name,
  subtitle,
  status,
  listingId,
  onClose,
  onReopen,
  onReport,
}) {
  return (
    <div className="flex items-center gap-2 border-b border-border bg-white/90 px-2 py-2.5 backdrop-blur sm:gap-3 sm:px-4">
      <Link
        to="/dashboard/inquiries"
        aria-label="Back to messages"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy/60 transition hover:bg-sand hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>
      <ProfileAvatar src={photo} name={name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold leading-tight text-navy">{name}</p>
        <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">{subtitle}</p>
      </div>
      <div className="hidden shrink-0 sm:block">
        <StatusBadge meta={INQUIRY_STATUS_META[status]} />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Conversation options"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy/60 transition hover:bg-sand hover:text-navy"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {listingId ? (
            <DropdownMenuItem asChild>
              <Link to={`/business/${listingId}`} className="gap-2">
                <ExternalLink className="h-3.5 w-3.5" /> View business
              </Link>
            </DropdownMenuItem>
          ) : null}
          {status === "closed" ? (
            <DropdownMenuItem onSelect={onReopen} className="gap-2">
              <RotateCcw className="h-3.5 w-3.5" /> Reopen chat
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={onClose} className="gap-2">
              <CheckCircle2 className="h-3.5 w-3.5" /> Close chat
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onReport} className="gap-2 text-rose-700">
            <Flag className="h-3.5 w-3.5" /> Report chat
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}