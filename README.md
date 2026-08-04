# IRL Run Club Competitions

A Next.js MVP for the Ideabrowser brief: **"IRL Run club competitions"** (2026-08-03).

## What this builds

- Club discovery and membership
- Event competition pages with registrations and result submission
- Social matching and friend request flow
- Organizer controls for creating clubs/events
- Local feed for club posts and moderation queue
- Dashboard for participants (upcoming events, ranking, buddy suggestions)
- City-level admin view + trust/report handling

## Tech

- Next.js 16 App Router
- React 19
- Tailwind CSS (via utility classes in components)
- TypeScript

## Local run (in repo)

```bash
npm run dev
npm run lint
npm run build
```

## Data model

The app includes in-memory/stateful store with localStorage persistence + a clean adapter seam for future backend migration:

- `RunProfile`
- `Club`
- `EventRace`
- `RaceRegistration`
- `RaceResult`
- `FriendRequest`
- `SocialPost`
- `ReportFlag`

Current seed data is intentionally local for fast iteration.

## Deployment

This project has been deployed on Vercel.

- Production URL: `https://irl-run-club-rgm8qyfke-anchit-jain-s-projects.vercel.app`
- Stable public URL: `https://irl-run-club.vercel.app`
- Preferred alias: `https://irl-run-club.vercel.app`

If a random `*.anchit-jain-s-projects.vercel.app` URL prompts Vercel login, use the stable public URL above.

```bash
git clone https://github.com/anchitjaincfa/irl-run-club-competitions
cd irl-run-club-competitions
npm install
npm run dev
```

## Repo

Private GitHub repo:
- `https://github.com/anchitjaincfa/irl-run-club-competitions`
