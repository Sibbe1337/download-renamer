const DEFAULT_SETTINGS = {
  includePageTitle: true,
  useHostnameFallback: true,
  maxFilenameLength: 120,
  template: "{date} - {title}.{ext}",
  filterByFiletype: false,
  allowedFiletypes: ".pdf,.png,.zip"
};
async function loadSettings() {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  return stored;
}
async function saveSettings(settings) {
  await chrome.storage.sync.set(settings);
}
async function resetSettings() {
  await chrome.storage.sync.clear();
  await chrome.storage.sync.set(DEFAULT_SETTINGS);
}

export { DEFAULT_SETTINGS as D, loadSettings as l, resetSettings as r, saveSettings as s };
