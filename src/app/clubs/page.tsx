"use client";

import { FormEvent, useState } from "react";
import { useAppStore } from "@/lib/data-store";
import { SectionTitle } from "@/components/section-title";
import Link from "next/link";

const vibeOptions = ["casual", "performance", "social-first", "team-based", "beginner-friendly"];

export default function ClubsPage() {
  const [cityFilter, setCityFilter] = useState("");
  const [query, setQuery] = useState("");
  const [newClubName, setNewClubName] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newNeighborhood, setNewNeighborhood] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newVibes, setNewVibes] = useState(vibeOptions[0]);
  const [newTag, setNewTag] = useState("");

  const { data, joinClub, createClub } = useAppStore();
  const runnerId = data.runner.id;

  const filtered = data.clubs.filter((club) => {
    const cityMatch = cityFilter ? club.city.toLowerCase() === cityFilter.toLowerCase() : true;
    const q = query.trim().toLowerCase();
    const textMatch = q
      ? `${club.name} ${club.neighborhood} ${club.description}`.toLowerCase().includes(q)
      : true;
    return cityMatch && textMatch;
  });

  const cities = Array.from(new Set(data.clubs.map((club) => club.city)));

  const create = (event: FormEvent) => {
    event.preventDefault();
    const name = newClubName.trim();
    if (!name || !newCity.trim() || !newNeighborhood.trim()) return;
    const baseTags = newTag
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);
    createClub({
      name,
      city: newCity,
      neighborhood: newNeighborhood,
      founderId: runnerId,
      description: newDesc || "Community run club focused on real-world meetups.",
      vibe: [newVibes],
      weeklyMeetings: "custom",
      checkInMode: "in-app",
      capacity: 40,
      tags: baseTags.length ? baseTags : ["community-first"],
      meetupHighlights: ["Organizer onboarding session pending"],
    });
    setNewClubName("");
    setNewCity("");
    setNewNeighborhood("");
    setNewDesc("");
    setNewTag("");
    setNewVibes(vibeOptions[0]);
  };

  return (
    <div className="grid gap-5">
      <SectionTitle title="Clubs" subtitle="Create social gravity in your city. Join, run, and stay connected." />

      <section className="grid gap-3 rounded-2xl border border-slate-700 bg-slate-900 p-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span>Search</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            placeholder="Search by name / route style"
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>City filter</span>
          <select value={cityFilter} onChange={(event) => setCityFilter(event.target.value)} className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2">
            <option value="">All cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {filtered.length === 0 ? (
          <p className="text-sm text-slate-400">No clubs match your filters.</p>
        ) : (
          filtered.map((club) => {
            const isMember = club.memberIds.includes(runnerId);
            return (
              <article key={club.id} className="rounded-2xl border border-slate-700 p-4">
                <h3 className="text-lg font-semibold text-cyan-200">{club.name}</h3>
                <p className="mt-1 text-sm text-slate-300">
                  {club.city} · {club.neighborhood}
                </p>
                <p className="mt-3 text-sm text-slate-200">{club.description}</p>
                <p className="mt-3 text-xs text-slate-400">Weekly: {club.weeklyMeetings}</p>
                <p className="text-xs text-slate-400">Members: {club.memberIds.length} / {club.capacity}</p>
                <div className="mt-3 flex gap-2 flex-wrap">
                  {club.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-slate-500 px-2 py-1 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => joinClub(runnerId, club.id)}
                    disabled={isMember || club.memberIds.length >= club.capacity}
                    className="rounded-md bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {isMember ? "Already member" : "Join club"}
                  </button>
                  <Link
                    href={`/clubs/${club.id}`}
                    className="rounded-md border border-slate-600 px-4 py-2 text-sm"
                  >
                    Open
                  </Link>
                </div>
              </article>
            );
          })
        )}
      </section>

      <section className="rounded-2xl border border-slate-700 p-4">
        <SectionTitle title="Create a new club" subtitle="If no one has your event format, start it." />
        <form className="grid gap-3 md:grid-cols-2" onSubmit={create}>
          <label className="grid gap-1 text-sm">
            <span>Club name</span>
            <input
              value={newClubName}
              onChange={(event) => setNewClubName(event.target.value)}
              required
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>City</span>
            <input
              value={newCity}
              onChange={(event) => setNewCity(event.target.value)}
              required
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>Neighborhood</span>
            <input
              value={newNeighborhood}
              onChange={(event) => setNewNeighborhood(event.target.value)}
              required
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>Primary vibe</span>
            <select
              value={newVibes}
              onChange={(event) => setNewVibes(event.target.value)}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            >
              {vibeOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm md:col-span-2">
            <span>Description</span>
            <textarea
              value={newDesc}
              onChange={(event) => setNewDesc(event.target.value)}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm md:col-span-2">
            <span>Tags</span>
            <input
              value={newTag}
              onChange={(event) => setNewTag(event.target.value)}
              placeholder="comma separated tags e.g. social, beginner, night-run"
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            />
          </label>
          <button className="self-start rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-900">
            Create club
          </button>
        </form>
      </section>
    </div>
  );
}
