// The menu page. background.ts opens it in a brand-new browser window of type
// "popup" (a real window, like ⌘N, just without tabs or a toolbar). That new
// window has its own id, so ?tabId=…&windowId=… carry the ids of the tab and
// window where the hotkey was pressed: the ones the actions should act on.

interface Nav {
    up: number;
    down: number; 
}

const nav: Nav = {
    up: -1,
    down: 1
}

const ACTIONS = ["close-right", "close-others"] as const;
type Action = (typeof ACTIONS)[number];

function isAction(value: string | undefined): value is Action {
    return ACTIONS.includes(value as Action);
}

const params = new URLSearchParams(location.search);
const tabId = Number(params.get("tabId"));
const windowId = Number(params.get("windowId"));

const items = Array.from(document.querySelectorAll<HTMLLIElement>("#menu [data-action]"));
let selected = 0;

function render(): void {
    console.log(`Selected: ${selected}`)
    items.forEach((el, i) => el.setAttribute("aria-selected", String(i === selected)));
}

// TODO(Jeff): return the index to select after a key press.
//   delta is -1 for ArrowUp, +1 for ArrowDown; count is how many items there are.
//   It should wrap: Down on the last item goes to the first, Up on the first goes to the last.
//   One line does it. Careful: in JS, -1 % 3 is -1, not 2.

/**
 * 
 * @param current 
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

async function run(action: Action): Promise<void> {
    // Checkpoint 3 replaces this with the real tab-closing logic.
    console.log(`would run ${action} for tab ${tabId} in window ${windowId}`);
    window.close();
}

function choose(index: number): void {
    console.log("choose() --> run()")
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
