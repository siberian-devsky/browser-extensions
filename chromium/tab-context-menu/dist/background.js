const MENU_WIDTH = 300;
const MENU_HEIGHT = 160;
chrome.commands.onCommand.addListener(async (command, tab) => {
    if (command !== "open-tab-ctx")
        return;
    if (!tab || tab.id === undefined)
        return;
    const win = await chrome.windows.get(tab.windowId);
    const left = Math.round((win.left ?? 0) + ((win.width ?? MENU_WIDTH) - MENU_WIDTH) / 2);
    const top = Math.round((win.top ?? 0) + ((win.height ?? MENU_HEIGHT) - MENU_HEIGHT) / 2);
    const params = new URLSearchParams({
        tabId: String(tab.id),
        windowId: String(tab.windowId),
    });
    await chrome.windows.create({
        url: chrome.runtime.getURL(`menu.html?${params}`),
        type: "popup",
        width: MENU_WIDTH,
        height: MENU_HEIGHT,
        left,
        top,
        focused: true,
    });
});
export {};
//# sourceMappingURL=background.js.map