// Storyboard of "What happens when you step on a car door?". Data only, no artwork.
// Owner: direction (Fable). The engine reads this, the artwork modules only read `st` (story time).
//
// Sizes: the screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): the unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.

export const FPS = 30;
export const DUUR = 25;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// Each shot: scene, film time from/to, story time st (linear from st[0] to st[1]),
// camera keys {t (film time), x, y (centre of the frame in wp), zoom}, and optionally an effect.
// meng (blend) = seconds in which this shot flows smoothly out of the previous one (which keeps running for a moment).
const IN = [{ t: 2.7, x: 370, y: 290, zoom: 2.8 }, { t: 3.1, x: 370, y: 290, zoom: 2.8 }, { t: 3.6, x: 330, y: 300, zoom: 1.2 }];
export const SHOTS = [
  { naam: "swing", scene: "hand", van: 0, tot: 0.8, st: [0, 0.8], camera: [{ t: 0, x: 262, y: 384, zoom: 1.12 }, { t: 0.8, x: 250, y: 384, zoom: 1.5, ease: "in" }] },
  { naam: "freeze", scene: "hand", van: 0.8, tot: 1.1, st: [0.82, 0.83], schok: [{ t: 0.8, kracht: 7, duur: 0.3 }], flits: [{ t: 0.8, duur: 0.1, sterkte: 0.7 }],
    camera: [{ t: 0.8, x: 250, y: 384, zoom: 1.9 }, { t: 1.1, x: 250, y: 384, zoom: 2.0 }] },
  { naam: "jerk", scene: "hand", van: 1.1, tot: 2.7, st: [0.9, 1.75], vaart: { van: 2.1, tot: 2.66 },
    flits: [{ t: 1.5, duur: 0.2, sterkte: 0.18, kleur: "#ff2a44" }, { t: 1.82, duur: 0.2, sterkte: 0.14, kleur: "#ff2a44" }],
    camera: [{ t: 1.1, x: 220, y: 392, zoom: 1.6 }, { t: 1.9, x: 204, y: 388, zoom: 2.2 }, { t: 2.65, x: 201, y: 378, zoom: 9, ease: "in" }] },
  { naam: "flash", scene: "finger", van: 2.7, tot: 3.1, st: [9.0, 9.05], meng: 0.3, camera: IN },
  { naam: "rewind", scene: "finger", van: 3.1, tot: 3.6, st: [9.05, 3.6], effect: "rewind", camera: IN },
  { naam: "inside", scene: "finger", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.5, tot: 20.98 },
    schok: [{ t: 5.0, kracht: 4, duur: 0.3 }, { t: 6.9, kracht: 7, duur: 0.45 }, { t: 14.45, kracht: 5, duur: 0.35 }],
    flits: [{ t: 6.9, duur: 0.14, sterkte: 0.5 }, { t: 8.3, duur: 0.25, sterkte: 0.16, kleur: "#ff2a44" }, { t: 9.5, duur: 0.25, sterkte: 0.14, kleur: "#ff2a44" }, { t: 10.65, duur: 0.25, sterkte: 0.12, kleur: "#ff2a44" }, { t: 14.45, duur: 0.2, sterkte: 0.4, kleur: "#ff2a44" }],
    camera: [{ t: 3.6, x: 330, y: 300, zoom: 1.2 }, { t: 5.0, x: 350, y: 300, zoom: 1.35 }, { t: 6.0, x: 372, y: 300, zoom: 2.0 }, { t: 6.9, x: 385, y: 350, zoom: 2.5 }, { t: 8.2, x: 385, y: 350, zoom: 2.3 },
      { t: 9.4, x: 340, y: 320, zoom: 1.5 }, { t: 11.5, x: 330, y: 310, zoom: 1.7 }, { t: 12.4, x: 320, y: 370, zoom: 1.5 }, { t: 13.8, x: 360, y: 340, zoom: 1.5 }, { t: 14.5, x: 420, y: 320, zoom: 1.9 },
      { t: 15.6, x: 330, y: 300, zoom: 1.3 }, { t: 18.0, x: 320, y: 290, zoom: 1.25 }, { t: 20.4, x: 330, y: 310, zoom: 1.45 }, { t: 20.95, x: 390, y: 285, zoom: 3.0, ease: "in" }] },
  { naam: "back", scene: "hand", van: 21.0, tot: 25.0, st: [100, 104], meng: 0.3,
    camera: [{ t: 21.0, x: 253, y: 378, zoom: 7 }, { t: 21.3, x: 253, y: 378, zoom: 7 }, { t: 23.0, x: 262, y: 384, zoom: 1.12 }, { t: 25, x: 262, y: 384, zoom: 1.12 }] },
];
export const KADERS = [
  { shot: "jerk", van: 1.3, tot: 2.6, anker: "plek", maat: 24, dy: 0 },
  { shot: "back", van: 21.6, tot: 23.6, anker: "plek", maat: 22, dy: 0 },
];
const P = { x: 22, y: 122 };
export const TIJDBALK = [{"van":3,"tot":3.6,"icoon":"rew","tekst":"REWIND"},{"van":3.6,"tot":8.8,"icoon":"play","tekst":"SLOW-MO"},{"van":8.8,"tot":9.6,"icoon":"ff","tekst":"1 MIN","groot":true},{"van":9.6,"tot":10.6,"icoon":"ff","tekst":"10 MIN"},{"van":10.6,"tot":11.8,"icoon":"ff","tekst":"1 HR","groot":true},{"van":11.8,"tot":12.8,"icoon":"ff","tekst":"6 HR"},{"van":12.8,"tot":14,"icoon":"ff","tekst":"DAY 1","groot":true},{"van":14,"tot":15.2,"icoon":"ff","tekst":"DAY 3"},{"van":15.2,"tot":16.2,"icoon":"ff","tekst":"WEEK 1","groot":true},{"van":16.2,"tot":17.4,"icoon":"ff","tekst":"WEEK 3"},{"van":17.4,"tot":18.6,"icoon":"ff","tekst":"WEEK 6"},{"van":18.6,"tot":19.8,"icoon":"ff","tekst":"MONTH 3","groot":true},{"van":19.8,"tot":21,"icoon":"ff","tekst":"MONTH 5"},{"van":21,"tot":24.4,"icoon":"ff","tekst":"MONTH 6"}];
export const LABELS = [{"van":4.95,"tot":6.75,"tekst":"CAR DOOR","onder":"CRUSHES THE TIP","anker":"deur"},{"van":7,"tot":8.8,"tekst":"BONE TIP","onder":"CRACKS","anker":"bot"},{"van":9.5,"tot":11.4,"tekst":"BLOOD","onder":"FILLS THE NAIL","anker":"bloed"},{"van":11.8,"tot":13.7,"tekst":"PAIN NERVES","onder":"THROB","anker":"zenuw"},{"van":16,"tot":18,"tekst":"OLD NAIL","onder":"COMES OFF","anker":"oud"},{"van":18.7,"tot":20.5,"tekst":"NEW NAIL","onder":"GROWS OUT","anker":"nieuw"},{"van":21.7,"tot":23.6,"tekst":"FULLY HEALED","anker":"plek"}].map((l) => ({ ...l, pos: P }));
