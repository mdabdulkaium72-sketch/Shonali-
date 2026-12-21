"use client";

import { useEffect, useState } from "react";
import { ArrowBigUp, Check, Loader2 } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

interface UpvoteButtonProps {
  problemId: string;
  initialUpvotes: number;
}

export default function UpvoteButton({ problemId, initialUpvotes }: UpvoteButtonProps) {
  const { t } = useLanguage();
  const [count, setCount] = useState(initialUpvotes ?? 0);
  const [voted, setVoted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const storageKey = `shonali:upvoted:${problemId}`;

  // Restore the "already voted" guard for this browser.
  useEffect(() => {
    try {
      if (window.localStorage.getItem(storageKey) === "1") {
        setVoted(true);
      }
    } catch {
      // localStorage unavailable (private mode etc.) — voting still works.
    }
  }, [storageKey]);

  async function handleVote() {
    if (voted || pending) return;

    const previous = count;
    const optimistic = previous + 1;

    // Optimistic update + immediate guard.
    setCount(optimistic);
    setVoted(true);
    setError(null);
    try {
      window.localStorage.setItem(storageKey, "1");
    } catch {
      // ignore storage failures
    }

    // Without Supabase (demo/seed mode) the optimistic vote is all we can do.
    if (!isSupabaseConfigured || !supabase) return;

    setPending(true);
    try {
      // Prefer an atomic RPC if the project defines one; fall back to a
      // read-then-update so this works with a plain `problems` table.
      const { error: rpcError } = await supabase.rpc("increment_problem_upvotes", {
        problem_id: problemId,
      });

      if (rpcError) {
        const { data: current, error: readError } = await supabase
          .from("problems")
          .select("upvotes")
          .eq("id", problemId)
          .single();
        if (readError) throw readError;

        const next = (current?.upvotes ?? previous) + 1;
        const { data: updated, error: updateError } = await supabase
          .from("problems")
          .update({ upvotes: next })
          .eq("id", problemId)
          .select("upvotes")
          .single();
        if (updateError) throw updateError;
        if (typeof updated?.upvotes === "number") setCount(updated.upvotes);
      }
    } catch (err) {
      // Roll back the optimistic vote so the user can retry.
      setCount(previous);
      setVoted(false);
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore storage failures
      }
      setError(
        err instanceof Error
          ? t("Could not save your vote: {message}", { message: err.message })
          : t("Could not save your vote. Please try again.")
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <Button
        type="button"
        onClick={handleVote}
        disabled={voted || pending}
        aria-pressed={voted}
        aria-label={voted ? t("Upvoted, {count} upvotes", { count }) : t("Upvote this problem, {count} upvotes", { count })}
        className={
          voted
            ? "bg-gold font-semibold text-black shadow-sm hover:bg-gold disabled:opacity-100"
            : "border border-gold/60 bg-white font-semibold text-foreground shadow-sm hover:bg-gold/10"
        }
      >
        {pending ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" />
        ) : voted ? (
          <Check className="mr-2 h-5 w-5" aria-hidden="true" />
        ) : (
          <ArrowBigUp className="mr-2 h-5 w-5 text-gold-dark" aria-hidden="true" />
        )}
        {voted ? t("Upvoted") : t("Upvote")} · {count.toLocaleString()}
      </Button>
      {error && (
        <p className="mt-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
