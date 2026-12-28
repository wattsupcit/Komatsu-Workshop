// The one canine tooth, used by both views. Tip at (0,0), pointing down, length 1.
export const OMTREK = [[0, 0], [0.07, -0.08], [0.17, -0.3], [0.22, -0.62], [0.2, -1], [-0.2, -1], [-0.22, -0.6], [-0.15, -0.28], [-0.06, -0.08]];
export const VLAK = [[0, 0], [0.07, -0.08], [0.17, -0.3], [0.22, -0.62], [0.2, -1], [0.07, -1], [0.08, -0.45]];
export const punten = (p, x, y, lengte, breed = lengte) => p.map(([a, b]) => [x + a * breed, y + b * lengte]);
