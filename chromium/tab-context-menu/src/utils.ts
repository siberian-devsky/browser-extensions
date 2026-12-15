export async function isTablessWindow(): Promise<boolean> {
    const [tab] = await chrome.tabs.query({
        active: true,
        lastFocusedWindow: true,
    });
    return tab === undefined;
};