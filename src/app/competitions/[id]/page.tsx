"use client";

import { FormEvent, useState } from "react";
import { notFound } from "next/navigation";
import { useAppStore } from "@/lib/data-store";
import { computeCompetitionRank, eventStatusLabel, formatDatetime } from "@/lib/utils";
import { SectionTitle } from "@/components/section-title";

export default function CompetitionDetails({ params }: { params: { id: string } }) {
  const { data, submitResult } = useAppStore();
  const { id } = params;
  const event = data.events.find((item) => item.id === id);

  const registrations = data.registrations.filter((registration) => registration.eventId === id && registration.state === "confirmed");
  const ranked = computeCompetitionRank(data.results, id);
  const runnerRows = data.runners.filter((runner) => registrations.some((r) => r.runnerId === runner.id));
  const [timeMinutes, setTimeMinutes] = useState("");
  const [notes, setNotes] = useState("");
  const [runnerId, setRunnerId] = useState(data.runner.id);
  const [mood, setMood] = useState<"fun" | "competitive" | "social">("fun");

  const club = event ? data.clubs.find((item) => item.id === event.clubId) : undefined;

  if (!event) return notFound();

  const bestTime = ranked.length ? Math.min(...ranked.map((entry) => entry.timeMinutes)) : null;

  return (
    <div className="grid gap-5">
      <section className="rounded-2xl border border-slate-700 p-4">
        <div className="flex flex-wrap justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold text-cyan-200">
              {event.image} {event.title}
            </h1>
            <p className="text-sm text-slate-300">
              {event.location} · {formatDatetime(event.startAt)} · {eventStatusLabel(event.status)}
            </p>
            <p className="text-sm text-slate-500">Organized by {club?.name ?? "club team"}</p>
          </div>
          <p className="rounded-md border border-slate-700 px-3 py-2 text-sm">
            Best time: {bestTime ? `${bestTime}m` : "N/A"}
          </p>
        </div>
        <p className="mt-4 text-sm text-slate-300">{event.description}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-700 p-4">
          <SectionTitle title="Participants" subtitle={`${runnerRows.length} confirmed participants`} />
          <ol className="space-y-2">
            {runnerRows.length === 0 ? (
              <li className="text-sm text-slate-400">No participants registered yet.</li>
            ) : (
              runnerRows.map((runner) => {
                const row = ranked.find((entry) => entry.runnerId === runner.id);
                return (
                  <li key={runner.id} className="rounded-lg border border-slate-700 p-2">
                    <p className="font-medium">{runner.name}</p>
                    <p className="text-sm text-slate-400">
                      {row ? `Rank #${row.rank} · ${row.timeMinutes} min` : "Not submitted"}
                    </p>
                  </li>
                );
              })
            )}
          </ol>
        </article>

        <article className="rounded-2xl border border-slate-700 p-4">
          <SectionTitle title="Submit result" subtitle="Upload manually for now; verification hooks are available for next version." />
          <form
            className="grid gap-2"
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              const minutes = Number(timeMinutes);
              if (!runnerId || Number.isNaN(minutes) || minutes <= 0) return;
              submitResult(id, runnerId, minutes, notes.trim(), mood);
              setTimeMinutes("");
              setNotes("");
            }}
          >
            <label className="grid gap-1 text-sm">
              <span>Runner</span>
              <select value={runnerId} onChange={(event) => setRunnerId(event.target.value)} className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2">
                {data.runners.map((runner) => (
                  <option key={runner.id} value={runner.id}>
                    {runner.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span>Time (minutes)</span>
              <input
                value={timeMinutes}
                type="number"
                min={1}
                onChange={(event) => setTimeMinutes(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span>Energy mode</span>
              <select
                value={mood}
                onChange={(event) => setMood(event.target.value as "fun" | "competitive" | "social")}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              >
                <option value="fun">Fun</option>
                <option value="competitive">Competitive</option>
                <option value="social">Social</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span>Notes</span>
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <button className="self-start rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-900">
              Save result
            </button>
          </form>
        </article>
      </section>
    </div>
  );
}
