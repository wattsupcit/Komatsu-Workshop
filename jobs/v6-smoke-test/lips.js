export const LIPS = "--------------------------------------------------------------------------------AAAAAAOOOOOOMMMMAAAASSEEEEEESSMMAAAAAAAASSSSAAMMMMEEEEOOSSOO------SSEESSAAAAEEEESSOOOOAASSAAAASSEEEEMMMMAAAASSEEOOOO---------------------------------------------";
export const TURNS = [[0, 74, "Narrator"], [81, 139, "Juan"], [146, 196, "Juan"]];
export const WORDS = [[0, "Pag-uwi", 0.0, 0], [0, "ni", 0.528, 16], [0, "Juan,", 0.703, 21], [0, "kape", 0.879, 26], [0, "agad", 1.231, 37], [0, "ang", 1.583, 47], [0, "hinanap", 1.759, 53], [0, "niya.", 2.286, 69], [1, "Ayos!", 2.712, 81], [1, "Mainit", 2.952, 89], [1, "pa", 3.433, 103], [1, "ang", 3.673, 110], [1, "kape", 3.913, 117], [1, "ko.", 4.394, 132], [2, "Teka,", 4.884, 147], [2, "sino", 5.214, 156], [2, "ang", 5.544, 166], [2, "nagtimpla", 5.709, 171], [2, "nito?", 6.205, 186]];
export const lipFor = (who, f) => TURNS.some(([a, b, w]) => w === who && f >= a && f < b) ? (LIPS[f] || '-') : '-';
const _norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\u00c0-\u024f]/g, '');
export const wordSec = (lineIdx, substr = '') => {
  const q = _norm(substr);
  const inLine = WORDS.filter((w) => w[0] === lineIdx);
  const hit = q ? inLine.find((w) => _norm(w[1]).includes(q)) : inLine[0];
  if (hit) return hit[2];
  return TURNS[lineIdx] ? TURNS[lineIdx][0] / 30 : 0;
};
export const wordFrame = (lineIdx, substr = '', offset = 0) => Math.max(0, Math.round(wordSec(lineIdx, substr) * 30) + offset);
