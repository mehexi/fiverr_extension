document.addEventListener("DOMContentLoaded", async () => {
  const { latestConversation } = await chrome.storage.local.get("latestConversation");
  const messagesDiv = document.getElementById("messages");
  if (!latestConversation) {
    messagesDiv.textContent = "No conversation data yet.";
    return;
  }

  const msgs = latestConversation.messages || [];
  messagesDiv.innerHTML = msgs
    .map(m => `<p><b>${m.sender}:</b> ${m.body}</p>`)
    .join('');
});
