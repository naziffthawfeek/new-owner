import React from "react";
import { Building2, LayoutGrid, TrendingUp } from "lucide-react";

const TABS = [
  { value: "all", label: "All opportunities", icon: LayoutGrid },
  { value: "business", label: "Businesses for sale", icon: Building2 },
  { value: "investment", label: "Investment opportunities", icon: TrendingUp },
];

export default function ExploreTabs({ value, onChange }) {
  return (
    <div className="no-scrollbar mt-5 flex gap-1.5 overflow-x-auto border-b border-border pb-px">
      {TABS.map((tab) => {
        const active = value === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={`relative flex shrink-0 items-center gap-1.5 px-3.5 py-2.5 text-[12.5px] font-medium transition ${
              active ? "text-navy" : "text-navy/50 hover:text-navy/75"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" strokeWidth={1.7} />
            {tab.label}
            {active ? <span className="absolute inset-x-2 -bottom-px h-0.5 bg-navy" /> : null}
          </button>
        );
      })}
    </div>
  );
}