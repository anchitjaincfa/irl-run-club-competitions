"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/data-store";
import { SectionTitle } from "@/components/section-title";

const socialStyles = ["solo", "small-group", "big-group"] as const;

export default function RunnersPage() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [style, setStyle] = useState("");
  const [sortByPace, setSortByPace] = useState(false);

  const {
    data,
    sendFriendRequest,
    handleFriendRequest,
  } = useAppStore();

  const current = data.runner;

  const pendingInbound = data.friendRequests.filter(
    (request) => request.toRunnerId === current.id && request.status === "pending",
  );
  const friends = data.runners.filter((runner) => current.friends.includes(runner.id));

  let pool = data.runners.filter((runner) => runner.id !== current.id && runner.isProfilePublic);
  if (city) pool = pool.filter((runner) => runner.city.toLowerCase() === city.toLowerCase());
  if (style) pool = pool.filter((runner) => runner.socialStyle === style);
  if (query) {
    const q = query.toLowerCase();
    pool = pool.filter((runner) =>
      `${runner.name} ${runner.bio} ${runner.city}`.toLowerCase().includes(q),
    );
  }
  if (sortByPace) {
    pool = [...pool].sort((a, b) => a.avgPaceMinutesPerKm - b.avgPaceMinutesPerKm);
  }

  const cities = Array.from(new Set(data.runners.map((runner) => runner.city)));

  return (
    <div className="grid gap-5">
      <SectionTitle title="Runners" subtitle="Find teammates, accountability partners, and friends." />

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-700 p-4">
          <h2 className="text-lg font-semibold text-cyan-200">Filter directory</h2>
          <div className="mt-3 grid gap-3">
            <label className="grid gap-1 text-sm">
              <span>Search</span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
                placeholder="Name / city / bio"
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span>City</span>
              <select
                value={city}
                onChange={(event) => setCity(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              >
                <option value="">All cities</option>
                {cities.map((cityName) => (
                  <option key={cityName} value={cityName}>
                    {cityName}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span>Social style</span>
              <select
                value={style}
                onChange={(event) => setStyle(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              >
                <option value="">Any</option>
                {socialStyles.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <input
                type="checkbox"
                checked={sortByPace}
                onChange={(event) => setSortByPace(event.target.checked)}
              />
              Sort by pace (faster first)
            </label>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-700 p-4">
          <h2 className="text-lg font-semibold text-cyan-200">Friend requests</h2>
          <ul className="mt-3 space-y-2">
            {pendingInbound.length === 0 ? (
              <li className="text-sm text-slate-400">No pending inbound requests.</li>
            ) : (
              pendingInbound.map((request) => {
                const from = data.runners.find((runner) => runner.id === request.fromRunnerId);
                return (
                  <li key={request.id} className="rounded-lg border border-slate-700 p-2">
                    <p className="font-medium">{from?.name ?? "Unknown runner"}</p>
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleFriendRequest(request.id, true)}
                        className="rounded-md bg-cyan-300 px-3 py-1 text-sm text-slate-900"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleFriendRequest(request.id, false)}
                        className="rounded-md border border-slate-600 px-3 py-1 text-sm"
                      >
                        Ignore
                      </button>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-700 p-4">
        <SectionTitle title="Suggested runners" subtitle="City + pace aligned social matches." />
        <div className="grid gap-3 md:grid-cols-2">
          {pool.map((runner) => {
            const sent = data.friendRequests.some(
              (request) =>
                request.fromRunnerId === current.id &&
                request.toRunnerId === runner.id &&
                request.status === "pending",
            );
            return (
              <article key={runner.id} className="rounded-lg border border-slate-700 p-3">
                <div className="flex justify-between gap-3">
                  <p className="font-semibold">{runner.name}</p>
                  <button
                    onClick={() => sendFriendRequest(current.id, runner.id)}
                    disabled={sent}
                    className="rounded-md border border-slate-600 px-3 py-1 text-sm disabled:opacity-40"
                  >
                    {sent ? "Request sent" : "Connect"}
                  </button>
                </div>
                <p className="text-sm text-slate-300">
                  {runner.city} · {runner.socialStyle} · {runner.avgPaceMinutesPerKm.toFixed(1)} min/km
                </p>
                <p className="mt-2 text-xs text-slate-500">{runner.bio}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700 p-4">
        <SectionTitle title="My friends" subtitle="Your trusted running circle." />
        <div className="grid gap-2 md:grid-cols-2">
          {friends.length === 0 ? <p className="text-sm text-slate-400">No confirmed friends yet.</p> : null}
          {friends.map((friend) => (
            <div key={friend.id} className="rounded-lg border border-slate-700 p-2">
              <p>{friend.name}</p>
              <p className="text-sm text-slate-400">{friend.city}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
