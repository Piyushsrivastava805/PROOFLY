"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function HomeNavigation() {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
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
  const linkStyle = "block rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600";
  return (
    <div ref={container} className="relative">
      <button ref={trigger} type="button" aria-label="Navigation menu" aria-expanded={open} aria-controls="home-menu"
        onClick={() => setOpen(!open)} className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100">
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open && <div id="home-menu" className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
        <a href="#how-it-works" className={linkStyle} onClick={() => setOpen(false)}>How it works</a>
        <a href="#api" className={linkStyle} onClick={() => setOpen(false)}>API guide</a>
        <a href="#about" className={linkStyle} onClick={() => setOpen(false)}>About us</a>
        <Link href="/workspace" className={linkStyle} onClick={() => setOpen(false)}>Open workspace</Link>
      </div>}
    </div>
  );
}
