import Link from "next/link";
import { Suspense } from "react";
import { Package } from "lucide-react";
import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { EnvVarWarning } from "@/components/env-var-warning";
import { MobileNav } from "@/components/mobile-nav";
import { hasEnvVars } from "@/lib/utils";

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-8 min-w-0">
          <MobileNav />

          <Link
            href="/"
            className="touch-press inline-flex items-center gap-2.5 sm:gap-3 rounded-xl py-1 pr-1 sm:pr-2 shrink-0"
          >
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
              <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <span className="text-lg sm:text-2xl font-extrabold tracking-tight text-foreground">
              FindIt<span className="text-emerald-500">.</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            <Link
              href="/"
              className="touch-press px-4 py-2.5 rounded-xl text-sm font-semibold text-foreground hover:bg-secondary/80"
            >
              Live Feed
            </Link>
            <Link
              href="/#feed-section"
              className="touch-press px-4 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/80"
            >
              Browse Reports
            </Link>
            <Link
              href="/protected"
              className="touch-press px-4 py-2.5 rounded-xl text-sm font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary/80"
            >
              My Account
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <ThemeSwitcher />
          {!hasEnvVars ? (
            <EnvVarWarning />
          ) : (
            <Suspense
              fallback={
                <div className="h-10 w-20 sm:w-24 rounded-xl bg-secondary animate-pulse" />
              }
            >
              <AuthButton />
            </Suspense>
          )}
        </div>
      </div>
    </header>
  );
}
