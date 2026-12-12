import React from "react";
import UsersPanel from "@/components/admin/UsersPanel";

export default function RolesSection() {
  return (
    <div>
      <div className="rounded-lg border border-gold-600/30 bg-accent/50 px-3.5 py-3">
        <p className="text-[11.5px] leading-relaxed text-navy/80">
          Administrators can see and change every listing, inquiry and setting on the platform. Grant the
          role only to people who need full access.
        </p>
      </div>
      <div className="mt-6">
        <UsersPanel />
      </div>
    </div>
  );
}