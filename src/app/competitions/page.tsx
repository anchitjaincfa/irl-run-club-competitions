"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/data-store";
import { computeCompetitionRank, eventStatusLabel, formatDatetime, formatDistanceKm } from "@/lib/utils";
import { SectionTitle } from "@/components/section-title";

const eventTypes = ["time_trial", "distance", "relay", "social"] as const;
type EventType = (typeof eventTypes)[number];

export default function CompetitionsPage() {
  const [typeFilter, setTypeFilter] = useState("");
  const [query, setQuery] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [distanceKm, setDistanceKm] = useState(5);
  const [maxParticipants, setMaxParticipants] = useState(20);
  const [location, setLocation] = useState("");
  const [type, setType] = useState<EventType>("distance");
  const [description, setDescription] = useState("");
  const [clubId, setClubId] = useState("");
  const [entryFeeUsd, setEntryFeeUsd] = useState(0);
  const [image, setImage] = useState("🏅");

  const { data, registerForEvent, createEvent, withdrawRegistration } = useAppStore();

  const events = data.events
    .filter((event) => (typeFilter ? event.type === typeFilter : true))
    .filter((event) => {
      const q = query.trim().toLowerCase();
      return q ? `${event.title} ${event.description} ${event.location}`.toLowerCase().includes(q) : true;
    })
    .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());

  const currentId = data.runner.id;

  const registrationMap = new Map(
    data.registrations.filter((registration) => registration.runnerId === currentId).map((registration) => [registration.eventId, registration.id]),
  );

  const onSubmitCreate = (event: FormEvent) => {
    event.preventDefault();
    if (!clubId || !title.trim() || !location.trim() || !description.trim()) return;
    const club = data.clubs.find((item) => item.id === clubId);
    if (!club) return;
    const base = new Date();
    base.setDate(base.getDate() + 3);
    createEvent({
      clubId,
      organizerId: currentId,
      title: title.trim(),
      startAt: base.toISOString(),
      location,
      type,
      distanceKm,
      maxParticipants,
      entryFeeUsd,
      description: description.trim(),
      status: "open",
      tags: ["new", "community"],
      rules: "Bring hydration and check in before start.",
      image,
    });
    setTitle("");
    setDistanceKm(5);
    setMaxParticipants(20);
    setLocation("");
    setDescription("");
    setType("distance");
    setClubId("");
    setEntryFeeUsd(0);
    setIsCreateOpen(false);
  };

  return (
    <div className="grid gap-5">
      <SectionTitle title="Competitions" subtitle="Publish social runs, friendly races, and relay formats." />

      <section className="grid gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span>Search</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            placeholder="Search title / location / notes"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>Type</span>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
          >
            <option value="">All types</option>
            {eventTypes.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="grid gap-3">
        {events.map((event) => {
          const ranking = computeCompetitionRank(data.results, event.id);
          const topThree = ranking.slice(0, 3);
          const count = data.registrations.filter(
            (registration) => registration.eventId === event.id && registration.state !== "withdrawn",
          ).length;
          const club = data.clubs.find((club) => club.id === event.clubId);
          const registrationId = registrationMap.get(event.id);
          const isRegistered = !!registrationId;
          const isFull = count >= event.maxParticipants;
          return (
            <article key={event.id} className="rounded-2xl border border-slate-700 p-4">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="text-xl text-cyan-200">
                    {event.image} {event.title}
                  </p>
                  <p className="text-sm text-slate-300">
                    {event.location} • {formatDatetime(event.startAt)} • {formatDistanceKm(event.distanceKm)} • {eventStatusLabel(event.status)}
                  </p>
                  <p className="text-xs text-slate-500">Hosted by {club?.name ?? "Unknown club"}</p>
                </div>
                <div className="flex gap-2">
                  {isRegistered ? (
                    <button
                      onClick={() => withdrawRegistration(registrationId)}
                      className="rounded-md border border-slate-600 px-3 py-2 text-sm"
                    >
                      Withdraw
                    </button>
                  ) : (
                    <button
                      onClick={() => registerForEvent(event.id, currentId)}
                      disabled={isFull}
                      className="rounded-md bg-cyan-300 px-3 py-2 text-sm font-semibold text-slate-900 disabled:opacity-45"
                    >
                      {isFull ? "Full" : "Register"}
                    </button>
                  )}
                  <Link href={`/competitions/${event.id}`} className="rounded-md border border-slate-600 px-3 py-2 text-sm">
                    Open
                  </Link>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-300">{event.description}</p>
              <p className="mt-3 text-sm text-slate-400">Registration {count}/{event.maxParticipants}</p>
              <p className="mt-2 text-xs text-slate-500">
                Top board:{" "}
                {topThree.length > 0
                  ? topThree.map((entry, index) => {
                      const runner = data.runners.find((r) => r.id === entry.runnerId);
                      return (
                        <span key={entry.id}>
                          {index > 0 ? " · " : ""}
                          #{entry.rank} {runner?.name ?? "Runner"} ({entry.timeMinutes}m)
                        </span>
                      );
                    })
                  : "No scores yet"}
              </p>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-slate-700 p-4">
        <div className="flex items-center justify-between">
          <SectionTitle title="Creator workspace" subtitle="Launch your own competition" />
          <button
            onClick={() => setIsCreateOpen((value) => !value)}
            className="rounded-md bg-cyan-300 px-3 py-2 text-sm font-semibold text-slate-900"
          >
            {isCreateOpen ? "Hide form" : "Create event"}
          </button>
        </div>
        {isCreateOpen ? (
          <form className="grid gap-3 md:grid-cols-2" onSubmit={onSubmitCreate}>
            <label className="grid gap-1 text-sm">
              <span>Event title</span>
              <input
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span>Club</span>
              <select
                value={clubId}
                onChange={(event) => setClubId(event.target.value)}
                required
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              >
                <option value="">Select club</option>
                {data.clubs
                  .filter((club) => club.memberIds.includes(currentId))
                  .map((club) => (
                    <option key={club.id} value={club.id}>
                      {club.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span>Location</span>
              <input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
                required
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span>Type</span>
              <select
                value={type}
                onChange={(event) => setType(event.target.value as EventType)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              >
                {eventTypes.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span>Distance (km)</span>
              <input
                type="number"
                min={1}
                max={100}
                value={distanceKm}
                onChange={(event) => setDistanceKm(Number(event.target.value))}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span>Capacity</span>
              <input
                type="number"
                min={4}
                max={400}
                value={maxParticipants}
                onChange={(event) => setMaxParticipants(Number(event.target.value))}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span>Entry fee (USD)</span>
              <input
                type="number"
                min={0}
                value={entryFeeUsd}
                onChange={(event) => setEntryFeeUsd(Number(event.target.value))}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span>Icon</span>
              <input
                maxLength={2}
                value={image}
                onChange={(event) => setImage(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm md:col-span-2">
              <span>Description</span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className="h-20 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
                required
              />
            </label>
            <button className="self-start rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-900">
              Publish
            </button>
          </form>
        ) : null}
      </section>
    </div>
  );
}
