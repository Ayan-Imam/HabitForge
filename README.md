# HabitForge

HabitForge tracks daily and weekly habits. Each check-in earns XP, and the Pro dashboard shows daily check-in counts and a year of activity.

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

## Verify the 90-day seed

A new session opens **Demo User** on the Pro dashboard. If the tab remembers another account, select Demo User in the header and open [Analytics](http://localhost:3000/analytics). Select **All habits** and **Last 90 days**.

The seed covers today and the previous 89 calendar days. With the eight sample habits alone, expect 425 check-ins on 85 active days, 4,250 XP and level 6. The line chart includes five zero-count days. The heatmap covers 365 days, with activity concentrated in the most recent 90.

Rerun `npm run seed:demo` to move the sample window to today. This replaces the Demo User histories for matching sample titles and icons, restores Pro, and recalculates rewards from all of that account's saved check-ins. The script initializes Alex Morgan as a Free account if missing and skips an existing Alex account. Both profiles use the local demo picker.
