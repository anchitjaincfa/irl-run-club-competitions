import { useReducer, createContext, useContext, type ReactNode, useEffect } from "react";
import { seedData } from "@/lib/seed-data";
import type {
  AppData,
  Club,
  EventRace,
  FriendRequest,
  RunProfile,
  RaceRegistration,
  RaceResult,
  SocialPost,
} from "@/lib/types";

const STORAGE_KEY = "run-commons:data-v1";

type Action =
  | { type: "boot"; payload: AppData }
  | { type: "set-runner"; payload: Partial<RunProfile> }
  | {
      type: "join-club";
      payload: { runnerId: string; clubId: string };
    }
  | {
      type: "leave-club";
      payload: { runnerId: string; clubId: string };
    }
  | {
      type: "create-club";
      payload: Omit<Club, "id" | "memberIds" | "socialScore" | "createdAt">;
    }
  | {
      type: "create-event";
      payload: Omit<EventRace, "id" | "createdAt">;
    }
  | {
      type: "register-event";
      payload: { eventId: string; runnerId: string; teamName?: string };
    }
  | {
      type: "withdraw-event";
      payload: { registrationId: string };
    }
  | {
      type: "submit-result";
      payload: { eventId: string; runnerId: string; timeMinutes: number; notes?: string; mood: RaceResult["mood"] };
    }
  | {
      type: "send-friend-request";
      payload: { fromRunnerId: string; toRunnerId: string };
    }
  | {
      type: "handle-friend-request";
      payload: { requestId: string; accept: boolean };
    }
  | {
      type: "create-post";
      payload: { clubId: string; authorId: string; title: string; body: string; tags: string[] };
    }
  | {
      type: "mark-report";
      payload: { reportId: string };
    };

interface AppState {
  data: AppData;
}

interface AppContextValue extends AppState {
  setRunnerProfile: (payload: Partial<RunProfile>) => void;
  joinClub: (runnerId: string, clubId: string) => void;
  leaveClub: (runnerId: string, clubId: string) => void;
  createClub: (payload: Omit<Club, "id" | "memberIds" | "socialScore" | "createdAt">) => void;
  createEvent: (payload: Omit<EventRace, "id" | "createdAt">) => void;
  registerForEvent: (eventId: string, runnerId: string, teamName?: string) => void;
  withdrawRegistration: (registrationId: string) => void;
  submitResult: (eventId: string, runnerId: string, timeMinutes: number, notes: string | undefined, mood: RaceResult["mood"]) => void;
  sendFriendRequest: (fromRunnerId: string, toRunnerId: string) => void;
  handleFriendRequest: (requestId: string, accept: boolean) => void;
  createPost: (clubId: string, authorId: string, title: string, body: string, tags: string[]) => void;
  markReportHandled: (reportId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function nextId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 9000)}`;
}

const withTimestamp = () => new Date().toISOString();

function normalizeFriendRequest(request: {
  id: string;
  fromRunnerId: string;
  toRunnerId: string;
  status: string;
  createdAt: string;
}): FriendRequest {
  const status: FriendRequest["status"] =
    request.status === "accepted" || request.status === "blocked" ? request.status : "pending";

  return {
    id: request.id,
    fromRunnerId: request.fromRunnerId,
    toRunnerId: request.toRunnerId,
    status,
    createdAt: request.createdAt,
  };
}

function normalizeFriendRequests(requests: unknown): FriendRequest[] {
  if (!Array.isArray(requests)) return [];
  const parsed = [] as FriendRequest[];
  for (const req of requests as unknown[]) {
    if (!req || typeof req !== "object") continue;
    const candidate = req as Record<string, unknown>;
    if (
      typeof candidate.id !== "string" ||
      typeof candidate.fromRunnerId !== "string" ||
      typeof candidate.toRunnerId !== "string" ||
      typeof candidate.createdAt !== "string"
    ) {
      continue;
    }
    parsed.push(
      normalizeFriendRequest({
        id: candidate.id,
        fromRunnerId: candidate.fromRunnerId,
        toRunnerId: candidate.toRunnerId,
        status: typeof candidate.status === "string" ? candidate.status : "pending",
        createdAt: candidate.createdAt,
      }),
    );
  }
  return parsed;
}

function normalize(data: AppData): AppData {
  return {
    runner: data.runner,
    runners: Array.isArray(data.runners) ? data.runners : [...seedData.runners],
    clubs: Array.isArray(data.clubs) ? data.clubs : [...seedData.clubs],
    events: Array.isArray(data.events) ? data.events : [...seedData.events],
    registrations: Array.isArray(data.registrations) ? data.registrations : [...seedData.registrations],
    results: Array.isArray(data.results) ? data.results : [...seedData.results],
    friendRequests: normalizeFriendRequests(data.friendRequests),
    socialPosts: Array.isArray(data.socialPosts) ? data.socialPosts : [...seedData.socialPosts],
    reportQueue: Array.isArray(data.reportQueue) ? data.reportQueue : [...seedData.reportQueue],
  };
}

function hydrateFromStorage(): AppData {
  if (typeof window === "undefined") {
    return seedData;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedData;
    const parsed = JSON.parse(raw) as AppData;
    return normalize(parsed);
  } catch {
    return seedData;
  }
}

function countActiveRegistrations(registrations: AppState["data"]["registrations"], eventId: string) {
  return registrations.filter((registration) => registration.eventId === eventId && registration.state !== "withdrawn").length;
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "boot": {
      return { data: normalize(action.payload) };
    }
    case "set-runner": {
      const runner = { ...state.data.runner, ...action.payload };
      const runners = state.data.runners.map((r) => (r.id === runner.id ? { ...r, ...runner } : r));
      return {
        data: {
          ...state.data,
          runner,
          runners: runners.some((r) => r.id === runner.id)
            ? runners.map((r) => (r.id === runner.id ? { ...r, ...runner } : r))
            : [...state.data.runners, runner],
        },
      };
    }
    case "join-club": {
      const { runnerId, clubId } = action.payload;
      const runner = state.data.runners.find((r) => r.id === runnerId);
      const club = state.data.clubs.find((c) => c.id === clubId);
      if (!runner || !club) return state;
      if (runner.joinedClubIds.includes(clubId)) return state;
      if (club.memberIds.includes(runnerId)) return state;
      if (club.memberIds.length >= club.capacity) return state;
      return {
        data: {
          ...state.data,
          runners: state.data.runners.map((r) =>
            r.id === runnerId ? { ...r, joinedClubIds: [...r.joinedClubIds, clubId] } : r,
          ),
          runner:
            state.data.runner.id === runnerId
              ? { ...state.data.runner, joinedClubIds: [...state.data.runner.joinedClubIds, clubId] }
              : state.data.runner,
          clubs: state.data.clubs.map((c) =>
            c.id === clubId ? { ...c, memberIds: [...c.memberIds, runnerId], socialScore: Math.min(c.socialScore + 0.05, 10) } : c,
          ),
        },
      };
    }
    case "leave-club": {
      const { runnerId, clubId } = action.payload;
      const club = state.data.clubs.find((c) => c.id === clubId);
      if (!club) return state;
      return {
        data: {
          ...state.data,
          runners: state.data.runners.map((r) =>
            r.id === runnerId ? { ...r, joinedClubIds: r.joinedClubIds.filter((id) => id !== clubId) } : r,
          ),
          runner:
            state.data.runner.id === runnerId
              ? { ...state.data.runner, joinedClubIds: state.data.runner.joinedClubIds.filter((id) => id !== clubId) }
              : state.data.runner,
          clubs: state.data.clubs.map((c) =>
            c.id === clubId ? { ...c, memberIds: c.memberIds.filter((id) => id !== runnerId) } : c,
          ),
        },
      };
    }
    case "create-club": {
      const clubId = nextId("c");
      const newClub: Club = {
        ...action.payload,
        id: clubId,
        memberIds: [action.payload.founderId],
        socialScore: 8.0,
        createdAt: withTimestamp(),
      };
      return {
        data: {
          ...state.data,
          clubs: [...state.data.clubs, newClub],
          runners: state.data.runners.map((r) =>
            r.id === action.payload.founderId
              ? { ...r, joinedClubIds: [...new Set([...r.joinedClubIds, clubId])] }
              : r,
          ),
          runner:
            state.data.runner.id === action.payload.founderId
              ? {
                  ...state.data.runner,
                  joinedClubIds: [...new Set([...state.data.runner.joinedClubIds, clubId])],
                }
              : state.data.runner,
        },
      };
    }
    case "create-event": {
      const newEvent: EventRace = {
        ...action.payload,
        id: nextId("e"),
        createdAt: withTimestamp(),
      };
      return {
        data: { ...state.data, events: [newEvent, ...state.data.events] },
      };
    }
    case "register-event": {
      const { eventId, runnerId, teamName } = action.payload;
      const event = state.data.events.find((e) => e.id === eventId);
      if (!event) return state;
      const existing = state.data.registrations.find((r) => r.eventId === eventId && r.runnerId === runnerId);
      if (existing) return state;
      const count = countActiveRegistrations(state.data.registrations, eventId);
      if (count >= event.maxParticipants) return state;
      const registration: RaceRegistration = {
        id: nextId("x"),
        eventId,
        runnerId,
        state: "confirmed",
        teamName,
        createdAt: withTimestamp(),
      };
      return {
        data: {
          ...state.data,
          registrations: [registration, ...state.data.registrations],
        },
      };
    }
    case "withdraw-event": {
      return {
        data: {
          ...state.data,
          registrations: state.data.registrations.filter((r) => r.id !== action.payload.registrationId),
        },
      };
    }
    case "submit-result": {
      const { eventId, runnerId, timeMinutes, notes, mood } = action.payload;
      const event = state.data.events.find((e) => e.id === eventId);
      if (!event) return state;
      const existing = state.data.results.find((result) => result.eventId === eventId && result.runnerId === runnerId);
      const distance = existing ? existing.distanceCoveredKm : event.distanceKm;
      const result: RaceResult = {
        id: existing ? existing.id : nextId("rsl"),
        eventId,
        runnerId,
        timeMinutes,
        distanceCoveredKm: distance,
        isVerified: false,
        uploadedAt: withTimestamp(),
        mood,
        notes,
      };
      const results = existing
        ? state.data.results.map((x) => (x.id === existing.id ? result : x))
        : [result, ...state.data.results];
      return { data: { ...state.data, results } };
    }
    case "send-friend-request": {
      const exists = state.data.friendRequests.find(
        (f) =>
          ((f.fromRunnerId === action.payload.fromRunnerId &&
            f.toRunnerId === action.payload.toRunnerId) ||
            (f.fromRunnerId === action.payload.toRunnerId &&
              f.toRunnerId === action.payload.fromRunnerId)) &&
          f.status === "pending",
      );
      if (exists) return state;
      const request: FriendRequest = {
        id: nextId("f"),
        fromRunnerId: action.payload.fromRunnerId,
        toRunnerId: action.payload.toRunnerId,
        status: "pending",
        createdAt: withTimestamp(),
      };
      return { data: { ...state.data, friendRequests: [request, ...state.data.friendRequests] } };
    }
    case "handle-friend-request": {
      const request = state.data.friendRequests.find((r) => r.id === action.payload.requestId);
      if (!request || request.status !== "pending") return state;
      const status: FriendRequest["status"] = action.payload.accept ? "accepted" : "blocked";
      const updatedRequests: FriendRequest[] = state.data.friendRequests.map((r) =>
        r.id === request.id ? { ...r, status } : r,
      );
      if (!action.payload.accept) {
        return { data: { ...state.data, friendRequests: updatedRequests } };
      }
      const { fromRunnerId, toRunnerId } = request;
      return {
        data: {
          ...state.data,
          friendRequests: updatedRequests,
          runners: state.data.runners.map((r) => {
            if (r.id === fromRunnerId && !r.friends.includes(toRunnerId)) {
              return { ...r, friends: [...r.friends, toRunnerId] };
            }
            if (r.id === toRunnerId && !r.friends.includes(fromRunnerId)) {
              return { ...r, friends: [...r.friends, fromRunnerId] };
            }
            return r;
          }),
          runner: (() => {
            if (state.data.runner.id === fromRunnerId && !state.data.runner.friends.includes(toRunnerId)) {
              return {
                ...state.data.runner,
                friends: [...state.data.runner.friends, toRunnerId],
              };
            }
            if (state.data.runner.id === toRunnerId && !state.data.runner.friends.includes(fromRunnerId)) {
              return {
                ...state.data.runner,
                friends: [...state.data.runner.friends, fromRunnerId],
              };
            }
            return state.data.runner;
          })(),
        },
      };
    }
    case "create-post": {
      const { clubId, authorId, title, body, tags } = action.payload;
      if (!title.trim() || !body.trim()) return state;
      const post: SocialPost = {
        id: nextId("p"),
        clubId,
        authorId,
        title: title.trim(),
        body: body.trim(),
        tags,
        createdAt: withTimestamp(),
      };
      return { data: { ...state.data, socialPosts: [post, ...state.data.socialPosts] } };
    }
    case "mark-report": {
      return {
        data: {
          ...state.data,
          reportQueue: state.data.reportQueue.map((r) =>
            r.id === action.payload.reportId ? { ...r, handled: true } : r,
          ),
        },
      };
    }
    default:
      return state;
  }
}

function AppProviderClient({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { data: hydrateFromStorage() });

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
    }
  }, [state.data]);

  const value: AppContextValue = {
    data: state.data,
    setRunnerProfile: (payload) => dispatch({ type: "set-runner", payload }),
    joinClub: (runnerId, clubId) => dispatch({ type: "join-club", payload: { runnerId, clubId } }),
    leaveClub: (runnerId, clubId) => dispatch({ type: "leave-club", payload: { runnerId, clubId } }),
    createClub: (payload) => dispatch({ type: "create-club", payload }),
    createEvent: (payload) => dispatch({ type: "create-event", payload }),
    registerForEvent: (eventId, runnerId, teamName) =>
      dispatch({ type: "register-event", payload: { eventId, runnerId, teamName } }),
    withdrawRegistration: (registrationId) =>
      dispatch({ type: "withdraw-event", payload: { registrationId } }),
    submitResult: (eventId, runnerId, timeMinutes, notes, mood) =>
      dispatch({ type: "submit-result", payload: { eventId, runnerId, timeMinutes, notes, mood } }),
    sendFriendRequest: (fromRunnerId, toRunnerId) =>
      dispatch({ type: "send-friend-request", payload: { fromRunnerId, toRunnerId } }),
    handleFriendRequest: (requestId, accept) =>
      dispatch({ type: "handle-friend-request", payload: { requestId, accept } }),
    createPost: (clubId, authorId, title, body, tags) =>
      dispatch({ type: "create-post", payload: { clubId, authorId, title, body, tags } }),
    markReportHandled: (reportId) => dispatch({ type: "mark-report", payload: { reportId } }),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppStore must be used inside <AppProvider />");
  }
  return context;
}

export { AppProviderClient };
