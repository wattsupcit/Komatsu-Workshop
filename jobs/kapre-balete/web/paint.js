// Fresh painted tropical textures for "Ang Kapre sa Puno ng Balete" (kapre-balete)
import * as THREE from './lib/three.module.js';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tex = (c, rx = 1, ry = 1) => {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

export function radial(rgb, a = 0.6) {
  const [c, g] = cv(128, 128);
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.6, `rgba(${rgb},${a * 0.4})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c;
}

export function baleteBark(seed = 101) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#634d3e'; g.fillRect(0, 0, 512, 512);
  // gnarled vertical ridges & crevices
  for (let i = 0; i < 65; i++) {
    const x = r() * 512;
    g.strokeStyle = i % 3 ? hsl(24 + r() * 8, 25, 22 + r() * 10, 0.75) : hsl(28, 26, 42 + r() * 10, 0.6);
    g.lineWidth = 3 + r() * 8;
    g.beginPath(); g.moveTo(x, 0);
    g.bezierCurveTo(x + (r() - 0.5) * 32, 170, x + (r() - 0.5) * 32, 340, x + (r() - 0.5) * 18, 512);
    g.stroke();
  }
  // tropical moss patches
  for (let i = 0; i < 90; i++) {
    g.fillStyle = hsl(105 + r() * 25, 38, 24 + r() * 12, 0.65);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 18, 4 + r() * 12, r() * 3, 0, 7); g.fill();
  }
  return c;
}

export function tropicalGrass(seed = 102) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#4f7f3c'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 85; i++) {
    g.fillStyle = hsl(95 + r() * 24, 38, 28 + r() * 14, 0.55);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 18 + r() * 44, 12 + r() * 26, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 1200; i++) {
    const x = r() * 512, y = r() * 512;
    g.strokeStyle = hsl(88 + r() * 28, 42, 24 + r() * 22, 0.85);
    g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 5 - 2.5, y - 6 - r() * 8); g.stroke();
  }
  return c;
}

export function barrioDirt(seed = 103) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#9e7d56'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 240; i++) {
    g.fillStyle = hsl(28 + r() * 12, 30, 38 + r() * 22, 0.55);
    g.beginPath(); g.ellipse(r() * 512, r() * 512, 4 + r() * 16, 3 + r() * 9, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 90; i++) {
    g.fillStyle = hsl(30, 15, 55 + r() * 15, 0.75);
    g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 3.5, 0, 7); g.fill();
  }
  return c;
}

export function sawaliWall(seed = 104) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#c8a870'; g.fillRect(0, 0, 256, 256);
  // woven bamboo herringbone slats
  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 32) {
      const off = ((y / 16) % 2) * 16;
      g.fillStyle = hsl(38 + r() * 6, 42, 58 + r() * 12);
      g.fillRect((x + off) % 256, y + 1, 28, 13);
      g.strokeStyle = 'rgba(70,48,24,0.65)'; g.lineWidth = 2;
      g.strokeRect((x + off) % 256, y + 1, 28, 13);
    }
  }
  return c;
}

export function nipaThatch(seed = 105) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#735432'; g.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    g.fillStyle = hsl(30 + r() * 8, 38, 28 + r() * 12);
    g.fillRect(0, y, 256, 15);
    g.fillStyle = 'rgba(30,18,10,0.55)'; g.fillRect(0, y + 14, 256, 2);
    for (let x = 0; x < 256; x += 7) {
      g.strokeStyle = hsl(34, 34, 42 + r() * 14, 0.7);
      g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y + 15); g.stroke();
    }
  }
  return c;
}

export function mossyBoulder(seed = 106) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#6d706b'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 80; i++) {
    g.fillStyle = hsl(80 + r() * 40, 12 + r() * 20, 32 + r() * 24, 0.6);
    g.beginPath(); g.ellipse(r() * 256, r() * 256, 8 + r() * 24, 6 + r() * 18, r() * 3, 0, 7); g.fill();
  }
  for (let i = 0; i < 90; i++) {
    g.fillStyle = hsl(100 + r() * 25, 42, 28 + r() * 14, 0.78);
    g.beginPath(); g.ellipse(r() * 256, r() * 140, 5 + r() * 14, 4 + r() * 9, r() * 3, 0, 7); g.fill();
  }
  return c;
}

export function capizWindow() {
  const [c, g] = cv(128, 128);
  g.fillStyle = '#ffdf88'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#5c3c22'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120);
  g.lineWidth = 4;
  for (let i = 32; i < 128; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 128); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(128, i); g.stroke();
  }
  return c;
}
