import type { Metadata } from "next";
import { Footer, Navbar } from "@/components";
import React from "react";

export const metadata: Metadata = {
  title: "Free Training Series | Trading Edge",
  description:
    "Watch the Trading Edge Free Training Series. Verify your email to unlock all step-by-step Forex trading chapters.",
};

export default function FreeTrainingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center w-full min-h-screen bg-white text-slate-900">
      <div className="w-full bg-background/95 backdrop-blur-lg text-foreground sticky top-0 z-50">
        <Navbar />
      </div>
      <main className="w-full flex-1 bg-white text-slate-900">{children}</main>
      <div className="w-full bg-background text-foreground overflow-hidden">
        <Footer />
      </div>
    </div>
  );
}
