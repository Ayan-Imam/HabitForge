# HabitForge

HabitForge tracks daily and weekly habits. Each check-in earns XP, and the Pro dashboard shows daily check-in counts and a year of activity.

## Pro availability

**Only demo accounts can try the Pro upgrade right now.** The demo simulates the upgrade without charging you. New personal accounts start on the Free plan. We're working on bringing Pro upgrades to personal accounts and plan to make them available soon.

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

## Accounts and sign-in

The homepage is public. Choose **Get started** to register with a unique username, email and a password of 15–128 characters. New accounts start on Free with no habits. Use [Sign in](http://localhost:3000/login) with the account email and password to return. Email verification and password recovery are not included.

For sample data, choose **Sign in as demo user**. On Render, enter the existing `DEMO_PASSWORD`. Local development skips the demo password if it is unset. Only demo sessions can switch profiles or simulate a plan change.

Sessions expire after seven days. The browser receives an HTTP-only cookie, and MongoDB stores its token hash. Sign out using the exit icon in the header. For local development open the site on `localhost` so the client and API share a cookie host.

## Deploy on Render

The [Render Blueprint](render.yaml) builds React and runs Express as one service. The hosted app uses the same origin for pages and API requests. Local development still uses separate servers.

1. Prepare a dedicated Atlas database named `habitforge` with the sample accounts. Give the application user `readWrite` access to that database. Skip seeding if the fixtures already exist.
2. Open the [Render Dashboard](https://dashboard.render.com/), select **New → Blueprint**, and connect the GitHub repository on `main`. Review the free web service and Singapore region.
3. Set `MONGODB_URI` to the full Atlas URI including `/habitforge`. Set `DEMO_PASSWORD` to a separate random password of at least 16 characters. Keep both values out of Git and the React environment.
4. Apply the Blueprint. In the new web service, open **Connect → Outbound** and add the [outbound IP ranges](https://render.com/docs/outbound-ip-addresses) to the Atlas project's IP access list. Retry the deployment if the first connection timed out.
5. Visit the HTTPS service URL. Choose **Sign in → Sign in as demo user** and enter the demo password. Check the dashboard, refresh a deep link and verify that `/health` reports a connected database.

Anyone with the demo password shares the same two profiles and can change their habits and plans. Use sample data only.

## Explore HabitForge

The [homepage](http://localhost:3000/) explains how check-ins, streaks and badges work. Tap the four sample labels to try the rings. This preview resets when you leave the page and never changes your account.

Open the [dashboard](http://localhost:3000/dashboard) to work with saved habits.

- Choose **New habit** to set a name, frequency, color and icon.
- Use the circle beside a habit to check in for today. The center shows completed habits out of all tracked habits. Up to ten habits each have a separate ring. Larger lists share the ten rings, which fill in proportion to their completed habits.
- Press `/` to search by habit name or command, such as `check off`. Press Escape to clear the search.
- Select a habit name or a floating label for its streak. Pro accounts also see personal bests, monthly check-ins and a link to filtered analytics.
- Use the initials in the header to change demo accounts. The sun or moon button switches themes.

## Verify the 90-day seed

Sign in to the shared demo and select **Demo User** in the header. Open [Analytics](http://localhost:3000/analytics) and select **All habits** and **Last 90 days**.

The seed covers today and the previous 89 calendar days. With the eight sample habits alone, expect 425 check-ins on 85 active days, 4,250 XP and level 6. The line chart includes five zero-count days. The heatmap covers 365 days, with activity concentrated in the most recent 90.

Rerun `npm run seed:demo` to move the sample window to today. This replaces the Demo User histories for matching sample titles and icons, restores Pro, and recalculates rewards from all of that account's saved check-ins. The script initializes Alex Morgan as a Free account if missing and skips an existing Alex account. Both profiles use the local demo picker.

## Streak calculation

[calculateStreak](utils/gamification.js) reads each habit's completion dates in chronological order. It counts the uninterrupted run ending in the current or immediately preceding period.

1. Empty history gives a streak of zero. For a daily habit, a last check-in before yesterday also gives zero. Yesterday's streak stays active while today is still open.
2. Starting at the newest completion, count one period. Walk backwards through the history. A gap of one calendar day adds one to the streak. Repeated dates count once. A gap greater than one ends the run.
3. On check-in, the API includes the new timestamp in that calculation and saves the resulting streak together with the completion. The [habit model](models/Habit.js) recalculates the displayed value on read, so a missed day takes effect even before another check-in.

For example, checking in on Monday and Tuesday gives a streak of two. It stays at two through Wednesday. If Wednesday passes without a check-in, Thursday starts at zero. Checking in on Thursday starts a new streak of one.

### Weekly habits and XP

Weekly habits use the same algorithm with Monday–Sunday periods. Multiple check-ins in one week count as one week toward the streak. A fully missed week breaks the run.

The [check-in route](routes/habitRoutes.js) accepts at most one completion per habit per calendar day, including for weekly habits. Each accepted completion adds 10 XP. The level is `Math.floor(Math.sqrt(xp) * 0.1)`. A duplicate check-in returns HTTP 409. [Reward processing](utils/checkInRewards.js) records the last credited history length for each habit so retries can finish interrupted updates without crediting the same completion twice.

### UTC timestamps and local calendar days

MongoDB stores a date as milliseconds since the Unix epoch. The API and CSV represent each instant in UTC with a trailing `Z`. The server's timezone defines the calendar day for streaks and duplicate checks.

The server uses `startOfDay(now)` and `addDays(today, 1)` from date-fns to get two local midnights. MongoDB compares the corresponding UTC instants using an inclusive lower bound and an exclusive upper bound. For example, in India (UTC+05:30), December 14, 2026 includes timestamps from `2026-12-13T18:30:00Z` up to, but excluding, `2026-12-14T18:30:00Z`.

Streak gaps use `differenceInCalendarDays` or `differenceInCalendarWeeks`. Calendar arithmetic handles days that last 23 or 25 hours during daylight-saving transitions. The seed follows the timezone of its Node process. The [dashboard](client/src/components/activity.js) groups timestamps in the browser's timezone, so a browser in a different timezone can show a check-in on an adjacent day. For matching local results, run the seed, API and browser in the same timezone.

## Verify a release

Run the frontend build before the backend tests to include checks for the compiled pages and scripts. The automated tests use local fixtures and require no Atlas credentials.

```sh
npm --prefix client run build
npm test
npm --prefix client test -- --watchAll=false --runInBand
```
