# Restaurant delivery

Next.js App Router, Tailwind CSS v4, shadcn Base UI, Better Auth, PostgreSQL and Drizzle 1.0 RC. Orders are for home delivery with cash payment. `/` contains the menu, `/checkout` collects delivery details, `/track` shows public status, `/account` shows customer history and `/admin` manages the store.

## Setup

Use Node 26 and Bun 1.5 or later. Run `bun install --frozen-lockfile`. Set these server-side variables in the host environment or Vercel project settings. Use separate credentials and databases for development, preview and production.

| Name | Value |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. Use the provider's pooled endpoint with TLS on Vercel. Use the direct endpoint when running migrations if required by the provider. |
| `BETTER_AUTH_URL` | Exact public origin, e.g. `http://localhost:3000` locally. |
| `BETTER_AUTH_SECRET` | A stable, private random secret of at least 32 bytes. It also protects authenticator secrets. Replacing it requires a factor recovery plan. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google web OAuth credentials. Register `<BETTER_AUTH_URL>/api/auth/callback/google` as an authorized redirect URI. Enable external sign-in for public customers. |
| `CLOUDINARY_URL` | Cloudinary server connection URL from the Cloudinary console. Required to upload new photos. |
| `SUPER_ADMIN_EMAIL` | Seed-time only. Set this to the verified Google address of the single owner. Leave unset to create no owner. |

With the target database selected, run:

```sh
bun run db:migrate
bun run db:seed
bun run dev
```

The seed is repeatable. It preserves menu edits and store settings. To assign the first owner later, set `SUPER_ADMIN_EMAIL` and rerun the seed. The database enforces at most one owner. A different address cannot replace an existing owner through the app or seed.

Without `DATABASE_URL`, the app shows a read-only sample store. With a database, apply the migration and seed before visiting. Orders start closed. **Review all sample PKR prices** and delivery fees before enabling orders in Settings. Four market-price dishes require a fixed price to become orderable. Changing the currency label does not convert prices. The size options price small at 75% and large at 150% of regular. Cheese is an optional per-item surcharge.

## Installed app and order alerts

Run `bun run icons:generate` to regenerate the icons and Apple launch images. Service workers require a production build on HTTPS or localhost. The offline menu stores public prices and thumbnails of loaded dishes. Ordering and live tracking require a connection.

For optional Web Push, apply `bun run db:migrate` and generate a separate key pair per environment with `bunx web-push generate-vapid-keys`. Save `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` (a monitored `mailto:` address) in the server environment and redeploy. Never commit the private key. Keep the pair stable across deployments.

Customers can enable or disable alerts per active order on `/track`. On iOS, open the installed Home Screen app first. Status changes send best-effort notifications via Google, Mozilla or Apple push services. Delivery or cancellation removes the order's subscriptions. Badge counts reflect outstanding notifications on supported platforms.

## Image previews

Admin uploads store a Base64 ThumbHash alongside the Cloudinary URL in `dishes`. After `bun run db:migrate`, run `bun run images:backfill` once for an existing catalog. It skips populated hashes and empty images, reuses the bundled menu hashes, and fetches other photos from Cloudinary only when needed. New seeds include hashes.

In **Admin → Settings → Home delivery background**, upload a JPG, PNG or WebP up to 3 MB or restore the bundled photo. The `store.deliveryPhoto` column holds the Cloudinary URL and ThumbHash together. The loading preview and frosted panel share that hash, so there is no separate blur upload.

Run `bun run images:generate` when replacing bundled photos or updating the sample menu. Commit both `lib/*-previews.json` files. The logo and authentication QR code intentionally load without a preview.

## Sign-in and orders

- Google sign-in is optional. Guest carts live in browser storage. Signing in merges them with the account cart in PostgreSQL. Only orders placed while signed in enter account history.
- Public tracking accepts a random order number and returns only the delivery status. The dashboard and tracking view refresh every 20 seconds while visible.
- The owner manages roles under Users & roles. Assign an email before or after the person signs in. Customer removes dashboard access. Manager can manage orders and the catalog. Kitchen can view and update orders. Custom roles can combine order, menu and settings permissions.
- Dashboard users must enroll an authenticator app and verify each session. Verification expires after 12 hours. There is no self-service authenticator reset; recovery requires a trusted database operator to verify identity and revoke the affected sessions and factor.
- Orders progress from Received to Preparing, Out for delivery and Delivered. Staff can cancel open orders. Manual orders use a separate cart.

## Deployment and checks

Use the Next.js preset on Vercel. Set the variables for the correct environment, apply the database commands from a trusted shell, then deploy. Migrations and seeding never run automatically during builds. Use `bun run db:generate` after schema changes and review generated SQL before applying it.

Run `bun lint`, `bun run typecheck` and `bun run build` before release.
