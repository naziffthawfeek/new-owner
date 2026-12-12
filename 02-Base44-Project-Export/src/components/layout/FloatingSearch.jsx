import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Search, X } from "lucide-react";

const SCROLL_TRIGGER = 240;

export default function FloatingSearch() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef(null);

  const needsScroll = pathname.startsWith("/explore");

  useEffect(() => {
    setOpen(false);
    setKeyword("");
  }, [pathname]);

  useEffect(() => {
    if (!needsScroll) {
      setScrolled(false);
      return undefined;
    }
    const onScroll = () => setScrolled(window.scrollY > SCROLL_TRIGGER);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [needsScroll]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submit = (event) => {
    event.preventDefault();
    const term = keyword.trim();
    setOpen(false);
    setKeyword("");
    navigate(term ? `/explore?q=${encodeURIComponent(term)}` : "/explore");
  };

  // Hidden where the page already shows its own main search bar.
  if (pathname === "/") return null;
  if (needsScroll && !scrolled) return null;

  return (
    <div className="fixed bottom-5 right-4 z-50 flex flex-col items-end gap-2 sm:bottom-7 sm:right-6">
      {open ? (
        <form
          onSubmit={submit}
          className="glass flex w-[min(86vw,19rem)] items-center gap-1.5 rounded-2xl p-1.5"
        >
          <label htmlFor="floating-search" className="sr-only">
            Search businesses
          </label>
          <Search className="ml-2 h-4 w-4 shrink-0 text-navy/45" strokeWidth={1.8} />
          <input
            id="floating-search"
            ref={inputRef}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="Search businesses…"
            className="w-full min-w-0 border-0 bg-transparent py-2 text-[13.5px] text-navy placeholder:text-navy/40 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search"
            className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-sand"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close search" : "Search businesses"}
        aria-expanded={open}
        className="glass press lift flex h-12 w-12 items-center justify-center rounded-full text-navy sm:h-14 sm:w-14"
      >
        {open ? <X className="h-5 w-5" strokeWidth={1.8} /> : <Search className="h-5 w-5" strokeWidth={1.8} />}
      </button>
    </div>
  );
}