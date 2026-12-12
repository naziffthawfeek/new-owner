import React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/** @param {{variant?: "dark"|"light", className?: string, to?: string}} props */
export default function Wordmark({ variant = "dark", className, to = "/" }) {
  const light = variant === "light";
  return (
    <Link
      to={to}
      className={cn("group inline-flex items-center gap-2.5 focus-visible:rounded-md", className)}
      aria-label="New Owner — home"
    >
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
        <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7" fill={light ? "#F7F4EC" : "#0E2138"} />
        <path
          d="M10 22V10l12 12V10"
          stroke={light ? "#0E2138" : "#C2A566"}
          strokeWidth="1.7"
          fill="none"
          strokeLinecap="square"
        />
      </svg>
      <span className="flex min-w-0 flex-col leading-none">
        <span
          className={cn(
            "whitespace-nowrap font-display text-[18px] leading-none tracking-[-0.01em] sm:text-[20px]",
            light ? "text-sand" : "text-navy"
          )}
        >
          New Owner
        </span>
        <span
          className={cn(
            "mt-1 whitespace-nowrap text-[8px] font-medium uppercase tracking-[0.22em] sm:text-[9px]",
            light ? "text-gold-500" : "text-gold-600"
          )}
        >
          Sri Lanka
        </span>
      </span>
    </Link>
  );
}