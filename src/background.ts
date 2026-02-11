import { loadSettings } from "./utils/settings.js";
import { buildSuggestedFilename } from "./utils/template.js";
import { extractExtension } from "./utils/sanitize.js";

async function getTabTitle(tabId: number): Promise<string | undefined> {
  if (tabId < 0) return undefined;

  try {
    // Check if we have the tabs permission
    const hasPermission = await chrome.permissions.contains({
      permissions: ["tabs"],
    });
    if (!hasPermission) return undefined;

    const tab = await chrome.tabs.get(tabId);
    return tab?.title || undefined;
  } catch {
    return undefined;
  }
}

function shouldRename(
  filename: string,
  filterByFiletype: boolean,
  allowedFiletypes: string
): boolean {
  if (!filterByFiletype) return true;

  const ext = extractExtension(filename);
  if (!ext) return false;

  const allowed = allowedFiletypes
    .split(",")
    .map((t) => t.trim().replace(/^\./, "").toLowerCase())
    .filter(Boolean);

  return allowed.includes(ext.toLowerCase());
}

chrome.downloads.onDeterminingFilename.addListener(
  (
    downloadItem: chrome.downloads.DownloadItem,
    suggest: (suggestion?: chrome.downloads.DownloadFilenameSuggestion) => void
  ) => {
    // Handle async inside the synchronous listener
    (async () => {
      try {
        const settings = await loadSettings();
        const originalFilename = downloadItem.filename || "download";

        if (
          !shouldRename(
            originalFilename,
            settings.filterByFiletype,
            settings.allowedFiletypes
          )
        ) {
          suggest();
          return;
        }

          const tabTitle = await getTabTitle((downloadItem as any).tabId ?? -1);
        const newFilename = buildSuggestedFilename(
          downloadItem,
          settings,
          tabTitle
        );

        suggest({
          filename: newFilename,
          conflictAction: "uniquify",
        });
      } catch (e) {
        console.error("[DownloadRenamer] Error renaming:", e);
        suggest();
      }
    })();

    // Return true to indicate we will call suggest asynchronously
    return true;
  }
);

console.log("[DownloadRenamer] Service worker loaded.");
