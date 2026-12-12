import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Home, LogOut, ShieldCheck, TrendingUp, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import SiteHeader from "@/components/layout/SiteHeader";

const ITEMS = [
  { label: "Home", to: "/", icon: Home, end: true },
  { label: "My profile", to: "/profile", icon: User },
  { label: "Investments", to: "/dashboard/investments", icon: TrendingUp },
];

const linkBase =
  "flex items-center gap-2 rounded-lg border px-3 py-2.5 text-[12.5px] font-medium leading-snug transition lg:rounded-md lg:border-0 lg:text-[13px]";

const linkIdle = "border-border bg-card text-navy/65 hover:bg-sand/80 hover:text-navy lg:bg-transparent";
const linkActive = "border-navy bg-navy text-sand";

export default function DashboardLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <div className="container-page flex-1 py-6 lg:py-12">
        <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-12">
          <aside className="min-w-0">
            <nav
              className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:flex lg:flex-col lg:gap-1"
              aria-label="Dashboard navigation"
            >
              {ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => cn(linkBase, isActive ? linkActive : linkIdle)}
                >
                  <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  {item.label}
                </NavLink>
              ))}
              {user?.role === "admin" ? (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    cn(
                      linkBase,
                      isActive
                        ? linkActive
                        : "border-border bg-card text-gold-600 hover:bg-gold-50 lg:bg-transparent"
                    )
                  }
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  Admin console
                </NavLink>
              ) : null}
              <button
                type="button"
                onClick={() => logout()}
                className={cn(linkBase, linkIdle, "hidden lg:flex")}
              >
                <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                Sign out
              </button>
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