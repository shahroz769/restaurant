# Design & Layout Audit

- **Repository:** `shahroz769/restaurant`
- **Commit audited:** `8d6061a`
- **Skills referenced:**
  - `emilkowalski/skills`: `emil-design-eng`, `mobile-native`, `ui-cheatsheet.md`
  - `jakubkrehel/skills`: `better-interface`, `better-layout`, `better-typography`, `better-ui`
- **Scope:** Storefront (`app/page.tsx`, `Hero`, `Marquee`, `CategoryCarousel`, `CategoriesNavigation`, `MenuCategory`, `DishDescription`, `Deals`, `Testimonials`, `DeliverySection`, `Footer`, `Navbar`), drawers (`OrderDrawer`, `DishOptions`, `CartSheet`), subpages (`/checkout`, `/track`, `/account`, `/verify`, `/privacy`), and shared UI tokens (`app/globals.css`, `Button`, `Input`, `Textarea`, `Badge`, `SectionHeader`). Admin views other than `AddDish` in `app/admin/create.tsx:38` were not audited.

---

## High Severity

- [x] **1. Menu card cart icon → plus icon** *(Requested / UI Polish)*
  - **Where:** `features/dining/components/menu-category.tsx:93-104`, `features/order/add-dish.tsx:298-309`
  - **Before:** Inline shopping-cart `<svg>` path (`strokeWidth={2}`) duplicated in both files.
  - **After:** Replace with a crisp `+` `<svg>` (`M12 5v14M5 12h14`, `strokeWidth={2.5}`, `currentColor`) in both components.
  - **Why:** Requested change; matches `better-ui` standalone-icon stroke (`2.5px`) and keeps storefront + admin `AddDish` consistent.

- [x] **2. iOS input zoom on mobile Safari** *(Typography / Mobile Native)*
  - **Where:** `app/track/page.tsx:131`, `app/globals.css:29-38`
  - **Before:** `text-sm` (`14px`) unconditionally on `/track` input; `16px` guard only runs in `display-mode: standalone`.
  - **After:** Change `/track` input to `text-base md:text-sm` and move the `pointer: coarse` `font-size: max(1rem, 16px)` rule outside `display-mode: standalone`.
  - **Why:** Regular mobile Safari zooms the page when focusing `< 16px` inputs and does not zoom back out (`mobile-native §4`, `better-typography`).

- [x] **3. Floating `ThemeToggle` overlap on mobile subpages** *(Layout)*
  - **Where:** `app/account/page.tsx:176`, `features/order/checkout.tsx:200`, `components/Navbar.tsx:293`
  - **Before:** `pt-6` (`24px`) on mobile signed-in `/account` and `/checkout` while floating `ThemeToggle` occupies `top: 12px` to `56px`.
  - **After:** Use `pt-14 md:pt-12` (matching `/track` and `/privacy`) or reserve space cleanly in the header.
  - **Why:** Prevents the mobile top-right `ThemeToggle` from colliding with the signed-in account card / `Sign out` area.

- [x] **4. Anchor scroll offset too small for sticky category bar** *(Layout)*
  - **Where:** `features/dining/components/menu-category.tsx:12`, `app/globals.css:46`
  - **Before:** Category headings use `scroll-mt-20` (`80px`) while sticky pill bar `--strip-height` is `5.5rem` (`88px` + safe area).
  - **After:** Add `scroll-padding-block-start: calc(5.5rem + env(safe-area-inset-top))` on `html` and align `scroll-mt-[calc(5.75rem+env(safe-area-inset-top))]`.
  - **Why:** Jumping to a category on mobile currently lands with its top edge tucked under the sticky nav bar (`better-layout`).

- [x] **5. Menu card non-concentric radius & uneven inset** *(UI Polish / Layout)*
  - **Where:** `features/dining/components/menu-category.tsx:36-38`
  - **Before:** Outer `rounded-2xl` (`16px`) + uneven `my-2.5 ml-2.5` (`10px`) / `pr-3` (`12px`) + inner photo `rounded-xl` (`12px`).
  - **After:** Outer `rounded-[20px]` (`20px`) + `p-2 pe-3` (`8px` around photo, `12px` trailing edge) + inner `rounded-xl` (`12px`), image `size-[calc(var(--card-height)-16px)]`.
  - **Why:** Fixes concentric corner math (`12px + 8px = 20px`), eliminates pinching corners, makes photo inset symmetric, and gives `+4px` photo size.

- [x] **6. Menu card vertical squeeze inside fixed `--card-height`** *(Layout / Typography)*
  - **Where:** `app/globals.css:301-315`, `features/dining/components/menu-category.tsx:62-84`, `features/dining/components/dish-description.tsx:95`
  - **Before:** `--card-height: 9rem` (`144px`) holds 2-line title (`40px`) + `4px` + 2-line desc (`38.5px`) + `4px` + `44px` button = `130.5px` (only `6.75px` vertical clearance); `leading-5 sm:leading-6` and `leading-snug`.
  - **After:** Raise `--card-height` to `9.5rem` (`152px`) mobile / `10.5rem` (`168px`) `>= 40rem`, use unitless `leading-[1.2]` on `h3` and `leading-[1.4]` on description.
  - **Why:** Gives text comfortable top/bottom clearance inside cards and meets the `>= 1.4` unitless line-height rule for multi-line descriptions (`better-typography`).

---

## Medium Severity

- [x] **7. Sub-12px micro-text** *(Typography)*
  - **Where:** `features/home/components/hero.module.css:65,202`, `features/order/cart.tsx:456`, `features/dining/components/menu-category.tsx:56`
  - **Before:** Hero kicker `0.625rem`/`0.6rem` (`9.6px`), cart count `text-[10px]`, menu badge `text-[11px]`.
  - **After:** Raise kicker floor to `0.75rem` (`12px`), cart count to `text-[11px]` (`min-w-[18px] h-[18px] leading-none inline-flex items-center justify-center`), menu badge to `text-xs` (`12px`).
  - **Why:** Below the `12px` legibility floor (`better-typography`); fixes cramped mobile kicker and cart pill.

- [x] **8. Missing `tabular-nums` on numeric prices & counters** *(Typography)*
  - **Where:** `features/dining/components/menu-category.tsx:81`, `features/home/components/deals.tsx:69`, `features/home/components/hero.tsx:253`, `features/order/cart.tsx:456`, `features/order/checkout.tsx:353`, `components/Navbar.tsx:68`, `features/dining/components/category-carousel.tsx:103`
  - **Before:** Prices, counts, and hero slide total use proportional digits.
  - **After:** Add `tabular-nums` to all numeric prices and counters (matching `add-dish.tsx:123` and `cart.tsx:344`).
  - **Why:** Prevents horizontal jitter when quantities/prices/counts update (`ui-cheatsheet`, `better-typography`).

- [x] **9. Inconsistent touch target sizes** *(Layout / Mobile Native)*
  - **Where:** `features/order/cart.tsx:365-389`, `features/order/checkout.tsx:203,377`, `features/dining/components/categories-navigation.tsx:220-274`
  - **Before:** Cart/checkout stepper & remove buttons `size-10` (`40px`, vs `size-11` in `add-dish.tsx`), checkout Back pill `py-1.5` (`~28px`, vs `min-h-11` on `/privacy`), category chevrons `size-8` (`32px`).
  - **After:** Standardize cart/checkout stepper & remove buttons to `size-11` (`44px`), checkout Back pill to `min-h-11`, and category chevrons to `size-9` (`36px` mobile track `2.25rem` → `2.5rem` `size-10` or `size-9`).
  - **Why:** Matches the `44px` tap target standard already used on menu card `+` and dish drawer steppers.

- [x] **10. Category carousel left edge misalignment** *(Layout)*
  - **Where:** `features/dining/components/category-carousel.tsx:60-72`
  - **Before:** `px-4 sm:px-6 md:px-8 lg:px-12` + `p-2` on each card shifts the first card `8px` further inward (`24px` mobile / `56px` desktop) than Menu headings (`16px` / `32px`).
  - **After:** Use `gap-3 px-4 md:gap-4 md:px-6 lg:px-8` on `<nav>` and remove `p-2` from the card `<Link>`.
  - **Why:** Aligns category cards cleanly onto the same shared leading edge as Menu category titles (`better-layout`).

- [x] **11. Deals card mobile padding & radius mismatch** *(Layout / UI Polish)*
  - **Where:** `features/home/components/deals.tsx:406-425`, `features/home/components/testimonials.tsx:41`
  - **Before:** Deals photo is `rounded-md` (`6px`) with no mobile horizontal padding (`flex-[0_0_100%]` touches viewport edges flush) and `px-8 sm:px-3` description; testimonial cards are `rounded-lg` (`8px`).
  - **After:** Deals: add `px-4 sm:px-2` on slide article, `rounded-2xl` on photo, `px-2 sm:px-3` on description. Testimonials: `rounded-2xl` on card.
  - **Why:** Unifies card corner radius across the storefront (`rounded-2xl`/`[20px]`/`3xl`) and stops Deals photos from colliding with mobile edges.

- [x] **12. Section header & display heading tracking** *(Typography)*
  - **Where:** `components/SectionHeader.tsx:12-14`, `features/home/components/delivery-section.tsx:59`, `features/order/checkout.tsx:213`, `app/track/page.tsx:48`, `app/account/page.tsx:97`, `app/verify/page.tsx:126`, `app/privacy/page.tsx:31`
  - **Before:** Eyebrow `- {sub} -` is `text-red-600 text-base` (mixed case); large `30px–48px` headings have `tracking: 0` (unlike `hero.module.css:79`) and no `leading-[1.1]`/`text-balance`.
  - **After:** Match subpage eyebrow (`text-xs font-semibold tracking-[0.08em] text-primary uppercase`); add `tracking-[-0.02em] leading-[1.1] text-balance` on display headings (`24px+`).
  - **Why:** Creates one cohesive display scale and kicker style across home + subpages (`better-typography`, `ui-cheatsheet`).

- [x] **13. Inconsistent badge, input & textarea radii** *(UI Polish)*
  - **Where:** `features/dining/components/menu-category.tsx:56`, `features/home/components/delivery-section.tsx:99`, `features/order/add-dish.tsx:182`
  - **Before:** Menu badge `rounded-md` vs dish drawer badge `rounded-full`; delivery input `h-11 rounded-lg` vs Checkout/Verify `h-12 rounded-xl`; dish notes textarea `rounded-xl` vs option tiles `rounded-2xl`.
  - **After:** Menu badge → `rounded-full`; delivery input → `h-12 rounded-xl`; dish notes textarea → `rounded-2xl`.
  - **Why:** One consistent radius per control role across surfaces (`better-ui`).

- [x] **14. Tap highlight & `:active` feedback gated too narrowly** *(Motion / Mobile Native)*
  - **Where:** `app/globals.css:39-42,427-442`, `components/ui/button.tsx:6`
  - **Before:** `-webkit-tap-highlight-color: transparent` only applies in `standalone` PWA mode; `scale: 0.96` `:active` only runs on `pointer: coarse` in 4 selectors; default CSS ease used instead of `--ease-out`.
  - **After:** Define `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` token; add `tap-highlight-color: transparent` + `select-none` on interactive buttons/links with `:active` feedback; apply `active:scale-[0.97]` across buttons (respecting `prefers-reduced-motion`).
  - **Why:** Eliminates gray browser tap flashes in regular mobile tabs and gives instant press feedback on both mobile and desktop (`emil-design-eng`, `mobile-native`).

---

## Low Severity

- [x] **15. Image edge outlines** *(UI Polish)*
  - **Where:** `features/dining/components/menu-category.tsx:39`, `features/order/cart.tsx:327`, `features/home/components/deals.tsx:409`
  - **Before:** Content photos have no edge ring against white `bg-card`.
  - **After:** Add `outline outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10`.
  - **Why:** Defines bright-edge food photos cleanly in both light and dark modes (`better-ui`).

- [x] **16. Optical icon-side padding** *(UI Polish)*
  - **Where:** `features/home/components/hero.module.css:98`, `features/order/checkout.tsx:203`, `app/privacy/page.tsx:16`, `app/account/page.tsx:281`
  - **Before:** Symmetric horizontal padding on text + icon pills (`px-4`, `1.6rem`).
  - **After:** Trim `2–4px` on the icon side (`ps-3 pe-4` for leading arrows, `ps-4 pe-3.5` for trailing arrows).
  - **Why:** Keeps icon-text buttons optically centered (`better-ui`).

- [x] **17. Vertical section spacing & privacy measure** *(Layout / Typography)*
  - **Where:** `features/dining/components/menu-category.tsx:125`, `app/page.tsx:30`, `features/home/components/deals.tsx:390`, `features/home/components/testimonials.tsx:30`, `app/privacy/page.tsx:37`
  - **Before:** Collapsing `my-6 md:my-8 lg:my-12` on menu sections; uneven `pb-10`/`pb-12`/`pb-16` with no `pt` on Deals/Testimonials; `/privacy` prose spans `max-w-2xl` (~78–82ch).
  - **After:** Use consistent `py-8 md:py-10` on home sections (and `py-6 md:py-8` per menu category); cap `/privacy` prose to `max-w-[65ch] text-[15px]`.
  - **Why:** Predictable vertical rhythm and `60–75ch` reading measure (`better-typography`, `better-layout`).

- [x] **18. Logical properties & forced-colors border** *(Layout / UI Polish)*
  - **Where:** `features/dining/components/menu-category.tsx:36-71`, `features/dining/components/dish-description.tsx:95`, `features/order/cart.tsx:387`, `components/ui/card.tsx:14`
  - **Before:** Physical `ml-2.5`/`pr-3`/`left-2`/`text-left`/`ml-auto`; `ring-1` cards lack transparent `border` fallback.
  - **After:** Switch to `ms`/`pe`/`start`/`text-start`/`ms-auto` and add `border border-transparent` alongside `ring-1` on cards.
  - **Why:** Clean RTL-ready properties and visible card edges in forced-colors mode (`better-layout`, `better-ui`).

- [x] **19. Category card title leading** *(Typography)*
  - **Where:** `features/dining/components/category-carousel.tsx:97`
  - **Before:** `leading-7` (`1.4`) on single-line truncated `text-xl` label.
  - **After:** Change to `leading-[1.2]` (unitless).
  - **Why:** Tighter optical spacing between divider bar, title, and product count.

---

## Verification Status

- **Completed:** Source audit of all listed components, CSS tokens, and skill rules.
- **Not verified yet (pre-edit):** Live visual checks at `320px`, `390px`, `1280px`, `200%` zoom, light/dark themes, and real iOS Safari (`input` zoom, tap flash, safe-area scroll offset).
