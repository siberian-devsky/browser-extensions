"use strict";
const dupeBtn = document.querySelector("#duplicate");
let queryOptions = { active: true, currentWindow: true };
console.log(`extension loaded at: ${Date.now()}`);
if (dupeBtn) {
    dupeBtn.addEventListener('click', async () => {
        console.log(`event listener loaded at: ${Date.now()}`);
        try {
            const [tab] = await chrome.tabs.query(queryOptions) || undefined;
            if (tab && typeof (tab.id) === "number") {
                chrome.tabs.duplicate(tab.id);
            }
            else {
                alert("🚨 ERROR 🚨");
            }
        }
        catch (err) {
            alert("🚨 WORSE ERROR 🚨");
        }
    });
}
//# sourceMappingURL=popup.js.map