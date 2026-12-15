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

## Run the demo locally

Use Node.js, npm and a running MongoDB instance. From the project root, install both sets of dependencies.

```sh
npm ci
npm --prefix client ci
```

For a new checkout, copy `.env.example` to `.env` and set `MONGODB_URI` to a local development database. The sample uses `mongodb://127.0.0.1:27017/habitforge`.

```sh
node backend/seed.js
npm start
```

In another terminal, run `npm --prefix client start` from the same directory. Open [HabitForge](http://localhost:3000). The API listens on port 5000 by default.

## Deploy on Render

The [Render Blueprint](render.yaml) builds React and runs Express as one service. The hosted app uses the same origin for pages and API requests. Local development still uses separate servers.

1. Prepare a dedicated Atlas database named `habitforge` with the sample accounts. Give the application user `readWrite` access to that database. Skip seeding if the fixtures already exist.
2. Open the [Render Dashboard](https://dashboard.render.com/), select **New → Blueprint**, and connect the GitHub repository on `main`. Review the free web service and Singapore region.
3. Set `MONGODB_URI` to the full Atlas URI including `/habitforge`. Set `DEMO_PASSWORD` to a separate random password of at least 16 characters. Keep both values out of Git and the React environment.
4. Apply the Blueprint. In the new web service, open **Connect → Outbound** and add the [outbound IP ranges](https://render.com/docs/outbound-ip-addresses) to the Atlas project's IP access list. Retry the deployment if the first connection timed out.
5. Visit the HTTPS service URL. Choose **Sign in → Sign in as demo user** and enter the demo password. Check the dashboard, refresh a deep link and verify that `/health` reports a connected database.

Anyone with the demo password shares the same two profiles and can change their habits and plans. Use sample data only.

## Verify the 90-day seed

Sign in to the shared demo and select **Demo User** in the header. Open [Analytics](http://localhost:3000/analytics) and select **All habits** and **Last 90 days**.

The seed covers today and the previous 89 calendar days. With the eight sample habits alone, expect 425 check-ins on 85 active days, 4,250 XP and level 6. The line chart includes five zero-count days. The heatmap covers 365 days, with activity concentrated in the most recent 90.

Rerun `npm run seed:demo` to move the sample window to today. This replaces the Demo User histories for matching sample titles and icons, restores Pro, and recalculates rewards from all of that account's saved check-ins. The script initializes Alex Morgan as a Free account if missing and skips an existing Alex account. Both profiles use the local demo picker.

## Verify a release

Run the frontend build before the backend tests to include checks for the compiled pages and scripts. The automated tests use local fixtures and require no Atlas credentials.

```sh
npm --prefix client run build
npm test
npm --prefix client test -- --watchAll=false --runInBand
```
