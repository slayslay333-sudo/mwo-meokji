// 식탁에서 오가는 말을 듣고 메뉴를 지운다. 말에서 음식(무엇)과 마음(싫다, 먹었다, 당긴다)을 찾아 잇는다.
function makeTalker(MENUS, GROUPS, groupOf, tempOf) {
  const name = (re) => (m) => re.test(m[0]);
  // [찾을 말, 이름, 묶음, 맞는 메뉴]. 묶음이 같으면 '또는', 다르면 '그리고'
  const TOPICS = [
    [/안 ?매운|안 ?맵|맵지 ?않|순한/, "안 매운 메뉴", "맵기", (m) => m[4] === 0],
    [/매운|매콤|매워|맵|얼큰|칼칼/, "매운 메뉴", "맵기", (m) => m[4] === 1],
    [/국물/, "국물 있는 메뉴", "모양", (m) => m[3].includes("s")],
    [/(?:^|\s)면(?=\s|이|은|도|류)|면 ?종류|면 ?요리|국수/, "면", "모양", (m) => m[3].includes("n")],
    [/(?:^|\s)밥(?=은|이 | ?말고| ?종류| ?싫| ?땡| ?당)|쌀밥/, "밥", "모양", (m) => m[3].includes("r")],
    [/(?:^|\s)고기/, "고기", "모양", (m) => m[3].includes("m")],
    [/밀가루/, "밀가루 음식", "모양", (m) => m[3].includes("n") || /빵|피자|버거|샌드위치|토스트|만두|전$|파스타|떡볶이|부리또|타코/.test(m[0])],
    [/한식/, "한식", "나라", (m) => m[1] === "K"], [/중식|중국 ?음식|중국집/, "중식", "나라", (m) => m[1] === "C"],
    [/일식|일본 ?음식/, "일식", "나라", (m) => m[1] === "J"], [/양식/, "양식", "나라", (m) => m[1] === "W"],
    [/분식/, "분식", "나라", (m) => m[1] === "B"], [/동남아|아시안/, "아시안", "나라", (m) => m[1] === "A"],
    [/느끼|기름/, "느끼한 메뉴", "맛", name(/튀김|치킨|피자|크림|치즈|버거|돈까스|돈가스|돈카츠|삼겹|까르보|알프레도|곱창|대창|탕수육|커틀릿|로제/)],
    [/뜨거운|뜨끈|따뜻|따듯/, "뜨거운 메뉴", "온도", (m) => tempOf(m) === "h"], [/시원한|차가운|찬 ?거/, "시원한 메뉴", "온도", (m) => tempOf(m) === "c"],
    [/해산물|생선|비린/, "해산물", "재료", name(/해물|해산물|생선|회$|회덮|초밥|스시|사시미|오징어|낙지|주꾸미|쭈꾸미|문어|새우|게장|꽃게|대게|킹크랩|굴|조개|전복|홍합|바지락|고등어|갈치|삼치|연어|참치|장어|동태|명태|황태|코다리|대구|아귀|가자미|조기|멍게|해삼|꼬막|봉골레|알탕|매운탕|멸치|랍스터/)],
    [/돼지(?: ?고기)?/, "돼지고기", "재료", name(/돼지|삼겹|목살|족발|보쌈|제육|돈까스|돈가스|돈카츠|돈코츠|순대|수육|탕수육|차슈|베이컨|햄|항정|갈매기|두루치기/)],
    [/소고기|쇠고기/, "소고기", "재료", name(/소고기|쇠고기|한우|불고기|갈비탕|설렁탕|곰탕|육회|스테이크|차돌|규동|규카츠|우육|육개장|샤브|스키야키|LA갈비|소갈비/)],
    [/닭(?:고기)?/, "닭", "재료", (m) => /닭|치킨|삼계|백숙|통닭|윙|유린기|깐풍기|오야코|야키토리|가라아게/.test(m[0])],
    [/치즈/, "치즈", "재료", name(/치즈|피자|모짜|모차|라자냐|그라탕|퐁듀/)],
    [/배달|시켜/, "배달되는 메뉴", "어디서", (m) => m[2].includes("d")], [/나가(?=서|기|자|고|는)/, "나가서 먹는 메뉴", "어디서", (m) => m[2].includes("o") && !m[2].includes("h") && !m[2].includes("d")]
  ];
  const ALIAS = { "버거": /햄버거|버거/, "치킨": /치킨|통닭/, "파스타": /파스타|스파게티/, "초밥": /초밥|스시/, "빵": /빵|샌드위치|토스트/, "구이고기": /삼겹살|고깃집/, "족발보쌈": /족발|보쌈/, "중식면": /짜장|짬뽕/, "국수": /우동|소바/, "라면": /라면/ };
  const SKIP = { "국수": 0, "빵": 0 };
  GROUPS.forEach((g) => { if (!(g[0] in SKIP) && g[0] !== "그 외" && g[0] !== "중식면") TOPICS.push([ALIAS[g[0]] || new RegExp(g[0]), g[0] === "구이고기" ? "고기구이" : g[0] === "족발보쌈" ? "족발·보쌈" : g[0], "음식", (m) => groupOf(m[0]) === g[0]]); });
  TOPICS.push([/빵|샌드위치|토스트/, "빵", "음식", (m) => groupOf(m[0]) === "빵" || /빵/.test(m[0])]);
  const flat = (s) => s.replace(/\s*\(.*?\)/g, "").replace(/\s+/g, "");
  const FOODS = Array.from(new Set(MENUS.filter((m) => m[6] === 0 || m[6] === 1).map((m) => flat(m[0])))).filter((n) => n.length > 1 && !/^(소고기|돼지고기|닭고기|국수)$/.test(n)).sort((a, b) => b.length - a.length);
  // 음식 없이 그것만으로 뜻이 되는 말
  const ALONE = [
    [/배 ?(?:가 )?안 ?고프|배 ?안 ?고파|배불|배 ?불러|가볍게|가벼운|다이어트|조금만/, "가벼운 메뉴", "양", (m) => m[5] === "l"],
    [/배 ?(?:가 |너무 |진짜 )?고파|배고프|든든|배 ?터지게/, "든든한 메뉴", "양", (m) => m[5] === "h"],
    [/추워|춥다|춥네|추운데/, "뜨거운 메뉴", "온도", (m) => tempOf(m) === "h"], [/더워|덥다|덥네|더운데/, "시원한 메뉴", "온도", (m) => tempOf(m) === "c"],
    [/나가기 ?(?:도 )?(?:싫|귀찮)/, "집이나 배달 메뉴", "어디서", (m) => m[2].includes("h") || m[2].includes("d")],
    [/해장|숙취/, "해장하기 좋은 메뉴", "음식", name(/해장국|국밥|짬뽕|콩나물국|북엇국|황태|라면|쌀국수|순두부찌개|김치찌개|복국|복지리|냉면|물회/)]
  ];
  const MOOD = [
    [/안 ?먹었|못 ?먹었|먹은 ?지 ?오래|안 ?먹은 ?지/, ""], [/(?:안|못) ?싫/, ""],
    [/싫|말고|빼고|빼자|빼줘|빼 ?(?=$|\s)|안 ?먹|못 ?먹|별로|질렸|질려|질린|물렸|물려|지겨|안 ?땡|안 ?당|안 ?좋|부담|알레르기|알러지|귀찮|노노|그만/, "no"],
    [/먹었|먹음|먹어서|먹은|먹고 ?왔|먹었어/, "ate"],
    [/먹고 ?싶|땡|당긴|당겨|당기|먹자|먹을래|먹을까|좋아|좋지|좋겠|좋다|좋은|하자|가자|시키자|어떨까|콜|생각나/, "want"],
    [/어때|어떄|는\?|은\?/, "ask"]
  ];
  const DECIDE = /아무 ?거나|암거나|아무 ?꺼나|아무거|알아서 ?(?:해|골라|정해)|(?:니|네|너)가 ?(?:골라|정해)|다 ?좋아|다 ?괜찮아|상관 ?없어/;
  const AGAIN = /다른 ?거|딴 ?거|다시 ?(?:뽑|골라|정해|해)|한 ?번 ?더/;
  const all = (re, t) => { const o = [], g = new RegExp(re.source, "g"); let x; while ((x = g.exec(t))) { if (!x[0]) { g.lastIndex++; continue; } o.push([x.index, x.index + x[0].length]); } return o; };
  let last = [];   // 바로 앞에 나온 음식. "치킨 어때?" 다음의 "싫어"를 잇는다

  function parse(text) {
    let t = " " + String(text || "").replace(/[.,!~…]/g, " ").replace(/\s+/g, " ").trim() + " ";
    const out = [], hits = [];
    ALONE.forEach((a) => all(a[0], t).forEach((s) => { out.push({ key: a[1], label: a[1], dim: a[2], test: a[3], kind: "only", said: "want" }); t = t.slice(0, s[0]) + " ".repeat(s[1] - s[0]) + t.slice(s[1]); }));
    // 음식 이름은 띄어쓰기를 무시하고 긴 것부터
    const pos = [], sq = []; for (let i = 0; i < t.length; i++) if (t[i] !== " ") { pos.push(i); sq.push(t[i]); }
    const s = sq.join(""), used = [];
    FOODS.forEach((f) => { let i = s.indexOf(f); while (i !== -1) { const a = pos[i], b = pos[i + f.length - 1] + 1; if (!used.some((u) => a < u[1] && b > u[0])) { used.push([a, b]); const g = TOPICS.find((x) => x[2] === "음식" && x[0].source.split("|").includes(f)); hits.push([a, b, g ? { key: g[1], label: g[1], dim: g[2], test: g[3] } : { key: f, label: f, dim: "음식", test: (m) => flat(m[0]).includes(f) }]); } i = s.indexOf(f, i + 1); } });
    TOPICS.forEach((x) => all(x[0], t).forEach((p) => { if (!used.some((u) => p[0] < u[1] && p[1] > u[0])) { used.push(p); hits.push([p[0], p[1], { key: x[1], label: x[1], dim: x[2], test: x[3] }]); } }));
    hits.sort((a, b) => a[0] - b[0]);
    const moods = [], mu = [];
    MOOD.forEach((x) => all(x[0], t).forEach((p) => { if (!mu.some((u) => p[0] < u[1] && p[1] > u[0])) { mu.push(p); moods.push([p[0], p[1], x[1]]); } }));
    moods.sort((a, b) => a[0] - b[0]);
    const put = (topic, mood) => { if (mood === "no" || mood === "ate") out.push(Object.assign({ kind: "no", said: mood }, topic)); else if (mood === "want") out.push(Object.assign({ kind: "only", said: mood }, topic)); };
    hits.forEach((h) => {
      const m = moods.find((x) => x[0] >= h[1] - 1);
      if (m) { put(h[2], m[2]); return; }
      const p = moods.filter((x) => x[1] <= h[0] + 1).pop();        // "치킨 말고 피자"의 피자
      if (p && p[2] === "no" && /말고|빼고/.test(t.slice(p[0], p[1]))) put(h[2], "want");
    });
    if (!hits.length && moods.length && last.length) { const m = moods[0]; if (m[2] === "no" || m[2] === "ate" || (m[2] === "want" && /좋|콜|하자|먹자|가자/.test(t))) last.forEach((x) => put(x, m[2])); }
    if (hits.length) last = hits.map((h) => h[2]);
    const d = t.match(DECIDE), decide = !!d && !/^ ?(말고|싫|는 싫|는 안)/.test(t.slice(d.index + d[0].length));
    return { rules: out, decide: decide, again: !decide && AGAIN.test(t), heard: hits.map((h) => h[2].label) };
  }

  const rules = [];
  function pass(m) {
    const dims = {};
    for (let i = 0; i < rules.length; i++) {
      const r = rules[i], ok = r.test(m);
      if (r.kind === "no") { if (ok) return false; } else dims[r.dim] = dims[r.dim] || ok;
    }
    for (const k in dims) if (!dims[k]) return false;
    return true;
  }
  // 새 말이 들어왔을 때. alive는 지금 남은 메뉴. 하나도 안 남게 되는 말은 받지 않는다
  function add(r, alive) {
    if (rules.some((x) => x.key === r.key && x.kind === r.kind)) return null;
    const keep = rules.slice(), before = alive().length;
    for (let i = rules.length - 1; i >= 0; i--) if (rules[i].key === r.key) rules.splice(i, 1);
    rules.push(r);
    const after = alive().length;
    if (!after) { rules.length = 0; keep.forEach((x) => rules.push(x)); return { rule: r, refused: true }; }
    r.cut = Math.max(0, before - after);
    return { rule: r, refused: false };
  }
  return { parse: parse, pass: pass, add: add, rules: rules, clear: () => { rules.length = 0; last = []; }, drop: (r) => { const i = rules.indexOf(r); if (i !== -1) rules.splice(i, 1); } };
}
if (typeof module !== "undefined") module.exports = makeTalker;
