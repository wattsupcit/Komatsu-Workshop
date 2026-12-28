// Every real camera move in the storyboard, for the automatic swoosh.
export function bewegingen(shots, min = 0.2) {
  const uit = [];
  for (const s of shots) for (let i = 1; i < s.camera.length; i++) {
    const a = s.camera[i - 1], b = s.camera[i];
    const lz = Math.log(b.zoom / a.zoom), d = Math.hypot(b.x - a.x, b.y - a.y) * a.zoom;
    const van = Math.max(a.t, s.van), tot = Math.min(b.t, s.tot);
    if (tot - van >= min && (Math.abs(lz) > 0.08 || d > 20)) uit.push({ t: van, duur: tot - van, in: lz > 0 });
  }
  return uit;
}

// move, hold, move: hold(list) turns [from, to, x, y, zoom] holds into camera keys (a full stop on each hold)
export const hold = (l) => l.flatMap(([a, b, x, y, zoom]) => [{ t: a, x, y, zoom }, { t: b, x, y, zoom }]);
