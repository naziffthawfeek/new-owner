import React from "react";
import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PROVINCES, DISTRICTS, districtsForProvince } from "@/lib/marketplace";
import { useCategories } from "@/hooks/useCategories";

const selectClass =
  "w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:border-navy/30 focus:outline-none focus:ring-2 focus:ring-gold-600/30";

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function FilterPanel({ filters, update, onReset, activeCount }) {
  const categories = useCategories();
  const districtOptions = filters.province ? districtsForProvince(filters.province) : DISTRICTS.map((d) => d.name);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-medium text-navy">Filters</h2>
        {activeCount > 0 ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-[11.5px] font-medium text-gold-600 hover:underline"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        ) : null}
      </div>

      <Field label="Keyword">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/35" />
          <Input
            value={filters.keyword}
            onChange={(event) => update("keyword", event.target.value)}
            placeholder="Search listings"
            className="pl-9 text-[13px]"
          />
        </div>
      </Field>

      <Field label="Category">
        <select
          value={filters.category}
          onChange={(event) => update("category", event.target.value)}
          className={selectClass}
        >
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.name} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Province">
        <select
          value={filters.province}
          onChange={(event) => {
            update("province", event.target.value, { clearDistrict: true });
          }}
          className={selectClass}
        >
          <option value="">Any province</option>
          {PROVINCES.map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </select>
      </Field>

      <Field label="District">
        <select
          value={filters.district}
          onChange={(event) => update("district", event.target.value)}
          className={selectClass}
        >
          <option value="">Any district</option>
          {districtOptions.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Asking price (LKR)">
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min="0"
            inputMode="numeric"
            value={filters.minPrice}
            onChange={(event) => update("minPrice", event.target.value)}
            placeholder="Min"
            className="text-[13px]"
          />
          <span className="text-navy/30">–</span>
          <Input
            type="number"
            min="0"
            inputMode="numeric"
            value={filters.maxPrice}
            onChange={(event) => update("maxPrice", event.target.value)}
            placeholder="Max"
            className="text-[13px]"
          />
        </div>
      </Field>

      <Field label="Years in operation">
        <Input
          type="number"
          min="0"
          value={filters.minYears}
          onChange={(event) => update("minYears", event.target.value)}
          placeholder="At least"
          className="text-[13px]"
        />
      </Field>

      <div className="space-y-3 border-t border-border pt-5">
        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={filters.profitable}
            onCheckedChange={(checked) => update("profitable", Boolean(checked))}
            className="mt-0.5"
          />
          <span className="text-[12.5px] leading-snug text-navy/80">
            Only listings with disclosed net profit
          </span>
        </label>
        <label className="flex cursor-pointer items-start gap-2.5">
          <Checkbox
            checked={filters.verified}
            onCheckedChange={(checked) => update("verified", Boolean(checked))}
            className="mt-0.5"
          />
          <span className="text-[12.5px] leading-snug text-navy/80">
            Only verification-reviewed listings
          </span>
        </label>
      </div>

      <Button variant="outline" className="w-full text-[12.5px]" onClick={onReset} type="button">
        Clear all filters
      </Button>
    </div>
  );
}