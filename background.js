chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("fetchAllConversations", { periodInMinutes: 1 });
});
console.log("background.js loaded")
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== "fetchAllConversations") return;

  const tabs = await chrome.tabs.query({ url: "https://www.fiverr.com/inbox*" });
  console.log("tabs")
  if (!tabs.length) return;

  for (const tab of tabs) {
    console.log("tabs", tab)
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const figures = Array.from(document.querySelectorAll('figure'));
        console.log("figures:", figures);
        const usernames = figures
          .map(f => f.getAttribute('title'))
          .filter(Boolean);
        console.log("usernames:", usernames);
        return usernames;
      }
    }, async (results) => {
      if (!results || !results[0] || !results[0].result) return;
      const usernames = results[0].result;

      for (const userName of usernames) {
        const apiUrl = `https://www.fiverr.com/inbox/contacts/${userName}/conversation`;

        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          args: [apiUrl, userName],
          func: async (url, user) => {
            try {
              const res = await fetch(url, { credentials: "include" });
              const data = await res.json();
              // Save per user
              const storageData = {};
              storageData[user] = data;
              await chrome.storage.local.set(storageData);
            } catch (err) {
              console.error("Fetch failed for user:", user, err);
            }
          }
        });
      }
    });
  }
});
