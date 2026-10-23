import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Building2, Bookmark, MessageSquare, UserCog, User, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import SiteHeader from "@/components/layout/SiteHeader";

const ITEMS = [
  { label: "Overview", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "My listings", to: "/dashboard/listings", icon: Building2 },
  { label: "Saved businesses", to: "/dashboard/saved", icon: Bookmark },
  { label: "Inquiries", to: "/dashboard/inquiries", icon: MessageSquare },
  { label: "My profile", to: "/profile", icon: User },
  { label: "Account", to: "/dashboard/settings", icon: UserCog },
];

export default function DashboardLayout() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <div className="container-page flex-1 py-8 lg:py-12">
        <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:gap-12">
          <aside>
            <p className="hidden px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground lg:block">
              My account
            </p>
            <nav
              className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:mx-0 lg:mt-3 lg:flex-col lg:overflow-visible lg:pb-0"
              aria-label="Dashboard navigation"
            >
              {ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-[13px] font-medium transition",
                      isActive
                        ? "bg-navy text-sand"
                        : "text-navy/65 hover:bg-sand/80 hover:text-navy"
                    )
                  }
                >
                  <item.icon className="h-4 w-4" strokeWidth={1.6} />
                  {item.label}
                </NavLink>
              ))}
              {user?.role === "admin" ? (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    cn(
                      "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-[13px] font-medium transition",
                      isActive
                        ? "bg-navy text-sand"
                        : "text-gold-600 hover:bg-gold-50"
                    )
                  }
                >
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.6} />
                  Admin console
                </NavLink>
              ) : null}
            </nav>
          </aside>

          <div className="min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}