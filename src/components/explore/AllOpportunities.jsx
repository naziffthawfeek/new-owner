import React, { useEffect, useState } from "react";
import { ArrowRight, Building2, TrendingUp } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ListingCard from "@/components/listings/ListingCard";
import InvestmentCard from "@/components/investments/InvestmentCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function AllOpportunities({ onSelect }) {
  const [businesses, setBusinesses] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      base44.entities.BusinessListing.filter(
        { status: "published" },
        { sort: "-published_date", limit: 6 }
      ),
      base44.entities.InvestmentOpportunity.filter(
        { status: "published" },
        { sort: "-published_date", limit: 6 }
      ),
    ])
      .then(([businessPage, investmentPage]) => {
        if (!active) return;
        setBusinesses(businessPage?.items || []);
        setInvestments(investmentPage?.items || []);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const skeleton = (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2].map((key) => (
        <div key={key} className="overflow-hidden rounded-lg border border-border bg-card">
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-5 w-full" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="mt-8 space-y-12">
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-[20px] text-navy">
              <TrendingUp className="h-4 w-4 text-gold-600" /> Investment opportunities
            </h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Established businesses raising capital for growth.
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => onSelect("investment")}>
            View all investments <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="mt-5">
          {loading ? (
            skeleton
          ) : investments.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {investments.map((item) => (
                <InvestmentCard key={item.id} investment={item} />
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border bg-white/60 px-4 py-8 text-center text-[12.5px] text-muted-foreground">
              No investment opportunities are published yet.
            </p>
          )}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-[20px] text-navy">
              <Building2 className="h-4 w-4 text-navy/60" /> Businesses for sale
            </h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Operating businesses offered for acquisition.
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => onSelect("business")}>
            View all businesses <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
        <div className="mt-5">
          {loading ? (
            skeleton
          ) : businesses.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {businesses.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border bg-white/60 px-4 py-8 text-center text-[12.5px] text-muted-foreground">
              No businesses are published yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}