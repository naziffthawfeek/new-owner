import React from "react";
import { Outlet } from "react-router-dom";
import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import AmbientBackdrop from "@/components/layout/AmbientBackdrop";

export default function PublicLayout() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <AmbientBackdrop />
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}