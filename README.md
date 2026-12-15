<p align="center">
  <img src="client/public/anubis-icon.png" alt="" width="84">
</p>

# HabitForge

[**Open HabitForge**](https://habitforge-qjg8.onrender.com/) · [Create an account](https://habitforge-qjg8.onrender.com/register) · [Sign in](https://habitforge-qjg8.onrender.com/login) · [Try the demo](https://habitforge-qjg8.onrender.com/login?demo)

HabitForge is a habit tracker for daily and weekly routines. Check off a habit to fill your progress rings, earn XP and build a streak. Every 50 consecutive days on a daily habit earns a milestone badge.

## Getting started

**Try the homepage first.** Select the sample habit labels to see how the rings fill. The preview resets when you leave and doesn't change your saved habits.

**For your own habits**, choose **Get started** and enter a unique username, an email address and a password of 15–128 characters. Registration opens an empty Free dashboard. Use your email and password to sign in again. Email verification and password recovery aren't available yet.

**For sample activity**, choose **Sign in as demo user** and enter the shared demo password. Use the initials in the header to switch between **Demo User** and **Alex Morgan**. Everyone with demo access shares these profiles, including changes to habits and plans. Keep personal information out of the demo.

## Pro availability

**Only demo accounts can upgrade to Pro right now.** We're working on Pro upgrades for personal accounts and plan to make them available soon. The demo simulates plan changes without taking payments.

| Feature | Free | Pro |
| --- | --- | --- |
| Habits | Up to 3 | Unlimited |
| Daily and weekly check-ins, progress rings, XP and badges | Yes | Yes |
| Current streak | Yes | Yes |
| Personal bests and monthly check-in calendar | — | Yes |
| Consistency chart and 365-day activity heatmap | — | Yes |
| CSV export | — | Yes |

To compare plans, select **Alex Morgan** in the demo and open [Explore Pro](https://habitforge-qjg8.onrender.com/upgrade). Choose **Activate Pro** or **Switch to Free**. Switching back keeps existing habits and history. You can create another habit on Free once you have fewer than three.

## Using the dashboard

1. Open the [dashboard](https://habitforge-qjg8.onrender.com/dashboard). Choose **New habit**, give it a name like *Read 20 pages*, then pick a frequency, color and icon.
2. Select the circle beside the habit to check in. The center of the rings shows today's completed habits out of the total. The first ten habits get individual rings. With more than ten, groups of habits share rings.
3. Select a habit name or floating label to see its streak. Press `/` to search for a name or command such as `check off`. Press Escape to clear the search.
4. On Pro, open [Analytics](https://habitforge-qjg8.onrender.com/analytics) to compare the last 7, 30 or 90 days. Filter by habit or select **All habits**. The heatmap always covers the last 365 days.
5. Use [Export](https://habitforge-qjg8.onrender.com/export) on Pro to download one CSV row per check-in with the habit name, frequency and UTC timestamp.

Use the sun or moon button to change themes and the exit icon to sign out.

## Streaks, rewards and time zones

The [streak calculation](utils/gamification.js) starts at the latest completion and walks backward through consecutive calendar periods. It counts repeated periods once and stops at the first gap. Empty history gives a streak of zero.

- **Daily habits** keep yesterday's streak while today is still open. For example, check in on Monday and Tuesday and your streak is two on Wednesday morning. Skip Wednesday entirely and it drops to zero on Thursday. The next check-in starts a new streak at one.
- **Weekly habits** use Monday through Sunday. Checking in on Monday and Friday earns XP twice but counts as one week. Missing a full week breaks the streak.
- **XP and levels** increase as you check in. Each accepted check-in earns 10 XP. The level is `Math.floor(Math.sqrt(xp) * 0.1)`. The [check-in API](routes/habitRoutes.js) rejects a second check-in for the same habit on the same day with HTTP 409, including for weekly habits. [Reward processing](utils/checkInRewards.js) tracks credited completions so retries don't award XP twice.
- **Badges** unlock at 50, 100, 150 days and every 50 days after that. Each milestone requires a continuous run on a single daily habit. Earned badges stay on the account after a streak ends.

### When does a day reset?

The [Render configuration](render.yaml) sets `TZ=Asia/Kolkata`. The API uses the server's calendar for streaks and duplicate checks. MongoDB stores instants, and API and CSV timestamps use UTC with a trailing `Z`.

For example, December 14 in India starts at `2026-12-13T18:30:00Z` and ends just before `2026-12-14T18:30:00Z`. The server uses date-fns to calculate both midnights and compares timestamps using an inclusive start and exclusive end. Calendar differences also handle daylight-saving changes in other server time zones.

The [charts](client/src/components/activity.js) group activity by the browser's local day. A check-in near midnight can appear on a different chart date if your browser and server use different time zones. For repeatable local tests, use the same time zone for the seed script, API and browser.

## Run locally

HabitForge uses React, React Router and Chart.js in the browser, Express and Mongoose on Node.js, MongoDB for storage and date-fns for calendar calculations.

Use Node.js 24 to match deployment, npm and a running MongoDB instance. Run the following from a terminal.

```sh
git clone https://github.com/Ayan-Imam/HabitForge.git
cd HabitForge
npm ci
npm --prefix client ci
```

Copy [.env.example](.env.example) to `.env` in the project root. In PowerShell, run `Copy-Item .env.example .env`. On macOS or Linux, run `cp .env.example .env`. Use a separate development database.

| Variable | Local setup | Render setup |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/habitforge` | Atlas connection string including `/habitforge` |
| `DEMO_PASSWORD` | Optional. Leave unset for password-free local demo access. | Required. Use a separate random password of at least 16 characters. |
| `PORT` | Defaults to `5000` | Supplied by Render |
| `CLIENT_ORIGIN` | Defaults to `http://localhost:3000` | The frontend and API share one origin. |
| `TZ` | Defaults to the Node process time zone | `Asia/Kolkata` |

Keep credentials out of Git and the React environment.

**Terminal 1** — Start the API from the project root. Run `npm run seed:demo` first if you want the demo profiles. Personal registration works without the seed.

```sh
npm start
```

**Terminal 2** — Start the React development server from the same directory.

```sh
npm --prefix client start
```

Open [localhost:3000](http://localhost:3000/) and check [API health](http://localhost:5000/health). Use `localhost` for both servers so the session cookie works. If you change the local API port, set `REACT_APP_API_URL` in `client/.env` to match.

### Verify the 90-day demo

The [seed script](backend/seed.js) creates **Demo User** with Pro and eight habits, plus **Alex Morgan** with Free and two habits. It covers the seed date and the preceding 89 days. Sign in to the [local demo](http://localhost:3000/login?demo), select **Demo User**, then choose **All habits** and **Last 90 days** in Analytics.

On a fresh seed, expect **425 check-ins across 85 active days**, **4,250 XP** and **level 6**. The shared live demo can change as people use it.

> Rerunning `npm run seed:demo` replaces matching sample histories for Demo User, restores Pro and recalculates rewards from that user's saved habits. It leaves an existing Alex Morgan profile alone. Confirm the target database first. The script refuses to run with `NODE_ENV=production`.

## Application structure

| Area | Implementation |
| --- | --- |
| Pages and navigation | [React app](client/src/App.js), [pages](client/src/pages), [components](client/src/components) |
| API and startup | [Express app](app.js), [server](server.js), [routes](routes) |
| Accounts and sessions | [Authentication](routes/authRoutes.js), [session handling](utils/sessions.js), [account checks](middleware/currentUser.js) |
| Storage and rewards | [Mongoose models](models), [game rules](utils/gamification.js), [Free plan limit](utils/habitLimit.js) |

The [React API client](client/src/api.js) sends a session cookie with requests. Sessions expire after seven days. The browser receives an HTTP-only cookie and MongoDB stores a hash of the session token. Signing out revokes the session. The API checks account ownership and Pro access on the server.

## Test and build

Build the client first so the server tests can check the compiled pages and scripts. The automated tests use local fixtures and don't require Atlas credentials.

```sh
npm --prefix client run build
npm test
npm --prefix client test -- --watchAll=false --runInBand
```

## Deploy on Render

The [Blueprint](render.yaml) deploys `main` as one Node.js web service in Singapore. Render builds the React app, then runs `npm start`. Express serves the compiled frontend and the API from the same origin.

1. Prepare a MongoDB Atlas database named `habitforge`. Give the app's database user `readWrite` access to that database. For a new demo database, run the seed script once from a local environment pointed at the intended database. Skip this if the sample profiles already exist.
2. In the [Render dashboard](https://dashboard.render.com/), create a Blueprint from the repository's `main` branch using `render.yaml`. Supply `MONGODB_URI` and `DEMO_PASSWORD` as server environment variables.
3. Add the service's [outbound IP ranges](https://render.com/docs/outbound-ip-addresses) to the Atlas IP access list, one entry per range. Retry the deploy if the initial database connection timed out.
4. Check [live health](https://habitforge-qjg8.onrender.com/health) for HTTP 200 and `{"database":"connected"}`. Open `/login` and `/register` directly, then refresh a signed-in dashboard. Confirm that signing out returns you to sign-in and that a Free account cannot access Pro analytics or export.

If Render reports `MongooseServerSelectionError` followed by a port warning, check Atlas connectivity first. The server waits for MongoDB before it starts listening.
