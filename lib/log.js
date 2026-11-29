// SignAble — audit log. Metadata only (R6): intents, confirmations, outcomes.
// Audio, video and landmark streams are NEVER stored anywhere in this app.

const STORAGE_KEY = 'signable.log.v1';
const MAX_ENTRIES = 500;

export function loadLog() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
}

export function appendLog(entry) {
  const entries = loadLog();
  entries.push(entry);
  while (entries.length > MAX_ENTRIES) entries.shift();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch { /* storage unavailable */ }
  return entries;
}

export function clearLog() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage unavailable */ }
}
