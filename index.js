const urlInput = document.getElementById("urlInput");
const addBtn = document.getElementById("addBtn");
const blockedList = document.getElementById("blockedList");
const toggleBlock = document.getElementById("toggleBlock");

chrome.storage.local.get(["blockedSites", "blockingEnabled"], (data) => {
  const blockedSites = data.blockedSites || [];
  const enabled = data.blockingEnabled || false;

  toggleBlock.checked = enabled;
  renderBlockedSites(blockedSites);
});


function renderBlockedSites(sites) {
  blockedList.innerHTML = "";
  sites.forEach((site, index) => {
    const li = document.createElement("li");
    li.textContent = site + " ";
    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.style.marginLeft = "10px";
    removeBtn.onclick = () => removeSite(index);
    li.appendChild(removeBtn);
    blockedList.appendChild(li);
  });
}

addBtn.addEventListener("click", () => {
  const site = urlInput.value.trim();
  if (!site) return alert("Please enter a website URL.");

  chrome.storage.local.get("blockedSites", (data) => {
    let blockedSites = data.blockedSites || [];
    if (!blockedSites.includes(site)) {
      blockedSites.push(site);
      chrome.storage.local.set({ blockedSites }, () => {
        renderBlockedSites(blockedSites);
        urlInput.value = "";
      });
    } else {
      alert("Site already blocked.");
    }
  });
});

function removeSite(index) {
  chrome.storage.local.get("blockedSites", (data) => {
    let blockedSites = data.blockedSites || [];
    blockedSites.splice(index, 1);
    chrome.storage.local.set({ blockedSites }, () => {
      renderBlockedSites(blockedSites);
    });
  });
}

toggleBlock.addEventListener("change", () => {
  chrome.storage.local.set({ blockingEnabled: toggleBlock.checked });
});
