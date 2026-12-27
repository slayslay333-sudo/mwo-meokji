/* 엄마가 말한 이름을 소리로 견주는 계산. 브라우저와 노드에서 같이 쓴다. */
(function(root){
const I=[...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'],V=[...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],C=['',...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const END={'ㄲ':'ㄱ','ㄳ':'ㄱ','ㅋ':'ㄱ','ㄺ':'ㄱ','ㄵ':'ㄴ','ㄶ':'ㄴ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅎ':'','ㄼ':'ㄹ','ㄽ':'ㄹ','ㄾ':'ㄹ','ㅀ':'ㄹ','ㄻ':'ㅁ','ㅍ':'ㅂ','ㅄ':'ㅂ','ㄿ':'ㅂ'};
const ABC={a:'에이',b:'비',c:'씨',d:'디',e:'이',f:'에프',g:'지',h:'에이치',i:'아이',j:'제이',k:'케이',l:'엘',m:'엠',n:'엔',o:'오',p:'피',q:'큐',r:'알',s:'에스',t:'티',u:'유',v:'브이',w:'더블유',x:'엑스',y:'와이',z:'제트'},NUM='영일이삼사오육칠팔구';
/* 글자를 한글 소리로. 영어 약자와 숫자도 읽는 대로 바꾼다 */
const say=s=>s.toLowerCase().replace(/[a-z]/g,c=>ABC[c]).replace(/[0-9]/g,c=>NUM[c]).replace(/[^가-힣]/g,'');
const cut=ch=>{const n=ch.charCodeAt(0)-0xac00;return[I[n/588|0],V[(n%588)/28|0],C[n%28]]};
const syl=s=>[...say(s)].map(ch=>{const[i,v,c]=cut(ch);return{ch,i,v,c:END[c]??c,raw:c}});
const table=l=>{const m={};for(const[w,g]of l){const a=g.split(' ');for(const k of a){const[x,y]=k;(m[x]??={})[y]=(m[y]??={})[x]=w}}return m};
const TI=table([[.12,'ㅅㅆ'],[.22,'ㄱㄲ ㄱㅋ ㄲㅋ ㄷㄸ ㄷㅌ ㄸㅌ ㅂㅃ ㅂㅍ ㅃㅍ ㅈㅉ ㅈㅊ ㅉㅊ'],[.28,'ㅍㅎ ㅎㅇ'],[.4,'ㅅㅈ ㅅㅊ ㅆㅈ ㅆㅉ ㄴㄹ ㅂㅁ'],[.5,'ㄷㄹ ㄴㅁ ㅌㅊ ㄷㅈ ㄴㄷ ㅂㅎ ㅅㅎ ㅋㅎ ㄹㅇ ㄱㅎ ㅋㅌ ㅋㅍ ㅌㅍ ㅂㅇ']]);
const TV=table([[.03,'ㅐㅔ ㅒㅖ ㅙㅚ ㅙㅞ ㅚㅞ'],[.18,'ㅢㅣ ㅢㅡ ㅖㅔ ㅖㅐ ㅟㅣ ㅚㅔ ㅙㅐ ㅞㅔ ㅚㅐ'],[.28,'ㅏㅑ ㅓㅕ ㅗㅛ ㅜㅠ ㅘㅏ ㅝㅓ ㅝㅜ ㅡㅜ ㅓㅗ ㅘㅗ ㅟㅜ'],[.42,'ㅡㅓ ㅏㅓ ㅗㅜ ㅔㅣ ㅐㅣ ㅐㅏ ㅣㅡ ㅔㅓ ㅕㅔ ㅕㅣ ㅝㅗ ㅑㅐ ㅠㅣ']]);
const TC=table([[.3,'ㄴㅇ ㄴㅁ ㅁㅇ ㄱㄷ ㄷㅂ ㄱㅂ'],[.55,'ㄴㄹ ㄹㅇ ㄹㄷ']]);
const g=(T,a,b)=>a==b?0:T[a]?.[b]??1,near=(a,b)=>.42*g(TI,a.i,b.i)+.38*g(TV,a.v,b.v)+.24*(a.c==b.c?0:!a.c||!b.c?.55:g(TC,a.c,b.c));
/* 글자마다 짝을 지으며 가장 덜 고치는 길을 찾는다. 빼먹은 글자, 더한 글자, 앞뒤 바뀐 글자까지 본다 */
function match(q,n){const a=typeof q=='string'?syl(q):q,b=typeof n=='string'?syl(n):n,A=a.length,B=b.length;if(!A||!B)return null;const D=Array.from({length:A+1},()=>new Array(B+1).fill(1e9)),P=Array.from({length:A+1},()=>new Array(B+1));D[0][0]=0;
  const miss=j=>j>=2&&j>=B-(B-A)?.5:.72;
  for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const put=(c,k)=>{if(c<D[i][j]-1e-9){D[i][j]=c;P[i][j]=k}};if(i&&j)put(D[i-1][j-1]+near(a[i-1],b[j-1])*1.05,'m');if(j)put(D[i][j-1]+miss(j-1),'d');if(i)put(D[i-1][j]+(a[i-1].v=='ㅡ'||a[i-1].v=='ㅣ'?.5:.68),'i');if(i>1&&j>1)put(D[i-2][j-2]+.5+near(a[i-1],b[j-2])+near(a[i-2],b[j-1]),'s')}
  const L=[];let i=A,j=B;while(i||j){const k=P[i][j];if(k=='m'){L.unshift([a[--i],b[--j]])}else if(k=='d')L.unshift([null,b[--j]]);else if(k=='i')L.unshift([a[--i],null]);else{L.unshift([a[i-2],b[j-1],1],[a[i-1],b[j-2],1]);i-=2;j-=2}}
  return{cost:D[A][B],rate:Math.max(0,1-D[A][B]/(.35+.62*Math.max(A,B)*.9)),pairs:L}}
/* 무엇이 바뀌었는지 사람 말로 */
const has=ch=>{const c=cut(ch)[2];return c&&c!='ㄹ'},EUL=w=>w+(cut(w[w.length-1])[2]?'을':'를'),RO=w=>w+(has(w[w.length-1])?'으로':'로');
function why(m){const o=[];let sw=[];for(const[a,b,s]of m.pairs){if(s){sw.push(b.ch);if(sw.length==2){o.push(`‘${sw[1]+sw[0]}’의 앞뒤가 바뀌었어요`);sw=[]}continue}if(!a){o.push(`‘${b.ch}’를 빼고 말하셨어요`.replace(/‘(.)’를/,(x,c)=>`‘${c}’${cut(c)[2]?'을':'를'}`));continue}if(!b){o.push(`‘${a.ch}’${cut(a.ch)[2]?'이':'가'} 더 들어갔어요`);continue}if(near(a,b)<.02)continue;const only=a.i==b.i&&a.v==b.v;o.push(only&&!a.c?`‘${b.ch}’의 받침이 빠졌어요`:only&&!b.c?`‘${b.ch}’에 없는 받침이 붙었어요`:`‘${b.ch}’${cut(b.ch)[2]?'을':'를'} ‘${a.ch}’${has(a.ch)?'으로':'로'} 말하셨어요`)}return o}
const FILL=/^(그|저|이|그거|저거|이거|뭐|뭐냐|뭐지|뭐더라|거시기|있잖아|있지|그런|무슨|하는|라는|이라는|인가|뭔가|라고|이라고|하던데|좀|사와|사다줘|사줘|어디|요새|요즘|새로|나온)$/;
/* 말에서 군말을 덜고, ‘냄비’처럼 물건 종류를 가리키는 말은 단서로 쓴다 */
function hear(text,cats){let w=text.replace(/[?!.,~…"'“”‘’]/g,' ').split(/\s+/).filter(Boolean),hint=new Set,rest=[];for(const t of w){if(FILL.test(t))continue;const c=cats.filter(c=>[c.name,...c.hint].some(h=>t==h||t==h+'를'||t==h+'을'||t==h+'가'||t==h+'이'));if(c.length&&w.length>1){c.forEach(x=>hint.add(x.id));continue}rest.push(t.length>2?t.replace(/(이라던데|라던데|인가|이라고|라고|이래|이던가|던가)$/,''):t)}return{words:rest.length?rest:w,hint}}
// 같은 앞말로 시작하는 이름이 셋 이상이면 그 앞말(다이슨, 싼타페 같은 상표)도 이름으로 친다
function prep(data){if(data.ready)return;data.ready=1;const by=new Map,has=new Set(data.names.map(e=>e.name.replace(/\s/g,'')));for(const e of data.names){const ws=e.name.split(/\s+/);if(ws.length<2)continue;for(const w of new Set(ws.slice(0,2)))if(/^[가-힣]{2,}$/.test(w)&&!has.has(w)){const k=w+'|'+e.cat;(by.get(k)||by.set(k,[]).get(k)).push(e)}}
  const add=new Map;for(const[k,l]of by){if(l.length<2)continue;const[w,c]=k.split('|'),h=add.get(w);if(h){h.more.push(c);h.n+=l.length}else add.set(w,{name:w,cat:c,more:[],n:l.length})}for(const e of add.values())if(e.n>2)data.names.push(e)}
function find(text,data){prep(data);const h=hear(text,data.cats),tries=new Set([h.words.join('')]);for(let i=0;i<h.words.length;i++)for(let j=i+1;j<=h.words.length;j++)if(say(h.words.slice(i,j).join('')).length>1)tries.add(h.words.slice(i,j).join(''));const full=say(h.words.join('')).length||1,out=[];
  const Q=[...tries].map(t=>({t,s:syl(t)})).filter(q=>q.s.length);
  for(const e of data.names){let best=null;const own=[e.cat,...(e.more||[])],hit=own.find(c=>h.hint.has(c));for(const f of e.forms??=[...new Set([e.name,...e.name.split(/\s+/).filter(x=>e.name.includes(' ')&&say(x).length>1),...(e.also||[]),...(say(e.name).length>4?[say(e.name).slice(0,2),say(e.name).slice(0,3)]:[])])].map(t=>({t,s:syl(t)})))for(const q of Q){const m=match(q.s,f.s);if(!m)continue;const used=q.s.length/full,extra=f.t==e.name?0:Math.min(.09,(e.name.replace(/\s/g,'').length-f.t.length)*.008),part=f.t==e.name?0:extra+(e.name.replace(/\s/g,'').startsWith(f.t)&&f.t.length<4?.09:.03),score=m.rate-(1-used)*.35-part+(hit?.14:h.hint.size?-.1:0);if(!best||score>best.score)best={e,cat:hit||e.cat,score,m,q:q.t,form:f.t}}if(best)out.push(best)}
  return out.sort((x,y)=>y.score-x.score)}
root.Sound={say,syl,near,match,why,hear,find,cut};if(typeof module!='undefined')module.exports=root.Sound})(typeof window=='undefined'?globalThis:window);
