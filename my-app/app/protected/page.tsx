import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Check, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/logout-button";

async function ProfileContent() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  const claims = data.claims;
  const email = (claims.email as string | undefined) || "member@univ.edu";
  const rawName = email.split("@")[0] || "Member";
  const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="space-y-8">
      {/* Profile Identity Header */}
      <section className="surface-card rounded-3xl p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-6">
            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-primary text-primary-foreground flex items-center justify-center text-3xl sm:text-4xl font-extrabold shadow-md shrink-0">
              <span>{initial}</span>
              <span
                className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-4 border-card"
                title="Active Session"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
                  {displayName}
                </h1>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  <Check className="w-3.5 h-3.5" />
                  Verified Member
                </span>
              </div>
              <p className="text-sm sm:text-base font-medium text-muted-foreground">
                {email}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <Link
              href="/"
              className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto min-h-[48px] px-6 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Back to Live Feed
            </Link>
            <LogoutButton className="w-full sm:w-auto min-h-[48px] px-6 rounded-2xl justify-center" />
          </div>
        </div>
      </section>

      {/* Big Enterprise KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card rounded-3xl p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Account Status
          </p>
          <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
            Active
          </p>
        </div>
        <div className="surface-card rounded-3xl p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Auth Provider
          </p>
          <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Supabase
          </p>
        </div>
        <div className="surface-card rounded-3xl p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Role
          </p>
          <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Member
          </p>
        </div>
        <div className="surface-card rounded-3xl p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Trust Score
          </p>
          <p className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight tabular-nums text-foreground">
            450
          </p>
        </div>
      </section>

      {/* Session Details & Safe Handover */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 surface-card rounded-3xl p-6">
          <h2 className="text-lg font-extrabold tracking-tight text-foreground mb-5">
            Session &amp; Identity
          </h2>
          <dl className="divide-y divide-border text-sm">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-muted-foreground font-medium">Display Name</dt>
              <dd className="font-bold text-foreground">{displayName}</dd>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-muted-foreground font-medium">Email</dt>
              <dd className="font-semibold text-foreground truncate max-w-[200px]">
                {email}
              </dd>
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <dt className="text-muted-foreground font-medium">User ID</dt>
              <dd className="font-mono text-xs text-muted-foreground truncate max-w-[180px]">
                {String(claims.sub)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7 surface-card rounded-3xl p-6 sm:p-8">
          <h2 className="text-lg font-extrabold tracking-tight text-foreground mb-3">
            Safe Handover Protocol
          </h2>
          <ul className="space-y-2.5 text-sm sm:text-base text-muted-foreground">
            <li>
              Verify serial numbers, photo IDs, or lock-screen ownership before returning electronics.
            </li>
            <li>
              Meet during daytime at staffed campus desks such as the Main Library or Security Office.
            </li>
            <li>
              Never share banking credentials or one-time verification codes.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

export default function ProtectedPage() {
  return (
    <Suspense
      fallback={
        <div className="surface-card rounded-3xl p-10 animate-pulse h-64" />
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
