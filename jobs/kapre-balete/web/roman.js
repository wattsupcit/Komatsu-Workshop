// 100% original cast and props for "Ang Kapre sa Puno ng Balete" (kapre-balete)
// Uses only Pen / math helpers from toonbase.js. Design canvas: 600x1000, soles at y=975.

function drawBeanHead(p, cx, cy, rx, ry, skin, light = -2.2) {
  const pts = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const pinch = 1 + 0.06 * Math.sin(a * 2) - 0.04 * Math.cos(a);
    pts.push([cx + Math.cos(a) * rx * pinch, cy + Math.sin(a) * ry]);
  }
  p.shadedFill(pts, skin, shade(skin, 0.82), light, Math.max(rx, ry));
  p.inkRing(pts, 13, thickAngle(light), 0.42);
  return pts;
}

function drawFace(p, cx, cy, expr = 'smug', opts = {}) {
  const blink = opts.blink || 0;
  const eyeY = cy - 6;
  const eyeX = opts.eyeGap || 34;
  const browCol = opts.browCol || INK;
  const lookY = opts.lookY || 0;
  const lookX = opts.lookX || 0;

  // cheeks / blush
  if (opts.blush) {
    p.ell(cx - 58, cy + 16, 16, 9, opts.blush, 0);
    p.ell(cx + 58, cy + 16, 16, 9, opts.blush, 0);
  }

  // eyes
  for (const s of [-1, 1]) {
    const ex = cx + s * eyeX;
    if (blink > 0.7 || expr === 'tired') {
      p.arc(ex, eyeY + 4, 15, 7, 10, 170, 7, INK);
    } else if (expr === 'shock' || expr === 'panic' || expr === 'disbelief') {
      p.ell(ex, eyeY, 17, 20, '#ffffff', 6);
      p.dot(ex + lookX, eyeY + lookY, expr === 'panic' ? 6 : 7, INK);
      p.dot(ex + lookX - 3, eyeY + lookY - 4, 2.5, '#ffffff');
    } else if (expr === 'annoyed') {
      p.ell(ex, eyeY + 2, 14, 10, '#ffffff', 6);
      p.dot(ex + lookX, eyeY + 2 + lookY, 6, INK);
      p.stroke([[ex - 17, eyeY - 7], [ex + 17, eyeY - 3]], 7, INK);
    } else {
      p.ell(ex, eyeY, 13, 15, '#ffffff', 6);
      p.dot(ex + lookX, eyeY + lookY, 7, INK);
      p.dot(ex + lookX - 3, eyeY + lookY - 4, 2.5, '#ffffff');
    }
  }

  // brows
  const bw = opts.browW || 9;
  for (const s of [-1, 1]) {
    const ex = cx + s * eyeX;
    if (expr === 'smug') {
      p.stroke([[ex - 16, eyeY - 26 + (s > 0 ? -6 : 2)], [ex + 16, eyeY - 28 + (s > 0 ? 4 : -4)]], bw, browCol);
    } else if (expr === 'shout' || expr === 'annoyed') {
      p.stroke([[ex - 16, eyeY - 26 - s * 7], [ex + 16, eyeY - 22 + s * 7]], bw, browCol);
    } else if (expr === 'shock' || expr === 'panic' || expr === 'disbelief' || expr === 'worried') {
      p.arc(ex, eyeY - 22, 17, 12, 200, 340, bw, browCol);
    } else if (expr === 'tired') {
      p.stroke([[ex - 15, eyeY - 18 + s * 4], [ex + 15, eyeY - 14 - s * 4]], bw, browCol);
    } else {
      p.stroke([[ex - 15, eyeY - 24], [ex + 15, eyeY - 24]], bw, browCol);
    }
  }

  // nose
  p.arc(cx + lookX * 0.4, cy + 12, 9, 7, 20, 160, 5.5, INK);

  // mustache (optional)
  if (opts.mustache) {
    p.poly([
      [cx - 34, cy + 32], [cx - 12, cy + 20], [cx, cy + 26],
      [cx + 12, cy + 20], [cx + 34, cy + 32], [cx + 16, cy + 36],
      [cx, cy + 31], [cx - 16, cy + 36]
    ], opts.mustache, 5);
  }

  // mouth
  const my = cy + (opts.mustache ? 44 : 38);
  if (expr === 'smug') {
    p.arc(cx + 4, my - 6, 24, 14, 15, 160, 7, INK);
  } else if (expr === 'shout') {
    p.ell(cx, my + 4, 24, 22, '#6b1d24', 7);
    p.ell(cx, my + 14, 15, 8, '#d95b66', 0);
  } else if (expr === 'shock' || expr === 'disbelief') {
    p.ell(cx, my + 4, 18, 22, '#4a1820', 7);
  } else if (expr === 'panic') {
    p.poly([[cx - 24, my + 8], [cx - 14, my - 8], [cx + 14, my - 8], [cx + 24, my + 8], [cx + 16, my + 20], [cx - 16, my + 20]], '#5c1820', 7);
    p.stroke([[cx - 16, my + 2], [cx + 16, my + 2]], 5, '#ffffff');
  } else if (expr === 'tired') {
    p.arc(cx, my + 10, 18, 10, 200, 340, 6, INK);
    p.ell(cx + 8, my + 14, 8, 12, '#e07a85', 5);
  } else if (expr === 'worried') {
    p.arc(cx, my + 12, 16, 10, 205, 335, 6.5, INK);
  } else if (expr === 'annoyed') {
    p.stroke([[cx - 18, my + 4], [cx + 18, my]], 7, INK);
  } else {
    p.arc(cx, my - 4, 18, 10, 20, 160, 6.5, INK);
  }

  if (opts.glasses) {
    for (const s of [-1, 1]) p.ell(cx + s * eyeX, eyeY, 22, 19, null, 5);
    p.stroke([[cx - eyeX + 22, eyeY], [cx + eyeX - 22, eyeY]], 5, INK);
  }
}

/** Mang Cardo: provincial fiesta tito */
export function drawCardo(p, opts = {}) {
  const pose = opts.pose || 'strut';
  const expr = opts.expr || 'smug';
  const phase = opts.phase || 0;
  const barefoot = !!opts.barefoot;
  const bob = opts.bob || 0;
  const headTilt = opts.headTilt || 0;
  const skin = '#d69b6c';
  const shirt = '#d94b38';
  const shirtDark = '#a63223';
  const shorts = '#c9b28a';
  const hair = '#23191e';
  const light = -2.2;

  const isSlump = pose === 'slump';
  const isRun = pose === 'run';
  const isJump = pose === 'jump';
  const yOff = isSlump ? 200 : isJump ? -55 : bob * 600;

  // --- legs & feet ---
  if (isSlump) {
    // Sitting slumped on ground with legs stretched forward so bare feet are super clear!
    for (const s of [-1, 1]) {
      const lx = 300 + s * 52;
      p.line([[300 + s * 32, 790], [lx + s * 28, 880], [lx + s * 46, 940]], shorts, 38);
      p.line([[lx + s * 32, 892], [lx + s * 56, 952]], skin, 28);
      // Barefoot with visible toes
      const fx = lx + s * 64, fy = 955;
      p.ell(fx, fy, 30, 18, skin, 8);
      for (let t = -1; t <= 1; t++) p.dot(fx + s * 22 + t * 4, fy - 8 + t * 5, 5.5, skin);
      for (let t = -1; t <= 1; t++) p.ell(fx + s * 22 + t * 4, fy - 8 + t * 5, 6, 6, skin, 4);
    }
  } else {
    const swing = isRun ? Math.sin(phase * Math.PI * 2) * 82 : (pose === 'walk' || pose === 'strut') ? Math.sin(phase * Math.PI * 2) * 44 : 0;
    const liftL = isRun ? Math.max(0, -Math.cos(phase * Math.PI * 2)) * 45 : 0;
    const liftR = isRun ? Math.max(0, Math.cos(phase * Math.PI * 2)) * 45 : 0;

    const drawLeg = (s, sw, lift) => {
      const hx = 300 + s * 38, hy = 720 + yOff;
      const kx = hx + sw * 0.55, ky = 835 + yOff - lift * 0.5;
      const fx = hx + sw, fy = 955 + yOff - lift;
      // shorts leg
      p.line([[hx, hy], [kx, ky]], shorts, 42);
      // lower leg
      p.line([[kx, ky + 6], [fx, fy - 10]], skin, 26);
      if (barefoot) {
        p.ell(fx + s * 10, fy + 4, 28, 15, skin, 8);
        for (let t = 0; t < 3; t++) p.ell(fx + s * 28 + s * t * 3, fy + 2 - t * 4, 6, 5, skin, 4);
      } else {
        // Blue & white rubber tsinelas!
        p.ell(fx + s * 10, fy + 6, 33, 15, '#2d6ea3', 8);
        p.ell(fx + s * 10, fy + 2, 26, 9, '#f3f7fa', 4);
        p.stroke([[fx + s * 2, fy - 4], [fx + s * 22, fy + 4]], 7, '#1b4a73');
      }
    };
    drawLeg(-1, swing, liftL);
    drawLeg(1, -swing, liftR);
  }

  // --- torso (fiesta checkered red polo) ---
  const ty = (isSlump ? 560 : 510) + yOff;
  const torsoPts = [
    [225, ty + 16], [375, ty + 16], [392, ty + 215], [208, ty + 215]
  ];
  p.gradFill(torsoPts, shirt, shirtDark, light);
  p.clip(torsoPts, () => {
    // subtle fiesta plaid stripes
    for (let x = 220; x <= 380; x += 36) p.stroke([[x, ty], [x, ty + 230]], 6, 'rgba(255,232,190,0.35)');
    for (let y = ty + 30; y <= ty + 210; y += 38) p.stroke([[200, y], [400, y]], 6, 'rgba(255,232,190,0.30)');
    // center placket & cream buttons
    p.poly([[290, ty + 10], [310, ty + 10], [310, ty + 220], [290, ty + 220]], '#b83728', 0);
    for (const by of [ty + 65, ty + 115, ty + 165]) p.dot(300, by, 6, '#f6ecd8');
  });
  p.poly(torsoPts, null, 12);
  // cream fiesta collar
  p.poly([[262, ty + 8], [300, ty + 46], [274, ty + 52], [250, ty + 24]], '#f6ecd8', 7);
  p.poly([[338, ty + 8], [300, ty + 46], [326, ty + 52], [350, ty + 24]], '#f6ecd8', 7);
  // shorts waistband
  if (!isSlump) p.poly([[212, ty + 200], [388, ty + 200], [388, ty + 252], [212, ty + 252]], shorts, 11);

  // --- arms ---
  const armS = (s, pts) => {
    // short sleeve
    p.line([pts[0], [pts[0][0] + (pts[1][0] - pts[0][0]) * 0.45, pts[0][1] + (pts[1][1] - pts[0][1]) * 0.45]], shirt, 34);
    p.line([[pts[0][0] + (pts[1][0] - pts[0][0]) * 0.4, pts[0][1] + (pts[1][1] - pts[0][1]) * 0.4], pts[1], pts[2]], skin, 24);
    p.ell(pts[2][0], pts[2][1], 16, 15, skin, 7);
  };
  const sy = ty + 48;
  if (pose === 'shout') {
    armS(-1, [[224, sy], [190, sy - 65], [252, sy - 115]]);
    armS(1, [[376, sy], [410, sy - 65], [348, sy - 115]]);
  } else if (pose === 'waveSmoke') {
    const wv = Math.sin(phase * Math.PI * 2) * 35;
    armS(-1, [[224, sy], [185, sy + 75], [210, sy + 135]]);
    armS(1, [[376, sy], [415, sy - 35], [350 + wv, sy - 110]]);
  } else if (pose === 'hips') {
    armS(-1, [[224, sy], [160, sy + 75], [216, sy + 145]]);
    armS(1, [[376, sy], [440, sy + 75], [384, sy + 145]]);
  } else if (pose === 'shock') {
    armS(-1, [[224, sy], [155, sy - 45], [140, sy - 120]]);
    armS(1, [[376, sy], [445, sy - 45], [460, sy - 120]]);
  } else if (pose === 'jump') {
    armS(-1, [[224, sy], [175, sy - 95], [190, sy - 190]]);
    armS(1, [[376, sy], [425, sy - 95], [410, sy - 190]]);
  } else if (pose === 'run') {
    const sw = Math.sin(phase * Math.PI * 2) * 55;
    armS(-1, [[224, sy], [165 + sw, sy + 35], [150 + sw * 1.2, sy - 35]]);
    armS(1, [[376, sy], [435 - sw, sy + 35], [450 - sw * 1.2, sy - 35]]);
  } else if (pose === 'slump') {
    armS(-1, [[224, sy + 10], [180, sy + 115], [195, sy + 185]]);
    armS(1, [[376, sy + 10], [420, sy + 115], [405, sy + 185]]);
  } else {
    const sw = Math.sin(phase * Math.PI * 2) * 32;
    armS(-1, [[224, sy], [186 - sw * 0.4, sy + 85], [190 - sw, sy + 155]]);
    armS(1, [[376, sy], [414 + sw * 0.4, sy + 85], [410 + sw, sy + 155]]);
  }

  // --- head ---
  const hy = (isSlump ? 425 : 375) + yOff;
  p.rot = [headTilt * Math.PI / 180, 300, hy + 70];
  drawBeanHead(p, 300, hy, 108, 120, skin, light);
  // Ears
  p.ell(190, hy + 8, 16, 24, skin, 8);
  p.ell(410, hy + 8, 16, 24, skin, 8);
  // Pompadour hair with playful curl (above brows!)
  p.poly([
    [194, hy - 35], [188, hy - 92], [230, hy - 148], [315, hy - 156],
    [392, hy - 125], [412, hy - 78], [404, hy - 34],
    [382, hy - 68], [325, hy - 84], [250, hy - 82], [210, hy - 64]
  ], hair, 11);
  // hair shine
  p.arc(285, hy - 118, 45, 16, 195, 325, 7, '#4a3a45');
  drawFace(p, 300, hy + 6, expr, {
    blink: opts.blink || 0,
    mustache: hair,
    lookY: pose === 'lookup' || pose === 'shout' || pose === 'jump' ? -10 : 0,
    lookX: opts.lookX || 0,
    browW: 11,
    blush: 'rgba(217, 75, 56, 0.25)'
  });
  p.rot = null;
}

/** Ang Kapre: massive hairy forest giant with log-sized glowing cigar */
export function drawKapre(p, opts = {}) {
  const puff = opts.puff || 0; // 0..1 glow pulse
  const eyesGlow = opts.eyesGlow ?? 1;
  const fur = '#362320';
  const furDark = '#211413';
  const skin = '#4a3129';
  const sash = '#6e472b';
  const light = -2.2;

  // Massive hunched furry body seated on branch
  const bodyPts = [
    [120, 480], [210, 390], [390, 390], [485, 485],
    [515, 770], [440, 930], [160, 930], [95, 760]
  ];
  p.gradFill(bodyPts, fur, furDark, light);
  p.poly(bodyPts, null, 15);

  // Shaggy chest fur tufts & bark sash
  p.poly([[165, 690], [445, 745], [435, 845], [155, 790]], sash, 11);
  for (let i = 0; i < 6; i++) {
    const x = 195 + i * 42;
    p.stroke([[x, 540 + (i % 2) * 18], [x + 12, 575 + (i % 2) * 18]], 8, '#1b0f0f');
  }

  // Left arm resting on knee
  p.line([[145, 510], [88, 675], [155, 785]], fur, 58);

  // Shaggy mane + big head
  const hx = 300, hy = 315;
  p.poly([
    [155, 360], [140, 230], [210, 145], [305, 125], [400, 150],
    [462, 235], [448, 365], [410, 440], [300, 465], [190, 440]
  ], furDark, 14);
  drawBeanHead(p, hx, hy, 116, 118, skin, light);

  // Wild beard & mustache
  p.poly([
    [192, 345], [225, 425], [300, 465], [375, 425], [408, 345],
    [365, 378], [300, 395], [235, 378]
  ], furDark, 11);

  // Glowing amber eyes
  for (const s of [-1, 1]) {
    const ex = hx + s * 42, ey = hy - 12;
    if (eyesGlow > 0.1) {
      p.ell(ex, ey, 28, 22, `rgba(255,170,30,${0.28 * eyesGlow})`, 0);
    }
    p.ell(ex, ey, 18, 15, '#ffb732', 7);
    p.dot(ex + 2, ey + 2, 6, '#3a1408');
    p.dot(ex - 4, ey - 4, 3, '#fff6d0');
    // heavy amused brow
    p.stroke([[ex - 24, ey - 22 - s * 4], [ex + 24, ey - 16 + s * 4]], 13, '#170d0d');
  }

  // Wide nose & amused grin
  p.ell(hx, hy + 18, 20, 13, shade(skin, 0.8), 7);
  p.arc(hx, hy + 36, 36, 14, 15, 165, 8, '#f0d8a8');

  // Right arm holding GIANT LOG-SIZED TABAKO!
  p.line([[455, 510], [515, 625], [420, 565]], fur, 58);

  // Giant cigar (log-sized!)
  const cx0 = 330, cy0 = 405, cx1 = 555, cy1 = 495;
  p.line([[cx0, cy0], [cx1, cy1]], '#6b4226', 44);
  // Cigar band
  p.line([[405, 435], [435, 447]], '#c9933b', 46, false);
  // Burning red-orange tip with pulsing glow
  const gr = 32 + puff * 26;
  p.ell(cx1 + 8, cy1 + 4, gr * 1.4, gr * 1.4, `rgba(255,75,20,${0.32 + puff * 0.35})`, 0);
  p.ell(cx1 + 4, cy1 + 2, 24, 24, '#ff4518', 7);
  p.ell(cx1 + 6, cy1 + 2, 13, 13, '#ffcf54', 0);

  // Swirling smoke wisps from cigar
  for (let i = 0; i < 3; i++) {
    const sy = cy1 - 45 - i * 52 - puff * 20;
    const sx = cx1 + 10 + Math.sin(i * 2.1 + puff * 4) * 20;
    p.ell(sx, sy, 22 + i * 10, 16 + i * 7, 'rgba(235,240,245,0.42)', 0);
  }
}

/** Original Filipino barrio villagers: nena, ben, toto */
export function drawVillager(p, who = 'nena', opts = {}) {
  const phase = opts.phase || 0;
  const expr = opts.expr || 'worried';
  const blink = opts.blink || 0;
  const bob = (opts.bob || 0) * 600;
  const light = -2.2;
  const sw = Math.sin(phase * Math.PI * 2) * 36;

  if (who === 'nena') {
    const skin = '#cfa078', dress = '#5fa89e', hair = '#96939a';
    // legs
    p.line([[272, 815 + bob], [272 + sw, 950 + bob]], skin, 22);
    p.line([[328, 815 + bob], [328 - sw, 950 + bob]], skin, 22);
    p.ell(272 + sw, 960 + bob, 24, 12, '#6e4c36', 7);
    p.ell(328 - sw, 960 + bob, 24, 12, '#6e4c36', 7);
    // floral daster dress
    const dp = [[235, 535 + bob], [365, 535 + bob], [412, 855 + bob], [188, 855 + bob]];
    p.gradFill(dp, dress, shade(dress, 0.78), light);
    p.clip(dp, () => {
      for (const [fx, fy] of [[245, 620], [340, 650], [275, 740], [360, 780], [230, 800]]) {
        p.dot(fx, fy + bob, 14, '#f2d379'); p.dot(fx, fy + bob, 6, '#d96b6b');
      }
    });
    p.poly(dp, null, 11);
    // arms + woven bayong
    p.line([[235, 575 + bob], [195, 665 + bob], [220, 720 + bob]], skin, 20);
    p.line([[365, 575 + bob], [405, 665 + bob], [385, 725 + bob]], skin, 20);
    p.poly([[352, 720 + bob], [432, 720 + bob], [420, 815 + bob], [364, 815 + bob]], '#c49a52', 9);
    // head + bun + glasses
    p.ell(300, 290 + bob, 44, 40, hair, 10); // bun
    drawBeanHead(p, 300, 415 + bob, 96, 104, skin, light);
    p.arc(300, 380 + bob, 98, 72, 195, 345, 36, hair);
    drawFace(p, 300, 422 + bob, expr, { blink, glasses: true, browCol: '#5b5860', lookX: opts.lookX || 8 });
  } else if (who === 'ben') {
    const skin = '#c98e62', shirt = '#d9a53b', pants = '#424756', hair = '#292226';
    p.line([[270, 735 + bob], [270 + sw, 950 + bob]], pants, 30);
    p.line([[330, 735 + bob], [330 - sw, 950 + bob]], pants, 30);
    p.ell(270 + sw, 962 + bob, 26, 13, '#3b2c26', 7);
    p.ell(330 - sw, 962 + bob, 26, 13, '#3b2c26', 7);
    const tp = [[224, 525 + bob], [376, 525 + bob], [386, 745 + bob], [214, 745 + bob]];
    p.gradFill(tp, shirt, shade(shirt, 0.8), light); p.poly(tp, null, 11);
    p.line([[224, 565 + bob], [178, 650 + bob], [202, 710 + bob]], skin, 22);
    // holding warm lantern/gasera
    p.line([[376, 565 + bob], [425, 620 + bob], [450, 585 + bob]], skin, 22);
    p.ell(455, 625 + bob, 36, 36, 'rgba(255,210,100,0.4)', 0);
    p.poly([[436, 598 + bob], [474, 598 + bob], [470, 646 + bob], [440, 646 + bob]], '#ffcf66', 7);
    p.poly([[432, 646 + bob], [478, 646 + bob], [474, 668 + bob], [436, 668 + bob]], '#5c4b3c', 7);
    drawBeanHead(p, 300, 400 + bob, 100, 108, skin, light);
    p.poly([[206, 355 + bob], [235, 290 + bob], [365, 290 + bob], [394, 355 + bob], [350, 325 + bob], [250, 325 + bob]], hair, 10);
    drawFace(p, 300, 408 + bob, expr, { blink, lookX: opts.lookX || 8 });
  } else {
    // toto (kid)
    const skin = '#dba57a', shirt = '#3c7a89', shorts = '#524b42', cap = '#d9534f';
    const y0 = 155 + bob;
    p.line([[276, 680 + y0], [276 + sw * 0.8, 805 + y0]], skin, 22);
    p.line([[324, 680 + y0], [324 - sw * 0.8, 805 + y0]], skin, 22);
    p.ell(276 + sw * 0.8, 814 + y0, 22, 11, '#2f5f8f', 6);
    p.ell(324 - sw * 0.8, 814 + y0, 22, 11, '#2f5f8f', 6);
    const tp = [[242, 520 + y0], [358, 520 + y0], [368, 690 + y0], [232, 690 + y0]];
    p.gradFill(tp, shirt, shade(shirt, 0.8), light); p.poly(tp, null, 10);
    p.poly([[238, 650 + y0], [362, 650 + y0], [362, 705 + y0], [238, 705 + y0]], shorts, 9);
    p.line([[242, 550 + y0], [202, 620 + y0]], skin, 18);
    p.line([[358, 550 + y0], [398, 620 + y0]], skin, 18);
    drawBeanHead(p, 300, 415 + y0, 88, 94, skin, light);
    // backwards cap
    p.arc(300, 385 + y0, 92, 68, 185, 355, 34, cap);
    p.poly([[365, 372 + y0], [430, 382 + y0], [420, 400 + y0], [360, 392 + y0]], cap, 8);
    drawFace(p, 300, 420 + y0, expr, { blink, lookX: opts.lookX || 8, eyeGap: 28 });
  }
}

/** Bantay: curled-up sleeping Filipino aspin village dog */
export function drawDog(p, opts = {}) {
  const earUp = !!opts.earUp;
  const fur = '#c78b4b', belly = '#e6c28e', nose = '#261a18';
  // Curled body resting at y=900..965
  p.ell(310, 905, 138, 62, fur, 11);
  p.ell(285, 920, 82, 34, belly, 0);
  // Curled tail
  p.arc(432, 895, 42, 26, 200, 390, 18, fur);
  // Head resting on front paws
  p.ell(198, 882, 64, 50, fur, 10);
  // Snout
  p.ell(154, 895, 32, 20, belly, 8);
  p.ell(132, 888, 12, 9, nose, 4);
  // Floppy ear (or lazily perked ear when Cardo zooms past!)
  if (earUp) {
    p.poly([[212, 845], [248, 775], [268, 848]], shade(fur, 0.78), 9);
    p.ell(182, 875, 10, 11, '#ffffff', 5);
    p.dot(184, 875, 5, INK);
  } else {
    p.poly([[206, 855], [250, 912], [220, 926], [190, 876]], shade(fur, 0.78), 9);
    p.arc(180, 878, 11, 6, 15, 165, 5, INK); // sleeping eye
  }
  // Front paws tucked
  p.ell(176, 945, 28, 14, belly, 7);
  p.ell(230, 952, 28, 14, belly, 7);
}

/** Custom Prop: Pair of blue-and-white rubber tsinelas neatly dangling on a high branch */
export function fxTsinelasBranch(p, sway = 0) {
  const ang = Math.sin(sway) * 0.08;
  for (const [idx, ox] of [[-78, 0], [78, 0.4]]) {
    p.rot = [ang + (idx > 0 ? -0.04 : 0.04), 300 + idx, 290];
    // Thin vine/strap hook
    p.stroke([[300 + idx, 275], [300 + idx, 355]], 8, '#1b4a73');
    // Tsinelas sole (blue rim + white footbed)
    p.ell(300 + idx, 515, 58, 150, '#2d6ea3', 12);
    p.ell(300 + idx, 512, 44, 132, '#f5f9fc', 6);
    // Classic V-strap
    p.stroke([[300 + idx, 385], [300 + idx - 42, 475]], 14, '#1b4a73');
    p.stroke([[300 + idx, 385], [300 + idx + 42, 475]], 14, '#1b4a73');
    p.dot(300 + idx, 385, 10, '#1b4a73');
    p.rot = null;
  }
}

/** Custom Prop: Close-up insert of the giant glowing red cigar ember */
export function fxGiantCigar(p, glow = 0.5) {
  // Huge diagonal log-sized cigar
  p.line([[70, 595], [385, 485]], '#6b4226', 110);
  p.line([[165, 560], [225, 540]], '#d49d3b', 114, false);
  // Ash rim
  p.ell(392, 482, 54, 62, '#69666b', 10);
  // Blazing ember core + halo
  const r = 68 + glow * 34;
  p.ell(402, 478, r * 1.6, r * 1.6, `rgba(255,65,15,${0.25 + glow * 0.35})`, 0);
  p.ell(400, 480, 46, 54, '#ff4518', 8);
  p.ell(405, 478, 28, 34, '#ffbe3b', 0);
  p.ell(408, 476, 14, 18, '#fff7cc', 0);
  // Rising sparks + curls
  for (let i = 0; i < 6; i++) {
    const t = (glow + i * 0.19) % 1;
    p.dot(415 + Math.sin(i * 3 + t * 6) * 45, 445 - t * 220, 6 * (1 - t) + 2, '#ffae33');
  }
}

/** Custom FX: Thick supernatural tobacco smoke puff */
export function fxTobaccoSmoke(p, t = 0, alpha = 0.72) {
  const c = `rgba(220,228,236,${alpha})`;
  const c2 = `rgba(175,188,204,${alpha * 0.85})`;
  const dx = Math.sin(t * 2.2) * 24;
  p.ell(300 + dx, 540, 175, 110, c2, 0);
  p.ell(220 + dx * 0.7, 500, 125, 92, c, 0);
  p.ell(375 + dx * 1.1, 495, 130, 88, c, 0);
  p.ell(300 - dx * 0.5, 440, 115, 82, c, 0);
}

/** Custom FX: Comic shout burst lines */
export function fxShoutBurst(p, t = 0) {
  const k = 0.7 + 0.3 * Math.sin(t * 14);
  for (let i = 0; i < 7; i++) {
    const a = -2.4 + i * 0.36;
    const r0 = 70, r1 = (155 + (i % 2) * 55) * k;
    p.stroke([[300 + Math.cos(a) * r0, 500 + Math.sin(a) * r0], [300 + Math.cos(a) * r1, 500 + Math.sin(a) * r1]], 11, '#fff2b2');
  }
}

/** Custom FX: Floating Zzz for Bantay */
export function fxZzzCard(p, t = 0) {
  const g = p.g;
  g.save();
  g.font = 'bold 74px sans-serif';
  g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = '#e8f1ff';
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.55 + i * 0.33) % 1;
    const x = 250 + i * 52 + Math.sin(u * 5) * 14;
    const y = 620 - u * 230;
    g.globalAlpha = Math.sin(u * Math.PI);
    g.strokeText('Z', x, y); g.fillText('Z', x, y);
  }
  g.restore();
}

/** Custom FX: Flying panic sweat drops */
export function fxSweatDrops(p, t = 0) {
  for (let i = 0; i < 4; i++) {
    const u = (t * 1.4 + i * 0.25) % 1;
    const a = -2.6 + i * 0.45;
    const d = 60 + u * 165;
    const x = 300 + Math.cos(a) * d, y = 480 + Math.sin(a) * d + u * u * 70;
    p.ell(x, y, 12, 18, '#a6e4ff', 5);
  }
}
