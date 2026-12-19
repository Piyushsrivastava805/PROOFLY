import type { Metadata } from "next";
import InfoPage from "../InfoPage";

export const metadata: Metadata = { title: "About us | PROOFLY" };

export default function AboutPage() {
  return <InfoPage eyebrow="About us" title="Built for transparent decisions" description="PROOFLY is a campus eligibility project built for the Klymb Vibe Code Hackathon.">
    <div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]">
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Our purpose</p>
        <h2 className="mt-3 text-2xl font-black">Every decision should have proof.</h2>
        <p className="mt-4 leading-7 text-slate-600">Placement reviewers often work with several versions of policies and student records. PROOFLY brings the decision and its supporting evidence together so reviewers can inspect the reasoning and spot unresolved records.</p>
      </article>
      <article className="rounded-2xl border border-indigo-200 bg-indigo-50 p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-700">The team</p>
        <h2 className="mt-3 text-xl font-black text-indigo-950">Piyush Srivastava</h2>
        <h2 className="mt-1 text-xl font-black text-indigo-950">Vaibhavi Shukla</h2>
        <p className="mt-4 text-sm font-bold text-indigo-700">BY PIYUSH SRIVASTAVA AND VAIBHAVI SHUKLA</p>
      </article>
    </div>
  </InfoPage>;
}
