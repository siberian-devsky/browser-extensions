// What each menu item does. Kept apart from menu.ts so the tab-picking logic
// is a pure function (no chrome.* calls) that you can reason about on its own.

export const ACTIONS = [
    "close-right",
    "close-left",
    "close-others",
    "duplicate",
] as const;

export type Action = (typeof ACTIONS)[number];
type CloseAction = Exclude<Action, "duplicate">;

export function isAction(value: string | undefined): value is Action {
    return ACTIONS.includes(value as Action);
}

/** Tab ids, skipping tabs without one (devtools-style edge cases). */
function idsOf(tabs: chrome.tabs.Tab[]): number[] {
    return tabs.flatMap((t) => (t.id === undefined ? [] : [t.id]));
}

/**
 * Which tabs a close action should remove.
 *
 * Pinned tabs are never closed, matching Chrome's own tab context menu.
 * `index` is the tab's position in its window's tab strip, left to right from 0.
 *
 * @param action which close action was chosen
 * @param source the tab the hotkey was pressed on
 * @param tabs every tab in the source tab's window
 */
export function tabsToClose(
    action: CloseAction,
    source: chrome.tabs.Tab,
    tabs: chrome.tabs.Tab[],
): number[] {
    const closable = tabs.filter((t) => !t.pinned && t.id !== source.id);

    switch (action) {
        case "close-right":
            return idsOf(closable.filter((t) => t.index > source.index));

        case "close-left":
            // TODO(Jeff): the mirror image of close-right.
            return [];

        case "close-others":
            // TODO(Jeff): everything closable. Shortest of the three.
            return [];
    }
}

/**
 * Perform an action on the tab with id `tabId`.
 * Reads the tab fresh instead of trusting ids from when the hotkey was pressed:
 * the tab may have been moved to another window or position since.
 */
export async function runAction(action: Action, tabId: number): Promise<void> {
    if (action === "duplicate") {
        await chrome.tabs.duplicate(tabId);
        return;
    }

    const source = await chrome.tabs.get(tabId);
    const tabs = await chrome.tabs.query({ windowId: source.windowId });
    const ids = tabsToClose(action, source, tabs);

    // chrome.tabs.remove rejects an empty array, so skip the call when there's nothing to do.
    if (ids.length > 0) await chrome.tabs.remove(ids);
}
