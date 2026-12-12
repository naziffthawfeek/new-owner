import React from "react";
import { cn } from "@/lib/utils";

/**
 * @param {{
 *   eyebrow:string,
 *   title:string,
 *   updated:string,
 *   intro:string,
 *   sections:Array<{heading:string,paragraphs:string[],bullets?:string[]}>,
 *   className?:string
 * }} props
 */
export default function LegalPage({ eyebrow, title, updated, intro, sections, className }) {
  return (
    <div className={cn("container-page py-12 lg:py-16", className)}>
      <div className="max-w-3xl">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">{eyebrow}</p>
        <h1 className="mt-2 font-display text-[30px] leading-tight text-navy sm:text-[38px]">{title}</h1>
        <p className="mt-3 text-[12px] text-muted-foreground">Last updated {updated}</p>
        {intro ? (
          <p className="mt-6 text-[14px] leading-[1.85] text-navy/75">{intro}</p>
        ) : null}

        <div className="mt-8 space-y-8">
          {sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className="font-display text-[19px] text-navy">
                {index + 1}. {section.heading}
              </h2>
              <div className="mt-2 space-y-2.5">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-[13.5px] leading-[1.8] text-navy/70">
                    {paragraph}
                  </p>
                ))}
                {section.bullets ? (
                  <ul className="ml-4 list-disc space-y-2 text-[13.5px] leading-[1.8] text-navy/70">
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}