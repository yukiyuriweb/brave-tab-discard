// Placeholder for a tab opened in the background. The real URL follows "#".
// Shows the page's address and favicon in the tab strip, and replaces itself
// with the real page once the tab becomes the active tab.

const url = location.hash.slice(1);

if (/^https?:/.test(url)) {
  document.title = url.replace(/^https?:\/\/(www\.)?/, "");
  document.getElementById("icon").href =
    `/_favicon/?pageUrl=${encodeURIComponent(url)}&size=32`;

  chrome.tabs.getCurrent().then((tab) => {
    if (tab.active) {
      location.replace(url);
      return;
    }
    chrome.tabs.onActivated.addListener(({ tabId }) => {
      if (tabId === tab.id) location.replace(url);
    });
  });
}
