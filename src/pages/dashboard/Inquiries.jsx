import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox, MessageSquare, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { timeAgo } from "@/lib/marketplace";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import EmptyState from "@/components/common/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function Inquiries() {
  const { user } = useAuth();
  const [tab, setTab] = useState("received");
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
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
        setReceived(inbox?.items || []);
        setSent(outbox?.items || []);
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

  const active = tab === "received" ? received : sent;
  const unreadReceived = received.filter((item) => item.owner_unread).length;
  const unreadSent = sent.filter((item) => item.buyer_unread).length;

  const tabs = [
    { key: "received", label: "Received", count: received.length, unread: unreadReceived },
    { key: "sent", label: "Sent", count: sent.length, unread: unreadSent },
  ];

  return (
    <div>
      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">Messages</p>
      <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">Chats</h1>
      <p className="mt-2 text-[13px] text-muted-foreground">
        Private conversations with buyers and sellers. Only the two of you can read them.
      </p>

      <div className="mt-5 inline-flex rounded-full border border-border bg-white/70 p-1">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium transition sm:px-4 ${
              tab === item.key ? "bg-navy text-sand" : "text-navy/55 hover:text-navy"
            }`}
          >
            {item.label}
            <span className={tab === item.key ? "text-sand/60" : "text-navy/35"}>({item.count})</span>
            {item.unread ? (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-600 px-1 text-[10px] font-semibold text-white">
                {item.unread}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <div className="space-y-1 p-3">
            {[0, 1, 2].map((key) => (
              <Skeleton key={key} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : active.length === 0 ? (
          <div className="p-4">
            <EmptyState
              icon={tab === "received" ? Inbox : MessageSquare}
              title={tab === "received" ? "No chats yet" : "You have not messaged any sellers"}
              description={
                tab === "received"
                  ? "When a buyer messages one of your published listings, the chat will appear here."
                  : "Find a business you are interested in and message the owner about its details."
              }
              action={
                tab === "sent" ? (
                  <Button asChild>
                    <Link to="/explore">Explore businesses</Link>
                  </Button>
                ) : (
                  <Button asChild variant="outline">
                    <Link to="/dashboard/listings">Manage my listings</Link>
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {active.map((inquiry) => {
              const unread = tab === "received" ? inquiry.owner_unread : inquiry.buyer_unread;
              const name = tab === "received" ? inquiry.buyer_name || "Buyer" : inquiry.listing_title;
              const context = tab === "received" ? inquiry.listing_title : "Business owner";
              return (
                <Link
                  key={inquiry.id}
                  to={`/dashboard/inquiries/${inquiry.id}`}
                  className="flex items-start gap-3 px-3.5 py-3.5 transition hover:bg-sand/50 sm:px-4"
                >
                  <ProfileAvatar name={name} size="md" className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className={`truncate text-[13.5px] text-navy ${unread ? "font-semibold" : "font-medium"}`}>
                        {name}
                      </p>
                      <span className="shrink-0 text-[10.5px] text-muted-foreground">
                        {timeAgo(inquiry.last_activity || inquiry.created_date)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[10.5px] uppercase tracking-[0.1em] text-navy/40">
                      {context}
                      {inquiry.status === "closed" ? " · closed" : ""}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <p
                        className={`line-clamp-1 min-w-0 flex-1 text-[12.5px] ${
                          unread ? "text-navy/80" : "text-muted-foreground"
                        }`}
                      >
                        {inquiry.last_message_preview || inquiry.message}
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
        {tab === "received" ? (
          <Inbox className="h-3.5 w-3.5" strokeWidth={1.6} />
        ) : (
          <Send className="h-3.5 w-3.5" strokeWidth={1.6} />
        )}
        Chats are tied to a single listing. Do not share bank details or documents.
      </p>
    </div>
  );
}