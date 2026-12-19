import Link from "next/link";

const steps = [
  { number: "01", title: "Add a question", text: "Describe the placement eligibility decision you need to make." },
  { number: "02", title: "Provide records", text: "Add the policy, student records and any official corrections." },
  { number: "03", title: "Review the proof", text: "See the decision and the records selected to support it." },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f6f7fc] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="PROOFLY home">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-black text-white">P</span>
            <span className="text-xl font-black tracking-tight">PROOFLY</span>
          </Link>
          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold sm:gap-7">
            <a href="#how-it-works" className="text-slate-600 hover:text-indigo-700">How it works</a>
            <a href="#api" className="text-slate-600 hover:text-indigo-700">API guide</a>
            <a href="#about" className="text-slate-600 hover:text-indigo-700">About us</a>
            <Link href="/workspace" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-white hover:bg-indigo-700">Open workspace</Link>
          </div>
        </nav>
      </header>

      <section className="overflow-hidden bg-indigo-950 text-white">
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
              <Link href="/workspace?demo=1" className="rounded-xl border border-indigo-400/60 px-6 py-3.5 font-bold text-white hover:bg-indigo-900">Explore demo</Link>
            </div>
          </div>
          <div aria-hidden="true" className="rounded-3xl border border-indigo-400/30 bg-indigo-900/60 p-5 shadow-2xl sm:p-7">
            <div className="mb-5 flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-indigo-200">
              <span>Evidence workflow</span><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <div className="space-y-3">
              <div className="rounded-2xl border border-indigo-400/40 bg-indigo-950/60 p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-300">01 · Records</p>
                <div className="mt-3 h-2 w-4/5 rounded-full bg-indigo-400/60" />
                <div className="mt-2 h-2 w-3/5 rounded-full bg-indigo-400/30" />
              </div>
              <div className="pl-5 text-indigo-300">↓</div>
              <div className="rounded-2xl border border-indigo-400/40 bg-indigo-800 p-4">
                <p className="font-bold">Policy evaluation</p>
                <p className="mt-1 text-sm text-indigo-200">Compare requirements and records</p>
              </div>
              <div className="pl-5 text-indigo-300">↓</div>
              <div className="rounded-2xl border border-emerald-400/40 bg-emerald-950/70 p-4">
                <p className="font-bold text-emerald-200">Decision report</p>
                <p className="mt-1 text-sm text-emerald-100">Outcome and cited evidence</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">The process</p>
        <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">How it works</h2>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.number} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="inline-flex rounded-xl bg-indigo-50 px-3 py-2 text-sm font-bold text-indigo-700">{step.number}</span>
              <h3 className="mt-5 text-xl font-bold">{step.title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="about" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">About us</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight">Built for transparent decisions</h2>
          <p className="mt-4 max-w-3xl leading-7 text-slate-600">
            PROOFLY is a campus eligibility project built for the Klymb Vibe Code Hackathon. It helps reviewers compare placement policies with supplied records and inspect the evidence used for a decision.
          </p>
          <Link href="/workspace" className="mt-5 inline-block font-bold text-indigo-700 hover:underline">Go to the workspace →</Link>
        </div>
      </section>
      <section id="api" className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-7 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">Developer guide</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Evaluate through the API</h2>
            <p className="mt-4 max-w-xl leading-7 text-slate-600">
              Send a case ID, question and records to the public endpoint. The response contains the decision and up to five IDs from your records.
            </p>
            <div className="mt-5 inline-flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 font-mono text-sm font-bold text-indigo-800">
              <span className="rounded bg-indigo-600 px-2 py-1 text-xs text-white">POST</span> /api/context-war
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl bg-slate-950 text-slate-100 shadow-lg">
            <div className="border-b border-slate-700 px-5 py-3 text-xs font-bold uppercase tracking-widest text-indigo-300">Example response</div>
            <pre className="overflow-x-auto p-5 text-sm leading-7"><code>{'{\n  "case_id": "CW-001",\n  "decision": "eligible",\n  "evidence": ["D1", "D3", "D5"]\n}'}</code></pre>
          </div>
        </div>
      </section>
      <footer className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-5 py-7 text-sm text-slate-500 sm:px-8">
        <span>PROOFLY © 2026</span><span>Every decision should have proof.</span>
      </footer>
    </main>
  );
}
