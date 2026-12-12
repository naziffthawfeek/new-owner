import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Bell, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { timeAgo } from "@/lib/marketplace";

export default function NotificationBell() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async () => {
      const page = await base44.entities.Notification.filter(
        { user_id: user.id },
        { sort: "-created_date", limit: 8 }
      );
      return page?.items || [];
    },
    enabled: !!user?.id,
  });

  const unread = notifications.filter((n) => !n.read).length;

  const markAllRead = async () => {
    if (!unread) return;
    await base44.entities.Notification.updateMany(
      { user_id: user.id, read: false },
      { $set: { read: true } }
    );
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  return (
    <DropdownMenu onOpenChange={(open) => open && markAllRead()}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-navy/70 transition hover:bg-sand hover:text-navy"
          aria-label="Notifications"
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.6} />
          {unread > 0 ? (
            <span className="absolute right-1.5 top-1.5 flex h-2 w-2 rounded-full bg-gold-600 ring-2 ring-white" />
          ) : null}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-medium text-navy">Notifications</p>
          {unread > 0 ? (
            <span className="text-[11px] font-medium text-gold-600">{unread} new</span>
          ) : null}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">
              You have no notifications yet.
            </p>
          ) : (
            notifications.map((n) => (
              <Link
                key={n.id}
                to={n.link || "/dashboard/inquiries"}
                className="flex gap-3 border-b border-border/70 px-4 py-3 transition last:border-0 hover:bg-sand/60"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-50 text-gold-600">
                  <Bell className="h-3 w-3" strokeWidth={1.8} />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium text-navy">{n.title}</span>
                  <span className="mt-0.5 block line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
                    {n.body}
                  </span>
                  <span className="mt-1 block text-[11px] text-muted-foreground/80">
                    {timeAgo(n.created_date)}
                  </span>
                </span>
              </Link>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}