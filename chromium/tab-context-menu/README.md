# Tab Context Menu

A Chromium extension (Chrome, Vivaldi) that gives you a keyboard shortcut for the
active tab's actions, the things you'd otherwise get by right-clicking the tab.

Press the hotkey and a small menu window opens centered over the current browser
window. Pick an action with the arrow keys and Return, or with the mouse.

## Status

| Piece | State |
| --- | --- |
| Hotkey opens a centered menu window | Done (Chrome and Vivaldi) |
| Keyboard and mouse navigation, Escape and click-away to dismiss | Done |
| Duplicate tab | Done |
| Close tabs to the right / left, close other tabs | On hold, see below and [#7](https://github.com/siberian-devsky/browser-extensions/issues/7) |

### Why the close actions are on hold

They must stay inside the current **Vivaldi workspace**, and extensions can't see
workspaces. Vivaldi keeps every workspace's tabs in one window, and `tab.index`
counts across all of them, so an index-based "close to the right" would close tabs
in other workspaces too. The workspace data lives behind Vivaldi's private
`vivaldi.*` APIs, which only its own UI can call. In Chrome, which has no hidden
tabs, closing by index within `windowId` would be correct.

## Usage

1. Build (see below) and load `chromium/tab-context-menu/dist/` as an unpacked
   extension (`chrome://extensions`, Developer mode, **Load unpacked**).
2. Press **⌘ + Ctrl + T** on a Mac. If the shortcut doesn't fire, check or
   reassign it at `chrome://extensions/shortcuts`; another extension or the
   browser may already own it.
3. In the menu:
   - **↑ / ↓** move the selection (it wraps around)
   - **Return** or click runs the selected action
   - **Escape**, or clicking anywhere outside the menu, closes it

Vivaldi notes: the hotkey fires there too, but Vivaldi sizes popup windows
differently from Chrome, so the menu can look a little off. Vivaldi also has its
own shortcut that toggles *all* keyboard shortcuts; if nothing responds, check
that one first.

## Build

From the repo root (the monorepo shares one `package.json` and `node_modules`):

```sh
pnpm install
pnpm run build:tab
```

That clears `dist/`, compiles `src/*.ts` into it with `tsc`, and copies everything
in `public/` (manifest, HTML, CSS, icons) next to it. `dist/` is git-ignored. Reload the
extension in `chrome://extensions` after each build.

## Layout

```
chromium/tab-context-menu/
├── public/              copied as-is into dist/
│   ├── manifest.json    MV3 manifest; declares the open-tab-ctx command
│   ├── menu.html        the menu: a role="listbox" of role="option" items
│   ├── menu.css
│   └── icons/
├── src/
│   ├── service-worker.ts  hotkey → open the menu window
│   ├── menu.ts            menu page: navigation, hands the action to the handler
│   ├── actions.ts         TabActionHandler: routes an action name to a method
│   ├── config.ts          debug flag (keeps the menu open for DevTools)
│   ├── types.ts
│   └── utils.ts
└── tsconfig.json        extends ../../tsconfig.base.json
```

## How it works

1. `manifest.json` declares a command, `open-tab-ctx`, with a suggested key.
2. `service-worker.ts` listens on `chrome.commands.onCommand`. It ignores windows
   without tabs (popups, DevTools), then opens `menu.html` with
   `chrome.windows.create({ type: "popup" })`, centered over the calling window.
3. The menu is a separate window with its own id, so the target tab's id is
   passed in the query string (`menu.html?tabId=…&windowId=…`).
4. `menu.ts` reads those params, handles keys and mouse, and passes the chosen
   item's `data-action` to `TabActionHandler.actionRouter()` in `actions.ts`,
   which calls the matching method and returns a `ResultData`.

### Debugging the menu

The menu closes when it loses focus, which also closes it the moment DevTools
takes focus. Set `debug: true` in `src/config.ts` to keep it open. A pre-commit
hook in `.githooks/` refuses to commit `debug: true`; enable it once with
`git config core.hooksPath .githooks`.

### Design decisions

- **A popup window, not a real context menu.** Extensions can't open the
  browser's own tab context menu, and the `contextMenus` API only adds items to
  menus the user opens with the mouse. A small popup window is the closest thing
  a hotkey can trigger.
- **The popup has a title bar.** Chromium gives extensions no way to hide it.
- **ARIA listbox.** `role="listbox"` and `role="option"` with `aria-selected`
  tell screen readers this is a list you choose from, and the CSS styles the
  selected item off `aria-selected` rather than a separate class.
- **Read fresh tab state when acting.** The ids in the URL are a snapshot from
  when the hotkey was pressed. Tabs can move between windows, and tab ids are
  assigned at creation, not by position. Actions should look the tab up again
  (`chrome.tabs.get`) and work from `tab.index` and its current `windowId`.

## Toolchain gotchas

- **TypeScript 7** (the native compiler) defaults `types` to `[]`, so `chrome.*`
  won't resolve unless the config lists `"types": ["chrome"]`. The base config
  does; this package's `tsconfig.json` must `extends` it.
- **VS Code** needs the TypeScript Native Preview extension to use TS 7 in the
  editor.
- The build emits ES modules, so the service worker is declared with
  `"type": "module"` and `menu.html` loads its script with
  `<script type="module">`.

## Ideas for later

- Resize the menu window to fit its items.
- An in-page overlay instead of a popup window (no title bar), falling back to
  the popup on pages where content scripts can't run, such as `chrome://` pages.
