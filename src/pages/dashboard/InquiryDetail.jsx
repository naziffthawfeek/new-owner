import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Flag, Loader2, Send, CheckCircle2, RotateCcw, AlertTriangle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { INQUIRY_STATUS_META, REPORT_REASONS, formatDate, timeAgo } from "@/lib/marketplace";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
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
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);
  const endRef = useRef(null);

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
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length]);

  const isOwner = inquiry && user?.id === inquiry.listing_owner_id;

  const sendReply = async (event) => {
    event.preventDefault();
    if (reply.trim().length < 2) {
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
        status: inquiry.status === "closed" ? "responded" : "responded",
        last_activity: new Date().toISOString(),
        last_message_preview: body.slice(0, 140),
        owner_unread: isOwner ? false : true,
        buyer_unread: isOwner ? true : false,
      });

      const recipient = isOwner ? inquiry.buyer_id : inquiry.listing_owner_id;
      await base44.entities.Notification.create({
        user_id: recipient,
        title: "New reply on an inquiry",
        body: `${user.display_name || user.full_name || "A user"} replied about ${inquiry.listing_title}.`,
        link: `/dashboard/inquiries/${inquiry.id}`,
        type: "message",
        read: false,
      });

      setReply("");
      await load();
    } catch (err) {
      console.error(err);
      setError("Your reply could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const setStatus = async (status) => {
    try {
      await base44.entities.Inquiry.update(inquiry.id, { status });
      setInquiry({ ...inquiry, status });
      toast({ title: status === "closed" ? "Conversation closed" : "Conversation reopened" });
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
        details: reportDetails.trim() || "Reported from an inquiry conversation.",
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
        <Skeleton className="h-96 w-full rounded-lg" />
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
            <Link to="/dashboard/inquiries">Back to inquiries</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <Link
        to="/dashboard/inquiries"
        className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-navy/60 hover:text-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All inquiries
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge meta={INQUIRY_STATUS_META[inquiry.status]} />
            <span className="text-[11px] text-muted-foreground">
              {isOwner ? `From ${inquiry.buyer_name || "a buyer"}` : "You are the buyer"}
            </span>
          </div>
          <h1 className="mt-2 font-display text-[22px] leading-tight text-navy sm:text-[26px]">
            {inquiry.subject || inquiry.listing_title}
          </h1>
          <p className="mt-1.5 text-[12px] text-muted-foreground">
            About{" "}
            <Link to={`/business/${inquiry.listing_id}`} className="text-navy underline underline-offset-4">
              {inquiry.listing_title}
            </Link>{" "}
            · Started {formatDate(inquiry.created_date)}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {inquiry.status === "closed" ? (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setStatus("responded")}>
              <RotateCcw className="h-3.5 w-3.5" /> Reopen
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setStatus("closed")}>
              <CheckCircle2 className="h-3.5 w-3.5" /> Close
            </Button>
          )}
          <Button variant="ghost" size="sm" className="gap-1.5 text-navy/60" onClick={() => setReportOpen(true)}>
            <Flag className="h-3.5 w-3.5" /> Report
          </Button>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-border bg-card">
        <div className="max-h-[480px] space-y-4 overflow-y-auto p-5">
          {messages.map((message) => {
            const mine = message.sender_id === user.id;
            return (
              <div key={message.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] min-w-0 sm:max-w-[70%]`}>
                  <div
                    className={`whitespace-pre-wrap break-words rounded-lg px-4 py-3 text-[13px] leading-relaxed ${
                      mine
                        ? "rounded-br-sm bg-navy text-sand/90"
                        : "rounded-bl-sm border border-border bg-sand/50 text-navy/80"
                    }`}
                  >
                    {message.body}
                  </div>
                  <p className={`mt-1 text-[10.5px] text-muted-foreground ${mine ? "text-right" : ""}`}>
                    {mine ? "You" : message.sender_name || (isOwner ? inquiry.buyer_name : "Seller")} ·{" "}
                    {timeAgo(message.created_date)}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {inquiry.status === "closed" ? (
          <div className="border-t border-border bg-sand/40 px-5 py-4 text-center text-[12px] text-muted-foreground">
            This conversation is closed. Reopen it to send another message.
          </div>
        ) : (
          <form onSubmit={sendReply} className="border-t border-border p-4">
            <Label htmlFor="reply" className="sr-only">
              Reply
            </Label>
            <Textarea
              id="reply"
              value={reply}
              onChange={(event) => {
                setReply(event.target.value);
                if (error) setError("");
              }}
              rows={3}
              maxLength={3000}
              placeholder={isOwner ? "Reply to this buyer…" : "Write to the listing owner…"}
              className="resize-none text-[13px]"
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <span className="text-[11px] text-muted-foreground">
                {error ? <span className="text-rose-700">{error}</span> : "Keep personal documents off the platform."}
              </span>
              <Button type="submit" size="sm" disabled={sending} className="gap-1.5">
                {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Send reply
              </Button>
            </div>
          </form>
        )}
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