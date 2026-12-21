"use client";

import { useMemo, useState } from "react";
import {
  CalendarClock,
  ExternalLink,
  HandCoins,
  Landmark,
  MapPin,
  Search,
  X,
} from "lucide-react";
import type { Grant } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  useLanguage,
  type TranslateVars,
} from "@/components/LanguageProvider";

const ALL = "all";

const selectClass =
  "h-10 w-full rounded-md border border-input bg-white px-3 text-sm text-foreground shadow-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/40";

function uniqueSorted(values: (string[] | null | undefined)[]): string[] {
  const set = new Set<string>();
  for (const list of values) {
    for (const value of list ?? []) {
      const trimmed = String(value).trim();
      if (trimmed) set.add(trimmed);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function formatAmount(
  grant: Grant,
  t: (source: string, vars?: TranslateVars) => string = (source) => source
): string {
  const min = grant.amount_min;
  const max = grant.amount_max;
  if (min != null && max != null) {
    return min === max
      ? money.format(min)
      : `${money.format(min)} – ${money.format(max)}`;
  }
  if (max != null) return t("Up to {amount}", { amount: money.format(max) });
  if (min != null) return t("From {amount}", { amount: money.format(min) });
  return t("Amount varies");
}

interface DeadlineInfo {
  label: string;
  expired: boolean;
  urgent: boolean;
}

function deadlineInfo(
  deadline: string | null,
  t: (source: string, vars?: TranslateVars) => string
): DeadlineInfo | null {
  if (!deadline) return null;
  const date = new Date(deadline);
  if (Number.isNaN(date.getTime())) return null;
  const formatted = date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const daysLeft = Math.ceil((date.getTime() - Date.now()) / 86_400_000);
  if (daysLeft < 0) return { label: t("Closed {date}", { date: formatted }), expired: true, urgent: false };
  if (daysLeft === 0) return { label: t("Closes today · {date}", { date: formatted }), expired: false, urgent: true };
  return {
    label: t(
      daysLeft === 1 ? "{date} · {days} day left" : "{date} · {days} days left",
      { date: formatted, days: daysLeft }
    ),
    expired: false,
    urgent: daysLeft <= 30,
  };
}

function GrantCard({ grant }: { grant: Grant }) {
  const { t } = useLanguage();
  const deadline = deadlineInfo(grant.deadline, t);
  const categories = grant.categories ?? [];
  const countries = grant.countries ?? [];

  return (
    <Card className="flex h-full flex-col shadow-sm transition hover:shadow-md">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-gold-dark">
            <Landmark className="h-4 w-4" aria-hidden="true" />
            {grant.provider}
          </p>
          {deadline?.expired && (
            <Badge className="shrink-0 border-stone-200 bg-stone-100 text-stone-600 hover:bg-stone-100">
              {t("Closed")}
            </Badge>
          )}
        </div>
        <CardTitle className="text-lg leading-snug">{grant.title}</CardTitle>
        {grant.description && (
          <CardDescription className="line-clamp-3 leading-relaxed">
            {grant.description}
          </CardDescription>
        )}
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        <p className="inline-flex items-center gap-2 text-xl font-extrabold text-foreground">
          <HandCoins className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          {formatAmount(grant, t)}
        </p>

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map((category) => (
              <Badge
                key={category}
                className="border-gold/50 bg-gold/15 font-medium text-yellow-900 hover:bg-gold/15"
              >
                {t(category)}
              </Badge>
            ))}
          </div>
        )}

        <div className="space-y-1.5 text-sm text-muted-foreground">
          {countries.length > 0 && (
            <p className="flex items-start gap-1.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <span>{countries.join(", ")}</span>
            </p>
          )}
          {deadline && (
            <p
              className={`flex items-start gap-1.5 ${
                deadline.expired
                  ? "text-stone-500"
                  : deadline.urgent
                    ? "font-semibold text-red-700"
                    : ""
              }`}
            >
              <CalendarClock
                className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark"
                aria-hidden="true"
              />
              <span>{t("Deadline: {label}", { label: deadline.label })}</span>
            </p>
          )}
        </div>
      </CardContent>

      <div className="p-6 pt-0">
        {grant.apply_url ? (
          <Button
            asChild
            className={`w-full font-semibold ${
              deadline?.expired
                ? "bg-stone-200 text-stone-600 hover:bg-stone-200"
                : "bg-gold text-black hover:bg-gold-light"
            }`}
          >
            <a href={grant.apply_url} target="_blank" rel="noreferrer">
              {deadline?.expired ? t("View grant") : t("Apply now")}
              <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        ) : (
          <Button
            type="button"
            disabled
            className="w-full bg-stone-100 font-semibold text-stone-500"
          >
            {t("Application link coming soon")}
          </Button>
        )}
      </div>
    </Card>
  );
}

export default function GrantsExplorer({ grants }: { grants: Grant[] }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL);
  const [country, setCountry] = useState(ALL);

  const categories = useMemo(
    () => uniqueSorted(grants.map((g) => g.categories)),
    [grants]
  );
  const countries = useMemo(
    () => uniqueSorted(grants.map((g) => g.countries)),
    [grants]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return grants
      .filter((g) => {
        if (category !== ALL && !(g.categories ?? []).includes(category)) return false;
        if (country !== ALL && !(g.countries ?? []).includes(country)) return false;
        if (!q) return true;
        const haystack = [g.title, g.provider, g.description]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        // Open grants first, soonest deadline first; no-deadline last.
        const da = a.deadline ? new Date(a.deadline).getTime() : Infinity;
        const db = b.deadline ? new Date(b.deadline).getTime() : Infinity;
        const aExpired = da < Date.now();
        const bExpired = db < Date.now();
        if (aExpired !== bExpired) return aExpired ? 1 : -1;
        return da - db;
      });
  }, [grants, query, category, country]);

  const hasActiveFilters = query.trim() !== "" || category !== ALL || country !== ALL;

  function clearFilters() {
    setQuery("");
    setCategory(ALL);
    setCountry(ALL);
  }

  return (
    <div>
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
            placeholder={t("Search grants or providers…")}
            aria-label={t("Search grants")}
            className="h-11 pl-9"
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground" role="status">
            {t(
              grants.length === 1
                ? "Showing {shown} of {total} grant"
                : "Showing {shown} of {total} grants",
              { shown: filtered.length, total: grants.length }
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

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-gold/50 bg-gold/5 px-6 py-14 text-center">
          <HandCoins className="mx-auto h-10 w-10 text-gold-dark" aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold text-foreground">
            {t("No grants match your filters")}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {grants.length === 0
              ? t("No grants are listed yet. Check back soon — new funding is added regularly.")
              : t("Try another category or country, or clear the filters to see every grant.")}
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
          {filtered.map((grant) => (
            <GrantCard key={grant.id} grant={grant} />
          ))}
        </div>
      )}
    </div>
  );
}
