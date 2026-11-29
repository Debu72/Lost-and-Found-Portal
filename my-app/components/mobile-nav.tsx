"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

export function MobileNav() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="md:hidden relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        className="touch-press surface-card hover:bg-secondary w-10 h-10 rounded-xl inline-flex items-center justify-center"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 top-16 sm:top-20 z-30 bg-slate-950/30 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          />
          <nav
            aria-label="Mobile navigation"
            className="modal-pop fixed left-4 right-4 top-[4.5rem] sm:top-[5.5rem] z-40 surface-card rounded-2xl p-3 shadow-2xl flex flex-col gap-1"
          >
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="touch-press px-4 py-3 rounded-xl text-base font-bold text-foreground hover:bg-secondary"
            >
              Live Feed
            </Link>
            <Link
              href="/#feed-section"
              onClick={() => setOpen(false)}
              className="touch-press px-4 py-3 rounded-xl text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary"
            >
              Browse Reports
            </Link>
            <Link
              href="/protected"
              onClick={() => setOpen(false)}
              className="touch-press px-4 py-3 rounded-xl text-base font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary"
            >
              My Account
            </Link>
          </nav>
        </>
      )}
    </div>
  );
}
