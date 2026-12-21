import type { Metadata } from "next";
import { Crown, MapPin, Medal, Star, Trophy } from "lucide-react";
import { getProfiles } from "@/lib/data";
import type { Profile } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { T } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  title: "Hero Leaderboard — Shonali",
  description:
    "The community heroes earning the most Hero Points on Shonali by reporting problems and sharing solutions.",
};

export const dynamic = "force-dynamic";

function displayName(profile: Profile): string {
  return profile.full_name?.trim() || profile.username?.trim() || "Anonymous hero";
}

function initials(profile: Profile): string {
  const name = displayName(profile);
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function place(profile: Profile): string | null {
  const value = [profile.city, profile.country].filter(Boolean).join(", ");
  return value || null;
}

const PODIUM_STYLES = [
  {
    ring: "ring-gold",
    avatar: "bg-gold text-black",
    pedestal: "bg-gold text-black sm:h-28",
    label: "1st",
  },
  {
    ring: "ring-stone-300",
    avatar: "bg-stone-200 text-stone-700",
    pedestal: "bg-stone-200 text-stone-700 sm:h-20",
    label: "2nd",
  },
  {
    ring: "ring-amber-600/60",
    avatar: "bg-amber-700/20 text-amber-900",
    pedestal: "bg-amber-700/25 text-amber-900 sm:h-14",
    label: "3rd",
  },
] as const;

function PodiumCard({ profile, rank }: { profile: Profile; rank: number }) {
  const style = PODIUM_STYLES[rank];
  const location = place(profile);
  return (
    <div
      className={`flex flex-col items-center text-center ${
        rank === 0 ? "sm:order-2" : rank === 1 ? "sm:order-1" : "sm:order-3"
      }`}
    >
      {rank === 0 ? (
        <Crown className="mb-2 h-7 w-7 text-gold-dark" aria-hidden="true" />
      ) : (
        <Medal className="mb-2 h-6 w-6 text-muted-foreground" aria-hidden="true" />
      )}
      <div
        className={`flex h-16 w-16 items-center justify-center rounded-full text-xl font-extrabold ring-4 sm:h-20 sm:w-20 ${style.avatar} ${style.ring}`}
        aria-hidden="true"
      >
        {initials(profile)}
      </div>
      <p className="mt-3 max-w-[12rem] truncate font-bold text-foreground">
        <T en={displayName(profile)} />
      </p>
      {profile.username && profile.full_name && (
        <p className="text-sm text-muted-foreground">@{profile.username}</p>
      )}
      {location && (
        <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
          {location}
        </p>
      )}
      <Badge className="mt-2 border-gold/50 bg-gold/15 font-semibold text-yellow-900 hover:bg-gold/15">
        <Star className="mr-1 h-3.5 w-3.5 fill-gold text-gold-dark" aria-hidden="true" />
        <T en="{points} Hero Points" vars={{ points: (profile.hero_points ?? 0).toLocaleString() }} />
      </Badge>
      <div
        className={`mt-4 flex h-12 w-full items-center justify-center rounded-t-xl text-lg font-extrabold ${style.pedestal}`}
        aria-label={`Rank ${rank + 1}`}
      >
        <T en={style.label} />
      </div>
    </div>
  );
}

export default async function LeaderboardPage() {
  const profiles = [...(await getProfiles())].sort(
    (a, b) => (b.hero_points ?? 0) - (a.hero_points ?? 0)
  );
  const podium = profiles.slice(0, 3);
  const rest = profiles.slice(3);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="mb-10 text-center">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
          <Trophy className="h-4 w-4" aria-hidden="true" />
          <T en="Shonali Heroes" />
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          <T en="Hero Leaderboard" />
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground">
          <T en="Heroes earn points by reporting problems, sharing solutions that work, and helping their communities shine." />
        </p>
      </header>

      {profiles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold/50 bg-gold/5 px-6 py-14 text-center">
          <Trophy className="mx-auto h-10 w-10 text-gold-dark" aria-hidden="true" />
          <p className="mt-4 text-lg font-semibold text-foreground"><T en="No heroes yet" /></p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            <T en="Report a problem or share a solution to become the first name on the leaderboard." />
          </p>
        </div>
      ) : (
        <>
          {/* Podium: 1st in the middle on larger screens */}
          <section
            aria-label="Top three heroes"
            className="grid grid-cols-1 items-end gap-8 sm:grid-cols-3 sm:gap-4"
          >
            {podium.map((profile, i) => (
              <PodiumCard key={profile.id} profile={profile} rank={i} />
            ))}
          </section>

          {/* Full ranking */}
          <section aria-label="Full ranking" className="mt-10">
            <Card className="overflow-hidden shadow-sm">
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[32rem] text-left text-sm">
                    <thead>
                      <tr className="border-b border-border bg-gold/10 text-xs uppercase tracking-wide text-yellow-900">
                        <th scope="col" className="px-4 py-3 font-bold sm:px-6">
                          <T en="Rank" />
                        </th>
                        <th scope="col" className="px-4 py-3 font-bold sm:px-6">
                          <T en="Hero" />
                        </th>
                        <th
                          scope="col"
                          className="hidden px-4 py-3 font-bold sm:table-cell sm:px-6"
                        >
                          <T en="Location" />
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-3 text-right font-bold sm:px-6"
                        >
                          <T en="Hero Points" />
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {profiles.map((profile, i) => {
                        const location = place(profile);
                        return (
                          <tr
                            key={profile.id}
                            className={`border-b border-border last:border-0 ${
                              i < 3 ? "bg-gold/5" : ""
                            }`}
                          >
                            <td className="px-4 py-3.5 font-bold text-foreground sm:px-6">
                              <span className="inline-flex items-center gap-1.5">
                                {i === 0 && (
                                  <Crown
                                    className="h-4 w-4 text-gold-dark"
                                    aria-hidden="true"
                                  />
                                )}
                                #{i + 1}
                              </span>
                            </td>
                            <td className="px-4 py-3.5 sm:px-6">
                              <div className="flex items-center gap-3">
                                <span
                                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold/20 text-xs font-extrabold text-yellow-900"
                                  aria-hidden="true"
                                >
                                  {initials(profile)}
                                </span>
                                <span className="min-w-0">
                                  <span className="block truncate font-semibold text-foreground">
                                    <T en={displayName(profile)} />
                                  </span>
                                  {profile.username && profile.full_name && (
                                    <span className="block truncate text-xs text-muted-foreground">
                                      @{profile.username}
                                    </span>
                                  )}
                                  {location && (
                                    <span className="block truncate text-xs text-muted-foreground sm:hidden">
                                      {location}
                                    </span>
                                  )}
                                </span>
                              </div>
                            </td>
                            <td className="hidden px-4 py-3.5 text-muted-foreground sm:table-cell sm:px-6">
                              {location ?? "—"}
                            </td>
                            <td className="px-4 py-3.5 text-right font-bold text-foreground sm:px-6">
                              <span className="inline-flex items-center gap-1">
                                <Star
                                  className="h-4 w-4 fill-gold text-gold-dark"
                                  aria-hidden="true"
                                />
                                {(profile.hero_points ?? 0).toLocaleString()}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
            {rest.length === 0 && profiles.length > 0 && (
              <p className="mt-4 text-center text-sm text-muted-foreground">
                <T en="The podium is set — report a problem to join the ranking." />
              </p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
