// Outside: an angler on a lake jetty at sunrise. st<100 injury; st>=100 healed, casting again (loops).
import { Veld, rgb as K, meng, klem, hash, hash2, ruis1, ruis2, raster, lerp, gladTussen } from "./pix.js";
import { haak } from "./haak.js";

const B = 480, HO = 800, v = () => (veld ||= new Veld(B, HO));
let veld = null, achter = null;
const C = Object.fromEntries(Object.entries({
  lijn: "#241622", huid: "#e8a878", huidL: "#f8c898", huidD: "#b8744e", blos: "#e06a5a", haar: "#4a2a20", haarL: "#7a4a30",
  muts: "#2f7a5a", mutsL: "#48a878", mutsD: "#1d5040", jas: "#d8702c", jasL: "#f09848", jasD: "#9a4820", vest: "#5a6a3a", vestD: "#3a4626",
  oog: "#1a0e14", wit: "#fff8ee", mond: "#8a2a30", hout: "#8a5a38", houtL: "#b07a4c", houtD: "#553522", riet: "#4f7a34", rietL: "#86ac48",
  sigaar: "#7a4a28", draad: "#f4fbff", hengel: "#3a2418", dobber: "#e0303a",
}).map(([k, x]) => [k, K(x)]));

// static backdrop: sky, clouds, mountains, pine line, water
function maakAchter() {
  const a = new Veld(B, HO), lucht = ["#3b4f86", "#6a6aa0", "#b47c98", "#eea27c", "#ffd08a"].map(K);
  for (let y = 0; y < 420; y++) for (let x = 0; x < B; x++) {
    const f = klem(y / 400) * 4, i = Math.floor(f); let k = lucht[Math.min(4, raster(x, y, f - i) ? i + 1 : i)];
    const w = ruis2(x / 46, y / 13) * 0.7 + ruis2(x / 17, y / 7) * 0.3;
    if (y > 60 && y < 300 && w > 0.62) k = meng(k, K(w > 0.72 ? "#fff0d8" : "#f7c3a6"), 0.8);
    a.zet(x, y, k);
  }
  a.schijf(380, 300, 34, K("#fff2b8")); a.schijf(380, 300, 26, K("#fffbe2"));
  const berg = (basis, hoogte, schaal, kleur, top) => { for (let x = 0; x < B; x++) { const t = basis - hoogte * (ruis1(x / schaal) * 0.8 + ruis1(x / 17 + 9) * 0.2); a.blok(x, t, 1, 440 - t, K(kleur)); a.blok(x, t, 1, 3, K(top)); } };
  berg(410, 150, 90, "#6c5f92", "#e8b4b0"); berg(430, 80, 55, "#47507a", "#8a7aa0");
  for (let x = -6; x < B; x += 9) { const h = 24 + hash(x + 3) * 34, y = 440; a.veelhoek([[x - 9, y], [x, y - h], [x + 9, y]], K(hash(x) > 0.5 ? "#234a44" : "#2e5a4a")); }
  for (let y = 438; y < HO; y++) for (let x = 0; x < B; x++) a.zet(x, y, meng(K("#8a86a8"), K("#1d3c5a"), klem((y - 438) / 180)));
  return a;
}

// hook position: u = seconds relative to contact (negative = still flying in)
const EAR = [205, 404];
function vlucht(u) {
  const t = klem(-u / 0.75);
  return { x: EAR[0] - 112 * t, y: EAR[1] - 190 * Math.sin(t * Math.PI * 0.6), hoek: -1.3 * t };
}

export default {
  naam: "buiten", breed: B, hoog: HO, achtergrond: "#3b4f86",
  teken(ctx, st, f) {
    const d = v(); d.kopie(achter ||= maakAchter());
    const genezen = st >= 100, u = genezen ? st - 105.15 : st - 0.75;
    const raakt = !genezen && u >= 0, au = raakt ? Math.exp(-u * 1.2) : 0;
    const ruk = raakt && u < 0.5 ? Math.sin(u * 40) * 5 * (1 - u * 2) : 0;
    const trek = !genezen ? gladTussen(st, 2.1, 2.4) - gladTussen(st, 2.6, 2.9) : 0;
    const W = (f * 2 * Math.PI) / 1050, adem = Math.round(Math.sin(W * 8) * 2), hx = Math.round(ruk), hy = adem;
    // water glints, rising mist, two birds
    for (let i = 0; i < 90; i++) { const y = 446 + hash(i) * 250, x = (hash(i + 50) * B + Math.sin(W * 6 + i) * 8); if ((f + i * 7) % 50 < 30) d.blok(x, y, 3 + hash(i + 9) * 9, 1, K(Math.abs(x - 380) < 45 ? "#ffe6a8" : "#8fb0c8")); }
    for (let i = 0; i < 26; i++) { const x = ((i * 53 + f * 560 / 1050) % 560) - 40; d.ellips(x, 446 + hash(i) * 26, 16, 2, meng(K("#dcd2e0"), d.haal(x | 0, 450), 0.4)); }
    for (let i = 0; i < 2; i++) { const x = (90 + i * 40 + f * 520 / 1050) % 520, y = 180 + i * 18, w = Math.round(Math.sin(f / 5 + i) * 4); d.lijn(x - 7, y - w, x, y, C.lijn); d.lijn(x, y, x + 7, y - w, C.lijn); }
    // jetty
    d.blok(0, 640, B, 160, C.hout);
    for (let y = 640; y < HO; y += 26) { d.blok(0, y, B, 3, C.houtD); d.blok(0, y + 3, B, 2, C.houtL); for (let x = (y * 3) % 90; x < B; x += 90) d.blok(x, y, 3, 26, C.houtD); }
    for (let i = 0; i < 500; i++) d.blok(hash(i) * B, 646 + hash(i + 700) * 150, 5, 1, C.houtD);
    // torso
    const O = (p, k) => d.veelhoek(p.map(([x, y]) => [x + hx, y + hy]), k);
    O([[92, 700], [112, 540], [168, 478], [262, 474], [330, 528], [356, 700]], C.lijn);
    O([[96, 700], [116, 543], [170, 482], [260, 478], [326, 531], [352, 700]], C.jas);
    O([[96, 700], [116, 543], [170, 482], [168, 560], [150, 700]], C.jasD);
    O([[196, 486], [254, 480], [306, 540], [300, 700], [206, 700]], C.vest);
    for (const y of [560, 612]) { d.blok(226 + hx, y + hy, 54, 30, C.vestD); d.blok(226 + hx, y + hy, 54, 4, C.lijn); d.schijf(253 + hx, y + 10 + hy, 3, C.huidL); }
    d.blok(200 + hx, 446 + hy, 62, 46, C.huidD);
    // head in three quarter profile, looking right
    const E = (x, y, rx, ry, k) => d.ellips(x + hx, y + hy, rx, ry, k);
    E(236, 378, 80, 92, C.lijn); E(236, 378, 77, 89, C.huid); E(256, 360, 48, 56, C.huidL);
    O([[306, 366], [332, 410], [306, 418]], C.lijn); O([[304, 370], [328, 408], [304, 414]], C.huid);
    E(196, 366, 48, 74, C.haar); for (let i = 0; i < 60; i++) d.lijn(160 + hash(i) * 66 + hx, 310 + hash(i + 80) * 110 + hy, 158 + hash(i) * 66 + hx, 326 + hash(i + 80) * 110 + hy, C.haarL);
    E(232, 306, 88, 48, C.lijn); E(232, 304, 85, 45, C.muts); E(250, 290, 50, 22, C.mutsL); d.blok(146 + hx, 320 + hy, 176, 20, C.mutsD);
    for (let x = 150; x < 320; x += 9) d.blok(x + hx, 323 + hy, 3, 14, C.muts);
    d.schijf(230 + hx, 258 + hy + Math.round(Math.sin(W * 24) * 2), 17, C.mutsL);
    // eye, brow, nose, mouth
    const knijp = raakt && u < 2.2, knip = (f + 45) % 105 < 4;
    if (knijp) { d.lijn(262 + hx, 366 + hy, 284 + hx, 374 + hy, C.oog, 3); d.lijn(284 + hx, 374 + hy, 262 + hx, 382 + hy, C.oog, 3); E(272, 402, 5, 7, meng(C.huidL, K("#8fd0ff"), 0.9)); }
    else { E(274, 374, 10, knip ? 2 : 9, C.wit); if (!knip) E(277, 375, 5, 6, C.oog); if (!knip) d.blok(274 + hx, 371 + hy, 3, 3, C.wit); }
    d.lijn(256 + hx, 356 + hy - au * 8, 290 + hx, 350 + hy + au * 8, C.haar, 5);
    E(286, 410, 14, 9, meng(C.huid, C.blos, 0.45));
    if (knijp) { E(282, 436, 15, 13, C.lijn); E(282, 440, 9, 6, C.mond); d.blok(272 + hx, 426 + hy, 20, 4, C.wit); }
    else d.pad([[264 + hx, 434 + hy], [278 + hx, 440 + hy], [296 + hx, 432 + hy]], C.mond, 3);
    // the ear, pulled when the line tugs
    const ex = -trek * 9, rood = raakt ? klem(au + 0.35) : 0;
    E(212 + ex * 0.4, 372, 26, 34, C.lijn); E(212 + ex * 0.4, 372, 23, 31, C.huid); E(216 + ex * 0.4, 370, 14, 21, C.huidD); E(219 + ex * 0.4, 374, 8, 12, C.huid);
    E(210 + ex, 404, 15, 14, C.lijn); E(210 + ex, 403, 13, 12, meng(C.huidL, C.blos, rood)); E(206 + ex, 399, 4, 3, C.huidL);
    // rod in her hands
    const zwaai = genezen ? gladTussen(st, 102.6, 103.2) - gladTussen(st, 103.4, 104.0) : 0;
    const hand = [330 + hx, 560 + hy], top = [lerp(440, 90, zwaai), lerp(250, 330, zwaai)];
    d.lijn(296, 628, top[0], top[1], C.lijn, 6); d.lijn(296, 628, top[0], top[1], C.hengel, 3);
    d.schijf(314, 596 + hy, 13, C.lijn); d.schijf(314, 596 + hy, 9, K("#c9d4dc"));
    for (const [x, y] of [[hand[0], hand[1]], [304, 606]]) { d.ellips(x, y, 22, 17, C.lijn); d.ellips(x, y, 19, 14, C.huid); d.blok(x - 14, y, 26, 2, C.huidD); }
    // hook and line
    let p = null;
    if (!genezen) p = u < 0 ? vlucht(u) : { x: EAR[0] + hx + ex + 6, y: EAR[1] + hy, hoek: 0 };
    else if (st > 103.0) {   // cast goes wrong: hook swings from the rod tip to the start point of frame 0
      const a = gladTussen(st, 103.0, 104.3), e = vlucht(-0.75);
      p = { x: lerp(top[0] - 8, e.x, a), y: lerp(top[1] + 120, e.y, a) - Math.sin(Math.PI * a) * 130, hoek: lerp(-Math.PI / 2, e.hoek, a) };
    }
    else p = { x: top[0] - 8, y: top[1] + 120 + Math.sin(f / 14) * 6, hoek: -Math.PI / 2 };
    const h = haak(d, p.x, p.y, 0.3, p.hoek);
    const mx = (h.oog[0] + top[0]) / 2, my = (h.oog[1] + top[1]) / 2 + (trek > 0.5 ? 0 : 44);
    d.pad([h.oog, [mx, my], top], C.draad, 1);
    if (raakt) {
      d.ellips(EAR[0] + hx + ex + 1, EAR[1] + hy, 3, 2, K("#c41830"));
      const dr = (st * 14) % 22; if (u > 0.5) d.blok(EAR[0] + ex - 2 + hx, 414 + hy + Math.min(dr, 12), 3, 4, K("#c41830"));
      for (let i = 0; i < 6; i++) if ((f >> 2) % 2) { const a = -2 + i * 0.42 - 1.2; d.lijn(EAR[0] - 24 + Math.cos(a) * 8, 404 + Math.sin(a) * 30, EAR[0] - 40 + Math.cos(a) * 14, 404 + Math.sin(a) * 44, C.wit, 2); }
    }
    // framing reeds that sway, on both sides
    for (let i = 0; i < 44; i++) {
      const links = i < 22, x = links ? 56 + hash(i) * 48 : 390 + hash(i) * 44, len = 70 + hash(i + 40) * 170, s = Math.sin(W * 7 + i) * 8;
      d.lijn(x, 720, x + s + (links ? -10 : 10), 720 - len, i % 3 ? C.riet : C.rietL, 3);
      if (i % 5 === 0) d.ellips(x + s + (links ? -10 : 10), 720 - len, 4, 13, C.houtD);
    }
    d.naarCtx(ctx);
  },
  anker(naam) { return naam === "haak" ? { x: 196, y: 408 } : { x: 210, y: 405 }; },
};
