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
    <div className="flex flex-col items-center w-full">
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
