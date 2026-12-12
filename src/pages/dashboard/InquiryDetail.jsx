import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, Flag, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { REPORT_REASONS, formatCompactLKR } from "@/lib/marketplace";
import EmptyState from "@/components/common/EmptyState";
import ChatHeader from "@/components/messages/ChatHeader";
import ChatThread from "@/components/messages/ChatThread";
import ChatComposer from "@/components/messages/ChatComposer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function InquiryDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [inquiry, setInquiry] = useState(null);
  const [listing, setListing] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);

  const load = async () => {
    try {
      const record = await base44.entities.Inquiry.get(id);
      if (!record) {
        setInquiry(null);
        return;
      }
      setInquiry(record);

      const page = await base44.entities.Message.filter(
        { inquiry_id: id },
        { sort: "created_date", limit: 200 }
      );
      setMessages(page?.items || []);

      try {
        const listingRecord =
          record.kind === "investment"
            ? await base44.entities.InvestmentOpportunity.get(record.listing_id)
            : await base44.entities.BusinessListing.get(record.listing_id);
        setListing(listingRecord || null);
      } catch {
        setListing(null);
      }

      const isOwner = record.listing_owner_id === user.id;
      if (isOwner && record.owner_unread) {
        await base44.entities.Inquiry.update(record.id, { owner_unread: false });
        setInquiry({ ...record, owner_unread: false });
      } else if (!isOwner && record.buyer_unread) {
        await base44.entities.Inquiry.update(record.id, { buyer_unread: false });
        setInquiry({ ...record, buyer_unread: false });
      }
    } catch (err) {
      console.error(err);
      setInquiry(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    load();
  }, [id, user?.id]);

  useEffect(() => {
    if (!id) return undefined;
    const unsubscribe = base44.entities.Message.subscribe((event) => {
      const record = event?.data;
      if (!record || record.inquiry_id !== id || event.type === "delete") return;
      setMessages((previous) =>
        previous.some((item) => item.id === record.id)
          ? previous
          : [...previous, record]
      );
    });
    return () => {
      const result = unsubscribe();
      if (result && typeof result.then === "function") {
        void result;
      }
    };
  }, [id]);

  const isOwner = inquiry && user?.id === inquiry.listing_owner_id;

  const sendReply = async (event) => {
    event.preventDefault();
    if (reply.trim().length < 1) {
      setError("Write a message before sending.");
      return;
    }
    setError("");
    setSending(true);
    try {
      const body = reply.trim();
      await base44.entities.Message.create({
        inquiry_id: inquiry.id,
        listing_id: inquiry.listing_id,
        sender_id: user.id,
        sender_name: user.display_name || user.full_name || "User",
        body,
        buyer_id: inquiry.buyer_id,
        listing_owner_id: inquiry.listing_owner_id,
      });

      await base44.entities.Inquiry.update(inquiry.id, {
        status: "responded",
        last_activity: new Date().toISOString(),
        last_message_preview: body.slice(0, 140),
        owner_unread: isOwner ? false : true,
        buyer_unread: isOwner ? true : false,
      });

      const recipient = isOwner ? inquiry.buyer_id : inquiry.listing_owner_id;
      await base44.entities.Notification.create({
        user_id: recipient,
        title: "New message",
        body: `${user.display_name || user.full_name || "A user"} sent a message about ${inquiry.listing_title}.`,
        link: `/dashboard/inquiries/${inquiry.id}`,
        type: "message",
        read: false,
      });

      setReply("");
      await load();
    } catch (err) {
      console.error(err);
      setError("Your message could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const setStatus = async (status) => {
    try {
      await base44.entities.Inquiry.update(inquiry.id, { status });
      setInquiry({ ...inquiry, status });
      toast({ title: status === "closed" ? "Chat closed" : "Chat reopened" });
    } catch (err) {
      console.error(err);
      toast({ title: "Could not update the conversation", variant: "destructive" });
    }
  };

  const submitReport = async () => {
    setReporting(true);
    try {
      await base44.entities.Report.create({
        listing_id: inquiry.listing_id,
        listing_title: inquiry.listing_title,
        reporter_id: user.id,
        reporter_email: user.email,
        reason: REPORT_REASONS[4],
        details: reportDetails.trim() || "Reported from a conversation.",
        status: "open",
      });
      toast({ title: "Report submitted", description: "Our moderation team will review it." });
      setReportOpen(false);
      setReportDetails("");
    } catch (err) {
      console.error(err);
      toast({ title: "Report failed", variant: "destructive" });
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-[520px] w-full rounded-xl" />
      </div>
    );
  }

  if (!inquiry) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Conversation unavailable"
        description="This conversation does not exist, or your account is not a participant in it."
        action={
          <Button asChild>
            <Link to="/dashboard/inquiries">Back to messages</Link>
          </Button>
        }
      />
    );
  }

  const thread = messages.length
    ? messages
    : [
        {
          id: "initial",
          body: inquiry.message,
          sender_id: inquiry.buyer_id,
          sender_name: inquiry.buyer_name,
          created_date: inquiry.created_date,
        },
      ];

  const counterpart = isOwner
    ? inquiry.buyer_name || "Buyer"
    : listing?.business_name || inquiry.listing_title;
  const subtitle = isOwner
    ? inquiry.listing_title
    : [
        listing ? formatCompactLKR(listing.asking_price ?? listing.investment_required) : null,
        listing?.district || listing?.location,
      ]
        .filter(Boolean)
        .join(" · ") || "Private conversation about this business";

  return (
    <div>
      <div className="mb-3 hidden items-center justify-between gap-3 sm:flex">
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">Messages</p>
          <p className="mt-1 truncate text-[12px] text-muted-foreground">
            Private chat with the {isOwner ? "buyer" : "listing owner"} about{" "}
            <Link
              to={
                inquiry.kind === "investment"
                  ? `/investments/${inquiry.listing_id}`
                  : `/business/${inquiry.listing_id}`
              }
              className="text-navy underline underline-offset-4"
            >
              {inquiry.listing_title}
            </Link>
          </p>
        </div>
        <p className="shrink-0 text-[11px] text-muted-foreground">
          Do not share bank details or documents here.
        </p>
      </div>

      <div className="flex h-[calc(100dvh-13rem)] min-h-[430px] flex-col overflow-hidden rounded-xl border border-border bg-card sm:h-[620px]">
        <ChatHeader
          photo={isOwner ? null : listing?.photos?.[0]}
          name={counterpart}
          subtitle={subtitle}
          status={inquiry.status}
          listingId={inquiry.listing_id}
          onClose={() => setStatus("closed")}
          onReopen={() => setStatus("responded")}
          onReport={() => setReportOpen(true)}
        />
        <ChatThread
          messages={thread}
          userId={user?.id}
          listing={listing}
          inquiry={inquiry}
        />
        <ChatComposer
          value={reply}
          onChange={(value) => {
            setReply(value);
            if (error) setError("");
          }}
          onSubmit={sendReply}
          sending={sending}
          disabled={inquiry.status === "closed"}
          disabledNote="This chat is closed. Reopen it from the menu above to send another message."
          placeholder={isOwner ? "Reply to this buyer" : "Message the seller about this business"}
          error={error}
        />
      </div>

      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-navy">Report this conversation</DialogTitle>
            <DialogDescription className="text-[13px] leading-relaxed">
              Tell our moderation team what happened. Reports are not shared with the other participant.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-2">
            <Label htmlFor="report-details" className="text-[12.5px]">
              What should we know?
            </Label>
            <Textarea
              id="report-details"
              value={reportDetails}
              onChange={(event) => setReportDetails(event.target.value)}
              rows={4}
              maxLength={1500}
              className="mt-1.5 resize-none text-[13px]"
              placeholder="Describe the messages or behaviour you are reporting."
            />
          </div>
          <DialogFooter className="mt-2 gap-2">
            <Button variant="outline" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submitReport} disabled={reporting} className="gap-2">
              {reporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />}
              Submit report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}