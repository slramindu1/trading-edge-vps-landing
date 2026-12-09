"use client";

import { Container } from "@/components";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlayCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Navbar = () => {
  const pathname = usePathname();
  const isFreeTraining = pathname?.startsWith("/free-training");

  return (
    <header
      className={cn(
        "px-4 h-14 sticky top-0 inset-x-0 w-full backdrop-blur-lg border-b z-50 transition-colors",
        isFreeTraining
          ? "bg-white/90 border-slate-200 text-slate-900"
          : "bg-background/40 border-border text-foreground"
      )}
    >
      <Container reverse>
        <div className="flex items-center justify-between h-full mx-auto md:max-w-screen-xl">
          <div className="flex items-start">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src={isFreeTraining ? "/logos/logo-dark.png" : "/logos/logo-white.png"}
                alt="Trading Edge Logo"
                width={188}
                height={32}
                className="w-auto h-7 sm:h-8"
              />
            </Link>
          </div>

          <nav className="hidden md:block absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <ul className="flex items-center justify-center gap-6 lg:gap-7">
              <li>
                <Link
                  href="/#pricing"
                  className={cn(
                    "text-sm transition-colors",
                    isFreeTraining
                      ? "text-slate-600 hover:text-slate-950"
                      : "hover:text-foreground/80"
                  )}
                >
                  Pricing
                </Link>
              </li>
              <li>
                <Link
                  href="/#features"
                  className={cn(
                    "text-sm transition-colors",
                    isFreeTraining
                      ? "text-slate-600 hover:text-slate-950"
                      : "hover:text-foreground/80"
                  )}
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/#membership"
                  className={cn(
                    "text-sm transition-colors",
                    isFreeTraining
                      ? "text-slate-600 hover:text-slate-950"
                      : "hover:text-foreground/80"
                  )}
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className={cn(
                    "text-sm transition-colors",
                    isFreeTraining
                      ? "text-slate-600 hover:text-slate-950"
                      : "hover:text-foreground/80"
                  )}
                >
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/free-training"
                  className={cn(
                    "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold transition-all shadow-sm",
                    isFreeTraining
                      ? "bg-blue-600 text-white shadow-blue-600/25 ring-2 ring-blue-600/20"
                      : "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/30 ring-1 ring-blue-400/50"
                  )}
                >
                  <PlayCircle className="w-4 h-4 shrink-0" />
                  <span>Free Training</span>
                </Link>
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/free-training"
              className={cn(
                "md:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all",
                isFreeTraining
                  ? "bg-blue-600 text-white"
                  : "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
              )}
            >
              <PlayCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Free Training</span>
            </Link>
            <Link
              href="https://lms.tradingedgefx.com/"
              className={cn(
                buttonVariants({ size: "sm", variant: "ghost" }),
                isFreeTraining &&
                  "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
              )}
            >
              Login
            </Link>
            <Link
              href="/#pricing"
              className={cn(
                buttonVariants({
                  size: "sm",
                  className: "hidden md:flex",
                }),
                isFreeTraining && "bg-blue-600 hover:bg-blue-700 text-white"
              )}
            >
              Start Now
            </Link>
          </div>
        </div>
      </Container>
    </header>
  );
};

export default Navbar;
