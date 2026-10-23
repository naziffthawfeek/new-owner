import React, { useState } from "react";
import { Loader2, MessageSquare } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function InquiryDialog({ listing, open, onOpenChange }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subject, setSubject] = useState(`Enquiry about ${listing?.title || "your listing"}`);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (message.trim().length < 20) {
      setError("Please add at least 20 characters so the owner can respond usefully.");
      return;
    }
    setError("");
    setSending(true);
    try {
      const preview = message.trim().slice(0, 140);
      const inquiry = await base44.entities.Inquiry.create({
        listing_id: listing.id,
        listing_title: listing.title,
        listing_owner_id: listing.created_by_id,
        buyer_id: user.id,
        buyer_name: user.display_name || user.full_name || "Buyer",
        buyer_email: user.email,
        subject: subject.trim() || `Enquiry about ${listing.title}`,
        message: message.trim(),
        status: "new",
        last_activity: new Date().toISOString(),
        last_message_preview: preview,
        owner_unread: true,
        buyer_unread: false,
      });

      await base44.entities.Message.create({
        inquiry_id: inquiry.id,
        listing_id: listing.id,
        sender_id: user.id,
        sender_name: user.display_name || user.full_name || "Buyer",
        body: message.trim(),
        buyer_id: user.id,
        listing_owner_id: listing.created_by_id,
      });

      await base44.entities.Notification.create({
        user_id: listing.created_by_id,
        title: "New inquiry received",
        body: `${user.display_name || user.full_name || "A buyer"} enquired about ${listing.title}.`,
        link: "/dashboard/inquiries",
        type: "inquiry",
        read: false,
      });

      toast({ title: "Inquiry sent", description: "The listing owner can now reply from their dashboard." });
      setMessage("");
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      setError("Your inquiry could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-navy">Contact the listing owner</DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed">
            Your message is private. It is only visible to you and the owner of this listing. Do not
            share bank details or identity documents through messages.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="mt-2 space-y-4">
          <div>
            <Label htmlFor="inquiry-subject" className="text-[12.5px]">
              Subject
            </Label>
            <Input
              id="inquiry-subject"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="mt-1.5"
              maxLength={120}
            />
          </div>
          <div>
            <Label htmlFor="inquiry-message" className="text-[12.5px]">
              Your message
            </Label>
            <Textarea
              id="inquiry-message"
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                if (error) setError("");
              }}
              rows={5}
              placeholder="Introduce yourself, explain your interest and ask the questions that matter most — for example the reason for selling or what is included in the price."
              className="mt-1.5 resize-none text-[13px]"
              maxLength={3000}
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>{error ? <span className="text-rose-700">{error}</span> : "Minimum 20 characters"}</span>
              <span>{message.length}/3000</span>
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={sending} className="gap-2">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageSquare className="h-4 w-4" />}
              {sending ? "Sending" : "Send inquiry"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}