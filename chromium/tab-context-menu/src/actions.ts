import type { ResultData } from "./types.js";

// tab actions live here
export class TabActionHandler {
    tabId: number;
    windowId: number;
    action: string;

    /**
     *
     * @param tabId the calling tab ID
     * @param windowId the calling window ID
     * @param action --> ./menu.ts:ACTIONS
     */
    constructor(tabId: number, windowId: number, action: string) {
        this.tabId = tabId;
        this.windowId = windowId;
        this.action = action;
    }

    async actionRouter() {
        switch (this.action) {
            case "duplicate":
                return this.duplicate()
            case "close-right":
                return this.closeRight()
            case "close-left":
                return this.closeLeft()
            case "close-others":
                return this.closeOthers()
            default:
                return { result: undefined, message: 'foo' } as ResultData
        }
    }

    private async closeLeft() {
        const currentTab = await this.getCurrentTab()
        const tabId = currentTab.id
        return { result: tabId, message: "left"} as ResultData
    }

    private async closeRight() {
        const currentTab = await this.getCurrentTab()
        const tabId = currentTab.id
        return { result: tabId, message: "right"} as ResultData
    }

    private async closeOthers() {
        const currentTab = await this.getCurrentTab()
        const tabId = currentTab.id
        return { result: tabId, message: "others"} as ResultData
    }

    private async duplicate() {
        const result = await chrome.tabs.duplicate(this.tabId);
        const message = result ? `Tab duplicated: ${result.title}` : 'Error'
        return { result: result, message: message }
    }

    private async getCurrentTab() {
        const currentTab = await chrome.tabs.get(this.tabId)
        return currentTab
    }
}
