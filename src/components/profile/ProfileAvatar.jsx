import React from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-[11px]",
  md: "h-12 w-12 text-[15px]",
  lg: "h-20 w-20 text-xl",
  xl: "h-24 w-24 text-2xl sm:h-28 sm:w-28 sm:text-3xl",
};

export const initialsFor = (name) =>
  String(name || "New Owner")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "NO";

/** @param {{src?: string, name?: string, size?: "xs"|"sm"|"md"|"lg"|"xl", className?: string}} props */
export default function ProfileAvatar({ src, name, size = "md", className }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-navy font-medium text-sand",
        SIZES[size],
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={name ? `${name} profile picture` : "Profile picture"}
          className="h-full w-full object-cover"
        />
      ) : (
        initialsFor(name)
      )}
    </span>
  );
}