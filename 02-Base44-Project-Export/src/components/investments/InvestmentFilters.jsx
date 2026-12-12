import React from "react";
import { Search, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PROVINCES, DISTRICTS, districtsForProvince } from "@/lib/marketplace";
import { FUNDING_PURPOSES, INVESTMENT_STRUCTURES } from "@/lib/investments";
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

export default function InvestmentFilters({ filters, update, onReset, activeCount }) {
  const categories = useCategories();
  const districtOptions = filters.province
    ? districtsForProvince(filters.province)
    : DISTRICTS.map((district) => district.name);

  const structureChip = (value) => {
    const active = filters.structure === value;
    return (
      <button
        key={value}
        type="button"
        onClick={() => update("structure", active ? "" : value)}
        className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition ${
          active
            ? "border-navy bg-navy text-sand"
            : "border-border bg-white text-navy/60 hover:text-navy"
        }`}
      >
        {INVESTMENT_STRUCTURES.find((item) => item.value === value)?.label}
      </button>
    );
  };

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
            placeholder="Search opportunities"
            className="pl-9 text-[13px]"
          />
        </div>
      </Field>

      <Field label="Industry">
        <select
          value={filters.category}
          onChange={(event) => update("category", event.target.value)}
          className={selectClass}
        >
          <option value="">All industries</option>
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
          onChange={(event) => update("province", event.target.value, { clearDistrict: true })}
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

      <Field label="Investment structure">
        <select
          value={filters.structure}
          onChange={(event) => update("structure", event.target.value)}
          className={selectClass}
        >
          <option value="">Any structure</option>
          {INVESTMENT_STRUCTURES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {structureChip("profit_sharing")}
          {structureChip("equity")}
        </div>
      </Field>

      <Field label="Funding purpose">
        <select
          value={filters.purpose}
          onChange={(event) => update("purpose", event.target.value)}
          className={selectClass}
        >
          <option value="">Any purpose</option>
          {FUNDING_PURPOSES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Total funding required (LKR)">
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min="0"
            inputMode="numeric"
            value={filters.minAmount}
            onChange={(event) => update("minAmount", event.target.value)}
            placeholder="Min"
            className="text-[13px]"
          />
          <span className="text-navy/30">–</span>
          <Input
            type="number"
            min="0"
            inputMode="numeric"
            value={filters.maxAmount}
            onChange={(event) => update("maxAmount", event.target.value)}
            placeholder="Max"
            className="text-[13px]"
          />
        </div>
      </Field>

      <Field label="I can invest up to (LKR)">
        <Input
          type="number"
          min="0"
          inputMode="numeric"
          value={filters.minInvestment}
          onChange={(event) => update("minInvestment", event.target.value)}
          placeholder="e.g. 500000"
          className="text-[13px]"
        />
        <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
          Shows opportunities whose minimum ticket fits your budget.
        </p>
      </Field>

      <Button variant="outline" className="w-full text-[12.5px]" onClick={onReset} type="button">
        Clear all filters
      </Button>
    </div>
  );
}