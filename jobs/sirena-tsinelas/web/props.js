// ===== PROPS LIBRARY (2D cards, same conventions as the fx* cards in roman.js) =====
// Every prop is drawn on the 600x1000 card around the design point (300,500), roughly 300 px wide.
// Use in story.js:  CC('comb', (p) => T.prop(p, 'comb'), [x, y, z], 0.5)      // CC = centred card helper
// List them all:    T.PROP_NAMES     Test sheet: relay.py stills cast-test 10,11,12,13
// Palette follows kit/STYLE-BACKGROUNDS.md (teal / cream / red base, mustard + pink accents).
const _pt = (p, s, x, y, px, col) => { const g = p.g; g.save(); g.font = `900 ${px}px Arial Black, Arial`; g.textAlign = "center"; g.fillStyle = col; g.fillText(s, x, y); g.restore(); };
export const PROPS = {
  /** black comb with teeth */
  comb: (p) => {
    const pts = [[140, 470], [460, 470], [460, 520]];
    for (let i = 12; i >= 0; i--) { const x = 150 + i * 24; pts.push([x + 16, 520], [x + 16, 585], [x, 585], [x, 520]); }
    pts.push([140, 520]); p.poly(pts, "#33343f", 10);
    p.stroke([[160, 485], [440, 485]], 6, "#5a5c6a");
  },
  /** open straight razor */
  razor: (p) => {
    p.poly([[320, 525], [470, 455], [485, 520], [350, 575]], "#d7dde4", 12); p.stroke([[345, 530], [455, 482]], 5, "#ffffff");
    p.poly([[165, 560], [330, 520], [352, 575], [190, 618]], "#8a5d3b", 12); p.stroke([[190, 575], [320, 545]], 6, "#a8763a");
    p.ell(336, 548, 15, 15, "#e6c068", 7);
  },
  /** spray bottle */
  sprayBottle: (p) => {
    p.poly([[222, 520], [360, 520], [384, 565], [384, 785], [222, 785], [198, 565]], "#59b8e6", 12); p.poly([[228, 600], [372, 600], [372, 720], [228, 720]], "#ffffff", 8);
    _pt(p, "SPRAY", 300, 672, 40, "#2b6fb8");
    p.poly([[272, 468], [330, 468], [330, 522], [272, 522]], "#f2f2f2", 10); p.poly([[246, 418], [392, 418], [402, 462], [272, 470]], "#f2f2f2", 12); p.poly([[392, 430], [450, 440], [450, 458], [396, 455]], "#d6322c", 8);
    p.stroke([[358, 500], [392, 545]], 12);
  },
  /** hand mirror */
  handMirror: (p) => {
    p.poly([[278, 560], [322, 560], [334, 790], [266, 790]], "#d9a845", 12);
    p.ell(300, 430, 135, 150, "#d9a845", 14); p.ell(300, 430, 108, 122, "#cfe9f2", 8);
    p.stroke([[235, 380], [300, 335]], 14, "#ffffff"); p.stroke([[250, 440], [330, 380]], 8, "#ffffff");
  },
  /** folded white towel */
  towel: (p) => {
    p.poly([[120, 520], [480, 520], [480, 650], [120, 650]], "#fbfbf6", 12); p.poly([[120, 650], [480, 650], [470, 690], [130, 690]], "#e9e9e0", 10);
    p.stroke([[135, 560], [465, 560]], 16, "#2f7a86"); p.stroke([[135, 612], [465, 612]], 16, "#2f7a86");
    for (let i = 0; i < 10; i++) p.stroke([[135 + i * 33, 690], [135 + i * 33, 715]], 5, "#e0e0d4");
  },
  /** electric hair clippers */
  clippers: (p) => {
    p.stroke([[300, 740], [300, 810], [370, 850]], 8, "#2b2b33");
    p.poly([[232, 385], [368, 385], [390, 480], [385, 745], [215, 745], [210, 480]], "#d6322c", 12);
    p.poly([[244, 330], [356, 330], [356, 388], [244, 388]], "#c9d1d8", 10); for (let i = 0; i < 6; i++) p.stroke([[254 + i * 18, 336], [254 + i * 18, 384]], 4);
    p.ell(300, 570, 24, 38, "#2b2b33", 8); p.stroke([[262, 450], [338, 450]], 8, "#a82520");
  },
  /** smartphone */
  phone: (p) => {
    p.poly([[212, 330], [388, 330], [388, 735], [212, 735]], "#23252e", 14); p.poly([[228, 368], [372, 368], [372, 695], [228, 695]], "#6fd0ff", 6);
    p.ell(300, 455, 52, 24, "#ffffff", 0); p.ell(320, 520, 40, 22, "#f2d36b", 0); p.ell(285, 590, 54, 24, "#ffffff", 0); p.dot(300, 350, 6, "#5a5c6a");
  },
  /** coffee mug with steam */
  coffee: (p) => {
    const h = ellPts(392, 590, 46, 58, -90, 90, 0, 14); p.stroke(h, 30); p.stroke(h, 15, "#f6ecd4");
    p.poly([[200, 480], [382, 480], [370, 705], [212, 705]], "#f6ecd4", 12); p.ell(291, 480, 91, 18, "#6b3f23", 10); p.stroke([[222, 560], [364, 560]], 14, "#d6322c");
    for (const x of [255, 300, 340]) p.stroke([[x, 440], [x - 14, 400], [x + 10, 362], [x - 4, 322]], 9, "#e8eef0");
  },
  /** shopping tote bag */
  bag: (p) => {
    const h = ellPts(300, 545, 78, 120, 180, 360, 0, 16); p.stroke(h, 22); p.stroke(h, 11, "#d9a62a");
    p.poly([[165, 540], [435, 540], [455, 805], [145, 805]], "#f2c230", 12); _pt(p, "SUKI", 300, 690, 64, "#1f4f5a"); p.stroke([[185, 580], [415, 580]], 8, "#d9a62a");
  },
  /** clipboard with checklist */
  clipboard: (p) => {
    p.poly([[190, 335], [410, 335], [410, 785], [190, 785]], "#a8763a", 14); p.poly([[210, 385], [390, 385], [390, 765], [210, 765]], "#fbf6e8", 8);
    p.poly([[255, 310], [345, 310], [345, 368], [255, 368]], "#c9d1d8", 10);
    for (let i = 0; i < 4; i++) { p.stroke([[262, 450 + i * 80], [372, 450 + i * 80]], 7, "#c9c2ae"); p.stroke([[228, 450 + i * 80], [240, 464 + i * 80], [256, 436 + i * 80]], 7, "#1c9a4a"); }
  },
  /** campaign megaphone */
  megaphone: (p) => {
    p.poly([[160, 485], [160, 612], [400, 745], [400, 352]], "#d6322c", 12); p.poly([[160, 520], [160, 580], [250, 612], [250, 490]], "#f6ecd4", 6);
    p.ell(400, 548, 36, 198, "#f6ecd4", 12); p.poly([[190, 610], [245, 650], [214, 725], [165, 695]], "#2b2b33", 10);
    for (const r of [0, 1, 2]) p.stroke([[470 + r * 28, 470 - r * 22], [490 + r * 28, 548], [470 + r * 28, 626 + r * 22]], 8, "#f2c230");
  },
  /** gold trophy */
  trophy: (p) => {
    for (const s of [-1, 1]) p.stroke(ellPts(300 + s * 100, 450, 50, 60, s > 0 ? -90 : 90, s > 0 ? 90 : 270, 0, 14), 16, "#e0a82a");
    p.poly([[205, 370], [395, 370], [378, 520], [335, 582], [265, 582], [222, 520]], "#f2c230", 12); p.stroke([[235, 400], [250, 500]], 10, "#fff0b0");
    p.poly([[286, 580], [314, 580], [326, 665], [274, 665]], "#e0a82a", 10); p.poly([[222, 665], [378, 665], [390, 730], [210, 730]], "#8a5d3b", 12);
    const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 14 : 34; st.push([300 + Math.cos(a) * r, 465 + Math.sin(a) * r]); } p.poly(st, "#fff0b0", 5);
  },
  /** stack of peso bills */
  money: (p) => {
    for (let i = 2; i >= 0; i--) { const dx = i * 14, dy = -i * 22; p.poly([[130 + dx, 560 + dy], [470 + dx, 560 + dy], [470 + dx, 700 + dy], [130 + dx, 700 + dy]], i % 2 ? "#8ccf86" : "#7dc47a", 12); p.ell(300 + dx, 630 + dy, 44, 44, "#bde3b4", 6); _pt(p, "P", 300 + dx, 650 + dy, 50, "#2e7a3a"); }
  },
  /** ballot box */
  ballotBox: (p) => {
    p.poly([[255, 400], [345, 400], [345, 495], [255, 495]], "#fbf6e8", 10); p.stroke([[272, 430], [328, 430]], 6, "#c9c2ae");
    p.poly([[140, 505], [460, 505], [460, 790], [140, 790]], "#2b6fb8", 14); p.poly([[120, 470], [480, 470], [480, 512], [120, 512]], "#1f4f8a", 12); p.poly([[238, 480], [362, 480], [362, 494], [238, 494]], "#14243a", 4);
    _pt(p, "BOTO", 300, 690, 66, "#ffffff"); const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 12 : 28; st.push([300 + Math.cos(a) * r, 575 + Math.sin(a) * r]); } p.poly(st, "#f2c230", 4);
  },
  /** open umbrella */
  umbrella: (p) => {
    p.stroke([[300, 500], [300, 780], [300, 815], [262, 830], [250, 800]], 13);
    const arc = ellPts(300, 520, 230, 200, 180, 360, 0, 26); p.poly([...arc, [480, 530], [420, 510], [360, 535], [300, 512], [240, 535], [180, 510], [120, 530]], "#d6322c", 12);
    for (const x of [180, 240, 300, 360, 420]) p.stroke([[300, 322], [x, 515]], 9, "#f6ecd4");
    p.dot(300, 320, 9, "#e6c068");
  },
  /** straw broom */
  broom: (p) => {
    p.stroke([[300, 330], [300, 650]], 24); p.stroke([[300, 330], [300, 650]], 12, "#8a5d3b");
    p.poly([[232, 640], [368, 640], [402, 800], [198, 800]], "#e0b24f", 12); for (let i = 0; i < 6; i++) p.stroke([[240 + i * 24, 690], [226 + i * 30, 795]], 4, "#b98a2e");
    p.poly([[226, 625], [374, 625], [374, 665], [226, 665]], "#7a3b1f", 10);
  },
  /** bunch of three balloons */
  balloons: (p) => {
    const B = [[230, 430, "#d6322c"], [345, 400, "#f2c230"], [288, 520, "#2b7fb8"]];
    for (const [x, y] of B) p.stroke([[x, y + 88], [300, 800]], 3);
    for (const [x, y, c] of B) { p.ell(x, y, 68, 88, c, 10); p.poly([[x - 9, y + 90], [x + 9, y + 90], [x, y + 104]], c, 6); p.ell(x - 22, y - 30, 12, 22, "#ffffff", 0); }
  },
  /** baseball cap */
  cap: (p) => {
    const dome = ellPts(300, 570, 160, 160, 180, 360, 0, 22); p.poly([...dome, [460, 575], [140, 575]], "#d6322c", 12);
    p.poly([[130, 580], [470, 580], [525, 632], [395, 656], [130, 618]], "#a82520", 12); p.stroke([[300, 415], [300, 575]], 6, "#a82520"); p.stroke([[215, 440], [185, 575]], 6, "#a82520"); p.stroke([[385, 440], [415, 575]], 6, "#a82520");
    p.dot(300, 412, 12, "#a82520"); const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 10 : 24; st.push([300 + Math.cos(a) * r, 505 + Math.sin(a) * r]); } p.poly(st, "#f2c230", 4);
  },
  /** sunglasses */
  sunglasses: (p) => {
    p.stroke([[135, 520], [92, 492]], 12); p.stroke([[465, 520], [508, 492]], 12);
    p.ell(215, 545, 82, 58, "#23252e", 12); p.ell(385, 545, 82, 58, "#23252e", 12); p.stroke([[292, 528], [308, 528]], 14);
    p.stroke([[170, 520], [210, 506]], 8, "#8aa0b4"); p.stroke([[340, 520], [380, 506]], 8, "#8aa0b4");
  },
  /** Filipino wooden boat paddle (handle top near 300,220; grip at 300,440; blade y=580..820) */
  sagwan: (p) => {
    // shaft
    p.band([[300, 232], [300, 610]], "#8a5d3b", 22, 6, "round");
    // top T-grip pommel near (300, 220)
    p.poly(rrect(252, 206, 348, 240, 14, 6), "#8a5d3b", 10);
    p.stroke([[268, 218], [332, 218]], 5, "#b07b48");
    // subtle cord grip wrap around (300, 440)
    for (const y of [426, 440, 454]) p.stroke([[287, y], [313, y]], 5, "#623f24");
    // wide tapered wooden blade (y=580..820)
    const blade = [
      ...curve([286, 580], [234, 620], [224, 678], 8),
      ...curve([224, 678], [226, 760], [248, 804], 8).slice(1),
      ...curve([248, 804], [300, 828], [352, 804], 8).slice(1),
      ...curve([352, 804], [374, 760], [376, 678], 8).slice(1),
      ...curve([376, 678], [366, 620], [314, 580], 8).slice(1),
    ];
    p.poly(blade, "#b07b48", 12);
    // wood grain lines & center ridge
    p.stroke([[300, 594], [300, 804]], 8, "#8a5d3b");
    p.stroke([[266, 636], [258, 774]], 5, "#946438");
    p.stroke([[334, 636], [342, 774]], 5, "#c99660");
    p.stroke([[282, 618], [278, 790]], 4, "#c99660");
  },
  /** Filipino rubber flip-flop (pink + white Y-strap) */
  tsinelas: (p) => tsinelasCard(p, "#f26ca7", "#ffffff", 1),
};
/** bold, ink-outlined Filipino rubber flip-flop centered around (300,500), ~220px wide x ~420px tall; flip=1/-1 mirrors the arch */
export const tsinelasCard = (p, soleCol = "#f26ca7", strapCol = "#ffffff", flip = 1) => {
  const X = (dx) => 300 + flip * dx;
  const sole = [
    ...curve([X(-36), 294], [X(28), 282], [X(84), 322], 8),
    ...curve([X(84), 322], [X(112), 382], [X(98), 468], 8).slice(1),
    ...curve([X(98), 468], [X(90), 560], [X(82), 648], 8).slice(1),
    ...curve([X(82), 648], [X(48), 716], [X(-16), 710], 8).slice(1),
    ...curve([X(-16), 710], [X(-74), 696], [X(-72), 618], 8).slice(1),
    // distinctive inward arch curve so left/right (flip=1/-1) look unmistakably mismatched
    ...curve([X(-72), 618], [X(-44), 516], [X(-76), 416], 8).slice(1),
    ...curve([X(-76), 416], [X(-88), 328], [X(-36), 294], 8).slice(1),
  ];
  // 3D rubber sole thickness rim underneath
  const soleRim = sole.map(([x, y]) => [x + flip * 7, y + 12]);
  p.poly(soleRim, mul(soleCol, [0.7, 0.7, 0.78]), 12);
  // main contoured sandal sole
  p.poly(sole, soleCol, 12);
  // heel cushion pad & subtle insole contour
  p.ell(X(6), 628, 46, 48, mix(soleCol, "#ffffff", 0.24), 5);
  p.stroke(curve([X(-46), 344], [X(-40), 470], [X(-48), 580], 10), 4, mul(soleCol, [0.8, 0.8, 0.85]));
  // iconic Y-shaped rubber toe strap
  const toePost = [X(-18), 386];
  const strapL = curve([X(-74), 500], [X(-62), 426], toePost, 12);
  const strapR = curve(toePost, [X(46), 420], [X(92), 512], 12);
  p.band(strapL, strapCol, 28, 7, "round");
  p.band(strapR, strapCol, 28, 7, "round");
  // toe post button
  p.ell(toePost[0], toePost[1], 16, 16, strapCol, 7);
};
export const PROP_NAMES = Object.keys(PROPS);
export const prop = (p, name, o = {}) => (PROPS[name] || PROPS.comb)(p, o);
