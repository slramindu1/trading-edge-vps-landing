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
            <ul className="flex items-center justify-center gap-7">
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
                    "inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-sm font-medium border transition-all whitespace-nowrap",
                    isFreeTraining
                      ? "bg-primary/20 border-blue-400/70 text-white"
                      : "bg-primary/10 border-primary/40 text-blue-400 hover:bg-primary/20 hover:border-blue-400/60 hover:text-blue-300"
                  )}
                >
                  <span>Free Training</span>
                </Link>
              </li>
            </ul>
          </nav>
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/free-training"
              className={cn(
                "md:hidden inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border transition-all whitespace-nowrap",
                isFreeTraining
                  ? "bg-primary/20 border-blue-400/70 text-white"
                  : "bg-primary/10 border-primary/40 text-blue-400 hover:bg-primary/20 hover:text-blue-300"
              )}
            >
              Free Training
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
