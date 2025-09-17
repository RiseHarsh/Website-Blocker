chrome.storage.local.get(["blockedSites", "blockingEnabled"], (data) => {
  if (!data.blockingEnabled) return;
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && ("blockingEnabled" in changes || "blockedSites" in changes)) {
    updateBlocking();
  }
});

function updateBlocking() {
  chrome.storage.local.get(["blockedSites", "blockingEnabled"], (data) => {
    if (data.blockingEnabled && data.blockedSites?.length) {
      const rules = data.blockedSites.map((site, index) => ({
        id: index + 1,
        priority: 1,
        action: { type: "block" },
        condition: {
          urlFilter: site,
          resourceTypes: ["main_frame"]
        }
      }));

      chrome.declarativeNetRequest.getDynamicRules((currentRules) => {
        const currentRuleIds = currentRules.map(rule => rule.id);

        chrome.declarativeNetRequest.updateDynamicRules({
          removeRuleIds: currentRuleIds,
          addRules: rules
        }, () => {
          if (chrome.runtime.lastError) {
            console.error("Error updating rules:", chrome.runtime.lastError);
          } else {
            console.log("Updated blocking rules:", rules);
          }
        });
      });
    } else {
      chrome.declarativeNetRequest.getDynamicRules((currentRules) => {
        const currentRuleIds = currentRules.map(rule => rule.id);
        if (currentRuleIds.length > 0) {
          chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: currentRuleIds
          }, () => {
            console.log("Removed all blocking rules");
          });
        }
      });
    }
  });
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && ("blockingEnabled" in changes || "blockedSites" in changes)) {
    updateBlocking();
  }
});

updateBlocking();

