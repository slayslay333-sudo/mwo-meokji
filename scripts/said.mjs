// 먹는 것에 관한 질문의 AI 답에서 메뉴 이름이 몇 번 나왔는지 센다. 답 원문은 남기지 않는다.
// 부르는 길: GET /categories/{key}/questions, GET /questions/results
import { writeFile, readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { same } from './same.mjs';
const MENUS = createRequire(import.meta.url)('../menu/menus.js'), KEY = process.env.GENRANK_API_KEY, B = 'https://www.genrank.com/api/v2', FILE = 'data/said.json', GAP = +(process.env.GAP_MS || 6500);
if (!KEY) { console.log('열쇠가 없어 지금 자료를 그대로 쓴다'); process.exit(0); }
const CATS = ['places-dining-korean', 'services-restaurant-brands', 'places-dining-chinese', 'places-dining-japanese', 'places-dining-western', 'products-food-instant', 'places-cafes', 'products-food-snacks', 'services-food', 'content-recipes'];
let calls = 0;
const get = async p => { if (calls++) await new Promise(r => setTimeout(r, GAP)); const r = await fetch(B + p, { headers: { Authorization: `Bearer ${KEY}` } }); console.log(p.slice(0, 60), r.status, '남은 하루 몫', r.headers.get('x-quota-remaining')); return r.ok ? r.json() : { bad: r.status }; };
// 메뉴 이름을 긴 것부터 찾아 짧은 이름이 겹쳐 세지지 않게 한다
const N = same;
const keys = [...new Map(MENUS.map(m => [N(m[0]), m[0]])).entries()].filter(([k]) => k.length > 1).sort((a, b) => b[0].length - a[0].length);
const first = new Map(); keys.forEach(e => { const c = e[0].slice(0, 2); first.has(c) ? first.get(c).push(e) : first.set(c, [e]); });
// 답 원문을 이어 붙이되 낱말이 시작하는 자리를 적어 둔다. '이런 곳이라면'의 라면, '바삭한 과자'의 한과를 음식으로 세지 않기 위해서다
const flat = t => { let s = ''; const at = new Set(); for (const w of same(t.replace(/[()]/g, '|').replace(/\s+/g, '|')).split(/[^가-힣a-zA-Z0-9]+/)) if (w) { at.add(s.length); s += w; } return [s, at]; };
const scan = ([s, at]) => { const got = new Set(); for (let i = 0; i < s.length - 1;) { const h = at.has(i) && first.get(s.slice(i, i + 2))?.find(([k]) => s.startsWith(k, i)); if (h) { got.add(h[1]); i += h[0].length; } else i++; } return got; };
// '한 번도 안 나왔다'는 말은 더 엄하게: 낱말 가운데나 띄어 쓴 자리에라도 그 글자가 있으면 안 나온 것으로 치지 않는다
const loose = new Set(), sees = ([s]) => { for (const [k, n] of keys) if (!loose.has(n) && s.includes(k)) loose.add(n); };
const ODD = { 라면: /(^|[^가-힣])(라면|컵라면|봉지라면|신라면|진라면|볶음라면|국물라면|비빔라면|짜장라면)/, 만두: /만두/, 튀김: /튀김/ };
// 흔한 음식 말은 짧은 말 그대로 답에 들어 있는지 따로 센다. '물냉면' 0편이 '냉면'도 0편이라는 뜻은 아니기 때문이다
const WORDS = ['국밥', '비빔밥', '김밥', '냉면', '칼국수', '잔치국수', '비빔국수', '막국수', '콩국수', '수제비', '떡볶이', '라볶이', '떡국', '만두', '볶음밥', '김치찌개', '된장찌개', '순두부', '부대찌개', '청국장', '미역국', '북엇국', '콩나물국', '육개장', '갈비탕', '삼계탕', '설렁탕', '곰탕', '감자탕', '해장국', '추어탕', '매운탕', '삼겹살', '갈비찜', '불고기', '제육', '닭갈비', '찜닭', '닭볶음탕', '족발', '보쌈', '곱창', '아귀찜', '해물찜', '낙지볶음', '오징어볶음', '생선구이', '간장게장', '계란찜', '계란말이', '잡채', '파전', '김치전', '빈대떡', '쌈밥', '보리밥', '덮밥', '짜장', '짬뽕', '탕수육', '마라탕', '양꼬치', '초밥', '라멘', '우동', '소바', '돈가스', '카레', '오므라이스', '텐동', '회덮밥', '파스타', '피자', '스테이크', '리조또', '햄버거', '치킨', '샌드위치', '샐러드', '토스트', '쌀국수', '팟타이', '타코', '부리또', '라면', '김치', '커피', '빙수', '붕어빵', '호떡', '순대', '튀김', '어묵', '닭강정', '닭발', '육회'];
const words = Object.fromEntries(WORDS.map(w => [w, { n: 0, by: {}, q: [] }])), ai = {}; let names = {};
const Q = [], said = {}; let week = '', total = 0;
for (const c of CATS) {
  const r = await get(`/categories/${c}/questions?language=ko&limit=20`); if (r.bad) { if (r.bad == 429) break; continue; }
  const slugs = r.questions.filter(q => q.status == 'active').map(q => q.slug).slice(0, 12); if (!slugs.length) continue;
  const a = await get(`/questions/results?language=ko&slugs=${slugs.join(',')}`); if (a.bad) { if (a.bad == 429) break; continue; }
  for (const x of a.results) { const ok = x.responses.filter(y => y.status == 'ok' && y.response_text); week = x.week_start || week; const id = Q.length; Q.push([x.question.slug, x.question.text, ok.length, c]); total += ok.length; for (const v of x.models || a.models || []) names[v.model_id] = v.name;
    for (const y of ok) { const f = flat(y.response_text), t = f[0], w = ai[y.model_id] ??= { n: 0, m: 0 }, got = scan(f); sees(f); w.n++; w.m += got.size; for (const k of WORDS) if (ODD[k] ? ODD[k].test(y.response_text) : t.includes(N(k))) { const e = words[k]; e.n++; if (e.n <= 2 && ['냉면', '파스타', '칼국수', '라면'].includes(k)) { const g = y.response_text.replace(/\s+/g, ' '), h = g.indexOf(k); console.log('확인', k, x.question.slug, y.model_id, g.slice(Math.max(0, h - 6), h + 8)); } e.by[y.model_id] = (e.by[y.model_id] || 0) + 1; const z = e.q.find(z => z[0] == id); z ? z[1]++ : e.q.push([id, 1]); }
     for (const m of got) { const e = said[m] ??= { n: 0, q: [] }; e.n++; if (!e.q.includes(id)) e.q.push(id); } } }
}
console.log(`요청 ${calls}번, 질문 ${Q.length}개, 답 ${total}편, 답에 나온 메뉴 ${Object.keys(said).length}개`);
if (Q.length < 20) { console.log('너무 적어 바꾸지 않는다'); process.exit(0); }
await writeFile(FILE, JSON.stringify({ week, answers: total, questions: Q, said, loose: [...loose].filter(n => !said[n]), words, ai: Object.fromEntries(Object.entries(ai).map(([k, v]) => [k, { ...v, name: names[k] || k }])) }));
