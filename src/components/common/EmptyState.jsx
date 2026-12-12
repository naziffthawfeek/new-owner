import React from "react";
import { cn } from "@/lib/utils";

/**
 * @param {{
 *   icon?: React.ComponentType<{className?: string, strokeWidth?: string|number}>,
 *   title: React.ReactNode,
 *   description?: React.ReactNode,
 *   action?: React.ReactNode,
 *   className?: string
 * }} props
 */
export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-white/60 px-6 py-14 text-center",
        className
      )}
    >
      {Icon ? (
        <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-sand text-navy/70">
          <Icon className="h-5 w-5" strokeWidth={1.5} />
        </span>
      ) : null}
      <h3 className="text-base font-medium text-navy">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}