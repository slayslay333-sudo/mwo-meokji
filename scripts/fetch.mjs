// GenRank.com 자료에서 이름표를 만든다. 열쇠는 환경 변수 GENRANK_API_KEY 로만 받고 파일에 남기지 않는다.
// 부르는 길: GET /categories, GET /categories/{key}/rankings
import { writeFile, readFile } from 'node:fs/promises';
const KEY = process.env.GENRANK_API_KEY, BASE = 'https://www.genrank.com/api/v2', OUT = process.env.OUT || 'site/names.json';
const MAX = +(process.env.MAX_CALLS || 45), GAP = +(process.env.GAP_MS || 6500);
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
// 엄마가 전화로 말할 법한 분야와, 그 분야를 가리키는 흔한 말
const WANT = {
  'products-health-otc': '약 소화제 진통제 파스 감기약 연고 두통약 물약',
  'products-health-vitamins': '영양제 비타민 홍삼 유산균 건강식품 오메가 루테인',
  'products-home-cookware': '냄비 프라이팬 후라이팬 압력솥 솥 팬',
  'products-home-appliances-small': '밥솥 믹서기 에어프라이어 전기밥솥 토스터',
  'products-home-appliances-major': '냉장고 세탁기 건조기 김치냉장고',
  'products-home-vacuums': '청소기 로봇청소기',
  'products-home-air': '공기청정기 에어컨 제습기 가습기 선풍기',
  'products-home-water-purifiers': '정수기',
  'products-home-bidets': '비데',
  'products-home-coffee-machines': '커피머신 커피기계',
  'products-home-mattresses': '침대 매트리스',
  'products-home-tableware': '그릇 접시 컵 텀블러',
  'products-health-massage': '안마의자 안마기 마사지기',
  'products-health-monitors': '혈압계 혈당계 체온계',
  'products-health-hearing': '보청기',
  'products-beauty-skincare': '화장품 에센스',
  'products-beauty-moisturizer': '크림 로션',
  'products-beauty-masks': '마스크팩 팩',
  'products-beauty-haircare': '샴푸 염색약 린스',
  'products-beauty-oral': '치약 칫솔',
  'products-food-snacks': '과자',
  'products-food-instant': '라면',
  'products-food-kimchi': '김치',
  'products-food-coffee': '커피',
  'products-food-dairy': '우유 요구르트 두유',
  'products-food-softdrinks': '음료수 주스',
  'products-food-condiments': '간장 고추장 된장 참기름',
  'products-home-cleaning': '세제 락스',
  'products-fashion-shoes': '신발 운동화 구두',
  'products-fashion-outerwear': '옷 잠바 패딩 등산복',
  'products-fashion-bags': '가방 핸드백',
  'products-electronics-tvs': '티비 텔레비전 테레비',
  'products-electronics-phones': '핸드폰 휴대폰 전화기',
  'products-vehicles-cars': '차 자동차 승용차',
  'products-vehicles-suvs': '차 자동차',
  'services-restaurant-brands': '치킨 피자 햄버거 식당',
  'places-cafes': '카페 커피숍 빵집 빵',
  'software-ecommerce-shopping': '앱 어플 쇼핑 홈쇼핑',
  'software-entertainment-videostreaming': '앱 어플 영화',
  'services-rental': '렌탈',
  'content-tv-kdramas': '드라마 연속극',
  'content-music-trot': '가수 노래 트로트',
  'people-entertainment': '배우 연예인 탤런트',
};
const all = await get('/categories?language=ko&limit=1000');
if (!all) throw new Error('분야 목록을 받지 못했다');
const byKey = new Map(all.categories.map(c => [c.key, c]));
const pick = Object.keys(WANT).map(k => byKey.get(k)).filter(Boolean).slice(0, MAX - 1);
if (process.env.LIST) { console.log(all.categories.map(c => `${c.key}|${c.name_ko}|${c.brands}`).join('\n')); process.exit(0); }
const cats = [], seen = new Map(); let week = '';
for (const c of pick) {
  await wait(GAP);
  const r = await get(`/categories/${c.key}/rankings?language=ko&limit=100`);
  if (!r) { console.log('한도에 닿아 여기까지만 쓴다'); break; }
  week = r.week_start || week;
  const hint = new Set([...c.name_ko.split(/[\s·,/()]+/).filter(w => w.length > 1 && w !== '및'), ...WANT[c.key].split(' ')]);
  cats.push({ id: c.key, name: c.name_ko, hint: [...hint] });
  for (const e of r.rankings) {
    if (!/[가-힣a-zA-Z]/.test(e.name)) continue;
    const had = seen.get(e.id);
    if (had) (had.more ??= []).push(c.key);
    else seen.set(e.id, { name: e.name.replace(/\s*\([^)]*\)\s*$/, ''), cat: c.key, slug: e.slug });
  }
}
if (seen.size < 200) throw new Error(`이름이 ${seen.size}개뿐이라 이름표를 바꾸지 않는다`);
// 순위표를 옮기는 것이 아니므로 순위와 점수는 버리고 가나다순으로 섞어 담는다
const names = [...seen.values()].sort((a, b) => a.name.localeCompare(b.name, 'ko'));
await writeFile(OUT, JSON.stringify({ week, cats, names }));
console.log(`요청 ${calls}번, 분야 ${cats.length}개, 이름 ${seen.size}개, 측정 주 ${week}`);
