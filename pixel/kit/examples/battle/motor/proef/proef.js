// Test scene to try out the engine while the real artwork is not there yet.
// Checkered plane with recognisable shapes, moving blocks and a red cross on every anchor
// (the label line must end exactly on that cross).
import { LABELS } from "../../draaiboek.js";
import { schrijf } from "../ui.js";
import { hash } from "../hulp.js";

export function maakProef(naam) {
  const breed = naam === "buiten" ? 360 : 600, hoog = 640;
  const scene = {
    naam: naam + " (proef)",
    breed, hoog,
    achtergrond: "#121b1d",
    teken(ctx, st) {
      for (let y = 0; y < hoog; y += 20) for (let x = 0; x < breed; x += 20) {
        ctx.fillStyle = ((x + y) / 20) % 2 ? "#3a4447" : "#4a5558";
        ctx.fillRect(x, y, 20, 20);
      }
      ctx.fillStyle = "#c8b26a";
      ctx.fillRect(0, 0, breed, 2); ctx.fillRect(0, hoog - 2, breed, 2);
      ctx.fillRect(0, 0, 2, hoog); ctx.fillRect(breed - 2, 0, 2, hoog);
      // rulers every 50 wp
      for (let x = 0; x <= breed; x += 50) { ctx.fillRect(x, 0, 1, 8); schrijf(ctx, String(x), x + 2, 10, 1, "#c8b26a", null); }
      for (let y = 50; y < hoog; y += 50) { ctx.fillRect(0, y, 8, 1); schrijf(ctx, String(y), 10, y + 2, 1, "#c8b26a", null); }
      // circle in hard pixels
      const cx = breed / 2, cy = 230, rr = 60;
      ctx.fillStyle = "#a8434f";
      for (let y = -rr; y < rr; y++) {
        const w = Math.floor(Math.sqrt(rr * rr - (y + 0.5) * (y + 0.5)));
        ctx.fillRect(cx - w, cy + y, 2 * w, 1);
      }
      // stair diagonal and a triangle
      ctx.fillStyle = "#7fb0a6";
      for (let i = 0; i < 120; i++) ctx.fillRect(40 + i, 520 - Math.floor(i / 2), 1, 1);
      ctx.fillStyle = "#e0c070";
      for (let y = 0; y < 40; y++) ctx.fillRect(breed - 120 + (40 - y), 480 + y, 2 * y, 1);
      // moving blocks
      const kl = ["#e46a5a", "#f0b84a", "#6ac4e4", "#9be46a", "#d68ae4"];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = kl[i];
        const x = Math.floor(((st * 60 + i * 130) % (breed + 40)) - 20);
        ctx.fillRect(x, 330 + i * 24, 14, 14);
      }
      schrijf(ctx, scene.naam.toUpperCase(), 20, 40, 2);
      schrijf(ctx, "ST " + st.toFixed(2), 20, 60, 2);
      // anchors
      ctx.fillStyle = "#ff2030";
      for (const l of LABELS) {
        const a = scene.anker(l.anker, st);
        ctx.fillRect(a.x - 4, a.y, 9, 1);
        ctx.fillRect(a.x, a.y - 4, 1, 9);
      }
    },
    anker(n, st) {
      const h = (hash(n) % 1000) / 159;
      return {
        x: Math.round(breed / 2 + 70 * Math.sin(st * 0.8 + h)),
        y: Math.round(330 + 110 * Math.cos(st * 0.6 + h * 1.3)),
      };
    },
  };
  return scene;
}
