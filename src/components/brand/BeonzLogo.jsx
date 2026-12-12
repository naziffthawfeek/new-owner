import React from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

export const BEONZ_LOGO_URL =
  "https://base44.app/api/apps/6adb3df7bc31436481cb6425/files/mp/public/6adb3df7bc31436481cb6425/70f74ecbc2b8998adfc6b2bc5f33d2a2_beonz-logo.png";

const SIZES = {
  sm: "h-8",
  md: "h-11",
  lg: "h-16",
};

/**
 * @param {{
 *   size?: "sm"|"md"|"lg",
 *   label?: boolean,
 *   tone?: "dark"|"light",
 *   chip?: boolean,
 *   className?: string
 * }} props
 */
export default function BeonzLogo({ size = "md", label = false, tone = "dark", chip = false, className }) {
  const light = tone === "light";
  return (
    <div className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center",
          chip && "rounded-xl bg-navy-950 px-2.5 py-1.5 ring-1 ring-white/10"
        )}
      >
        <Image
          src={BEONZ_LOGO_URL}
          alt="Beonz logo"
          className={cn("w-auto object-contain", SIZES[size] || SIZES.md)}
          fittingType="fit"
        />
      </span>
      {label ? (
        <span
          className={cn(
            "whitespace-nowrap font-display text-[17px] leading-none tracking-[-0.01em]",
            light ? "text-sand" : "text-navy"
          )}
        >
          Beonz
        </span>
      ) : null}
    </div>
  );
}