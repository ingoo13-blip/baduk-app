// 급수 상대의 두뇌: KataGo의 작은 신경망 g170-b6c96 (David J Wu, https://github.com/lightvector/KataGo, 허용 조건은 NET-LICENSE.txt)
// 판을 보고 자리마다 둘 확률, 끝에 누구 땅이 될지, 몇 집 차이인지 한 번에 어림합니다. engine.js 뒤에 불러옵니다.
class Net{
 constructor(buf){const h=new Uint16Array(buf),f=this.f=new Float32Array(h.length);for(let i=0;i<h.length;i++){const v=h[i],s=v>>15?-1:1,e=v>>10&31,m=v&1023;f[i]=e?s*2**(e-15)*(1+m/1024):s*2**-14*(m/1024)}
  let o=0;const t=n=>f.subarray(o,o+=n),C=96;this.c1=t(5*5*22*C);this.g=t(19*C);this.bl=[0,0,1,0,1,0].map(k=>k?{k,n1:[t(C),t(C)],a:t(9*C*64),b:t(9*C*32),nb:[t(32),t(32)],m:t(96*64),n2:[t(64),t(64)],w2:t(9*64*C)}:{k,n1:[t(C),t(C)],a:t(9*C*C),n2:[t(C),t(C)],w2:t(9*C*C)});
  this.tn=[t(C),t(C)];this.p={p1:t(C*32),g1:t(C*32),gn:[t(32),t(32)],m:t(96*32),n:[t(32),t(32)],p2:t(32),ps:t(96)};
  this.v={v1:t(C*32),n:[t(32),t(32)],m2:t(96*64),b2:t(64),m3:t(64*3),b3:t(3),ms:t(64*4),bs:t(4),ow:t(32)};this.left=f.length-o}
 // in: 자리×채널
 conv(x,A,B,w,k,n){const out=new Float32Array(n*n*B),h=k>>1;for(let r=0;r<n;r++)for(let c=0;c<n;c++){const o=(r*n+c)*B,y=out.subarray(o,o+B);for(let i=0;i<k;i++){const R=r+i-h;if(R<0||R>=n)continue;for(let j=0;j<k;j++){const S=c+j-h;if(S<0||S>=n)continue;const q=(R*n+S)*A;let z=(i*k+j)*A*B;for(let a=0;a<A;a++,z+=B){const v=x[q+a];if(v===0)continue;for(let b=0;b<B;b+=4){y[b]+=v*w[z+b];y[b+1]+=v*w[z+b+1];y[b+2]+=v*w[z+b+2];y[b+3]+=v*w[z+b+3]}}}}}return out}
 one(x,A,w,n){const o=new Float32Array(n*n);for(let i=0;i<n*n;i++){let s=0;for(let a=0;a<A;a++)s+=x[i*A+a]*w[a];o[i]=s}return o}
 norm(x,[s,b],C){const o=new Float32Array(x.length);for(let i=0;i<x.length;i+=C)for(let c=0;c<C;c++){const v=x[i+c]*s[c]+b[c];o[i+c]=v>0?v:0}return o}
 mul(x,w,B){const o=new Float32Array(B);for(let a=0;a<x.length;a++)for(let b=0;b<B;b++)o[b]+=x[a]*w[a*B+b];return o}
 add(x,b){for(let i=0;i<x.length;i+=b.length)for(let c=0;c<b.length;c++)x[i+c]+=b[c]}
 pool(x,C,val,n){const o=new Float32Array(C*3),d=n-14;for(let c=0;c<C;c++){let s=0,m=-1;for(let i=c;i<x.length;i+=C){s+=x[i];if(x[i]>m)m=x[i]}s/=n*n;o[c]=s;o[C+c]=s*d*.1;o[2*C+c]=val?s*(d*d*.01-.1):m}return o}
 run(sp,gl,n){const C=96;let x=this.conv(sp,22,C,this.c1,5,n);this.add(x,this.mul(gl,this.g,C));
  for(const b of this.bl){const a=this.norm(x,b.n1,C);let y=this.conv(a,C,b.k?64:C,b.a,3,n);if(b.k)this.add(y,this.mul(this.pool(this.norm(this.conv(a,C,32,b.b,3,n),b.nb,32),32,0,n),b.m,64));y=this.conv(this.norm(y,b.n2,b.k?64:C),b.k?64:C,C,b.w2,3,n);for(let i=0;i<x.length;i++)x[i]+=y[i]}
  x=this.norm(x,this.tn,C);const P=this.p,V=this.v,gp=this.pool(this.norm(this.conv(x,C,32,P.g1,1,n),P.gn,32),32,0,n),p=this.conv(x,C,32,P.p1,1,n);this.add(p,this.mul(gp,P.m,32));
  const pol=this.one(this.norm(p,P.n,32),32,P.p2,n),pass=this.mul(gp,P.ps,1)[0],v=this.norm(this.conv(x,C,32,V.v1,1,n),V.n,32),v2=this.mul(this.pool(v,32,1,n),V.m2,64);for(let i=0;i<64;i++)v2[i]=Math.max(0,v2[i]+V.b2[i]);
  const w=this.mul(v2,V.m3,3).map((q,i)=>q+V.b3[i]),e=w.map(Math.exp),s=this.mul(v2,V.ms,4);
  return{pol,pass,win:e[0]/(e[0]+e[1]+e[2]),lead:(s[2]+V.bs[2])*20,own:this.one(v,32,V.ow,n).map(Math.tanh)}}
}
// 축으로 잡히는가. 원본(KataGo)과 같은 규칙: 지키는 쪽은 단수에서, 잡는 쪽은 숨구멍 둘에서 둡니다.
let budget=0;
function ladder(g,t,def,d=0){if(--budget<0||d>400)return false;const w=g.b[t],L=g.libs(t,3);if(def){if(L>1||d&&g.ko)return false;if(!d)g=Object.assign(g.copy(),{ko:0});const{stones,libs}=g.group(t),M=new Set();for(const q of stones)for(const e of g.d){const x=q+e;if(g.b[x]===3-w&&g.libs(x,2)===1)M.add(g.lib)}M.add(libs[0]);
  for(const p of M){const s=g.copy();s.turn=w;if(s.play(p)<0)continue;if(!ladder(s,t,false,d+1))return false}return true}
 if(L<2)return true;if(L>2)return false;for(const p of g.group(t).libs){const s=g.copy();s.turn=3-w;if(s.play(p)<0)continue;if(ladder(s,t,true,d+1))return true}return false}
function ladders(g){const seen=new Uint8Array(g.b.length),out=[],work=[];for(const p of g.pts)if((g.b[p]===1||g.b[p]===2)&&!seen[p]){const G=g.group(p);for(const q of G.stones)seen[q]=1;if(G.libs.length>2)continue;let ok=false;budget=1500;if(G.libs.length===1)ok=ladder(g,p,true);else for(const l of G.libs){const s=g.copy();s.turn=3-g.b[p];if(s.play(l)<0)continue;budget=1500;if(ladder(s,p,true)){ok=true;if(g.b[p]===3-g.turn)work.push(l)}}if(ok)out.push(...G.stones)}return{out,work}}
// g0 처음 판, mv 지금까지 둔 수(0은 쉬기) → 신경망이 보는 그림
function features(g0,mv){const H=[g0.copy()];H[0].last=0;for(const p of mv){const g=H[H.length-1].copy();if(g.play(p)<0)throw Error('둘 수 없는 수');H.push(g);if(H.length>3)H.shift()}
 const g=H[H.length-1],n=g.n,me=g.turn,sp=new Float32Array(n*n*22),gl=new Float32Array(19),at=p=>{const[r,c]=g.rc(p);return(r*n+c)*22};
 for(const p of g.pts){const i=at(p);sp[i]=1;if(g.b[p]){sp[i+(g.b[p]===me?1:2)]=1;const l=g.libs(p,4);if(l<4)sp[i+2+l]=1}}
 if(g.ko)sp[at(g.ko)+6]=1;for(let k=0;k<5&&k<mv.length;k++){const p=mv[mv.length-1-k];if(p)sp[at(p)+9+k]=1;else gl[k]=1}
 const h=H.length;[g,H[Math.max(0,h-2)],H[Math.max(0,h-3)]].forEach((b,k)=>{const L=ladders(b);for(const p of L.out)sp[at(p)+14+k]=1;if(!k)for(const p of L.work)sp[at(p)+17]=1});
 let bo=0;for(const p of g0.pts)bo+=g0.b[p]===1?1:g0.b[p]===2?-1:0;for(let i=0,c=g0.turn;i<mv.length;i++,c=3-c)if(mv[i])bo+=c===1?1:-1;gl[5]=(me===2?bo:-bo)/20;gl[9]=gl[10]=1;gl[14]=mv.length&&!mv[mv.length-1]?1:0;return{g,sp,gl}} // 한국식(집) 규칙, 덤 없음
function evaluate(net,g0,mv){const{g,sp,gl}=features(g0,mv),r=net.run(sp,gl,g.n);let mx=r.pass;const ok=g.pts.map((p,i)=>!g.why(p));r.pol.forEach((v,i)=>{if(ok[i]&&v>mx)mx=v});let s=Math.exp(r.pass-mx);const pr=[...r.pol].map((v,i)=>{const q=ok[i]?Math.exp(v-mx):0;s+=q;return q});return{g,me:g.turn,pr:pr.map(v=>v/s),pass:Math.exp(r.pass-mx)/s,win:r.win,lead:r.lead,own:r.own}}
// 한 수 고르기. top: 좋은 수 몇 개를 한 수 더 내다봄, t: 고르게 흩뿌리는 정도, slip: 눈에 보이는 대로만 두는(처음 배운 사람 같은) 수의 비율
let seenKey='',SEEN=new Map(); // 앞 수에서 계산해 둔 판을 다음 수에 다시 씁니다
function peek(net,g0,m){const k0=[...g0.b].join('')+g0.turn+(net.big?'b':'s');if(k0!==seenKey||SEEN.size>1500){seenKey=k0;SEEN=new Map()}const k=m.join();let e=SEEN.get(k);if(!e)SEEN.set(k,e=evaluate(net,g0,m));return e}
function choose(net,g0,mv,{top=0,t=0,slip=0}){const e=evaluate(net,g0,mv),g=e.g,mx=Math.max(...e.pr);
 // 상대가 너무 일찍 쉬었으면 따라 쉬지 않습니다
 const early=mv.length&&!mv[mv.length-1]&&e.own.filter(v=>Math.abs(v)<.5).length>g.n*g.n*.1;if(!mx||e.pass>mx&&!early)return 0;
 const L=g.pts.map((p,i)=>[p,e.pr[i]]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
 if(slip&&Math.random()<slip){const C=g.moves().filter(p=>!g.eye(p,g.turn)&&Math.abs(e.own[g.pts.indexOf(p)])<.93);if(C.length)return C.map(p=>[prior(g,p)+Math.random()*3.5,p]).sort((a,b)=>b[0]-a[0])[0][1]}
 if(top>1){ // 몇 수 앞까지 내다보기(PUCT). top은 살펴보는 판의 수
  const val=e=>e.win+.35*Math.tanh(e.lead/20)/2,node=e=>({n:0,v:val(e),k:e.g.pts.map((p,i)=>({p,q:e.pr[i],n:0,w:0,c:null})).filter(x=>x.q>.002).concat(e.pass>.002?[{p:0,q:e.pass,n:0,w:0,c:null}]:[]).sort((a,b)=>b.q-a.q).slice(0,24)});
  const root=node(e);root.k=root.k.filter(k=>k.p);const T=Date.now()+8000;for(let i=0;i<top&&(i<6||Date.now()<T);i++){const m=[...mv],path=[];let nd=root,u=null;for(;;){let b=null,bv=-9;const sq=Math.sqrt(nd.n+1),av=(nd.v+nd.k.reduce((s,k)=>s+k.w,0))/(nd.n+1)-.2*Math.sqrt(nd.k.reduce((s,k)=>s+(k.n?k.q:0),0));for(const k of nd.k){const v=(k.n?k.w/k.n:av)+1.1*k.q*sq/(1+k.n);if(v>bv){bv=v;b=k}}
    if(!b){u=.5;break}m.push(b.p);path.push([nd,b]);if(!b.c){const x=peek(net,g0,m);u=1-val(x);b.c=m.length>1&&!b.p&&!m[m.length-2]?{n:0,k:[]}:node(x);break}nd=b.c}
   for(let j=path.length-1;j>=0;j--){const[a,k]=path[j];a.n++;k.n++;k.w+=u;u=1-u}}
  root.k.sort((a,b)=>b.n-a.n||b.q-a.q);
  if(mv.length<10&&top>7){const K=root.k.filter(k=>k.n>root.k[0].n*.6);return K[Math.random()*K.length|0].p} // 처음 몇 수는 비슷하게 좋은 수를 섞어서 판마다 다르게
  return root.k[0].p}
 if(!t)return L[0][0];const w=L.map(([p,q])=>q<mx*.004?0:q**(1/t));let x=Math.random()*w.reduce((a,b)=>a+b);for(let i=0;i<w.length;i++)if((x-=w[i])<=0)return L[i][0];return L[0][0]}
// 급수 → 두는 버릇. tools/arena.js로 서로, 그리고 GNU Go와 두게 해 맞춘 어림값입니다.
const RANK={30:{t:1.3,slip:1},25:{t:1.2,slip:.72},20:{t:1.1,slip:.48},18:{t:1,slip:.32},15:{t:1,slip:.18},12:{t:1,slip:.07},10:{t:1},7:{t:.7},5:{t:.4},3:{},1:{top:10},
 // 단(음수). big: 더 큰 신경망(net-big.js), top: 살펴보는 판의 수
 '-1':{big:1},'-2':{big:1,top:8},'-3':{big:1,top:14},'-4':{big:1,top:22},'-5':{big:1,top:34},'-6':{big:1,top:52},'-7':{big:1,top:80},'-8':{big:1,top:115},'-9':{big:1,top:170}};
const RANKS=Object.keys(RANK).map(Number).sort((a,b)=>b-a);
const load=f=>new Promise((ok,no)=>{if(typeof importScripts==='function'){importScripts(f);ok()}else{const x=document.createElement('script');x.src=f;x.onload=ok;x.onerror=no;document.head.append(x)}}),bytes=s=>{s=atob(s);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b.buffer};
let NET=null,BIG=null;const theNet=()=>NET??=load('net-data.js').then(()=>{const n=new Net(bytes(NETB64));NETB64='';return n}).catch(e=>{NET=null;throw e});
const theBig=()=>BIG??=load('net-big.js').then(()=>load('net-big-data.js')).then(()=>Big.make(bytes(BIGB64))).then(n=>{BIGB64='';return n}).catch(e=>{BIG=null;throw e});
// 큰 신경망이 안 되는 기기에서는 작은 신경망으로 둡니다
const brain=rank=>rank<0?theBig().catch(()=>theNet()):theNet();
// 신경망을 못 받으면 null이 되고, 화면 쪽에서 예전 두뇌로 대신 둡니다
if(typeof JOB!=='undefined')Object.assign(JOB,{warm:async(g,{rank}={})=>{await brain(rank);return 1},
 rank:async(g0,{mv,rank})=>({p:choose(await brain(rank),g0,mv,RANK[rank]||{})}),
 tip:async(g0,{mv})=>{const p=choose(await theNet(),g0,mv,{top:4}),g=g0.copy();mv.forEach(q=>g.play(q));return say1(g,p)},
 alive:async(g0,{mv})=>{mv=mv.slice();while(mv.length&&!mv[mv.length-1])mv.pop();const e=evaluate(await theNet(),g0,mv),g=e.g,seen=new Set(),out=[];g.pts.forEach(p=>{if(!g.b[p]||seen.has(p))return;const S=g.group(p).stones;let s=0;for(const q of S){seen.add(q);const[r,c]=g.rc(q);s+=e.own[r*g.n+c]}s/=S.length;if((g.b[p]===e.me?s:-s)<-.35)out.push(...S)});return out}});
if(typeof module!=='undefined')module.exports={RANK,RANKS,Net,choose,features,evaluate,ladders};
