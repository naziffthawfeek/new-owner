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
            className="group glass lift press flex items-center gap-3.5 rounded-2xl p-3.5 sm:items-start sm:p-4"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/70 text-navy/70 ring-1 ring-white/70 transition duration-300 group-hover:bg-navy group-hover:text-gold-500">
              <CategoryIcon name={category.icon} className="h-[17px] w-[17px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium leading-snug text-navy sm:text-[13.5px]">
                {category.name}
              </span>
              <span className="mt-1 block text-[11px] text-muted-foreground sm:text-[11.5px]">
                {counts[category.name] || 0} {counts[category.name] === 1 ? "listing" : "listings"}
              </span>
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-navy/25 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-600" />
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