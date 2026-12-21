"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Problem } from "@/lib/types";
import ProblemCard from "@/components/ProblemCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

const ALL = "all";

function uniqueSorted(values: (string | null | undefined)[]): string[] {
  return Array.from(
    new Set(values.map((v) => v?.trim()).filter((v): v is string => Boolean(v)))
  ).sort((a, b) => a.localeCompare(b));
}

function prettyStatus(status: string): string {
  return status
    .split(/[_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const selectClass =
  "h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-foreground shadow-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/40";

export default function ProblemsExplorer({ problems }: { problems: Problem[] }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [country, setCountry] = useState(ALL);
  const [status, setStatus] = useState(ALL);

  const categories = useMemo(
    () => uniqueSorted(problems.map((p) => p.category)),
    [problems]
  );
  const countries = useMemo(
    () => uniqueSorted(problems.map((p) => p.country)),
    [problems]
  );
  const statuses = useMemo(
    () => uniqueSorted(problems.map((p) => p.status)),
    [problems]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return problems.filter((p) => {
      if (category !== ALL && p.category !== category) return false;
      if (country !== ALL && p.country !== country) return false;
      if (status !== ALL && p.status !== status) return false;
      if (!q) return true;
      const haystack = [p.title, p.description, p.category, p.city, p.country]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [problems, query, category, country, status]);

  const hasActiveFilters =
    query.trim() !== "" || category !== ALL || country !== ALL || status !== ALL;

  function clearFilters() {
    setQuery("");
    setCategory(ALL);
    setCountry(ALL);
    setStatus(ALL);
  }

  return (
    <div>
      {/* Filter bar */}
      <div className="rounded-2xl border border-border bg-white p-4 shadow-sm sm:p-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search problems, places, keywords…")}
            aria-label={t("Search problems")}
            className="h-11 pl-9"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("Category")}
            </span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={selectClass}
              aria-label={t("Filter by category")}
            >
              <option value={ALL}>{t("All categories")}</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {t(c)}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("Country")}
            </span>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className={selectClass}
              aria-label={t("Filter by country")}
            >
              <option value={ALL}>{t("All countries")}</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t("Status")}
            </span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={selectClass}
              aria-label={t("Filter by status")}
            >
              <option value={ALL}>{t("All statuses")}</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {t(prettyStatus(s))}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground" role="status">
            <SlidersHorizontal className="h-4 w-4 text-gold-dark" aria-hidden="true" />
            {t(
              problems.length === 1
                ? "Showing {shown} of {total} problem"
                : "Showing {shown} of {total} problems",
              { shown: filtered.length, total: problems.length }
            )}
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              onClick={clearFilters}
              className="h-8 bg-transparent px-2 text-sm font-medium text-gold-dark shadow-none hover:bg-gold/10"
            >
              <X className="mr-1 h-4 w-4" aria-hidden="true" />
              {t("Clear filters")}
            </Button>
          )}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-gold/50 bg-gold/5 px-6 py-14 text-center">
          <p className="text-lg font-semibold text-foreground">{t("No problems match your filters")}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {problems.length === 0
              ? t("No community problems have been reported yet. Be the first to shine a light on one.")
              : t("Try a different search term, or clear the filters to see every reported problem.")}
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              onClick={clearFilters}
              className="mt-5 bg-gold font-semibold text-black hover:bg-gold-light"
            >
              {t("Clear all filters")}
            </Button>
          )}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((problem) => (
            <ProblemCard key={problem.id} problem={problem} />
          ))}
        </div>
      )}
    </div>
  );
}
