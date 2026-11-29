// SignAble — safe action layer. The whitelist below is COMPLETE for the MVP:
// an intent type that is not here cannot be executed (R3.4). Actions are real
// platform intents (deep links) executed with the user present — no background
// automation is claimed or attempted.

import { resolveContact } from './intents.js';

export const ACTION_WHITELIST = ['CALL_CONTACT', 'SEND_LOCATION', 'OPEN_WHATSAPP'];

// Demo contacts — placeholders, clearly marked; replaced in the contacts setup screen.
export const DEMO_CONTACTS = {
  rani: { name: 'Rani', phone: '6281200000001', demo: true },
  sari: { name: 'Bu Sari', phone: '6281200000002', demo: true },
};

const waNumber = (phone) => String(phone).replace(/[^0-9]/g, '');

// intent + contacts + geo -> URL to open, or null when the action is not whitelisted.
export function buildActionUrl(intent, contacts = DEMO_CONTACTS, geo = null) {
  if (!ACTION_WHITELIST.includes(intent.type)) return null;
  const key = resolveContact(intent, intent.actor, contacts);
  const contact = contacts[key];
  if (!contact) return null;

  if (intent.type === 'CALL_CONTACT') return `tel:+${waNumber(contact.phone)}`;

  if (intent.type === 'OPEN_WHATSAPP') return `https://wa.me/${waNumber(contact.phone)}`;

  if (intent.type === 'SEND_LOCATION') {
    const text = geo && typeof geo.lat === 'number' && typeof geo.lng === 'number'
      ? `Lokasi saya: https://maps.google.com/?q=${geo.lat},${geo.lng}`
      : 'Saya ingin berbagi lokasi, tetapi lokasi saya sedang tidak tersedia.';
    return `https://wa.me/${waNumber(contact.phone)}?text=${encodeURIComponent(text)}`;
  }
  return null;
}
