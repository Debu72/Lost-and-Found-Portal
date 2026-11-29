"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      router.push("/protected");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuth = async (provider: "google" | "github") => {
    const supabase = createClient();
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/protected`,
      },
    });
    if (error) setError(error.message);
  };

  const handleSampleLogin = async () => {
    const sampleEmail = "johndoe@example.com";
    const samplePassword = "12345678";
    setEmail(sampleEmail);
    setPassword(samplePassword);
    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: sampleEmail,
        password: samplePassword,
      });

      if (signInError) {
        if (signInError.message.toLowerCase().includes("invalid login credentials")) {
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: sampleEmail,
            password: samplePassword,
          });
          if (signUpError) throw signUpError;
          if (!signUpData.session) {
            throw new Error(
              "Sample account created. Disable 'Confirm email' in Supabase Auth to sign in immediately.",
            );
          }
        } else {
          throw signInError;
        }
      }

      router.push("/protected");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Sample login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("surface-card rounded-3xl p-6 sm:p-9", className)} {...props}>
      <div className="mb-7">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Sign In
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-muted-foreground">
          Choose a provider or enter your credentials
        </p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={() => handleOAuth("google")}
          className="touch-press surface-card hover:bg-secondary w-full min-h-[50px] px-4 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-3"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
          </svg>
          Continue with Google
        </button>

        <button
          type="button"
          onClick={() => handleOAuth("github")}
          className="touch-press surface-card hover:bg-secondary w-full min-h-[50px] px-4 rounded-2xl text-sm sm:text-base font-bold inline-flex items-center justify-center gap-3"
        >
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            />
          </svg>
          Continue with GitHub
        </button>
      </div>

      <div className="relative my-6 flex items-center">
        <div className="flex-grow border-t border-border" />
        <span className="mx-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          or
        </span>
        <div className="flex-grow border-t border-border" />
      </div>

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-bold text-foreground mb-1.5">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@univ.edu"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="enterprise-field w-full h-[52px] px-4 rounded-2xl text-base font-medium"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className="block text-sm font-bold text-foreground">
              Password
            </label>
            <Link
              href="/auth/forgot-password"
              className="text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="enterprise-field w-full h-[52px] px-4 rounded-2xl text-base font-medium"
          />
        </div>

        {error && (
          <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="touch-press bg-primary text-primary-foreground hover:bg-primary/90 w-full min-h-[52px] mt-2 rounded-2xl text-base font-bold shadow-md disabled:opacity-60"
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm font-medium text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/auth/sign-up"
          className="font-bold text-foreground hover:underline underline-offset-4 ml-1"
        >
          Create account
        </Link>
      </p>

      <div className="mt-5 pt-5 border-t border-border">
        <button
          type="button"
          onClick={handleSampleLogin}
          disabled={isLoading}
          className="touch-press surface-card hover:bg-secondary w-full min-h-[48px] px-4 rounded-2xl text-sm font-bold flex flex-col items-center justify-center py-2.5 disabled:opacity-60"
        >
          <span className="text-foreground">Sign in with Sample Account</span>
          <span className="font-mono text-xs text-muted-foreground mt-0.5">
            johndoe@example.com &bull; 12345678
          </span>
        </button>
      </div>
    </div>
  );
}
