import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shonali.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Shonali — Global Hyperlocal Problem Solver",
    template: "%s | Shonali",
  },
  description:
    "Snap a local problem, get an AI diagnosis, see what worked in other cities worldwide, and find grants to fix it. Shonali connects hyperlocal problems with global solutions.",
  keywords: ["community", "hyperlocal", "problem solving", "AI scanner", "grants", "civic tech", "Shonali"],
  openGraph: {
    title: "Shonali — Global Hyperlocal Problem Solver",
    description:
      "Snap a local problem, get an AI diagnosis, learn from solutions worldwide, and find funding to fix it.",
    url: siteUrl,
    siteName: "Shonali",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shonali — Global Hyperlocal Problem Solver",
    description: "Local problems. Global solutions. AI-powered.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body className="flex min-h-screen flex-col">
        <LanguageProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
