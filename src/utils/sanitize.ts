const FORBIDDEN_CHARS = /[<>:"/\\|?*\x00-\x1f]/g;

export function sanitizeFilename(name: string, maxLen: number = 120): string {
  let s = name;

  // Remove forbidden characters (Windows/macOS)
  s = s.replace(FORBIDDEN_CHARS, "");

  // Collapse multiple spaces/whitespace into single space
  s = s.replace(/\s+/g, " ");

  // Trim whitespace
  s = s.trim();

  // Remove trailing dots and spaces (Windows issue)
  s = s.replace(/[. ]+$/, "");

  // Truncate to maxLen
  if (s.length > maxLen) {
    s = s.substring(0, maxLen).trim().replace(/[. ]+$/, "");
  }

  // If nothing left, fallback
  if (s.length === 0) {
    s = "download";
  }

  return s;
}

export function extractExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  if (lastDot <= 0) return "";
  return filename.substring(lastDot + 1).toLowerCase();
}

export function extractHostname(url: string): string {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}
