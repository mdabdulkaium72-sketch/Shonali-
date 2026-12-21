import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { getProblems } from "@/lib/data";
import ProblemsExplorer from "@/components/ProblemsExplorer";
import { Button } from "@/components/ui/button";
import { T } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  title: "Community Problems — Shonali",
  description:
    "Browse problems reported by communities around the world — broken infrastructure, water, roads, waste and more — and help solve them.",
};

export const dynamic = "force-dynamic";

export default async function ProblemsPage() {
  const problems = await getProblems();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
            <T en="Shonali · Golden communities" />
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            <T en="Community Problems" />
          </h1>
          <p className="mt-3 text-base text-muted-foreground">
            <T en="Real problems reported by real people — from broken tube wells to flooded roads. Search, filter, upvote what matters most, and help your community shine." />
          </p>
        </div>
        <Button
          asChild
          className="shrink-0 bg-gold font-semibold text-black shadow-sm hover:bg-gold-light"
        >
          <Link href="/scan">
            <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
            <T en="Report a problem" />
          </Link>
        </Button>
      </header>

      <ProblemsExplorer problems={problems} />
    </main>
  );
}
