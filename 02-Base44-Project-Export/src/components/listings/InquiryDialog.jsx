import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { formatCompactLKR } from "@/lib/marketplace";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import ChatListingCard from "@/components/messages/ChatListingCard";
import ChatComposer from "@/components/messages/ChatComposer";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

const QUICK_QUESTIONS = [
  "Is the asking price negotiable?",
  "What is included in the sale?",
  "Can you share recent financials?",
  "Why is the owner selling?",
  "Can we arrange a viewing?",
];

const WALLPAPER = {
  backgroundColor: "#F4EFE3",
  backgroundImage: "radial-gradient(rgba(14, 33, 56, 0.07) 1px, transparent 1px)",
  backgroundSize: "16px 16px",
};

export default function InquiryDialog({ listing, open, onOpenChange, kind = "business" }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const addQuestion = (question) => {
    setMessage((previous) => (previous.trim() ? `${previous.trim()} ${question}` : question));
    if (error) setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (message.trim().length < 2) {
      setError("Write a message before sending.");
      return;
    }
    setError("");
    setSending(true);
    try {
      const body = message.trim();
      const senderName = user.display_name || user.full_name || "Buyer";
      const inquiry = await base44.entities.Inquiry.create({
        listing_id: listing.id,
        listing_title: listing.title,
        kind,
        listing_owner_id: listing.created_by_id,
        buyer_id: user.id,
        buyer_name: senderName,
        buyer_email: user.email,
        subject: `Enquiry about ${listing.title}`,
        message: body,
        status: "new",
        last_activity: new Date().toISOString(),
        last_message_preview: body.slice(0, 140),
        owner_unread: true,
        buyer_unread: false,
      });

      await base44.entities.Message.create({
        inquiry_id: inquiry.id,
        listing_id: listing.id,
        sender_id: user.id,
        sender_name: senderName,
        body,
        buyer_id: user.id,
        listing_owner_id: listing.created_by_id,
      });

      await base44.entities.Notification.create({
        user_id: listing.created_by_id,
        title: "New message",
        body: `${senderName} sent a message about ${listing.title}.`,
        link: `/dashboard/inquiries/${inquiry.id}`,
        type: "inquiry",
        read: false,
      });

      toast({ title: "Message sent", description: "The seller can reply from their dashboard." });
      setMessage("");
      onOpenChange(false);
      navigate(`/dashboard/inquiries/${inquiry.id}`);
    } catch (err) {
      console.error(err);
      setError("Your message could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleOpenChange = (next) => {
    if (!next) {
      setMessage("");
      setError("");
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-lg">
        <div className="flex items-center gap-3 border-b border-border bg-white/90 px-4 py-3 pr-12">
          <ProfileAvatar src={listing?.photos?.[0]} name={listing?.business_name || listing?.title} size="sm" />
          <div className="min-w-0">
            <DialogTitle className="truncate font-display text-[15px] leading-tight text-navy">
              {listing?.business_name || listing?.title || "Business listing"}
            </DialogTitle>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
              {[listing ? formatCompactLKR(listing.asking_price) : null, listing?.district || listing?.location]
                .filter(Boolean)
                .join(" · ") || "Private conversation with the owner"}
            </p>
          </div>
        </div>

        <div className="h-[240px] overflow-y-auto px-3 py-3 sm:h-[260px]" style={WALLPAPER}>
          <ChatListingCard listing={listing} title={listing?.title} listingId={listing?.id} />

          {message.trim() ? (
            <div className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-navy px-3.5 py-2 text-[13.5px] leading-relaxed text-sand shadow-sm">
                <p className="whitespace-pre-wrap break-words">{message.trim()}</p>
              </div>
            </div>
          ) : (
            <p className="mt-6 px-6 text-center text-[12px] leading-relaxed text-navy/45">
              Ask the owner about the business details. Only you and the owner can read this chat.
            </p>
          )}
        </div>

        <div className="border-t border-border bg-white/70 px-3 pt-2.5">
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-2">
            {QUICK_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => addQuestion(question)}
                className="shrink-0 rounded-full border border-navy/15 bg-white px-3 py-1.5 text-[11.5px] text-navy/70 transition hover:border-navy/30 hover:text-navy"
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        <ChatComposer
          value={message}
          onChange={(value) => {
            setMessage(value);
            if (error) setError("");
          }}
          onSubmit={submit}
          sending={sending}
          placeholder="Message the seller about this business"
          error={error}
        />

        <p className="border-t border-border bg-sand/40 px-4 py-2 text-center text-[10.5px] text-muted-foreground">
          Private chat. Never share bank details or identity documents.
        </p>
      </DialogContent>
    </Dialog>
  );
}