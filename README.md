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
