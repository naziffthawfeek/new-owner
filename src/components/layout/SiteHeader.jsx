import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { LogOut, Menu, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import Wordmark from "@/components/brand/Wordmark";
import NotificationBell from "@/components/layout/NotificationBell";
import UserMenu, { ACCOUNT_LINKS } from "@/components/profile/UserMenu";

const NAV = [
  { label: "Explore", to: "/explore" },
  { label: "Categories", to: "/categories" },
  { label: "How it works", to: "/how-it-works" },
  { label: "About", to: "/about" },
  { label: "Help", to: "/help" },
];

export default function SiteHeader() {
  const { isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/75 backdrop-blur-xl">
      <div className="container-page flex h-[72px] items-center justify-between gap-2 sm:gap-3">
        <Wordmark />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {isAuthenticated ? NAV.map((item) => (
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
          )) : null}
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <div className="hidden sm:block">
                <NotificationBell />
              </div>
              <UserMenu />
              <Link
                to="/list-business"
                className="ml-1 hidden items-center gap-1.5 rounded-md bg-navy px-4 py-2.5 text-[13px] font-medium text-sand transition hover:bg-navy-800 sm:inline-flex"
              >
                Sell a business
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden px-3 py-2 text-[13px] font-medium text-navy/70 transition hover:text-navy sm:inline-flex"
              >
                Sign in
              </Link>
              <Link
                to="/list-business"
                className="hidden px-3 py-2 text-[13px] font-medium text-navy/70 transition hover:text-navy sm:inline-flex"
              >
                Sell a business
              </Link>
              <Link
                to="/register"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-navy px-3 py-2 text-[12px] font-medium text-sand transition hover:bg-navy-800 sm:px-4 sm:py-2.5 sm:text-[13px]"
              >
                Create account
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex h-9 w-9 items-center justify-center rounded-md text-navy sm:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border bg-white px-5 pb-6 pt-3 sm:hidden">
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {isAuthenticated ? (
              <Link
                to="/"
                onClick={close}
                className="border-b border-border/60 py-3 text-sm font-medium text-navy/70"
              >
                Home
              </Link>
            ) : null}

            {isAuthenticated ? NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={close}
                className={cn(
                  "border-b border-border/60 py-3 text-sm font-medium",
                  location.pathname === item.to ? "text-navy" : "text-navy/70"
                )}
              >
                {item.label}
              </Link>
            )) : null}

            {isAuthenticated ? (
              <>
                {ACCOUNT_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={close}
                    className={cn(
                      "flex items-center gap-2 border-b border-border/60 py-3 text-sm font-medium",
                      location.pathname === item.to ? "text-navy" : "text-navy/70"
                    )}
                  >
                    <item.icon className="h-4 w-4" strokeWidth={1.6} />
                    {item.label}
                  </Link>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    close();
                    logout();
                  }}
                  className="flex items-center gap-2 border-b border-border/60 py-3 text-left text-sm font-medium text-rose-700"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.6} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={close}
                  className="border-b border-border/60 py-3 text-sm font-medium text-navy/70"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={close}
                  className="border-b border-border/60 py-3 text-sm font-medium text-navy/70"
                >
                  Create account
                </Link>
              </>
            )}
          </nav>

          <Link
            to="/list-business"
            onClick={close}
            className="mt-4 flex items-center justify-center gap-2 rounded-md bg-navy px-4 py-3 text-sm font-medium text-sand"
          >
            <Plus className="h-4 w-4" /> Sell a business
          </Link>
        </div>
      ) : null}
    </header>
  );
}