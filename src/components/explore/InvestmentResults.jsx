import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2, SearchX, SlidersHorizontal } from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  EMPTY_INVESTMENT_FILTERS,
  INVESTMENT_SORT_OPTIONS,
  buildInvestmentFilter,
  countInvestmentFilters,
  investmentSortFor,
} from "@/lib/investments";
import InvestmentCard from "@/components/investments/InvestmentCard";
import InvestmentFilters from "@/components/investments/InvestmentFilters";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const PAGE_SIZE = 9;

export default function InvestmentResults() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    ...EMPTY_INVESTMENT_FILTERS,
    keyword: searchParams.get("q") || "",
    category: searchParams.get("category") || "",
    district: searchParams.get("district") || "",
  });
  const [sort, setSort] = useState("newest");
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
      const query = buildInvestmentFilter(filters);
      const [page, count] = await Promise.all([
        base44.entities.InvestmentOpportunity.filter(
          query,
          nextCursor
            ? { sort: investmentSortFor(sort), limit: PAGE_SIZE, cursor: nextCursor }
            : { sort: investmentSortFor(sort), limit: PAGE_SIZE }
        ),
        nextCursor ? Promise.resolve(null) : base44.entities.InvestmentOpportunity.count(query),
      ]);
      if (id !== requestId.current) return;
      const pageItems = page?.items || [];
      setItems((previous) => (nextCursor ? [...previous, ...pageItems] : pageItems));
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
          setError("We could not load investment opportunities right now. Please try again.");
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

  const update = (key, value, options = {}) => {
    setFilters((previous) => {
      const next = { ...previous, [key]: value };
      if (options.clearDistrict) next.district = "";
      return next;
    });
  };

  const reset = () => setFilters({ ...EMPTY_INVESTMENT_FILTERS });

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      await runQuery(cursor);
    } catch (err) {
      console.error(err);
      setError("Could not load more opportunities. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const activeCount = countInvestmentFilters(filters) + (filters.keyword ? 1 : 0);

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-muted-foreground">
          {total === null
            ? "Businesses raising capital across Sri Lanka."
            : `${total} opportunit${total === 1 ? "y" : "ies"} match your filters.`}
        </p>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label htmlFor="investment-sort" className="sr-only">
            Sort opportunities
          </label>
          <select
            id="investment-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            className="h-10 flex-1 rounded-md border border-input bg-white px-3 text-[12.5px] text-navy focus:outline-none sm:w-auto"
          >
            {INVESTMENT_SORT_OPTIONS.map((option) => (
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
                <SheetTitle className="font-display text-lg text-navy">Refine opportunities</SheetTitle>
              </SheetHeader>
              <div className="mt-5">
                <InvestmentFilters
                  filters={filters}
                  update={update}
                  onReset={reset}
                  activeCount={activeCount}
                />
                <Button className="mt-4 w-full" onClick={() => setSheetOpen(false)}>
                  Show results
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="mt-6 flex gap-10">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 rounded-lg border border-border bg-card p-5">
            <InvestmentFilters
              filters={filters}
              update={update}
              onReset={reset}
              activeCount={activeCount}
            />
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
              title="No investment opportunities match your search"
              description="Try a broader keyword, remove a filter or widen the amount range. New opportunities are published regularly."
              action={
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button variant="outline" onClick={reset}>
                    Clear filters
                  </Button>
                  <Button asChild>
                    <Link to="/list-investment">Raise investment</Link>
                  </Button>
                </div>
              }
            />
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <InvestmentCard key={item.id} investment={item} />
                ))}
              </div>

              {hasMore ? (
                <div className="mt-8 flex justify-center">
                  <Button variant="outline" onClick={loadMore} disabled={loadingMore} className="gap-2">
                    {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {loadingMore ? "Loading" : "Load more opportunities"}
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}