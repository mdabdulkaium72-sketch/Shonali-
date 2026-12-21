import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardList,
  Globe,
  HeartHandshake,
  MapPin,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { T } from "@/components/LanguageProvider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Shonali — See a problem. Scan it. Solve it together.",
  description:
    "Shonali helps communities spot local problems, get an instant AI diagnosis from a photo, map issues near them, and work together on solutions.",
};

const features = [
  {
    icon: ScanSearch,
    title: "AI problem scanner",
    description:
      "Snap a photo of a broken road, a leaking pipe, or a pile of waste. Shonali's AI identifies the issue, rates its severity, and suggests practical next steps with an estimated cost.",
    href: "/scan",
    cta: "Try the scanner",
  },
  {
    icon: MapPin,
    title: "Live community map",
    description:
      "See reported problems around you on an interactive map. Spot patterns in your neighbourhood and find the issues that need attention first.",
    href: "/map",
    cta: "Explore the map",
  },
  {
    icon: ClipboardList,
    title: "Problems & solutions",
    description:
      "Browse problems reported by your community, upvote the ones that matter most, and share solutions that others can learn from and reuse.",
    href: "/problems",
    cta: "Browse problems",
  },
  {
    icon: HeartHandshake,
    title: "Built for communities",
    description:
      "From a single street to a whole city, Shonali turns scattered complaints into a shared, visible list that neighbours and local leaders can act on together.",
    href: "/problems",
    cta: "Join your community",
  },
];

const steps = [
  {
    icon: Camera,
    step: "Step 1",
    title: "Spot it & snap it",
    description:
      "Notice something wrong in your area? Take a photo and add a short description of what you see.",
  },
  {
    icon: Sparkles,
    step: "Step 2",
    title: "Get an AI diagnosis",
    description:
      "Our AI classifies the problem, judges how urgent it is, and outlines repair steps, safety warnings, and a rough cost estimate.",
  },
  {
    icon: Users,
    step: "Step 3",
    title: "Publish & solve together",
    description:
      "Publish the problem to the community map so neighbours can upvote it, offer solutions, and track progress until it's fixed.",
  },
];

const stats = [
  { value: "1 photo", label: "is all it takes to start a report" },
  { value: "3 steps", label: "from spotting a problem to publishing it" },
  { value: "24/7", label: "open reporting, whenever you see an issue" },
  { value: "100%", label: "community-driven and transparent" },
];

export default function HomePage() {
  return (
    <main className="bg-white text-neutral-900">
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(600px circle at 15% 20%, rgba(245,179,1,0.35), transparent 60%), radial-gradient(500px circle at 85% 80%, rgba(245,179,1,0.22), transparent 60%)",
          }}
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 py-20 text-center sm:px-6 sm:py-28 lg:px-8">
          <Badge className="border-gold/40 bg-gold/10 text-gold hover:bg-gold/10">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            <T en="Community problem-solving, powered by AI" />
          </Badge>

          <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            <T en="See a problem." />{" "}
            <span className="text-gold"><T en="Scan it." /></span>
            <br className="hidden sm:block" /> <T en="Solve it together." />
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
            <T en="Shonali turns a single photo into a clear diagnosis and a public, mappable report — so broken roads, blocked drains, and neglected corners of your neighbourhood finally get seen, prioritised, and fixed." />
          </p>

          <div className="mt-10 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/scan"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-gold px-6 py-3 text-base font-semibold text-neutral-950 shadow-lg shadow-gold/20 transition hover:bg-gold/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 sm:w-auto"
            >
              <ScanSearch className="h-5 w-5" aria-hidden="true" />
              <T en="Scan a problem" />
            </Link>
            <Link
              href="/map"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-neutral-700 bg-white/5 px-6 py-3 text-base font-semibold text-white transition hover:border-gold/60 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 sm:w-auto"
            >
              <MapPin className="h-5 w-5" aria-hidden="true" />
              <T en="View the map" />
            </Link>
            <Link
              href="/problems"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md px-6 py-3 text-base font-semibold text-neutral-200 transition hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-950 sm:w-auto"
            >
              <T en="Browse problems" />
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-neutral-400">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-gold" aria-hidden="true" />
              <T en="Instant AI diagnosis" />
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold" aria-hidden="true" />
              <T en="Safety warnings included" />
            </li>
            <li className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-gold" aria-hidden="true" />
              <T en="Works in any city, anywhere" />
            </li>
          </ul>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-gold">
            <T en="What Shonali does" />
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            <T en="Everything a community needs to fix what's broken" />
          </h2>
          <p className="mt-4 text-neutral-600">
            <T en="Reporting a problem used to mean phone calls, paperwork, and waiting. Shonali makes it as simple as taking a photo." />
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="border-neutral-200 transition hover:border-gold/60 hover:shadow-lg hover:shadow-gold/10"
            >
              <CardHeader>
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-gold/15">
                  <feature.icon
                    className="h-6 w-6 text-gold"
                    aria-hidden="true"
                  />
                </div>
                <CardTitle className="text-xl"><T en={feature.title} /></CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  <T en={feature.description} />
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link
                  href={feature.href}
                  className="inline-flex items-center gap-1.5 font-semibold text-neutral-900 underline decoration-gold decoration-2 underline-offset-4 transition hover:text-gold"
                >
                  <T en={feature.cta} />
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="bg-neutral-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-gold">
              <T en="How it works" />
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              <T en="From photo to fix in three steps" />
            </h2>
          </div>

          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <li
                key={item.step}
                className="relative rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold">
                    <item.icon
                      className="h-6 w-6 text-neutral-950"
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-sm font-bold uppercase tracking-widest text-neutral-400">
                    <T en={item.step} />
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold"><T en={item.title} /></h3>
                <p className="mt-2 leading-relaxed text-neutral-600">
                  <T en={item.description} />
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Stats ---------- */}
      <section className="bg-neutral-950 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-4xl font-extrabold tracking-tight text-gold sm:text-5xl">
                <T en={stat.value} />
              </p>
              <p className="mx-auto mt-2 max-w-[12rem] text-sm leading-relaxed text-neutral-400">
                <T en={stat.label} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gold px-6 py-14 text-center text-neutral-950 sm:px-12">
          <Wrench
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-6 h-40 w-40 rotate-12 text-neutral-950/10"
          />
          <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            <T en="Your neighbourhood won't fix itself. Start with one photo." />
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl font-medium text-neutral-800">
            <T en="Scan the first problem you see today, publish it to the map, and invite your community to solve it with you." />
          </p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/scan"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-neutral-950 px-6 py-3 text-base font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 focus-visible:ring-offset-gold sm:w-auto"
            >
              <ScanSearch className="h-5 w-5" aria-hidden="true" />
              <T en="Scan a problem now" />
            </Link>
            <Link
              href="/problems"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border-2 border-neutral-950/70 px-6 py-3 text-base font-semibold text-neutral-950 transition hover:bg-neutral-950 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 focus-visible:ring-offset-gold sm:w-auto"
            >
              <T en="See community problems" />
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
