# DownloadRenamer

Chrome extension (Manifest V3) that auto-renames downloaded files to a consistent format based on date + page title (with hostname fallback).

**No data collected. No external requests. No analytics.**

## Example

A PDF downloaded from Stripe Dashboard becomes:

```
2026-02-11 - Stripe Dashboard.pdf
```

## Naming Format

Default template: `{date} - {title}.{ext}`

Available tokens:
| Token | Description |
|---|---|
| `{date}` | Current date `YYYY-MM-DD` |
| `{title}` | Page title (or hostname fallback) |
| `{hostname}` | Hostname from download URL |
| `{original}` | Original filename (without extension) |
| `{ext}` | File extension |

## Installation

### Build from source

```bash
npm install
npm run build
```

### Load in Chrome

1. Open `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `dist/` folder

### Grant optional permission

The extension works without `tabs` permission but falls back to hostname instead of page title. To enable page title:

1. Right-click the extension icon → "Options"
2. Or go to `chrome://extensions` → DownloadRenamer → Details → Extension options

Chrome will prompt for the `tabs` permission when needed (it's declared as optional).

## Permissions

| Permission | Reason |
|---|---|
| `downloads` | Required to intercept and rename downloads via `chrome.downloads.onDeterminingFilename` |
| `storage` | Required to persist user settings via `chrome.storage.sync` |
| `tabs` (optional) | Used to read `tab.title` for the downloading tab. If not granted, hostname is used instead |

## Options

- **Include page title** (default: ON) — Use the tab's page title in the filename
- **Use hostname fallback** (default: ON) — Fall back to hostname when title is unavailable
- **Max filename length** (default: 120) — Maximum characters for the filename base (extension excluded)
- **Template** — Customize the naming pattern with tokens
- **Filter by filetype** (default: OFF) — Only rename specific file types (e.g., `.pdf,.png,.zip`)
- **Reset to defaults** — One-click reset

## Edge Cases

1. **Missing tabId** — Falls back to hostname from download URL
2. **Empty tab title** — Falls back to hostname (or original filename if hostname fallback is off)
3. **URL without hostname** — `extractHostname` returns `"unknown"`
4. **Forbidden characters** (`< > : " / \ | ? *`) — Stripped from filename
5. **Extremely long title** — Truncated to max length (default 120), trailing dots/spaces removed
6. **File without extension** — Template's `.{ext}` trailing dot is cleaned up; filename works without extension
7. **Duplicate downloads** — `conflictAction: "uniquify"` appends ` (1)`, ` (2)` etc.
8. **Already-exists naming** — Handled by Chrome's built-in uniquify; no manual conflict resolution needed

## V2 Ideas

1. Per-domain templates (e.g., different pattern for `github.com`)
2. Per-folder routing (route PDFs to `~/Documents/PDFs`)
3. Configurable date format (`DD-MM-YYYY`, `YYYYMMDD`, etc.)
4. "Keep original prefix" option to prepend date to original name
5. Regex-based rename rules
6. Ignore list (never rename files from certain domains)
