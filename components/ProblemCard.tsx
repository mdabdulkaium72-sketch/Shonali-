"use client";

import Link from "next/link";
import { ArrowBigUp, MapPin, Sun } from "lucide-react";

import type { Problem } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/components/LanguageProvider";

function formatLabel(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function statusVariant(
  status: string | null | undefined
): "default" | "secondary" | "outline" {
  switch ((status ?? "").toLowerCase()) {
    case "open":
      return "default";
    case "in_progress":
    case "in progress":
      return "secondary";
    default:
      return "outline";
  }
}

export default function ProblemCard({ problem }: { problem: Problem }) {
  const { t } = useLanguage();
  const location = [problem.city, problem.country]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(", ");

  return (
    <Link
      href={`/problems/${problem.id}`}
      className="group block h-full focus:outline-none"
      aria-label={problem.title}
    >
      <Card className="flex h-full flex-col overflow-hidden transition-shadow duration-200 group-hover:shadow-lg group-focus-visible:ring-2 group-focus-visible:ring-gold group-focus-visible:ring-offset-2">
        {/* Image / fallback */}
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          {problem.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={problem.image_url}
              alt={problem.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold via-amber-400 to-orange-500"
              aria-hidden="true"
            >
              <Sun className="h-14 w-14 text-white/80" />
            </div>
          )}
        </div>

        <CardContent className="flex flex-1 flex-col gap-3 p-5">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2">
            {problem.category && (
              <Badge variant="secondary">{t(formatLabel(problem.category))}</Badge>
            )}
            {problem.status && (
              <Badge variant={statusVariant(problem.status)}>
                {t(formatLabel(problem.status))}
              </Badge>
            )}
          </div>

          {/* Title + description */}
          <div className="space-y-1.5">
            <h3 className="line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-zinc-900 transition-colors group-hover:text-gold dark:text-zinc-50">
              {problem.title}
            </h3>
            {problem.description && (
              <p className="line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {problem.description}
              </p>
            )}
          </div>

          {/* Location + upvotes */}
          <div className="mt-auto flex items-center justify-between gap-3 pt-1 text-sm text-zinc-500 dark:text-zinc-400">
            <span
              className={cn(
                "inline-flex min-w-0 items-center gap-1.5",
                !location && "invisible"
              )}
            >
              <MapPin className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span className="truncate">{location || t("Unknown")}</span>
            </span>
            <span
              className="inline-flex shrink-0 items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300"
              aria-label={t("{count} upvotes", { count: problem.upvotes ?? 0 })}
            >
              <ArrowBigUp className="h-5 w-5 text-gold" aria-hidden="true" />
              {problem.upvotes ?? 0}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
