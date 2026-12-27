// 메뉴 6천여 개와 GenRank.com 이름을 이어 화면을 만든다
import { same } from './same.mjs';
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { createRequire } from 'node:module';
const MENUS = createRequire(import.meta.url)('../menu/menus.js'), food = JSON.parse(readFileSync('data/food.json')), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FR = 'services-restaurant-brands', CF = 'places-cafes', KR = 'places-dining-korean', CN = 'places-dining-chinese', JP = 'places-dining-japanese', WS = 'places-dining-western', URL = process.env.SITE || 'https://slayslay333-sudo.github.io/mwo-meokji/';
// [주소, 이름, 메뉴를 알아보는 말, 가게를 알아보는 말, 볼 분야]
export const KINDS = [
  ['pizza', '피자', /피자/, /피자|도미노|파파존스/, FR],
  ['chicken', '치킨', /치킨|통닭|닭강정|파닭|bhc|BBQ|교촌|굽네|푸라닭|60계|네네|처갓집|노랑통닭|지코바|보드람|페리카나|멕시카나|자담/, /치킨|통닭|bhc|BBQ|푸라닭|페리카나/, FR],
  ['tteokbokki', '떡볶이', /떡볶이|라볶이|쫄볶이|^쫄면|^순대$|튀김세트|분식 튀김/, /떡볶이|떡참|두끼|배떡|청년다방|오떡|분식/, FR],
  ['jokbal', '족발·보쌈', /족발|보쌈/, /족발|보쌈|구구족/, FR],
  ['mala', '마라', /마라/, /마라|쿵푸/, FR],
  ['burger', '햄버거', /버거|와퍼|맥도날드|맘스터치|롯데리아|빅맥/, /버거|맥도날드|롯데리아|맘스터치|셰이크쉑|웬디스|파이브가이즈|In-N-Out/, FR],
  ['salad', '샐러드·포케', /샐러드|포케/, /샐러|포케|프레퍼스|칙피스|슬로우캘리|프로티너/, FR],
  ['sandwich', '샌드위치·토스트', /샌드위치|토스트|써브웨이/, /써브웨이|서브웨이|이삭토스트/, FR],
  ['rice', '도시락·죽', /도시락|죽$|죽 /, /본죽|한솥|덮덮밥|싸움의고수/, FR],
  ['noodle', '국수·우동', m => /[KB]/.test(m[1]) && /국수|우동/.test(m[0]), /국수|우동/, FR],
  ['ramen', '라면', m => m[1] == 'B' && /라면|비빔면|볶음면$/.test(m[0]) && !/사리/.test(m[0]), /라면|열라면|불닭|너구리|짜파게티|진짬뽕|누들|비빔면/, 'products-food-instant'],
  ['cafe', '커피·디저트', m => m[1] == 'D' && /[cbk]/.test(m[3]), /./, CF],
  ['ice', '아이스크림·빙수', m => m[1] == 'D' && /i/.test(m[3]), /./, 'products-food-frozen'],
  ['snack', '과자', m => m[1] == 'D' && /g/.test(m[3]), /./, 'products-food-snacks'],
  // 식당 분야. 메뉴와 가게를 더 잘게 맞춘다
  ['gukbap', '국밥·탕', m => m[1] == 'K' && /국밥|해장국|곰탕|설렁탕|순대국|육개장|도가니탕|우거지탕/.test(m[0]), /국밥|해장국|설렁탕|순대|옥동식|육수당|보승회관|현대옥|육개장|청진옥|애성회관|더진국/, KR],
  ['samgye', '삼계탕', m => m[1] == 'K' && /삼계탕/.test(m[0]), /삼계탕/, KR],
  ['kalguksu', '칼국수', m => m[1] == 'K' && /칼국수|콩국수/.test(m[0]), /명동 ?교자/, KR],
  ['sundubu', '순두부', m => m[1] == 'K' && /순두부/.test(m[0]), /순두부/, KR],
  ['naengmyeon', '냉면·막국수', m => m[1] == 'K' && /냉면|막국수/.test(m[0]), /서령|면서울/, KR],
  ['kimchi', '김치찌개', m => m[1] == 'K' && /김치찌개/.test(m[0]), /백채/, KR],
  ['jjimdak', '찜닭', m => m[1] == 'K' && /찜닭/.test(m[0]), /찜닭|두찜/, KR],
  ['agu', '아귀찜', m => m[1] == 'K' && /아귀찜|해물찜/.test(m[0]), /아구찜/, KR],
  ['shabu', '샤브샤브', m => /[KJ]/.test(m[1]) && /샤브|밀푀유/.test(m[0]), /샤브/, KR],
  ['bbq', '고기구이', m => m[1] == 'K' && /m/.test(m[3]) && /삼겹|목살|항정|갈매기살|돼지갈비|소갈비|LA갈비|갈비살|구이/.test(m[0]) && !/닭|오리|찜|탕|덮밥|볶음밥|찌개|양갈비|정식|염소|꿩|멧돼지|메추리/.test(m[0]), /고반식당|금돼지|남영돈|맛찬들|목구멍|몽탄|숙성도|하남돼지|따띠삼겹|계근상|명륜진사갈비|경복궁/, KR],
  ['hansik', '한정식·백반', m => m[1] == 'K' && /정식|백반|쌈밥|비빔밥/.test(m[0]), /명동채움|한국의집|품서울|두레유|꽃밥에피다|정갈한상|석파랑|해남천일관|숭례도담|조양관|담솥/, KR],
  ['dimsum', '딤섬·만두', m => m[1] == 'C' && /딤섬|만두|소룡포|샤오롱|하가우|쇼마이|완탕|바오|창펀/.test(m[0]), /딤섬|딘타이펑|팀호완|딩딤|점도덕|호우섬|쮸즈|티엔미미|삼창교자/, CN],
  ['chinese', '중국집', m => m[1] == 'C' && !/\(|양꼬치|양고기|우육면|훠궈|미센/.test(m[0]), /반점|공화춘|대관원|동해루|동흥관|만다복|맛이차이나|무탄|신성각|안래홍|영화루|영화장|오형제 짜장|금문도|송죽장|용문각|중화요리|지린성|짬뽕관|천안문|홍명|크리스탈 제이드/, CN],
  ['ramen_jp', '라멘', m => m[1] == 'J' && /라멘|마제소바|마제멘|츠케멘|아부라소바|탄탄멘|차슈멘/.test(m[0]), /라멘|멘야준|멘츠루|멘텐|토다제면소|담택|사루카메|잇텐고|라무라|멘야산다이메/, JP],
  ['sushi', '초밥·회', m => m[1] == 'J' && /초밥|스시|사시미|회$|롤$|카이센|마키$|사케동|연어덮밥/.test(m[0]), /스시|회전초밥|쿠우쿠우/, JP],
  ['katsu', '돈카츠', m => /[JW]/.test(m[1]) && /돈카츠|카츠|가츠동|돈가스/.test(m[0]) && !/김밥/.test(m[0]), /카츠|가츠|오제제|정돈|돈까스|톤쇼우|키무칸/, JP],
  ['pasta', '파스타', m => m[1] == 'W' && /파스타|리조또|뇨끼|라자냐|스파게티|까르보나라|알리오 올리오|뽀모도로|봉골레/.test(m[0]), /파스타|오스테리아|이태리재|매드포갈릭|라그릴리아|볼피노|태리식당|리알토|에그앤플라워|도우룸|뽐모도로|세디치|쌤쌤쌤|파르코/, WS],
  ['steak', '스테이크', m => m[1] == 'W' && /스테이크|폭립|바비큐|립$|등심|안심/.test(m[0]) && !/샌드|샐러드|피자|파스타/.test(m[0]), /스테이크|아웃백|빕스|텍사스로드|부처스컷|붓처스컷|서가앤쿡|애슐리/, WS],
];
// 나라 밖 지점과 가게가 아닌 이름은 뺀다
const NOT = /아키하바라|히가시긴자|미나미아오야마|정대광장|하세가와|아오키|마루시치|하지메|타로|나기카츠|야바톤|바이린|스시노미도리|쵸시마루|하마스시|쿠라스시|갓파스시|아후리|분지로|갤러거스|갈비탕집|칙 스테이크|이리에|후타가와|시미즈|신겐|코킨타|히이라기/;
const base = n => n.replace(/\(.*?\)/g, '').replace(/\s+(본점|\S+점|성수|스테이크하우스|민락본점)$/, '').replace(/백채김치찌개/, '백채').replace(/\s/g, '').toLowerCase();
const hit = (k, m) => (k[0] != 'chicken' || m[1] == 'F' && !/버거|피자|랩|샐러드|샌드/.test(m[0]) || /[^ ]치킨$|통닭$/.test(m[0])) && (typeof k[2] == 'function' ? k[2](m) : m[1] != 'D' && k[2].test(m[0].replace(/\(.*?\)/g, '')));
const kinds = KINDS.map(k => ({ id: k[0], name: k[1], cat: k[4], shops: food.names.filter(n => n.cats.includes(k[4]) && k[3].test(n.name) && !NOT.test(n.name) && (!/^places-dining/.test(k[4]) || /[가-힣]/.test(n.name))).filter((n, i, a) => a.findIndex(x => base(x.name) == base(n.name)) == i).map(n => [n.name, n.slug]), k }));
const FIRST = new Set(['gukbap', 'samgye', 'kalguksu', 'sundubu', 'kimchi', 'jjimdak', 'agu', 'shabu', 'dimsum', 'ramen_jp', 'katsu', 'pasta', 'steak']);
const find = (m, f) => kinds.findIndex(k => f(k) && k.shops.length && hit(k.k, m));
const kindOf = m => { const a = find(m, k => FIRST.has(k.id)); return a >= 0 && !/^(본죽|한솥|신전|엽기|도미노|버거킹|파파존스|피자)/.test(m[0]) ? a : find(m, () => true); };
const map = MENUS.map(kindOf), known = map.filter(x => x >= 0).length;
const GR = { week: food.week, kinds: kinds.map(k => ({ id: k.id, name: k.name, cat: k.cat, catName: food.cats[k.cat] || k.name, shops: k.shops })), map, wide: { K: [KR, '한식당'], C: [CN, '중식당'], J: [JP, '일식당'], W: [WS, '양식당'], B: [FR, '외식 프랜차이즈'], F: [FR, '외식 프랜차이즈'], D: [CF, '카페 및 베이커리'], A: [FR, '외식 프랜차이즈'] } };
const GEN = 'https://www.genrank.com/ko-kr/', shop = s => `<a href="${GEN}e/${encodeURIComponent(s[1])}">${esc(s[0])}</a>`;
const EG = ['순대국밥', '짜장면', '삼겹살', '초밥', '돈카츠', '양념치킨', '마라탕', '떡볶이'].map(n => { const i = MENUS.findIndex(m => m[0] == n), k = kinds[map[i]]; return k ? `<li><b><a href="m/${encodeURIComponent(n)}.html">${esc(n)}</a></b> ${k.shops.slice(0, 40).filter((_, j, a) => j % Math.ceil(a.length / 3) == 0).slice(0, 3).map(shop).join(', ')}</li>` : ''; }).join('');
const menus = readFileSync('menu/menus.js', 'utf8').replace(/\nif \(typeof module[\s\S]*$/, '');
rmSync('site', { recursive: true, force: true }); mkdirSync('site/k', { recursive: true });
// AI 답에 메뉴 이름이 나온 편수. 질문을 20개 넘게 받은 주에만 싣는다
const SD = JSON.parse(readFileSync('data/said.json')), nk = same;
if (SD.answers) { const by = new Map(Object.entries(SD.said).map(([n, v]) => [nk(n), v])); const LO = new Set((SD.loose || []).map(nk)); GR.said = { lo: MENUS.filter(m => m[6] <= 1 && !by.get(nk(m[0])) && LO.has(nk(m[0]))).map(m => m[0]), week: SD.week, answers: SD.answers, q: SD.questions.map(x => x.slice(0, 2)), m: Object.fromEntries(MENUS.map(m => [m[0], by.get(nk(m[0]))]).filter(x => x[1]).map(([n, v]) => [n, [v.n, v.q.slice(0, 3)]])) }; }
writeFileSync('site/menus.js', menus.replace('const MENUS', 'var MENUS') + '\nvar GR = ' + JSON.stringify(GR) + ';\n');
const live = kinds.filter(k => k.shops.length);
// 자료 상태: 받은 것과 못 받은 것을 화면에 적는다
const ST = food.status || { at: food.week, missed: {} }, MISS = Object.entries(ST.missed), NM = { 'products-food-frozen': '아이스크림 및 빙과', ...food.cats };
const state = `<li><b>가게 이름</b> ${Object.keys(food.cats).length}개 분야에서 ${food.names.length.toLocaleString()}개를 받았어요. ${food.week} 측정 주, ${ST.at} 확인</li>` + MISS.map(([c, w]) => `<li class="bad"><b>${esc(NM[c] || c)}</b> ${esc(w)}. ${food.cats[c] ? '지난번에 받은 자료로 보여 드려요.' : '이 분야 가게는 아직 비어 있어요.'}</li>`).join('') + (SD.answers ? `<li><b>AI 답</b> ${SD.answers.toLocaleString()}편을 살폈어요. ${SD.week} 측정 주</li>` : '<li class="bad"><b>AI 답</b> 아직 받지 못해서 메뉴가 몇 편에 나왔는지는 감춰 뒀어요.</li>');
let page = readFileSync('menu/page.html', 'utf8').replace('<script>\n', '<script>var slowMenu = setTimeout(function () { var w = document.getElementById("warn"); w.textContent = "메뉴를 받는 중인데 응답이 느려요. 잠깐만 기다려 주세요."; w.hidden = false; }, 2000);</script>\n<script src="menus.js"></script>\n<script>\nclearTimeout(slowMenu); document.getElementById("warn").hidden = true;\n').replace('/*여기에 메뉴*/', '').replace('/*여기에 듣기*/', () => readFileSync('menu/talk.js', 'utf8').replace(/\nif \(typeof module[\s\S]*$/, ''))
  .replace('<!--분야-->', live.map(k => `<a href="k/${k.id}.html">${esc(k.name)}</a>`).join(' ')).replace('<!--보기-->', EG).replace('<!--상태-->', state).replace('<!--출처-->', Object.entries(food.cats).map(([c, n]) => `<a href="${GEN}c/${c}">GenRank.com ${esc(n)}</a>`).join(', ')).replace('%첫메뉴%', '순대국밥').replaceAll('%개수%', MENUS.length.toLocaleString()).replaceAll('%주%', food.week).replaceAll('%주소%', URL);
writeFileSync('site/index.html', page);
const css = page.match(/<style>[\s\S]*?<\/style>/)[0], fonts = page.match(/<link rel="stylesheet"[^>]+>/g).join('');
for (const k of live) {
  const ms = MENUS.filter((m, i) => kinds[map[i]] === k), top = ms.slice().sort((a, b) => a[6] - b[6]).slice(0, 60), G = 'https://www.genrank.com/ko-kr/';
  writeFileSync(`site/k/${k.id}.html`, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(k.name)} 뭐 먹지: 메뉴 ${ms.length}개와 AI가 말한 이름 ${k.shops.length}곳</title><meta name="description" content="오늘 ${esc(k.name)} 먹고 싶은데 못 고르겠을 때. 메뉴 ${ms.length}개 가운데 하나를 뽑고, AI 서비스가 답에서 이름을 댄 곳을 봅니다."><meta property="og:title" content="${esc(k.name)} 뭐 먹지"><meta property="og:description" content="메뉴 ${ms.length}개 가운데 하나를 뽑고 AI가 말한 이름 ${k.shops.length}곳을 봐요"><meta property="og:image" content="${URL}og/k-${k.id}.png"><link rel="canonical" href="${URL}k/${k.id}.html">${fonts}${css}</head><body><main><h1>${esc(k.name)} 뭐 먹지</h1><p class="lead">메뉴 ${ms.length}개가 있어요. 못 고르겠으면 하나 뽑아 드릴게요.</p><a class="opt solid" href="../?k=${k.id}">${esc(k.name)}에서 하나 뽑기</a><section class="paper"><h2 class="sub">AI가 답에서 이름을 댄 곳</h2><p class="note">가나다순이에요. 맛이나 판매 순위가 아니에요.</p><ul class="shops">${k.shops.map(s => `<li><a href="${G}e/${encodeURIComponent(s[1])}">${esc(s[0])}</a></li>`).join('')}</ul><p class="note">출처: <a href="${G}c/${k.cat}">GenRank.com ${esc(food.cats[k.cat] || k.name)}</a>, ${food.week} 측정 주</p></section><section class="paper"><h2 class="sub">${esc(k.name)} 메뉴</h2><p class="names">${top.map(m => esc(m[0])).join(', ')}</p></section></main></body></html>`);
}
mkdirSync('site/m', { recursive: true });
const every = MENUS.map((m, i) => [m, kinds[map[i]]]).filter(x => x[0][6] === 0 && x[1] && !/[()]/.test(x[0][0])), KN = { K: '한식', C: '중식', J: '일식', W: '양식', B: '분식', A: '아시안', F: '치킨·버거' };
for (const [m, k] of every) {
  const n = m[0], like = every.filter(x => x[1] == k && x[0] != m).slice(0, 8), u = encodeURIComponent(n);
  writeFileSync(`site/m/${n}.html`, `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>오늘 ${esc(n)} 먹을까: AI가 말한 ${esc(k.name)} ${k.shops.length}곳</title><meta name="description" content="${esc(n)} 먹고 싶을 때 볼 곳. AI 서비스가 답에서 이름을 댄 ${esc(k.name)} ${k.shops.length}곳과 비슷한 메뉴를 모았어요."><meta property="og:title" content="오늘 ${esc(n)} 먹을까"><meta property="og:description" content="AI가 말한 ${esc(k.name)} ${k.shops.length}곳과 비슷한 메뉴"><meta property="og:image" content="${URL}og/m-${u}.png"><link rel="canonical" href="${URL}m/${u}.html">${fonts}${css}</head><body><main><h1>${esc(n)}</h1><p class="lead">${KN[m[1]] || ''}, ${m[4] ? '매콤해요' : '안 매워요'}, ${m[5] == 'h' ? '든든해요' : '가벼워요'}.</p><a class="opt solid" href="../?m=${u}">오늘은 이걸로 정하기</a><section class="paper"><h2 class="sub">AI가 답에서 이름을 댄 ${esc(k.name)}</h2><p class="note">가나다순이에요. 맛이나 판매 순위가 아니고, 이 메뉴가 있는지는 가게에 확인하세요.</p><ul class="shops">${k.shops.map(x => `<li>${shop(x)}</li>`).join('')}</ul><p class="note">출처: <a href="${GEN}c/${k.cat}">GenRank.com ${esc(food.cats[k.cat] || k.name)}</a> ${food.week} 측정 주</p></section>${like.length ? `<section class="paper"><h2 class="sub">비슷한 메뉴</h2><p class="names">${like.map(x => `<a href="${encodeURIComponent(x[0][0])}.html">${esc(x[0][0])}</a>`).join(', ')}</p></section>` : ''}</main></body></html>`);
}
// AI 답에서 찾은 것: 묻지 않았는데 AI가 먼저 꺼낸 음식, 한 번도 안 나온 음식. 숫자마다 GenRank.com의 그 질문으로 이어진다
let found = '';
if (SD.words) {
  const Q = SD.questions, ask = (w, i) => nk(Q[i][1]).includes(nk(w)), ql = i => `<a href="${GEN}q/${encodeURIComponent(Q[i][0])}">${esc(Q[i][1])}</a>`;
  const W = Object.entries(SD.words).map(([w, v]) => { const own = v.q.filter(q => !ask(w, q[0])).sort((a, b) => b[1] - a[1]); return { w, all: v.n, own: own.reduce((a, q) => a + q[1], 0), q: own }; });
  const at = w => W.find(x => x.w == w), zero = W.filter(x => !x.all).map(x => x.w), rank = W.filter(x => x.own).sort((a, b) => b.own - a.own || b.all - a.all);
  const mlink = w => { const m = every.find(x => x[0][0] == w); return m ? `<a href="m/${encodeURIComponent(w)}.html">${esc(w)}</a>` : esc(w); };
  const row = x => `<li><b>${esc(x.w)}</b> 먼저 꺼낸 답 ${x.own}편${x.all > x.own ? `, 물어서 나온 답까지 ${x.all}편` : ''}<br><span class="note">${x.q.slice(0, 3).map(q => `${ql(q[0])} ${q[1]}편`).join(', ')}</span></li>`;
  const a = at('파스타'), z = at('냉면'), noodle = ['잔치국수', '비빔국수', '콩국수', '수제비'].filter(w => zero.includes(w)), head = `AI는 묻지 않아도 파스타를 ${a.own}편에서 꺼냈고, 냉면은 ${z.own}편에서 꺼냈어요`;
  const AI = Object.values(SD.ai || {}).map(v => [v.name, v.m / v.n]).sort((p, q) => q[1] - p[1]);
  const desc = `먹는 것을 물은 질문 ${Q.length}개, AI 답 ${SD.answers}편을 음식 말 ${W.length}가지로 세어 봤어요.${noodle.length ? ` ${noodle.join(', ')}는 한 번도 안 나왔어요.` : ''}`;
  writeFileSync('site/ai.html', `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AI가 먼저 꺼낸 음식, 한 번도 말하지 않은 음식</title><meta name="description" content="${esc(desc)}"><meta property="og:title" content="${esc(head)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${URL}og.png"><link rel="canonical" href="${URL}ai.html">${fonts}${css}</head><body><main><h1>AI가 말 안 하는 음식</h1><p class="lead">${esc(head)}. ${esc(desc)}</p><a class="opt solid" href="./?unsaid=1">AI가 말하지 않은 메뉴로 정하기</a>
<section class="paper"><h2 class="sub">한 번도 안 나온 음식</h2><p class="names">${zero.map(mlink).join(', ')}</p><p class="note">질문에 그 음식이 없어서 안 나왔을 수도 있어요. 맛이 없다는 뜻이 아니에요. 살펴본 질문은 맨 아래에 전부 적었어요.</p></section>
<section class="paper"><h2 class="sub">묻지 않았는데 먼저 꺼낸 음식</h2><p class="note">질문에 그 음식 이름이 있으면 뺐어요. “파스타 맛집 추천해 줘”에 나온 파스타는 세지 않아요. 질문을 누르면 AI 답 원문을 볼 수 있어요.</p><ul class="shops eg">${rank.slice(0, 12).map(row).join('')}</ul><details class="hiddenbox"><summary>나머지 ${rank.length - 12}가지 보기</summary><ul class="shops eg">${rank.slice(12).map(row).join('')}</ul></details></section>
<section class="paper"><h2 class="sub">답 한 편에 나온 메뉴 수</h2><ul class="bill-list">${AI.map(([n, v]) => `<li>${esc(n)}<span>${v.toFixed(1)}가지</span></li>`).join('')}</ul><p class="note">많이 말한 AI가 더 좋다는 뜻은 아니에요. 답이 길면 메뉴도 많이 나와요.</p></section>
<section class="paper"><h2 class="sub">어떻게 셌나요</h2><p class="note">${SD.week} 측정 주에 GenRank.com이 모은 한국어 답을 받아, 답마다 그 음식 말이 있으면 한 편으로 셌어요. 순댓국과 순대국처럼 다르게 적은 말은 하나로 맞추고, “이런 곳이라면”의 라면은 뺐어요. “후라이드”처럼 줄여 부른 말은 놓쳤을 수 있어요.</p><details class="hiddenbox"><summary>살펴본 질문 ${Q.length}개</summary><ul class="shops eg">${Q.map((_, i) => `<li>${ql(i)}</li>`).join('')}</ul></details><p class="note">출처: <a href="https://www.genrank.com/ko-kr">GenRank.com</a> ${SD.week} 측정 주</p></section></main></body></html>`);
  found = `<p>${esc(head)}. <a href="ai.html">AI가 말 안 하는 음식 보기</a></p>`;
}
writeFileSync('site/index.html', page.replace('<!--찾은것-->', found));
writeFileSync('site/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...(SD.words ? ['ai.html'] : []), ...live.map(k => `k/${k.id}.html`), ...every.map(x => `m/${encodeURIComponent(x[0][0])}.html`)].map(p => `<url><loc>${URL}${p}</loc></url>`).join('')}</urlset>`);
cpSync('menu/og', 'site/og', { recursive: true });
writeFileSync('site/404.html', `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>없는 메뉴예요</title><meta name="robots" content="noindex">${fonts}${css}</head><body><main><h1>없는 메뉴예요</h1><p class="lead">주소가 바뀌었거나 아직 없는 메뉴예요. 첫 화면에서 다시 뽑아 보세요.</p><a class="opt solid" href="${URL}">오늘 뭐 먹지로 가기</a></main></body></html>`);
try { writeFileSync('site/og.png', readFileSync('menu/og.png')); } catch {}
console.log(`메뉴 ${MENUS.length}개, 가게를 이은 메뉴 ${known}개, 갈래 ${live.map(k => k.name + k.shops.length).join(' ')}`);
