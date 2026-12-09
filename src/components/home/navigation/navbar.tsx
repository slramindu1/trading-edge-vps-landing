"use client";

import { Container } from "@/components";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const Navbar = () => {
  const pathname = usePathname();
  const isFreeTraining = pathname?.startsWith("/free-training");

  return (
    <header className="px-4 h-14 sticky top-0 inset-x-0 w-full bg-background/40 backdrop-blur-lg border-b border-border z-50">
      <Container reverse>
        <div className="flex items-center justify-between h-full mx-auto md:max-w-screen-xl">
          <div className="flex items-start">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/logos/logo-white.png"
                alt="Trading Edge Logo"
                width={188}
                height={32}
              />
            </Link>
          </div>
          <nav className="hidden md:block absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <ul className="flex items-center justify-center gap-8">
              <li>
                <Link
                  href="/#pricing"
                  className="hover:text-foreground/80 text-sm"
                >
                  Pricing
                </Link>
              </li>
              <li>
                <Link
                  href="/#features"
                  className="hover:text-foreground/80 text-sm"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/#membership"
                  className="hover:text-foreground/80 text-sm"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link href="#" className="hover:text-foreground/80 text-sm">
                  Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/free-training"
                  className={cn(
                    "inline-flex items-center gap-1.5 text-sm font-semibold transition-all pb-1 border-b-2",
                    isFreeTraining
                      ? "text-blue-300 border-blue-400 drop-shadow-[0_0_10px_rgba(59,130,246,0.75)]"
                      : "text-blue-400 hover:text-blue-300 border-blue-500 drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]"
                  )}
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                  </span>
                  <span>Free Training</span>
                </Link>
              </li>
            </ul>
          </nav>
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/free-training"
              className={cn(
                "md:hidden inline-flex items-center gap-1.5 text-xs font-semibold pb-0.5 border-b-2 transition-all",
                isFreeTraining
                  ? "text-blue-300 border-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.7)]"
                  : "text-blue-400 hover:text-blue-300 border-blue-500 drop-shadow-[0_0_6px_rgba(59,130,246,0.55)]"
              )}
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500" />
              </span>
              <span>Free Training</span>
            </Link>
            <Link
              href="https://lms.tradingedgefx.com/"
              className={buttonVariants({ size: "sm", variant: "ghost" })}
            >
              Login
            </Link>
            <Link
              href="/#pricing"
              className={buttonVariants({
                size: "sm",
                className: "hidden md:flex",
              })}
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
