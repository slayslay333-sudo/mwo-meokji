// GenRank.com 자료에서 이름표를 만든다. 열쇠는 환경 변수 GENRANK_API_KEY 로만 받고 파일에 남기지 않는다.
// 부르는 길: GET /categories, GET /categories/{key}/rankings
import { writeFile, readFile } from 'node:fs/promises';
const KEY = process.env.GENRANK_API_KEY, BASE = 'https://www.genrank.com/api/v2', OUT = process.env.OUT || 'site/names.json';
const MAX = +(process.env.MAX_CALLS || 41), GAP = +(process.env.GAP_MS || 6500);
if (!KEY) { console.log('GENRANK_API_KEY 가 없어 지금 이름표를 그대로 둔다.'); process.exit(0); }
const wait = ms => new Promise(r => setTimeout(r, ms));
let calls = 0;
async function get(path) {
  for (let n = 0; n < 3; n++) {
    calls++;
    const r = await fetch(BASE + path, { headers: { Authorization: `Bearer ${KEY}` } });
    if (r.ok) return r.json();
    if (r.status === 429 || r.status === 503) { await wait(Math.min(+(r.headers.get('retry-after') || 30), 90) * 1000); continue; }
    throw new Error(`${path.split('?')[0]} ${r.status}`);
  }
  return null;
}
// 엄마가 전화로 말할 법한 것부터 받는다
const WANT = [/^products/, /^places-(cafes|dining|shopping)/, /^services-(health|financial|retail)/, /^software/, /^content-(music|film|tv)/, /^people/];
// 이름표의 종류 이름에서 단서 낱말을 만들고, 흔히 쓰는 말을 더한다
const MORE = [[/cook|kitchen/, '냄비 프라이팬 후라이팬 솥 팬'], [/vacuum|clean/, '청소기 로봇청소기'], [/drug|medicine|pharm/, '약 소화제 진통제 파스 연고'], [/supplement|vitamin/, '영양제 비타민 홍삼 유산균'], [/skin|beauty|cosmetic/, '화장품 크림 로션'], [/hair/, '샴푸 염색약'], [/cafe|coffee/, '커피 카페 커피숍'], [/chicken/, '치킨 통닭'], [/bak|bread/, '빵 빵집'], [/shoe|sneaker/, '신발 운동화'], [/apparel|fashion|cloth/, '옷 잠바'], [/car|auto|vehicle/, '차 자동차'], [/bed|mattress/, '침대 매트리스'], [/massage/, '안마의자'], [/tv/, '티비 텔레비전 테레비'], [/air|humid/, '공기청정기 제습기 에어컨'], [/water/, '정수기 물'], [/snack|food/, '과자 먹을거'], [/app|software/, '앱 어플']];
const all = await get('/categories?language=ko&limit=1000');
if (!all) throw new Error('분야 목록을 받지 못했다');
const parents = new Set(all.categories.map(c => c.parent_key));
const order = k => { const i = WANT.findIndex(r => r.test(k)); return i < 0 ? 99 : i; };
const pick = all.categories.filter(c => !parents.has(c.key) && c.brands >= 8 && order(c.key) < 99).sort((a, b) => order(a.key) - order(b.key) || b.brands - a.brands).slice(0, MAX - 1);
if (process.env.LIST) { console.log(all.categories.filter(c => !parents.has(c.key) && c.brands >= 8).map(c => `${c.key}|${c.name_ko}|${c.brands}`).join('\n')); process.exit(0); }
const cats = [], seen = new Map(); let week = '';
for (const c of pick) {
  await wait(GAP);
  const r = await get(`/categories/${c.key}/rankings?language=ko&limit=100`);
  if (!r) { console.log('한도에 닿아 여기까지만 쓴다'); break; }
  week = r.week_start || week;
  const hint = new Set(c.name_ko.split(/[\s·,/()]+/).filter(w => w.length > 1)); for (const [re, w] of MORE) if (re.test(c.key)) w.split(' ').forEach(x => hint.add(x));
  cats.push({ id: c.key, name: c.name_ko, hint: [...hint] });
  for (const e of r.rankings) if (/[가-힣a-zA-Z]/.test(e.name) && !seen.has(e.id)) seen.set(e.id, { name: e.name.replace(/\s*\([^)]*\)\s*$/, ''), cat: c.key, slug: e.slug });
}
if (seen.size < 200) throw new Error(`이름이 ${seen.size}개뿐이라 이름표를 바꾸지 않는다`);
// 순위표를 옮기는 것이 아니므로 순위와 점수는 버리고 가나다순으로 섞어 담는다
const names = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
await writeFile(OUT, JSON.stringify({ week, cats, names }));
console.log(`요청 ${calls}번, 분야 ${cats.length}개, 이름 ${seen.size}개, 측정 주 ${week}`);
