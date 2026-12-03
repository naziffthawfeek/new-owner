import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { SlidersHorizontal, SearchX, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  EMPTY_FILTERS,
  SORT_OPTIONS,
  buildListingFilter,
  countActiveFilters,
  sortFor,
} from "@/lib/marketplace";
import ListingCard from "@/components/listings/ListingCard";
import FilterPanel from "@/components/listings/FilterPanel";
import ExploreTabs from "@/components/explore/ExploreTabs";
import InvestmentResults from "@/components/explore/InvestmentResults";
import AllOpportunities from "@/components/explore/AllOpportunities";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const PAGE_SIZE = 9;

const HEADINGS = {
  business: {
    title: "Explore businesses",
    lead: "Browse reviewed listings of established, operating businesses.",
  },
  investment: {
    title: "Investment opportunities",
    lead: "Businesses across Sri Lanka raising capital for expansion and growth.",
  },
  all: {
    title: "All opportunities",
    lead: "Businesses for sale and businesses seeking investment, in one place.",
  },
};

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get("type") || "business";
  const [filters, setFilters] = useState({
    ...EMPTY_FILTERS,
    keyword: searchParams.get("q") || "",
    category: searchParams.get("category") || "",
    district: searchParams.get("district") || "",
  });
  const [sort, setSort] = useState(searchParams.get("sort") || "newest");
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [sheetOpen, setSheetOpen] = useState(false);
  const requestId = useRef(0);

  const runQuery = useCallback(
    async (nextCursor) => {
      const id = ++requestId.current;
      const query = buildListingFilter(filters);
      const priorityFirst = !nextCursor && sort === "newest";
      const [page, count, priorityPage] = await Promise.all([
        base44.entities.BusinessListing.filter(
          query,
          nextCursor
            ? { sort: sortFor(sort), limit: PAGE_SIZE, cursor: nextCursor }
            : { sort: sortFor(sort), limit: PAGE_SIZE }
        ),
        nextCursor ? Promise.resolve(null) : base44.entities.BusinessListing.count(query),
        priorityFirst
          ? base44.entities.BusinessListing.filter(
              { ...query, featured: true },
              { sort: "-published_date", limit: 3 }
            )
          : Promise.resolve(null),
      ]);
      if (id !== requestId.current) return;
      const pageItems = page?.items || [];
      const priorityItems = priorityPage?.items || [];
      const priorityIds = new Set(priorityItems.map((item) => item.id));
      setItems((previous) =>
        nextCursor
          ? [...previous, ...pageItems]
          : [...priorityItems, ...pageItems.filter((item) => !priorityIds.has(item.id))]
      );
      setCursor(page?.next_cursor || null);
      setHasMore(Boolean(page?.has_more));
      if (count !== null) setTotal(count);
      setError("");
    },
    [filters, sort]
  );

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        await runQuery();
      } catch (err) {
        console.error(err);
        if (active) {
          setError("We could not load listings right now. Please try again.");
          setItems([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, filters.keyword ? 420 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [runQuery, filters.keyword]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (type !== "business") params.set("type", type);
    if (filters.keyword) params.set("q", filters.keyword);
    if (filters.category) params.set("category", filters.category);
    if (filters.district) params.set("district", filters.district);
    if (sort !== "newest") params.set("sort", sort);
    setSearchParams(params, { replace: true });
  }, [type, filters.keyword, filters.category, filters.district, sort, setSearchParams]);

  const setType = (next) => {
    const params = new URLSearchParams(searchParams);
    if (next === "business") params.delete("type");
    else params.set("type", next);
    setSearchParams(params);
  };

  const update = (key, value, options = {}) => {
    setFilters((previous) => {
      const next = { ...previous, [key]: value };
      if (options.clearDistrict) next.district = "";
      return next;
    });
  };

  const reset = () => setFilters({ ...EMPTY_FILTERS });

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      await runQuery(cursor);
    } catch (err) {
      console.error(err);
      setError("Could not load more listings. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const activeCount = countActiveFilters(filters) + (filters.keyword ? 1 : 0);
  const heading = HEADINGS[type] || HEADINGS.business;

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            Marketplace
          </p>
          <h1 className="mt-2 font-display text-[30px] leading-tight text-navy sm:text-[38px]">
            {heading.title}
          </h1>
          <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted-foreground">
            {type === "business" && total !== null
              ? `${total} ${total === 1 ? "business" : "businesses"} match your filters.`
              : heading.lead}
          </p>
        </div>

        {type === "business" ? (
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <label htmlFor="sort" className="sr-only">
              Sort listings
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-10 flex-1 rounded-md border border-input bg-white px-3 text-[12.5px] text-navy focus:outline-none sm:w-auto"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="gap-2 text-[12.5px] lg:hidden">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Filters{activeCount ? ` (${activeCount})` : ""}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-sm">
                <SheetHeader>
                  <SheetTitle className="font-display text-lg text-navy">Refine results</SheetTitle>
                </SheetHeader>
                <div className="mt-5">
                  <FilterPanel filters={filters} update={update} onReset={reset} activeCount={activeCount} />
                  <Button className="mt-4 w-full" onClick={() => setSheetOpen(false)}>
                    Show results
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        ) : (
          <Button asChild variant="outline" className="w-full gap-1.5 sm:w-auto">
            <Link to={type === "investment" ? "/list-investment" : "/list-business"}>
              {type === "investment" ? "Raise investment" : "List your business"}
            </Link>
          </Button>
        )}
      </div>

      <ExploreTabs value={type} onChange={setType} />

      {type === "investment" ? <InvestmentResults /> : null}

      {type === "all" ? <AllOpportunities onSelect={setType} /> : null}

      {type === "business" ? (
        <div className="mt-8 flex gap-10">
          <aside className="hidden w-60 shrink-0 lg:block">
            <div className="sticky top-24 rounded-lg border border-border bg-card p-5">
              <FilterPanel filters={filters} update={update} onReset={reset} activeCount={activeCount} />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2, 3, 4, 5].map((key) => (
                  <div key={key} className="overflow-hidden rounded-lg border border-border bg-card">
                    <Skeleton className="aspect-[4/3] w-full" />
                    <div className="space-y-3 p-5">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-5 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <EmptyState
                icon={SearchX}
                title="Something went wrong"
                description={error}
                action={<Button onClick={() => runQuery()}>Try again</Button>}
              />
            ) : items.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No businesses match your search"
                description="Try a broader keyword, remove a filter or widen the price range. New listings are published regularly."
                action={
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <Button variant="outline" onClick={reset}>
                      Clear filters
                    </Button>
                    <Button asChild>
                      <Link to="/list-business">List your business</Link>
                    </Button>
                  </div>
                }
              />
            ) : (
              <>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} />
                  ))}
                </div>

                {hasMore ? (
                  <div className="mt-8 flex justify-center">
                    <Button variant="outline" onClick={loadMore} disabled={loadingMore} className="gap-2">
                      {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                      {loadingMore ? "Loading" : "Load more listings"}
                    </Button>
                  </div>
                ) : null}
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}