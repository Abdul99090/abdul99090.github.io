// SignAble — hold-to-confirm tracker (R4.2).
// Pure module, no DOM, no internal timers (caller passes `now`).
// Importable in Node for tests.

/**
 * createHoldTracker({ holdMs = 600, graceMs = 0 } = {})
 *
 * Returns an object with one method:
 *   feed(match, now) → signId | null
 *
 * match is null | { signId, score }
 *
 * Returns the signId exactly once when the SAME signId has accumulated at
 * least holdMs milliseconds of continuous matching time.  Returns null
 * otherwise.  Does not re-emit until the sign is released and held again.
 *
 * graceMs — interruption budget (default 0).  Brief dropouts or single-frame
 * flickers (null or a different sign) that last less than graceMs of
 * accumulated gap time do not reset the hold; the hold emits after holdMs of
 * total accumulated matching time.  With graceMs = 0 (the default) any
 * interruption resets instantly, reproducing the original behaviour exactly.
 *
 * Internal state:
 *   candidate — signId currently being accumulated (null = none)
 *   accum     — ms of candidate-matching time accumulated so far
 *   gap       — ms of current continuous non-candidate time
 *   lastNow   — timestamp of the previous feed call (null before first call)
 *   emitted   — whether we have already fired for this hold
 *
 * Initialising gap to graceMs + 1 ensures the very first non-null sign
 * commits immediately (matching original behaviour where any new sign started
 * accumulating from the first frame).
 */
export function createHoldTracker({ holdMs = 600, graceMs = 0 } = {}) {
  let candidate = null;
  let accum     = 0;
  let gap       = graceMs + 1;   // start "above budget" so first sign commits instantly
  let lastNow   = null;
  let emitted   = false;

  function feed(match, now) {
    const dt = lastNow === null ? 0 : now - lastNow;
    lastNow = now;
    const id = match ? match.signId : null;

    if (id !== null && id === candidate) {
      // Continuing the candidate hold.
      gap    = 0;
      accum += dt;
      if (!emitted && accum >= holdMs) {
        emitted = true;
        return id;
      }
      return null;
    }

    // Interruption: null or a different sign.
    gap += dt;
    if (gap > graceMs) {
      // Grace budget exhausted — commit to the new id.
      candidate = id;
      accum     = 0;
      gap       = 0;
      emitted   = false;
    }
    return null;
  }

  return { feed };
}
