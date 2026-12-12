import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import BeonzLogo from "@/components/brand/BeonzLogo";

export default function BrandStrip() {
  return (
    <section className="container-page pb-10 sm:pb-14">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-sand/60 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 items-center gap-4">
          <BeonzLogo size="md" chip />
          <div className="min-w-0">
            <p className="text-[13px] font-medium leading-snug text-navy">
              New Owner is a platform of Beonz Technologies
            </p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              Designed and operated by Beonz Technologies — Beonz is the brand.
            </p>
          </div>
        </div>
        <Link
          to="/about"
          className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-medium text-gold-600 transition hover:text-navy"
        >
          About the company <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </section>
  );
}