# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier: keep React pages focused on rendering and interaction; use the shared API client for relative `/api` requests. Every data page exposes accessible loading, empty, and error states.
- Logic tier: keep HTTP validation and response shaping in the Express API. Match the documented response shapes, return deliberate 4xx responses for invalid or missing resources, and do not add authentication.
- Data tier: use Mongoose models for required fields, references, and defaults. Seed representative users, teams, activities, and workouts idempotently without deleting or overwriting unrelated records.
- Activity tracking: validate the submitted user and team IDs and confirm both records exist before creating an activity. Persist the submitted references, type, and minutes, and compute points and `occurredAt` on the server. Invalid input or references must return 4xx responses, not cast-error 500s.
- Team management: require a non-empty name, preserve the submitted name and mascot, and default members to an empty array. Return member IDs consistently from create and list endpoints.
- Leaderboard: aggregate activity points by team, sort by total points descending, and assign ranks starting at 1.
- Workout suggestions: find the user by email, then choose suggestions using their fitness goal or recent activity pattern and explain the match in `reason`. Return a deliberate 4xx response when no user matches.

## Test plan

- `npm run test:data --prefix octofit-tracker/backend` — currently **fails: 4 failed, 1 passed**. The four failures indicate missing required-field validation in the user, team, activity, and workout models; the seed/idempotency test passes.
- `npm run test:api --prefix octofit-tracker/backend` — currently **fails: 4 failed**. The failures cover invalid-input responses for activities and teams, leaderboard aggregation/ranking, and matching workout suggestions.
- `npm test --prefix octofit-tracker/frontend` — currently **fails: 15 failed**. The failures cover API-backed page rendering, the user-specific workout request, and accessible loading, empty, and error states on all four routes.
- `npm run build --prefix octofit-tracker/backend` — not run yet; use it to check backend TypeScript compilation after implementation.
- `npm run build --prefix octofit-tracker/frontend` — not run yet; use it to check frontend TypeScript compilation and the Vite production build after implementation.

Run the focused contract tests in data → API → frontend order as each tier is implemented, then run both builds. A failed contract test identifies a behavior or response-shape gap in that tier; a build failure indicates a compile-time or production-bundling issue.
