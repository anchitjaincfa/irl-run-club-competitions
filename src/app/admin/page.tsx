"use client";

import { useMemo } from "react";
import { useAppStore } from "@/lib/data-store";
import { SectionTitle } from "@/components/section-title";

export default function AdminPage() {
  const { data, markReportHandled } = useAppStore();

  const pendingReports = data.reportQueue.filter((report) => !report.handled);
  const resolvedReports = data.reportQueue.filter((report) => report.handled);

  const cityRetention = useMemo(() => {
    const counts = data.clubs.reduce<Record<string, number>>((acc, club) => {
      acc[club.city] = (acc[club.city] ?? 0) + club.memberIds.length;
      return acc;
    }, {});
    return Object.entries(counts).map(([city, members]) => ({ city, members }));
  }, [data.clubs]);

  return (
    <div className="grid gap-5">
      <SectionTitle title="Admin operations" subtitle="Visibility for trust, moderation, and platform health." />

      <section className="grid gap-3 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-700 p-4">
          <h2 className="text-lg font-semibold text-cyan-200">Open reports</h2>
          <ul className="mt-3 space-y-2">
            {pendingReports.length === 0 ? (
              <li className="text-sm text-slate-400">No pending reports.</li>
            ) : (
              pendingReports.map((report) => {
                const reporter = data.runners.find((runner) => runner.id === report.reporterId);
                const target = data.runners.find((runner) => runner.id === report.targetId);
                return (
                  <li key={report.id} className="rounded-lg border border-slate-700 p-2">
                    <p className="font-medium">{report.targetType} report</p>
                    <p className="text-sm text-slate-300">
                      Reporter: {reporter?.name ?? "Unknown"} · Target: {target?.name ?? report.targetId}
                    </p>
                    <p className="text-sm text-slate-400">{report.reason}</p>
                    <p className="text-xs text-slate-500">{`Urgency: ${report.urgency}`}</p>
                    <button
                      onClick={() => markReportHandled(report.id)}
                      className="mt-2 rounded-md bg-cyan-300 px-3 py-1 text-sm text-slate-900"
                    >
                      Mark handled
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </article>
        <article className="rounded-2xl border border-slate-700 p-4">
          <h2 className="text-lg font-semibold text-cyan-200">Resolved reports</h2>
          <ul className="mt-3 space-y-2">
            {resolvedReports.length === 0 ? <li className="text-sm text-slate-400">No resolved reports.</li> : null}
            {resolvedReports.map((report) => (
              <li key={report.id} className="rounded-lg border border-slate-700 p-2 text-sm">
                {report.reason}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-700 p-4">
        <h2 className="text-lg font-semibold text-cyan-200">City participation map</h2>
        <div className="mt-3 grid gap-2 md:grid-cols-2">
          {cityRetention.map((entry) => (
            <p key={entry.city} className="rounded-lg border border-slate-700 p-2">
              {entry.city}: {entry.members} active memberships
            </p>
          ))}
        </div>
      </section>
    </div>
  );
}
