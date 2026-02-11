import { loadSettings, saveSettings, resetSettings, DEFAULT_SETTINGS, type Settings } from "./utils/settings.js";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const els = {
  includePageTitle: $<HTMLInputElement>("includePageTitle"),
  useHostnameFallback: $<HTMLInputElement>("useHostnameFallback"),
  maxFilenameLength: $<HTMLInputElement>("maxFilenameLength"),
  template: $<HTMLInputElement>("template"),
  filterByFiletype: $<HTMLInputElement>("filterByFiletype"),
  allowedFiletypes: $<HTMLInputElement>("allowedFiletypes"),
  save: $<HTMLButtonElement>("save"),
  reset: $<HTMLButtonElement>("reset"),
  status: $<HTMLDivElement>("status"),
};

function populate(s: Settings) {
  els.includePageTitle.checked = s.includePageTitle;
  els.useHostnameFallback.checked = s.useHostnameFallback;
  els.maxFilenameLength.value = String(s.maxFilenameLength);
  els.template.value = s.template;
  els.filterByFiletype.checked = s.filterByFiletype;
  els.allowedFiletypes.value = s.allowedFiletypes;
}

function collect(): Settings {
  return {
    includePageTitle: els.includePageTitle.checked,
    useHostnameFallback: els.useHostnameFallback.checked,
    maxFilenameLength: Math.max(10, Math.min(250, parseInt(els.maxFilenameLength.value, 10) || 120)),
    template: els.template.value || DEFAULT_SETTINGS.template,
    filterByFiletype: els.filterByFiletype.checked,
    allowedFiletypes: els.allowedFiletypes.value,
  };
}

function flash(msg: string) {
  els.status.textContent = msg;
  setTimeout(() => (els.status.textContent = ""), 2000);
}

async function init() {
  const settings = await loadSettings();
  populate(settings);

  els.save.addEventListener("click", async () => {
    await saveSettings(collect());
    flash("Settings saved.");
  });

  els.reset.addEventListener("click", async () => {
    await resetSettings();
    populate(DEFAULT_SETTINGS);
    flash("Reset to defaults.");
  });
}

init();
