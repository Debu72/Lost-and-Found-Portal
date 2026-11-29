import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

export async function AuthButton() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;
  const email = (user?.email as string | undefined) || "";
  const initial = email ? email.charAt(0).toUpperCase() : "U";

  return user ? (
    <div className="flex items-center gap-2.5">
      <Link
        href="/protected"
        className="touch-press surface-card hover:bg-secondary h-11 pl-1.5 pr-3.5 rounded-xl inline-flex items-center gap-2.5"
      >
        <span className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold text-sm flex items-center justify-center">
          {initial}
        </span>
        <span className="hidden sm:inline text-sm font-semibold max-w-[140px] truncate">
          {email}
        </span>
      </Link>
      <LogoutButton />
    </div>
  ) : (
    <div className="flex items-center gap-2">
      <Link
        href="/auth/login"
        className="touch-press surface-card hover:bg-secondary min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center"
      >
        Sign in
      </Link>
      <Link
        href="/auth/sign-up"
        className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center"
      >
        Sign up
      </Link>
    </div>
  );
}
