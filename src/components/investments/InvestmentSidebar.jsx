import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CalendarClock, Coins, Flag, MessageSquare, Send, TrendingUp } from "lucide-react";
import { formatLKR } from "@/lib/marketplace";
import { structureLabel, structureSummary } from "@/lib/investments";
import SaveButton from "@/components/listings/SaveButton";
import { Button } from "@/components/ui/button";

const money = (value) =>
  value === null || value === undefined || value === "" ? "To be discussed" : formatLKR(value);

export default function InvestmentSidebar({ investment, isOwner, onInquiry, onMessage, onReport }) {
  const max = investment.max_investment;

  return (
    <aside className="min-w-0 md:sticky md:top-24">
      <div className="glass rounded-2xl p-5">
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Total investment required
        </p>
        <p className="mt-1.5 font-display text-[26px] leading-tight text-navy">
          {money(investment.investment_required)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-white/70 bg-white/60 p-3">
          <div className="min-w-0">
            <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">Minimum</p>
            <p className="mt-1 truncate text-[13.5px] font-medium text-navy">
              {money(investment.min_investment)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">Maximum</p>
            <p className="mt-1 truncate text-[13.5px] font-medium text-navy">
              {max ? money(max) : "No cap"}
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-1.5 text-[12.5px] text-navy/75">
          <p className="inline-flex items-center gap-1.5 font-medium">
            <TrendingUp className="h-3.5 w-3.5 text-gold-600" strokeWidth={1.7} />
            {structureLabel(investment.structure)}
          </p>
          <p className="text-[12px] leading-relaxed text-muted-foreground">
            {structureSummary(investment)}
          </p>
          {investment.funding_deadline ? (
            <p className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.6} />
              Preferred funding deadline:{" "}
              {new Date(investment.funding_deadline).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          ) : null}
          {investment.investors_accepted ? (
            <p className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
              <Coins className="h-3.5 w-3.5" strokeWidth={1.6} />
              Accepting up to {investment.investors_accepted} investor
              {investment.investors_accepted === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>

        {isOwner ? (
          <div className="mt-5 space-y-2">
            <Button asChild className="w-full gap-2">
              <Link to={`/list-investment?edit=${investment.id}`}>Manage this opportunity</Link>
            </Button>
            <p className="text-center text-[11px] text-muted-foreground">
              You are viewing your own investment opportunity.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-2">
            <Button onClick={onInquiry} className="w-full gap-2">
              <Send className="h-4 w-4" /> Send investment inquiry
            </Button>
            <Button variant="outline" onClick={onMessage} className="w-full gap-2">
              <MessageSquare className="h-4 w-4" /> Message owner
            </Button>
            <SaveButton
              listing={investment}
              kind="investment"
              path={`/investments/${investment.id}`}
              withLabel
              className="w-full"
            />
          </div>
        )}

        <button
          type="button"
          onClick={onReport}
          className="mt-4 flex w-full items-center justify-center gap-1.5 text-[11.5px] text-muted-foreground transition hover:text-rose-700"
        >
          <Flag className="h-3 w-3" /> Report this opportunity
        </button>
      </div>

      <div className="mt-3 rounded-lg border border-amber-200/70 bg-amber-50/70 p-3.5">
        <p className="flex items-start gap-2 text-[11px] leading-relaxed text-amber-900">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Investment involves risk, including the loss of your capital. New Owner does not verify
          owner-provided figures and does not handle investment funds.
        </p>
      </div>
    </aside>
  );
}