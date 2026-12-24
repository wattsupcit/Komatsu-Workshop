// Alamat ng Pinya: cast (all new designs) and the pineapple with eyes
const NANAY = { skin: "#c98f62", hair: "#1c1210", style: "lowbun", flower: "#e8403c", tunic: "#f6e8c6", shortSleeve: 0.62, puff: true,
  saya: "#a8323f", stripe: "#c4545a", sayaLen: 0.2, tapis: "#2f3f6e", modern: true, pants: "#c98f62", shoes: "#6b4128",
  eyeS: 1.05, lashes: true, brow: "thin", nose: "button" };
export const CAST = {
  nanay: NANAY,
  nanaySick: { ...NANAY, flower: null, kerchief: "#eef4f6", cape: "#6f9a6a", skin: "#c99a78", pants: "#c99a78", lid: 0.3 },
  pinang: { skin: "#d9a374", hair: "#241612", style: "pigtails", ribbon: "#e0473f", tunic: "#f4c43c", shortSleeve: 0.45, puff: true,
    saya: "#1f8f86", sayaLen: 0.45, modern: true, pants: "#d9a374", shoes: "#d8433f",
    eyeS: 1.22, lid: 0.16, lashes: true, brow: "thin", nose: "dot", blush: true },
  dodong: { skin: "#b97d52", hair: "#17100d", cap: "#e2572b", tunic: "#3f9b52", shortSleeve: 0.3, shorts: "#2f4a86", modern: true,
    pants: "#b97d52", shoes: "#3a78c2", eyeS: 1.15, brow: "thick", nose: "round", blush: true },
};
/** pineapple with cartoon eyes, on the 600x1000 card, base at y=975 */
export const pinya = (p, o = {}) => {
  const cx = 300, cy = 720, ink = "#241a26";
  for (const [a, len] of [[-62, 190], [62, 190], [-36, 250], [36, 250], [-12, 290], [14, 280]]) {
    const r = a * Math.PI / 180, bx = cx, by = cy - 165, tx = bx + Math.sin(r) * len, ty = by - Math.cos(r) * len;
    p.poly([[bx - 34, by + 14], [bx + (tx - bx) * 0.45 - 26, by + (ty - by) * 0.55], [tx, ty], [bx + (tx - bx) * 0.55 + 26, by + (ty - by) * 0.45], [bx + 34, by + 14]], Math.abs(a) > 30 ? "#3f8a3a" : "#56a844", 9);
  }
  p.ell(cx, cy + 20, 165, 215, "#f0a92c", 12);
  for (const [x1, y1, x2, y2] of [[160, 640, 400, 900], [185, 560, 440, 830], [260, 520, 462, 720], [440, 640, 200, 900], [415, 560, 160, 830], [340, 520, 138, 720]]) p.stroke([[x1, y1], [x2, y2]], 6, "#c67c1c");
  const open = o.open ?? 6;
  [[232, 665, 40, 8], [368, 665, 40, -8], [300, 578, 22, 0], [190, 775, 25, 6], [410, 775, 25, -6], [300, 850, 28, 0]].forEach(([x, y, r, lx], i) => {
    if (i >= open || (o.blink && i < 2)) { p.arc(x, y - 4, r * 0.85, r * 0.5, 25, 155, 8); return; }
    p.ell(x, y, r, r, "#ffffff", 7); p.ell(x + lx, y + 3, r * 0.48, r * 0.48, ink, 0); p.ell(x + lx - r * 0.16, y - r * 0.14, r * 0.15, r * 0.15, "#ffffff", 0);
  });
  p.stroke([[262, 752], [300, 772], [338, 752]], 9);
  if (!o.noSoil) p.ell(cx, 935, 190, 34, "#7a5433", 8);
};
