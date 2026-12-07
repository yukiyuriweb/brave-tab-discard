// Placeholder for a tab opened in the background. The real URL follows "#".
// Shows the page's address and favicon in the tab strip, and replaces itself
// with the real page once the tab becomes the active tab.

const url = location.hash.slice(1);

if (/^https?:/.test(url)) {
  document.title = url.replace(/^https?:\/\/(www\.)?/, "");
  document.getElementById("icon").href =
    `/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32`;

  // Listen before asking for the tab, so an activation that happens while
  // getCurrent() is pending is not missed.
  const current = chrome.tabs.getCurrent();
  chrome.tabs.onActivated.addListener(async ({ tabId }) => {
    if (tabId === (await current)?.id) location.replace(url);
  });
  current.then((tab) => {
    if (tab?.active) location.replace(url);
  });
}
