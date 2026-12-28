import { Veld, rgb } from "./pix.js";
const v = new Veld(400, 640);
export default { naam: "been", breed: 400, hoog: 640, achtergrond: "#8fb6c8", teken(ctx) { v.wis(rgb("#8fb6c8")); v.naarCtx(ctx); }, anker: () => ({ x: 196, y: 384 }) };
