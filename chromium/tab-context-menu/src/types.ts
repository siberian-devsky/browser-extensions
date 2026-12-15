export type Menu = {
    width: number,
    height: number,
};

export interface Nav {
    up: number;
    down: number; 
}

export type ResultData = {
    result: chrome.tabs.Tab | undefined,
    message: string
}

export type Config = {
    debug: boolean
}