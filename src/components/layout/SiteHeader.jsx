import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { LogOut, Menu, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import Wordmark from "@/components/brand/Wordmark";
import NotificationBell from "@/components/layout/NotificationBell";
import UserMenu, { ACCOUNT_LINKS } from "@/components/profile/UserMenu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const NAV = [
  { label: "Explore", to: "/explore" },
  { label: "Categories", to: "/categories" },
  { label: "How it works", to: "/how-it-works" },
  { label: "About", to: "/about" },
  { label: "Help", to: "/help" },
];

const drawerLink =
  "flex items-center gap-2.5 rounded-lg px-3 py-3 text-[14px] font-medium transition";

export default function SiteHeader() {
  const { isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const close = () => setOpen(false);
  const isActive = (to) => location.pathname === to;

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/75 backdrop-blur-xl">
      <div className="container-page flex h-[68px] items-center justify-between gap-2 sm:h-[72px] sm:gap-3">
        <Wordmark />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          {isAuthenticated ? NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive: active }) =>
                cn(
                  "text-[13.5px] font-medium transition-colors",
                  active ? "text-navy" : "text-navy/60 hover:text-navy"
                )
              }
            >
              {item.label}
            </NavLink>
          )) : null}
        </nav>

        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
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
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md bg-navy px-2.5 py-2 text-[12px] font-medium text-sand transition hover:bg-navy-800 max-[359px]:hidden sm:px-4 sm:py-2.5 sm:text-[13px]"
              >
                Create account
              </Link>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="press flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-navy transition hover:bg-sand/70 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="flex w-[88%] max-w-sm flex-col gap-0 p-0">
              <SheetHeader className="border-b border-border px-5 pb-4 pt-5 text-left">
                <SheetTitle className="sr-only">Site menu</SheetTitle>
                <div onClick={close}>
                  <Wordmark />
                </div>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
                <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                  {NAV.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={close}
                      className={cn(
                        drawerLink,
                        isActive(item.to)
                          ? "bg-sand text-navy"
                          : "text-navy/70 hover:bg-sand/60 hover:text-navy"
                      )}
                    >
                      {item.label}
                    </Link>
                  ))}

                  {isAuthenticated ? (
                    <>
                      <p className="mt-4 px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                        My account
                      </p>
                      {ACCOUNT_LINKS.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={close}
                          className={cn(
                            drawerLink,
                            isActive(item.to)
                              ? "bg-sand text-navy"
                              : "text-navy/70 hover:bg-sand/60 hover:text-navy"
                          )}
                        >
                          <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                          {item.label}
                        </Link>
                      ))}
                    </>
                  ) : (
                    <>
                      <p className="mt-4 px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
                        Account
                      </p>
                      <Link
                        to="/login"
                        onClick={close}
                        className={cn(drawerLink, "text-navy/70 hover:bg-sand/60 hover:text-navy")}
                      >
                        Sign in
                      </Link>
                      <Link
                        to="/register"
                        onClick={close}
                        className={cn(drawerLink, "text-navy/70 hover:bg-sand/60 hover:text-navy")}
                      >
                        Create account
                      </Link>
                    </>
                  )}
                </nav>

                <Link
                  to="/list-business"
                  onClick={close}
                  className="mt-5 flex items-center justify-center gap-2 rounded-md bg-navy px-4 py-3 text-sm font-medium text-sand"
                >
                  <Plus className="h-4 w-4" /> Sell a business
                </Link>

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      logout();
                    }}
                    className="mt-3 flex w-full items-center gap-2 rounded-lg px-3 py-3 text-left text-[14px] font-medium text-rose-700 transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                    Sign out
                  </button>
                ) : null}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}