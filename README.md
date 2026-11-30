# Postmark 404

> **haX.baby 404 Hackathon · Cute World: The Pocket Post Office**

## Concept

*Postmark 404* turns every broken URL into **The Pocket Post Office**, where the visitor steps behind an apricot counter (`#f8c9ba`) as the sorting clerk on duty. A flat parcel-paper letter (`#fff1cb`) drops onto the desk addressed in pencil to the exact missing path requested, paired with a handwritten clerk note that fuzzy-matches typos against real site routes or admits the handwriting is unreadable. Instead of leaving the visitor stranded, the clerk can click, drag, or keyboard-sort the letter into three labelled pigeonholes (**Home**, **About**, **Projects**) to press a wax seal (`#b87579`) before forwarding, or use the always-visible **Take me home** button.

## Live & Broken URLs

- **Live URL:** https://404-iota-weld.vercel.app/
- **Broken URL on the same host (deep nested route, `404`):** https://404-iota-weld.vercel.app/deep/nested/missing-route
- **Broken URL on the same host (typo suggestion, `404`):** https://404-iota-weld.vercel.app/projcts
- **Broken URL on the same host (single segment, `404`):** https://404-iota-weld.vercel.app/nonexistent-route
- **Repository:** https://github.com/erica-maitri/Postmark-404

## Features

- **Real HTTP `404` Status:** Every unmatched route—including nested paths like `/deep/nested/missing-route`—returns a real `404 Not Found` status while real pages (`/`, `/about`, `/projects`, `/contact`) and static assets (`/stamp.svg`, `/_next/static/*`) return `200 OK`.
- **Dead Letter Sorter Counter:** Drag the pencil-addressed parcel letter into the **Home**, **About**, or **Projects** pigeonhole (or click a box directly) to stamp it with an animated `#b87579` wax seal, trigger a postal emoji burst, and forward to that page.
- **Midnight Mail Train Storybook Scene:** Bespoke editorial illustration (`public/post-office-scene.jpg`) paired with a 3-beat interactive clerk narrative (*Midnight Arrival → Clerk's Hunch → Express Dispatch*).
- **Click-Only Web Audio & 5-Click Secret:** Optional synthesized postal sound effects (completely silent until clicked, with an accessible Mute toggle) plus a hidden clerk log unlocked by tapping the postmark ring 5 times.
- **Smart Path Suggestion (`lib/suggestRoute.ts`):** Pure word-splitting and fuzzy-matching helper with unit tests (`lib/suggestRoute.test.ts`). Displays a handwritten clerk note such as *"Did you mean `/projects`?"* with a one-click link, or falls back to *"Couldn't read the handwriting — sort it into a pigeonhole above."*
- **Always-Visible Escape Hatch:** A high-contrast **Take me home** button remains visible at all times below the counter.
- **Front Counter & Stub Sections:** Minimal home page (`/`) with links to `/about`, `/projects`, `/contact`, and quick test links to try both `/projcts` and `/deep/nested/missing-route`.

## How the Real HTTP 404 Is Returned

1. **`proxy.ts`** runs before route resolution (excluding `/_next/static` and `/_next/image`) and forwards the incoming pathname in an internal request header (`x-requested-path`).
2. **`app/not-found.tsx`** is an `async` Next.js App Router Server Component that reads `x-requested-path` via `headers()` from `next/headers` and passes it to `DeadLetterSorter` (`app/components/DeadLetterSorter.tsx`), which also checks `usePathname()` on client-side navigations.
3. Because Next.js App Router evaluates `app/not-found.tsx` before streaming starts, unmatched requests return a genuine **`HTTP/1.1 404 Not Found`** response (never `200` and never a `30x` redirect) with the requested path already rendered in the server HTML, while root-relative assets (`/stamp.svg`, `/_next/static/...`) still resolve with `200`.

### Verify with `curl -I`

Against the live site (or swap `$BASE` for `http://localhost:3000` locally):

```bash
curl -I https://404-iota-weld.vercel.app/nonexistent-route
curl -I https://404-iota-weld.vercel.app/deep/nested/missing-route
```

Both return `HTTP/1.1 404 Not Found`. Confirm valid routes and static assets still return `200`:

```bash
curl -I https://404-iota-weld.vercel.app/
curl -I https://404-iota-weld.vercel.app/about
curl -I https://404-iota-weld.vercel.app/stamp.svg
```

*(On Windows PowerShell, use `curl.exe -I` instead of `curl -I`.)*

## How to Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Build and run the production server (recommended for testing `404` status codes):

   ```bash
   npm run build
   npm run start
   ```

   Or run the development server:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` (and visit `http://localhost:3000/deep/nested/missing-route` to test the 404 desk).

3. Run the unit tests for `suggestRoute`:

   ```bash
   npm test
   ```

## Accessibility Notes

- **Full Keyboard Operation:** Every pigeonhole is a native `<button>` operated with `Tab` + `Enter` or `Space` (plus optional `1`, `2`, `3` keyboard shortcuts), using `aria-disabled` during the sort transition so keyboard focus is not dropped. All links and buttons have `3px` `:focus-visible` outlines.
- **Screen Reader Announcements:** A status region (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) announces `"Letter sorted into Home"`, `"Letter sorted into About"`, or `"Letter sorted into Projects"` when a letter is sorted.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables all CSS animations and transitions (`animation: none`, `transition: none`) and shortens the JS redirect delay so no motion plays.
- **WCAG AA Contrast:** Uses `#592a35` strawberry ink on `#fff1cb` parcel paper and `#f8c9ba` apricot counter, and pairs the `#b87579` wax seal rim with a `#592a35` stamped core and `#fff1cb` lettering.
- **360px Mobile Layout:** Tested at `360x740` with zero horizontal overflow (`scrollWidth === 360`), wrapping address text (`overflow-wrap: anywhere`), stacked single-column pigeonholes, and zero auto-playing audio, popups, or console errors.

## Credits

- **Fonts** (via Google Fonts / `next/font/google`):
  - [`Fraunces`](https://fonts.google.com/specimen/Fraunces) — SIL Open Font License, Version 1.1 (`OFL-1.1`)
  - [`Caveat`](https://fonts.google.com/specimen/Caveat) — SIL Open Font License, Version 1.1 (`OFL-1.1`)
- **Libraries:**
  - `next` (`16.4.6`) — MIT License
  - `react` (`19.3.1`) & `react-dom` (`19.3.1`) — MIT License
  - `typescript` (`7.0.2`) — Apache-2.0 License
  - Built-in Node.js test runner (`node:test`, `node:assert/strict`)
- **Assets:**
  - `public/post-office-scene.jpg` — Original storybook illustration generated specifically for this project using Google Antigravity's `image-generator` tool.
  - `public/stamp.svg`, CSS scalloped stamp masks, postmark ring, and wax seal graphics — custom original SVG and CSS created for this project (no external third-party images or audio files).

## AI disclosure

Google Antigravity (Gemini) was used for Next.js App Router scaffolding (`proxy.ts` and `app/not-found.tsx`), pure fuzzy route-matching logic and unit tests (`lib/suggestRoute.ts` and `lib/suggestRoute.test.ts`), CSS/accessibility refinements, README drafting, and generating the custom storybook scene (`public/post-office-scene.jpg` via `image-generator`). The author directed the concept and features, refined the UX and visual polish (`d370fbc`), verified behavior, and handled the Vercel deployment and final hackathon submission.
