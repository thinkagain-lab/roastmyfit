import type { Metadata, Viewport } from "next";
import { Figtree, Syne } from "next/font/google";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["700", "800"],
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Roast My Fit — Savage GenZ Fit Checks",
  description:
    "Upload your fit photo. Get a savage roast, drip score, and style tips. Unlock the full verdict for ₹49.",
  applicationName: "Roast My Fit",
};

export const viewport: Viewport = {
  themeColor: "#c8ff2e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${syne.variable} ${figtree.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
