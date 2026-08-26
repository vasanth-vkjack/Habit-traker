"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useLogout } from "@/lib/queries/useAuth";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/dashboard", label: "Today" },
  { href: "/habits", label: "Habits" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Settings" },
];

export function Header() {
  const pathname = usePathname();
  const logout = useLogout();
  const [open, setOpen] = useState(false);

  // Lock body scroll while the drawer is open, and close it on Escape
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) =>
      e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="border-b border-border bg-surface relative z-40">
      <div className="flex items-center justify-between px-4 py-3 gap-4">
        <Link href="/dashboard" onClick={() => setOpen(false)}>
          <Logo />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex gap-4 text-xs font-bold uppercase tracking-widest">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "pb-1 border-b-2 border-transparent",
                pathname.startsWith(item.href) && "border-navy text-navy",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Button
          size="sm"
          onClick={() => logout.mutate()}
          className="hidden md:inline-flex"
        >
          Log out
        </Button>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          className="md:hidden text-navy"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Dimmed backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={cn(
          "md:hidden fixed inset-0 bg-black/40 transition-opacity z-40",
          open
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        )}
      />

      {/* Slide-in side drawer */}
      <nav
        aria-label="Mobile navigation"
        className={cn(
          "md:hidden fixed top-0 right-0 h-full w-72 max-w-[80vw] bg-surface z-50 shadow-xl",
          "flex flex-col gap-1 p-4 transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex items-center justify-between mb-4">
          <Logo size={24} />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="text-navy"
          >
            <X size={22} />
          </button>
        </div>

        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "text-xs font-bold uppercase tracking-widest px-3 py-3 rounded-md",
              pathname.startsWith(item.href)
                ? "bg-navy-light text-navy"
                : "text-charcoal",
            )}
          >
            {item.label}
          </Link>
        ))}

        <Button
          size="sm"
          onClick={() => {
            setOpen(false);
            logout.mutate();
          }}
          className="mt-4 w-full"
        >
          Log out
        </Button>
      </nav>
    </header>
  );
}
