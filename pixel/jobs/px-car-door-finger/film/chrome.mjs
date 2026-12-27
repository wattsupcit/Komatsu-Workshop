// Finds a Chrome or Edge to render the film without a window. Your own choice: set CHROME=<path to the browser>.
import fs from "node:fs";
import path from "node:path";

export function zoekChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const mappen = [process.env.PROGRAMFILES, process.env["PROGRAMFILES(X86)"], process.env.LOCALAPPDATA].filter(Boolean);
  const kandidaten = [
    ...mappen.map((m) => path.join(m, "Google", "Chrome", "Application", "chrome.exe")),
    ...mappen.map((m) => path.join(m, "Microsoft", "Edge", "Application", "msedge.exe")),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/microsoft-edge",
  ];
  const pad = kandidaten.find((p) => fs.existsSync(p));
  if (!pad) throw new Error("No Chrome or Edge found; set CHROME=<path to chrome or msedge>");
  return pad;
}
