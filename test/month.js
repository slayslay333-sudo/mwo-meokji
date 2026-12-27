async()=>{
 const out=[];const say=(...a)=>out.push(a.join(' '));
 const clear=()=>{log.months={};localStorage.clear();hidden.clear();bump()};
 log.db=null;setPlace('local');
 // 1. 모든 답 조합
 let combos=0,zero=0,wrong=0,few=0;const zs=[];
 for(const sc of ['meal','snack','all']){prefs.scope=sc;bump();const P=pool();const O=QUESTIONS.map(q=>q.opts.map(o=>o[0]));
  const bits=O.map((os,i)=>os.map(v=>P.map(m=>v===ANY||QUESTIONS[i].test(m,v)?1:0)));
  (function rec(i,cur,ans){if(i==5){combos++;let n=0;for(const x of cur)n+=x;if(!n)zero++;else if(n<3)few++;return}O[i].forEach((v,k)=>{const nx=new Uint8Array(P.length);let any=0;for(let j=0;j<P.length;j++){nx[j]=cur[j]&bits[i][k][j];any|=nx[j]}if(!any){let left=1;for(let z=i+1;z<5;z++)left*=O[z].length;combos+=left;zero+=left;return}rec(i+1,nx,[...ans,v])})})(0,new Uint8Array(P.length).fill(1),[]);}
 say('답 조합',combos,'후보 없음',zero,'후보 1~2개',few);
 // 2. 질문을 끝까지 눌러 가며 (화면이 고르게 하는 답만) 5000번
 let bad=0,fb=0,scopeBad=0;
 for(let t=0;t<5000;t++){prefs.scope=['meal','snack','all'][t%3];bump();restart();let g=0;while(state.step!=='result'&&g++<9){const l=liveOpts(state.step).map(o=>o[0]).concat(ANY);state.answers[state.step]=l[Math.floor(Math.random()*l.length)];advance()}
  if(state.fallback)fb++;const m=state.list[0];if(!m||(!state.fallback&&!matches(m,-1)))bad++;if(m&&!inScope(m))scopeBad++}
 say('끝까지 고르기 5000번: 조건 어긋남',bad,'가까운 것으로 대신',fb,'범위 벗어남',scopeBad);
 // 3. 뽑기 치우침, 날씨별
 prefs.scope='meal';bump();const cnt=(n,f)=>{const c={},k={};for(let i=0;i<n;i++){const L=pool();let tot=0;const w=L.map(m=>(tot+=drawWeight(m)));let r=Math.random()*tot,a=0,z=w.length-1;while(a<z){const h=(a+z)>>1;if(w[h]<r)a=h+1;else z=h}const m=L[a];c[m[1]]=(c[m[1]]||0)+1;const g=GROUP.get(m[0])||'그 외';k[g]=(k[g]||0)+1;f&&f(m)}return[c,k]};
 for(const md of ['cold','mild','hot']){wx.mode=md;refreshWx();const ex=[];let hot=0,cold=0,ev=0,t4=0;const [c,k]=cnt(20000,m=>{if(m[6]==0)ev++;if(m[6]==4)t4++;const t=WXK.get(m[0])[0];if(t=='h')hot++;if(t=='c')cold++;if(ex.length<14)ex.push(m[0])});say(md,'흔한 메뉴',(ev/200).toFixed(0)+'%','파생·브랜드',(t4/200).toFixed(0)+'%',JSON.stringify(c),'뜨거운',(hot/200).toFixed(1)+'%','시원한',(cold/200).toFixed(1)+'%');if(md=='mild')say(' 갈래',JSON.stringify(k));say(' 보기',ex.join(', '))}
 // 4. 한 달 60끼 100명
 wx.mode='mild';refreshWx();let rep=0,famrep=0,near=0,least=1e9,mm=0;const real=todayStr;const ymF=nowYm();const N=100;const samples=[];
 for(let u=0;u<N;u++){clear();prefs.scope='meal';prefs.family=true;const seen=new Set(),fs=new Set();let prev=[];const row=[];
  for(let d=0;d<60;d++){const L=pool();least=Math.min(least,L.length);const m=weightedOrder(L.length>1500?L:L)[0];const k=META.get(m[0]);if(seen.has(k[0]))rep++;if(k[1]&&fs.has(k[1]))famrep++;seen.add(k[0]);if(k[1])fs.add(k[1]);const g=GROUP.get(m[0]);if(g&&prev.includes(g))near++;prev=[g,...prev].slice(0,5);row.push(m[0]);
   const it=monthItems(ymF);it.forEach(x=>{});it.push({id:u+'-'+d,n:m[0],d:todayStr()});
   // 날짜를 흘려보낸다: 이틀 전보다 오래된 것은 쉬는 갈래에서 빠지게
   it.forEach((x,i)=>{const age=Math.floor((it.length-1-i)/2);const dt=new Date();dt.setDate(dt.getDate()-age);x.d=ymd(dt)});bump();mm++}
  if(u<2)samples.push(row.join(', '))}
 say('한 달 60끼 ×',N,'=',mm,'끼: 같은 메뉴 또 나옴',rep,'비슷한 메뉴 또 나옴',famrep,'최근 5끼와 큰 갈래 겹침',(near/mm*100).toFixed(1)+'%','가장 적게 남은 후보',least);
 samples.forEach(s=>say('한 달 보기:',s));
 clear();return out.join('\n')}
