// "Ang Kapre sa Puno ng Balete" (kapre-balete) — 1904 frames @ 30 fps (63.48 s)
import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, walk, q } from './motion.js';

export const TOTAL = 1904;

export const SHOTS = [
  { id: 'S01', a: 0,    b: 175,  light: 'night_eerie' },
  { id: 'S02', a: 176,  b: 324,  light: 'dusk_barrio' },
  { id: 'S03', a: 325,  b: 484,  light: 'night_kapre' },
  { id: 'S04', a: 485,  b: 660,  light: 'night_trail' },
  { id: 'S05', a: 661,  b: 716,  light: 'night_smoke' },
  { id: 'S06', a: 717,  b: 820,  light: 'night_kapre' },
  { id: 'S07', a: 821,  b: 945,  light: 'night_trail' },
  { id: 'S08', a: 946,  b: 1060, light: 'night_sting' },
  { id: 'S09', a: 1061, b: 1318, light: 'night_loop'  },
  { id: 'S10', a: 1319, b: 1540, light: 'dawn_gold'   },
  { id: 'S11', a: 1541, b: 1720, light: 'dawn_gold'   },
  { id: 'S12', a: 1721, b: 1903, light: 'dawn_bright' },
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
  night_eerie: {
    sky: '#4a6b99', ground: '#1a2633', hemi: 0.95,
    sun: '#b8d4ff', sunI: 1.55, az: -115, el: 32,
    skyTop: '#0d192b', skyHor: '#233b5c', sunDisc: '#e8f2ff', sunSize: 0.0022,
    fog: '#1c304a', fogNear: 18, fogFar: 95,
    sat: 1.05, gain: '#eef4ff', lift: '#050812', vig: 0.28, rays: 0.22,
    waterDeep: '#16354d', waterShal: '#2d5c78', glint: '#b8e0ff',
  },
  dusk_barrio: {
    sky: '#6a7ba8', ground: '#2a2a38', hemi: 1.05,
    sun: '#ffd4a3', sunI: 1.65, az: -130, el: 22,
    skyTop: '#1b2645', skyHor: '#4d4869', sunDisc: '#ffdca8', sunSize: 0.002,
    fog: '#353754', fogNear: 24, fogFar: 115,
    sat: 1.08, gain: '#fff6eb', lift: '#080710', vig: 0.22, rays: 0.16,
    waterDeep: '#203b54', waterShal: '#3d6a82', glint: '#ffe6c7',
  },
  night_kapre: {
    sky: '#4b6b96', ground: '#1c242e', hemi: 1.0,
    sun: '#c9ddff', sunI: 1.6, az: -95, el: 28,
    skyTop: '#0b1424', skyHor: '#243c5e', sunDisc: '#f0f7ff', sunSize: 0.0032,
    fog: '#1a2c47', fogNear: 20, fogFar: 100,
    sat: 1.08, gain: '#f2f6ff', lift: '#060810', vig: 0.26, rays: 0.26,
    waterDeep: '#153147', waterShal: '#2c5873', glint: '#c4e4ff',
  },
  night_trail: {
    sky: '#5678a6', ground: '#24303b', hemi: 1.1,
    sun: '#cce0ff', sunI: 1.7, az: -65, el: 34,
    skyTop: '#0f1c30', skyHor: '#284266', sunDisc: '#eef5ff', sunSize: 0.0022,
    fog: '#213654', fogNear: 22, fogFar: 105,
    sat: 1.08, gain: '#f5f8ff', lift: '#060912', vig: 0.22, rays: 0.15,
    waterDeep: '#183a54', waterShal: '#356c8a', glint: '#d4ecff',
  },
  night_smoke: {
    sky: '#5c7a99', ground: '#25313a', hemi: 1.1,
    sun: '#c7d9f0', sunI: 1.5, az: -70, el: 30,
    skyTop: '#132033', skyHor: '#354c66', sunDisc: '#dce8f5', sunSize: 0.0018,
    fog: '#35495e', fogNear: 12, fogFar: 65,
    sat: 0.96, gain: '#edf3fa', lift: '#0a0e16', vig: 0.28, rays: 0.12,
    waterDeep: '#183a54', waterShal: '#356c8a', glint: '#d4ecff',
  },
  night_sting: {
    sky: '#5a6d96', ground: '#1d2430', hemi: 1.0,
    sun: '#b5d0ff', sunI: 1.55, az: -85, el: 26,
    skyTop: '#0a1222', skyHor: '#2e415c', sunDisc: '#d9e8ff', sunSize: 0.002,
    fog: '#2b3e57', fogNear: 10, fogFar: 55,
    sat: 0.94, gain: '#e8f0fa', lift: '#080b14', vig: 0.34, rays: 0.15,
    waterDeep: '#143045', waterShal: '#2b5570', glint: '#b8dcff',
  },
  night_loop: {
    sky: '#587aa8', ground: '#24323d', hemi: 1.15,
    sun: '#cfe3ff', sunI: 1.75, az: -60, el: 36,
    skyTop: '#0e1b30', skyHor: '#274366', sunDisc: '#eef5ff', sunSize: 0.002,
    fog: '#203754', fogNear: 20, fogFar: 95,
    sat: 1.06, gain: '#f5f8ff', lift: '#060a14', vig: 0.24, rays: 0.15,
    waterDeep: '#122b40', waterShal: '#244d66', glint: '#7daac9',
  },
  dawn_gold: {
    sky: '#ffd9a8', ground: '#6e5c42', hemi: 1.15,
    sun: '#ffcf87', sunI: 2.0, az: -120, el: 18,
    skyTop: '#4c7cb3', skyHor: '#ffd59c', sunDisc: '#fff2cc', sunSize: 0.003,
    fog: '#e8c499', fogNear: 32, fogFar: 165,
    sat: 1.12, gain: '#fff8ed', lift: '#0a0602', vig: 0.18, rays: 0.35,
    waterDeep: '#2e6b82', waterShal: '#59a3b8', glint: '#fff2d1',
  },
  dawn_bright: {
    sky: '#c2e4ff', ground: '#6d784c', hemi: 1.2,
    sun: '#fff0d4', sunI: 2.05, az: -105, el: 28,
    skyTop: '#4a8fd4', skyHor: '#d6eeff', sunDisc: '#fff9e6', sunSize: 0.0025,
    fog: '#c9e3f5', fogNear: 40, fogFar: 200,
    sat: 1.12, gain: '#ffffff', lift: '#020406', vig: 0.15, rays: 0.25,
    waterDeep: '#2c718f', waterShal: '#59adc4', glint: '#ffffff',
  },
};

export const lightFor = (S) => LIGHTS[S.light];

export function worldAt(f) {
  const shake = f >= 946 && f <= 1045 ? Math.max(0, 1 - (f - 946) / 99) : 0;
  const mist = f >= 965 && f <= 1060 ? ramp(f, 965, 1020) : (f >= 661 && f <= 716 ? 0.35 * ramp(f, 661, 695) : 0);
  return {
    treeShake: shake,
    mist,
    lampsOn: f < 1318,
  };
}

export function camAt(f) {
  let c;
  if (f <= 175) {
    // S01: Hook — Balete trunk & swirling smoke, tilting gently up to glowing Kapre on high branch
    c = camFromKeys([
      { f: 0,   pos: [1.3, 3.4, 11.8], look: [1.2, 4.4, -1.6], fov: 46, roll: 0 },
      { f: 175, pos: [2.1, 5.4, 10.8], look: [1.9, 7.4, -1.1], fov: 45, roll: -1.5, ease: 'smooth' },
    ], f);
  } else if (f <= 324) {
    // S02: Wide Barrio Reveal — villagers hurrying away from Balete (100% clear of houses!)
    c = camFromKeys([
      { f: 176, pos: [-11.5, 2.5, 11.0], look: [-11.5, 1.3, 0.2], fov: 46, roll: 0 },
      { f: 324, pos: [-15.2, 2.7, 11.2], look: [-15.2, 1.3, 0.2], fov: 46, roll: 0, ease: 'smooth' },
    ], f);
  } else if (f <= 484) {
    // S03: Kapre Reveal high on main Balete branch (unobstructed!)
    c = camFromKeys([
      { f: 325, pos: [2.6, 7.8, 7.8],  look: [2.4, 8.2, -1.1], fov: 44, roll: -1.5 },
      { f: 484, pos: [2.4, 8.2, 6.4],  look: [2.4, 8.3, -1.1], fov: 42, roll: 2.0, ease: 'smooth' },
    ], f);
  } else if (f <= 660) {
    // S04: Mang Cardo strutting cockily from fiesta toward Balete
    c = camFromKeys([
      { f: 485, pos: [-8.5, 1.5, 7.4], look: [-8.5, 1.05, 0.4], fov: 44, roll: 0 },
      { f: 660, pos: [-0.8, 1.5, 7.4], look: [-0.8, 1.05, 0.4], fov: 44, roll: 0, ease: 'smooth' },
    ], f);
  } else if (f <= 716) {
    // S05: Thick smoke engulfs Cardo
    c = camFromKeys([
      { f: 661, pos: [0.2, 1.45, 7.0], look: [0.0, 1.05, 0.4], fov: 44, roll: 0 },
      { f: 716, pos: [0.1, 1.45, 6.1], look: [0.0, 1.15, 0.4], fov: 42, roll: 1.5, ease: 'easeOut' },
    ], f);
  } else if (f <= 820) {
    // S06: Close-up insert on giant glowing red cigar ember
    c = camFromKeys([
      { f: 717, pos: [2.6, 8.5, 3.8],  look: [2.6, 8.6, -0.7], fov: 40, roll: -1 },
      { f: 820, pos: [2.6, 8.6, 2.9],  look: [2.6, 8.65, -0.7], fov: 38, roll: 2, ease: 'smooth' },
    ], f);
  } else if (f <= 945) {
    // S07: Low-angle MCU — Cardo shouts "Hoy, baba ka diyan!"
    c = camFromKeys([
      { f: 821, pos: [0.3, 1.1, 6.6],  look: [0.0, 1.2, 0.4], fov: 44, roll: 0 },
      { f: 945, pos: [0.1, 1.0, 5.8],  look: [0.0, 1.25, 0.4], fov: 42, roll: -2, ease: 'easeOut' },
    ], f, { kicks: [{ f: 894, a: 0.04 }] });
  } else if (f <= 1060) {
    // S08: Twist sting — Balete shakes & mist swallows road
    c = camFromKeys([
      { f: 946,  pos: [0.0, 1.6, 7.4],  look: [0.0, 1.8, -0.5], fov: 44, roll: 0 },
      { f: 970,  pos: [0.5, 2.2, 9.8],  look: [0.0, 2.4, -1.2], fov: 48, roll: 4.5, ease: 'easeOut' },
      { f: 1060, pos: [-0.8, 2.4, 11.4], look: [-0.4, 2.1, -1.2], fov: 50, roll: -2.5, ease: 'smooth' },
    ], f, { kicks: [{ f: 948, a: 0.14 }, { f: 966, a: 0.09 }] });
  } else if (f <= 1165) {
    // S09a: Running past giant mossy boulder (x=14)
    c = camFromKeys([
      { f: 1061, pos: [11.0, 1.5, 7.8], look: [11.5, 1.05, 0.0], fov: 44, roll: 2 },
      { f: 1165, pos: [16.5, 1.5, 7.8], look: [16.2, 1.05, 0.0], fov: 44, roll: -2, ease: 'smooth' },
    ], f);
  } else if (f <= 1198) {
    // S09b: Splashing across shallow creek (x=22)
    c = camFromKeys([
      { f: 1166, pos: [20.5, 1.5, 7.8], look: [20.8, 1.0, 0.2], fov: 44, roll: -2 },
      { f: 1198, pos: [23.6, 1.5, 7.8], look: [23.4, 1.0, 0.2], fov: 44, roll: 2, ease: 'smooth' },
    ], f);
  } else if (f <= 1245) {
    // S09c: Zooming past Bantay the sleeping dog (x=30)
    c = camFromKeys([
      { f: 1199, pos: [28.6, 1.4, 7.8], look: [29.2, 0.95, 0.0], fov: 44, roll: 1.5 },
      { f: 1245, pos: [31.5, 1.4, 7.8], look: [31.2, 0.95, 0.0], fov: 44, roll: -1.5, ease: 'smooth' },
    ], f);
  } else if (f <= 1318) {
    // S09d: Dizzy loop back past boulder again -> 6-frame white dawn flash!
    c = camFromKeys([
      { f: 1246, pos: [12.5, 1.5, 8.2], look: [13.5, 1.05, 0.0], fov: 46, roll: -3.5 },
      { f: 1318, pos: [16.5, 1.6, 8.2], look: [15.5, 1.05, 0.0], fov: 46, roll: 3.5, ease: 'smooth' },
    ], f);
    c.flash = ramp(f, 1312, 1318);
  } else if (f <= 1540) {
    // S10: Golden dawn — Cardo slumped barefoot under Balete
    c = camFromKeys([
      { f: 1319, pos: [0.4, 2.0, 8.0],  look: [0.0, 0.85, 0.3], fov: 44, roll: 0 },
      { f: 1470, pos: [0.2, 1.35, 6.8], look: [0.0, 0.72, 0.3], fov: 44, roll: 0, ease: 'smooth' },
      { f: 1540, pos: [0.0, 1.15, 6.2], look: [0.0, 0.65, 0.3], fov: 42, roll: 0, ease: 'smooth' },
    ], f);
    c.flash = Math.max(0, 1 - ramp(f, 1319, 1325));
  } else if (f <= 1720) {
    // S11: Continuous tilt-up from Cardo looking up -> pair of blue tsinelas hanging neatly on top branch!
    c = camFromKeys([
      { f: 1541, pos: [0.4, 1.45, 7.2],  look: [0.0, 1.1, 0.3],     fov: 44, roll: 0 },
      { f: 1620, pos: [1.8, 6.2, 7.6],   look: [1.8, 6.6, -1.0],    fov: 43, roll: 0, ease: 'smooth' },
      { f: 1685, pos: [2.4, 10.05, 5.0], look: [2.4, 10.05, -1.0],  fov: 40, roll: 0, ease: 'smooth' },
      { f: 1720, pos: [2.4, 10.1, 4.5],  look: [2.4, 10.05, -1.0],  fov: 39, roll: 0, ease: 'smooth' },
    ], f);
  } else {
    // S12: Comedic wide pull-back — tiny barefoot Cardo jumping futilely at the giant Balete base!
    c = camFromKeys([
      { f: 1721, pos: [0.8, 4.2, 16.5], look: [0.6, 4.8, -1.2], fov: 48, roll: 0 },
      { f: 1903, pos: [1.4, 5.0, 19.6], look: [0.8, 5.2, -1.2], fov: 50, roll: 0, ease: 'smooth' },
    ], f);
  }
  return c;
}

export function dofAt(f) {
  if (f >= 717 && f <= 820) return { focus: 4.0, cinf: 8 };
  if (f >= 661 && f <= 716) return { focus: 6.2, cinf: 7 };
  if (f >= 821 && f <= 945) return { focus: 5.8, cinf: 7 };
  if (f >= 1650 && f <= 1720) return { focus: 5.8, cinf: 7 };
  return { focus: 8, cinf: 0 };
}

export function actorsAt(f, T) {
  const out = [];
  const ic = idle(f, 3);
  const blC = blinkAt(f, 3);

  // S01: Shadowy Kapre perched high on main branch
  if (f <= 175) {
    const puff = 0.5 + 0.5 * Math.sin(f * 0.08);
    out.push({
      key: `kapre_s1_${q(puff, 1)}`,
      x: 2.4, y: 6.75, z: -1.1, s: 1.5, blob: false,
      draw: (p) => T.drawKapre(p, { puff, eyesGlow: 0.9 }),
    });
  }

  // S02: Villagers hurrying left away from the Balete
  if (f >= 176 && f <= 324) {
    const w1 = walk(f, 176, 0.95, 0.75);
    const xBase = -10.5 - w1.dist;
    const i1 = idle(f, 11), i2 = idle(f, 19), i3 = idle(f, 27);
    out.push({
      key: `nena_${q(w1.phase, 1)}_${blinkAt(f, 11)}`,
      x: xBase, y: 0, z: 0.5, s: 0.98, flip: true,
      draw: (p) => T.drawVillager(p, 'nena', { phase: w1.phase, expr: 'worried', blink: blinkAt(f, 11), bob: i1.bob, lookX: -10 }),
    });
    out.push({
      key: `ben_${q(w1.phase, 1)}_${blinkAt(f, 19)}`,
      x: xBase - 1.35, y: 0, z: -0.2, s: 1.02, flip: true,
      draw: (p) => T.drawVillager(p, 'ben', { phase: (w1.phase + 0.35) % 1, expr: 'worried', blink: blinkAt(f, 19), bob: i2.bob, lookX: -10 }),
    });
    out.push({
      key: `toto_${q(w1.phase, 1)}_${blinkAt(f, 27)}`,
      x: xBase + 1.05, y: 0, z: 0.9, s: 0.9, flip: true,
      draw: (p) => T.drawVillager(p, 'toto', { phase: (w1.phase + 0.65) % 1, expr: 'shock', blink: blinkAt(f, 27), bob: i3.bob, lookX: -10 }),
    });
  }

  // S03: Kapre full reveal high on main branch
  if (f >= 325 && f <= 484) {
    const puff = 0.5 + 0.5 * Math.sin(f * 0.12);
    out.push({
      key: `kapre_s3_${q(puff, 1)}`,
      x: 2.4, y: 6.7, z: -1.1, s: 1.55, blob: false,
      draw: (p) => T.drawKapre(p, { puff, eyesGlow: 1.0 }),
    });
  }

  // S04: Mang Cardo strutting cockily down the road under Balete
  if (f >= 485 && f <= 660) {
    const w = walk(f, 485, 1.35, 0.85);
    const x = -8.5 + w.dist;
    out.push({
      key: `cardo_s4_${q(w.phase, 1)}_${blC}`,
      x, y: 0, z: 0.4, s: 1.0,
      draw: (p) => T.drawCardo(p, { pose: 'strut', expr: 'smug', phase: w.phase, bob: ic.bob, headTilt: ic.headTilt, blink: blC }),
    });
  }

  // S05: Cardo stops, waving thick smoke away
  if (f >= 661 && f <= 716) {
    const ph = ((f - 661) / 14) % 1;
    out.push({
      key: `cardo_s5_${q(ph, 1)}_${blC}`,
      x: 0.0, y: 0, z: 0.4, s: 1.0,
      draw: (p) => T.drawCardo(p, { pose: 'waveSmoke', expr: 'annoyed', phase: ph, bob: ic.bob, headTilt: -4 + ic.headTilt, blink: blC }),
    });
  }

  // S06: Close-up insert of the giant glowing red cigar + Kapre eyes behind
  if (f >= 717 && f <= 820) {
    const glow = 0.5 + 0.5 * Math.sin(f * 0.22);
    out.push({
      key: `kapre_bg_s6_${q(glow, 1)}`,
      x: 1.8, y: 7.0, z: -1.8, s: 1.5, blob: false, tint: '#9aa8bd',
      draw: (p) => T.drawKapre(p, { puff: glow, eyesGlow: 1.0 }),
    });
    out.push({
      key: `cigar_s6_${q(glow, 1)}`,
      x: 2.6, y: 7.55, z: -0.7, s: 1.05, blob: false, order: 4,
      draw: (p) => T.fxGiantCigar(p, glow),
    });
  }

  // S07: Cardo hands on hips -> shouting "Hoy, baba ka diyan!"
  if (f >= 821 && f <= 945) {
    const shouting = f >= 875;
    out.push({
      key: `cardo_s7_${shouting ? 'sh' : 'hp'}_${blC}`,
      x: 0.0, y: 0, z: 0.4, s: 1.0,
      draw: (p) => T.drawCardo(p, { pose: shouting ? 'shout' : 'hips', expr: shouting ? 'shout' : 'smug', bob: ic.bob, headTilt: shouting ? -6 : ic.headTilt, blink: blC }),
    });
  }

  // S08: Twist sting — Cardo shocked as tree shakes & mist rolls in
  if (f >= 946 && f <= 1060) {
    const j = Math.sin(f * 1.6) * 0.06 * Math.max(0, 1 - (f - 946) / 60);
    out.push({
      key: `cardo_s8_${blC}`,
      x: j, y: 0, z: 0.4, s: 1.0,
      draw: (p) => T.drawCardo(p, { pose: 'shock', expr: 'shock', bob: ic.bob, headTilt: 5, blink: 0 }),
    });
  }

  // S09: Panicked running loop past boulder (x=14), creek (x=22), sleeping dog (x=30), and loop again!
  if (f >= 1061 && f <= 1318) {
    let x = 11;
    let ph = ((f - 1061) / 10) % 1;
    if (f <= 1165) x = lerp(10.5, 17.5, (f - 1061) / 104);
    else if (f <= 1198) x = lerp(19.8, 24.4, (f - 1166) / 32);
    else if (f <= 1245) x = lerp(27.8, 32.8, (f - 1199) / 46);
    else x = lerp(11.2, 17.5, (f - 1246) / 72);
    out.push({
      key: `cardo_s9_${q(ph, 1)}`,
      x, y: 0, z: 0.5, s: 1.0,
      draw: (p) => T.drawCardo(p, { pose: 'run', expr: 'panic', phase: ph, bob: Math.abs(Math.sin(ph * Math.PI * 2)) * 0.03, headTilt: 6 }),
    });
    // Bantay the sleeping dog at x=30.2 (perks one ear as Cardo zooms past!)
    if (f >= 1199 && f <= 1245) {
      const earUp = f >= 1218;
      out.push({
        key: `dog_${earUp}`,
        x: 30.2, y: 0, z: -1.6, s: 0.72,
        draw: (p) => T.drawDog(p, { earUp }),
      });
    }
  }

  // S10: Dawn — Cardo slumped barefoot on ground under Balete
  if (f >= 1319 && f <= 1540) {
    const shocked = f >= 1492;
    out.push({
      key: `cardo_s10_${shocked ? 'sh' : 'tr'}_${blC}`,
      x: 0.0, y: 0, z: 0.3, s: 1.0,
      draw: (p) => T.drawCardo(p, { pose: 'slump', expr: shocked ? 'disbelief' : 'tired', barefoot: true, bob: ic.bob * 0.5, headTilt: shocked ? 4 : -4, blink: shocked ? 0 : blC }),
    });
  }

  // S11: Cardo looking up + pair of blue tsinelas hanging neatly on the very highest branch!
  if (f >= 1541 && f <= 1720) {
    out.push({
      key: `cardo_s11_${blC}`,
      x: 0.0, y: 0, z: 0.3, s: 1.0,
      draw: (p) => T.drawCardo(p, { pose: 'lookup', expr: 'disbelief', barefoot: true, bob: ic.bob, headTilt: -8, blink: blC }),
    });
    const sw = f * 0.09;
    out.push({
      key: `tsinelas_${q(sw, 1)}`,
      x: 2.4, y: 9.05, z: -1.0, s: 0.88, blob: false, order: 4,
      draw: (p) => T.fxTsinelasBranch(p, sw),
    });
  }

  // S12: Wide closing comedy — tiny barefoot Cardo jumping futilely at Balete base while tsinelas sway up high!
  if (f >= 1721) {
    const jPh = ((f - 1721) / 18) % 1;
    const jY = Math.max(0, Math.sin(jPh * Math.PI * 2)) * 0.55;
    out.push({
      key: `cardo_s12_${jY > 0.1 ? 'jp' : 'lu'}_${blC}`,
      x: 0.6, y: jY, z: 0.3, s: 0.98,
      draw: (p) => T.drawCardo(p, { pose: jY > 0.1 ? 'jump' : 'lookup', expr: 'annoyed', barefoot: true, bob: 0, headTilt: -6, blink: blC }),
    });
    const sw = f * 0.09;
    out.push({
      key: `tsinelas_s12_${q(sw, 1)}`,
      x: 2.4, y: 9.1, z: -1.0, s: 0.95, blob: false, order: 4,
      draw: (p) => T.fxTsinelasBranch(p, sw),
    });
  }

  return out;
}

export function fxAt(f, T) {
  const out = [];
  const t = f / 30;

  // S01: Swirling tobacco smoke rising from Balete
  if (f <= 175) {
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.25 + i * 0.33) % 1;
      out.push({
        key: `sm_s1_${i}_${q(u, 1)}`,
        x: 0.6 + Math.sin(u * 4 + i) * 0.8, y: 2.0 + u * 5.2, z: -1.0 + i * 0.2,
        s: 1.1 + u * 0.6, alpha: Math.sin(u * Math.PI) * 0.65, blob: false, shadow: false, order: 5,
        draw: (p) => T.fxTobaccoSmoke(p, t + i, 0.72),
      });
    }
  }

  // S05: Thick smoke billowing down around Cardo
  if (f >= 661 && f <= 716) {
    const u = ramp(f, 661, 705);
    out.push({
      key: `sm_s5_${q(u, 1)}`,
      x: 0.4, y: 1.9 - u * 0.5, z: 1.2, s: 1.35, alpha: u * 0.75, blob: false, shadow: false, order: 5,
      draw: (p) => T.fxTobaccoSmoke(p, t, 0.78),
    });
  }

  // S07: Comic shout bursts on "Hoy, baba ka diyan!"
  if (f >= 890 && f <= 940) {
    out.push({
      key: `sh_s7_${q(t, 1)}`,
      x: 0.0, y: 1.35, z: 0.6, s: 0.95, blob: false, shadow: false, order: 5,
      draw: (p) => T.fxShoutBurst(p, t),
    });
  }

  // S09: Panic sweat drops on Cardo + Zzz over Bantay
  if (f >= 1061 && f <= 1318) {
    let cx = 14;
    if (f <= 1165) cx = lerp(10.5, 17.5, (f - 1061) / 104);
    else if (f <= 1198) cx = lerp(19.8, 24.4, (f - 1166) / 32);
    else if (f <= 1245) cx = lerp(27.8, 32.8, (f - 1199) / 46);
    else cx = lerp(11.2, 17.5, (f - 1246) / 72);
    out.push({
      key: `sw_s9_${q(t, 1)}`,
      x: cx - 0.3, y: 1.45, z: 0.7, s: 0.85, blob: false, shadow: false, order: 5,
      draw: (p) => T.fxSweatDrops(p, t),
    });
    if (f >= 1199 && f <= 1230) {
      out.push({
        key: `zzz_s9_${q(t, 1)}`,
        x: 30.2, y: 0.4, z: -1.4, s: 0.65, blob: false, shadow: false, order: 5,
        draw: (p) => T.fxZzzCard(p, t),
      });
    }
  }

  // S12: One last mischievous puff of smoke from the canopy
  if (f >= 1800) {
    const u = ramp(f, 1800, 1903);
    out.push({
      key: `sm_s12_${q(u, 1)}`,
      x: -1.6 + u * 1.4, y: 9.2 + u * 2.4, z: -1.8, s: 1.5, alpha: Math.sin(u * Math.PI) * 0.75, blob: false, shadow: false, order: 5,
      draw: (p) => T.fxTobaccoSmoke(p, t, 0.75),
    });
  }

  return out;
}
