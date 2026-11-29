// SignAble — language packs + automatic language detection.
//
// Design rule (Muhammad, 29 Nov): NO language button. A button is itself a
// barrier for the users this app serves. Instead, the app listens, tries the
// candidate languages, and whichever pack understands the spoken command
// becomes the language the app answers in. Speak Hindi -> answered in Hindi.
// Speak Russian -> answered in Russian. Adding a language = adding a pack.
//
// Display rule: on-screen text is ALWAYS English — only the `en` pack's `ui`
// strings are rendered to the DOM. Every other pack's `ui` strings are used
// SOLELY as spoken-output text via speechSynthesis: Bu Sari is blind and must
// HEAR answers in her own language, but the visual UI stays permanently
// English so sighted users (and judges) always have a stable reference.
// Voice detection still decides which pack's spoken strings are used.
// Parsing data (yes/no/call/sendLoc/openWa/help/done) is never changed.

import { EXTRA_PACKS } from './lang-extra.js';

export const PACKS = {
  id: {
    speechLang: 'id-ID', label: 'Bahasa Indonesia',
    yes: ['ya', 'iya', 'oke ya'], no: ['tidak', 'nggak', 'enggak', 'gak'],
    call: [/^(?:panggil|telepon|telpon)\s+(.+)$/],
    sendLoc: [/^kirim(?:kan)?\s+lokasi(?:nya)?(?:\s+saya)?(?:\s+ke\s+(.+))?$/],
    openWa: ['buka whatsapp', 'buka wa', 'buka whatsap', 'buka watsap', 'buka whats app', 'bukakan whatsapp', 'bukakan wa', 'tolong buka whatsapp', 'tolong buka wa', 'buka whatsapp sekarang', 'buka wa sekarang', 'buka whatsapp ya', 'buka wa ya'], help: ['tolong'], done: ['selesai'],
    ui: {
      tagline: 'Isyarat Rani dan suara Bu Sari menjadi aksi yang sama — dengan konfirmasi silang.',
      modeSign: 'Mode Isyarat (Rani)', modeVoice: 'Mode Suara (Bu Sari)',
      listen: '🎤 Bicara sekarang', logTitle: 'Catatan aksi',
      heard: (t) => `Terdengar: "${t}"`, noSR: 'Pengenalan suara tidak tersedia di peramban ini — gunakan Chrome di Android.',
      unclear: 'Tidak terdengar jelas. Coba lagi.',
      actions: { CALL_CONTACT: 'menelepon', SEND_LOCATION: 'mengirim lokasi', OPEN_WHATSAPP: 'membuka WhatsApp' },
      awaiting: (who, act) => `${who} ingin ${act}. Pihak lain: konfirmasi lewat mode sebaliknya — isyarat "ya" atau suara "ya".`,
      executed: (act) => `Dilaksanakan: ${act}.`, executedSpoken: 'Dilaksanakan.',
      cancelled: (by) => `Dibatalkan oleh ${by}.`, rejected: 'Konfirmasi harus dari pihak lain, lewat mode sebaliknya.',
      busy: 'Selesaikan dulu yang ini.', expired: 'Waktu konfirmasi habis. Tidak ada aksi yang dijalankan.',
      unrecognised: 'Tidak dikenali. Coba lagi.', nothingToConfirm: 'Tidak ada yang perlu dikonfirmasi saat ini.', langName: 'Bahasa terdeteksi',
    },
  },
  en: {
    speechLang: 'en-US', label: 'English',
    yes: ['yes', 'yeah', 'okay yes', 'ok'], no: ['no', 'nope'],
    call: [/^call\s+(.+)$/],
    sendLoc: [/^send (?:my )?location(?:\s+to\s+(.+))?$/],
    openWa: ['open whatsapp'], help: ['help'], done: ['done', 'finish'],
    ui: {
      tagline: 'Rani is deaf and signs. Bu Sari is blind and speaks. Their signs and voice become the same phone actions — guarded by cross-confirmation.',
      modeSign: 'Sign Mode — Rani (deaf · signs)', modeVoice: 'Voice Mode — Bu Sari (blind · speaks)',
      listen: '🎤 Speak now', logTitle: 'Action log',
      heard: (t) => `Heard: "${t}"`, noSR: 'Speech recognition is not available in this browser — use Chrome on Android.',
      unclear: 'Not heard clearly. Try again.',
      actions: { CALL_CONTACT: 'make a call', SEND_LOCATION: 'send location', OPEN_WHATSAPP: 'open WhatsApp' },
      awaiting: (who, act) => `${who} wants to ${act}. Other person: confirm through the opposite mode — sign "yes" or say "yes".`,
      executed: (act) => `Done: ${act}.`, executedSpoken: 'Done.',
      cancelled: (by) => `Cancelled by ${by}.`, rejected: 'Confirmation must come from the other person, through the opposite mode.',
      busy: 'Finish the current one first.', expired: 'Confirmation time ran out. No action was taken.',
      unrecognised: 'Not recognised. Try again.', nothingToConfirm: 'Nothing to confirm right now.', langName: 'Detected language',
    },
  },
  hi: {
    speechLang: 'hi-IN', label: 'हिन्दी',
    yes: ['हाँ', 'हां', 'जी हाँ'], no: ['नहीं', 'ना'],
    call: [/^(?:कॉल करो|कॉल)\s+(.+)$/, /^(.+)\s+को कॉल करो$/],
    sendLoc: [/^लोकेशन भेजो(?:\s+(.+))?$/, /^(.+)\s+को लोकेशन भेजो$/],
    openWa: ['व्हाट्सएप खोलो', 'whatsapp खोलो'], help: ['मदद'], done: ['हो गया', 'समाप्त'],
    ui: {
      tagline: 'रानी के इशारे और बू सारी की आवाज़ एक ही काम बन जाते हैं — क्रॉस-कन्फर्मेशन के साथ।',
      modeSign: 'इशारा मोड (रानी)', modeVoice: 'आवाज़ मोड (बू सारी)',
      listen: '🎤 अभी बोलें', logTitle: 'कार्यों का रिकॉर्ड',
      heard: (t) => `सुना: "${t}"`, noSR: 'इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है — Android पर Chrome उपयोग करें।',
      unclear: 'साफ़ नहीं सुना। फिर से कोशिश करें।',
      actions: { CALL_CONTACT: 'कॉल करना', SEND_LOCATION: 'लोकेशन भेजना', OPEN_WHATSAPP: 'WhatsApp खोलना' },
      awaiting: (who, act) => `${who} ${act} चाहते हैं। दूसरा व्यक्ति: उल्टे मोड से पुष्टि करें — इशारा "हाँ" या आवाज़ "हाँ"।`,
      executed: (act) => `हो गया: ${act}।`, executedSpoken: 'हो गया।',
      cancelled: (by) => `${by} ने रद्द किया।`, rejected: 'पुष्टि दूसरे व्यक्ति से, उल्टे मोड से होनी चाहिए।',
      busy: 'पहले वर्तमान काम पूरा करें।', expired: 'पुष्टि का समय समाप्त। कोई कार्य नहीं हुआ।',
      unrecognised: 'पहचाना नहीं गया। फिर से कोशिश करें।', nothingToConfirm: 'अभी पुष्टि करने के लिए कुछ नहीं है।', langName: 'पहचानी गई भाषा',
    },
  },
  ru: {
    speechLang: 'ru-RU', label: 'Русский',
    yes: ['да', 'ага'], no: ['нет'],
    call: [/^позвони\s+(.+)$/, /^позвонить\s+(.+)$/],
    sendLoc: [/^отправь геолокацию(?:\s+(.+))?$/, /^отправить местоположение(?:\s+(.+))?$/],
    openWa: ['открой whatsapp', 'открой ватсап', 'открыть whatsapp'], help: ['помощь', 'помоги'], done: ['готово', 'всё'],
    ui: {
      tagline: 'Жесты Рани и голос Бу Сари становятся одними и теми же действиями — с перекрёстным подтверждением.',
      modeSign: 'Режим жестов (Рани)', modeVoice: 'Голосовой режим (Бу Сари)',
      listen: '🎤 Говорите сейчас', logTitle: 'Журнал действий',
      heard: (t) => `Услышано: "${t}"`, noSR: 'Распознавание речи недоступно в этом браузере — используйте Chrome на Android.',
      unclear: 'Не расслышал. Попробуйте ещё раз.',
      actions: { CALL_CONTACT: 'позвонить', SEND_LOCATION: 'отправить местоположение', OPEN_WHATSAPP: 'открыть WhatsApp' },
      awaiting: (who, act) => `${who} хочет: ${act}. Другой человек: подтвердите противоположным способом — жестом «да» или голосом «да».`,
      executed: (act) => `Выполнено: ${act}.`, executedSpoken: 'Выполнено.',
      cancelled: (by) => `Отменил(а): ${by}.`, rejected: 'Подтверждение должно прийти от другого человека противоположным способом.',
      busy: 'Сначала завершите текущее действие.', expired: 'Время подтверждения истекло. Действие не выполнено.',
      unrecognised: 'Не распознано. Попробуйте ещё раз.', nothingToConfirm: 'Сейчас нечего подтверждать.', langName: 'Определён язык',
    },
  },
};

// Extra packs (lib/lang-extra.js) merge in after the starter packs, so
// detection order is: id, en, hi, ru, then es, pt, fr, de, ar, ja, ko, zh.
Object.assign(PACKS, EXTRA_PACKS);

export const LANG_CODES = Object.keys(PACKS);
export const NAMES = { rani: 'Rani', sari: 'Bu Sari' };

// Try one pack: text -> intent type/params, or null.
function tryPack(pack, t) {
  if (pack.yes.includes(t)) return { type: 'CONFIRM_YES', params: {} };
  if (pack.no.includes(t)) return { type: 'CONFIRM_NO', params: {} };
  for (const re of pack.call) { const m = t.match(re); if (m) return { type: 'CALL_CONTACT', params: { contactName: (m[1] || '').trim() } }; }
  for (const re of pack.sendLoc) { const m = t.match(re); if (m) return { type: 'SEND_LOCATION', params: { contactName: (m[1] || '').trim() } }; }
  if (pack.openWa.includes(t)) return { type: 'OPEN_WHATSAPP', params: {} };
  if (pack.help.includes(t)) return { type: 'HELP', params: {} };
  if (pack.done.includes(t)) return { type: 'DONE', params: {} };
  return null;
}

// ASR letter-drop tolerance for command verbs. Web Speech occasionally drops
// a letter from the command word ('pangil Rani' for 'panggil Rani'), which
// the strict pack patterns reject. Fallback rule, applied ONLY when the
// strict pass over every pack found nothing: if the first token is within
// edit distance 1 of exactly one known command verb (id + en packs), retry
// the strict pass with the verb corrected. The corrected text must still
// pass a full strict pattern — so a name-less 'pangil' stays rejected (a
// CALL needs its contact name), and everyday words that merely resemble a
// verb ('buku' ~ 'buka') still produce no intent.
const COMMAND_VERBS = ['panggil', 'telepon', 'telpon', 'kirim', 'kirimkan', 'buka', 'bukakan', 'call', 'send', 'open'];
function editDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}
function fuzzyFixVerb(t) {
  const sp = t.indexOf(' ');
  const first = sp === -1 ? t : t.slice(0, sp);
  if (first.length < 4 || COMMAND_VERBS.includes(first)) return null;
  let best = null, bestD = 2; // only distance <= 1 can qualify
  for (const v of COMMAND_VERBS) {
    const d = editDistance(first, v);
    if (d < bestD) { bestD = d; best = v; }
    else if (d === bestD) best = null; // ambiguous correction — refuse
  }
  return best ? best + (sp === -1 ? '' : t.slice(sp)) : null;
}

// Automatic detection: whichever pack understands the text wins, and its
// language becomes the answer language. Returns { intent, lang } or null.
export function parseVoiceAny(text, actor) {
  if (!text) return null;
  const t = String(text).toLowerCase().replace(/\s+/g, ' ').trim().replace(/[.!?,;:…]+$/, '').trim();
  if (!t) return null;
  for (const lang of LANG_CODES) {
    const hit = tryPack(PACKS[lang], t);
    if (hit) return { lang, intent: { ...hit, actor, source: 'voice', confidence: 1, ts: Date.now() } };
  }
  const fixed = fuzzyFixVerb(t);
  if (fixed) {
    for (const lang of LANG_CODES) {
      const hit = tryPack(PACKS[lang], fixed);
      if (hit) return { lang, intent: { ...hit, actor, source: 'voice', confidence: 1, ts: Date.now() } };
    }
  }
  return null;
}

// Candidate recognition languages, best guess first: last detected, then the
// device language when we have a pack for it, then the rest.
export function candidateLangs(detected, deviceLang) {
  const out = [];
  const push = (c) => { if (c && PACKS[c] && !out.includes(c)) out.push(c); };
  push(detected);
  if (deviceLang) push(String(deviceLang).toLowerCase().split('-')[0]);
  for (const c of LANG_CODES) push(c);
  return out;
}
