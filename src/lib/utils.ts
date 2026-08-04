import type { EventRace, RaceResult, RunProfile } from "@/lib/types";

export const cityMatch = (runner: RunProfile, city: string) =>
  runner.city.toLowerCase() === city.toLowerCase();

export const formatDatetime = (iso: string) =>
  new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export const formatPace = (minutesPerKm: number) =>
  `${minutesPerKm.toFixed(1)} min/km`;

export const paceFromMinutesPerKm = (minutesPerKm: number) =>
  minutesPerKm >= 6 ? "steady" : "strong";

export const sortByScore = <T extends { socialScore?: number }>(values: T[]) =>
  [...values].sort((a, b) => (b.socialScore ?? 0) - (a.socialScore ?? 0));

export const computeCompetitionRank = (eventsResults: RaceResult[], eventId: string) =>
  eventsResults
    .filter((result) => result.eventId === eventId)
    .map((result) => ({ ...result }))
    .sort((a, b) => a.timeMinutes - b.timeMinutes)
    .map((result, index) => ({
      ...result,
      rank: index + 1,
    }));

export function formatDistanceKm(km: number) {
  return `${km.toFixed(1)} km`;
}

export function eventStatusLabel(status: EventRace["status"]) {
  if (status === "upcoming") return "Upcoming";
  if (status === "open") return "Open";
  if (status === "completed") return "Completed";
  return "Cancelled";
}

