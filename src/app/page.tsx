import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-[calc(100vh-68px)] flex-col bg-[#f6f7fc] text-slate-900">
      <section className="flex flex-1 items-center overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-950 to-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.15fr_0.85fr] md:py-24">
          <div>
            <p className="mb-5 inline-flex rounded-full border border-indigo-400/40 bg-indigo-900 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-indigo-200">Campus placement decisions</p>
            <h1 className="max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">
              Every decision should have <span className="text-indigo-300">proof.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-indigo-100 sm:text-lg">
              Evaluate student eligibility against supplied policies and records. Review the evidence behind each decision in one workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/workspace" className="rounded-xl bg-white px-6 py-3.5 font-bold text-indigo-950 hover:bg-indigo-100">Start an evaluation →</Link>
              <Link href="/workspace/demo" className="rounded-xl border border-indigo-400/60 px-6 py-3.5 font-bold text-white hover:bg-indigo-900">Explore demo</Link>
            </div>
          </div>
          <div aria-label="Example decision report" className="relative rounded-3xl border border-indigo-400/30 bg-indigo-900/50 p-4 shadow-2xl shadow-indigo-950/50 sm:p-6">
            <div className="rounded-2xl border border-indigo-400/30 bg-slate-950/60 p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-indigo-300">Decision preview</p>
                <span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-bold text-emerald-300">Eligible</span>
              </div>
              <p className="mt-5 text-lg font-bold text-white">Asha qualifies for the drive</p>
              <p className="mt-1 text-sm leading-6 text-indigo-200">The cited records meet the policy requirements.</p>
              <div className="mt-5 space-y-2">
                {[["D1", "Final policy"], ["D3", "CGPA 7.2"], ["D5", "No active backlogs"]].map(([id, label]) =>
                  <div key={id} className="flex items-center gap-3 rounded-xl border border-indigo-400/20 bg-indigo-950/70 p-3">
                    <span className="rounded-lg bg-indigo-700 px-2 py-1 text-xs font-bold text-indigo-100">{id}</span>
                    <span className="text-sm font-semibold text-indigo-100">{label}</span>
                    <span aria-hidden className="ml-auto text-emerald-300">✓</span>
                  </div>)}
              </div>
            </div>
            <p className="mt-4 text-center text-xs font-semibold tracking-wide text-indigo-200">Policy + records → cited decision</p>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-5 py-7 text-sm text-slate-500 sm:px-8">
        <span>PROOFLY © 2026</span><span>Every decision should have proof.</span>
      </footer>
    </main>
  );
}
