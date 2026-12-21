"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  const { t } = useLanguage();
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-bold">{t("Something went wrong")}</h1>
      <p className="text-sm text-muted-foreground">
        {t("An unexpected error occurred. Please try again — if it keeps happening, check your connection.")}
      </p>
      <Button onClick={reset}>{t("Try again")}</Button>
    </div>
  );
}
