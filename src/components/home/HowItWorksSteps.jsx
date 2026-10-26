import React from "react";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    number: "01",
    title: "Browse and shortlist",
    body: "Explore reviewed listings by category, district and asking price. Save the businesses worth a closer look to your account.",
  },
  {
    number: "02",
    title: "Ask the owner, privately",
    body: "Send a business-specific inquiry. Conversations stay between you and the listing owner inside New Owner.",
  },
  {
    number: "03",
    title: "Review and negotiate",
    body: "Request supporting documents, complete your own due diligence and negotiate directly with the seller.",
  },
];

export default function HowItWorksSteps({ tone = "light", className }) {
  const dark = tone === "dark";
  return (
    <div className={cn("grid gap-3 sm:gap-4", className)}>
      {STEPS.map((step) => (
        <div
          key={step.number}
          className={cn(
            "group rounded-2xl p-5 sm:p-6",
            dark ? "border border-white/10 bg-navy" : "glass lift press"
          )}
        >
          <span
            className={cn(
              "font-display text-sm transition duration-300",
              dark ? "text-gold-500" : "text-gold-600 group-hover:text-gold-500"
            )}
          >
            {step.number}
          </span>
          <h3 className={cn("mt-2.5 font-display text-[18px] sm:text-[19px]", dark ? "text-sand" : "text-navy")}>
            {step.title}
          </h3>
          <p
            className={cn(
              "mt-2 text-[13.5px] leading-relaxed",
              dark ? "text-sand/65" : "text-muted-foreground"
            )}
          >
            {step.body}
          </p>
        </div>
      ))}
    </div>
  );
}