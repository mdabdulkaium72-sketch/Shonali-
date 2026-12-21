import Link from "next/link";
import { Button } from "@/components/ui/button";
import { T } from "@/components/LanguageProvider";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-6xl font-black text-gold">404</p>
      <h1 className="text-2xl font-bold"><T en="Page not found" /></h1>
      <p className="text-sm text-muted-foreground"><T en="This page may have been solved already — or never existed." /></p>
      <Button asChild>
        <Link href="/"><T en="Back to home" /></Link>
      </Button>
    </div>
  );
}
