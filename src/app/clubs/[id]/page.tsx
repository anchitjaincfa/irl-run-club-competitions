"use client";

import Link from "next/link";
import { notFound } from "next/navigation";
import { useAppStore } from "@/lib/data-store";
import { formatDatetime } from "@/lib/utils";
import { SectionTitle } from "@/components/section-title";

export default function ClubDetails({ params }: { params: { id: string } }) {
  const { data, leaveClub, joinClub, createPost } = useAppStore();
  const { id } = params;
  const club = data.clubs.find((item) => item.id === id);
  if (!club) return notFound();

  const isMember = club.memberIds.includes(data.runner.id);
  const members = data.runners.filter((runner) => club.memberIds.includes(runner.id));
  const posts = data.socialPosts.filter((post) => post.clubId === id);
  const upcoming = data.events.filter((event) => event.clubId === id);

  return (
    <div className="grid gap-5">
      <section className="rounded-2xl border border-slate-700 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold text-cyan-200">{club.name}</h1>
            <p className="text-sm text-slate-300">
              {club.city} · {club.neighborhood} · meetings {club.weeklyMeetings}
            </p>
          </div>
          <button
            onClick={() => (isMember ? leaveClub(data.runner.id, club.id) : joinClub(data.runner.id, club.id))}
            className="rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-900"
          >
            {isMember ? "Leave club" : "Join club"}
          </button>
        </div>
        <p className="mt-3 text-sm text-slate-300">{club.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {club.vibe.map((item) => (
            <span key={item} className="rounded-full border border-slate-600 px-2 py-1 text-xs">
              {item}
            </span>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-400">Check-in mode: {club.checkInMode}</p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-slate-700 p-4">
          <SectionTitle title="Members" subtitle={`${members.length} members enrolled`} />
          <ul className="space-y-2">
            {members.map((runner) => (
              <li key={runner.id} className="rounded-lg border border-slate-700 p-2">
                <p className="font-medium">{runner.name}</p>
                <p className="text-sm text-slate-400">
                  {runner.city} · pace {runner.avgPaceMinutesPerKm.toFixed(1)} · {runner.socialStyle}
                </p>
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-2xl border border-slate-700 p-4">
          <SectionTitle title="Club events" subtitle="Recent + upcoming" />
          <ul className="space-y-2">
            {upcoming.length === 0 ? (
              <li className="text-sm text-slate-400">No events yet.</li>
            ) : (
              upcoming.map((event) => (
                <li key={event.id} className="rounded-lg border border-slate-700 p-2">
                  <Link href={`/competitions/${event.id}`} className="font-medium text-cyan-200 underline">
                    {event.title}
                  </Link>
                  <p className="text-sm text-slate-400">
                    {formatDatetime(event.startAt)} · {event.distanceKm.toFixed(1)} km
                  </p>
                </li>
              ))
            )}
          </ul>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-700 p-4">
        <SectionTitle title="Social highlights" subtitle="Community-generated run culture posts" />
        <ul className="space-y-3">
          {posts.length === 0 ? (
            <li className="text-sm text-slate-400">No posts yet.</li>
          ) : (
            posts.map((post) => {
              const author = data.runners.find((runner) => runner.id === post.authorId);
              return (
                <li key={post.id} className="rounded-lg border border-slate-700 p-3">
                  <div className="text-sm font-medium text-cyan-200">{post.title}</div>
                  <p className="mt-2 text-sm text-slate-300">{post.body}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    by {author?.name ?? "Unknown"} · {formatDatetime(post.createdAt)}
                  </p>
                </li>
              );
            })
          )}
        </ul>
      </section>

      {isMember ? (
        <section className="rounded-2xl border border-slate-700 p-4">
          <SectionTitle title="Quick post" subtitle="Share quick meetup prompts for this club." />
          <PostForm
            onSubmit={(title, body) => {
              createPost(club.id, data.runner.id, title, body, ["club", club.city.toLowerCase()]);
            }}
          />
        </section>
      ) : null}
    </div>
  );
}

function PostForm({ onSubmit }: { onSubmit: (title: string, body: string) => void }) {
  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const title = String(form.get("title") ?? "").trim();
        const body = String(form.get("body") ?? "").trim();
        if (!title || !body) return;
        onSubmit(title, body);
        event.currentTarget.reset();
      }}
    >
      <input
        className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
        name="title"
        placeholder="Post title"
      />
      <textarea
        className="h-24 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2"
        name="body"
        placeholder="Share an update..."
      />
      <button className="self-start rounded-lg bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-900">
        Publish
      </button>
    </form>
  );
}
