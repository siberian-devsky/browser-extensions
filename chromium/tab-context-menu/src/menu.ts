// The menu page. background.ts opens it in a brand-new browser window of type
// "popup" (a real window, like ⌘N, just without tabs or a toolbar). That new
// window has its own id, so ?tabId=…&windowId=… carry the ids of the tab and
// window where the hotkey was pressed: the ones the actions should act on.

import { isAction, runAction, type Action } from "./actions.js";
import type { Nav } from "./types";

const nav: Nav = {
    up: -1,
    down: 1
}

const params = new URLSearchParams(location.search);
const tabId = Number(params.get("tabId"));
const windowId = Number(params.get("windowId"));

const items = Array.from(document.querySelectorAll<HTMLLIElement>("#menu [data-action]"));
let selected = 0;

/**
 * Apply selected attr so css can highlight the selected item
 */
function render(): void {
    console.log(`Selected: ${selected}`)
    items.forEach((el, i) => el.setAttribute("aria-selected", String(i === selected)));
}

/**
 * Navigation control
 * 
 * @param current current selection
 * @param navDir nav up = -1; nav down = +1
 * @param end end index of the menu items array
 * @returns number
 */
function nextIndex(current: number, navDir: number, end: number): number {
    if (navDir === nav.up && current === 0) {
        return end
    } else if (navDir === nav.down && current === end) {
        return 0
    } else return current + navDir
}

/**
 * Run the selected action
 * 
 * @param action tab action associated with the selecteed item
 */
async function run(action: Action): Promise<void> {
    try {
        await runAction(action, tabId);
    } catch (err) {
        // e.g. the source tab was closed while the menu was open
        console.error(`${action} failed for tab ${tabId}:`, err);
    } finally {
        window.close();
    }
}

/**
 * Query the selected item for its acton data and sent to run()
 * 
 * @param index manu item index
 */
function choose(index: number): void {
    const action = items[index]?.dataset["action"];
    if (isAction(action)) void run(action);
}

const lastMenuIndex = items.length - 1
document.addEventListener("keydown", (e) => {
    switch (e.key) {
        case "ArrowDown":
            selected = nextIndex(selected, +1, lastMenuIndex);
            break;
        case "ArrowUp":
            selected = nextIndex(selected, -1, lastMenuIndex);
            break;
        case "Enter":
            choose(selected);
            break;
        case "Escape":
            window.close();
            break;
        default:
            return; // let every other key behave normally
    }
    e.preventDefault();
    render();
});

items.forEach((el, i) => {
    el.addEventListener("mouseenter", () => {
        selected = i;
        render();
    });
    el.addEventListener("click", () => choose(i));
});

// Click anywhere outside the menu window and it goes away, like a real context menu.
window.addEventListener("blur", () => window.close());

render();

export {};
