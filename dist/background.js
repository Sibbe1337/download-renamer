import { l as loadSettings } from './settings.js';

const FORBIDDEN_CHARS = /[<>:"/\\|?*\x00-\x1f]/g;
function sanitizeFilename(name, maxLen = 120) {
  let s = name;
  s = s.replace(FORBIDDEN_CHARS, "");
  s = s.replace(/\s+/g, " ");
  s = s.trim();
  s = s.replace(/[. ]+$/, "");
  if (s.length > maxLen) {
    s = s.substring(0, maxLen).trim().replace(/[. ]+$/, "");
  }
  if (s.length === 0) {
    s = "download";
  }
  return s;
}
function extractExtension(filename) {
  const lastDot = filename.lastIndexOf(".");
  if (lastDot <= 0) return "";
  return filename.substring(lastDot + 1).toLowerCase();
}
function extractHostname(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}

function applyTemplate(template, vars) {
  return template.replace(/\{date\}/g, vars.date).replace(/\{title\}/g, vars.title).replace(/\{hostname\}/g, vars.hostname).replace(/\{original\}/g, vars.original).replace(/\{ext\}/g, vars.ext);
}
function getDateString() {
  const now = /* @__PURE__ */ new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
function buildSuggestedFilename(downloadItem, settings, tabTitle) {
  const url = downloadItem.finalUrl || downloadItem.url || "";
  const originalFilename = downloadItem.filename ? downloadItem.filename.split(/[/\\]/).pop() || "download" : "download";
  const ext = extractExtension(originalFilename);
  const originalBase = ext ? originalFilename.substring(0, originalFilename.lastIndexOf(".")) : originalFilename;
  const hostname = extractHostname(url);
  let title = "";
  if (settings.includePageTitle && tabTitle && tabTitle.trim()) {
    title = tabTitle.trim();
  } else if (settings.useHostnameFallback) {
    title = hostname;
  } else {
    title = originalBase;
  }
  const vars = {
    date: getDateString(),
    title,
    hostname,
    original: originalBase,
    ext
  };
  let result = applyTemplate(settings.template, vars);
  if (!ext) {
    result = result.replace(/\.$/, "");
  }
  const lastDot = result.lastIndexOf(".");
  if (ext && lastDot > 0) {
    const base = result.substring(0, lastDot);
    const extension = result.substring(lastDot + 1);
    const sanitizedBase = sanitizeFilename(base, settings.maxFilenameLength);
    result = `${sanitizedBase}.${extension}`;
  } else {
    result = sanitizeFilename(result, settings.maxFilenameLength);
  }
  return result;
}

async function getTabTitle(tabId) {
  if (tabId < 0) return void 0;
  try {
    const hasPermission = await chrome.permissions.contains({
      permissions: ["tabs"]
    });
    if (!hasPermission) return void 0;
    const tab = await chrome.tabs.get(tabId);
    return tab?.title || void 0;
  } catch {
    return void 0;
  }
}
function shouldRename(filename, filterByFiletype, allowedFiletypes) {
  if (!filterByFiletype) return true;
  const ext = extractExtension(filename);
  if (!ext) return false;
  const allowed = allowedFiletypes.split(",").map((t) => t.trim().replace(/^\./, "").toLowerCase()).filter(Boolean);
  return allowed.includes(ext.toLowerCase());
}
chrome.downloads.onDeterminingFilename.addListener(
  (downloadItem, suggest) => {
    (async () => {
      try {
        const settings = await loadSettings();
        const originalFilename = downloadItem.filename || "download";
        if (!shouldRename(
          originalFilename,
          settings.filterByFiletype,
          settings.allowedFiletypes
        )) {
          suggest();
          return;
        }
        const tabTitle = await getTabTitle(downloadItem.tabId ?? -1);
        const newFilename = buildSuggestedFilename(
          downloadItem,
          settings,
          tabTitle
        );
        suggest({
          filename: newFilename,
          conflictAction: "uniquify"
        });
      } catch (e) {
        console.error("[DownloadRenamer] Error renaming:", e);
        suggest();
      }
    })();
    return true;
  }
);
console.log("[DownloadRenamer] Service worker loaded.");
