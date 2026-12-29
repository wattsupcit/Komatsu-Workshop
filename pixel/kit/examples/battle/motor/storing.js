// Rewind like in the original: the picture stays whole, slightly lighter and more washed out,
// with a few wide translucent bands (dotted line above them) that jump around every frame.
// Everything on the 360 pixel grid (blocks of 3 output pixels), fixed randomness per frame (seed on f).
import { maakCanvas, ctx2d, toeval } from "./hulp.js";

const SP = 3, B = 360, H = 640;
let kopie = null;

export function rewind(ctx, f) {
  const W = ctx.canvas.width, HH = ctx.canvas.height;
  if (!kopie || kopie.width !== W || kopie.height !== HH) kopie = maakCanvas(W, HH);
  const k = ctx2d(kopie);
  const r = toeval(9001 + f * 7919);
  ctx.imageSmoothingEnabled = false;

  // 1. slightly more washed out and lighter
  k.drawImage(ctx.canvas, 0, 0);
  ctx.filter = "saturate(74%) brightness(112%)";
  ctx.drawImage(kopie, 0, 0);
  ctx.filter = "none";
  k.drawImage(ctx.canvas, 0, 0);

  // 2. wide light bands; inside the band the picture shifts sideways a little
  const n = 3 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) {
    const h = 8 + Math.floor(r() * r() * 70), y = Math.floor(r() * (H - h));
    const s = Math.round((r() * 2 - 1) * 4);
    if (s) {
      ctx.drawImage(kopie, 0, y * SP, W, h * SP, s * SP, y * SP, W, h * SP);
      ctx.drawImage(kopie, 0, y * SP, W, h * SP, s > 0 ? s * SP - W : s * SP + W, y * SP, W, h * SP);
    }
    ctx.fillStyle = `rgba(238,247,245,${(0.2 + r() * 0.16).toFixed(2)})`;
    ctx.fillRect(0, y * SP, W, h * SP);
    ctx.fillStyle = "rgba(246,252,250,0.66)";
    for (let x = (f + i) % 2; x < B; x += 2) ctx.fillRect(x * SP, y * SP, SP, SP);
    if (r() < 0.5) { ctx.fillStyle = "rgba(246,252,250,0.4)"; for (let x = (f + i + 1) % 2; x < B; x += 2) ctx.fillRect(x * SP, (y + h - 1) * SP, SP, SP); }
  }

  // 3. one thin light line that shoots through the frame
  const ly = Math.floor(r() * H);
  ctx.fillStyle = "rgba(240,250,248,0.5)";
  ctx.fillRect(0, ly * SP, W, SP);
}
