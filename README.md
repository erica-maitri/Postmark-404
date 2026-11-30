# Postmark 404

Minimal Next.js (App Router) project demonstrating a custom `app/not-found.tsx` page that returns a real HTTP `404` status for any unmatched path and displays the requested URL path on the page.

## Project Structure

- `app/page.tsx` — Minimal home page (`/`) with links to `/about`, `/projects`, and `/contact`
- `app/about/page.tsx`, `app/projects/page.tsx`, `app/contact/page.tsx` — Simple stub pages returning HTTP `200`
- `app/not-found.tsx` — Server Component 404 entry reading `x-requested-path` from request headers and rendering `DeadLetterSorter`
- `app/components/DeadLetterSorter.tsx` — Interactive **The Pocket Post Office** Dead Letter Sorter (click or drag the letter into **Home**, **About**, or **Projects** pigeonholes, stamp with a wax seal, or use the always-visible **Take me home** button)
- `lib/suggestRoute.ts` & `lib/suggestRoute.test.ts` — Pure fuzzy path-suggestion helper (`suggestRoute`) and unit tests
- `proxy.ts` — Forwards `x-requested-path` from `request.nextUrl.pathname` so server-rendered 404 responses include the exact requested path
- `public/stamp.svg` — Static asset served at `/stamp.svg` with HTTP `200`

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

## Verify HTTP Status Codes with `curl -I`

Verify that unknown routes return a real `404 Not Found` status (not `200` and not a `30x` redirect):

```bash
curl -I http://localhost:3000/nonexistent-route
curl -I http://localhost:3000/deep/nested/missing-route
```

Expected status line:

```text
HTTP/1.1 404 Not Found
```

Verify that real routes and static assets still return `200 OK`:

```bash
curl -I http://localhost:3000/
curl -I http://localhost:3000/about
curl -I http://localhost:3000/stamp.svg
```

To verify that the rendered 404 HTML displays the requested path:

```bash
curl -s http://localhost:3000/deep/nested/missing-route | grep "/deep/nested/missing-route"
```

## Deploy to Vercel (Recommended) or Netlify

### Vercel CLI

```powershell
npx vercel login
npx vercel --prod
```

*(Alternatively, import `https://github.com/erica-maitri/Postmark-404` in the Vercel Dashboard for automatic deployments on every push to `main`.)*

### Netlify CLI

```powershell
npx netlify-cli login
npx netlify-cli deploy --build --prod
```

### Verify Deployed 404 Status & Assets on a Nested Missing Path

Replace `$BASE` with your live deployment URL (for example `https://postmark-404.vercel.app`):

```powershell
$BASE = "https://your-deployment-url.vercel.app"

# 1. Verify real 404 status (not 200 and not 30x)
curl.exe -I "$BASE/nonexistent-route"
curl.exe -I "$BASE/deep/nested/missing-route"

# 2. Verify valid route and static asset return 200
curl.exe -I "$BASE/"
curl.exe -I "$BASE/stamp.svg"

# 3. Verify every CSS, JS, and icon asset referenced by /deep/nested/missing-route returns 200
$html = curl.exe -s "$BASE/deep/nested/missing-route"
$assets = [regex]::Matches($html, '(/stamp\.svg|/_next/static/[^"''\s>\\]+)') | ForEach-Object { $_.Value } | Select-Object -Unique
foreach ($asset in $assets) {
  $code = curl.exe -s -o NUL -w "%{http_code}" "$BASE$asset"
  Write-Output "$code $asset"
}
```
