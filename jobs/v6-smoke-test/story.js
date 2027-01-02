import { addCast } from './cast.js';
import { lipFor, wordFrame } from './lips.js';
import { alive, walkPath, flyCam, surprise } from './motion.js';
import { createPropTracker, useDoorAnchor, useWindowAnchor, poseRig, mergeRig } from './interact.js';
export { SETS } from './world.js';
export const FPS = 30, TOTAL = 241, DECK = 6;
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 20, leaves: 0 };
const dusk = { az: 150, el: 30, sky: '#b9c4ee', ground: '#7a6a58', hemi: 1.15, sun: '#ffd2a0', sunI: 1.7, fog: '#9fb0d8', fogNear: 40, fogFar: 300, skyTop: '#4a64a8', skyHor: '#f0b890', sat: 1.08, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.24, shadowExt: 14 };
export const LIGHTS = { dusk };
export const SHOTS = [{ id: 'a', a: 0, b: TOTAL - 1, light: 'dusk' }];
export const shotAt = () => SHOTS[0];
export const lightFor = () => ({ ...dusk });

export const camAt = flyCam([
  [0, [-0.3, 1.75, 4.4], [-0.35, 1.25, -1.5], 46],
  [2.4, [-0.25, 1.65, 3.5], [-0.35, 1.15, -0.8], 45],
  [3.4, [-0.3, 1.65, 3.8], [-0.35, 1.15, -0.8], 46],
  [4.1, [0.15, 1.65, 3.9], [0.15, 1.15, -0.8], 46],
  [4.9, [0.35, 1.65, 2.9], [0.55, 1.15, -1.6], 45],
  [6.2, [0.4, 1.65, 2.9], [0.6, 1.15, -1.6], 45],
  [7.0, [0.25, 1.7, 3.8], [0.3, 1.1, -0.8], 46],
  [7.5, [0.15, 1.7, 3.5], [0.2, 1.1, -0.8], 45],
  [8.03, [0.15, 1.7, 3.5], [0.2, 1.1, -0.8], 45],
]);

const fPick = 70, fPut = 226, fDoor = 2, fWin = 144;
const PROPS = createPropTracker({
  coffee_mug: { on: 'table_01.left', s: 0.26, grip: [300, 520], draw: (p) => {
    p.poly([[225, 420], [375, 420], [362, 620], [238, 620]], '#f6ecd4', 12);
    p.poly([[235, 420], [365, 420], [360, 455], [240, 455]], '#4a2c1c', 6);
    p.stroke([[228, 465], [180, 475], [182, 555], [236, 565]], 26, '#f6ecd4');
  } },
});
PROPS.pickUp(fPick, 'coffee_mug', 'Juan', 'R');
PROPS.putDown(fPut, 'coffee_mug', 'table_01.right');

// path keys: in through the door, to the table, to the window, back to the table
const LEG1 = [{ f: 16, x: -1.0, z: -3.0 }, { f: 36, x: -1.0, z: -1.5 }, { f: 58, x: -0.7, z: -0.45 }];
const LEG2 = [{ f: 106, x: -0.7, z: -0.45 }, { f: 122, x: 0.5, z: -0.25 }, { f: 129, x: 0.85, z: -0.65 }, { f: 143, x: 1.17, z: -1.8 }];
const LEG3 = [{ f: 198, x: 1.17, z: -1.8 }, { f: 213, x: 0.9, z: -0.6 }, { f: 222, x: -0.12, z: -0.4 }];
const place = (f) => {
  const keys = f < 106 ? LEG1 : f < 198 ? LEG2 : LEG3;
  const walking = (f >= 16 && f < 58) || (f >= 106 && f < 143) || (f >= 198 && f < 222);
  const w = walkPath(f, keys, camAt(f), 1);
  if (walking) return { x: w.x, z: w.z, o: w.opts, yaw: w.opts.worldYaw };
  const yaw = f >= 143 && f < 180 ? -0.35 : 0;
  return { x: w.x, z: w.z, o: {}, yaw };
};
// stand on top of the rug (top face ~4.4 cm) so the shoes stay visible
const floorY = (x, z) => DECK + (Math.abs(x) < 0.95 && z > -1.15 && z < 0.15 ? 0.05 : 0.012);
const me = (f) => { const p = place(f); return { x: p.x, y: floorY(p.x, p.z), z: p.z, s: 1 }; };

const door = (f) => useDoorAnchor(f, fDoor, 32, 'front_door', me(f), camAt(f));
const win = (f) => useWindowAnchor(f, fWin, 192, 'side_window', me(f), camAt(f), { hand: 'L' });

const rigAt = (f) => {
  let rig = {};
  // mug carried at waist, raised on "Ayos"
  if (f >= fPick && f < fPut) {
    const k = poseRig([{ f: fPick, t: [405, 660] }, { f: 82, t: [405, 660] }, { f: 92, t: [455, 450] }, { f: 104, t: [455, 450] }, { f: 112, t: [405, 650] }], f);
    rig = { handR: { target: k.t, bend: 1, front: true } };
  }
  rig = mergeRig(rig, door(f).rig);
  rig = mergeRig(rig, win(f).rig);
  // window pose A: lean toward the sill
  if (f >= 158 && f < 182) rig = mergeRig(rig, poseRig([{ f: 158, spine: 0, neck: 0 }, { f: 168, spine: -14, neck: -8 }, { f: 176, spine: -16, neck: -10 }, { f: 182, spine: 0, neck: 0 }], f));
  // window pose B: startled, both arms up, legs braced
  if (f >= 180 && f < 199) {
    const k = poseRig([{ f: 180, l: [205, 690], r: [405, 660], a: [262, 968], b: [338, 968], s: 0 }, { f: 187, l: [120, 370], r: [480, 370], a: [215, 968], b: [385, 968], s: -7 }, { f: 193, l: [125, 380], r: [475, 380], a: [215, 968], b: [385, 968], s: -6 }, { f: 198, l: [205, 690], r: [405, 650], a: [262, 968], b: [338, 968], s: 0 }], f);
    rig = mergeRig(rig, { spine: k.s, handL: { target: k.l, bend: -1, front: true }, handR: { target: k.r, bend: 1, front: true }, legL: { footTarget: k.a, bend: 1 }, legR: { footTarget: k.b, bend: -1 } });
  }
  rig = mergeRig(rig, PROPS.actionRig(f, fPick, 'coffee_mug', me(f), camAt(f), { halfDur: 12 }));
  rig = mergeRig(rig, PROPS.actionRig(f, fPut, 'coffee_mug', me(f), camAt(f), { halfDur: 12, targetOverride: [0.32, 0.7525, -0.9] }));
  return rig;
};

export const worldAt = (f) => ({
  doors: { front_door: door(f).open },
  windows: { side_window: win(f).open },
  props: {
    ...PROPS.worldProps(f),
    curtain_l: { pos: [0.015 * Math.sin(f * 0.11), 0, 0] },
    curtain_r: { pos: [0.015 * Math.sin(f * 0.11 + 2), 0, 0] },
    pendant: { pos: [0.012 * Math.sin(f * 0.07), 0, 0] },
    clock_hand: { pos: [Math.floor(f / 15) % 2 ? 0.012 : 0, 0, 0] },
  },
});

export const actorsAt = (f, T) => {
  addCast(T);
  const p = place(f), a = alive(f, 4), lip = lipFor('Juan', f);
  const startled = f >= 180 && f < 199;
  const expr = startled ? 'e_surprised' : f < 80 ? 'e_happy' : f < 106 ? 'e_happy' : f < 146 ? 'e_happy' : f < 180 ? 'e_thinking' : 'e_surprised';
  const opts = {
    seed: 4, ...a, L: 'hang', R: 'hang', expr, lip, ...p.o, ...(startled ? surprise(f, 180) : {}),
    rig: rigAt(f), item: PROPS.heldItem(f, 'Juan', 'R', T),
  };
  return [{ key: 'juan' + f, x: p.x, y: floorY(p.x, p.z), z: p.z, worldYaw: p.yaw, draw: (pen) => T.romanFront(pen, 'juanSmoke', opts) }];
};

const steam = (f) => {
  const st = PROPS.stateAt(f, 'coffee_mug');
  if (st.state !== 'world') return [];
  const x = f >= fPut ? 0.32 : -0.32;
  return [{ key: 'steam' + Math.floor(f / 2), x, y: DECK + 0.9, z: -0.9, s: 0.25, blob: false, draw: (p) => {
    for (const d of [-40, 40]) p.stroke([0, 1, 2, 3, 4].map((i) => [300 + d + 35 * Math.sin(i * 1.4 + f * 0.18 + d), 960 - i * 110]), 22, '#f6f2e8');
  } }];
};
export const fxAt = (f) => steam(f);
export const dofAt = () => ({ focus: 5, cinf: 0 });
