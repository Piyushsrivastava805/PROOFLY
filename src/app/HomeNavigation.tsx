"use client";

import { useEffect, useRef, useState } from "react";
import Link, { useLinkStatus } from "next/link";
import { usePathname, useRouter } from "next/navigation";

const pages = [
  { href: "/", label: "Home", detail: "Project overview" },
  { href: "/how-it-works", label: "How it works", detail: "Explore the workflow" },
  { href: "/api-guide", label: "API guide", detail: "Request and response examples" },
  { href: "/about", label: "About us", detail: "Meet the team" },
];

function LinkHint() {
  const { pending } = useLinkStatus();
  return <span aria-hidden className={"nav-hint" + (pending ? " nav-hint-pending" : "")} />;
}

export default function HomeNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const warmPages = () => {
      for (const page of pages) if (page.href !== "/") router.prefetch(page.href);
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(warmPages, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(warmPages, 300);
    return () => window.clearTimeout(id);
  }, [router]);

  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <nav aria-label="Main navigation" className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
        <Link href="/" prefetch={true} className="flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-indigo-600" aria-label="PROOFLY home">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-black text-white shadow-sm">P</span>
          <span className="text-xl font-black tracking-tight text-slate-900">PROOFLY</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/workspace" prefetch={true} aria-current={pathname.startsWith("/workspace") ? "page" : undefined}
            className="relative rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700 sm:px-5">
            Workspace <LinkHint />
          </Link>
          <div ref={container} className="relative">
            <button ref={trigger} type="button" aria-label="Navigation menu" aria-expanded={open} aria-controls="site-menu"
              onClick={() => setOpen(!open)} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:text-indigo-700">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="hidden text-sm sm:inline">Menu</span>
            </button>
            {open && <div id="site-menu" className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
              {pages.map((page) => <Link key={page.href} href={page.href} prefetch={true} onClick={() => setOpen(false)}
                aria-current={pathname === page.href ? "page" : undefined}
                className={"relative block rounded-xl px-4 py-2.5 transition-colors " + (pathname === page.href ? "bg-indigo-50 text-indigo-800" : "text-slate-700 hover:bg-slate-50 hover:text-indigo-700")}>
                <span className="block text-sm font-bold">{page.label}</span>
                <span className="mt-0.5 block text-xs text-slate-500">{page.detail}</span>
                <LinkHint />
              </Link>)}
            </div>}
          </div>
        </div>
      </nav>
    </header>
  );
}
