// Makes a test sheet of the artwork: node film/teken/proef.mjs --st 4,8,12 --crop 140,60,320,460 --scale 2 --out name
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { execFile } from "node:child_process"; import { fileURLToPath } from "node:url"; import { zoekChrome } from "../chrome.mjs";
const HIER = path.dirname(fileURLToPath(import.meta.url)), FILM = path.resolve(HIER, "..");
const arg = (n, s) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : s; };
const st = arg("--st", "4"), crop = arg("--crop", "0,0,600,640"), schaal = Number(arg("--scale", arg("--schaal", "1"))), scene = arg("--scene", "doorsnede");
const uit = path.resolve(FILM, "..", "drafts", "proef", arg("--out", arg("--uit", "proef")) + ".png");
fs.mkdirSync(path.dirname(uit), { recursive: true });
const chrome = zoekChrome();
const server = http.createServer((req, res) => {
  const f = path.join(FILM, decodeURIComponent(new URL(req.url, "http://x").pathname.slice(1)));
  if (!f.startsWith(FILM) || !fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  res.setHeader("Content-Type", f.endsWith(".html") ? "text/html" : "text/javascript"); res.end(fs.readFileSync(f));
});
server.listen(0, () => {
  const [, , cb, ch] = crop.split(",").map(Number), n = st.split(",").length;
  const url = `http://localhost:${server.address().port}/teken/proef.html?scene=${scene}&st=${st}&crop=${crop}&schaal=${schaal}`;
  execFile(chrome, ["--headless", "--hide-scrollbars", "--disable-gpu", `--window-size=${(cb * schaal + 2) * n},${ch * schaal + 2}`, "--virtual-time-budget=60000", `--screenshot=${uit}`, url], { timeout: 90000 }, (e, so, se) => { if (e) console.error(String(e).slice(0, 300), String(se).slice(0, 600)); else console.log(uit); server.close(); });
});
