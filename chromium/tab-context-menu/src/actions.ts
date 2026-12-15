import type { ResultData } from "./types.js";

// tab actions live here
export class TabActionHandler {
    tabId: number;
    windowId: number;
    action: string;

    constructor(tabId: number, windowId: number, action: string) {
        this.tabId = tabId;
        this.windowId = windowId;
        this.action = action;
    }

    async actionRouter() {
        switch (this.action) {
            case "duplicate":
                return this.duplicate()
            default:
                return { result: undefined, message: 'foo' } as ResultData
        }
    }

    private async duplicate() {
        const result = await chrome.tabs.duplicate(this.tabId);
        const message = result ? `Tab duplicated: ${result.title}` : 'Error'
        return { result: result, message: message }
    }
}
