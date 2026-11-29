// SignAble — cross-confirmation intent router (pure state machine, no DOM).
// Invariants (design.md): a sensitive intent executes ONLY on a CONFIRM_YES from
// the OTHER actor via the OTHER input mode; CONFIRM_NO from anyone cancels;
// at most one pending intent; pending expires after EXPIRY_MS.

import { SENSITIVE, INTENT_TYPES } from './intents.js';
const SCHEMA = new Set(INTENT_TYPES);

export const EXPIRY_MS = 60_000;

export function createRouter({ execute, announce, log, now = () => Date.now() }) {
  let state = 'IDLE'; // IDLE | AWAITING_CROSS_CONFIRM
  let pending = null; // { intent, since }

  const emit = (kind, data) => { if (announce) announce(kind, data); };
  const record = (entry) => { if (log) log({ ts: now(), ...entry }); };

  function doExecute(intent, confirmedBy) {
    const url = execute(intent);
    record({ actor: intent.actor, source: intent.source, type: intent.type, confirmedBy: confirmedBy || null, result: 'EXECUTED', url });
    emit('executed', { intent, url, confirmedBy });
    return { status: 'EXECUTED', url };
  }

  function submit(intent) {
    if (!intent || !intent.type || !SCHEMA.has(intent.type)) { emit('unrecognised', {}); return { status: 'UNRECOGNISED' }; }

    if (state === 'AWAITING_CROSS_CONFIRM') {
      if (intent.type === 'CONFIRM_YES') {
        const cross = intent.actor !== pending.intent.actor && intent.source !== pending.intent.source;
        if (!cross) {
          record({ actor: intent.actor, source: intent.source, type: 'CONFIRM_YES', result: 'REJECTED_NOT_CROSS' });
          emit('confirm_rejected', { intent, pending: pending.intent });
          return { status: 'REJECTED_NOT_CROSS' };
        }
        const p = pending; pending = null; state = 'IDLE';
        return doExecute(p.intent, intent.actor);
      }
      if (intent.type === 'CONFIRM_NO') {
        const p = pending; pending = null; state = 'IDLE';
        record({ actor: intent.actor, source: intent.source, type: 'CONFIRM_NO', result: 'CANCELLED', cancelled: p.intent.type });
        emit('cancelled', { intent: p.intent, by: intent.actor });
        return { status: 'CANCELLED' };
      }
      emit('busy', { intent, pending: pending.intent });
      return { status: 'REJECTED_BUSY' };
    }

    // IDLE
    if (intent.type === 'CONFIRM_YES' || intent.type === 'CONFIRM_NO') {
      emit('nothing_to_confirm', { intent });
      return { status: 'NOTHING_TO_CONFIRM' };
    }
    if (SENSITIVE.has(intent.type)) {
      pending = { intent, since: now() };
      state = 'AWAITING_CROSS_CONFIRM';
      record({ actor: intent.actor, source: intent.source, type: intent.type, result: 'AWAITING_CROSS_CONFIRM' });
      emit('awaiting_confirm', { intent });
      return { status: 'AWAITING_CROSS_CONFIRM' };
    }
    // Non-sensitive: self-confirm inherent, execute now (R2.5).
    return doExecute(intent, intent.actor);
  }

  function tick() {
    if (state === 'AWAITING_CROSS_CONFIRM' && now() - pending.since >= EXPIRY_MS) {
      const p = pending; pending = null; state = 'IDLE';
      record({ actor: p.intent.actor, source: p.intent.source, type: p.intent.type, result: 'EXPIRED' });
      emit('expired', { intent: p.intent });
      return { status: 'EXPIRED' };
    }
    return { status: state };
  }

  return { submit, tick, getState: () => state, getPending: () => (pending ? pending.intent : null) };
}
