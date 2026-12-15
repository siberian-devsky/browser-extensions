import { isTablessWindow } from "./utils.js";
import type { Menu } from "./types.js";

const menu: Menu = {
    width: 300,
    height: 160,
};

chrome.commands.onCommand.addListener(async (command, tab) => {
    if (command !== "open-tab-ctx") return;
    if (!tab || tab.id === undefined) return;
    
    // check if we are in a regular, tabbed window
    // e.g. not a popup or devtools
    if (await isTablessWindow()) {
        console.log('The tab context extension expects a window with tabs')
        return
    }

    // fetch the window that called the extension
    const win = await chrome.windows.get(tab.windowId);

    const left = Math.round(
        (win.left ?? 0) + ((win.width ?? menu.width) - menu.width) / 2,
    );
    const top = Math.round(
        (win.top ?? 0) + ((win.height ?? menu.height) - menu.height) / 2,
    );

    const params = new URLSearchParams({
        tabId: String(tab.id),
        windowId: String(tab.windowId),
    });

    await chrome.windows.create({
        url: chrome.runtime.getURL(`menu.html?${params}`),
        type: "popup",
        width: menu.width,
        height: menu.height,
        left,
        top,
        focused: true,
    });
});

export {};
