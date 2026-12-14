export const windowHasTabs = async (): Promise<chrome.tabs.Tab | undefined> => {
    const [tab] = await browser.tabs.query({ active: true, lastFocusedWindow: true })
    return tab
}