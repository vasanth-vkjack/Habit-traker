"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLogout } from "@/lib/queries/useAuth";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/Logo";
import { Header } from "@/components/Header";

const NAV = [
  { href: "/dashboard", label: "Today" },
  { href: "/habits", label: "Habits" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Settings" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const logout = useLogout();

  return (
    <div className="min-h-screen bg-cream">
      {/* <header className="flex items-center justify-between px-4 py-3 border-b border-border bg-surface gap-4">
        <Link href="/dashboard">
          <Logo />
        </Link>

        <nav className="flex gap-4 text-xs font-bold uppercase tracking-widest">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "pb-1 border-b-2 border-transparent",
                pathname.startsWith(item.href) && "border-navy text-navy"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          onClick={() => logout.mutate()}
          className="text-xs font-medium underline text-navy whitespace-nowrap"
        >
          Log out
        </button>
      </header> */}
      <Header />
      <main>{children}</main>
    </div>
  );
}
