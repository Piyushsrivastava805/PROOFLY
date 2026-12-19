import Link from "next/link";
import type { ReactNode } from "react";

export default function InfoPage({ eyebrow, title, description, children }: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-[calc(100vh-68px)] bg-[#f6f7fc] text-slate-900">
      <section className="relative overflow-hidden bg-indigo-950 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-36 h-80 w-80 rounded-full bg-indigo-600/30 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <p className="inline-flex rounded-full border border-indigo-400/40 bg-indigo-900 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">{eyebrow}</p>
          <h1 className="mt-5 max-w-4xl text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-indigo-100 sm:text-lg">{description}</p>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        {children}
        <div className="mt-10 flex flex-wrap gap-3 border-t border-slate-200 pt-6">
          <Link href="/workspace" prefetch={true} className="rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700">Open workspace →</Link>
          <Link href="/" className="rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-slate-700 hover:bg-indigo-50">Back to home</Link>
        </div>
      </div>
    </main>
  );
}
