import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, MapPin, ScanSearch } from "lucide-react";
import { getProblems } from "@/lib/data";
import { T } from "@/components/LanguageProvider";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Leaflet touches `window`, so ProblemsMap lazy-loads it inside useEffect and
// is safe to render through next/dynamic from this Server Component.
// (Next 14 forbids `ssr: false` with next/dynamic in Server Components.)
const ProblemsMap = dynamic(() => import("@/components/ProblemsMap"), {
  loading: () => (
    <div
      role="status"
      className="flex h-[60vh] min-h-[380px] w-full items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-100 text-neutral-500"
    >
      <span className="flex items-center gap-2 font-medium">
        <MapPin className="h-5 w-5 animate-bounce text-gold" aria-hidden="true" />
        <T en="Loading the community map…" />
      </span>
    </div>
  ),
});

export const metadata: Metadata = {
  title: "Community Map — Shonali",
  description:
    "Explore problems reported by your community on an interactive map. Gold pins mark reported issues — tap one to see details and help solve it.",
};

export default async function MapPage() {
  const problems = await getProblems();

  const located = problems.filter(
    (problem) =>
      typeof problem.latitude === "number" &&
      typeof problem.longitude === "number"
  );
  const unlocatedCount = problems.length - located.length;
  const countries = new Set(
    problems.map((problem) => problem.country).filter(Boolean)
  );

  const categoryCounts = new Map<string, number>();
  for (const problem of located) {
    const category = problem.category || "Other";
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
  }
  const legendCategories = [...categoryCounts.entries()].sort(
    (a, b) => b[1] - a[1]
  );

  return (
    <main className="bg-neutral-50 text-neutral-900">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* ---------- Heading ---------- */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-gold">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <T en="Community map" />
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              <T en="Problems around you" />
            </h1>
            <p className="mt-3 max-w-2xl text-neutral-600">
              <T en="Every gold pin is a problem reported by someone in the community. Tap a pin to see what's wrong, then open the problem to upvote it or share a solution." />
            </p>
          </div>
          <Link
            href="/scan"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-gold px-5 py-3 font-semibold text-neutral-950 shadow-lg shadow-gold/20 transition hover:bg-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
          >
            <ScanSearch className="h-5 w-5" aria-hidden="true" />
            <T en="Report a problem" />
          </Link>
        </div>

        {/* ---------- Legend / stats ---------- */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border border-neutral-200 bg-white px-5 py-4 shadow-sm">
          <span className="flex items-center gap-2.5 text-sm font-medium">
            <span
              aria-hidden="true"
              className="relative inline-block h-5 w-5 rotate-[-45deg] rounded-[50%_50%_50%_0] border-2 border-neutral-950 bg-gold"
            >
              <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-950" />
            </span>
            <T en="Reported problem" />
          </span>
          <span className="text-sm text-neutral-600">
            <T
              en={located.length === 1 ? "{count} problem on the map" : "{count} problems on the map"}
              vars={{ count: located.length }}
            />
          </span>
          <span className="text-sm text-neutral-600">
            <T en="{count} reported in total" vars={{ count: problems.length }} />
          </span>
          <span className="text-sm text-neutral-600">
            <T
              en={countries.size === 1 ? "{count} country" : "{count} countries"}
              vars={{ count: countries.size }}
            />
          </span>
          {legendCategories.length > 0 && (
            <span className="flex flex-wrap items-center gap-1.5">
              {legendCategories.map(([category, count]) => (
                <Badge
                  key={category}
                  className="border-gold/40 bg-gold/10 text-neutral-900 hover:bg-gold/10"
                >
                  <T en={category} /> · {count}
                </Badge>
              ))}
            </span>
          )}
        </div>

        {/* ---------- Map ---------- */}
        <div className="mt-6">
          <ProblemsMap problems={problems} />
        </div>

        {located.length === 0 && (
          <Card className="mt-6 border-gold/50 bg-gold/5">
            <CardHeader>
              <CardTitle><T en="No problems on the map yet" /></CardTitle>
              <CardDescription className="text-base">
                <T en="Be the first to put a gold pin on the map. Scan a problem near you, add its location, and publish it for your community." />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/scan"
                className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 font-semibold text-neutral-950 transition hover:bg-gold/90"
              >
                <ScanSearch className="h-5 w-5" aria-hidden="true" />
                <T en="Scan the first problem" />
              </Link>
            </CardContent>
          </Card>
        )}

        {unlocatedCount > 0 && (
          <p className="mt-4 text-sm text-neutral-500">
            <T
              en={
                unlocatedCount === 1
                  ? "{count} problem has no coordinates yet, so it isn't shown on the map. You can still find it in the"
                  : "{count} problems have no coordinates yet, so they aren't shown on the map. You can still find them in the"
              }
              vars={{ count: unlocatedCount }}
            />{" "}
            <Link
              href="/problems"
              className="font-semibold text-neutral-900 underline decoration-gold decoration-2 underline-offset-4 hover:text-gold"
            >
              <T en="problems list" />
            </Link>
            .
          </p>
        )}

        {/* ---------- Located problems list ---------- */}
        {located.length > 0 && (
          <section className="mt-12">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold tracking-tight">
                <T en="On the map right now" />
              </h2>
              <Link
                href="/problems"
                className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-neutral-900 underline decoration-gold decoration-2 underline-offset-4 transition hover:text-gold"
              >
                <T en="All problems" />
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {located.slice(0, 9).map((problem) => (
                <li key={problem.id}>
                  <Link
                    href={`/problems/${problem.id}`}
                    className="block h-full rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:border-gold/60 hover:shadow-lg hover:shadow-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <Badge className="border-gold/40 bg-gold/10 text-neutral-900 hover:bg-gold/10">
                      <T en={problem.category || "Other"} />
                    </Badge>
                    <h3 className="mt-3 font-bold leading-snug">
                      {problem.title}
                    </h3>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-neutral-500">
                      <MapPin className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                      {[problem.city, problem.country]
                        .filter(Boolean)
                        .join(", ") || <T en="Location not specified" />}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
