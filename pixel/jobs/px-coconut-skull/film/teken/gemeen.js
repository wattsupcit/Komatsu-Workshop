// Shared colours and the coconut.
import { rgb, raster, hash2, klem } from "./pix.js";
export const K = Object.fromEntries(Object.entries({
  lijn:"#1d0f14", wit:"#ffffff", bloed:"#c11f2e", bloedD:"#7a0f1e", bloedL:"#ee4a4a",
  bot:"#efe3c2", botD:"#bca97f", botL:"#fff8e2", spons:"#d8b98a", haar:"#241416", haarL:"#4a2c28",
}).map(([k,v])=>[k,rgb(v)]));
const BRUIN = ["#2a140a","#4a2610","#6b3a18","#8d5424","#b07636"].map(rgb);
export function kokosnoot(v, cx, cy, r, draai = 0) {
  for (let y = -r-1; y <= r+1; y++) for (let x = -r-1; x <= r+1; x++) {
    const d = Math.hypot(x, y*1.04) / r;
    if (d > 1.04) continue;
    const X = Math.round(cx+x), Y = Math.round(cy+y);
    if (d > 0.95) { v.zet(X, Y, K.lijn); continue; }
    let l = 0.62 - (x + y*1.3) / (r*3.2) - d*d*0.18;
    l += (hash2(Math.round((x*Math.cos(draai)+y*Math.sin(draai))/2), Math.round((y*Math.cos(draai)-x*Math.sin(draai))/5)) - 0.5) * 0.45;
    const t = klem(l,0,0.999)*(BRUIN.length-1), b = Math.floor(t);
    v.zet(X, Y, raster(X, Y, t-b) ? BRUIN[b+1] : BRUIN[b]);
  }
  for (const [a,b] of [[-0.25,0.05],[0.12,-0.12],[0.08,0.25]]) v.schijf(cx+a*r, cy+b*r, r*0.09, K.lijn);
}
