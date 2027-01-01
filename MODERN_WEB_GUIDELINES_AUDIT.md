# Modern Web Guidelines Audit

- **Repository:** `shahroz769/restaurant`
- **Commit audited:** `e63f0e5`
- **Scope:** Security, Accessibility, UI Components / Behavior / Atoms, CSS / Visual Design / HTML, Forms, PWA, Privacy & UX, JavaScript
- **Static `legacy-scan` result:** `0` findings across `90` files (`52` rules / `38` guides)

> **Note:** Modern Web Guidance gated the `install-web-app` guide because it covers volatile single-engine APIs (`install`, `navigator.install`). Unlock locally if needed with:
>
> ```sh
> npx modern-web-guidance@latest set-allow-volatile-features
> ```

---

## High Severity

- [x] **1. Missing global HTTP security headers** *(Security / Privacy)*
  - **Where:** `next.config.ts:8-38`
  - **Issue:** `X-Content-Type-Options: nosniff` and `Content-Security-Policy` are only applied to `/sw.js`. App HTML, API, and admin routes have no `CSP` (`frame-ancestors 'none'`), `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy`.
  - **Fix:** Add a `source: '/:path*'` entry in `headers()` setting `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and a CSP allowing `'self'`, `https://res.cloudinary.com`, and `data:` images (implemented with `'unsafe-inline'` for `script-src`/`style-src` so static/PPR Next.js routes stay cached).

- [ ] **2. No Pause/Stop/Hide control on the testimonials marquee (WCAG 2.2.2)** *(Accessibility / UI Behavior — skipped)*
  - **Where:** `features/home/components/testimonials.tsx:33`
  - **Issue:** The infinite marquee runs longer than 5s with hover/active pause only — no visible, keyboard-operable pause/play control.
  - **Fix:** Add a small client wrapper with a visible toggle button above/beside the track that sets `data-user-paused` / `animation-play-state: paused` and switches its label between `"Pause reviews"` and `"Play reviews"` (do not pair changing labels with `aria-pressed`).

- [x] **3. Truncated dish descriptions aren't keyboard- or screen-reader-accessible** *(Accessibility / UI Behavior)*
  - **Where:** `features/dining/components/dish-description.tsx:34-76`
  - **Issue:** Click-delegated `<div onClick>` opens a `role="tooltip"` from a plain `<p data-dish-desc="">`, which isn't focusable, has no `aria-expanded` or `aria-describedby`, and can't be triggered by keyboard.
  - **Fix:** Either make truncated descriptions a real `<button type="button">` with `aria-expanded` + `aria-controls` linking to the popover/tooltip (dismissing on `Escape` and restoring focus), or let users read the full description directly in the existing dish drawer without requiring a tooltip on `<p>`.

---

## Medium Severity

- [x] **4. `theme` cookie missing `Secure` attribute** *(Security / Privacy)*
  - **Where:** `components/ThemeToggle.tsx:18-21`
  - **Issue:** Writes `Path=/; Max-Age=...; SameSite=Lax` without `; Secure` on HTTPS.
  - **Fix:** Append `location.protocol === 'https:' ? '; Secure' : ''` in `applyTheme()` so it stays `Secure` in production while still working on `http://localhost`.

- [x] **5. Missing "Skip to content" link** *(Accessibility / HTML)*
  - **Where:** `app/layout.tsx:45-55`
  - **Issue:** Keyboard users have to tab through `<Navbar />` before reaching `<main>`.
  - **Fix:** Add `<a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 ...">Skip to main content</a>` before `<Navbar />` and add `id="main-content" tabIndex={-1}` on `<main>`.

- [x] **6. Same `<title>` on every route** *(Accessibility / HTML / UX)*
  - **Where:** `app/layout.tsx:20-34`
  - **Issue:** Only the root layout defines metadata, so `/checkout`, `/track`, `/account`, `/admin`, and `/verify` all share the same document title.
  - **Fix:** Set ``title: { default: config.brand, template: `%s — ${config.brand}` }`` in root `generateMetadata()` and export `metadata = { title: 'Checkout' }` (and `'Track order'`, `'Account'`, `'Admin'`, `'Verify login'`) in each route's `page.tsx`.

- [ ] **7. Hero carousel pause button is hidden until keyboard focus** *(Accessibility / UI Components — skipped)*
  - **Where:** `features/home/components/hero.tsx:254-263`
  - **Issue:** The pause button uses `sr-only focus-visible:not-sr-only`, so sighted touch/mouse users can't see or tap it to stop auto-advancing slides.
  - **Fix:** Render a subtle visible Pause/Play icon button next to the previous/next arrows (with `aria-label={paused ? 'Play slides' : 'Pause slides'}`).

- [x] **8. Nested `<main>` in admin loading skeleton** *(HTML / Accessibility)*
  - **Where:** `app/admin/page.tsx:78` (inside `app/layout.tsx:53`)
  - **Issue:** `AdminSkeleton` renders a `<main>` nested inside `RootLayout`'s `<main>`.
  - **Fix:** Change `<main className="p-6">` in `AdminSkeleton` to `<div className="p-6">`.

- [x] **9. Admin uses blocking native `window.confirm()`** *(UI Components / JS)*
  - **Where:** `app/admin/deals.tsx:300`
  - **Issue:** `window.confirm()` blocks the main thread and doesn't match the app's UI/dark mode.
  - **Fix:** Replace with a Base UI `Dialog` / `Sheet` confirmation modal (or inline two-step `"Delete?"` / `"Confirm"` state).

- [ ] **10. Deals carousel lacks explicit prev/next/pause buttons** *(UI Components / Accessibility — skipped)*
  - **Where:** `features/home/components/deals.tsx:386-437`
  - **Issue:** Autoplay deals carousel supports swipe/wheel/keyboard, but provides no visible prev/next or pause controls for pointer/keyboard users.
  - **Fix:** Add `Previous deal`, `Next deal`, and `Pause`/`Play deals` buttons wired to the existing slide stepping and autoplay pause logic.

- [x] **11. Checkout phone validation hint relies on `title` only** *(Forms / Accessibility)*
  - **Where:** `features/order/checkout.tsx:240-250`
  - **Issue:** `pattern` uses `title="Enter 7 to 15 digits, optionally starting with +"`, which mobile touch users never see, and there's no `aria-describedby` hint or `inputMode="tel"`.
  - **Fix:** Add a visible `<FieldDescription id="mobile-hint">7–15 digits, optionally starting with +</FieldDescription>`, link it via `aria-describedby="mobile-hint"`, add `inputMode="tel"` and `enterKeyHint="next"`, and set `enterKeyHint="done"` on the address/final field.

- [x] **12. Small tap targets on footer links** *(UI Atoms / Form Factor)*
  - **Where:** `components/Footer.tsx:25-42`
  - **Issue:** `mailto:` and footer nav links have no vertical padding (`< 44px` touch target height on mobile).
  - **Fix:** Add `inline-flex min-h-11 items-center` (or `py-2`) on those links on mobile (`md:min-h-0 md:py-0` if tighter desktop spacing is preferred).

- [x] **13. No privacy / data-handling notice for collected PII** *(Privacy / UX)*
  - **Where:** `components/Footer.tsx` (plus `features/order/checkout.tsx` and `app/account/page.tsx`)
  - **Issue:** The app collects name, phone, delivery address, Google email/name, and optional push endpoints with no brief privacy note explaining usage, retention, or how to request deletion.
  - **Fix:** Add a concise `/privacy` page (linked from the footer and checkout footer line) stating what is collected, why (order fulfillment & optional order alerts), and the contact email for deletion requests.

---

## Low Severity

- [x] **14. Track order inputs lack mobile keyboard & pattern polish** *(Forms / UX)*
  - **Where:** `app/track/page.tsx:114-122`, `features/home/components/delivery-section.tsx:62-68`
  - **Issue:** Mobile keyboards can autocorrect/autocapitalize incorrectly and don't show a `"Search"` key or validate the 24-hex format upfront.
  - **Fix:** Add `autoCapitalize="characters"`, `autoCorrect="off"`, `spellCheck={false}`, `enterKeyHint="search"`, and `pattern="[0-9A-Fa-f]{24}"` with a short `FieldDescription` hint (e.g., `"24-character code from your confirmation"`).

- [x] **15. Checkout address whitespace check only runs `onChange`** *(Forms)*
  - **Where:** `features/order/checkout.tsx:265-269`
  - **Issue:** Submitting whitespace or triggering before `onChange` fires isn't validated consistently until server round-trip.
  - **Fix:** Trim and validate in `submit()` as well (setting `error` + `aria-invalid` on the field) or pair with `onBlur` validation.

- [x] **16. Verify OTP input missing `enterKeyHint` and error `aria-describedby`** *(Forms / Accessibility)*
  - **Where:** `app/verify/page.tsx:149-168`
  - **Issue:** The error `<p role="alert">` isn't programmatically attached to `<Input id="code">`.
  - **Fix:** Give the error `<p>` `id="code-error"`, set `aria-invalid={Boolean(invalid)}` and `aria-describedby={invalid ? 'code-error' : undefined}` on the input, and add `enterKeyHint="done"`.

- [x] **17. `offline.html` uses inline `onclick` handler** *(HTML / Security / PWA)*
  - **Where:** `public/offline.html:26`
  - **Issue:** `<button type="button" onclick="location.reload()">` conflicts with strict CSP `script-src` without `'unsafe-inline'`.
  - **Fix:** Give the button an `id` (e.g., `id="retry"`) and wire `document.getElementById('retry').addEventListener('click', () => location.reload())` inside the `<script>` block.

- [x] **18. PWA manifest polish & `InstallApp` button type** *(PWA / HTML)*
  - **Where:** `app/manifest.ts:19-28`, `components/AppStatus.tsx:123-131`
  - **Issue:** Standard icons omit explicit `purpose: 'any'`; manifest has no `screenshots` for Android Chrome's richer install sheet; `InstallApp` `<button>` omits `type="button"`.
  - **Fix:** Add `purpose: 'any'` to the `192`/`512` icons and `type="button"` to the `InstallApp` button (optional `screenshots` deferred until curated mobile/desktop screenshots are provided).

- [x] **19. Uncleaned `setTimeout` + minor typography polish** *(JS / CSS / Visual Design)*
  - **Where:** `features/order/checkout.tsx:52`, display headings/descriptions across hero and subpages.
  - **Issue:** Rapid taps on "Copy order number" or unmounting within 2s leave the previous `setTimeout` active; headings/descriptions don't use `text-balance` / `text-pretty`.
  - **Fix:** Store the timer ID in a `useRef`, clear it before restarting and on unmount, and apply `text-balance` on display headings (`h1`/`h2`) and `text-pretty` on short body paragraphs.

- [x] **20. `/track?number=<24-hex>` puts order numbers in the URL query string** *(Privacy / Security)*
  - **Where:** `app/track/page.tsx:100-103`, `features/home/components/delivery-section.tsx:49-68`
  - **Issue:** Order numbers appear in browser history and server/proxy logs (already mitigated against third-party leakage by `referrer: 'same-origin'` and 24-hex entropy, and explicit `Referrer-Policy` in **#1** strengthens it further).
  - **Fix:** Explicit `Referrer-Policy: same-origin` header applied via **#1** (shareable tracking URLs preserved for confirmation & push notification links).

- [x] **21. `console.warn` in production client bundle** *(JS — optional)*
  - **Where:** `components/AppStatus.tsx:32`
  - **Issue:** Logs `console.warn('Offline mode unavailable', error)` if service worker registration fails (harmless, just noisy in private browsing).
  - **Fix:** Replaced with silent `.catch(() => {})` in production.

---

## Already Passing

- **Security / Auth:** Google OAuth with `accountLinking: false`, `emailVerified` required, 12-hour 2FA staff grants, server-side `staff(permission)` checks (`lib/auth.ts`); order numbers validated in `public/sw.js`; `referrer: 'same-origin'` in `app/layout.tsx`.
- **Accessibility / UI:** `lang="en"`, semantic landmarks, `aria-current="location"` on category pills, `aria-live` updates on cart/quantity/track/deals, `prefers-reduced-motion` honored, `aria-label` on icon buttons, `44px` primary buttons, focus-trapped Base UI drawers with `finalFocus` restore and swipe-to-dismiss.
- **CSS / Visual Design:** `color-scheme: light` / `dark`, `viewport-fit=cover` + safe-area insets, container query sizing on category cards, `@layer` usage, View Transition theme toggle.
- **Forms:** Real `<label htmlFor>` associations, `autoComplete="name|tel|street-address|one-time-code"`, `maxLength`, `type="submit"`, and `role="alert"` on errors.
- **PWA / Privacy:** Production SW with `updateViaCache: 'none'`, `navigationPreload`, cache pruning, public-only offline cache (no session/cart), `offline.html`, `shortcuts`, `display: 'standalone'`, zero third-party analytics/ad trackers, no blocking cookie/install popups.
- **JavaScript:** `useSyncExternalStore` for online state, proper listener cleanup, `requestIdleCallback` with `setTimeout` fallback, `crypto.randomUUID()`, no `eval`/`new Function`/`document.write`/`alert()`/`prompt()`.

---

## Prior Performance Notes & Hardware Verification Still Open

- **Optional field telemetry:** `web-vitals` / `onINP` Long Animation Frames attribution was intentionally omitted because there is no analytics endpoint yet.
- **Device / network checks to test on real hardware:**
  - Real cellular 3G/4G LCP improvement from responsive AVIF hero images (`634215c`).
  - `Save-Data` / `2g`/`3g` runtime preload gating (`navigator.connection`).
  - iPhone Safari 26+ red status bar tinting & standalone PWA icon contrast (`585ac55`).
  - Keyboard traversal and paint savings across `#testimonials` and `#contact-section` with `content-visibility: auto`.
  - WebP fallback path with AVIF disabled.
