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
    <div className="flex items-center gap-1.5 sm:gap-2.5">
      <Link
        href="/protected"
        className="touch-press surface-card hover:bg-secondary h-10 sm:h-11 px-1.5 sm:pl-1.5 sm:pr-3.5 rounded-xl inline-flex items-center gap-2.5"
        aria-label="Account profile"
      >
        <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold text-xs sm:text-sm flex items-center justify-center">
          {initial}
        </span>
        <span className="hidden sm:inline text-sm font-semibold max-w-[140px] truncate">
          {email}
        </span>
      </Link>
      <LogoutButton className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-4" />
    </div>
  ) : (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Link
        href="/auth/login"
        className="touch-press surface-card hover:bg-secondary min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center whitespace-nowrap"
      >
        Sign in
      </Link>
      <Link
        href="/auth/sign-up"
        className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center whitespace-nowrap"
      >
        Sign up
      </Link>
    </div>
  );
}
