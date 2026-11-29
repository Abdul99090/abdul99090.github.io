// SignAble — contacts store. Pure load/save/validate; no DOM, no top-level
// side effects so this module stays importable in Node.
// Storage key matches the steering spec: signable.contacts.v1
// Phone numbers: 9–15 digits after stripping non-digit characters (E.164-ish).

const STORAGE_KEY = 'signable.contacts.v1';

// Return the phone string with every non-digit stripped, or '' if the result
// falls outside the 9–15 digit range.
export function normalisePhone(raw) {
  if (raw === null || raw === undefined) return '';
  const digits = String(raw).replace(/[^0-9]/g, '');
  return digits.length >= 9 && digits.length <= 15 ? digits : '';
}

// Validate a contacts object { rani: { name, phone }, sari: { name, phone } }.
// Returns { ok: true } or { ok: false, error: '<reason>' }.
export function validateContacts(contacts) {
  if (!contacts || typeof contacts !== 'object') return { ok: false, error: 'contacts must be an object' };
  for (const key of ['rani', 'sari']) {
    const c = contacts[key];
    if (!c || typeof c !== 'object') return { ok: false, error: `contacts.${key} is missing` };
    if (!c.name || typeof c.name !== 'string' || !c.name.trim()) return { ok: false, error: `contacts.${key}.name is empty` };
    if (!normalisePhone(c.phone)) return { ok: false, error: `contacts.${key}.phone is invalid (need 9–15 digits)` };
  }
  return { ok: true };
}

// Load contacts from localStorage. Returns null when storage is empty or invalid
// (caller falls back to DEMO_CONTACTS).
export function loadContacts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!validateContacts(parsed).ok) return null;
    return parsed;
  } catch {
    return null;
  }
}

// Persist contacts. Throws if the value is invalid; callers should validateContacts
// before calling saveContacts when user input is involved.
export function saveContacts(contacts) {
  const v = validateContacts(contacts);
  if (!v.ok) throw new Error(v.error);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts)); } catch { /* storage unavailable */ }
}
