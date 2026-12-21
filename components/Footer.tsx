import Link from "next/link";
import { Sun } from "lucide-react";
import { T } from "@/components/LanguageProvider";

const FOOTER_COLUMNS: {
  heading: string;
  links: { href: string; label: string }[];
}[] = [
  {
    heading: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/scan", label: "Scan a Problem" },
      { href: "/map", label: "Problem Map" },
      { href: "/problems", label: "Problems" },
    ],
  },
  {
    heading: "Community",
    links: [
      { href: "/leaderboard", label: "Leaderboard" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/grants", label: "Grants" },
    ],
  },
  {
    heading: "Get Involved",
    links: [
      { href: "/scan", label: "Report a Problem" },
      { href: "/problems", label: "Share a Solution" },
      { href: "/grants", label: "Find Funding" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2"
              aria-label="Shonali home"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/15">
                <Sun className="h-6 w-6 text-gold" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                Shonali
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              <T en="Spot a local problem, scan it with AI, learn how other communities solved it, and find the grants to fix it." />
            </p>
            <p className="mt-4 text-sm font-medium text-zinc-900 dark:text-zinc-50">
              <T en="Built for communities everywhere" />
            </p>
          </div>

          {/* Navigation columns */}
          {FOOTER_COLUMNS.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-50">
                <T en={column.heading} />
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={`$<T en={column.heading} />-${link.href}-$<T en={link.label} />`}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-600 transition-colors hover:text-gold dark:text-zinc-400"
                    >
                      <T en={link.label} />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-zinc-200 pt-6 dark:border-zinc-800 sm:flex-row sm:items-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            <T en="© {year} Shonali. All rights reserved." vars={{ year }} />
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            <T en="Built for communities everywhere" />
          </p>
        </div>
      </div>
    </footer>
  );
}
