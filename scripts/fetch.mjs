// GenRank.com에서 먹는 것과 관련된 분야의 이름만 받는다. 순위와 점수는 담지 않는다.
// 부르는 길: GET /categories/{key}/rankings  (열쇠는 환경 변수 GENRANK_API_KEY)
import { readFile, writeFile } from 'node:fs/promises';
const KEY = process.env.GENRANK_API_KEY, FILE = 'data/food.json', GAP = +(process.env.GAP_MS || 6500);
export const CATS = { 'places-dining-korean': '한식당', 'places-dining-chinese': '중식당', 'places-dining-japanese': '일식당', 'places-dining-western': '양식당', 'services-restaurant-brands': '외식 프랜차이즈', 'places-cafes': '카페 및 베이커리', 'products-food-instant': '라면 및 간편식', 'products-food-snacks': '스낵 및 과자', 'products-food-frozen': '아이스크림 및 빙과', 'products-food-coffee': '커피', 'products-food-dairy': '유제품 및 대체유', 'products-food-softdrinks': '탄산음료 및 주스' };
if (!KEY) { console.log('열쇠가 없어 지금 자료를 그대로 쓴다'); process.exit(0); }
const old = JSON.parse(await readFile(FILE)), got = {}, name = {}; let week = '', calls = 0;
for (const c of Object.keys(CATS)) {
  if (calls++) await new Promise(r => setTimeout(r, GAP));
  let r; try { r = await fetch(`https://www.genrank.com/api/v2/categories/${c}/rankings?language=ko&limit=100`, { headers: { Authorization: `Bearer ${KEY}` } }); } catch (e) { console.log(c, '연결 안 됨'); continue; }
  if (!r.ok) { console.log(c, r.status, '예전 자료를 그대로 쓴다'); if (r.status == 429) break; continue; }
  const j = await r.json(); week = j.week_start || week; name[c] = j.category?.name_ko || CATS[c];
  got[c] = j.rankings.map(e => ({ name: e.name.replace(/\s*\([^)]*\)\s*$/, ''), slug: e.slug }));
}
const m = new Map();
const put = (n, c) => { const x = m.get(n.slug) || { name: n.name, slug: n.slug, cats: [] }; if (!x.cats.includes(c)) x.cats.push(c); m.set(n.slug, x); };
for (const c of Object.keys(CATS)) if (got[c]?.length) got[c].forEach(n => put(n, c)); else old.names.filter(n => n.cats.includes(c)).forEach(n => put(n, c));
const names = [...m.values()].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
if (names.length < old.names.length / 2) throw new Error('이름이 너무 적어 바꾸지 않는다');
await writeFile(FILE, JSON.stringify({ week: week || old.week, cats: { ...old.cats, ...name }, names }, null, 0).replace(/\},\{/g, '},\n{'));
console.log(`요청 ${calls}번, 받은 분야 ${Object.keys(got).length}개, 이름 ${names.length}개`);
