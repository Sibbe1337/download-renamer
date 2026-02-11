import { Settings } from "./settings.js";
import { sanitizeFilename, extractExtension, extractHostname } from "./sanitize.js";

export interface TemplateVars {
  date: string;
  title: string;
  hostname: string;
  original: string;
  ext: string;
}

export function applyTemplate(template: string, vars: TemplateVars): string {
  return template
    .replace(/\{date\}/g, vars.date)
    .replace(/\{title\}/g, vars.title)
    .replace(/\{hostname\}/g, vars.hostname)
    .replace(/\{original\}/g, vars.original)
    .replace(/\{ext\}/g, vars.ext);
}

export function getDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function buildSuggestedFilename(
  downloadItem: chrome.downloads.DownloadItem,
  settings: Settings,
  tabTitle?: string
): string {
  const url = downloadItem.finalUrl || downloadItem.url || "";
  const originalFilename = downloadItem.filename
    ? downloadItem.filename.split(/[/\\]/).pop() || "download"
    : "download";

  const ext = extractExtension(originalFilename);
  const originalBase = ext
    ? originalFilename.substring(0, originalFilename.lastIndexOf("."))
    : originalFilename;

  const hostname = extractHostname(url);

  // Determine title
  let title = "";
  if (settings.includePageTitle && tabTitle && tabTitle.trim()) {
    title = tabTitle.trim();
  } else if (settings.useHostnameFallback) {
    title = hostname;
  } else {
    title = originalBase;
  }

  const vars: TemplateVars = {
    date: getDateString(),
    title,
    hostname,
    original: originalBase,
    ext,
  };

  let result = applyTemplate(settings.template, vars);

  // If template already ends with .{ext} and ext is empty, clean up trailing dot
  if (!ext) {
    result = result.replace(/\.$/, "");
  }

  // Sanitize the part before the extension
  // Split off the final .ext if present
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
