import React from "react";
import { cn } from "@/lib/utils";

export default function StatusBadge({ meta, className }) {
  if (!meta) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide",
        meta.className,
        className
      )}
    >
      {meta.label}
    </span>
  );
}