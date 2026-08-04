"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/lib/data-store";
import { computeCompetitionRank, eventStatusLabel, formatDatetime, formatDistanceKm, formatPace } from "@/lib/utils";
import { MetricCard } from "@/components/metric-card";
import { SectionTitle } from "@/components/section-title";

export default function Dashboard() {
  const {
    data,
    setRunnerProfile,
    sendFriendRequest,
    createPost,
  } = useAppStore();
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");
  const [postClub, setPostClub] = useState("");

  const current = data.runner;
  const registeredEvents = data.registrations
    .filter((registration) => registration.runnerId === current.id && registration.state === "confirmed")
    .map((registration) => data.events.find((event) => event.id === registration.eventId))
    .filter(Boolean);

  const rankingByEvents = useMemo(() => {
    return data.events
      .map((event) => ({
        event,
        rank:
          computeCompetitionRank(data.results, event.id).find((result) => result.runnerId === current.id)
            ?.rank ?? null,
      }))
      .filter((entry) => entry.rank !== null);
  }, [data.events, data.results, current.id]);

  const suggestedPartners = useMemo(() => {
    return data.runners
      .filter(
        (runner) =>
          runner.id !== current.id &&
          runner.isAvailableForBuddy &&
          runner.city === current.city &&
          Math.abs(runner.avgPaceMinutesPerKm - current.avgPaceMinutesPerKm) <= 1.2 &&
          !runner.friends.includes(current.id) &&
          !data.friendRequests.some(
            (request) =>
              request.status === "pending" &&
              ((request.fromRunnerId === current.id && request.toRunnerId === runner.id) ||
                (request.fromRunnerId === runner.id && request.toRunnerId === current.id)),
          ),
      )
      .slice(0, 4);
  }, [data.runners, data.friendRequests, current.id, current.city, current.avgPaceMinutesPerKm]);

  const joinedClubs = data.clubs.filter((club) => current.joinedClubIds.includes(club.id));

  return (
    <div className="grid gap-5">
      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard title="Runner Score" value={`${(current.socialStyle === "big-group" ? 8.8 : 7.6).toFixed(1)}/10`} detail={formatPace(current.avgPaceMinutesPerKm)} />
        <MetricCard title="Active Clubs" value={current.joinedClubIds.length} detail="local 3rd-space memberships" />
        <MetricCard
          title="Friend Requests"
          value={data.friendRequests.filter((request) => request.toRunnerId === current.id && request.status === "pending").length}
          detail="pending inbound"
        />
      </section>

      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-4">
        <SectionTitle title="Profile card" subtitle="Edit your public running identity" />
        <form
          className="grid gap-3 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            const name = String(form.get("name") ?? current.name).trim();
            const city = String(form.get("city") ?? current.city).trim();
            const weekly = Number(form.get("weeklyKmGoal") ?? current.weeklyKmGoal);
            setRunnerProfile({ name, city, weeklyKmGoal: Number.isFinite(weekly) ? weekly : current.weeklyKmGoal });
          }}
        >
          <label className="grid gap-1 text-sm">
            <span>Name</span>
            <input
              name="name"
              defaultValue={current.name}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>City</span>
            <input
              name="city"
              defaultValue={current.city}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            <span>Weekly km goal</span>
            <input
              type="number"
              name="weeklyKmGoal"
              defaultValue={current.weeklyKmGoal}
              min={1}
              className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
            />
          </label>
          <button className="self-end rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-900">
            Save profile
          </button>
        </form>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-700 p-4">
          <SectionTitle title="Upcoming registrations" />
          <ul className="space-y-3">
            {registeredEvents.length === 0 ? (
              <li className="text-sm text-slate-400">No confirmed events yet. Explore upcoming events to register.</li>
            ) : (
              registeredEvents
                .filter(Boolean)
                .map((event) => (
                  <li key={event?.id} className="rounded-lg border border-slate-700 p-3">
                    <p className="font-medium">{event?.title}</p>
                    <p className="text-sm text-slate-300">
                      {event ? `${formatDatetime(event.startAt)} · ${formatDistanceKm(event.distanceKm)} · ${eventStatusLabel(event.status)}` : ""}
                    </p>
                  </li>
                ))
            )}
          </ul>
          <Link href="/competitions" className="mt-4 inline-flex text-sm text-cyan-200 underline">
            Browse all competitions
          </Link>
        </article>

        <article className="rounded-2xl border border-slate-700 p-4">
          <SectionTitle title="Ranking footprint" subtitle="Top events where you have submitted results" />
          <ul className="space-y-3">
            {rankingByEvents.length === 0 ? (
              <li className="text-sm text-slate-400">No results submitted yet.</li>
            ) : (
              rankingByEvents
                .map((entry) => (
                  <li key={entry.event.id} className="rounded-lg border border-slate-700 p-3">
                    <p className="font-medium">{entry.event.title}</p>
                    <p className="text-sm text-slate-300">Your rank: #{entry.rank}</p>
                  </li>
                ))
            )}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-700 p-4">
        <SectionTitle title="Suggested buddies" subtitle="Same-city profile matching for social continuity" />
        <div className="grid gap-2">
          {suggestedPartners.map((runner) => (
            <div key={runner.id} className="flex items-center justify-between rounded-lg border border-slate-700 p-3">
              <div>
                <p className="font-medium">{runner.name}</p>
                <p className="text-sm text-slate-300">
                  {runner.city} · pace {formatPace(runner.avgPaceMinutesPerKm)} · {runner.socialStyle}
                </p>
              </div>
              <button
                onClick={() => sendFriendRequest(current.id, runner.id)}
                className="rounded-md border border-slate-500 px-3 py-2 text-sm"
              >
                Send connect
              </button>
            </div>
          ))}
          {suggestedPartners.length === 0 ? <p className="text-sm text-slate-400">No suggestions right now. Try joining another club first.</p> : null}
        </div>
      </section>

      <section className="grid gap-4">
        <SectionTitle title="Buddy social board" subtitle="Post meetup prompts for your clubs" />
        <form
          className="rounded-2xl border border-slate-700 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (!postClub || !postTitle.trim() || !postBody.trim()) return;
            createPost(postClub, current.id, postTitle.trim(), postBody.trim(), ["community"]);
            setPostTitle("");
            setPostBody("");
          }}
        >
          <div className="grid gap-2">
            <label className="grid gap-1 text-sm">
              <span>Club</span>
              <select
                value={postClub}
                onChange={(event) => setPostClub(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              >
                <option value="">Select club</option>
                {joinedClubs.map((club) => (
                  <option key={club.id} value={club.id}>
                    {club.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              <span>Post title</span>
              <input
                value={postTitle}
                onChange={(event) => setPostTitle(event.target.value)}
                className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <label className="grid gap-1 text-sm">
              <span>Body</span>
              <textarea
                value={postBody}
                onChange={(event) => setPostBody(event.target.value)}
                className="h-20 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
              />
            </label>
            <button className="self-start rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-900">
              Publish
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
