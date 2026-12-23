import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Calculator, CheckCircle2, ClipboardList, Layers, Sparkles } from "lucide-react";
import { tallyCourses } from "@/data/tallyCourses";

export const metadata: Metadata = {
  title: "Tally Classes",
  description: "Explore TallyPrime accounting, invoicing, GST, inventory, payroll and custom ERP learning modules with practical exercises.",
};

export default function TallyClassesPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#020617] text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[650px] overflow-hidden">
        <div className="absolute left-1/3 top-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[130px]" />
        <div className="absolute right-0 top-32 h-80 w-80 rounded-full bg-blue-600/15 blur-[130px]" />
        <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: "linear-gradient(rgba(34,211,238,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.4) 1px, transparent 1px)", backgroundSize: "60px 60px", maskImage: "linear-gradient(to bottom, black, transparent)" }} />
      </div>
      <nav className="relative border-b border-white/10 bg-slate-950/40 backdrop-blur-xl" aria-label="Tally navigation">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-cyan-300"><ArrowLeft size={16} /> Back Home</Link>
          <span className="font-mono text-[10px] tracking-[0.2em] text-cyan-300">AARUSHI INFOTECH</span>
        </div>
      </nav>
      <section className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/5 px-4 py-2 text-xs font-bold tracking-[0.2em] text-cyan-300"><Sparkles size={15} /> PRACTICAL LEARNING</div>
          <h1 className="mt-6 text-5xl font-black leading-[0.95] tracking-tight sm:text-7xl">TALLY <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">CLASSES</span></h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">Explore TallyPrime from your first company setup through accounting, GST, invoices, inventory and custom ERP workflows. Open each module to see its topics and a practical exercise.</p>
          <a href="#courses" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-black text-slate-950 transition hover:bg-cyan-300">Explore classes <ArrowRight size={18} /></a>
        </div>
        <div className="rounded-[2rem] border border-cyan-400/20 bg-white/[0.035] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <Calculator className="text-cyan-300" size={42} strokeWidth={1.5} />
          <p className="mt-5 text-4xl font-black">{tallyCourses.length}</p>
          <p className="mt-1 text-sm text-slate-300">Learning modules</p>
          <div className="mt-5 flex flex-wrap gap-2">{["Beginner", "Intermediate", "Advanced"].map((level) => <span key={level} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">{level}</span>)}</div>
        </div>
      </section>
      <section id="courses" className="relative mx-auto max-w-7xl scroll-mt-6 px-5 pb-20 sm:px-8">
        <div className="mb-8 border-t border-white/10 pt-10">
          <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-cyan-300"><Layers size={17} /> COURSE CATALOGUE</div>
          <h2 className="mt-3 text-3xl font-black sm:text-5xl">Explore the learning path</h2>
          <p className="mt-3 text-slate-400">Choose a module to expand its syllabus and practice task.</p>
        </div>
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tallyCourses.map((course, index) => (
            <details key={course.title} className="group rounded-2xl border border-cyan-400/15 bg-white/[0.035] p-5 transition open:border-cyan-400/40 sm:p-6">
              <summary className="cursor-pointer list-none rounded-lg focus-visible:outline-2 focus-visible:outline-cyan-300 [&::-webkit-details-marker]:hidden">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs tracking-[0.15em] text-cyan-300">MODULE {String(index + 1).padStart(2, "0")}</span>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-300">{course.level}</span>
                </div>
                <h3 className="mt-4 text-xl font-black tracking-tight">{course.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{course.description}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-cyan-300"><BookOpen size={16} /> <span className="group-open:hidden">View syllabus</span><span className="hidden group-open:inline">Close syllabus</span></span>
              </summary>
              <div className="mt-5 border-t border-white/10 pt-5">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{course.category}</p>
                <ul className="mt-3 space-y-3">{course.lessons.map((lesson) => <li key={lesson} className="flex gap-2 text-sm leading-6 text-slate-200"><CheckCircle2 size={16} className="mt-1 shrink-0 text-cyan-300" />{lesson}</li>)}</ul>
                <div className="mt-5 rounded-xl border border-blue-400/15 bg-blue-400/5 p-4">
                  <p className="flex items-center gap-2 text-xs font-bold text-blue-300"><ClipboardList size={16} /> PRACTICE TASK</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{course.practice}</p>
                </div>
              </div>
            </details>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-6 text-slate-400">Tax topics are for learning. Rates, rules and software features can change. Check current official guidance for real filings.</p>
      </section>
      <section className="relative mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="rounded-3xl border border-cyan-400/20 bg-cyan-400/5 p-8 sm:p-12">
          <h2 className="text-3xl font-black">Ready to learn Tally?</h2>
          <p className="mt-3 max-w-xl text-slate-300">Request a Tally class or describe your specific invoice and ERP learning requirements in the booking form.</p>
          <Link href="/booking" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-6 py-3 font-black text-slate-950 hover:bg-cyan-300">Book a class <ArrowRight size={18} /></Link>
        </div>
      </section>
    </main>
  );
}
