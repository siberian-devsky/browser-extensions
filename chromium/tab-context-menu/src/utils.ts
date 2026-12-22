/**
 * Escape hatch - tabless windows are no use here
 * 
 * @returns boolean
 */
export async function isTablessWindow(): Promise<boolean> {
    const [tab] = await chrome.tabs.query({
        active: true,
        lastFocusedWindow: true,
    });
    return tab === undefined;
};
