// SignAble — teachable sign dictionary + landmark template matcher (pure math).
// A template is the per-landmark mean of 3 recorded samples, normalised by wrist
// position and hand size (R4). Matching = cosine similarity, threshold 0.92.

export const MATCH_THRESHOLD = 0.92;
const STORAGE_KEY = 'signable.signs.v1';

export function normaliseLandmarks(landmarks) {
  if (!landmarks || landmarks.length !== 21) return null;
  const wrist = landmarks[0];
  const ref = landmarks[9];
  const scale = Math.hypot(ref.x - wrist.x, ref.y - wrist.y, (ref.z || 0) - (wrist.z || 0)) || 1;
  const out = [];
  for (const p of landmarks) out.push((p.x - wrist.x) / scale, (p.y - wrist.y) / scale, ((p.z || 0) - (wrist.z || 0)) / scale);

  // Thumb-disambiguation features (fist family: ya / tolong / kirim-lokasi differ
  // almost only in thumb posture, which the raw 63-coordinate cosine under-weights).
  // Appending weighted features boosts cosine sensitivity to thumb geometry.
  const W = 2.0;
  const P = i => [out[3 * i], out[3 * i + 1], out[3 * i + 2]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const featureA = (P(4)[1] - P(1)[1]) * W;         // thumb-tip height vs thumb base
  const featureB = dist(P(4), P(8)) * W;             // thumb tip to index tip
  const featureC = dist(P(4), P(17)) * W;            // thumb tip to pinky base
  out.push(featureA, featureB, featureC);

  // Finger-spread features (kirim-lokasi vs selesai differ in the middle
  // finger — pointing vs raised — which moves every fingertip-to-fingertip
  // distance; the raw-coordinate cosine under-weights those distances).
  // All six pairwise distances between the four fingertips, same weight.
  const tips = [8, 12, 16, 20];
  for (let i = 0; i < tips.length; i++)
    for (let j = i + 1; j < tips.length; j++)
      out.push(dist(P(tips[i]), P(tips[j])) * W);

  return out; // 63 + 3 + 6 numbers (coords + thumb-geometry + fingertip-spread features)
}

export function makeTemplate(samples) {
  const vecs = samples.map(normaliseLandmarks).filter(Boolean);
  if (vecs.length === 0) return null;
  const mean = new Array(vecs[0].length).fill(0);
  for (const v of vecs) for (let i = 0; i < mean.length; i++) mean[i] += v[i] / vecs.length;
  return mean;
}

export function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  const d = Math.sqrt(na) * Math.sqrt(nb);
  return d === 0 ? 0 : dot / d;
}

// Returns { signId, score } for the best template at/above threshold, else null.
export function matchSign(landmarks, dictionary) {
  const v = normaliseLandmarks(landmarks);
  if (!v) return null;
  let best = null;
  for (const [signId, template] of Object.entries(dictionary || {})) {
    if (!template) continue;
    const score = cosine(v, template);
    if (!best || score > best.score) best = { signId, score };
  }
  return best && best.score >= MATCH_THRESHOLD ? best : null;
}

// Persistence (browser only; no-ops in Node).
export function loadDictionary() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
}
export function saveDictionary(dict) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(dict)); } catch { /* storage unavailable */ }
}
