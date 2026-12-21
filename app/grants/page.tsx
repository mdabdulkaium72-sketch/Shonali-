import type { Metadata } from "next";
import { HandCoins } from "lucide-react";
import { getGrants } from "@/lib/data";
import GrantsExplorer from "@/components/GrantsExplorer";
import { T } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  title: "Grants & Funding — Shonali",
  description:
    "Find grants and funding for community projects — water, roads, education, health and more — filtered by category and country.",
};

export const dynamic = "force-dynamic";

export default async function GrantsPage() {
  const grants = await getGrants();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-8 max-w-2xl sm:mb-10">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
          <HandCoins className="h-4 w-4" aria-hidden="true" />
          <T en="Fund the fix" />
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          <T en="Grants & Funding" />
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          <T en="Money exists to fix community problems — the hard part is finding it. Browse grants by category and country, watch the deadlines, and apply directly with the provider." />
        </p>
      </header>

      <GrantsExplorer grants={grants} />
    </main>
  );
}
