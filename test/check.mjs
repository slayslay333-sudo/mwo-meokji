// 메뉴와 가게가 엉뚱하게 이어지지 않는지 본다
import { readFileSync } from 'node:fs';
const { MENUS, GR } = new Function(readFileSync('site/menus.js', 'utf8') + ';return { MENUS, GR }')();
const of = n => { const i = MENUS.findIndex(m => m[0] == n); if (i < 0) throw new Error('메뉴 없음 ' + n); return GR.kinds[GR.map[i]]?.id || ''; };
const want = { '족발': 'jokbal', '마라탕': 'mala', '보쌈': 'jokbal' };
let bad = 0; for (const [n, k] of Object.entries(want)) if (of(n) != k) { bad++; console.log('어긋남', n, of(n)); }
MENUS.forEach((m, i) => { const k = GR.kinds[GR.map[i]]?.id; if (k == 'chicken' && /피자|버거|커리$/.test(m[0]) || k == 'pizza' && !/피자/.test(m[0])) { bad++; console.log('어긋남', m[0], k); } });
if (GR.map.length != MENUS.length || bad) process.exit(1); console.log('맞음', MENUS.length);
