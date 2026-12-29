// Whole lower leg cut open from the side: shin bone at the front (left), calf muscle at the back (right).
import { Veld, rgb as K, meng, klem, hash, raster, ruis2, gladTussen as G } from "./pix.js";
import { toon, bolCel } from "./diepte.js";
import { weerstand, buig } from "./weerstand.js";
import { tand } from "./tand.js";
const B = 480, H = 800, d = new Veld(B, H);
const voor = (y) => y < 190 ? 162 - 16 * Math.exp(-(((y - 150) / 28) ** 2)) : y < 640 ? 162 + Math.max(0, y - 420) * .13 : 190 - Math.min(92, (y - 640) * 2.6);
const achter = (y) => y < 640 ? 256 + 86 * Math.exp(-(((y - 340) / 125) ** 2)) - 18 * G(y, 450, 600) + 12 * Math.exp(-(((y - 150) / 40) ** 2)) : 238 + 24 * G(y, 640, 690);
const SPIER = ["#7a1c32", "#a42c42", "#c84456", "#e26a72"].map(K), HUID = ["#a85f48", "#d58a64", "#eeb088", "#fbd0a8"].map(K);
const BOT = ["#a88a68", "#d2b890", "#ecdcb4", "#fff2d4"].map(K);
let basis;
function maak() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const a = voor(y), z = achter(y);
    let k = meng(K("#3a2448"), K("#140a20"), klem(Math.hypot(x - 240, y - 400) / 380 + (raster(x, y, .5) ? .04 : 0)));
    if (x >= a && x <= z && y >= 70 && y <= 712) {
      const in_ = Math.min(x - a, z - x, 712 - y, y - 70);
      const schacht = 30 - 9 * Math.exp(-(((y - 400) / 150) ** 2)) + 24 * Math.exp(-(((y - 190) / 32) ** 2)) + 10 * Math.exp(-(((y - 615) / 26) ** 2));
      const bx = a + 48, scheen = y > 168 && y < 642 && Math.abs(x - bx) < schacht;
      const dij = Math.hypot((x - 206) / 1.2, y - 112) < 44, voet = Math.hypot((x - 150) / 2.1, y - 682) < 19;
      if (in_ < 3) k = K("#241622");
      else if (in_ < 9) k = toon(HUID, .5 + ruis2(x / 3, y / 3) * .5, x, y);
      else if (scheen) k = Math.abs(x - bx) < schacht * .4 && y > 200 && y < 600 ? toon(SPIER, .9 - ruis2(x / 3, y / 3) * .3, x, y) : toon(BOT, klem(.95 - Math.abs(x - bx + 8) / 50 + ruis2(x / 4, y / 9) * .25), x, y);
      else if (dij || voet) k = toon(BOT, klem(.5 + ruis2(x / 4, y / 4) * .5), x, y);
      else if (in_ < 20 && x > bx) k = bolCel(x, y, Math.round(x / 11) * 11, Math.round(y / 11) * 11);
      else if (y > 180 && y < 500 && x > bx + 34) k = toon(SPIER, klem(ruis2((x + y * .22) / 4, y / 44) * .9 + Math.sin((x - bx) / 14) * .2), x, y);
      else if (x > bx + 24 && y >= 470) k = ruis2(x / 3, y / 30) > .5 ? K("#f0e4ee") : K("#b89ab8");
      else k = toon(SPIER, .25 + ruis2(x / 6, y / 30) * .4, x, y);
    }
    v.zet(x, y, k);
  }
  for (let y = 130; y < 660; y += 2) { v.schijf(voor(y) + 88, y, 3, K("#5a0a20")); v.schijf(voor(y) + 88, y, 2, K("#e02848")); v.schijf(voor(y) + 95, y, 1.5, K("#3a5ac0")); v.schijf(voor(y) + 82, y, 1, K("#ffdc50")); }
  return v;
}
const TIP = 410, LAGEN = [{ op: 70, buig: 22, duur: 1.4 }, { op: 95, buig: 12, duur: .7 }];
export default {
  naam: "snede", breed: B, hoog: H, achtergrond: "#140a20",
  teken(ctx, st, f) {
    basis ||= maak(); d.kopie(basis);
    const w = weerstand(st - 3.9, LAGEN, { aanloop: .9, tussen: .5, eind: 128 });
    const x = TIP - w.diepte;
    for (let i = 0; i < 24; i++) { const y = 140 + ((i * 21 + f * 2) % 500); d.ellips(voor(y) + 88, y, 1.5, 2.5, K("#ff8a92")); }
    for (const [i, l] of w.lagen.entries()) if (l.buig) buig(d, { x: Math.round(TIP - LAGEN[i].op), y: 340, dx: -1, dy: 0, amp: l.buig, breed: 16, diep: 18 });
    if (w.lagen[0].open) d.veelhoek([[achter(340) + 2, 326], [x, 340], [achter(340) + 2, 354]], K("#4a0818"));
    tand(d, x + w.schok[0], 340 + w.schok[1], 120, 34);
    if (w.lagen[0].open) for (let y = -20; y <= 20; y++) for (let xx = Math.round(x + 12); xx < achter(340) - 4; xx++) d.mengZet(xx, 340 + y, K("#8a1c32"), .28);
    d.naarCtx(ctx);
  },
  anker(n) { return n === "kuit" ? { x: 275, y: 270 } : { x: 320, y: 340 }; },
};
