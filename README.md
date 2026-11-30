# Postmark 404 — The Pocket Post Office

A Next.js (App Router) 404 experience built as **The Pocket Post Office** with a **Dead Letter Sorter** mechanic—returning a real HTTP `404 Not Found` status for every unknown route while letting the visitor sort misdirected URLs back to real pages.

## Live Demo & Links

- **Live Site:** https://404-iota-weld.vercel.app/
- **Broken Route (Unreadable Address Fallback, `404`):** https://404-iota-weld.vercel.app/deep/nested/missing-route
- **Broken Route (Typo Fuzzy Suggestion, `404`):** https://404-iota-weld.vercel.app/projcts
- **Broken Route (Simple Missing Path, `404`):** https://404-iota-weld.vercel.app/nonexistent-route
- **Public Repository:** https://github.com/erica-maitri/Postmark-404

## The Story

You step behind the apricot counter (`#f8c9ba`) as the new sorting clerk at **The Pocket Post Office**. Whenever someone visits a missing URL, a flat parcel-paper letter (`#fff1cb`) lands on your desk, addressed in pencil (`Caveat` handwriting) to the exact path they requested.

- **Smart Clerk Note:** `suggestRoute` splits the missing URL into words and fuzzy-matches them against `["about", "projects", "contact", "home"]`. If a word resembles a real page (like `/projcts`), a handwritten sticky note asks *"Did you mean `/projects`?"* with a one-click link. Otherwise, it says *"Couldn't read the handwriting. Try a pigeonhole below."*
- **Dead Letter Sorter:** Click or drag the cream envelope into one of three labelled pigeonholes (**Home**, **About**, **Projects**) — or operate everything with `Tab` + `Enter`/`Space` — to stamp it with a `#b87579` wax seal, slide the envelope into the slot, announce via `aria-live`, and navigate after 900ms.
- **Postmaster's Secret:** Click the dotted `404` postmark circle 5 times to unlock first-class status and CSS stamp confetti.
- **Always Accessible Escape:** A dominant **Take me home** button stays visible at all times, `aria-live="polite"` announces `"Letter sorted into <Destination>"`, and `prefers-reduced-motion: reduce` disables all animations.

## Project Structure

- `app/page.tsx` — Front Counter home page (`/`) with links to `/about`, `/projects`, `/contact`, and quick dead-letter test routes
- `app/about/page.tsx`, `app/projects/page.tsx`, `app/contact/page.tsx` — Real stub pages returning HTTP `200`
- `app/not-found.tsx` — Server Component 404 entry reading `x-requested-path` from request headers and rendering `DeadLetterSorter`
- `app/components/DeadLetterSorter.tsx` — Interactive **The Pocket Post Office** Dead Letter Sorter
- `lib/suggestRoute.ts` & `lib/suggestRoute.test.ts` — Pure fuzzy path-suggestion helper (`suggestRoute`) and Node test suite
- `proxy.ts` — Forwards `x-requested-path` from `request.nextUrl.pathname` so SSR 404 HTML displays the exact requested path
- `public/stamp.svg` — Static postal icon served at `/stamp.svg` with HTTP `200`

## Run Locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Build and start the production server (recommended for verifying HTTP status codes):

   ```bash
   npm run build
   npm run start
   ```

   Or run the development server:

   ```bash
   npm run dev
   ```

   The app runs at `http://localhost:3000`.

3. Run the unit tests for route suggestion:

   ```bash
   npm test
   ```

## Verify HTTP Status Codes & Assets with `curl`

Verify live production (or replace `https://404-iota-weld.vercel.app` with `http://localhost:3000` locally):

```powershell
$BASE = "https://404-iota-weld.vercel.app"

# 1. Verify real 404 status (not 200 and not a 30x redirect)
curl.exe -I "$BASE/nonexistent-route"
curl.exe -I "$BASE/deep/nested/missing-route"

# 2. Verify valid routes and static icon return 200
curl.exe -I "$BASE/"
curl.exe -I "$BASE/about"
curl.exe -I "$BASE/stamp.svg"

# 3. Verify every CSS, JS, and icon asset referenced on /deep/nested/missing-route returns 200
$html = curl.exe -s "$BASE/deep/nested/missing-route"
$assets = [regex]::Matches($html, '(/stamp\.svg|/_next/static/[^"''\s>\\]+)') | ForEach-Object { $_.Value } | Select-Object -Unique
foreach ($asset in $assets) {
  $code = curl.exe -s -o NUL -w "%{http_code}" "$BASE$asset"
  Write-Output "$code $asset"
}
```

## Asset Credits

- **Typography:** [`Fraunces`](https://fonts.google.com/specimen/Fraunces) (display serif) and [`Caveat`](https://fonts.google.com/specimen/Caveat) (handwriting) served via Google Fonts (`next/font/google`).
- **Graphics & Postal Details:** `public/stamp.svg`, scalloped stamp edge masks, postmark cancellation ring, and wax seal graphics are original custom SVG/CSS created for this project.
- **Stack:** Next.js 16 (App Router) and React.

## AI Disclosure

This project was built collaboratively with Google DeepMind's Antigravity AI assistant for Next.js App Router scaffolding (`proxy.ts` and `app/not-found.tsx`), pure fuzzy route-matching logic and tests, CSS/accessibility engineering, and documentation, with creative direction, testing, and live Vercel deployment overseen by the author.
