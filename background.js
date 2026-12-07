// Discards tabs other than the active one in each window, either all at once
// from the toolbar button or automatically once a tab has gone unviewed for
// the configured number of minutes. Tabs playing audio are kept.
// Discarded tabs reload when clicked.

const DEFAULT_MINUTES = 10;

async function discardTabs(shouldDiscard) {
  const tabs = await chrome.tabs.query({ active: false, discarded: false });
  let count = 0;
  for (const tab of tabs) {
    if (tab.audible || !shouldDiscard(tab)) continue;
    try {
      if (await chrome.tabs.discard(tab.id)) count++;
    } catch {
      // Skip tabs that can't be discarded, such as brave:// pages and tabs still loading
    }
  }
  return count;
}

chrome.action.onClicked.addListener(async () => {
  const count = await discardTabs(() => true);
  await chrome.action.setBadgeText({ text: String(count) });
  setTimeout(() => chrome.action.setBadgeText({ text: "" }), 3000);
});

// The alarm wakes the service worker every minute; 0 minutes turns auto-discard off.
chrome.alarms.onAlarm.addListener(async () => {
  const { minutes } = await chrome.storage.sync.get({ minutes: DEFAULT_MINUTES });
  if (minutes <= 0) return;
  const cutoff = Date.now() - minutes * 60_000;
  await discardTabs((tab) => tab.lastAccessed !== undefined && tab.lastAccessed < cutoff);
});

chrome.alarms.get("auto-discard").then((alarm) => {
  if (!alarm) chrome.alarms.create("auto-discard", { periodInMinutes: 1 });
});

// New tabs with no opener tab, such as those from "Open all bookmarks" or a
// middle-clicked bookmark, get a placeholder page instead of loading. The
// placeholder switches to the real page when its tab is the active one, so a
// tab that is shown loads right away. Whether a tab is active is left to the
// placeholder: "Open all" can open every tab in the foreground, making each one
// active for a moment. Tabs opened from links keep their opener and load as
// usual. Restored tabs ("unloaded") are left alone so their history is kept.
// Tabs reopened with Cmd+Shift+T or duplicated may still get the placeholder;
// they open in the foreground and load at once, but the page can then appear
// twice in their back history. This is accepted to avoid extra permissions.
chrome.tabs.onCreated.addListener((tab) => {
  const url = tab.pendingUrl || tab.url || "";
  if (tab.openerTabId !== undefined || tab.status === "unloaded") return;
  if (!/^https?:/.test(url)) return;
  chrome.tabs
    .update(tab.id, { url: chrome.runtime.getURL("lazy.html") + "#" + url })
    .catch(() => {}); // The tab may already be closed
});
