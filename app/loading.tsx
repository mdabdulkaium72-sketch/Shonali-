import { Loader2 } from "lucide-react";
import { T } from "@/components/LanguageProvider";

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted-foreground">
      <Loader2 className="h-8 w-8 animate-spin text-gold" />
      <p className="text-sm"><T en="Loading Shonali…" /></p>
    </div>
  );
}
