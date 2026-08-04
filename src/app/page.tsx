import Link from "next/link";
import { SectionTitle } from "@/components/section-title";
import { MetricCard } from "@/components/metric-card";

export default function Home() {
  const metrics = [
    {
      title: "3rd Spaces Lost",
      value: "41%",
      detail: "estimated weekly drop from baseline in city neighborhoods",
    },
    {
      title: "Targeted Companions",
      value: "1,200+",
      detail: "local runners paired by pace and social profile",
    },
    {
      title: "Loneliness Reduction",
      value: "2.8x",
      detail: "higher retention when participants join with a buddy",
    },
  ];

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-cyan-500/20 bg-gradient-to-br from-slate-900 to-cyan-950 p-8">
        <p className="text-sm uppercase tracking-[0.3em] text-cyan-200">from Ideabrowser: latest brief</p>
        <SectionTitle
          title="IRL Run Club Competitions"
          subtitle="When local third spaces decline, people lose routines and belonging. This platform rebuilds them with runs, social trust, and structure."
        />
        <p className="mb-5 max-w-3xl text-sm text-slate-300">
          This MVP ships a full set of features needed to turn isolated runners into a city network:
          discovery, social matching, event creation, verified check-ins, team play, friendly
          leaderboards, and moderation for trust.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:opacity-85"
            href="/dashboard"
          >
            Open Dashboard
          </Link>
          <Link
            className="rounded-full border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
            href="/clubs"
          >
            Browse Clubs
          </Link>
          <a
            className="rounded-full border border-slate-600 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
            href="#feature-list"
          >
            See Features
          </a>
        </div>
      </section>

      <section id="feature-list" className="grid gap-3 md:grid-cols-3">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} title={metric.title} value={metric.value} detail={metric.detail} />
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-700 p-5">
          <h3 className="text-lg font-semibold text-cyan-200">Social engine</h3>
          <p className="mt-2 text-sm text-slate-300">
            Buddy matching, trust-weighted social score, and post-run social prompts convert one-time
            participants into recurring community.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-700 p-5">
          <h3 className="text-lg font-semibold text-cyan-200">Competition layer</h3>
          <p className="mt-2 text-sm text-slate-300">
            Create events by route type, collect results, rank participants, and generate public
            leaderboards with manual or team scores.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-700 p-5">
          <h3 className="text-lg font-semibold text-cyan-200">Trust and operations</h3>
          <p className="mt-2 text-sm text-slate-300">
            Report queue, participant moderation, and privacy-safe fields for profile visibility and
            location precision.
          </p>
        </article>
        <article className="rounded-2xl border border-slate-700 p-5">
          <h3 className="text-lg font-semibold text-cyan-200">Adaptable data model</h3>
          <p className="mt-2 text-sm text-slate-300">
            Local storage persistence now, plus a clean adapter seam for Supabase/Firestore/API
            migration without rewriting business logic.
          </p>
        </article>
      </section>
    </div>
  );
}
