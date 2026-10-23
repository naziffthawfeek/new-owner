import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useCategories } from "@/hooks/useCategories";
import CategoryIcon from "@/components/common/CategoryIcon";

export default function CategoryGrid({ counts = {}, limit = 8 }) {
  const allCategories = useCategories();
  const categories = [...allCategories]
    .sort((a, b) => (counts[b.name] || 0) - (counts[a.name] || 0))
    .slice(0, limit);

  return (
    <div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            key={category.name}
            to={`/explore?category=${encodeURIComponent(category.name)}`}
            className="group flex items-start gap-3.5 rounded-lg border border-border bg-card p-4 transition hover:border-navy/20 hover:bg-white hover:shadow-[0_16px_35px_-28px_rgba(11,28,49,0.5)]"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-sand text-navy/70 transition group-hover:bg-navy group-hover:text-gold-500">
              <CategoryIcon name={category.icon} className="h-[17px] w-[17px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13.5px] font-medium leading-snug text-navy">
                {category.name}
              </span>
              <span className="mt-1 block text-[11.5px] text-muted-foreground">
                {counts[category.name] || 0} {counts[category.name] === 1 ? "listing" : "listings"}
              </span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-navy/20 transition group-hover:text-gold-600" />
          </Link>
        ))}
      </div>
      {limit < allCategories.length ? (
        <div className="mt-6">
          <Link
            to="/categories"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-navy underline-offset-4 hover:underline"
          >
            View all {allCategories.length} categories
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : null}
    </div>
  );
}