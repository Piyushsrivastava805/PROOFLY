import type { Metadata } from "next";
import InfoPage from "../InfoPage";

export const metadata: Metadata = { title: "How it works | PROOFLY" };

const steps = [
  { title: "Add your records", text: "Enter a question and add policy and student records using cards, JSON or a text-based PDF.", tag: "Input" },
  { title: "Evaluate the policy", text: "PROOFLY compares supported requirements with the supplied records and considers drafts and official corrections.", tag: "Evaluation" },
  { title: "Review the proof", text: "Inspect cited quotes and interpreted rules. Missing or conflicting evidence is flagged for a reviewer.", tag: "Review" },
  { title: "Share a report", text: "Download a PDF or CSV report, or compare up to 25 questions against the same records.", tag: "Export" },
];

export default function HowItWorksPage() {
  return <InfoPage eyebrow="The workflow" title="From records to a reviewable decision" description="Follow each step from the original policy to the evidence in the final report.">
    <div className="grid gap-4 md:grid-cols-2">
      {steps.map((step, index) => <article key={step.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 font-black text-indigo-700">0{index + 1}</span>
          <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{step.tag}</span>
        </div>
        <h2 className="mt-5 text-xl font-extrabold">{step.title}</h2>
        <p className="mt-2 leading-7 text-slate-600">{step.text}</p>
      </article>)}
    </div>
  </InfoPage>;
}
