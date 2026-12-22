import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://shonali-nine.vercel.app";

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
    title: "সোনালী — সমস্যা দেখুন। স্ক্যান করুন। একসাথে সমাধান করুন।",
    description:
      "আপনার এলাকার ভাঙা রাস্তা, বন্ধ ড্রেন বা আবর্জনার ছবি তুলুন — AI সমস্যা ও সমাধানের ধাপ বলে দেবে। সম্পূর্ণ ফ্রি, বাংলায়।",
    url: siteUrl,
    siteName: "সোনালী Shonali",
    type: "website",
    locale: "bn_BD",
    images: [{ url: "/og-image.jpg", width: 1920, height: 1080, alt: "সোনালী — সমস্যা দেখুন। স্ক্যান করুন। একসাথে সমাধান করুন।" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "সোনালী — সমস্যা দেখুন। স্ক্যান করুন। একসাথে সমাধান করুন।",
    description: "ছবি তুলুন, AI রোগনির্ণয় পান, সবাই মিলে সমাধান করুন। সম্পূর্ণ ফ্রি, বাংলায়।",
    images: ["/og-image.jpg"],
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
