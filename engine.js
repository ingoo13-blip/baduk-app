// 바둑 규칙과 컴퓨터 상대. 화면이 없어서 node와 Web Worker에서도 그대로 돌아갑니다.
// 색: 1 검은 돌, 2 흰 돌, 0 빈 자리, 3 판 바깥. 자리 번호 p = (줄+1)*(n+2)+(칸+1)
class Go{
 constructor(n){this.n=n;this.w=n+2;const w=this.w;this.b=new Int8Array(w*w).fill(3);this.pts=[];
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const p=this.at(r,c);this.b[p]=0;this.pts.push(p)}
  this.ko=0;this.turn=1;this.caps=[0,0,0];this.passes=0;this.last=0;this.mark=new Int32Array(w*w);this.tick=0;this.stk=new Int32Array(w*w);this.d=[1,-1,w,-w]}
 at(r,c){return(r+1)*this.w+c+1}
 rc(p){return[(p/this.w|0)-1,p%this.w-1]}
 copy(){const g=Object.create(Go.prototype);g.n=this.n;g.w=this.w;g.b=this.b.slice();g.pts=this.pts;g.ko=this.ko;g.turn=this.turn;g.caps=this.caps.slice();g.passes=this.passes;g.last=this.last;g.mark=new Int32Array(this.mark.length);g.tick=0;g.stk=new Int32Array(this.stk.length);g.d=this.d;return g}
 static from(rows,turn=1){const g=new Go(rows.length);rows.forEach((s,r)=>[...s].forEach((x,c)=>{g.b[g.at(r,c)]='XB'.includes(x)?1:'OW'.includes(x)?2:0}));g.turn=turn;return g}
 // 숨구멍을 max개까지만 셉니다
 libs(p,max=99){const{b,mark,stk,d}=this,c=b[p],t=++this.tick;let s=0,k=0,first=0;stk[s++]=p;mark[p]=t;
  while(s){const q=stk[--s];for(let i=0;i<4;i++){const x=q+d[i];if(mark[x]===t)continue;if(b[x]===0){mark[x]=t;if(!k++)first=x;if(k>=max){this.lib=first;return k}}else if(b[x]===c){mark[x]=t;stk[s++]=x}}}
  this.lib=first;return k}
 group(p){const c=this.b[p],seen=new Set([p]),L=new Set(),s=[p],st=[];while(s.length){const q=s.pop();st.push(q);for(const e of this.d){const x=q+e;if(this.b[x]===0)L.add(x);else if(this.b[x]===c&&!seen.has(x)){seen.add(x);s.push(x)}}}return{stones:st,libs:[...L]}}
 remove(p){const{b,stk,d}=this,c=b[p];let s=0,k=0;stk[s++]=p;b[p]=0;while(s){const q=stk[--s];k++;if(this.gone)this.gone.push(q);for(let i=0;i<4;i++){const x=q+d[i];if(b[x]===c){b[x]=0;stk[s++]=x}}}return k}
 // 둘 수 없는 까닭: '' | 'full' | 'ko' | 'dead'
 why(p,c=this.turn){const b=this.b;if(b[p])return'full';if(p===this.ko&&c===this.turn)return'ko';const o=3-c;
  for(const e of this.d){const x=p+e;if(b[x]===0)return'';if(b[x]===c&&this.libs(x,2)>1)return'';if(b[x]===o&&this.libs(x,2)===1)return''}return'dead'}
 // 두기. 0을 주면 쉬기. 돌려주는 값은 따낸 돌 수(-1은 둘 수 없음)
 play(p){const c=this.turn,o=3-c,b=this.b;if(!p){this.passes++;this.ko=0;this.last=0;this.turn=o;return 0}
  if(b[p]||p===this.ko)return-1;b[p]=c;let k=0,one=0;for(let i=0;i<4;i++){const x=p+this.d[i];if(b[x]===o&&!this.libs(x,1)){const m=this.remove(x);k+=m;if(m===1)one=x}}
  if(!k&&!this.libs(p,1)){b[p]=0;return-1}
  this.ko=0;if(k===1){let al=1;for(let i=0;i<4;i++)if(b[p+this.d[i]]===c)al=0;if(al&&this.libs(p,2)===1)this.ko=one}
  this.caps[c]+=k;this.passes=0;this.last=p;this.turn=o;return k}
 eye(p,c){const b=this.b,w=this.w;for(let i=0;i<4;i++){const x=b[p+this.d[i]];if(x!==c&&x!==3)return false}let bad=0,edge=0;for(const e of[w+1,w-1,-w+1,-w-1]){const x=b[p+e];if(x===3)edge=1;else if(x===3-c)bad++}return bad+edge<2}
 moves(c=this.turn){return this.pts.filter(p=>!this.why(p,c))}
 // 한 집 계산: 죽은 돌을 들어낸 뒤 한쪽 돌로만 둘러싸인 빈 자리
 score(dead=[]){const b=this.b.slice();const pr=[0,this.caps[1],this.caps[2]];for(const p of dead){pr[3-b[p]]++;b[p]=0}
  const own=new Int8Array(b.length),seen=new Uint8Array(b.length),land=[0,0,0];
  for(const p of this.pts)if(!b[p]&&!seen[p]){let s=[p],a=[],t=0;seen[p]=1;while(s.length){const q=s.pop();a.push(q);for(const e of this.d){const x=q+e;if(b[x]===0){if(!seen[x]){seen[x]=1;s.push(x)}}else if(b[x]<3)t|=b[x]}}if(t===1||t===2){land[t]+=a.length;for(const q of a)own[q]=t}}
  return{own,land,caps:pr,total:[0,land[1]+pr[1],land[2]+pr[2]]}}
}

const rnd=n=>Math.random()*n|0;
// 무작위로 끝까지 두어 보기. 바로 앞 수 둘레의 단수는 알아봅니다.
const buf=new Int32Array(441);
function near(g){const l=g.last;if(!l)return 0;const c=g.turn,b=g.b;let sv=0;
 if(b[l]&&g.libs(l,2)===1&&Math.random()<.9&&!g.why(g.lib))return g.lib;
 for(let i=0;i<4;i++){const x=l+g.d[i];if(b[x]===c&&g.libs(x,2)===1){const q=g.lib;
   for(let j=0;j<4;j++){const y=x+g.d[j];if(b[y]===3-c&&g.libs(y,2)===1&&!g.why(g.lib))return g.lib}
   if(!g.why(q)){g.b[q]=c;const k=g.libs(q,2);g.b[q]=0;if(k>1)sv=q}}}
 return sv&&Math.random()<.85?sv:0}
function step(g,trail){const c=g.turn;let q=near(g);if(q&&g.play(q)>=0){trail&&trail.push(q,c);return q}
 let k=0;for(const p of g.pts)if(!g.b[p])buf[k++]=p;let late=0;
 while(k){const i=rnd(k),p=buf[i];buf[i]=buf[--k];if(g.eye(p,c)||p===g.ko)continue;
  // 두자마자 잡히는 수는 되도록 뒤로 미룹니다
  if(!late&&k>2){g.b[p]=c;const l=g.libs(p,2);g.b[p]=0;if(l<2){let cap=0;for(let j=0;j<4;j++){const x=p+g.d[j];if(g.b[x]===3-c&&g.libs(x,2)===1)cap=1}if(!cap&&Math.random()<.8){late=p;continue}}}
  if(g.play(p)>=0){trail&&trail.push(p,c);return p}}
 if(late&&g.play(late)>=0){trail&&trail.push(late,c);return late}
 g.play(0);return 0}
function area(g){let s=0;for(const p of g.pts){const x=g.b[p];if(x)s+=x===1?1:-1;else{let t=0;for(let i=0;i<4;i++){const y=g.b[p+g.d[i]];if(y===1||y===2)t|=y}if(t===1)s++;else if(t===2)s--}}return s}
// 이긴 쪽 점수(검은 돌 기준 0~1). goal이 있으면 먼저 그만큼 따낸 쪽이 이깁니다.
function finish(g,goal,trail,komi){const lim=g.pts.length*3;
 for(let i=0;i<lim;i++){if(goal){if(g.caps[1]>=goal)return 1;if(g.caps[2]>=goal)return 0}if(g.passes>1)break;step(g,trail)}
 if(goal)return g.caps[1]>g.caps[2]?.7:g.caps[1]<g.caps[2]?.3:.5;
 const s=area(g)-komi;return(s>0?.9:s<0?0:.45)+.1/(1+Math.exp(-s/8))}
// 자리마다 끝에 누구 것이 되는지(-1 흰 ~ 1 검은). 두 쪽이 먼저 두는 경우를 따로 봅니다.
function owner(g,runs=160){if(g.n>12)runs=runs*81/g.pts.length|0;const R=[0,1].map(h=>{const a=new Float32Array(g.b.length);for(let i=0;i<runs;i++){const s=g.copy();if(h){s.turn=3-s.turn;s.ko=0;s.last=0}s.passes=0;finish(s,0,null,0);for(const p of g.pts){let x=s.b[p];if(!x){for(let j=0;j<4;j++){const y=s.b[p+s.d[j]];if(y===1||y===2){x=y;break}}}a[p]+=x===1?1:x===2?-1:0}}return a.map(v=>v/runs)});return R}
function deadStones(g){const[a,b]=owner(g,300),done=new Set(),out=[];for(const p of g.pts)if(g.b[p]&&!done.has(p)){const{stones}=g.group(p);let s=0;for(const q of stones){done.add(q);s+=(a[q]+b[q])/2}s/=stones.length;if(g.b[p]===1?s<-.45:s>.45)out.push(...stones)}return out}
// 아직 다툼이 남은 자리
function open(g){const[a,b]=owner(g,140),T=.72;return g.moves().filter(p=>!g.eye(p,g.turn)&&(Math.abs(a[p])<T||Math.abs(b[p])<T||a[p]*b[p]<0||g.d.some(e=>{const x=p+e;return(g.b[x]===1||g.b[x]===2)&&(a[x]*b[x]<0||Math.abs(a[x])<T||Math.abs(b[x])<T)})))}

// 한 수의 모습: 왜 좋은 수인지 말해 줄 때도 씁니다
function look(g,p){const c=g.turn,o=3-c;let cap=0,save=0,own=new Set();for(const e of g.d){const x=p+e;if(g.b[x]===o){if(g.libs(x,2)===1)cap+=g.group(x).stones.length}else if(g.b[x]===c){const G=g.group(x);own.add(Math.min(...G.stones));if(G.libs.length===1)save+=G.stones.length}}
 const s=g.copy();if(s.play(p)<0)return null;const left=s.libs(p);let atari=0;for(const e of g.d){const x=p+e;if(s.b[x]===o&&s.libs(x,2)===1)atari+=s.group(x).stones.length}
 return{cap,save:left>1?save:0,atari,join:own.size>1,left,danger:left<2?s.group(p).stones.length:0}}
function prior(g,p){const v=look(g,p);if(!v)return-9;const[r,c]=g.rc(p),n=g.n,e=Math.min(r,c,n-1-r,n-1-c);let s=0;s+=v.cap?3+v.cap:0;s+=v.save?2.5+v.save:0;s+=v.atari?1+.3*v.atari:0;if(v.danger&&!v.cap)s-=2+v.danger;if(v.join)s+=.5;
 if(e===0)s-=g.d.some(d=>g.b[p+d]===1||g.b[p+d]===2)?.3:2;if(e===1)s-=.4;if(e===2)s+=.4;if(n>12){if(e===2||e===3)s+=.5;if(e>5&&!v.cap&&!v.save)s-=.6}if(g.last){const[a,b]=g.rc(g.last),d=Math.abs(a-r)+Math.abs(b-c);if(d<4)s+=(4-d)*.25}return s}

function search(g,{ms=1000,iters=1e9,goal=0,only=null,komi=0}){const me=g.turn;
 const mk=(g,list)=>{const m=(list||g.moves().filter(p=>!g.eye(p,g.turn)));return{m,n:0,k:m.map(p=>{const q=Math.max(-6,Math.min(6,prior(g,p)));return{p,n:0,w:0,rn:8,rw:8*(1/(1+Math.exp(-q*.7))),kid:null}})}};
 const root=mk(g,only);if(!root.k.length)return{p:0,rate:.5,k:[]};const end=Date.now()+ms;let it=0;
 while(it<iters&&(it%16||Date.now()<end)){it++;const s=g.copy();let node=root;const path=[],trail=[];
  while(node&&node.k.length){let best=null,bv=-1;const lg=Math.sqrt(Math.log(node.n+1));for(const k of node.k){const be=Math.sqrt(300/(3*node.n+300)),q=k.n?k.w/k.n:.5,r=k.rw/k.rn,v=(k.n?(1-be)*q+be*r:r)+.25*lg/Math.sqrt(k.n+1);if(v>bv&&!k.bad){bv=v;best=k}}
   if(!best)break;const c=s.turn;if(s.play(best.p)<0){best.bad=1;continue}path.push([node,best,c]);trail.push(best.p,c);if(goal&&s.caps[c]>=goal)break;if(best.n<4){node=null;break}if(!best.kid)best.kid=mk(s);node=best.kid}
  const v=finish(s,goal,trail,komi);
  for(let i=0;i<path.length;i++){const[nd,k,c]=path[i],x=c===1?v:1-v;nd.n++;k.n++;k.w+=x;const seen=new Set();for(let t=i*2;t<trail.length;t+=2)if(trail[t+1]===c)seen.add(trail[t]);for(const a of nd.k)if(seen.has(a.p)){a.rn++;a.rw+=x}}}
 root.k.sort((a,b)=>b.n-a.n);const t=root.k[0];return{p:t.p,rate:t.n?t.w/t.n:.5,k:root.k,it}}

// 넓은 판의 첫머리: 빈 귀를 먼저 차지하고, 그다음은 넓은 변으로 갑니다
function opening(g){const n=g.n;if(n<13||g.pts.filter(p=>g.b[p]).length>n)return 0;const st=g.pts.filter(p=>g.b[p]).map(p=>g.rc(p)),far=(r,c)=>Math.min(99,...st.map(([a,b])=>Math.max(Math.abs(a-r),Math.abs(b-c)))),z=n-4,m=n>>1;
 if(g.last&&(g.libs(g.last,3)<3||g.d.some(e=>g.b[g.last+e]===g.turn)))return 0;
 const C=[[3,3],[3,z],[z,3],[z,z]].filter(([r,c])=>far(r,c)>3);if(C.length){const[r,c]=C[rnd(C.length)];return g.at(r,c)}
 const S=[[3,m],[m,3],[m,z],[z,m]].filter(([r,c])=>far(r,c)>3);if(S.length){const[r,c]=S[rnd(S.length)];return g.at(r,c)}return 0}
const best=(g,list,k)=>list.length<=k?list:list.map(p=>[prior(g,p),p]).sort((a,b)=>b[0]-a[0]).slice(0,k).map(x=>x[1]);
// level 1 병아리, 2 루루, 3 호랑이
function think(g,{level=2,goal=0,komi=0,ms,iters}={}){
 if(!goal){const p=opening(g);if(p)return{p,rate:.5}}
 let list;if(goal)list=g.moves().filter(p=>!g.eye(p,g.turn));else{const few=g.pts.filter(p=>g.b[p]).length<g.pts.length*.25;list=few?g.moves().filter(p=>!g.eye(p,g.turn)):open(g);if(!list.length)return{p:0,rate:.5}}
 if(!list.length)return{p:0,rate:.5};
 if(level===1){let best=0,bv=-99;for(const p of list){let v=look(g,p),s=prior(g,p);if(v&&v.cap&&Math.random()<.45)s-=3+v.cap;if(v&&v.save&&Math.random()<.6)s-=2.5+v.save;s+=Math.random()*3.2;if(s>bv){bv=s;best=p}}return{p:best,rate:.5}}
 if(g.n>12)list=best(g,list,level===2?40:60);
 if(level===2)return search(g,{ms:ms||900,iters:iters||(goal?70:110),goal,komi,only:list});
 return search(g,{ms:ms||(g.n>12?2600:1800),goal,komi,only:list})}
function hint(g,o){return say1(g,think(g,{...o,level:3,ms:1000}).p)}
function say1(g,p){if(!p)return{p:0,why:'pass'};const t={p},v=look(g,p);const[r,c]=g.rc(p),e=Math.min(r,g.n-1-r),f=Math.min(c,g.n-1-c);
 return{p:t.p,why:v.cap?'cap':v.save?'save':v.atari&&!v.danger?'atari':v.join?'join':g.pts.filter(p=>g.b[p]).length<g.n&&e<=g.n/3&&f<=g.n/3?'corner':'good'}}
// 한 수로 따낼 자리가 하나뿐인 연습 문제
function drill(n){for(;;){const g=new Go(n);const k=(n*n*.3|0)+rnd(n*2);for(let i=0;i<k;i++)step(g);if(g.passes||g.turn!==1)continue;const m=g.moves().filter(p=>{const v=look(g,p);return v&&v.cap});if(m.length===1){g.ko=0;g.caps=[0,0,0];g.last=0;return{g,p:m[0]}}}}

const pack=g=>({n:g.n,b:[...g.b],ko:g.ko,turn:g.turn,caps:[...g.caps],passes:g.passes,last:g.last});
const unpack=o=>{const g=new Go(o.n);g.b.set(o.b);g.ko=o.ko;g.turn=o.turn;g.caps=[...o.caps];g.passes=o.passes;g.last=o.last;return g};
const JOB={think:(g,o)=>{const t=think(g,o);return{p:t.p,rate:t.rate}},hint,dead:g=>deadStones(g)};
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){importScripts('net.js');onmessage=async e=>{const{id,job,g,o}=e.data;let r=null;try{r=await JOB[job](unpack(g),o)}catch{}postMessage({id,r})}}
if(typeof module!=='undefined')module.exports={prior,Go,search,think,hint,deadStones,drill,look,open,owner,pack,unpack};
