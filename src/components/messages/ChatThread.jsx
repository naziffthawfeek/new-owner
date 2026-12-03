import React, { useEffect, useRef } from "react";
import ChatBubble from "@/components/messages/ChatBubble";
import ChatListingCard from "@/components/messages/ChatListingCard";
import { groupMessages } from "@/lib/chat";

const WALLPAPER = {
  backgroundColor: "#F4EFE3",
  backgroundImage: "radial-gradient(rgba(14, 33, 56, 0.07) 1px, transparent 1px)",
  backgroundSize: "16px 16px",
};

export default function ChatThread({ messages, userId, listing, inquiry }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const groups = groupMessages(messages);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-5" style={WALLPAPER}>
      <ChatListingCard
        listing={listing}
        title={inquiry?.listing_title}
        listingId={inquiry?.listing_id}
        kind={inquiry?.kind}
      />

      {groups.map((group) => (
        <div key={group.key}>
          <div className="flex justify-center py-2">
            <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-navy/55 shadow-sm">
              {group.label}
            </span>
          </div>
          <div className="space-y-1.5">
            {group.items.map((message, index) => {
              const mine = message.sender_id === userId;
              const previous = group.items[index - 1];
              const showSender = !mine && (!previous || previous.sender_id !== message.sender_id);
              return (
                <ChatBubble
                  key={message.id}
                  message={message}
                  mine={mine}
                  showSender={showSender}
                  senderLabel={message.sender_name}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}