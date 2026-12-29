# Base UI migration

2026-12-30. `components.json` now selects Base Nova and Lucide. `package.json` and `bun.lock` replace the Radix dependencies with `@base-ui/react`. The shared theme lives in `app/globals.css`. The calendar uses Lucide arrows and keeps React DayPicker. Embla continues to handle carousel scrolling.

The app and shared components have no remaining Radix imports or `asChild` calls. Lint, TypeScript and the production build passed. Browser checks covered dish options, search, cart, checkout, market prices and the reservation date and time controls.

0 wrappers remain on Radix.
