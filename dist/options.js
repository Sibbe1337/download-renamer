import { l as loadSettings, s as saveSettings, r as resetSettings, D as DEFAULT_SETTINGS } from './settings.js';

const $ = (id) => document.getElementById(id);
const els = {
  includePageTitle: $("includePageTitle"),
  useHostnameFallback: $("useHostnameFallback"),
  maxFilenameLength: $("maxFilenameLength"),
  template: $("template"),
  filterByFiletype: $("filterByFiletype"),
  allowedFiletypes: $("allowedFiletypes"),
  save: $("save"),
  reset: $("reset"),
  status: $("status")
};
function populate(s) {
  els.includePageTitle.checked = s.includePageTitle;
  els.useHostnameFallback.checked = s.useHostnameFallback;
  els.maxFilenameLength.value = String(s.maxFilenameLength);
  els.template.value = s.template;
  els.filterByFiletype.checked = s.filterByFiletype;
  els.allowedFiletypes.value = s.allowedFiletypes;
}
function collect() {
  return {
    includePageTitle: els.includePageTitle.checked,
    useHostnameFallback: els.useHostnameFallback.checked,
    maxFilenameLength: Math.max(10, Math.min(250, parseInt(els.maxFilenameLength.value, 10) || 120)),
    template: els.template.value || DEFAULT_SETTINGS.template,
    filterByFiletype: els.filterByFiletype.checked,
    allowedFiletypes: els.allowedFiletypes.value
  };
}
function flash(msg) {
  els.status.textContent = msg;
  setTimeout(() => els.status.textContent = "", 2e3);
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
