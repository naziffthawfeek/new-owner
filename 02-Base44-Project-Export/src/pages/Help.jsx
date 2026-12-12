import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Loader2, LifeBuoy } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SUPPORT_EMAIL } from "@/lib/contact";

const FAQS = [
  {
    q: "Do I need an account to browse businesses?",
    a: "You need a free account to browse the full marketplace. The sample listings on the home page are public. An account also lets you save businesses, contact a seller, or publish your own listing.",
  },
  {
    q: "What does 'verification reviewed' mean?",
    a: "It means the seller submitted business documentation and a moderator reviewed it. It is not an audit, valuation or guarantee — always request records and complete your own checks.",
  },
  {
    q: "Can I keep my business name private?",
    a: "Yes. When you create a listing you can mark it confidential. The public title and description are shown, but the business name field is withheld from public listing data. Contact details are never public.",
  },
  {
    q: "How long does review take?",
    a: "Submissions enter a pending-review queue and are checked for completeness and policy compliance. Your dashboard shows the current status of every listing, including any reason given for a rejection.",
  },
  {
    q: "Can I edit a published listing?",
    a: "Yes. Editing a published listing returns it to the review queue. You can also pause a listing at any time, which hides it from public search.",
  },
  {
    q: "Does New Owner handle payments or escrow?",
    a: "No. There are no payments, escrow or automatic transaction completion in this version. Negotiation and payment happen directly between buyer and seller.",
  },
  {
    q: "How do I report a suspicious listing or message?",
    a: "Use the 'Report listing' action on a business page, or report an abusive message from the conversation in your dashboard. Reports go to administrators and are not shown to the other party.",
  },
];

export default function Help() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    if (message.trim().length < 15) {
      setError("Please describe your question in at least 15 characters.");
      return;
    }
    setError("");
    setSending(true);
    try {
      await base44.entities.Report.create({
        reporter_id: user.id,
        reporter_email: user.email,
        reason: "Support request",
        details: `${subject.trim() || "Support request"}\n\n${message.trim()}`,
        status: "open",
      });
      setSent(true);
      setSubject("");
      setMessage("");
      toast({ title: "Message sent", description: "Our team will review your request." });
    } catch (err) {
      console.error(err);
      setError(`Your message could not be sent. Please email ${SUPPORT_EMAIL} instead.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <section className="border-b border-border bg-sand/60">
        <div className="container-page py-12 lg:py-16">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            Support
          </p>
          <h1 className="mt-2 font-display text-[32px] leading-tight text-navy sm:text-[40px]">
            Help and contact
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
            Answers to the questions we hear most, plus a direct line to the team that reviews listings
            and reports.
          </p>
        </div>
      </section>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
        <div>
          <h2 className="font-display text-[22px] text-navy">Common questions</h2>
          <Accordion type="single" collapsible className="mt-4">
            {FAQS.map((faq, index) => (
              <AccordionItem key={faq.q} value={`item-${index}`} className="border-border">
                <AccordionTrigger className="text-left text-[13.5px] font-medium text-navy hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[13px] leading-relaxed text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          <div className="mt-8 rounded-lg border border-border bg-card p-5">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 text-gold-600" />
              <div>
                <p className="text-[13px] font-medium text-navy">Prefer email?</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                  Write to{" "}
                  <a href={`mailto:${SUPPORT_EMAIL}`} className="text-navy underline underline-offset-4">
                    {SUPPORT_EMAIL}
                  </a>{" "}
                  and include the listing reference if your question is about a specific business.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-6 sm:p-7">
          <div className="flex items-center gap-2">
            <LifeBuoy className="h-4 w-4 text-gold-600" />
            <h2 className="font-display text-[20px] text-navy">Message the team</h2>
          </div>

          {!isAuthenticated ? (
            <div className="mt-4 rounded-md border border-border bg-sand/60 p-4">
              <p className="text-[13px] leading-relaxed text-navy/75">
                Sign in to send a message through the platform, or email us directly.
              </p>
              <Button asChild className="mt-4 w-full">
                <Link to={`/login?returnTo=${encodeURIComponent("/help")}`}>Sign in to continue</Link>
              </Button>
            </div>
          ) : sent ? (
            <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-[13px] font-medium text-emerald-900">Message received</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-emerald-900/80">
                Our team will review it and follow up by email if needed.
              </p>
              <Button variant="outline" className="mt-3" onClick={() => setSent(false)}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-4 space-y-4">
              <div>
                <Label htmlFor="help-subject" className="text-[12.5px]">
                  Subject
                </Label>
                <Input
                  id="help-subject"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                  placeholder="What is this about?"
                  className="mt-1.5 text-[13px]"
                  maxLength={120}
                />
              </div>
              <div>
                <Label htmlFor="help-message" className="text-[12.5px]">
                  Message
                </Label>
                <Textarea
                  id="help-message"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={5}
                  maxLength={2000}
                  placeholder="Include as much detail as you can."
                  className="mt-1.5 resize-none text-[13px]"
                />
                {error ? <p className="mt-1.5 text-[11.5px] text-rose-700">{error}</p> : null}
              </div>
              <Button type="submit" disabled={sending} className="w-full gap-2">
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {sending ? "Sending" : "Send message"}
              </Button>
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Messages are reviewed by the New Owner moderation team. Never send passwords or bank
                details.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}