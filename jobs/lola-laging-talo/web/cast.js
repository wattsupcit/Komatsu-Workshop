// Cast: all new for this video. Call addCast(T) once before drawing.
export const CAST = {
  lolaPilar: { sex: 'f', modern: true, build: 0.9, wear: 'duster', arm: 'short', tunic: '#e0a92e', trim: '#fff1c2', skin: '#c99067', pants: '#c99067', shoes: '#6a2f3a', hair: '#bdb7b0', style: 'bun', brow: 'thin', browCol: '#8f8880', glasses: 'round', nose: 'button', eyeS: 1.0, blush: true },
  tessNb: { sex: 'f', modern: true, build: 0.86, wear: 'crop', arm: 'short', tunic: '#ee6f5c', trim: '#fff4e8', skin: '#e2b58a', pants: '#42699a', shoes: '#f2efe6', hair: '#1f1512', style: 'pony', lashes: true, brow: 'thin', nose: 'dot', eyeS: 1.15, blush: true },
  boyNb: { sex: 'm', modern: true, build: 1.04, top: 'spiky', wear: 'sando', arm: 'bare', tunic: '#6f9fc4', shorts: '#7a5a3a', skin: '#b87c52', pants: '#b87c52', shoes: '#2e2118', hair: '#15100e', brow: 'thick', nose: 'round', eyeS: 1.1 },
};
export const addCast = (T) => Object.assign(T.OUTFITS, CAST);
