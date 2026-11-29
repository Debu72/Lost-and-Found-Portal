import Link from "next/link";
import { SiteNavbar } from "@/components/site-navbar";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNavbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {children}
      </main>
      <footer className="border-t border-border bg-card/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground">
            &copy; 2026 FindIt Campus Recovery Portal
          </span>
          <div className="flex items-center gap-6 text-sm font-semibold text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Feed
            </Link>
            <Link href="/protected" className="hover:text-foreground transition-colors">
              Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
