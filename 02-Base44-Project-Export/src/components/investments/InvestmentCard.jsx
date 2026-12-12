import React from "react";
import { Link } from "react-router-dom";
import { MapPin, TrendingUp, Coins, CalendarClock } from "lucide-react";
import { Image } from "@/components/ui/image";
import { formatLKR } from "@/lib/marketplace";
import CategoryIcon from "@/components/common/CategoryIcon";
import SaveButton from "@/components/listings/SaveButton";
import { structureLabel, structureSummary, purposeLabel } from "@/lib/investments";

const money = (value) =>
  value === null || value === undefined || value === "" ? "To be discussed" : formatLKR(value);

export default function InvestmentCard({ investment }) {
  const photo = investment.photos?.[0];
  const href = `/investments/${investment.id}`;

  return (
    <article className="group glass lift press relative flex h-full flex-col overflow-hidden rounded-2xl">
      <Link to={href} className="sheen relative block aspect-[4/3] overflow-hidden bg-navy-900">
        {photo ? (
          <Image
            src={photo}
            alt={investment.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-900 to-navy-700 text-gold-100/60">
            <TrendingUp className="h-10 w-10" strokeWidth={1.4} />
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-600/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
            <TrendingUp className="h-3 w-3" /> Investment
          </span>
        </div>
      </Link>

      <div className="absolute right-3 top-3">
        <SaveButton listing={investment} kind="investment" path={href} />
      </div>

      <Link to={href} className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-gold-600">
          <CategoryIcon category={investment.category} className="h-3.5 w-3.5" />
          <span className="truncate">{investment.category}</span>
        </div>

        <h3 className="mt-2 line-clamp-2 font-display text-[16px] font-medium leading-snug text-navy sm:text-[17px]">
          {investment.title}
        </h3>

        <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
          <span className="truncate">
            {investment.location ? `${investment.location}, ` : ""}
            {investment.district} District
          </span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-white/70 bg-white/60 p-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
              <Coins className="h-3 w-3" strokeWidth={1.7} /> Funding required
            </p>
            <p className="mt-1 truncate font-display text-[15px] text-navy">
              {money(investment.investment_required)}
            </p>
          </div>
          <div className="min-w-0">
            <p className="text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">Minimum</p>
            <p className="mt-1 truncate font-display text-[15px] text-navy">
              {money(investment.min_investment)}
            </p>
          </div>
        </div>

        <div className="mt-3 space-y-1.5 text-[11.5px] text-muted-foreground">
          <p className="font-medium text-navy/80">{structureLabel(investment.structure)}</p>
          <p className="truncate">{structureSummary(investment)}</p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/60 pt-4">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.6} />
            {investment.funding_deadline
              ? `Closes ${new Date(investment.funding_deadline).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                })}`
              : purposeLabel(investment.funding_purpose) || "Open"}
          </span>
          <span className="text-[12px] font-medium text-navy group-hover:underline">View details</span>
        </div>
      </Link>
    </article>
  );
}