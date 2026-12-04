import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Send, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { formatLKR } from "@/lib/marketplace";
import { CONTACT_PREFERENCES, INTEREST_OPTIONS } from "@/lib/investments";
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

export default function InvestmentInquiryDialog({ investment, open, onOpenChange }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [amount, setAmount] = useState(investment?.min_investment ? String(investment.min_investment) : "");
  const [interest, setInterest] = useState(INTEREST_OPTIONS[0]);
  const [message, setMessage] = useState("");
  const [contactPreference, setContactPreference] = useState("platform");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    const proposed = Number(amount);
    if (!amount || Number.isNaN(proposed) || proposed <= 0) {
      setError("Enter the amount you would consider investing.");
      return;
    }
    if (investment?.min_investment && proposed < Number(investment.min_investment)) {
      setError(`The owner asks for at least ${formatLKR(investment.min_investment)} per investor.`);
      return;
    }
    if (contactPreference === "phone" && phone.trim().length < 7) {
      setError("Add a phone number, or keep the conversation on New Owner.");
      return;
    }

    setError("");
    setSending(true);
    try {
      const senderName = user.display_name || user.full_name || "Investor";
      const summary = `Investment interest: ${formatLKR(proposed)} · ${interest}`;
      const body = message.trim() ? `${summary}\n\n${message.trim()}` : summary;

      const record = await base44.entities.InvestmentInquiry.create({
        investment_id: investment.id,
        investment_title: investment.title,
        owner_id: investment.created_by_id,
        investor_id: user.id,
        investor_name: senderName,
        investor_email: user.email,
        proposed_amount: proposed,
        interest,
        message: message.trim(),
        contact_preference: contactPreference,
        contact_phone: contactPreference === "phone" ? phone.trim() : "",
        status: "pending",
      });

      const chat = await base44.entities.Inquiry.create({
        listing_id: investment.id,
        listing_title: investment.title,
        kind: "investment",
        listing_owner_id: investment.created_by_id,
        buyer_id: user.id,
        buyer_name: senderName,
        buyer_email: user.email,
        subject: `Investment enquiry about ${investment.title}`,
        message: body,
        status: "new",
        last_activity: new Date().toISOString(),
        last_message_preview: body.slice(0, 140),
        owner_unread: true,
        buyer_unread: false,
      });

      await base44.entities.Message.create({
        inquiry_id: chat.id,
        listing_id: investment.id,
        sender_id: user.id,
        sender_name: senderName,
        body,
        buyer_id: user.id,
        listing_owner_id: investment.created_by_id,
      });

      await base44.entities.InvestmentInquiry.update(record.id, { chat_inquiry_id: chat.id });

      await base44.entities.Notification.create({
        user_id: investment.created_by_id,
        title: "New investment inquiry",
        body: `${senderName} is interested in ${investment.title} (${formatLKR(proposed)}).`,
        link: `/dashboard/inquiries/${chat.id}`,
        type: "investment_inquiry",
        read: false,
      });

      toast({
        title: "Inquiry sent",
        description: "The business owner can reply in your conversation.",
      });
      onOpenChange(false);
      navigate(`/dashboard/inquiries/${chat.id}`);
    } catch (err) {
      console.error(err);
      setError("Your inquiry could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-navy">Send investment inquiry</DialogTitle>
          <DialogDescription className="text-[12.5px] leading-relaxed">
            Share what you are considering. The owner sees this together with your conversation, and
            nothing is committed by sending an inquiry.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="mt-2 space-y-4">
          <div className="rounded-md border border-border bg-sand/50 p-3">
            <p className="truncate text-[12.5px] font-medium text-navy">{investment?.title}</p>
            <p className="mt-1 text-[11.5px] text-muted-foreground">
              {formatLKR(investment?.investment_required)} required · minimum{" "}
              {formatLKR(investment?.min_investment)}
            </p>
          </div>

          <div>
            <Label htmlFor="inquiry-amount" className="text-[12.5px]">
              Proposed investment amount (LKR) <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="inquiry-amount"
              type="number"
              min="0"
              inputMode="numeric"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                if (error) setError("");
              }}
              className="mt-1.5 text-[13px]"
              placeholder="e.g. 1500000"
            />
          </div>

          <div>
            <Label htmlFor="inquiry-interest" className="text-[12.5px]">
              Investment interest
            </Label>
            <select
              id="inquiry-interest"
              value={interest}
              onChange={(event) => setInterest(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
            >
              {INTEREST_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="inquiry-message" className="text-[12.5px]">
              Message (optional)
            </Label>
            <Textarea
              id="inquiry-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={3}
              maxLength={1200}
              placeholder="Questions about the terms, documents or timeline"
              className="mt-1.5 resize-none text-[13px]"
            />
          </div>

          <div>
            <Label htmlFor="inquiry-contact" className="text-[12.5px]">
              Contact preference
            </Label>
            <select
              id="inquiry-contact"
              value={contactPreference}
              onChange={(event) => setContactPreference(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
            >
              {CONTACT_PREFERENCES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {contactPreference === "phone" ? (
            <div>
              <Label htmlFor="inquiry-phone" className="text-[12.5px]">
                Phone number
              </Label>
              <Input
                id="inquiry-phone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                className="mt-1.5 text-[13px]"
                placeholder="+94 ..."
                maxLength={24}
              />
            </div>
          ) : null}

          {error ? <p className="text-[12px] text-rose-700">{error}</p> : null}

          <p className="flex items-start gap-2 rounded-md border border-border bg-sand/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Sending an inquiry does not create an investment or any agreement. Please do not send
            money or identity documents through the platform.
          </p>

          <DialogFooter className="gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={sending} className="gap-2">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Send inquiry
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}