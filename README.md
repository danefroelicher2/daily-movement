# Daily Movement

A training guide and tracker for the phone. It works offline, has no account and no server, and keeps everything on the device it runs on.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer. In a terminal, from this folder:

```bash
npm install
npm run dev
```

Open the address it prints, usually http://localhost:5173. Press Control-C to stop.

The offline part only exists in the finished build:

```bash
npm run build
npm run preview
```

The finished app is the `dist` folder. That folder is what goes on a host.

## Explore

Explore shows one movement at a time, by type. The three dots switch type. Like and Dislike are saved on the device and can be changed at any time. The app never ranks, suggests or picks a movement: the order is the order in the data files. The likes do not change the plan in Today.

## Edit the plan

- `src/data/schedule.ts` holds the week, each session with its sets and reps, the morning routine and the weekly targets.
- `src/data/exercises.ts` and `src/data/moreExercises.ts` hold the text and the type of each exercise.

Each day keeps a copy of its plan from the first time it is opened. An edit therefore changes days you have not opened yet, and never a day you already have.

An exercise listed in a session must exist in one of those two files under the same id. A new exercise also needs a drawing in `src/figure/poses/`; without one it shows text only, and `npm test` says which one is missing.

After an edit, run `npm test`, then `npm run build`.

## Add your own photos

Save a photo as `public/exercise-photos/<exercise-id>.jpg`, for example `public/exercise-photos/goblet-squat.jpg`. The id is the `id` line in `src/data/exercises.ts`. Use a real JPG: iPhone photos are often HEIC, and renaming the file does not convert it.

Then build again. The photo appears under the drawings in that exercise's guide. Photos are stored for offline use, so keep each under 1 MB; over 10 MB is not stored. Anyone with the app's address can see them.

## Your history

History lives in the browser's storage. Settings has Export, Import and Reset. Import replaces what is on the device. History belongs to one web address, so export before moving the app to a different one.

## Tests

```bash
npm test
npx playwright install chromium webkit
npm run e2e
```

`npm test` covers the plan data, dates, targets, streaks, backups, timers and drawings. `npm run e2e` drives the finished build at phone size in Chromium and in Safari's engine, including with the server switched off. The `playwright install` line is only needed once.

## Where things are

| Folder | Holds |
|---|---|
| `src/data` | The plan and the exercises |
| `src/lib` | Dates, saving, targets, timers, backups |
| `src/figure` | The drawn figure and every pose |
| `src/screens`, `src/components` | What is on screen |
| `scripts` | Helpers for checking poses and drawing the icons |
