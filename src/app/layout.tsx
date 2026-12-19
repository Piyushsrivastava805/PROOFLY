import type { Metadata } from "next";
import type { ReactNode } from "react";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import HomeNavigation from "./HomeNavigation";

export const metadata: Metadata = {
  title: "PROOFLY | Evidence-Based Eligibility",
  description: "Transparent, evidence-based eligibility decisions.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col"><HomeNavigation />{children}</body>
    </html>
  );
}
