// Motion helpers: smooth, continuous, "animated" movement for cameras and cards.
// Import in story.js:  import { M } from './motion.js';
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const M = {
  smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },           // smootherstep (glides)
  easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),                                          // fast start, soft land (reference "burst" moves)
  easeIn: (t) => Math.pow(clamp(t), 3),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },        // overshoot then settle (pops, arrivals)
  anticip: (t, s = 0.12) => { t = clamp(t); return t < 0.25 ? -s * Math.sin(t / 0.25 * Math.PI) : M.back((t - 0.25) / 0.75); }, // wind-up then go
  spring: (t, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },  // settle wobble (t in s)
};
/** Centripetal Catmull-Rom through 3D points; u in [0,1] over the whole path (constant-ish speed). */
export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};
/** Camera from keys {f,pos,look,fov,roll,ease?}. 3+ keys inside one glide use a spline (no corners).
 *  Every hold creeps (push-in) so nothing ever freezes; add kicks for impacts. */
export const camFromKeys = (K, f, { creep = 0.0012, kicks = [] } = {}) => {
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1];
    const ease = M[b.ease || 'smooth'], t = ease((f - a.f) / (b.f - a.f));
    if (b.path) { // optional via-points for curved moves: b.path = [[x,y,z], ...]
      const pts = [a.pos, ...b.path, b.pos]; c = { pos: spline(pts, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    } else c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  c.fov *= 1 - creep * Math.max(0, f - K[0].f) * 0.15; // gentle push-in during holds
  for (const k of kicks) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  return c;
};
/** Idle life for a card: breathing bob + small sway, deterministic per seed. Use on EVERY on-screen character. */
export const idle = (f, seed = 1) => ({
  bob: 0.006 * Math.sin((f + seed * 11) * 0.11),
  tilt: 1.2 * Math.sin((f + seed * 7) * 0.05),
  headTilt: 1.5 * Math.sin((f + seed * 5) * 0.037 + 1),
});
/** Blink: 4-frame lid every 0.5-2.3 s. */
export const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
/** Walk: phase for step cycles + planted travel. speed m/s, stride m. */
export const walk = (f, f0, speed = 1.1, stride = 0.8) => { const t = Math.max(0, f - f0) / 30; return { dist: t * speed, phase: (t * speed / (2 * stride)) % 1 }; };
/** Round values used in card keys so canvas redraws happen only when the pose visibly changes. */
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
/** Side walk from x0 to x1 between frames f0 and f1, easing in and out. Returns { x, gait, dir, amt }:
 *  put x on the card and pass gait, dir, amt to romanFront. The step cycle follows distance, so feet do not slide.
 *  s = card scale. Keep speed near 0.6-0.9 m/s. */
export const travel = (f, f0, f1, x0, x1, s = 1) => {
  const u = ramp(f, f0, f1), r = 0.2, cyc = 4 * 60 * 0.00225 * s; // metres covered per full step cycle
  const e = u < r ? u * u / (2 * r * (1 - r)) : u > 1 - r ? 1 - (1 - u) ** 2 / (2 * r * (1 - r)) : (u - r / 2) / (1 - r);
  const total = Math.abs(x1 - x0), d = total * e;
  return { x: lerp(x0, x1, e), gait: d / cyc, dir: Math.sign(x1 - x0), amt: clamp(Math.min(d, total - d) / (cyc * 0.35)) };
};
/** Arm gestures without snapping. keys = [[frame, leftPose, rightPose], ...]. Spread into romanFront opts. */
export const gesture = (f, keys, dur = 11) => {
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++;
  const [f0, L, R] = keys[i], prev = keys[Math.max(0, i - 1)];
  return { L, R, from: [prev[1], prev[2]], k: i ? M.anticip(ramp(f, f0, f0 + dur)) : 1 };
};
/** Standing life: breathing, a slow weight shift now and then, small glances and blinks. */
export const alive = (f, seed = 1) => {
  const per = 110 + (seed * 29) % 50, n = Math.floor((f + seed * 17) / per), ph = ((f + seed * 17) % per) / 24;
  const side = (i) => [0, 1, -1, 0, -1, 1][(i + seed) % 6], look = (i) => [0, 0.8, 0, -0.8, 0][(i * 3 + seed) % 5];
  const e = M.smooth(ph), sway = lerp(side(n - 1 + 6), side(n), e);
  return { bob: 0.008 * Math.sin((f + seed * 11) * 0.13), sway: 0, headTilt: Math.sin(f * 0.03 + seed),
    look: lerp(look(n - 1 + 5), look(n), M.smooth(((f + seed * 17) % per) / 6)), blink: blinkAt(f, seed) };
};

// ---------- acting moves (owner approved 2026-12-24, from jobs/acting-test) ----------
/** Notice something: eyes lead, head follows, body last. dir = 1 right, -1 left. Spread into romanFront opts. */
export const notice = (f, f0, dir = 1) => {
  const e = (a, b) => M.smooth(ramp(f, f0 + a, f0 + b));
  return { facing: f >= f0 + 10 ? dir : 0, look: dir * e(0, 4), headTilt: dir * 7 * e(6, 16), tilt: dir * 3 * e(12, 26) };
};
/** Surprise: crouch, pop up, landing wobble. bob goes into opts (add to alive().bob);
 *  air (0..1) lifts the whole card: y + 0.2 * air in the 3D world. Set expr 'e_surprised' from f0 + 4. */
export const surprise = (f, f0) => {
  const t = f - f0;
  const crouch = t >= 0 && t < 7 ? Math.sin(ramp(t, 0, 7) * Math.PI / 2) : t >= 7 ? 1 - M.smooth(ramp(t, 7, 11)) : 0;
  const air = t >= 7 && t < 23 ? Math.sin(ramp(t, 7, 23) * Math.PI) : 0;
  const land = t >= 23 ? Math.exp(-(t - 23) / 5) * Math.sin((t - 23) * 0.9) : 0;
  return { bob: -0.11 * crouch - 0.05 * land, air };
};
/** Laugh: shoulders bounce, head back. Use with expr 'laugh' and arms 'belly'; add bob, headTilt and tilt to the idle values. */
export const laugh = (f, f0, seed = 0) => {
  const on = M.smooth(ramp(f, f0, f0 + 10)), b = f >= f0 ? Math.abs(Math.sin((f + seed) * 0.6)) * M.smooth(ramp(f, f0, f0 + 8)) : 0;
  return { bob: 0.05 * b, headTilt: -9 * on - 3 * b, tilt: -2 * b };
};

// ---------- livelier acting (new, opt-in; spread into romanFront opts over alive()) ----------
const on = (f, f0, d = 8) => M.smooth(ramp(f, f0, f0 + d));
/** Cheer: two hops with arms up. air lifts the card: y + 0.2 * air. */
export const cheer = (f, f0) => { const t = f - f0, hop = t >= 6 && t < 38 ? Math.abs(Math.sin((t - 6) / 16 * Math.PI)) : 0, dip = t >= 0 && t < 6 ? Math.sin(t / 6 * Math.PI) : 0;
  return { air: hop, bob: -0.07 * dip, headTilt: 4 * Math.sin(t * 0.3) * on(f, f0) }; };
/** Cry: head drops, shoulders shudder. Use with expr 'e_crying' and arms 'cheek'. */
export const cry = (f, f0) => { const k = on(f, f0, 14), sob = k * Math.max(0, Math.sin((f - f0) * 0.55)) * (Math.sin((f - f0) * 0.09) > -0.3 ? 1 : 0); return { bob: -0.035 * k - 0.025 * sob, headTilt: 9 * k + 2 * sob, tilt: 2.5 * k }; };
/** Angry: lean in and tremble, with a stamp at the start. Use with expr 'e_angry'. */
export const angry = (f, f0) => { const k = on(f, f0, 6), t = f - f0, stamp = t >= 4 && t < 12 ? Math.sin((t - 4) / 8 * Math.PI) : 0; return { bob: -0.06 * stamp + 0.006 * k * Math.sin(t * 2.4), tilt: -3 * k + 1.1 * k * Math.sin(t * 2.1), headTilt: -4 * k }; };
/** Nod (yes) and head shake (no), about one second each. */
export const nod = (f, f0) => { const t = ramp(f, f0, f0 + 28); return { bob: -0.03 * Math.abs(Math.sin(t * Math.PI * 2)), headTilt: 5 * Math.sin(t * Math.PI * 4) * (1 - t) }; };
export const shakeNo = (f, f0) => { const t = ramp(f, f0, f0 + 30), w = Math.sin(t * Math.PI * 5) * Math.sin(t * Math.PI); return { look: w, headTilt: 6 * w }; };
/** Extra spring in a walk: add to bob while travel() is moving. */
export const bounce = (gait, amt = 1) => 0.035 * amt * Math.abs(Math.sin(gait * Math.PI * 2));

// ---------- talking, sitting, picking up (opt-in; spread into romanFront opts over alive()) ----------
/** Talking with the hands between f0 and f1: gestures change every ~0.8 s, head bobs along. */
export const talk = (f, f0, f1, seed = 1) => {
  if (f < f0 || f >= f1) return {};
  const beats = [['hang', 'talk'], ['talk', 'talk'], ['talk', 'hang'], ['hang', 'point']], keys = [[f0 - 99, 'hang', 'hang']];
  for (let t = f0, i = seed; t < f1 - 12; t += 24, i++) keys.push([t, ...beats[i % beats.length]]);
  return { ...gesture(f, keys), wv: f * 0.35, headTilt: 3 * Math.sin((f - f0) * 0.22), bob: 0.012 * Math.abs(Math.sin((f - f0) * 0.2)) };
};
/** Sit down starting at f0 (with a small settle). Pass stool: true for a seat. */
export const sit = (f, f0, stool = true) => ({ sit: M.back(ramp(f, f0, f0 + 22), 0.9), stool });
/** Bend down beside a bag, grab it at f0 + 20, stand up carrying it. Until f0 + 20 draw T.bagFloor(p) on a card
 *  at the same spot as the character. Spread over alive(); after it, keep R: 'hang' so the bag stays at the side. */
export const pickUp = (f, f0, item) => {
  const t = f - f0; if (t < 0) return {};
  const d = M.smooth(ramp(t, 0, 18)) * (1 - M.smooth(ramp(t, 23, 44))), o = { sit: 0.75 * d, crouch: true, tilt: 11 * d, headTilt: 5 * d, sway: 0 };
  if (item) o.downAt = item;
  return t < 20 ? { ...o, R: 'down', from: ['hang', 'hang'], k: M.smooth(ramp(t, 0, 18)) }
    : { ...o, R: 'hang', ...(item ? { item } : { bag: true }), from: ['hang', 'down'], k: M.smooth(ramp(t, 23, 44)) };
};
/** Put a carried item down: carry it (R 'hang', item) until f0; the object leaves the hand at f0 + 20.
 *  From then on draw T.itemFloor(item)(p) on a card at the same spot as the character. */
export const putDown = (f, f0, item) => {
  const t = f - f0; if (t < 0) return { R: 'hang', item };
  const d = M.smooth(ramp(t, 0, 18)) * (1 - M.smooth(ramp(t, 23, 44))), o = { sit: 0.75 * d, crouch: true, tilt: 11 * d, headTilt: 5 * d, sway: 0, downAt: item };
  return t < 20 ? { ...o, R: 'down', item, from: ['hang', 'hang'], k: M.smooth(ramp(t, 0, 18)) }
    : { ...o, R: 'hang', from: ['hang', 'down'], k: M.smooth(ramp(t, 23, 44)) };
};

/** Which way a walk looks on screen: +1 right, -1 left, for a move from [x,z] to [x,z] seen by camera C = camAt(f).
 *  travel().dir only knows the world axis it was given, so ALWAYS pass this as dir (and facing) or the character
 *  moonwalks. For walks in any direction (toward/away from the camera too) use walkPath. */
export const screenDir = (C, from, to) => Math.sign((to[0] - from[0]) * -(C.look[2] - C.pos[2]) + (to[1] - from[1]) * (C.look[0] - C.pos[0])) || 1;

/** ONE-TAKE CAMERA (owner approved 2026-12-29), planCam builds on this.
 *  keys = [{ f, pos, look, fov }]: f is the first frame of a new line = the frame the move LANDS on.
 *  Between moves the camera is completely still. Returns camAt(f). Push in more often than out. */
export const oneTake = (keys, move = 32) => (f) => {
  let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++;
  const a = keys[i], b = keys[i + 1] || a, t = b === a ? 0 : M.smooth(ramp(f, Math.max(a.f, b.f - (b.move ?? move)), b.f));
  return { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: 0, flash: 0 };
};

/** In bed, for T.lieCard: returns { up, opts }. Asleep by default (eyes shut, slow breathing).
 *  toss = frame to toss and turn; wake = frame to jolt awake and sit up. */
export const inBed = (f, { toss, wake, seed = 1 } = {}) => {
  const breath = Math.sin((f + seed * 11) * 0.07);
  if (wake != null && f >= wake) {
    const jolt = M.back(ramp(f, wake + 4, wake + 20), 1.4);
    return { up: jolt, opts: { seed, expr: f < wake + 45 ? 'e_surprised' : 'e_happy', blink: f < wake + 3 ? 1 : blinkAt(f, seed) } };
  }
  const t = toss != null ? ramp(f, toss, toss + 40) : 0, w = Math.sin(t * Math.PI * 4) * Math.sin(t * Math.PI);
  return { up: 0.012 * (breath + 1) + 0.09 * Math.abs(w), opts: { seed, expr: 'e_happy', blink: 1, headTilt: 9 * w, bob: 0.008 * breath } };
};

/** Get out of bed from f0 (72 frames): sit up, push the blanket back, sit on the edge, stretch, stand. Draw with T.outOfBedCard. */
export const outOfBed = (f, f0, { seed = 1 } = {}) => {
  const t = f - f0, up = M.smooth(ramp(t, 0, 18)), back = M.smooth(ramp(t, 14, 30)), out = t >= 30;
  if (!out) return { out, up, back, o: { seed, expr: t < 4 ? 'e_happy' : 'e_surprised', blink: t < 4 ? 1 : blinkAt(f, seed), L: 'belly', R: 'belly' } };
  const rise = M.smooth(ramp(t, 52, 70)), stretch = t >= 34 && t < 52;
  return { out, up: 1, back: 1, o: { seed, expr: stretch ? 'e_thinking' : 'e_happy', blink: stretch ? 1 : blinkAt(f, seed),
    sit: 0.9 * (1 - rise), tilt: 10 * Math.sin(Math.PI * rise), headTilt: stretch ? 7 : 0, ...(stretch ? { L: 'wave', R: 'wave' } : {}) } };
};

// ---------- daily life (spread over alive(); item = same object as for pickUp) ----------
const toMouth = (f, f0, item, up, stay, down) => { const t = f - f0, k = M.smooth(ramp(t, 0, up)) * (1 - M.smooth(ramp(t, up + stay, up + stay + down)));
  return { k, o: { R: 'mouth', from: ['hang', 'hold'], k, item } }; };
/** Eat: a bite about every 1.4 s from f0, chewing in between. */
export const eat = (f, f0, item) => { if (f < f0) return { R: 'hold', item };
  const t = (f - f0) % 42, { k, o } = toMouth(t, 0, item, 10, 6, 9); return { ...o, headTilt: 3 * k, ...(t > 22 ? { bob: 0.008 * Math.sin(t * 1.3), expr: 'e_happy' } : {}) }; };
/** Drink: one long sip, head tipped back. */
export const drink = (f, f0, item) => { if (f < f0) return { R: 'hold', item };
  const { k, o } = toMouth(f, f0, item, 14, 30, 14); return { ...o, headTilt: -8 * k, tilt: -2 * k }; };
/** Look at a phone held at the chest, head down, small taps. */
export const usePhone = (f, f0, item) => { const k = M.smooth(ramp(f, f0, f0 + 14));
  return { R: 'hold', from: ['hang', 'hang'], k, item, headTilt: 7 * k + 1.2 * k * Math.sin(f * 0.5) * (Math.sin(f * 0.07) > 0 ? 1 : 0) }; };
/** Open a door on the right: reach at f0, then use .open for T.doorCard. */
export const openDoor = (f, f0) => ({ open: M.smooth(ramp(f, f0 + 16, f0 + 44)), opts: f < f0 ? {} :
  { R: 'knob', from: ['hang', 'hang'], k: M.smooth(ramp(f, f0, f0 + 14)) * (1 - M.smooth(ramp(f, f0 + 30, f0 + 46))) } });

// ---------- FLY CAMERA (boss 2027-01-01): full Stick3D-Pack camera mechanics, port of heistCam.js ----------
// One Catmull-Rom path through many keys. No cuts, no holds unless two keys are identical. y is height above DECK.
const crv = (a, b, c, d, u) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
/** Follow an actor: a key's pos or look = followActor('name', [dx, dy, dz]), relative to their chest. */
export const followActor = (who, off = [0, 0, 0]) => ({ who, off });
/** Orbit an actor from angle a0 to a1 (radians, 0 = front). Spread into the keys list. Keep within +-1.2: cards are flat. */
export const orbit = (t0, t1, who, { a0 = -0.8, a1 = 0.8, r = 3.8, h = 0.5, fov = 46 } = {}) =>
  [0, 1, 2, 3, 4].map((i) => { const u = i / 4, a = a0 + (a1 - a0) * u; return [t0 + (t1 - t0) * u, followActor(who, [r * Math.sin(a), h, r * Math.cos(a)]), followActor(who), fov, 0]; });
/** keys = [[t seconds, pos, look, fov, roll radians]]; track = { name: (t) => [x, y above DECK, z] } (feet);
 *  shakes = [[t, strength]] impact shakes. Returns camAt(f). */
export const flyCam = (keys, { track = {}, shakes = [], DECK = 6, fps = 30 } = {}) => {
  const K = [keys[0], ...keys, keys[keys.length - 1]];
  const res = (p, t) => {
    if (Array.isArray(p)) return [p[0], DECK + p[1], p[2]];
    if (!track[p.who]) throw new Error('flyCam: no track for ' + p.who);
    const a = track[p.who](t); return [a[0] + p.off[0], DECK + a[1] + 0.8 + p.off[1], a[2] + p.off[2]];
  };
  const camAt = (f) => {
    const t = f / fps; let i = 1; while (i < K.length - 3 && t >= K[i + 1][0]) i++;
    const q = [K[i - 1], K[i], K[i + 1], K[i + 2]], u = clamp((t - q[1][0]) / (q[2][0] - q[1][0] || 1));
    const v = (j) => { const P = q.map((k) => res(k[j], t)); return [0, 1, 2].map((n) => crv(P[0][n], P[1][n], P[2][n], P[3][n], u)); };
    const pos = v(1), look = v(2);
    for (const [s, k = 1] of shakes) if (t > s && t < s + 0.55) { const a = Math.exp(-(t - s) / 0.16) * 0.09 * k; pos[0] += a * Math.sin(t * 91); pos[1] += a * Math.sin(t * 77 + 1); pos[2] += a * Math.sin(t * 63 + 2); }
    pos[1] = Math.max(DECK + 0.3, pos[1]);
    return { pos, look, fov: Math.max(14, crv(...q.map((k) => k[3] ?? 46), u)), roll: crv(...q.map((k) => k[4] ?? 0), u), flash: 0 };
  };
  camAt.report = keys.map(([t, , look]) => { const x = Array.isArray(look) ? look[0] : track[look.who](t)[0]; return { t, who: x, follow: x }; });
  return camAt;
};

/** LEGACY, only so older episodes still render. New videos use flyCam. Was:: one take, glide, STOP, hold. A move LANDS as each new line starts; mostly push-ins.
 *  shots = [{ t: second the line starts, on: [x of everyone who must be in frame], y: look height above DECK,
 *    who: speaker x (push in on them), follow or to: where someone walks during the hold, wide: true (new place/person/reveal),
 *    prop: { x, y, z, dist } (macro on a prop) }]
 *  Returns camAt(f); camAt.report lists each move and flags weak ones. */
export const planCam = (shots, { DECK = 6, fps = 30, fov = 36, move = 32, near = 5.2, far = 7.6 } = {}) => {
  const half = Math.tan((fov * Math.PI) / 360) * 0.5625, keys = [], report = [];
  let prev = null;
  for (const s of shots) {
    const close = !!prev && !s.wide && !s.prop && s.who != null;
    const to = [].concat(s.to ?? [], s.follow ?? []);
    const on = close ? [s.who, ...to] : [...s.on, ...to];
    const lo = Math.min(...on), hi = Math.max(...on);
    let x = (lo + hi) / 2, y = (s.y ?? 0.95) + (close ? 0.15 : 0), z = 0, d, kind;
    const fit = Math.max(close ? 3.9 : near, ((hi - lo) / 2 + 0.3) / (half * 0.85));
    if (s.prop) { const m = s.prop; x = m.x; y = m.y ?? 1; z = m.z ?? 0; d = m.dist ?? 1.3; kind = 'macro'; }
    else if (!prev || s.wide) { d = Math.max(far, fit); kind = prev ? 'pull' : 'open'; }
    else {
      d = close ? fit : Math.max(fit, Math.min(prev.d * 0.83, 6.3));
      const side = Math.abs(x - prev.x) / (half * prev.d);
      if (Math.abs(d - prev.d) / prev.d < 0.12 && side < 0.35) d = prev.d * 0.82 >= fit * 0.85 ? prev.d * 0.82 : Math.max(fit, prev.d * 1.22); // too small to notice
      kind = d < prev.d * 0.95 ? 'push' : d > prev.d * 1.05 ? 'pull' : 'glide';
    }
    const weak = !!prev && Math.abs(d - prev.d) / prev.d < 0.12 && Math.abs(x - prev.x) / (half * prev.d) < 0.3;
    keys.push({ f: Math.round(s.t * fps), pos: [x, DECK + y + (s.prop ? 0.1 : 0.4), z + d], look: [x, DECK + y, z], fov, move });
    report.push({ t: s.t, kind, d: +d.toFixed(2), x: +x.toFixed(2), weak, who: close ? s.who : null, follow: close ? (s.follow ?? s.who) : null, prop: !!s.prop });
    prev = { x, d };
  }
  const line = oneTake(keys, move);
  // travel on a curve with a slight bank; the camera is completely still between moves
  const camAt = (f) => {
    const C = line(f);
    let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++;
    const a = keys[i], b = keys[i + 1]; if (!b) return C;
    const start = Math.max(a.f, b.f - move); if (f <= start || f >= b.f) return C;
    const u = Math.sin(Math.PI * M.smooth(ramp(f, start, b.f))), side = i % 2 ? -1 : 1;
    const swing = Math.min(2.2, 0.6 + Math.hypot(...b.pos.map((v, n) => v - a.pos[n])) * 0.25);
    return { ...C, pos: [C.pos[0] + side * swing * u, C.pos[1] + 0.35 * swing * u, C.pos[2] + 0.3 * swing * u], roll: 2 * side * u };
  };
  camAt.report = report; return camAt;
};

// ---------- background people ----------
/** People passing behind the cast. list = [{ look, x0, x1, start (frame), speed (m/s), z, bag }]. Keep z well behind the cast
 *  (negative), use only where passersby make sense, and design the looks fresh per story: add them to the story's CAST
 *  (modern: true) and register it in T.OUTFITS before calling. start and end x must be off screen if the walker appears or
 *  leaves mid-video. Returns actors: out.push(...walkers(f, T, DECK, list)). */
export const walkers = (f, T, DECK, list) => list.flatMap((w, i) => {
  const s = w.s ?? 0.8, dir = Math.sign(w.x1 - w.x0), d = Math.max(0, f - (w.start || 0)) / 30 * (w.speed || 0.6);
  if (f < (w.start || 0) || d > Math.abs(w.x1 - w.x0)) return [];
  const gait = d / (0.54 * s), q = { ...alive(f, i + 3), seed: 70 + i, expr: 'neutral', gait, dir, amt: 1, facing: dir, look: dir, bob: bounce(gait), sway: 0, R: 'hang', ...(w.bag ? { bag: true } : {}) };
  return [{ key: 'bg' + i + JSON.stringify(q, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v)), draw: (p) => T.romanFront(p, w.look, q), x: w.x0 + dir * d, y: DECK, z: w.z ?? -1.2, s, tint: '#a59fb4' }];
});

/** Word-level sync: words = [{ word, start (s) }]. Time of the nth use of a word, for a shot's t. */
export const wordAt = (words, word, nth = 1) => {
  const clean = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const hit = words.filter((w) => clean(w.word) === clean(word))[nth - 1];
  if (!hit) throw new Error('wordAt: no word "' + word + '" #' + nth);
  return hit.start;
};

/** WALK ANYWHERE on the floor. keys = [{ f, x, z }]: between two keys the character walks that straight line
 *  (same x,z twice = stand). Route keys around furniture using the floor plan. C = camAt(f). Returns
 *  { x, z, opts }: put x, z on the actor and spread opts into romanFront. Picks side, front or back view. */
export const walkPath = (f, keys, C, s = 1) => {
  const cyc = 4 * 60 * 0.00225 * s;
  let done = 0, x = keys[0].x, z = keys[0].z, o = { amt: 0, facing: 0, look: 0 };
  for (let i = 0; i + 1 < keys.length; i++) {
    const a = keys[i], b = keys[i + 1], dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz);
    if (f >= b.f) { done += len; x = b.x; z = b.z; continue; }
    if (f < a.f || !len) break;
    const u = (f - a.f) / (b.f - a.f), d = len * u;
    x = a.x + dx * u; z = a.z + dz * u;
    const cx = C.pos[0] - x, cz = C.pos[2] - z, toward = (dx * cx + dz * cz) / (len * (Math.hypot(cx, cz) || 1));
    const depth = Math.abs(toward) > 0.64, dir = depth ? 1 : screenDir(C, [a.x, a.z], [b.x, b.z]);
    const gait = (done + d) / cyc, amt = clamp(Math.min(d, len - d) / (cyc * 0.3));
    o = { gait, dir, amt, depth, back: depth && toward < 0, facing: depth ? 0 : dir, look: depth ? 0 : dir,
      bob: bounce(gait) * amt, sway: depth ? 0.35 * Math.sin(gait * Math.PI * 2) * amt : 0 };
    break;
  }
  return { x, z, opts: o };
};
