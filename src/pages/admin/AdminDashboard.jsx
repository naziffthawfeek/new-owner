import React, { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Flag,
  BadgeCheck,
  Users,
  FolderTree,
  ShieldAlert,
  ShieldCheck,
  Settings,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import SiteHeader from "@/components/layout/SiteHeader";
import AdminOverview from "@/components/admin/AdminOverview";
import ModerationQueue from "@/components/admin/ModerationQueue";
import ReportsQueue from "@/components/admin/ReportsQueue";
import VerificationQueue from "@/components/admin/VerificationQueue";
import UsersPanel from "@/components/admin/UsersPanel";
import CategoriesPanel from "@/components/admin/CategoriesPanel";
import InvestmentsPanel from "@/components/admin/InvestmentsPanel";
import PrivacyAcceptances from "@/components/admin/PrivacyAcceptances";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";

const TABS = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "listings", label: "Listings", icon: Building2 },
  { key: "investments", label: "Investments", icon: TrendingUp },
  { key: "reports", label: "Reports", icon: Flag },
  { key: "verifications", label: "Verification", icon: BadgeCheck },
  { key: "users", label: "Users", icon: Users },
  { key: "privacy", label: "Privacy", icon: ShieldCheck },
  { key: "categories", label: "Categories", icon: FolderTree },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState("overview");

  if (!user) return <Navigate to="/login" replace />;

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader />
        <div className="container-page flex-1 py-16">
          <EmptyState
            icon={ShieldAlert}
            title="Administrator access only"
            description="This area is restricted to administrators. If you believe your account should have access, contact the marketplace team."
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <div className="container-page flex-1 py-8 lg:py-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
              Administration
            </p>
            <h1 className="mt-2 font-display text-[28px] leading-tight text-navy sm:text-[34px]">
              Admin console
            </h1>
            <p className="mt-2 text-[13px] text-muted-foreground">
              Moderation, verification, reports and marketplace management.
            </p>
          </div>
          <Button asChild variant="outline" className="gap-1.5">
            <Link to="/admin/settings">
              <Settings className="h-3.5 w-3.5" />
              Admin settings
            </Link>
          </Button>
        </div>

        <div className="mt-6 flex flex-wrap gap-1 border-b border-border pb-px">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`relative flex shrink-0 items-center gap-1.5 px-3.5 py-2.5 text-[12.5px] font-medium transition ${
                tab === item.key ? "text-navy" : "text-navy/50 hover:text-navy/75"
              }`}
            >
              <item.icon className="h-3.5 w-3.5" strokeWidth={1.7} />
              {item.label}
              {tab === item.key ? (
                <span className="absolute inset-x-2 -bottom-px h-0.5 bg-navy" />
              ) : null}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {tab === "overview" ? <AdminOverview /> : null}
          {tab === "listings" ? <ModerationQueue /> : null}
          {tab === "investments" ? <InvestmentsPanel /> : null}
          {tab === "reports" ? <ReportsQueue /> : null}
          {tab === "verifications" ? <VerificationQueue /> : null}
          {tab === "users" ? <UsersPanel /> : null}
          {tab === "privacy" ? <PrivacyAcceptances /> : null}
          {tab === "categories" ? <CategoriesPanel /> : null}
        </div>
      </div>
    </div>
  );
}