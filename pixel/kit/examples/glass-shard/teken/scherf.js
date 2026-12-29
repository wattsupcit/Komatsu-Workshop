// The one glass shard, used by both views. Tip at (0,0), length 1.
export const OMTREK = [[0, 0], [0.035, 0.22], [0.1, 0.5], [0.2, 1], [-0.18, 1], [-0.09, 0.55], [-0.032, 0.24]];
export const VLAK = [[0, 0], [0.035, 0.22], [0.1, 0.5], [0.2, 1], [0.03, 1], [0.01, 0.4]];   // shaded side
export const punten = (p, x, y, lengte) => p.map(([a, b]) => [x + a * lengte, y + b * lengte]);
