// One canine design for all views. Tip at (x, y), pointing left, L long, W thick at the root.
import { rgb as K } from "./pix.js";
export function tand(v, x, y, L, W) {
  const rand = (g) => { const p = [], q = []; for (let i = 0; i <= 8; i++) { const u = i / 8, c = y - Math.sin(u * 1.9) * W * 0.28, h = W / 2 * Math.pow(u, 0.65) + g; p.push([x + u * L - g, c - h]); q.unshift([x + u * L - g, c + h]); } return p.concat(q); };
  const s = Math.max(1, Math.round(W / 14));
  v.veelhoek(rand(s), K("#2a1a22")); v.veelhoek(rand(0), K("#d9cba6"));
  v.lijn(x + L * 0.08, y - W * 0.05, x + L * 0.9, y - W * 0.5, K("#fff6dc"), s * 2);
  v.lijn(x + L * 0.25, y + W * 0.05, x + L * 0.95, y + W * 0.05, K("#a8946e"), s);
}
