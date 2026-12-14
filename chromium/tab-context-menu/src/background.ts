import type { Menu } from "./schema";
import { windowHasTabs } from "./utils.js";

const menu: Menu = {
    width: 160,
    height: 300,
    hostTabId: 0,
    hostWinId: 0,
};

browser.commands.onCommand.addListener(async (command, tab) => {
    if (command !== "open-tab-ctx") return;
    if (!tab || tab.id === undefined) return;

    // punch out windows that have no tabs
    if (!await windowHasTabs()) {
        console.log("The Tab Context Menu extension requires active tabs.")
        return;
    }

    // fetch the window that called the extension
    const win = await browser.windows.get(tab.windowId);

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

    menu.hostTabId = tab.id;
    menu.hostWinId = tab.windowId;

    await browser.windows.create({
        url: browser.runtime.getURL(`menu.html?${params}`),
        type: "popup",
        width: menu.width,
        height: menu.height,
        left,
        top,
        focused: true,
    });
});

export {};
