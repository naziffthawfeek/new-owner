import React from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

export const BEONZ_LOGO_URL =
  "https://base44.app/api/apps/6adb3df7bc31436481cb6425/files/mp/public/6adb3df7bc31436481cb6425/db078a692fcbb87000f91a5b399503b4_beonz-logo.jpeg";

const SIZES = {
  sm: "h-9 w-9 rounded-lg",
  md: "h-12 w-12 rounded-xl",
  lg: "h-16 w-16 rounded-2xl",
};

export default function BeonzLogo({ size = "md", label = false, tone = "dark", className }) {
  const light = tone === "light";
  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <span
        className={cn(
          "relative shrink-0 overflow-hidden bg-black ring-1 ring-white/10",
          SIZES[size] || SIZES.md
        )}
      >
        <Image
          src={BEONZ_LOGO_URL}
          alt="Beonz Technologies logo"
          className="h-full w-full object-cover"
          fittingType="fill"
        />
      </span>
      {label ? (
        <span className="flex min-w-0 flex-col leading-none">
          <span
            className={cn(
              "whitespace-nowrap text-[13px] font-medium tracking-[-0.01em]",
              light ? "text-sand" : "text-navy"
            )}
          >
            Beonz Technologies
          </span>
          <span
            className={cn(
              "mt-1.5 text-[9px] font-medium uppercase tracking-[0.22em]",
              light ? "text-gold-500" : "text-gold-600"
            )}
          >
            Beonz
          </span>
        </span>
      ) : null}
    </div>
  );
}