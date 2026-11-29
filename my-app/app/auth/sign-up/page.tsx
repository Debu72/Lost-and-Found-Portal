import Link from "next/link";
import { ChevronLeft, Package } from "lucide-react";
import { SignUpForm } from "@/components/sign-up-form";
import { ThemeSwitcher } from "@/components/theme-switcher";

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="w-full border-b border-border/80 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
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

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="touch-press surface-card hover:bg-secondary min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Portal Feed
            </Link>
            <ThemeSwitcher />
          </div>
        </div>
      </header>

      <main className="relative flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
        <div className="enterprise-grid-bg absolute inset-0 pointer-events-none" />
        <div className="relative w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
          <section className="lg:col-span-6 space-y-4 sm:space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-wider">
              Join the Network
            </div>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.035em] leading-[1.06] text-foreground">
              One account for
              <span className="block text-muted-foreground mt-1">
                every recovery report.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Create your verified member profile to publish lost or found notices, track active claims, and build community trust.
            </p>
          </section>

          <section className="lg:col-span-6 w-full max-w-md mx-auto lg:ml-auto lg:mr-0">
            <SignUpForm />
          </section>
        </div>
      </main>
    </div>
  );
}
