# Pace

Know your pace. A mobile-first budgeting app for college students.

Step 1 is the app shell: a white layout, four empty tabs, and local storage wired up behind the UI. The plan, expenses, and charts come in later steps.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173. On a wide screen the app sits in a centered column.

## Test

```bash
npm test
```

## Accent color

Primary buttons and progress bars read `--accent` in `src/styles/tokens.css`. The default is deep green (`#14532d`). Set it to `#111827` for black.
