# Bait Al Ayawed

Use Node.js 26 LTS and Bun 1.5.0 or later. Run `bun install --frozen-lockfile` and `bun run dev`, then open [localhost:3000](http://localhost:3000).

- `bun lint` runs Bun's built-in linter.
- `bun check` checks TypeScript. On a fresh clone, run `bun run typecheck` to generate Next.js route types first.
- `bun fmt --check` checks formatting without writing files.
- `bun run build` creates the production build. Run `bun start` to serve it.
- `bun run update-menu` runs in `scripts/menu/` and regenerates `updatedMenuData.ts` from `menuData copy 2.ts` and `links.ts`. The dine-in page reads `features/dining/menu.ts`.

Next.js uses its own TypeScript dependency during builds. Development and production use Turbopack with the [native Rust React Compiler](https://nextjs.org/docs/app/api-reference/config/next-config-js/turbopackRustReactCompiler). This compiler is experimental and requires Turbopack.

## Structure

The App Router pages compose static sections from `features/home`, `features/dining` and `features/catering`. Menu records stay in the feature modules. The shared carousel accepts server-rendered slides and manages interaction in the browser. PhotoSwipe and the calendar load on demand.

The reservation form has no booking backend. Visitors must call the restaurant to confirm a table.
