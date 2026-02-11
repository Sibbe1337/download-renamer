export interface Settings {
  includePageTitle: boolean;
  useHostnameFallback: boolean;
  maxFilenameLength: number;
  template: string;
  filterByFiletype: boolean;
  allowedFiletypes: string;
}

export const DEFAULT_SETTINGS: Settings = {
  includePageTitle: true,
  useHostnameFallback: true,
  maxFilenameLength: 120,
  template: "{date} - {title}.{ext}",
  filterByFiletype: false,
  allowedFiletypes: ".pdf,.png,.zip",
};

export async function loadSettings(): Promise<Settings> {
  const stored = await chrome.storage.sync.get(DEFAULT_SETTINGS);
  return stored as Settings;
}

export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  await chrome.storage.sync.set(settings);
}

export async function resetSettings(): Promise<void> {
  await chrome.storage.sync.clear();
  await chrome.storage.sync.set(DEFAULT_SETTINGS);
}
