export type Role = "runner" | "organizer" | "admin";

export type RegistrationState = "interested" | "confirmed" | "withdrawn";

export type CompetitionType = "time_trial" | "distance" | "relay" | "social";

export interface RunProfile {
  id: string;
  name: string;
  email: string;
  city: string;
  bio: string;
  role: Role;
  weeklyKmGoal: number;
  avgPaceMinutesPerKm: number;
  preferredTimes: string[];
  socialStyle: "solo" | "small-group" | "big-group";
  preferredDistance: "3k" | "5k" | "10k" | "half" | "full";
  createdAt: string;
  isAvailableForBuddy: boolean;
  isProfilePublic: boolean;
  joinedClubIds: string[];
  achievements: string[];
  friends: string[];
}

export interface Club {
  id: string;
  name: string;
  city: string;
  neighborhood: string;
  founderId: string;
  description: string;
  vibe: string[];
  weeklyMeetings: string;
  checkInMode: "in-app" | "qr" | "qr-or-manual";
  capacity: number;
  tags: string[];
  createdAt: string;
  memberIds: string[];
  socialScore: number;
  meetupHighlights: string[];
}

export interface EventRace {
  id: string;
  clubId: string;
  organizerId: string;
  title: string;
  startAt: string;
  location: string;
  type: CompetitionType;
  distanceKm: number;
  maxParticipants: number;
  entryFeeUsd: number;
  description: string;
  status: "upcoming" | "open" | "completed" | "cancelled";
  tags: string[];
  rules: string;
  image: string;
  createdAt: string;
}

export interface RaceRegistration {
  id: string;
  eventId: string;
  runnerId: string;
  state: RegistrationState;
  teamName?: string;
  createdAt: string;
}

export interface RaceResult {
  id: string;
  eventId: string;
  runnerId: string;
  timeMinutes: number;
  distanceCoveredKm: number;
  isVerified: boolean;
  uploadedAt: string;
  notes?: string;
  mood: "fun" | "competitive" | "social";
}

export interface FriendRequest {
  id: string;
  fromRunnerId: string;
  toRunnerId: string;
  status: "pending" | "accepted" | "blocked";
  createdAt: string;
}

export interface SocialPost {
  id: string;
  clubId: string;
  authorId: string;
  title: string;
  body: string;
  tags: string[];
  createdAt: string;
}

export interface ReportFlag {
  id: string;
  reporterId: string;
  targetId: string;
  targetType: "runner" | "event" | "club";
  reason: string;
  urgency: "low" | "medium" | "high";
  handled: boolean;
  createdAt: string;
}

export interface AppData {
  runner: RunProfile;
  runners: RunProfile[];
  clubs: Club[];
  events: EventRace[];
  registrations: RaceRegistration[];
  results: RaceResult[];
  friendRequests: FriendRequest[];
  socialPosts: SocialPost[];
  reportQueue: ReportFlag[];
}
