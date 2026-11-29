import Link from "next/link";
import { Suspense } from "react";
import { SiteNavbar } from "@/components/site-navbar";
import { FindItFeed } from "@/components/findit-feed";
import { createClient } from "@/lib/supabase/server";
import { hasEnvVars } from "@/lib/utils";

async function FeedWithUser() {
  let userName: string | undefined;
  if (hasEnvVars) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getClaims();
      const email = data?.claims?.email as string | undefined;
      if (email) {
        const part = email.split("@")[0];
        userName = part.charAt(0).toUpperCase() + part.slice(1);
      }
    } catch {
      userName = undefined;
    }
  }
  return <FindItFeed userName={userName} />;
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNavbar />
      <Suspense fallback={<FindItFeed />}>
        <FeedWithUser />
      </Suspense>
      <footer className="border-t border-border bg-card/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-lg font-extrabold tracking-tight text-foreground">
              FindIt<span className="text-emerald-500">.</span>
            </span>
            <span className="text-sm text-muted-foreground">
              &copy; 2026 Campus Recovery Portal
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm font-semibold text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Feed
            </Link>
            <Link href="/protected" className="hover:text-foreground transition-colors">
              Profile
            </Link>
            <Link href="/auth/login" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Link href="/auth/sign-up" className="hover:text-foreground transition-colors">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
