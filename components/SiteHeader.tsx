"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useViewer } from "./ViewerProvider";

export function SiteHeader() {
  const { viewer, signOut } = useViewer();
  const pathname = usePathname();
  const router = useRouter();

  const links = [
    { href: "/", label: "Home" },
    { href: "/leaderboard", label: "Leaderboard" },
    ...(viewer?.role === "team" ? [{ href: "/mission", label: "Mission" }] : []),
    ...(viewer?.role === "admin" ? [{ href: "/admin", label: "Organiser" }] : []),
  ];

  async function leave() {
    try {
      await signOut();
      router.push("/login");
    } catch {
      window.location.reload();
    }
  }

  return (
    <header className="border-b border-line bg-bg/85 backdrop-blur">
      <div className="shell flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/images/astra-logo.webp" alt="" width={48} height={48} priority />
          <span>
            <span className="block font-display text-lg font-bold uppercase leading-tight">
              Astra
            </span>
            <span className="eyebrow block">Zero Hour / Round 01</span>
          </span>
        </Link>

        <nav aria-label="Main" className="order-last flex w-full gap-5 sm:order-none sm:ml-auto sm:w-auto">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? "page" : undefined}
              className="border-b-2 border-transparent py-1 font-display text-base font-bold uppercase tracking-wider hover:text-accent-hi aria-[current=page]:border-accent aria-[current=page]:text-accent-hi"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto sm:ml-0">
          {viewer ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={leave}>
              Sign out
            </button>
          ) : (
            <Link href="/login" className="btn btn-ghost btn-sm">
              Team sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
