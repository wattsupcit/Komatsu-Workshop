// Renders the film to PNG frames and mp4, single stills or a contact sheet. No extra packages.
// Usage (from the project's film folder):
//   node render.mjs --from 0 --to 25         frames to ../drafts/frames/ + ../drafts/preview.mp4 (a part: preview-<from>-<to>.mp4)
//   node render.mjs --stills 4.5,8,13        single PNGs to ../drafts/stills/
//   node render.mjs --sheet 2                contact sheet, 2 frames per second, to ../drafts/
// Options: --bare (no time chip or labels), --safe (safe zone overlay), --test (test scenes), --ui 4 (block size of the UI)
// Uses Chrome or Edge without a window (see chrome.mjs) and ffmpeg. The Dutch flag names (--van, --tot, --kaal, --veilig, --proef) still work.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { zoekChrome } from "./chrome.mjs";
import { DUUR } from "./draaiboek.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const DRAFTS = path.resolve(HIER, "..", "drafts");
const OUD = { "--from": "--van", "--to": "--tot", "--bare": "--kaal", "--safe": "--veilig", "--test": "--proef" };
const arg = (naam, std) => { let i = process.argv.indexOf(naam); if (i < 0 && OUD[naam]) i = process.argv.indexOf(OUD[naam]); return i > 0 ? process.argv[i + 1] : std; };
const vlag = (naam) => process.argv.includes(naam) || (OUD[naam] ? process.argv.includes(OUD[naam]) : false);
const FPS = 30;
const KLEUR = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
  "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709"];
const NAAR_YUV = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709";

const extra = (vlag("--bare") ? "&kaal=1" : "") + (vlag("--safe") ? "&veilig=1" : "") + (vlag("--test") ? "&proef=1" : "") +
  (arg("--ui") ? "&ui=" + arg("--ui") : "");
const achtervoegsel = (vlag("--bare") ? "-bare" : "") + (vlag("--safe") ? "-safe" : "") + (vlag("--test") ? "-test" : "") +
  (arg("--ui") ? "-ui" + arg("--ui") : "");
const tijdNaam = (t) => t.toFixed(2).padStart(5, "0") + "s";

let modus, frames, uitMap, query, bestand;
if (arg("--stills")) {
  modus = "stills";
  const tijden = arg("--stills").split(",").map(Number);
  frames = tijden.map((t) => Math.min(DUUR * FPS - 1, Math.round(t * FPS)));
  uitMap = path.join(DRAFTS, "stills");
  bestand = (i) => `still-${tijdNaam(tijden[i])}${achtervoegsel}.png`;
  query = "frames=" + frames.join(",");
} else if (arg("--sheet")) {
  modus = "sheet";
  const n = Number(arg("--sheet"));
  frames = Array.from({ length: DUUR * n }, (_, i) => Math.round((i * FPS) / n));
  uitMap = path.join(DRAFTS, "sheet-frames");
  bestand = (i) => `s${String(i).padStart(3, "0")}.png`;
  query = "frames=" + frames.join(",");
} else {
  modus = "video";
  const van = Number(arg("--from", 0)), tot = Number(arg("--to", DUUR));
  const f0 = Math.round(van * FPS), f1 = Math.min(DUUR * FPS, Math.round(tot * FPS));
  frames = Array.from({ length: f1 - f0 }, (_, i) => f0 + i);
  uitMap = path.join(DRAFTS, "frames");
  bestand = (i) => `f${String(frames[i]).padStart(4, "0")}${achtervoegsel}.png`;
  query = `van=${f0}&tot=${f1}`;
}
fs.mkdirSync(uitMap, { recursive: true });


const t0 = Date.now();
let chrome, laatsteTeken = Date.now(), klaar = false;
const geschreven = [];

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "POST") {
    const delen = [];
    req.on("data", (d) => delen.push(d));
    req.on("end", () => {
      const q = Object.fromEntries(url.searchParams);
      laatsteTeken = Date.now();
      if (url.pathname === "/meta") {
        console.log("scenes:", q.bron);
        const buiten = JSON.parse(q.veilig);
        if (buiten.length) console.log("outside the safe zone:", buiten.map((b) => `${b.soort} "${b.tekst}" x ${b.x0}-${b.x1} y ${b.y0}-${b.y1}`).join("; "));
      }
      if (url.pathname === "/fout") console.error("\nerror in the page:", q.m);
      if (url.pathname === "/frame") {
        const uit = path.join(uitMap, bestand(Number(q.i)));
        fs.writeFileSync(uit, Buffer.concat(delen));
        geschreven.push(uit);
        process.stdout.write(".");
      }
      res.end("ok");
      if (url.pathname === "/klaar") { klaar = true; stop(); naRender(); }
    });
    return;
  }
  const pad = path.join(HIER, decodeURIComponent(url.pathname.slice(1)));
  if (!pad.startsWith(HIER) || !fs.existsSync(pad) || fs.statSync(pad).isDirectory()) { res.statusCode = 404; return res.end(); }
  res.setHeader("Content-Type", path.extname(pad) === ".html" ? "text/html" : "text/javascript");
  res.setHeader("Cache-Control", "no-store");
  res.end(fs.readFileSync(pad));
});

function stop() { try { chrome.kill(); } catch {} server.close(); clearInterval(wacht); }

const wacht = setInterval(() => {
  if (!klaar && Date.now() - laatsteTeken > 90000) {
    console.error("\nNo progress for 90 s; stopped.");
    stop();
    process.exitCode = 1;
  }
}, 5000);

server.listen(0, "127.0.0.1", () => {
  chrome = spawn(zoekChrome(), [
    "--headless", "--disable-gpu", ...(process.getuid && process.getuid() === 0 ? ["--no-sandbox"] : []), "--force-color-profile=srgb", "--remote-debugging-port=0",
    "--user-data-dir=" + path.join(os.tmpdir(), "pixel-science-chrome"), "--window-size=1080,1920",
    `http://127.0.0.1:${server.address().port}/index.html?render=1&${query}${extra}`,
  ], { stdio: "ignore" });
});

function naRender() {
  console.log(`\n${geschreven.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  const ff = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
  if (modus === "stills") {
    geschreven.forEach((p) => console.log("written: " + p));
  } else if (modus === "sheet") {
    const kol = 10, rijen = Math.ceil(frames.length / kol);
    const uit = path.join(DRAFTS, `contactsheet-${arg("--sheet")}ps${achtervoegsel}.png`);
    ff(["-i", path.join(uitMap, "s%03d.png"), "-frames:v", "1", "-vf", `scale=216:384:flags=neighbor,tile=${kol}x${rijen}:padding=4:color=0x202020`, uit]);
    console.log("written: " + uit + `  (${kol} per row; row = ${kol / Number(arg("--sheet"))} s)`);
  } else {
    const van = Number(arg("--from", 0)), tot = Number(arg("--to", DUUR));
    const naam = van === 0 && tot >= DUUR ? "preview" : `preview-${van}-${tot}`;
    const uit = path.join(DRAFTS, naam + achtervoegsel + ".mp4");
    ff(["-framerate", String(FPS), "-start_number", String(frames[0]), "-i", path.join(uitMap, `f%04d${achtervoegsel}.png`),
      "-frames:v", String(frames.length), "-vf", NAAR_YUV, "-an", "-c:v", "libx264", "-crf", "16", "-preset", "slow", ...KLEUR,
      "-r", String(FPS), "-movflags", "+faststart", uit]);
    console.log("written: " + uit);
  }
  console.log("total " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
}
