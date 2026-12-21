"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { Session, User } from "@supabase/supabase-js";
import {
  ArrowBigUp,
  ClipboardList,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  PlusCircle,
  Star,
  TriangleAlert,
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Problem, Profile } from "@/lib/types";
import ProblemCard from "@/components/ProblemCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useLanguage } from "@/components/LanguageProvider";

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

function displayName(profile: Profile | null, user: User): string {
  return (
    profile?.full_name?.trim() ||
    profile?.username?.trim() ||
    user.email?.split("@")[0] ||
    "Hero"
  );
}

export default function DashboardPage() {
  const { t } = useLanguage();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [myProblems, setMyProblems] = useState<Problem[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [sendingLink, setSendingLink] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  // --- Session -------------------------------------------------------------
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) setAuthError(error.message);
        setSession(data.session);
        setAuthLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setAuthError(errorMessage(err, t("Could not check your session.")));
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
      if (!nextSession) {
        setProfile(null);
        setMyProblems([]);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // --- Signed-in data --------------------------------------------------------
  const loadUserData = useCallback(async (userId: string) => {
    if (!supabase) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const [profileResult, problemsResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase
          .from("problems")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
      ]);
      if (profileResult.error) throw profileResult.error;
      if (problemsResult.error) throw problemsResult.error;
      setProfile((profileResult.data as Profile | null) ?? null);
      setMyProblems((problemsResult.data as Problem[] | null) ?? []);
    } catch (err) {
      setDataError(
        errorMessage(err, t("Could not load your dashboard. Please refresh and try again."))
      );
    } finally {
      setDataLoading(false);
    }
  }, [t]);

  const userId = session?.user?.id;
  useEffect(() => {
    if (userId) void loadUserData(userId);
  }, [userId, loadUserData]);

  // --- Auth actions ----------------------------------------------------------
  async function handleMagicLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    const trimmed = email.trim();
    if (!trimmed) {
      setAuthError(t("Enter your email address first."));
      return;
    }
    setSendingLink(true);
    setAuthError(null);
    setLinkSent(false);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: trimmed,
        options: { emailRedirectTo: `${window.location.origin}/dashboard` },
      });
      if (error) throw error;
      setLinkSent(true);
    } catch (err) {
      setAuthError(errorMessage(err, t("Could not send the sign-in link. Please try again.")));
    } finally {
      setSendingLink(false);
    }
  }

  async function handleGoogle() {
    if (!supabase) return;
    setGoogleLoading(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/dashboard` },
      });
      if (error) throw error;
      // On success the browser redirects to Google; nothing more to do here.
    } catch (err) {
      setAuthError(errorMessage(err, t("Could not start Google sign-in. Please try again.")));
      setGoogleLoading(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    setSigningOut(true);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSession(null);
      setProfile(null);
      setMyProblems([]);
    } catch (err) {
      setAuthError(errorMessage(err, t("Could not sign out. Please try again.")));
    } finally {
      setSigningOut(false);
    }
  }

  // --- Render ----------------------------------------------------------------
  if (authLoading) {
    return (
      <main className="mx-auto flex w-full max-w-5xl items-center justify-center px-4 py-24">
        <p className="inline-flex items-center gap-2 text-muted-foreground" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-gold-dark" aria-hidden="true" />
          {t("Loading your dashboard…")}
        </p>
      </main>
    );
  }

  if (!isSupabaseConfigured || !supabase) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-12 sm:py-16">
        <Card className="border-gold/40 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TriangleAlert className="h-5 w-5 text-gold-dark" aria-hidden="true" />
              {t("Sign-in is not configured yet")}
            </CardTitle>
            <CardDescription>
              {t("This Shonali site is running without a Supabase backend, so accounts and personal dashboards are unavailable. You can still browse problems, heroes and grants.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="rounded-lg bg-gold/10 px-4 py-3 text-sm text-yellow-900">
              Site owner: set{" "}
              <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and{" "}
              <code className="font-mono font-semibold">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              in <code className="font-mono font-semibold">.env.local</code> to
              enable sign-in.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild className="bg-gold font-semibold text-black hover:bg-gold-light">
                <Link href="/problems">{t("Browse problems")}</Link>
              </Button>
              <Button
                asChild
                className="border border-gold/60 bg-white font-semibold text-foreground hover:bg-gold/10"
              >
                <Link href="/leaderboard">{t("View leaderboard")}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="mx-auto w-full max-w-xl px-4 py-12 sm:py-16">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
            {t("Shonali Heroes")}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground">
            {t("Welcome back, hero")}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {t("Sign in to track your reported problems, upvotes and Hero Points. No password needed.")}
          </p>
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>{t("Sign in")}</CardTitle>
            <CardDescription>
              {t("We will email you a magic sign-in link, or continue with Google.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {linkSent ? (
              <p
                className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
                role="status"
              >
                {t("Check your inbox — we sent a sign-in link to {email}. Open it on this device to reach your dashboard.", { email: email.trim() })}
              </p>
            ) : (
              <form onSubmit={handleMagicLink} className="space-y-3">
                <label htmlFor="dashboard-email" className="block text-sm font-medium">
                  {t("Email address")}
                </label>
                <Input
                  id="dashboard-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11"
                />
                <Button
                  type="submit"
                  disabled={sendingLink}
                  className="h-11 w-full bg-gold font-semibold text-black hover:bg-gold-light"
                >
                  {sendingLink ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Mail className="mr-2 h-4 w-4" aria-hidden="true" />
                  )}
                  {sendingLink ? t("Sending link…") : t("Email me a magic link")}
                </Button>
              </form>
            )}

            <div className="flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {t("or")}
              </span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <Button
              type="button"
              onClick={handleGoogle}
              disabled={googleLoading}
              className="h-11 w-full border border-border bg-white font-semibold text-foreground shadow-sm hover:bg-gold/10"
            >
              {googleLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <span
                  className="mr-2 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-xs font-extrabold text-black"
                  aria-hidden="true"
                >
                  G
                </span>
              )}
              {googleLoading ? t("Redirecting to Google…") : t("Continue with Google")}
            </Button>

            {authError && (
              <p
                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
              >
                {authError}
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    );
  }

  const user = session.user;
  const name = displayName(profile, user);
  const location = [profile?.city, profile?.country].filter(Boolean).join(", ");
  const upvotesReceived = myProblems.reduce((sum, p) => sum + (p.upvotes ?? 0), 0);
  const stats = [
    {
      label: "Problems reported",
      value: myProblems.length,
      icon: ClipboardList,
    },
    { label: "Upvotes received", value: upvotesReceived, icon: ArrowBigUp },
    { label: "Hero Points", value: profile?.hero_points ?? 0, icon: Star },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold text-xl font-extrabold text-black ring-4 ring-gold/30"
            aria-hidden="true"
          >
            {name.charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t(name)}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {profile?.username && (
                <Badge className="border-gold/50 bg-gold/15 font-medium text-yellow-900 hover:bg-gold/15">
                  @{profile.username}
                </Badge>
              )}
              {location && (
                <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  {location}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Button asChild className="bg-gold font-semibold text-black hover:bg-gold-light">
            <Link href="/scan">
              <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
              {t("Report a problem")}
            </Link>
          </Button>
          <Button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="border border-border bg-white font-semibold text-foreground shadow-sm hover:bg-gold/10"
          >
            {signingOut ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="mr-2 h-4 w-4" aria-hidden="true" />
            )}
            {signingOut ? t("Signing out…") : t("Sign out")}
          </Button>
        </div>
      </header>

      {authError && (
        <p
          className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {authError}
        </p>
      )}

      {dataLoading ? (
        <p
          className="mt-12 inline-flex items-center gap-2 text-muted-foreground"
          role="status"
        >
          <Loader2 className="h-5 w-5 animate-spin text-gold-dark" aria-hidden="true" />
          {t("Loading your problems and points…")}
        </p>
      ) : dataError ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center">
          <p className="font-semibold text-red-800">{t("Something went wrong")}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-red-700">{dataError}</p>
          <Button
            type="button"
            onClick={() => void loadUserData(user.id)}
            className="mt-5 bg-gold font-semibold text-black hover:bg-gold-light"
          >
            {t("Try again")}
          </Button>
        </div>
      ) : (
        <>
          {!profile && (
            <p className="mt-6 rounded-lg bg-gold/10 px-4 py-3 text-sm text-yellow-900">
              {t("Your hero profile has not been created yet — your Hero Points will appear here once it is set up.")}
            </p>
          )}

          <section
            aria-label={t("Your stats")}
            className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            {stats.map(({ label, value, icon: Icon }) => (
              <Card key={label} className="shadow-sm">
                <CardContent className="flex items-center gap-4 p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold/20">
                    <Icon className="h-6 w-6 text-gold-dark" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-2xl font-extrabold text-foreground">
                      {value.toLocaleString()}
                    </span>
                    <span className="block text-sm text-muted-foreground">{t(label)}</span>
                  </span>
                </CardContent>
              </Card>
            ))}
          </section>

          <section aria-label={t("Your reported problems")} className="mt-10">
            <h2 className="text-xl font-bold text-foreground">
              {t("Your reported problems")}{" "}
              <span className="text-base font-medium text-muted-foreground">
                ({myProblems.length})
              </span>
            </h2>
            {myProblems.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-gold/50 bg-gold/5 px-6 py-12 text-center">
                <ClipboardList
                  className="mx-auto h-10 w-10 text-gold-dark"
                  aria-hidden="true"
                />
                <p className="mt-4 font-semibold text-foreground">
                  {t("You have not reported a problem yet")}
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  {t("Spot a broken road, a dry tube well, or a flooded lane? Report it and earn Hero Points when your community upvotes it.")}
                </p>
                <Button
                  asChild
                  className="mt-5 bg-gold font-semibold text-black hover:bg-gold-light"
                >
                  <Link href="/scan">
                    <PlusCircle className="mr-2 h-4 w-4" aria-hidden="true" />
                    {t("Report your first problem")}
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {myProblems.map((problem) => (
                  <ProblemCard key={problem.id} problem={problem} />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
