import Link from "next/link";
import { Suspense } from "react";
import { Package } from "lucide-react";
import { AuthButton } from "@/components/auth-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { EnvVarWarning } from "@/components/env-var-warning";
import { hasEnvVars } from "@/lib/utils";

export function SiteNavbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="touch-press inline-flex items-center gap-3 rounded-xl py-1.5 pr-2"
          >
            <span className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
              <Package className="w-5 h-5" />
            </span>
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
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

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeSwitcher />
          {!hasEnvVars ? (
            <EnvVarWarning />
          ) : (
            <Suspense
              fallback={
                <div className="h-10 w-24 rounded-xl bg-secondary animate-pulse" />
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
