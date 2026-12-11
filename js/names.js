// Chińskie imiona Asi i Kuby: pokazywane raz w okienku (fx.js → showNames), potem zostają w bazie słów.
// Imiona brzmią podobnie do polskich, a znaki mają dobre znaczenie.
import { BY_WORD } from './words.js';
export const CNAMES = {
  asia: { w: '雅莎', py: 'Yǎshā', parts: [['雅', 'yǎ', 'elegancka, wytworna'], ['莎', 'shā', 'turzyca; częste w imionach kobiet']], pl: 'Asia (chińskie imię)' },
  kuba: { w: '酷巴', py: 'Kùbā', parts: [['酷', 'kù', '„cool”, fajny'], ['巴', 'bā', 'ba (brzmienie)']], pl: 'Kuba (chińskie imię)' },
};
for (const n of Object.values(CNAMES)) {
  if (!BY_WORD.has(n.w)) BY_WORD.set(n.w, { w: n.w, pinyin: n.py, en: 'Chinese name', pl: n.pl, hsk: 0, topic: true });
  for (const [c, py, pl] of n.parts) if (!BY_WORD.has(c)) BY_WORD.set(c, { w: c, pinyin: py, en: '', pl, hsk: 0, topic: true });
}
