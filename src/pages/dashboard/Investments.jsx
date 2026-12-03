import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, TrendingUp, Bookmark } from "lucide-react";
import MyInvestmentListings from "@/components/investments/MyInvestmentListings";
import MyInvestmentInterests from "@/components/investments/MyInvestmentInterests";
import { Button } from "@/components/ui/button";

const TABS = [
  { key: "listings", label: "My investment listings", icon: TrendingUp },
  { key: "interests", label: "My investment interests", icon: Bookmark },
];

export default function Investments() {
  const [tab, setTab] = useState("listings");

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            Investments
          </p>
          <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">
            Investment opportunities
          </h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
            Opportunities you have published, and the ones you are exploring as an investor.
          </p>
        </div>
        <Button asChild className="w-full gap-1.5 sm:w-auto">
          <Link to="/list-investment">
            <Plus className="h-4 w-4" /> New opportunity
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5 border-b border-border pb-px">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-[12.5px] font-medium transition ${
              tab === item.key ? "text-navy" : "text-navy/50 hover:text-navy/75"
            }`}
          >
            <item.icon className="h-3.5 w-3.5" strokeWidth={1.7} />
            {item.label}
            {tab === item.key ? <span className="absolute inset-x-2 -bottom-px h-0.5 bg-navy" /> : null}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "listings" ? <MyInvestmentListings /> : <MyInvestmentInterests />}
      </div>
    </div>
  );
}