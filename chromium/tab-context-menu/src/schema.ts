import * as z from "zod";

const Menu = z.object({
    width: z.number(),
    height: z.number(),
    hostWinId: z.number(),
    hostTabId: z.number(),
});

console.log(`Bulding schema...${Date.now()}`);

export type Menu = z.infer<typeof Menu>;

// windows.getLastFocused
// {
//     alwaysOnTop: false;
//     focused: true;
//     height: 923;
//     id: 187502950;
//     incognito: false;
//     left: 596;
//     state: "normal";
//     top: 33;
//     type: "devtools";
//     width: 874;
// }
