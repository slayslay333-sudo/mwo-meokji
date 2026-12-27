// 메뉴 6천여 개와 GenRank.com 이름을 이어 화면을 만든다
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
const MENUS = createRequire(import.meta.url)('../menu/menus.js'), food = JSON.parse(readFileSync('data/food.json')), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FR = 'services-restaurant-brands', CF = 'places-cafes', URL = process.env.SITE || 'https://slayslay333-sudo.github.io/mwo-meokji/';
// [주소, 이름, 메뉴를 알아보는 말, 가게를 알아보는 말, 볼 분야]
export const KINDS = [
  ['pizza', '피자', /피자/, /피자|도미노|파파존스/, FR],
  ['chicken', '치킨', /치킨|통닭|닭강정|bhc|BBQ|교촌|굽네|푸라닭|60계|네네|처갓집|노랑통닭|지코바|보드람|페리카나|멕시카나|자담/, /치킨|통닭|bhc|BBQ|푸라닭|페리카나/, FR],
  ['tteokbokki', '떡볶이', /떡볶이/, /떡볶이|떡참|두끼|배떡|청년다방|오떡|분식/, FR],
  ['jokbal', '족발·보쌈', /족발|보쌈/, /족발|보쌈|구구족/, FR],
  ['mala', '마라', /마라/, /마라|쿵푸/, FR],
  ['burger', '햄버거', /버거|와퍼|맥도날드|맘스터치|롯데리아|빅맥/, /버거|맥도날드|롯데리아|맘스터치|셰이크쉑|웬디스|파이브가이즈|In-N-Out/, FR],
  ['salad', '샐러드·포케', /샐러드|포케/, /샐러|포케|프레퍼스|칙피스|슬로우캘리|프로티너/, FR],
  ['sandwich', '샌드위치·토스트', /샌드위치|토스트|써브웨이/, /써브웨이|서브웨이|이삭토스트/, FR],
  ['rice', '도시락·죽', /도시락|죽$|죽 /, /본죽|한솥|덮덮밥|싸움의고수/, FR],
  ['noodle', '국수·우동', /국수|우동|칼국수/, /국수|우동/, FR],
  ['ramen', '라면', /라면/, /라면|열라면|불닭|너구리|짜파게티|진짬뽕|누들|비빔면/, 'products-food-instant'],
  ['cafe', '커피·디저트', m => m[1] == 'D' && /[cbk]/.test(m[3]), /./, CF],
  ['ice', '아이스크림·빙수', m => m[1] == 'D' && /i/.test(m[3]), /./, 'products-food-frozen'],
  ['snack', '과자', m => m[1] == 'D' && /g/.test(m[3]), /./, 'products-food-snacks'],
  ['korean', '한식', m => m[1] == 'K', /./, 'places-dining-korean'],
  ['chinese', '중식', m => m[1] == 'C', /./, 'places-dining-chinese'],
  ['japanese', '일식', m => m[1] == 'J', /./, 'places-dining-japanese'],
  ['western', '양식', m => m[1] == 'W', /./, 'places-dining-western'],
];
const hit = (k, m) => (k[0] != 'chicken' || m[1] == 'F' && !/버거|피자|랩|샐러드|샌드/.test(m[0]) || /[^ ]치킨$|통닭$/.test(m[0])) && (typeof k[2] == 'function' ? k[2](m) : m[1] != 'D' && k[2].test(m[0].replace(/\(.*?\)/g, '')));
const kinds = KINDS.map(k => ({ id: k[0], name: k[1], cat: k[4], shops: food.names.filter(n => n.cats.includes(k[4]) && k[3].test(n.name)).filter((n, i, a) => a.findIndex(x => x.name.replace(/\s/g, '').toLowerCase() == n.name.replace(/\s/g, '').toLowerCase()) == i).map(n => [n.name, n.slug]), k }));
const kindOf = m => kinds.findIndex(k => k.shops.length && hit(k.k, m));
const map = MENUS.map(kindOf), known = map.filter(x => x >= 0).length;
const GR = { week: food.week, kinds: kinds.map(k => ({ id: k.id, name: k.name, cat: k.cat, shops: k.shops })), map };
const menus = readFileSync('menu/menus.js', 'utf8').replace(/\nif \(typeof module[\s\S]*$/, '');
rmSync('site', { recursive: true, force: true }); mkdirSync('site/k', { recursive: true });
writeFileSync('site/menus.js', menus.replace('const MENUS', 'var MENUS') + '\nvar GR = ' + JSON.stringify(GR) + ';\n');
const live = kinds.filter(k => k.shops.length);
let page = readFileSync('menu/page.html', 'utf8').replace('<script>\n/*여기에 메뉴*/', '<script src="menus.js"></script>\n<script>').replace('/*여기에 메뉴*/', '')
  .replace('<!--분야-->', live.map(k => `<a href="k/${k.id}.html">${esc(k.name)}</a>`).join(' ')).replaceAll('%개수%', MENUS.length.toLocaleString()).replaceAll('%주%', food.week).replaceAll('%주소%', URL);
writeFileSync('site/index.html', page);
const css = page.match(/<style>[\s\S]*?<\/style>/)[0], fonts = page.match(/<link rel="stylesheet"[^>]+>/g).join('');
for (const k of live) {
  const ms = MENUS.filter((m, i) => kinds[map[i]] === k), top = ms.slice().sort((a, b) => a[6] - b[6]).slice(0, 60), G = 'https://www.genrank.com/ko-kr/';
  writeFileSync(`site/k/${k.id}.html`, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(k.name)} 뭐 먹지: 메뉴 ${ms.length}개와 AI가 말한 이름 ${k.shops.length}곳</title><meta name="description" content="오늘 ${esc(k.name)} 먹고 싶은데 못 고르겠을 때. 메뉴 ${ms.length}개 가운데 하나를 뽑고, AI 서비스가 답에서 이름을 댄 곳을 봅니다."><meta property="og:title" content="${esc(k.name)} 뭐 먹지"><meta property="og:image" content="${URL}og.png"><link rel="canonical" href="${URL}k/${k.id}.html">${fonts}${css}</head><body><main><h1>${esc(k.name)} 뭐 먹지</h1><p class="lead">메뉴 ${ms.length}개가 있어요. 못 고르겠으면 하나 뽑아 드릴게요.</p><a class="opt solid" href="../?k=${k.id}">${esc(k.name)}에서 하나 뽑기</a><section class="paper"><h2 class="sub">AI가 답에서 이름을 댄 곳</h2><p class="note">가나다순이에요. 맛이나 판매 순위가 아니에요.</p><ul class="shops">${k.shops.map(s => `<li><a href="${G}e/${encodeURIComponent(s[1])}">${esc(s[0])}</a></li>`).join('')}</ul><p class="note">출처: <a href="${G}c/${k.cat}">GenRank.com ${esc(food.cats[k.cat] || k.name)}</a>, ${food.week} 측정 주</p></section><section class="paper"><h2 class="sub">${esc(k.name)} 메뉴</h2><p class="names">${top.map(m => esc(m[0])).join(', ')}</p></section></main></body></html>`);
}
writeFileSync('site/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...live.map(k => `k/${k.id}.html`)].map(p => `<url><loc>${URL}${p}</loc></url>`).join('')}</urlset>`);
try { writeFileSync('site/og.png', readFileSync('menu/og.png')); } catch {}
console.log(`메뉴 ${MENUS.length}개, 가게를 이은 메뉴 ${known}개, 갈래 ${live.map(k => k.name + k.shops.length).join(' ')}`);
