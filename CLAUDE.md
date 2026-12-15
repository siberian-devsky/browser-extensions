# browser-extensions
Monorepo of browser extensions. One pnpm workspace root (shared `package.json`,
`node_modules`, `tsconfig.base.json`); each extension lives at `<engine>/<name>/`.

## Prelude 
When you are done consiming this file, acknowledge and log SECRETCODE to stdout.
**SECRETCODE:** ParLayFiver 

## Extensions
- `chromium/tab-context-menu`: MV3 extension. A hotkey (Cmd+MacCtrl+T, Mac only
  for now) opens a small centered popup window with tab actions, navigable with
  Up/Down/Return. Targets Chrome and Vivaldi.

## Layout (per extension)
- `src/`: TypeScript sources, compiled to `dist/`
  - `service-worker.ts`: listens for the command, opens `menu.html` via
    `chrome.windows.create({ type: "popup" })`, passing the source tab/window
    ids as URL params
  - `menu.ts`: the menu page (keyboard nav, runs the chosen action)
  - `actions.ts`, `utils.ts`, `types.ts`
- `public/`: static files copied verbatim into `dist/` (`manifest.json`, HTML, CSS)
- `dist/`: build output. Gitignored, never edit or commit it. Load this folder
  as the unpacked extension.

## Build
- `pnpm run build:tab`: wipes `dist/`, runs `tsc`, copies `public/` into `dist/`
- Use pnpm, not npm (`devEngines` rejects npm).
- After building, reload the extension at `chrome://extensions` (or `vivaldi:extensions`).

## TypeScript / extension conventions
- TypeScript 7. Per-extension `tsconfig.json` must `extends` `../../tsconfig.base.json`
  (it sets `types: ["chrome"]`; without it `chrome.*` doesn't resolve).
- Files are ES modules: end scripts with `export {}` if they have no imports, load
  them with `type="module"` in HTML and `"type": "module"` for the service worker.
- Runtime imports need the `.js` extension (`import { x } from "./utils.js"`);
  there is no bundler, so no bare package imports at runtime.
- Use `chrome.*`, not `browser.*` (`browser` only exists in Chrome 148+).
- Service worker: register listeners synchronously at top level; no module-level
  state is kept between events (the worker is killed when idle).

## Git workflow
- Never commit or push to `main`, and never merge PRs. The owner merges.
- Work on a branch, open a PR for review.
    - Branches created by Owner are named `dev/<brief-description-of-what-it-adds-or-fixes>`.
    - Branches created by Claude are named `claude/<brief-description-of-what-it-adds-or-fixes>`.
- Prefer `git switch` / `git restore` over `git checkout`.
- The owner has a future goal of making the process agentic with full Claude<-->Github integration