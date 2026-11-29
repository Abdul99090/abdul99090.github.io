// SignAble — the single intent schema shared by both input modes, plus parsers.
// Pure functions, no DOM. See .kiro/specs/signable-mvp/requirements.md R1.

export const INTENT_TYPES = [
  'CALL_CONTACT', 'SEND_LOCATION', 'OPEN_WHATSAPP',
  'CONFIRM_YES', 'CONFIRM_NO', 'HELP', 'DONE',
];

export const SENSITIVE = new Set(['CALL_CONTACT', 'SEND_LOCATION']);

// The 7 MVP signs -> intents (R1.4). Sign ids are dictionary keys, taught in-app.
export const SIGN_TO_INTENT = {
  'panggil': 'CALL_CONTACT',
  'kirim-lokasi': 'SEND_LOCATION',
  'buka-whatsapp': 'OPEN_WHATSAPP',
  'ya': 'CONFIRM_YES',
  'tidak': 'CONFIRM_NO',
  'tolong': 'HELP',
  'selesai': 'DONE',
};

export const SIGN_IDS = Object.keys(SIGN_TO_INTENT);

function makeIntent(type, actor, source, params = {}, confidence = 1) {
  if (!INTENT_TYPES.includes(type)) return null;
  return { type, actor, source, params, confidence, ts: Date.now() };
}

// Voice text -> intent, or null when nothing matches (R1.3).
// Language handling lives in lib/lang.js: packs per language, automatic
// detection (no language button — a button is a barrier for our users).
import { parseVoiceAny } from './lang.js';
export function parseVoice(text, actor) {
  const hit = parseVoiceAny(text, actor);
  return hit ? hit.intent : null;
}

// Sign id (from the teachable dictionary) -> intent, or null.
export function parseSign(signId, actor, confidence = 1) {
  const type = SIGN_TO_INTENT[signId];
  if (!type) return null;
  return makeIntent(type, actor, 'sign', {}, confidence);
}

// Resolve a symbolic contact for an intent: explicit name wins, else the paired family contact.
export function resolveContact(intent, actor, contacts) {
  const other = actor === 'rani' ? 'sari' : 'rani';
  const name = (intent.params && intent.params.contactName) || '';
  if (name) {
    const key = Object.keys(contacts).find((k) => contacts[k].name.toLowerCase() === name.toLowerCase());
    if (key) return key;
  }
  return other;
}
