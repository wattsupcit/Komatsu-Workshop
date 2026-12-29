// Before/after of the inside scene, no browser needed. Run: node vergelijk.mjs  (writes ../drafts/)
import fs from "node:fs";
import { spawn } from "node:child_process";
globalThis.ImageData = class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
const laad = async (n) => (await import(n)).default;
const sc = [await laad("./teken/binnen_voor.js"), await laad("./teken/binnen.js")];
const CW = 270, CH = 480, X0 = 105, Y0 = 170, uit = Buffer.alloc(1080 * 960 * 4);
function frame(s, f) {
  sc.forEach((scene, n) => {
    let img; scene.teken({ putImageData: (i) => (img = i) }, s, f);
    const src = new Uint32Array(img.data.buffer), dst = new Uint32Array(uit.buffer);
    for (let y = 0; y < 960; y++) for (let x = 0; x < 540; x++)
      dst[y * 1080 + n * 540 + x] = x >= 537 - n * 537 && x < 540 - n * 537 ? 0xffffffff : src[(Y0 + (y >> 1)) * 480 + X0 + (x >> 1)];
  });
  return uit;
}
fs.mkdirSync("../drafts", { recursive: true });
const ff = (args) => spawn("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "1080x960", "-r", "30", "-i", "-", ...args], { stdio: ["pipe", "inherit", "inherit"] });
const still = ff(["-frames:v", "1", "../drafts/before-after.png"]); still.stdin.end(Buffer.from(frame(4.55, 137)));
const vid = ff(["-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "../drafts/before-after.mp4"]);
for (let f = Math.round(3.9 * 30); f < 8.3 * 30; f++) if (!vid.stdin.write(Buffer.from(frame(f / 30, f)))) await new Promise((r) => vid.stdin.once("drain", r));
vid.stdin.end();
await new Promise((r) => vid.on("close", r));
