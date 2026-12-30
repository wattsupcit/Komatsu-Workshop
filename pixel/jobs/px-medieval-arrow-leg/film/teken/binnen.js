// Inside: cross-section of the calf (cut straight across). Shin bone and calf bone at the top, big vessels beside them,
// the arrow crosses the thick calf muscle below and misses both.
import { Veld, rgb as K, meng, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { held, germ } from "./cast.js";
import { kop, schacht } from "./pijl.js";
import { weerstand, buig } from "./weerstand.js";
import { binnenin, bloed } from "./binnenin.js";
const B = 400, H = 700, CX = 200, CY = 400, RX = 105, RY = 135, PY = 445, X0 = 101, X1 = 299;
const C = {
  lijn: K("#33162c"), lucht: K("#141b2a"), lucht2: K("#1c2740"), huid: K("#e59a7e"), huidD: K("#bd6b5c"), vet: K("#efc15c"), vetL: K("#fbdc86"),
  spier: K("#b8394a"), spierL: K("#d65564"), spierD: K("#8c2339"), vlies: K("#f0b4ac"), bot: K("#ecdfc0"), botD: K("#bfa983"), merg: K("#d9a15a"),
  vat: K("#d8203c"), ader: K("#5b56c8"), zenuw: K("#ffd73a"), zenuwL: K("#fffbd0"), bloedD: K("#5c0b20"), korst: K("#6a2028"),
  plaat: K("#ffe9a8"), fibrine: K("#f6d98a"), wol: K("#8c3f34"), modder: K("#5a4030"),
};
const rad = (x, y) => Math.hypot((x - CX) / RX, (y - CY) / RY);
const inVlees = (x, y) => rad(x, y) <= 1;
function achtergrond() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const r = rad(x, y); let k;
    if (r > 1.035) k = raster(x, y, klem((y - 120) / 520)) ? C.lucht2 : C.lucht;
    else if (r > 1) k = C.lijn;
    else if (r > 0.945) k = r > 0.975 ? C.huidD : C.huid;
    else if (r > 0.85) k = ruis2(x / 6, y / 6) > 0.55 ? C.vetL : C.vet;
    else {
      // muscle bundles: cells seen end-on, split by thin sheaths
      const gx = x + ruis2(x / 13, y / 13) * 7, gy = y + ruis2(x / 13 + 9, y / 13) * 7;
      const cx = Math.floor(gx / 12), cy = Math.floor(gy / 12), ex = gx % 12, ey = gy % 12;
      k = ex < 1.2 || ey < 1.2 ? C.spierD : hash2(cx, cy) > 0.62 ? C.spierL : C.spier;
      if (r > 0.83) k = C.vlies;
    }
    v.zet(x, y, k);
  }
  for (const p of [[[108, 352], [160, 372], [205, 368], [262, 352], [292, 362]], [[200, 372], [208, 420], [196, 480], [204, 530]]]) v.pad(p, C.vlies, 3);
  for (const [x, y, r] of [[165, 326, 30], [249, 334, 13]]) {
    v.schijf(x, y, r + 3, C.lijn); v.schijf(x, y, r, C.bot); v.schijf(x, y, r * 0.55, C.botD); v.schijf(x, y, r * 0.42, C.merg);
    for (let i = 0; i < 14; i++) v.schijf(x + Math.cos(i * 0.9) * r * 0.77, y + Math.sin(i * 0.9) * r * 0.77, 1, C.botD);
  }
  return v;
}
const ZENUW = [[[120, 400], [150, 418], [200, 414], [250, 424], [284, 406]], [[212, 366], [224, 396], [262, 470], [268, 500]]];
const lang = (p) => { const u = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 14; j++) u.push([lerp(p[i][0], p[i + 1][0], j / 14), lerp(p[i][1], p[i + 1][1], j / 14)]); u.push(p[p.length - 1]); return u; };
const ZL = ZENUW.map(lang);
function zenuwen(v, s, f) {
  const snel = (s > 5.8 && s < 9) || (s > 10.6 && s < 11.6);
  ZL.forEach((p, z) => {
    for (const [x, y] of p) v.schijf(x, y, 1.6, C.zenuw);
    for (let k = 0; k < (snel ? 5 : 1); k++) { const [x, y] = p[Math.floor((f * (snel ? 1.6 : 0.3) + k * p.length / 5 + z * 9) % p.length)]; v.schijf(x, y, snel ? 4 : 2.5, C.zenuw); v.schijf(x, y, snel ? 2 : 1, C.zenuwL); }
  });
}
function vaten(v, f) {
  const puls = Math.sin(f * 2 * Math.PI / 28) > 0.6 ? 1 : 0;
  for (const [x, y, r, k] of [[206, 338, 8, C.vat], [220, 350, 6, C.ader], [193, 350, 5, C.ader]]) { v.schijf(x, y, r + puls + 2, C.lijn); v.schijf(x, y, r + puls, k); v.schijf(x, y, r * 0.45, C.bloedD); }
}
// ---- the story ----
const START = 4.0, T1 = 5.8, UIT2 = 9.4, T2 = 10.6;
const staat = (s) => weerstand(s - START, [{ op: 60, buig: 16, duur: 1.2, tril: 2 }], { aanloop: 0.6, eind: 196 });
const tip = (s) => {                                     // x of the arrow tip
  if (s < UIT2) return X0 - 60 + staat(s).diepte;
  if (s < T2) return lerp(X0 + 136, X1 + 14, Math.pow(G(s, UIT2, T2), 0.6));   // shoved on to the far skin, which bulges
  return lerp(X1 + 14, X1 + 56, G(s, T2, T2 + 0.3));
};
const KNIP = 11.3, TREK0 = 11.9, TREK1 = 13.2;
const staart = (s) => lerp(X1 + 24, -130, G(s, TREK0, TREK1));       // end of the headless shaft while drawn out
const breukIn = { x: X0, y: PY, dx: 1, dy: 0, breed: 9 }, breukUit = { x: X1, y: PY, dx: 1, dy: 0, breed: 8 };
const KIEMEN = [{ x: 132, y: 437 }, { x: 178, y: 453 }, { x: 226, y: 440 }];
const veld = new Veld(B, H); let BG = null;
function pijl(l, x, los) {
  if (!los) { schacht(l, x - 340, x - 34, PY, 8); kop(l, x, PY); }
}
function teken(ctx, s, f) {
  if (!BG) BG = achtergrond();
  const v = veld; v.kopie(BG);
  const st = staat(s), dicht = G(s, 20.3, 22.3);
  vaten(v, f); zenuwen(v, s, f);
  if (s < T1 && st.lagen[0].buig) buig(v, { x: X0, y: PY, dx: 1, dy: 0, amp: st.lagen[0].buig, breed: 24, diep: 28 });
  if (s >= UIT2 && s < T2) buig(v, { x: X1, y: PY, dx: 1, dy: 0, amp: 14 * G(s, 9.8, T2), breed: 24, diep: 28 });
  // the wound channel
  const eind = s < UIT2 ? Math.min(tip(s) - 20, X0 + 120) : Math.min(tip(s) - 20, X1 + 3);
  if (s >= T1 && dicht < 1) for (let x = X0 - 2; x <= eind; x++) {
    const w = Math.round((9 + hash(x >> 2) * 2) * (1 - dicht));
    if (w < 1 || (!inVlees(x, PY) && x > X0 + 5)) continue;
    v.blok(x, PY - w - 2, 1, 2 * w + 4, C.spierD); v.blok(x, PY - w, 1, 2 * w, s < 14 ? C.bloedD : meng(C.bloedD, C.korst, G(s, 14, 16)));
  }
  // the arrow, truly inside: muscle strands and the nerve pass partly in front
  if (s < TREK1) {
    binnenin(v, {
      voorwerp: (l) => {
        if (s < KNIP) pijl(l, tip(s));
        else schacht(l, staart(s) - 310, staart(s), PY, 8);
      },
      voor: (l) => { zenuwen(l, s, f); for (const x of [150, 208, 262]) { l.pad([[x, PY - 30], [x + 7, PY], [x + 2, PY + 30]], C.lijn, 6); l.pad([[x, PY - 30], [x + 7, PY], [x + 2, PY + 30]], C.spierL, 4); } },
      binnen: (px, py) => inVlees(px, py) && px >= X0 + (s < T1 ? st.lagen[0].buig : 0),
      breuken: [{ ...breukIn, open: s >= T1 && s < TREK1, huid: C.huid }, { ...breukUit, open: s >= T2 && s < TREK1 - 0.6, huid: C.huid }],
    });
  }
  // head snapped off: it tumbles away with its stub
  if (s >= KNIP && s < 13.6) { const a = G(s, KNIP, 12.8), x = lerp(X1 + 56, X1 + 40, a), y = PY + a * a * 190; schacht(v, x - 58, x - 34, y, 8, false); kop(v, x, y); }
  if (s >= KNIP && s < KNIP + 0.25) for (let i = 0; i < 8; i++) { const a = i * 0.785; v.lijn(X1 + 20 + Math.cos(a) * 7, PY + Math.sin(a) * 7, X1 + 20 + Math.cos(a) * 18, PY + Math.sin(a) * 18, C.zenuwL, 2); }
  // wool threads and dirt dragged in by the head
  if (s >= T1 && s < 19.5) for (let i = 0; i < 22; i++) {
    const x = X0 + 6 + hash(i + 3) * Math.max(0, Math.min(tip(s) - 40, X1) - X0 - 12), y = PY + (hash(i + 9) - 0.5) * 16;
    if (i % 3 === 0) v.lijn(x, y, x + 6, y + (hash(i) - 0.5) * 7, C.wol, 2); else v.blok(x, y, 2, 2, C.modder);
  }
  if (s > TREK0 && s < 13.6) {
    bloed(v, s, { breuk: breukIn, van: TREK0, tot: TREK1, punt: (t) => [Math.max(X0 - 30, staart(t)), PY], diep: 90, hoeveel: 1, stop: 14.6 });
  }
  if (s > 5.8 && s < 7.0) for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 12 + (s - 5.8) * 40; v.lijn(150 + Math.cos(a) * r, 418 + Math.sin(a) * r, 150 + Math.cos(a) * (r + 9), 418 + Math.sin(a) * (r + 9), C.zenuwL, 2); }
  // platelets and fibrin plug both holes
  if (s > 13.4 && s < 20.4) for (let n = 0; n < 56; n++) {
    const kant = n % 2 ? X1 - 9 : X0 + 9, a = G(s, 13.5 + hash(n) * 1.2, 14.7 + hash(n) * 1.2); if (a <= 0 || hash(n + 20) < dicht) continue;
    const x = lerp(CX + (hash(n + 2) - 0.5) * 90, kant + (hash(n + 4) - 0.5) * 14, a), y = lerp(PY + (hash(n + 5) - 0.5) * 60, PY + (hash(n + 6) - 0.5) * 18, a);
    v.ellips(x, y, 4, 3, C.lijn); v.ellips(x, y, 3, 2, C.plaat);
  }
  if (s > 15 && s < 20.4) for (let n = 0; n < 16; n++) if (hash(n + 40) > dicht) { const x = (n % 2 ? X1 - 20 : X0) + hash(n * 3) * 20; v.lijn(x, PY - 10, x + (hash(n * 5) - 0.5) * 14, PY + 10, C.fibrine); }
  // germs and the fight: the germs shove the first guards back, then more arrive and win
  if (s > 14.2 && s < 19.8) KIEMEN.forEach((k, i) => {
    const weg = [18.6, 19.1, 19.6][i]; if (s >= weg) return;
    const groei = G(s, 14.2, 16.8), stoot = s > 17.3 && s < 18.3 ? -10 * Math.max(0, Math.sin((s - 17.3) * 9 + i)) : 0;
    germ(v, k.x + stoot + Math.sin(f / 9 + i), k.y + Math.cos(f / 11 + i) * 2, (4 + 4 * groei) * (1 - G(s, weg - 0.4, weg)) + 1, f, i);
  });
  if (s > 16.4 && s < 20.3) for (let i = 0; i < 6; i++) {
    const begin = i < 3 ? 16.5 + i * 0.2 : 17.9 + (i - 3) * 0.2; if (s < begin) continue;
    const doel = KIEMEN[i % 3], a = G(s, begin, begin + 0.8), terug = G(s, 19.7, 20.3), kant = i < 3 ? -18 : 18;
    const klap = i < 3 && s > 17.4 && s < 18.2 ? -12 * Math.abs(Math.sin((s - 17.4) * 9 + i)) : 0;
    const x = lerp(lerp(115 + i * 34, doel.x + kant, a), 120 + i * 30, terug) + klap, y = lerp(lerp(520, doel.y + (i < 3 ? 6 : -10), a), 530, terug);
    held(v, x, y, 12, f, i, a > 0.95 && terug === 0 && Math.sin(f / 3 + i) > 0);
  }
  // new skin closes both holes
  if (s > 20.3) for (const x of [X0 + 3, X1 - 3]) { const h = 11 * dicht; v.blok(x - 4, PY - h, 8, 2 * h, C.huid); if (s > 21) v.lijn(x, PY - 9, x, PY + 9, C.huidD); }
  v.naarCtx(ctx);
}
export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#141b2a", teken,
  anker(n, s) {
    if (n === "pijl") return { x: Math.min(X0 + 40, Math.max(80, tip(s) - 20)), y: PY - 8 };
    if (n === "zenuw") return { x: 200, y: 414 };
    if (n === "punt") return { x: s < KNIP ? tip(s) - 20 : X1, y: PY - 8 };
    if (n === "plaatjes") return { x: X0 + 10, y: PY - 6 };
    if (n === "afweer") return { x: 178, y: 446 };
    if (n === "uit") return { x: X1, y: PY };
    return { x: X0 + 4, y: PY };
  },
};
