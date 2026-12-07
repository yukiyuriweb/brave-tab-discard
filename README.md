# Discard Inactive Tabs

A browser extension that keeps tabs opened in the background from bookmarks from loading until you view them, discards tabs you haven't viewed for a while, and discards every tab except the active one in each window when you click its toolbar button. Discarded tabs stay in the tab strip and reload when you click them.

Made for Brave, and works in any Chromium-based browser (Chrome, Edge, Vivaldi and others).

## Why

Brave's Memory Saver discards tabs you haven't used for a while, but even on its most aggressive setting it does not do it right away. The usual workaround is to force-quit renderer processes in Activity Monitor, which has two problems:

- You can't tell which renderer belongs to which tab, so you can kill the tab you are looking at.
- Killed tabs show a crash page, and anything you were typing is lost.

This extension calls `chrome.tabs.discard`, the same mechanism Memory Saver uses, on a schedule you choose or right away from the toolbar button. The browser does the discarding itself, so the active tab is never touched and discarded tabs do not crash.

## What it does

### Tabs opened from bookmarks wait until you view them

Opening 150 bookmarks at once with “Open all” makes the browser load all 150 pages in parallel, and it can use tens of gigabytes of memory even though you can only look at one tab. With this extension, a new tab without an opener tab, such as one from “Open all bookmarks” or a middle-clicked bookmark, shows a lightweight placeholder instead of loading. The placeholder shows the page's address and favicon in the tab strip, and switches to the real page when its tab is the active one, so the tab you are looking at loads right away and the rest wait until you select them. This holds even when “Open all” opens every tab in the foreground. The placeholder is not kept in the tab's history, so Back does not return to it.

In a test that opened 150 popular sites in the background, the browser used 186 renderer processes and about 19 GB without the extension, and 4 renderer processes and about 1.2 GB with it.

Tabs opened from links (⌘-click, middle-click, `target="_blank"`) keep their opener and load as usual. Tabs restored when the browser starts are left alone.

Placeholders are pages of this extension. If you remove or turn off the extension, tabs still showing a placeholder cannot open; their address stays in the placeholder's URL after `#`.

### Discarding tabs

- Every minute, it discards tabs you haven't viewed for 10 minutes. Change the number of minutes, or set 0 to turn this off, in the extension's options (right-click the toolbar button → Options).
- Clicking the toolbar button discards every inactive tab at once.
- Tabs it keeps:
  - The active tab in each window
  - Tabs playing audio
  - Tabs the browser cannot discard, such as `brave://` or `chrome://` pages and tabs that are still loading
- After a click, the number of discarded tabs appears on the toolbar button for 3 seconds.
- It requests the `alarms` and `storage` permissions to run every minute and to remember the number of minutes, `tabs` to read the address of a newly opened tab, and `favicon` to show the page's favicon on the placeholder. The browser describes `tabs` as reading your browsing history; the extension does not store or send any address.
- Its strings are in English and Japanese, following the browser's language.

## Install

1. Open `brave://extensions` (`chrome://extensions` in Chrome).
2. Turn on Developer mode in the top-right corner.
3. Click “Load unpacked” and choose this folder.
4. Pin “Discard Inactive Tabs” to the toolbar from the puzzle-piece menu.

To use a keyboard shortcut, assign one at `brave://extensions/shortcuts`.

## Note

A renderer process can be shared by several tabs. Discarding some of them does not end the renderer while others still use it, so memory may drop less than it does when you kill renderers by hand.

## Files

| File | Contents |
|---|---|
| `manifest.json` | Extension definition (Manifest V3) |
| `background.js` | Placeholders for background tabs, automatic discarding and the toolbar button |
| `lazy.html`, `lazy.js` | Placeholder page that opens the real page when its tab is selected |
| `options.html`, `options.js` | Options page (minutes before a tab is discarded) |
| `_locales/` | English and Japanese strings |
| `icons/` | Icons (16, 32, 48 and 128 px) |
| `make-icons.swift` | Script that generates the icons (macOS) |

To regenerate the icons:

```sh
swift make-icons.swift
```

## License

[MIT](LICENSE)
