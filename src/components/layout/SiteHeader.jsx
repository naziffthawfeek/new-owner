import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, LayoutDashboard, LogOut, Plus, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import { Image } from "@/components/ui/image";
import Wordmark from "@/components/brand/Wordmark";
import NotificationBell from "@/components/layout/NotificationBell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const NAV = [
  { label: "Explore", to: "/explore" },
  { label: "Categories", to: "/categories" },
  { label: "How it works", to: "/how-it-works" },
  { label: "About", to: "/about" },
  { label: "Help", to: "/help" },
];

export default function SiteHeader() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const initials = (user?.full_name || user?.email || "N")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 backdrop-blur">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <Wordmark />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "text-[13.5px] font-medium transition-colors",
                  isActive ? "text-navy" : "text-navy/60 hover:text-navy"
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          {isAuthenticated ? (
            <>
              <NotificationBell />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-full border border-border bg-white py-1 pl-1 pr-3 transition hover:border-navy/25"
                  >
                    <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-navy text-[11px] font-medium text-sand">
                      {user?.avatar_url ? (
                        <Image src={user.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        initials
                      )}
                    </span>
                    <span className="max-w-[110px] truncate text-[13px] font-medium text-navy">
                      {user?.display_name || user?.full_name || "Account"}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="cursor-pointer">
                      <LayoutDashboard className="mr-2 h-4 w-4" /> My dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/list-business" className="cursor-pointer">
                      <Plus className="mr-2 h-4 w-4" /> List a business
                    </Link>
                  </DropdownMenuItem>
                  {user?.role === "admin" ? (
                    <DropdownMenuItem asChild>
                      <Link to="/admin" className="cursor-pointer">
                        <ShieldCheck className="mr-2 h-4 w-4" /> Admin console
                      </Link>
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="cursor-pointer text-rose-700 focus:text-rose-700"
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Link
                to="/list-business"
                className="ml-1 inline-flex items-center gap-1.5 rounded-md bg-navy px-4 py-2.5 text-[13px] font-medium text-sand transition hover:bg-navy-800"
              >
                Sell a business
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 text-[13px] font-medium text-navy/70 transition hover:text-navy"
              >
                Sign in
              </Link>
              <Link
                to="/list-business"
                className="inline-flex items-center gap-1.5 rounded-md bg-navy px-4 py-2.5 text-[13px] font-medium text-sand transition hover:bg-navy-800"
              >
                Sell a business
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-md text-navy sm:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-border bg-white px-5 pb-6 pt-3 sm:hidden">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={cn(
                  "border-b border-border/60 py-3 text-sm font-medium",
                  location.pathname === item.to ? "text-navy" : "text-navy/70"
                )}
              >
                {item.label}
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="border-b border-border/60 py-3 text-sm font-medium text-navy/70"
                >
                  My dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    logout();
                  }}
                  className="border-b border-border/60 py-3 text-left text-sm font-medium text-rose-700"
                >
                  Sign out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="border-b border-border/60 py-3 text-sm font-medium text-navy/70"
              >
                Sign in
              </Link>
            )}
          </nav>
          <Link
            to="/list-business"
            onClick={() => setOpen(false)}
            className="mt-4 flex items-center justify-center gap-2 rounded-md bg-navy px-4 py-3 text-sm font-medium text-sand"
          >
            <Plus className="h-4 w-4" /> Sell a business
          </Link>
        </div>
      ) : null}
    </header>
  );
}