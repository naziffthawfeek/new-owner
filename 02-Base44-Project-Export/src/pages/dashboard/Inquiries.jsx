import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { timeAgo } from "@/lib/marketplace";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import EmptyState from "@/components/common/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const activityTime = (inquiry) => new Date(inquiry.last_activity || inquiry.created_date).getTime();

export default function Inquiries() {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    (async () => {
      try {
        const [inbox, outbox] = await Promise.all([
          base44.entities.Inquiry.filter(
            { listing_owner_id: user.id },
            { sort: "-last_activity", limit: 100 }
          ),
          base44.entities.Inquiry.filter(
            { buyer_id: user.id },
            { sort: "-last_activity", limit: 100 }
          ),
        ]);
        if (!active) return;
        const merged = [...(inbox?.items || []), ...(outbox?.items || [])];
        const unique = Array.from(new Map(merged.map((item) => [item.id, item])).values());
        unique.sort((a, b) => activityTime(b) - activityTime(a));
        setChats(unique);
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const unreadCount = chats.filter((chat) =>
    chat.listing_owner_id === user?.id ? chat.owner_unread : chat.buyer_unread
  ).length;

  return (
    <div>
      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">Messages</p>
      <div className="mt-2 flex flex-wrap items-center gap-2.5">
        <h1 className="font-display text-[26px] leading-tight text-navy sm:text-[32px]">Chats</h1>
        {unreadCount ? (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-600 px-1.5 text-[11px] font-semibold text-white">
            {unreadCount}
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-[13px] text-muted-foreground">
        All your conversations with buyers and sellers in one place. Only the two of you can read them.
      </p>

      <div className="mt-5 overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <div className="space-y-1 p-3">
            {[0, 1, 2].map((key) => (
              <Skeleton key={key} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : chats.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={MessageSquare}
              title="No chats yet"
              description="Message a seller about a business you like, or reply to buyers who contact your listings. Every conversation will show up here."
              action={
                <Button asChild>
                  <Link to="/explore">Explore businesses</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {chats.map((chat) => {
              const isOwner = chat.listing_owner_id === user?.id;
              const unread = isOwner ? chat.owner_unread : chat.buyer_unread;
              const name = isOwner ? chat.buyer_name || "Buyer" : chat.listing_title;
              const context = isOwner ? chat.listing_title : "Business owner";
              return (
                <Link
                  key={chat.id}
                  to={`/dashboard/inquiries/${chat.id}`}
                  className="flex items-start gap-3 px-3.5 py-3.5 transition hover:bg-sand/50 sm:px-4"
                >
                  <ProfileAvatar name={name} size="md" className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className={`truncate text-[13.5px] text-navy ${unread ? "font-semibold" : "font-medium"}`}>
                        {name}
                      </p>
                      <span className="shrink-0 text-[10.5px] text-muted-foreground">
                        {timeAgo(chat.last_activity || chat.created_date)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[10.5px] uppercase tracking-[0.1em] text-navy/40">
                      {context}
                      {chat.status === "closed" ? " · closed" : ""}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <p
                        className={`line-clamp-1 min-w-0 flex-1 text-[12.5px] ${
                          unread ? "text-navy/80" : "text-muted-foreground"
                        }`}
                      >
                        {chat.last_message_preview || chat.message}
                      </p>
                      {unread ? (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-gold-600" aria-label="Unread" />
                      ) : null}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.6} />
        Each chat is tied to a single listing. Do not share bank details or documents.
      </p>
    </div>
  );
}