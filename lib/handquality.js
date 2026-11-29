// handquality.js — presentation-only signal derived from landmarks the camera
// already produced. No DOM, no globals, no imports. Used only to drive a
// visual readiness indicator; never affects matching, routing, or any intent.

/**
 * assessHandQuality(landmarks, prevLandmarks)
 *
 * @param {Array<{x:number,y:number,z:number}>|null} landmarks
 *   Current frame landmarks (21 points) or null/undefined/empty.
 * @param {Array<{x:number,y:number,z:number}>|null} prevLandmarks
 *   Previous frame landmarks of the same length, or null.
 * @returns {{ state: 'none'|'weak'|'clear', reason: 'no-hand'|'too-far'|'unstable'|'ok' }}
 */
export function assessHandQuality(landmarks, prevLandmarks) {
  // No hand detected.
  if (!landmarks || landmarks.length === 0) {
    return { state: 'none', reason: 'no-hand' };
  }

  // Compute bounding-box span over x/y to gauge how close the hand is.
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  for (const p of landmarks) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  const span = Math.hypot(maxX - minX, maxY - minY);
  if (span < 0.28) {
    return { state: 'weak', reason: 'too-far' };
  }

  // Motion check: compare with previous frame if we have one.
  if (
    prevLandmarks &&
    prevLandmarks.length === landmarks.length
  ) {
    let totalDisp = 0;
    for (let i = 0; i < landmarks.length; i++) {
      const dx = landmarks[i].x - prevLandmarks[i].x;
      const dy = landmarks[i].y - prevLandmarks[i].y;
      totalDisp += Math.hypot(dx, dy);
    }
    const meanDisp = totalDisp / landmarks.length;
    if (meanDisp > 0.02) {
      return { state: 'weak', reason: 'unstable' };
    }
  }

  return { state: 'clear', reason: 'ok' };
}
