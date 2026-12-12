import React from "react";
import { Search, ChevronDown, SlidersHorizontal } from "lucide-react";
import { PROVINCES } from "@/lib/marketplace";
import { useCategories } from "@/hooks/useCategories";

const fieldClass =
  "h-10 w-full rounded-md border border-border bg-white px-3 text-[12.5px] text-navy placeholder:text-navy/40 focus:border-navy/30 focus:outline-none focus:ring-2 focus:ring-gold-600/30";

function SelectField({ label, value, onChange, children }) {
  return (
    <div className="relative w-full sm:w-44">
      <label className="sr-only">{label}</label>
      <select
        value={value}
        onChange={onChange}
        className={`${fieldClass} appearance-none pr-8`}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/45"
        strokeWidth={1.8}
      />
    </div>
  );
}

export default function FilterBar({
  filters,
  update,
  onOpenMore,
  searchPlaceholder,
  categoryPlaceholder,
}) {
  const categories = useCategories();

  return (
    <div className="mt-6 rounded-xl border border-border bg-muted/50 p-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy/40"
            strokeWidth={1.8}
          />
          <input
            value={filters.keyword}
            onChange={(event) => update("keyword", event.target.value)}
            placeholder={searchPlaceholder}
            className={`${fieldClass} pl-9`}
          />
        </div>

        <SelectField
          label="Category"
          value={filters.category}
          onChange={(event) => update("category", event.target.value)}
        >
          <option value="">{categoryPlaceholder}</option>
          {categories.map((category) => (
            <option key={category.name} value={category.name}>
              {category.name}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Province"
          value={filters.province}
          onChange={(event) => update("province", event.target.value, { clearDistrict: true })}
        >
          <option value="">Any province</option>
          {PROVINCES.map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </SelectField>

        <button
          type="button"
          onClick={onOpenMore}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-white px-3.5 text-[12.5px] font-medium text-navy transition hover:bg-secondary/60"
        >
          <SlidersHorizontal className="h-4 w-4" strokeWidth={1.8} />
          More filters
        </button>
      </div>
    </div>
  );
}