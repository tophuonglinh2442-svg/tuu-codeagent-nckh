// TUU-CodeAgent - service worker (Manifest V3)
// Bấm icon extension -> mở giao diện CodeAgent (app.html) trong một tab.
// Nếu tab CodeAgent đang mở thì chuyển tới tab đó thay vì mở thêm tab mới.

const APP_URL = chrome.runtime.getURL('app.html');
let appTabId = null;

chrome.action.onClicked.addListener(async () => {
  if (appTabId !== null) {
    try {
      const tab = await chrome.tabs.get(appTabId);
      await chrome.tabs.update(tab.id, { active: true });
      await chrome.windows.update(tab.windowId, { focused: true });
      return;
    } catch (error) {
      appTabId = null; // tab đã bị đóng
    }
  }

  const tab = await chrome.tabs.create({ url: APP_URL });
  appTabId = tab.id;
});

chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === appTabId) appTabId = null;
});
