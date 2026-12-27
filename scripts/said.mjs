// 먹는 것에 관한 질문의 AI 답에서 메뉴 이름이 몇 번 나왔는지 센다. 답 원문은 남기지 않는다.
// 부르는 길: GET /categories/{key}/questions, GET /questions/results
import { writeFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const MENUS = createRequire(import.meta.url)('../menu/menus.js'), KEY = process.env.GENRANK_API_KEY, B = 'https://www.genrank.com/api/v2', FILE = 'data/said.json', GAP = +(process.env.GAP_MS || 6500);
if (!KEY) { console.log('열쇠가 없어 지금 자료를 그대로 쓴다'); process.exit(0); }
const CATS = ['places-dining-korean', 'services-restaurant-brands', 'places-dining-chinese', 'places-dining-japanese', 'places-dining-western', 'products-food-instant', 'places-cafes', 'products-food-snacks', 'services-food', 'content-recipes'];
let calls = 0;
const get = async p => { if (calls++) await new Promise(r => setTimeout(r, GAP)); const r = await fetch(B + p, { headers: { Authorization: `Bearer ${KEY}` } }); console.log(p.slice(0, 60), r.status, '남은 하루 몫', r.headers.get('x-quota-remaining')); return r.ok ? r.json() : { bad: r.status }; };
// 메뉴 이름을 긴 것부터 찾아 짧은 이름이 겹쳐 세지지 않게 한다
const N = s => s.replace(/\(.*?\)/g, '').replace(/돈까스/g, '돈가스').replace(/라떼/g, '라테').replace(/쭈꾸미/g, '주꾸미').replace(/\s+/g, '');
const keys = [...new Map(MENUS.map(m => [N(m[0]), m[0]])).entries()].filter(([k]) => k.length > 1).sort((a, b) => b[0].length - a[0].length);
const first = new Map(); keys.forEach(e => { const c = e[0].slice(0, 2); first.has(c) ? first.get(c).push(e) : first.set(c, [e]); });
const scan = t => { const s = N(t), got = new Set(); for (let i = 0; i < s.length - 1;) { const h = first.get(s.slice(i, i + 2))?.find(([k]) => s.startsWith(k, i)); if (h) { got.add(h[1]); i += h[0].length; } else i++; } return got; };
const Q = [], said = {}; let week = '', total = 0;
for (const c of CATS) {
  const r = await get(`/categories/${c}/questions?language=ko&limit=20`); if (r.bad) { if (r.bad == 429) break; continue; }
  const slugs = r.questions.filter(q => q.status == 'active').map(q => q.slug).slice(0, 12); if (!slugs.length) continue;
  const a = await get(`/questions/results?language=ko&slugs=${slugs.join(',')}`); if (a.bad) { if (a.bad == 429) break; continue; }
  for (const x of a.results) { const ok = x.responses.filter(y => y.status == 'ok' && y.response_text); week = x.week_start || week; const id = Q.length; Q.push([x.question.slug, x.question.text, ok.length, c]); total += ok.length; for (const y of ok) for (const m of scan(y.response_text)) { const e = said[m] ??= { n: 0, q: [] }; e.n++; if (!e.q.includes(id)) e.q.push(id); } }
}
console.log(`요청 ${calls}번, 질문 ${Q.length}개, 답 ${total}편, 답에 나온 메뉴 ${Object.keys(said).length}개`);
if (Q.length < 20) { console.log('너무 적어 바꾸지 않는다'); process.exit(0); }
await writeFile(FILE, JSON.stringify({ week, answers: total, questions: Q, said }));

