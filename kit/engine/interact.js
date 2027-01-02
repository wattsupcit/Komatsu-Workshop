// Komatsu Workshop v6 — Interactive World & Full-Body Puppet Bridge
// Connects Stage 2's 3D interactive anchors (chairs, beds, tables, doors, windows, portable props)
// to Stage 3's articulated 2.5D puppet rig (opts.rig) without props ever vanishing or duplicating.
//
// Usage in story.js:
//   import { createPropTracker, sitOnAnchor, lieOnAnchor, reachAnchor,
//            useDoorAnchor, useWindowAnchor, worldToCard, poseRig, mergeRig } from './interact.js';

export const CM_PX_PER_M = 1000 / 2.25; // matches cardGeo in main.js (y=975 -> ground, 2.25m card height)

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / Math.max(1e-4, b - a));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
const easeIn = (t) => Math.pow(clamp(t), 3);
const EASERS = { smooth, easeOut, easeIn, linear: (t) => clamp(t) };

function normalizeAnchor(a, DECK) {
  if (Array.isArray(a.world)) {
    const [wx, wy, wz] = a.world;
    return { ...a, x: a.x ?? wx, y: a.y ?? (wy - DECK), z: a.z ?? wz, world: [wx, wy, wz] };
  }
  const x = a.x ?? 0, y = a.y ?? 0, z = a.z ?? 0;
  return { ...a, x, y, z, world: [x, DECK + y, z] };
}

/** Resolve an anchor ID, anchor object, or [x, y, z] triple into { x, y, z, world, meta }.
 *  y is relative to DECK (floor = 0); world is [x, DECK + y, z]. */
export function resolveAnchor(ref, anchors = null, DECK = 6) {
  const map = anchors || (typeof globalThis !== 'undefined' && globalThis.__WORLD_ANCHORS) || {};
  if (typeof ref === 'string') {
    const a = map[ref];
    if (!a) throw new Error(`interact: unknown anchor "${ref}"`);
    return normalizeAnchor(a, DECK);
  }
  if (Array.isArray(ref)) {
    const [x, y, z] = ref;
    return { x, y, z, world: [x, DECK + y, z], yaw: 0 };
  }
  if (ref && typeof ref === 'object') return normalizeAnchor(ref, DECK);
  throw new Error('interact: invalid anchor reference');
}

/** Project a 3D world point or Stage 2 anchor into a character's 2D puppet canvas [x, y].
 *  Matches main.js card billboard orientation (rotation.y = camYaw, upright Y axis, y=975 at actor.y). */
export function worldToCard(actor, targetRef, cam, { anchors = null, DECK = 6 } = {}) {
  const ax = actor.x ?? 0;
  const ay = actor.y ?? DECK;
  const az = actor.z ?? 0;
  const s = actor.s || 1;
  const flip = actor.flip ? -1 : 1;

  const t = resolveAnchor(targetRef, anchors, DECK);
  const [tx, ty, tz] = t.world;

  const camPos = cam && cam.pos ? cam.pos : [ax, ay + 1.2, az + 5];
  const camYaw = Math.atan2(camPos[0] - ax, camPos[2] - az) + (actor.yaw || 0);
  const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
  const dx = tx - ax, dy = ty - ay, dz = tz - az;
  const rightM = dx * rx + dz * rz;

  const cardX = 300 + (rightM * CM_PX_PER_M / s) * flip;
  const cardY = 975 - (dy * CM_PX_PER_M / s);
  return [cardX, cardY];
}

function cloneVal(v) {
  return Array.isArray(v) ? v.slice() : (v && typeof v === 'object' ? { ...v } : v);
}

function cloneRig(r) {
  const out = {};
  for (const [k, v] of Object.entries(r || {})) out[k] = cloneVal(v);
  return out;
}

/** Deep-merge two puppet rig objects without clobbering unrelated joints (e.g. sit leg IK + reach arm IK). */
export function mergeRig(a, b) {
  if (!a) return b ? cloneRig(b) : {};
  if (!b) return cloneRig(a);
  const out = cloneRig(a);
  for (const [k, v] of Object.entries(b)) {
    if (v === undefined) continue;
    if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      out[k] = { ...out[k], ...v };
    } else {
      out[k] = cloneVal(v);
    }
  }
  return out;
}

function lerpRigVal(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, t);
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => lerp(v, b[i] ?? v, t));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const out = {};
    const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of keys) {
      if (a[k] !== undefined && b[k] !== undefined) out[k] = lerpRigVal(a[k], b[k], t);
      else out[k] = t < 0.5 ? a[k] : b[k];
    }
    return out;
  }
  return t < 0.5 ? a : b;
}

/** Smoothly interpolate custom full-body puppet keyframes.
 *  keys = [{ f: 0, spine: 0, armR: { shoulder: 20, elbow: -35 }, legL: { hip: -10, knee: 15 }, ease?: 'smooth' }, ...] */
export function poseRig(keys, f) {
  if (!keys || !keys.length) return {};
  if (f <= keys[0].f) {
    const { f: _f, ease: _e, ...rest } = keys[0];
    return cloneRig(rest);
  }
  const last = keys[keys.length - 1];
  if (f >= last.f) {
    const { f: _f, ease: _e, ...rest } = last;
    return cloneRig(rest);
  }
  let i = 0;
  while (i + 1 < keys.length && f >= keys[i + 1].f) i++;
  const a = keys[i], b = keys[i + 1];
  const ease = EASERS[b.ease || 'smooth'] || smooth;
  const t = ease(ramp(f, a.f, b.f));
  const out = {};
  const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
  allKeys.delete('f'); allKeys.delete('ease');
  for (const k of allKeys) {
    if (a[k] !== undefined && b[k] !== undefined) out[k] = lerpRigVal(a[k], b[k], t);
    else if (a[k] !== undefined) out[k] = cloneVal(a[k]);
    else out[k] = cloneVal(b[k]);
  }
  return out;
}

/** Bind a character to sit cleanly on a Stage 2 chair/stool/bench anchor (exact seatY leg IK, no floating).
 *  Returns { x, z, worldYaw, seatAmt, rig }. */
export function sitOnAnchor(f, fStart, fEnd, anchorRef, {
  anchors = null, DECK = 6, dur = 18, lean = 0, standPos = null, facingYaw = null,
} = {}) {
  const a = resolveAnchor(anchorRef, anchors, DECK);
  const inK = smooth(ramp(f, fStart, fStart + dur));
  const outK = fEnd != null ? smooth(ramp(f, fEnd, fEnd + dur)) : 0;
  const seatAmt = clamp(inK * (1 - outK));
  const sx = standPos ? standPos[0] : a.x;
  const sz = standPos ? standPos[1] : a.z;
  const x = lerp(sx, a.x, seatAmt);
  const z = lerp(sz, a.z, seatAmt);
  const seatY = a.seatY ?? a.y ?? 0.45;
  const worldYaw = facingYaw ?? a.yaw ?? 0;
  const spine = lean * seatAmt + 6 * Math.sin(seatAmt * Math.PI);
  return {
    x, z, worldYaw, seatAmt,
    rig: seatAmt > 0.001 ? { seatY, seatAmt, spine } : {},
  };
}

/** Bind a character's lieCard / floorLieCard to a Stage 2 bed or banig anchor. */
export function lieOnAnchor(anchorRef, { anchors = null, DECK = 6, yOffset = 0 } = {}) {
  const a = resolveAnchor(anchorRef, anchors, DECK);
  return { x: a.x, y: DECK + yOffset, z: a.z, worldYaw: a.yaw ?? 0 };
}

/** Reach right or left hand via 2-bone IK to any 3D Stage 2 anchor (mug, handle, switch, windowsill).
 *  Returns { k, target, rig } where rig can be merged into opts.rig via mergeRig(). */
export function reachAnchor(f, f0, f1, actor, targetRef, cam, {
  hand = 'R', anchors = null, DECK = 6, rampFrames = 12, bend = null, front = true, leanAmt = 6,
} = {}) {
  const inK = smooth(ramp(f, f0, f0 + rampFrames));
  const outK = f1 != null ? (1 - smooth(ramp(f, f1 - rampFrames, f1))) : 1;
  const k = clamp(inK * outK);
  if (k <= 0.001) return { k: 0, target: null, rig: {} };
  const target = worldToCard(actor, targetRef, cam, { anchors, DECK });
  const side = hand === 'L' ? -1 : 1;
  const defaultBend = bend ?? (target[0] >= 300 ? 1 : -1);
  const restPt = [300 + side * 95, 690];
  const pt = [lerp(restPt[0], target[0], k), lerp(restPt[1], target[1], k)];
  const leanDir = Math.sign(target[0] - 300) || side;
  const key = hand === 'L' ? 'handL' : 'handR';
  return {
    k,
    target: pt,
    rig: {
      spine: leanDir * leanAmt * k,
      [key]: { target: pt, bend: defaultBend, front, space: 'card' },
    },
  };
}

/** Coordinate a character's 2-bone IK hand reaching a Stage 2 door handle with the 3D hinged door leaf.
 *  Returns { open, k, rig } -> feed open into worldAt(f).doors[doorId], merge rig into actor opts.rig. */
export function useDoorAnchor(f, f0, f1, doorId, actor, cam, {
  anchors = null, DECK = 6, hand = 'R', openFrom = 0, openTo = 1, grabFrames = 12, swingDelay = 8,
} = {}) {
  const handleRef = typeof doorId === 'string' ? `${doorId}.handle` : doorId;
  const openT = smooth(ramp(f, f0 + swingDelay, Math.max(f0 + swingDelay + 6, f1 - 6)));
  const open = lerp(openFrom, openTo, openT);
  const reach = reachAnchor(f, f0, f1, actor, handleRef, cam, {
    hand, anchors, DECK, rampFrames: grabFrames, front: true, leanAmt: 5,
  });
  return { open, k: reach.k, rig: reach.rig };
}

/** Coordinate a character's 2-bone IK hand opening/closing a Stage 2 window with the 3D window sash.
 *  Returns { open, k, rig } -> feed open into worldAt(f).windows[winId], merge rig into actor opts.rig. */
export function useWindowAnchor(f, f0, f1, winId, actor, cam, {
  anchors = null, DECK = 6, hand = 'R', openFrom = 0, openTo = 1, grabFrames = 12,
} = {}) {
  const sillRef = typeof winId === 'string' ? `${winId}.sill` : winId;
  const openT = smooth(ramp(f, f0 + 6, Math.max(f0 + 12, f1 - 6)));
  const open = lerp(openFrom, openTo, openT);
  const reach = reachAnchor(f, f0, f1, actor, sillRef, cam, {
    hand, anchors, DECK, rampFrames: grabFrames, front: true, leanAmt: 4,
  });
  return { open, k: reach.k, rig: reach.rig };
}

/** Persistent Prop State Machine (anti-vanishing, anti-duplication).
 *  Every portable prop has ONE owner at any frame f: 'world', an actorId, or an explicit terminal state
 *  ('broken' | 'gone' | 'pocketed'). Safe for non-sequential sharded rendering. */
export function createPropTracker(propDefs, anchors = null, DECK = 6) {
  const defs = {};
  for (const [id, cfg] of Object.entries(propDefs || {})) {
    defs[id] = {
      id,
      art: cfg.art || null,
      draw: cfg.draw || null,
      grip: cfg.grip || [300, 560],
      s: cfg.s ?? 0.30,
      followArm: !!cfg.followArm,
      initOwner: cfg.holder || 'world',
      initHand: cfg.hand || 'R',
      initOn: cfg.on || null,
      initPos: cfg.pos || null,
      initRot: cfg.rot || [0, 0, 0],
    };
  }
  const events = [];

  const addEvent = (f, ev) => {
    events.push({ f, order: events.length, ...ev });
    return api;
  };

  const resolvePos = (on, pos) => {
    if (pos) return pos.slice();
    if (on) {
      const a = resolveAnchor(on, anchors, DECK);
      return [a.x, a.y, a.z];
    }
    return null;
  };

  const stateAt = (f, propId) => {
    const d = defs[propId];
    if (!d) throw new Error(`PropTracker: unknown prop "${propId}"`);
    let st = {
      id: propId,
      owner: d.initOwner,
      hand: d.initHand,
      on: d.initOn,
      pos: resolvePos(d.initOn, d.initPos),
      rot: d.initRot ? d.initRot.slice() : [0, 0, 0],
      state: d.initOwner === 'world' ? 'world' : 'held',
    };
    const sorted = events
      .filter((e) => e.propId === propId && e.f <= f)
      .sort((a, b) => (a.f - b.f) || (a.order - b.order));
    for (const e of sorted) {
      if (e.type === 'pickUp') {
        st.owner = e.actorId;
        st.hand = e.hand || 'R';
        st.state = 'held';
        st.on = null;
      } else if (e.type === 'handOff') {
        st.owner = e.toActorId;
        st.hand = e.hand || 'R';
        st.state = 'held';
        st.on = null;
      } else if (e.type === 'putDown') {
        st.owner = 'world';
        st.hand = null;
        st.state = 'world';
        st.on = typeof e.target === 'string' ? e.target : null;
        st.pos = resolvePos(st.on, Array.isArray(e.target) ? e.target : null);
        if (e.rot) st.rot = e.rot.slice();
      } else if (e.type === 'setState') {
        st.state = e.state;
        st.owner = e.state === 'world' ? 'world' : e.state;
        if (e.pos) st.pos = e.pos.slice();
      }
    }
    return st;
  };

  const api = {
    defs,
    events,
    pickUp: (f, propId, actorId, hand = 'R') => addEvent(f, { type: 'pickUp', propId, actorId, hand }),
    handOff: (f, propId, fromActorId, toActorId, hand = 'R') => addEvent(f, { type: 'handOff', propId, fromActorId, toActorId, hand }),
    putDown: (f, propId, target, rot = null) => addEvent(f, { type: 'putDown', propId, target, rot }),
    setState: (f, propId, state, pos = null) => addEvent(f, { type: 'setState', propId, state, pos }),
    stateAt,

    /** Feed directly into worldAt(f).props so 3D world props hide while held and reappear where placed. */
    worldProps(f) {
      const out = {};
      for (const id of Object.keys(defs)) {
        const st = stateAt(f, id);
        out[id] = {
          visible: st.owner === 'world' && st.state === 'world',
          owner: st.owner,
          state: st.state,
          ...(st.pos ? { pos: st.pos } : {}),
          ...(st.rot ? { rot: st.rot } : {}),
        };
      }
      return out;
    },

    /** Feed directly into romanFront opts.item (hand='R') or opts.itemL (hand='L'). */
    heldItem(f, actorId, hand = 'R', T = null) {
      for (const [id, d] of Object.entries(defs)) {
        const st = stateAt(f, id);
        if (st.state === 'held' && st.owner === actorId && st.hand === hand) {
          const drawFn = d.draw || (d.art && T && T.prop ? (p) => T.prop(p, d.art) : null);
          if (!drawFn) return null;
          return { propId: id, draw: drawFn, grip: d.grip, s: d.s, followArm: d.followArm };
        }
      }
      return null;
    },

    /** Generate smooth 2-bone IK reach + slight bend during a pickup or putdown at fAction. */
    actionRig(f, fAction, propId, actor, cam, { hand = 'R', halfDur = 14, targetOverride = null } = {}) {
      const stBefore = stateAt(Math.max(0, fAction - 1), propId);
      const stAfter = stateAt(fAction, propId);
      const worldPt = targetOverride || stBefore.pos || stAfter.pos;
      if (!worldPt) return {};
      const reach = reachAnchor(f, fAction - halfDur, fAction + halfDur, actor, worldPt, cam, {
        hand, anchors, DECK, rampFrames: Math.max(6, Math.round(halfDur * 0.7)), front: true, leanAmt: 9,
      });
      if (reach.k <= 0.001) return {};
      const crouchDy = worldPt[1] < 0.45 ? 45 * reach.k : 0;
      return mergeRig(reach.rig, crouchDy ? { pelvis: { dy: crouchDy } } : {});
    },

    /** Conservation audit helper: checks no prop has invalid state. */
    auditAt(f) {
      const issues = [];
      for (const id of Object.keys(defs)) {
        const st = stateAt(f, id);
        if (st.state === 'world' && !st.pos) issues.push(`prop "${id}" is in world without a resting position`);
        if (st.state === 'held' && (!st.owner || st.owner === 'world')) issues.push(`prop "${id}" marked held without an actor owner`);
      }
      return issues;
    },
  };
  return api;
}
