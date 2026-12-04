import React, { useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, TriangleAlert } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

export default function SupabaseSection() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const run = async () => {
    setRunning(true);
    setError("");
    try {
      const response = await base44.functions.invoke("supabaseSync", {});
      const data = response?.data || {};
      if (data.error) {
        setError(data.error);
        setResult(null);
      } else {
        setResult(data);
      }
    } catch (err) {
      setError(
        err?.response?.data?.error || "The sync could not run. Check that your Supabase project is connected."
      );
      setResult(null);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-[12.5px] leading-relaxed text-muted-foreground">
        Copies your marketplace records into your Supabase project: matching tables are created if they
        do not exist, and every record is written by its id, so running the sync again updates existing
        rows instead of duplicating them.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={run} disabled={running} className="w-full gap-2 sm:w-auto">
          {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {running ? "Syncing" : "Sync data to Supabase"}
        </Button>
        <p className="text-[11.5px] text-muted-foreground">
          Records added in the app after a sync are copied on the next run.
        </p>
      </div>

      {error ? (
        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 py-3">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <p className="text-[12px] leading-relaxed text-navy">{error}</p>
        </div>
      ) : null}

      {result ? (
        <div className="rounded-lg border border-border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-navy">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              {result.total} records copied
            </p>
            <p className="text-[11px] text-muted-foreground">
              Project {result.projectRef}
              {result.syncedAt ? ` · ${new Date(result.syncedAt).toLocaleString()}` : ""}
            </p>
          </div>
          <ul className="divide-y divide-border">
            {(result.results || []).map((item) => (
              <li key={item.table} className="flex items-center justify-between gap-3 px-3.5 py-2">
                <span className="min-w-0 truncate text-[12px] text-navy">{item.table}</span>
                <span
                  className={`shrink-0 text-[11.5px] ${item.error ? "text-destructive" : "text-muted-foreground"}`}
                  title={item.error || ""}
                >
                  {item.error ? "failed" : `${item.rows} rows`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}