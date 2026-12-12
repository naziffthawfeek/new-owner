import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useCategories } from "@/hooks/useCategories";
import CategoryIcon from "@/components/common/CategoryIcon";
import { Skeleton } from "@/components/ui/skeleton";

export default function Categories() {
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const categories = useCategories();

  useEffect(() => {
    let active = true;
    base44.entities.BusinessListing.filter({ status: "published" }, { limit: 1000 })
      .then((result) => {
        if (!active) return;
        const map = {};
        (result?.items || result || []).forEach((row) => {
          map[row.category] = (map[row.category] || 0) + 1;
        });
        setCounts(map);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="border-b border-border bg-sand/60">
        <div className="container-page py-12 lg:py-16">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            Sectors
          </p>
          <h1 className="mt-2 max-w-2xl font-display text-[32px] leading-tight text-navy sm:text-[40px]">
            Business categories on New Owner
          </h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
            Listings are organised by the sector the business operates in, so you can follow the
            industries you know best. Counts show currently published businesses.
          </p>
        </div>
      </section>

      <div className="container-page py-10 lg:py-14">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((key) => (
              <Skeleton key={key} className="h-36 w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/explore?category=${encodeURIComponent(category.name)}`}
                className="group flex h-full flex-col rounded-lg border border-border bg-card p-6 transition hover:border-navy/20 hover:shadow-[0_20px_40px_-32px_rgba(11,28,49,0.5)]"
              >
                <div className="flex items-start justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-sand text-navy/70 transition group-hover:bg-navy group-hover:text-gold-500">
                    <CategoryIcon name={category.icon} className="h-[18px] w-[18px]" />
                  </span>
                  <span className="text-[11.5px] text-muted-foreground">
                    {counts[category.name] || 0} listed
                  </span>
                </div>
                <h2 className="mt-4 font-display text-[18px] leading-snug text-navy">
                  {category.name}
                </h2>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  {category.blurb}
                </p>
                <p className="mt-3 text-[11.5px] text-navy/45">
                  {category.subcategories.slice(0, 3).join(" · ")}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-navy">
                  Browse listings
                  <ArrowUpRight className="h-3 w-3 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}