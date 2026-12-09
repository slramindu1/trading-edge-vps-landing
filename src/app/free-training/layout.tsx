import type { Metadata } from "next";
import { Navbar } from "@/components";
import Image from "next/image";
import Link from "next/link";
import React from "react";

export const metadata: Metadata = {
  title: "Free Training Series | Trading Edge",
  description:
    "Watch the Trading Edge Free Training Series. Verify your email to unlock all step-by-step Forex trading lessons.",
};

export default function FreeTrainingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />
      <main className="flex-1 w-full">{children}</main>
      <footer className="border-t border-slate-200 bg-slate-50 py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/logos/logo-dark.png"
              alt="Trading Edge Logo"
              width={150}
              height={28}
              className="w-auto h-6"
            />
            <span className="text-xs text-slate-500">
              © {new Date().getFullYear()} Trading Edge. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-6 text-xs text-slate-600">
            <Link href="/privacy/privacy-policy" className="hover:text-blue-600 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/privacy/terms-conditions" className="hover:text-blue-600 transition-colors">
              Terms & Conditions
            </Link>
            <Link href="/#pricing" className="hover:text-blue-600 transition-colors font-medium text-blue-600">
              Full Mentorship
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
