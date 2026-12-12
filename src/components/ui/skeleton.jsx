import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * @param {React.HTMLAttributes<HTMLDivElement> & {className?: string}} props
 */
function Skeleton({
  className,
  ...props
}) {
  return (
    (<div
      className={cn("animate-pulse rounded-md bg-primary/10", className)}
      {...props} />)
  );
}

export { Skeleton }
