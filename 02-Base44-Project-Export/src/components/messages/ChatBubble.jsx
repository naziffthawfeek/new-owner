import React from "react";
import { CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { clockTime } from "@/lib/chat";

export default function ChatBubble({ message, mine, showSender, senderLabel }) {
  return (
    <div className={cn("flex", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "relative min-w-0 max-w-[86%] rounded-2xl px-3.5 pb-1.5 pt-2 text-[13.5px] leading-relaxed shadow-sm sm:max-w-[74%]",
          mine
            ? "rounded-br-md bg-navy text-sand"
            : "rounded-bl-md border border-border/70 bg-white text-navy"
        )}
      >
        {!mine && showSender && senderLabel ? (
          <p className="mb-0.5 text-[11px] font-semibold text-gold-600">{senderLabel}</p>
        ) : null}
        <p className="whitespace-pre-wrap break-words">{message.body}</p>
        <div
          className={cn(
            "mt-1 flex items-center justify-end gap-1 text-[10px]",
            mine ? "text-sand/60" : "text-muted-foreground"
          )}
        >
          <span>{clockTime(message.created_date)}</span>
          {mine ? <CheckCheck className="h-3 w-3" strokeWidth={2} /> : null}
        </div>
      </div>
    </div>
  );
}