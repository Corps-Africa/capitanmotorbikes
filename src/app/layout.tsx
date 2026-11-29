import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { siteUrl } from "@/lib/format";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Capitan Motorbikes · Buy, sell & swap motorbikes in Tamale",
    template: "%s · Capitan Motorbikes",
  },
  description:
    "Capitan Motorbikes buys, sells and swaps new and used motorbikes at affordable prices in Tamale, Ghana. Reliable bikes for dispatch riders, farmers, traders and commuters.",
  openGraph: {
    type: "website",
    siteName: "Capitan Motorbikes",
    locale: "en_GH",
    images: [{ url: "/brand/logo-full.png", width: 260, height: 250, alt: "Capitan Motorbikes" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#1f1f1f",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${barlow.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
