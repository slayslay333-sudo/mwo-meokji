// 진짜 이름에 흔한 소리 실수를 규칙대로 넣어 많이 시험한다. 실제 통화에서 모은 말은 아니다.
const fs=require('fs'),S=require(process.env.SOUND||'../site/sound.js'),d=JSON.parse(fs.readFileSync(__dirname+'/../site/names.json'));
let x=+(process.env.SEED||7);const R=()=>{x=x+0x6D2B79F5|0;let t=Math.imul(x^x>>>15,1|x);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},P=a=>a[Math.floor(R()*a.length)];
const C='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',J=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const cs={ㄱ:'ㄲㅋ',ㅋ:'ㄱㄲ',ㄲ:'ㄱㅋ',ㄷ:'ㅌㄸ',ㅌ:'ㄷㄸ',ㄸ:'ㅌㄷ',ㅂ:'ㅃㅍ',ㅍ:'ㅂㅃ',ㅃ:'ㅂㅍ',ㅅ:'ㅆ',ㅆ:'ㅅ',ㅈ:'ㅊㅉ',ㅊ:'ㅈ',ㅉ:'ㅈ',ㄹ:'ㄴ',ㄴ:'ㄹ'},vs={ㅐ:'ㅔㅏ',ㅔ:'ㅐㅣ',ㅓ:'ㅗㅏㅡ',ㅗ:'ㅓㅜ',ㅜ:'ㅡㅗ',ㅡ:'ㅜㅓ',ㅏ:'ㅓ',ㅣ:'ㅔㅟ',ㅑ:'ㅏ',ㅕ:'ㅔㅓ',ㅛ:'ㅗ',ㅠ:'ㅜ',ㅢ:'ㅣ',ㅘ:'ㅏ',ㅟ:'ㅣ',ㅞ:'ㅔ',ㅚ:'ㅔ',ㅖ:'ㅔ',ㅝ:'ㅓ'},js={'':['ㄹ','ㄴ','ㅅ','ㅇ'],ㄴ:['ㅇ','ㅁ',''],ㅇ:['ㄴ','ㅁ',''],ㅁ:['ㄴ','ㅇ'],ㄹ:['','ㄴ'],ㅅ:['','ㄱ'],ㄱ:['','ㅅ'],ㅂ:['','ㅅ']};
const cut=c=>{const n=c.charCodeAt(0)-44032;return[C[Math.floor(n/588)],V[Math.floor(n%588/28)],J[n%28]]},join=([a,b,c])=>String.fromCharCode(44032+C.indexOf(a)*588+V.indexOf(b)*28+J.indexOf(c));
function slip(w){const s=[...w],k=R();if(s.length>3&&k<.08){s.splice(1+Math.floor(R()*(s.length-1)),1);return s.join('')}if(s.length>3&&k<.12){const i=1+Math.floor(R()*(s.length-2));[s[i],s[i+1]]=[s[i+1],s[i]];return s.join('')}
  const i=Math.floor(R()*s.length),t=cut(s[i]),q=R();if(q<.35&&cs[t[0]])t[0]=P([...cs[t[0]]]);else if(q<.8&&vs[t[1]])t[1]=P([...vs[t[1]]]);else if(js[t[2]])t[2]=P(js[t[2]]);s[i]=join(t);return s.join('')}
const pool=[...new Set(d.names.map(e=>e.name))].filter(n=>/^[가-힣]{3,8}$/.test(n)),cat=new Map(d.names.map(e=>[e.name,e.cat])),N=+(process.env.N||400);
const uniq=new Set;let a=0,b=0,h=0,n=0,bad=[];for(let i=0;i<N;i++){const w=P(pool);let q=slip(w);for(let k=+(process.env.MORE||0);k--;)q=slip(q);if(R()<.3)q=slip(q);if(q==w||pool.includes(q))continue;n++;uniq.add(w);const ok=e=>e.name.replace(/\s/g,'').includes(w),r=S.find(q,d).slice(0,4);if(ok(r[0].e))a++;if(r.some(z=>ok(z.e)))b++;else bad.push(q+'>'+w+'|'+r[0].e.name);
  const c=d.cats.find(c=>c.id==cat.get(w)),r2=S.find(q+' '+c.hint[c.hint.length-1],d)[0];if(ok(r2.e))h++}
console.log(`틀린 말 ${n}개(이름 ${uniq.size}가지): 첫째 ${(a/n*100).toFixed(1)}%, 넷 안 ${(b/n*100).toFixed(1)}%, 종류를 붙이면 첫째 ${(h/n*100).toFixed(1)}%`);if(process.env.BAD)console.log(bad.slice(0,25).join('\n'));
