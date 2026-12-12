import React from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import useUnreadMessages from "@/hooks/useUnreadMessages";

export default function MessagesButton() {
  const unread = useUnreadMessages();

  return (
    <Link
      to="/dashboard/inquiries"
      aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
      className="press relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-white text-navy transition hover:border-navy/25"
    >
      <MessageSquare className="h-[18px] w-[18px]" strokeWidth={1.6} />
      {unread ? (
        <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-blue-500 ring-2 ring-white" />
      ) : null}
    </Link>
  );
}