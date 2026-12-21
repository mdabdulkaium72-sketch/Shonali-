import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Lightbulb,
  MapPin,
  Sparkles,
} from "lucide-react";
import { getProblem, getSolutions } from "@/lib/data";
import type { Solution } from "@/lib/types";
import UpvoteButton from "@/components/UpvoteButton";
import { T } from "@/components/LanguageProvider";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const dynamic = "force-dynamic";

interface PageProps {
  params: { id: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const problem = await getProblem(params.id);
  if (!problem) {
    return { title: "Problem not found — Shonali" };
  }
  const place = [problem.city, problem.country].filter(Boolean).join(", ");
  return {
    title: `${problem.title} — Shonali`,
    description:
      problem.description?.slice(0, 160) ??
      `A community problem${place ? ` in ${place}` : ""} reported on Shonali.`,
    openGraph: problem.image_url
      ? { images: [{ url: problem.image_url }] }
      : undefined,
  };
}

function prettyStatus(status: string): string {
  return status
    .split(/[_\s]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function statusClasses(status: string): string {
  switch (status.toLowerCase()) {
    case "solved":
    case "resolved":
      return "border-green-200 bg-green-100 text-green-800";
    case "in_progress":
    case "in progress":
      return "border-amber-200 bg-amber-100 text-amber-800";
    case "open":
    default:
      return "border-gold/50 bg-gold/15 text-yellow-900";
  }
}

/** Steps are stored as jsonb: usually string[], sometimes a plain string. */
function normalizeSteps(steps: Solution["steps"]): string[] {
  if (!steps) return [];
  if (Array.isArray(steps)) {
    return steps.map((s) => String(s).trim()).filter(Boolean);
  }
  return String(steps)
    .split(/\r?\n/)
    .map((s) => s.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").trim())
    .filter(Boolean);
}

function formatDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function ProblemDetailPage({ params }: PageProps) {
  const problem = await getProblem(params.id);
  if (!problem) {
    notFound();
    // Unreachable: notFound() throws. Keeps TypeScript narrowing explicit.
    throw new Error("Problem not found");
  }

  const solutions = await getSolutions(problem.id);
  const place = [problem.city, problem.country].filter(Boolean).join(", ");
  const reportedOn = formatDate(problem.created_at);
  const hasCoords =
    typeof problem.latitude === "number" && typeof problem.longitude === "number";

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <Link
        href="/problems"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-dark hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <T en="Back to all problems" />
      </Link>

      {/* Hero */}
      <div className="relative mt-5 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-gold/30 via-amber-100 to-gold/10 shadow-sm">
        {problem.image_url ? (
          <Image
            src={problem.image_url}
            alt={problem.title}
            fill
            unoptimized
            priority
            sizes="(max-width: 896px) 100vw, 896px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
            <Sparkles className="h-10 w-10 text-gold-dark" aria-hidden="true" />
            <p className="text-sm font-medium text-yellow-900">
              <T en={problem.category ?? "Community problem"} />
            </p>
          </div>
        )}
      </div>

      {/* Title + badges */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {problem.category && (
          <Badge className="border-gold/50 bg-gold text-black hover:bg-gold">
            <T en={problem.category} />
          </Badge>
        )}
        <Badge className={`border ${statusClasses(problem.status)} hover:bg-transparent`}>
          <T en={prettyStatus(problem.status)} />
        </Badge>
      </div>

      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        {problem.title}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        {place && (
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-gold-dark" aria-hidden="true" />
            {hasCoords ? (
              <a
                href={`https://www.google.com/maps?q=${problem.latitude},${problem.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="hover:text-gold-dark hover:underline"
              >
                {place}
              </a>
            ) : (
              place
            )}
          </span>
        )}
        {reportedOn && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4 text-gold-dark" aria-hidden="true" />
            <T en="Reported {date}" vars={{ date: reportedOn }} />
          </span>
        )}
      </div>

      <div className="mt-6">
        <UpvoteButton problemId={problem.id} initialUpvotes={problem.upvotes ?? 0} />
      </div>

      {/* Description */}
      {problem.description && (
        <section aria-label="Problem description" className="mt-8">
          <h2 className="text-xl font-bold text-foreground"><T en="About this problem" /></h2>
          <p className="mt-3 whitespace-pre-line leading-relaxed text-foreground/90">
            {problem.description}
          </p>
        </section>
      )}

      {/* AI diagnosis */}
      <section aria-label="AI diagnosis" className="mt-8">
        <Card className="border-gold/40 bg-gold/5 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-gold-dark" aria-hidden="true" />
              <T en="AI Diagnosis" />
            </CardTitle>
            <CardDescription>
              <T en="An AI-assisted assessment of the likely cause and severity." />
            </CardDescription>
          </CardHeader>
          <CardContent>
            {problem.ai_diagnosis ? (
              <p className="whitespace-pre-line leading-relaxed text-foreground/90">
                {problem.ai_diagnosis}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                <T en="AI diagnosis is pending for this report. Check back soon — or share a solution below if you know how to fix it." />
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Solutions */}
      <section aria-label="Solutions" className="mt-10">
        <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
          <Lightbulb className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <T en="Solutions" />{" "}
          <span className="text-base font-medium text-muted-foreground">
            ({solutions.length})
          </span>
        </h2>

        {solutions.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-gold/50 bg-gold/5 px-6 py-10 text-center">
            <p className="font-semibold text-foreground"><T en="No solutions yet" /></p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              <T en="Know a fix that worked in your community? Solutions shared here help other places solve the same problem faster." />
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {solutions.map((solution) => {
              const steps = normalizeSteps(solution.steps);
              return (
                <Card key={solution.id} className="shadow-sm">
                  <CardHeader>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <CardTitle className="text-lg">{solution.title}</CardTitle>
                      {solution.verified && (
                        <Badge className="border-green-200 bg-green-100 text-green-800 hover:bg-green-100">
                          <BadgeCheck className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                          <T en="Verified" />
                        </Badge>
                      )}
                    </div>
                    {solution.country && (
                      <CardDescription className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                        <T en="Proven in {country}" vars={{ country: solution.country }} />
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    {solution.description && (
                      <p className="whitespace-pre-line leading-relaxed text-foreground/90">
                        {solution.description}
                      </p>
                    )}
                    {steps.length > 0 && (
                      <ol className="mt-4 space-y-2.5">
                        {steps.map((step, i) => (
                          <li key={i} className="flex gap-3">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold text-xs font-bold text-black">
                              {i + 1}
                            </span>
                            <span className="leading-relaxed text-foreground/90">{step}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
