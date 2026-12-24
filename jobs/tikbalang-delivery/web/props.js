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
  /** cute 2D delivery scooter facing right */
  scooter: (p) => {
    // translucent headlight beam cone
    const g = p.g;
    g.save();
    g.globalAlpha = 0.28;
    p.poly([[456, 442], [588, 382], [588, 535], [456, 480]], "#ffe97a", 0);
    g.restore();
    // two dark tires with silver rims
    for (const wx of [185, 425]) {
      p.ell(wx, 595, 54, 54, "#23252e", 12);
      p.ell(wx, 595, 28, 28, "#cfd6de", 8);
      p.dot(wx, 595, 9, "#5a6270");
    }
    // rear rack & insulated teal delivery box with "DELIV"
    p.stroke([[175, 478], [130, 478]], 12);
    p.poly([[86, 368], [218, 368], [226, 482], [82, 482]], "#1a8468", 12);
    p.poly([[82, 356], [224, 356], [224, 382], [82, 382]], "#25b38d", 10);
    _pt(p, "DELIV", 154, 444, 34, "#ffffff");
    // teal-green scooter body & front shield
    p.poly([[156, 510], [285, 510], [312, 560], [372, 560], [404, 456], [448, 456], [462, 568], [378, 596], [278, 596], [148, 578]], "#1f9b7a", 12);
    // teal wheel fenders
    p.poly(ellPts(185, 590, 66, 62, 195, 345, 0, 18), "#25b38d", 10);
    p.poly(ellPts(425, 590, 66, 62, 195, 345, 0, 18), "#25b38d", 10);
    // cream seat
    p.poly([[206, 478], [312, 478], [322, 512], [198, 512]], "#f6ecd4", 11);
    // handlebar stem & grip
    p.stroke([[414, 460], [396, 392], [362, 388]], 16);
    p.stroke([[414, 460], [396, 392], [362, 388]], 8, "#cfd6de");
    p.stroke([[354, 388], [380, 388]], 14, "#23252e");
    // glowing warm yellow headlight
    p.ell(446, 456, 22, 24, "#ffe066", 9);
    p.ell(450, 452, 10, 12, "#fff9d6", 0);
  },
  /** tall iced wintermelon milk tea cup with tapioca pearls & striped straw */
  milkTea: (p) => {
    // thick signal-red striped straw sticking out the top
    p.poly([[316, 272], [344, 278], [308, 458], [282, 452]], "#d6322c", 10);
    for (let i = 0; i < 4; i++) {
      const y = 304 + i * 32, x = 322 - i * 6;
      p.stroke([[x - 10, y], [x + 14, y + 6]], 7, "#ffffff");
    }
    // clear dome lid
    const dome = ellPts(300, 430, 102, 74, 180, 360, 0, 24);
    p.poly([...dome, [402, 430], [198, 430]], "rgba(235, 248, 255, 0.55)", 11);
    p.stroke(ellPts(278, 418, 66, 46, 200, 260, 0, 12), 8, "#ffffff");
    // tapered wintermelon tea cup body
    const cup = [[198, 434], [402, 434], [372, 718], [228, 718]];
    p.poly(cup, "#d8a46f", 12);
    p.clip(cup, () => {
      // creamy foam top layer
      p.poly([[185, 434], [415, 434], [415, 488], [185, 488]], "#fbf6e8", 0);
      p.stroke([[192, 488], [236, 496], [282, 484], [330, 496], [408, 486]], 6, "#ead8be");
      // ice cubes floating near top
      p.poly([[236, 510], [278, 504], [284, 544], [242, 550]], "rgba(255,255,255,0.45)", 4);
      p.poly([[314, 518], [354, 526], [346, 564], [306, 556]], "rgba(255,255,255,0.45)", 4);
      // cluster of dark tapioca pearls at the bottom
      const pearls = [
        [248, 696], [278, 700], [308, 698], [338, 695], [358, 686],
        [236, 672], [264, 674], [294, 672], [324, 674], [352, 664],
        [254, 648], [286, 650], [318, 648], [342, 644],
      ];
      for (const [bx, by] of pearls) {
        p.ell(bx, by, 14, 13, "#241a26", 0);
        p.dot(bx - 4, by - 4, 3.5, "#6b5a6e");
      }
    });
    p.poly(cup, null, 12);
    // rim band
    p.poly([[188, 422], [412, 422], [412, 444], [188, 444]], "#fbf6e8", 10);
  },
  /** smartphone showing tangled red GPS loop map + "LOOP 7x" */
  gpsPhone: (p) => {
    p.poly([[196, 305], [404, 305], [404, 725], [196, 725]], "#23252e", 14);
    p.poly([[214, 348], [386, 348], [386, 682], [214, 682]], "#8ad4ff", 7);
    p.dot(300, 326, 7, "#5a5c6a");
    // green map land patches
    p.ell(255, 420, 42, 28, "#9fd98a", 0);
    p.ell(348, 560, 44, 34, "#9fd98a", 0);
    // tangled red spiral loop road
    const sp = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, a = t * Math.PI * 5.2, r = 18 + t * 58;
      sp.push([300 + Math.cos(a) * r, 495 + Math.sin(a) * r * 0.92]);
    }
    p.stroke(sp, 11, "#d6322c");
    p.stroke(sp, 4, "#ff8b80");
    // yellow GPS pin
    p.poly([[300, 476], [282, 434], [318, 434]], "#f2c230", 7);
    p.ell(300, 426, 22, 22, "#f2c230", 8);
    p.dot(300, 426, 7, "#23252e");
    // bold "LOOP 7x" banner
    p.poly([[222, 608], [378, 608], [378, 668], [222, 668]], "#d6322c", 7);
    _pt(p, "LOOP 7x", 300, 651, 33, "#ffffff");
  },
  /** circular fuel gauge dial with needle slammed past E + "MANILA?" badge */
  gasGauge: (p) => {
    // circular gauge housing
    p.ell(300, 480, 148, 148, "#2b2f3a", 14);
    p.ell(300, 480, 126, 126, "#fbf6e8", 8);
    // colored fuel arcs (red E -> yellow -> green F)
    p.arc(300, 488, 92, 92, 185, 232, 20, "#d6322c");
    p.arc(300, 488, 92, 92, 232, 300, 20, "#f2c230");
    p.arc(300, 488, 92, 92, 300, 355, 20, "#24a159");
    // E and F labels
    _pt(p, "E", 206, 526, 38, "#d6322c");
    _pt(p, "F", 394, 526, 38, "#24a159");
    // needle slammed past E into red zone
    p.poly([[300, 496], [192, 548], [292, 476]], "#d6322c", 7);
    p.ell(300, 490, 20, 20, "#2b2f3a", 7);
    p.dot(300, 490, 7, "#f2c230");
    // comical "MANILA?" badge underneath
    p.poly([[184, 622], [416, 622], [416, 694], [184, 694]], "#f2c230", 10);
    _pt(p, "MANILA?", 300, 672, 42, "#241726");
  },
  /** glowing amber/violet jagged static rings around crossed-out red GPS pin + "NO GPS" */
  gpsJammer: (p) => {
    const g = p.g;
    g.save();
    g.globalAlpha = 0.25;
    p.ell(300, 475, 175, 175, "#9c4dff", 0);
    p.ell(300, 475, 120, 120, "#ffbe3b", 0);
    g.restore();
    // jagged amber & violet static rings
    for (const [rBase, amp, col, w] of [[156, 20, "#9c4dff", 9], [118, 16, "#ffbe3b", 8]]) {
      const ring = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI * 2, r = rBase + (i % 2 ? amp : -amp);
        ring.push([300 + Math.cos(a) * r, 475 + Math.sin(a) * r]);
      }
      p.stroke(ring, w, col);
    }
    // crossed-out red GPS pin
    p.poly([[300, 560], [250, 466], [350, 466]], "#d6322c", 10);
    p.ell(300, 448, 54, 54, "#d6322c", 10);
    p.ell(300, 448, 22, 22, "#fbf6e8", 6);
    // bold prohibition slash
    p.ell(300, 475, 86, 86, null, 14);
    p.stroke([[236, 412], [364, 538]], 16, "#d6322c");
    p.stroke([[236, 412], [364, 538]], 6, "#fff5b8");
    // "NO GPS" label
    p.poly([[206, 614], [394, 614], [394, 678], [206, 678]], "#241726", 8);
    _pt(p, "NO GPS", 300, 661, 40, "#ffbe3b");
  },
  /** pale mint t-shirt icon with two bold mustard-yellow curved rotation arrows */
  shirtFlip: (p) => {
    // pale mint t-shirt icon
    const shirt = [
      [246, 378], [354, 378], [430, 434], [394, 496], [362, 476],
      [362, 622], [238, 622], [238, 476], [206, 496], [170, 434],
    ];
    p.poly(shirt, "#a8d9c8", 12);
    // collar arc & inside-out dashed seam + tiny tag
    p.arc(300, 378, 36, 22, 10, 170, 8, "#241726");
    for (let i = 0; i < 4; i++) {
      const y = 486 + i * 32;
      p.stroke([[258, y], [258, y + 16]], 5, "#4f7c6e");
      p.stroke([[342, y], [342, y + 16]], 5, "#4f7c6e");
    }
    p.poly([[306, 396], [332, 402], [326, 432], [300, 426]], "#ffffff", 5);
    // two bold mustard-yellow curved rotation arrows around the shirt
    const topArc = ellPts(300, 500, 172, 172, 212, 326, 0, 20);
    p.stroke(topArc, 26, INK);
    p.stroke(topArc, 14, "#f2c230");
    p.poly([[444, 402], [468, 432], [418, 426]], "#f2c230", 8);
    const botArc = ellPts(300, 500, 172, 172, 32, 146, 0, 20);
    p.stroke(botArc, 26, INK);
    p.stroke(botArc, 14, "#f2c230");
    p.poly([[156, 598], [132, 568], [182, 574]], "#f2c230", 8);
  },
  /** crisp green peso bill ("P") + 3 shiny gold coins stacked neatly */
  pesoCoins: (p) => {
    // crisp green peso bill
    p.poly([[130, 430], [450, 430], [450, 580], [130, 580]], "#8ccf86", 12);
    p.poly([[152, 452], [428, 452], [428, 558], [152, 558]], "#a6dfa0", 6);
    p.ell(290, 505, 44, 44, "#c8edc2", 6);
    _pt(p, "P", 290, 526, 56, "#2e7a3a");
    // 3 shiny gold coins stacked neatly at bottom right
    for (let i = 0; i < 3; i++) {
      const cy = 626 - i * 24;
      p.ell(378, cy + 8, 54, 22, "#d9a21b", 9);
      p.ell(378, cy, 54, 22, "#f2c230", 9);
      p.ell(378, cy, 36, 12, "#fff0a6", 0);
    }
  },
  /** pair of eerie glowing amber Tikbalang almond eyes that blink with o.blink (0..1) */
  glowEyes: (p, o = {}) => {
    const b = Math.max(0, Math.min(1, Number(o.blink) || 0));
    const open = Math.max(0.05, 1 - b);
    const g = p.g;
    for (const s of [-1, 1]) {
      const ex = 300 + s * 98, ey = 500;
      if (b >= 0.94) {
        p.stroke([[ex - 58, ey], [ex + 58, ey]], 10, "#ffbe3b");
        continue;
      }
      // outer amber glow halo
      g.save();
      g.globalAlpha = 0.32 * open;
      p.ell(ex, ey, 84, 58 * open, "#ffbe3b", 0);
      g.restore();
      // almond eye silhouette
      const h = 38 * open;
      const eyePts = [
        [ex - 62, ey],
        [ex - 26, ey - h],
        [ex + 26, ey - h],
        [ex + 62, ey],
        [ex + 26, ey + h],
        [ex - 26, ey + h],
      ];
      p.poly(eyePts, "#ffbe3b", 9);
      // bright inner iris
      p.ell(ex, ey, 34, 25 * open, "#fff4b8", 0);
      // dark vertical slit pupil
      p.ell(ex, ey, 8, 28 * open, INK, 0);
    }
  },
};
export const PROP_NAMES = Object.keys(PROPS);
export const prop = (p, name, o = {}) => (PROPS[name] || PROPS.comb)(p, o);
