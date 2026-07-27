# Running Analytics Dashboard

## Project type

Vanilla HTML/CSS/JS dashboard — no frameworks, no build step, no dependencies.

## Run locally

```sh
npm start        # serves on default port
npm run dev      # serves on port 3000
```

Both use `npx serve .`. If `serve` isn't installed globally, `npx` fetches it on first run.

## Structure

- `index.html` — entry point, opens in browser directly
- `styles.css` — dark UI, CSS variables for theming
- `app.js` — all logic: sample data, Canvas chart rendering, table rendering

## Key details

- All charts use **Canvas API** (no libraries). Drawing functions are in `app.js`.
- SVG icons are **inline** — no external assets.
- Data is **hardcoded** in `app.js` (lines ~6-50). Replace with real API calls when ready.
- Responsive breakpoints: 1024px (2-col cards), 640px (1-col).
