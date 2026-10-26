import React from "react";
import { ClipboardCheck, FileCheck2, MessageSquareLock } from "lucide-react";

const ITEMS = [
  {
    icon: ClipboardCheck,
    title: "Listings reviewed before publication",
    body: "Every submission enters a pending-review queue. A moderator checks the listing for completeness and policy compliance before it appears publicly.",
  },
  {
    icon: FileCheck2,
    title: "Verification means a completed review",
    body: "A listing is only labelled as verification reviewed after our team has examined the supporting business documents the seller submitted. It is not an audit of the business.",
  },
  {
    icon: MessageSquareLock,
    title: "Private, business-specific inquiries",
    body: "Contact details are not published on listings. Buyers reach owners through the platform, and each conversation is visible only to its two participants.",
  },
];

export default function TrustPanel() {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {ITEMS.map((item) => (
        <div key={item.title} className="group glass lift press rounded-2xl p-5 sm:p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-100/70 text-gold-600 ring-1 ring-white/70 transition duration-300 group-hover:bg-gold-500/25">
            <item.icon className="h-[17px] w-[17px]" strokeWidth={1.6} />
          </span>
          <h3 className="mt-4 text-[14px] font-medium leading-snug text-navy sm:text-[14.5px]">
            {item.title}
          </h3>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground sm:text-[13px]">
            {item.body}
          </p>
        </div>
      ))}
    </div>
  );
}