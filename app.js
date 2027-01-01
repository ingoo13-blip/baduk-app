{
const $=(s,e=document)=>e.querySelector(s),app=$('#app'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),one=a=>Array.isArray(a)?a[Math.random()*a.length|0]:a;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('baduk-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('baduk-'+k,JSON.stringify(v))}catch{}}};
// done: 배운 과, wins: 상대별 이긴 횟수. 기기 저장과 계정 저장(db) 둘 다에 둡니다.
let P=LS.get('progress',{done:{},wins:{}}),O={level:1,goal:3,n:19,me:1,h:0,b:'검은 돌',w:'흰 돌',flip:false,help:true,nums:false,auto:false,...LS.get('options',{})};
if(!O.v){O.v=2;O.n=19} // 정식 19줄 판이 기본(12-29)
if(!RANK[O.rank]){O.rank=30;O.goal=0} // 급수 상대가 생기면서 집 바둑이 기본(12-30)
let ref=null,writing=null,again=false;
const saveO=()=>LS.set('options',O);
function saveP(){LS.set('progress',P);if(!ref)return;if(writing){again=true;return}writing=ref.set({done:P.done,wins:P.wins}).catch(()=>{}).finally(()=>{writing=null;if(again){again=false;saveP()}})}
(async()=>{const c=window.claude;if(!c?.use)return;try{const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const d=db.doc('data/users/'+id+'/progress'),s=await d.get();
 if(s.exists){const x=s.data();P.done={...x.done,...P.done};for(const k in x.wins||{})P.wins[k]=Math.max(P.wins[k]||0,x.wins[k])}else if(s.metadata?.fromCache)return;
 ref=d;saveP();if(['learn','theory','home',''].includes(location.hash.slice(1)))route()}catch{}})();

/* ---------- 소리 ---------- */
// 읽어 주는 목소리는 귀 단추를 눌렀을 때만 나옵니다('저절로 읽기'를 켜면 저절로).
const player=new Audio(),packs={};let clip='',sayNo=0,unlocked=false,ac;
const voicePack=k=>packs[k]??=fetch('voice-'+k+'.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete packs[k];return null}); // {글: mp3를 base64로}. mp3를 이어 붙여 잘라 쓰면 저장할 때 붙는 정보 때문에 밀려서 쓰지 않습니다
document.addEventListener('click',()=>{if(unlocked)return;unlocked=true;if(!player.src){player.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';player.play().catch(()=>{})}},true);
function hush(){sayNo++;player.pause();window.speechSynthesis?.cancel();document.querySelectorAll('.ear.on').forEach(e=>e.classList.remove('on'))}
async function say(t,ear){hush();const no=sayNo;ear?.classList.add('on');const off=()=>{if(no===sayNo)ear?.classList.remove('on')};
 if(typeof REC!=='undefined'&&Object.hasOwn(REC,t)){const b=(await voicePack(REC[t]))?.[t];if(no!==sayNo)return;if(b){if(clip)URL.revokeObjectURL(clip);clip=URL.createObjectURL(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:'audio/mpeg'}));player.src=clip;player.onended=off;return player.play().catch(off)}}
 const s=window.speechSynthesis;if(!s)return off();const u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.95;u.onend=u.onerror=off;s.speak(u)}
function tone(f,d=.12,type='sine',v=.2,at=0){try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,t);if(type==='triangle')o.frequency.exponentialRampToValueAtTime(f*.45,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}}
const snd={put(){tone(900,.07,'triangle',.45)},cap(){[520,660,880].forEach((f,i)=>tone(f,.13,'sine',.18,.06+i*.07))},no(){tone(220,.16,'sine',.16)},ok(){[660,880].forEach((f,i)=>tone(f,.16,'sine',.18,i*.1))},win(){[523,659,784,1047].forEach((f,i)=>tone(f,.25,'sine',.18,i*.13))}};

/* ---------- 그림 ---------- */
const EAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4 4 0 0 1 0 6M18.300 6.500a8 8 0 0 1 0 11"/></svg>';
const STAR='<svg class="st" viewBox="0 0 24 24"><path d="M12 2l3 6.600 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z" fill="#ffc21f" stroke="#c98a00" stroke-width="1"/></svg>';
const eyes=(a,b,y,r=4.2)=>[a,b].map(x=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#20262b"/><circle cx="${x+1.3}" cy="${y-1.5}" r="${r*.33}" fill="#fff"/>`).join('');
const ANI={
1:`<path d="M50 14q-5-12 3-12M52 14q4-9 9-5" stroke="#e99a12" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M12 100V54a38 40 0 0 1 76 0v46z" fill="#ffd23c"/><path d="M66 20a38 40 0 0 1 22 34v46H74c6-30 6-56-8-80z" fill="#f2b51d"/>${eyes(35,65,50)}<path d="M41 57h18l-9 11z" fill="#f07f22"/><path d="M41 57h18l-9 4z" fill="#ffa24d"/><circle cx="25" cy="63" r="6" fill="#ff9d7a"/><circle cx="75" cy="63" r="6" fill="#ff9d7a"/>`,
2:`<path d="M30 42C16 10 22-6 31-5s15 20 13 42zM70 42C84 10 78-6 69-5S54 15 56 37z" fill="#a9b0b8"/><path d="M32 32c-6-16-5-27-1-27s8 12 7 26zM68 32c6-16 5-27 1-27s-8 12-7 26z" fill="#f3b9bf"/><path d="M12 100V68a38 36 0 0 1 76 0v32z" fill="#b9c0c8"/><path d="M68 37a38 36 0 0 1 20 31v32H76c5-24 4-46-8-63z" fill="#9aa2ab"/><ellipse cx="50" cy="75" rx="19" ry="14" fill="#eef1f3"/>${eyes(33,67,61)}<path d="M45 68h10l-5 6z" fill="#e5818c"/><path d="M50 74q-5 7-9 2M50 74q5 7 9 2" stroke="#59636c" stroke-width="2.200" fill="none" stroke-linecap="round"/><circle cx="23" cy="73" r="6" fill="#f3b3b6"/><circle cx="77" cy="73" r="6" fill="#f3b3b6"/>`,
3:`<circle cx="22" cy="29" r="13" fill="#ee8a22"/><circle cx="78" cy="29" r="13" fill="#d9741a"/><circle cx="22" cy="29" r="6" fill="#fbd9b0"/><circle cx="78" cy="29" r="6" fill="#fbd9b0"/><path d="M10 100V58a40 38 0 0 1 80 0v42z" fill="#f79a2e"/><path d="M69 25a40 38 0 0 1 21 33v42H78c5-26 4-54-9-75z" fill="#e27f1c"/><path d="M50 21v15M39 23l3 11M61 23l-3 11M10 60l13 3M11 72l12-1M90 60l-13 3M89 72l-12-1" stroke="#3a2a1c" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="73" rx="22" ry="16" fill="#fff3e0"/>${eyes(33,67,55)}<path d="M43 63h14l-7 8z" fill="#3a2a1c"/><path d="M50 71q-6 8-11 2M50 71q6 8 11 2" stroke="#3a2a1c" stroke-width="2.500" fill="none" stroke-linecap="round"/>`};
Object.assign(ANI,{
4:`<path d="M13 52L15 14q1-5 6-2l22 15zM87 52L85 14q-1-5-6-2L57 27z" fill="#f3a95c"/><path d="M20 38l1-17 13 9zM80 38l-1-17-13 9z" fill="#ffc9c4"/><path d="M10 100V60a40 38 0 0 1 80 0v40z" fill="#fff0d8"/><path d="M10 62A40 38 0 0 1 46 22q4 26-14 32-12 3-22 8z" fill="#f3a95c"/><path d="M69 27a40 38 0 0 1 21 33v40H78c5-26 4-54-9-73z" fill="#f0dcbb"/>${eyes(33,67,58)}<path d="M45 66h10l-5 6z" fill="#e5707a"/><path d="M50 72q-6 8-11 2M50 72q6 8 11 2" stroke="#5b4636" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M8 64l15 3M8 76l15-2M92 64l-15 3M92 76l-15-2" stroke="#b99a72" stroke-width="2.400" stroke-linecap="round"/><circle cx="25" cy="81" r="5.500" fill="#ffb6a6"/><circle cx="75" cy="81" r="5.500" fill="#ffb6a6"/>`,
5:`<path d="M10 100V58a40 38 0 0 1 80 0v42z" fill="#e9c08a"/><path d="M69 25a40 38 0 0 1 21 33v42H78c5-26 4-54-9-75z" fill="#d8a968"/><path d="M26 25C6 24-1 44 4 68c2 10 14 11 17 1 3-12 3-30 11-41zM74 25c20-1 27 19 22 43-2 10-14 11-17 1-3-12-3-30-11-41z" fill="#8a5a34"/><ellipse cx="50" cy="75" rx="21" ry="17" fill="#fff6e6"/>${eyes(35,65,54)}<ellipse cx="50" cy="66" rx="7.500" ry="5.500" fill="#33241a"/><path d="M50 71v5M50 76q-5 6-10 1M50 76q5 6 10 1" stroke="#33241a" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M45 80h10v5a5 5 0 0 1-10 0z" fill="#f08a92"/>`,
6:`<circle cx="20" cy="30" r="14" fill="#8a5b3a"/><circle cx="80" cy="30" r="14" fill="#744a2d"/><circle cx="20" cy="30" r="7" fill="#d9a577"/><circle cx="80" cy="30" r="7" fill="#d9a577"/><path d="M10 100V58a40 38 0 0 1 80 0v42z" fill="#9b6a45"/><path d="M69 25a40 38 0 0 1 21 33v42H78c5-26 4-54-9-75z" fill="#845636"/><ellipse cx="50" cy="73" rx="20" ry="16" fill="#f0d3ae"/>${eyes(33,67,55)}<ellipse cx="50" cy="66" rx="7" ry="5" fill="#2f2018"/><path d="M50 71v3M50 74q-5 7-10 2M50 74q5 7 10 2" stroke="#2f2018" stroke-width="2.400" fill="none" stroke-linecap="round"/><circle cx="23" cy="69" r="5.500" fill="#e58e6e"/><circle cx="77" cy="69" r="5.500" fill="#e58e6e"/>`,
7:`<circle cx="20" cy="29" r="14" fill="#272c31"/><circle cx="80" cy="29" r="14" fill="#1b1f23"/><path d="M10 100V58a40 38 0 0 1 80 0v42z" fill="#fbfbf8"/><path d="M69 25a40 38 0 0 1 21 33v42H78c5-26 4-54-9-75z" fill="#dfe2e0"/><ellipse cx="32" cy="57" rx="11" ry="14" transform="rotate(25 32 57)" fill="#272c31"/><ellipse cx="68" cy="57" rx="11" ry="14" transform="rotate(-25 68 57)" fill="#272c31"/><g fill="#fff"><circle cx="34" cy="55" r="5"/><circle cx="66" cy="55" r="5"/></g><g fill="#14181b"><circle cx="34.800" cy="55.500" r="3.200"/><circle cx="65.200" cy="55.500" r="3.200"/></g><ellipse cx="50" cy="69" rx="6" ry="4" fill="#272c31"/><path d="M50 73q-5 7-10 2M50 73q5 7 10 2" stroke="#272c31" stroke-width="2.400" fill="none" stroke-linecap="round"/><circle cx="24" cy="78" r="5.500" fill="#ffb3b0"/><circle cx="76" cy="78" r="5.500" fill="#ffb3b0"/>`,
8:`<path d="M10 100V54a40 40 0 0 1 80 0v46z" fill="#35518a"/><path d="M69 18a40 40 0 0 1 21 36v46H78c5-26 4-58-9-82z" fill="#283f70"/><path d="M50 46c-7-13-31-9-31 13 0 17 5 29 9 41h44c4-12 9-24 9-41 0-22-24-26-31-13z" fill="#fff"/>${eyes(35,65,56)}<path d="M40 64q10-7 20 0-4 10-10 10T40 64z" fill="#f6a623"/><path d="M40 64q10 4 20 0" stroke="#c97d0c" stroke-width="1.800" fill="none"/><circle cx="27" cy="71" r="5.500" fill="#ffb3a8"/><circle cx="73" cy="71" r="5.500" fill="#ffb3a8"/>`});
// 단 상대는 검은 띠를 두릅니다. 머리 높이에 맞춰 띠를 옮깁니다
const BAND={1:-3,2:12,4:2,8:-3},band=k=>`<g transform="translate(0 ${BAND[k]||0})"><path d="M12 40q38-15 76 0l-2 9q-36-13-72 0z" fill="#22272b"/><path d="M85 41l13-7-2 11 5 8-17-3z" fill="#22272b"/><circle cx="50" cy="38" r="6" fill="#ffc21f"/></g>`;
const ani=(k,dan)=>`<svg class="ani" viewBox="0 -6 100 106" aria-hidden="true">${ANI[k]}${dan?band(k):''}</svg>`;
const dot=c=>`<svg class="dot" viewBox="0 0 10 10" role="img" aria-label="${c===1?'검은 돌':'흰 돌'}"><circle cx="5" cy="5" r="4.600" fill="url(#${c===1?'gb':'gw'})"/></svg>`;
const NAME={1:'병아리',2:'루루',3:'호랑이',4:'고양이',5:'강아지',6:'곰',7:'판다',8:'펭귄'},PETS=[1,2,3,4,5,6,7,8],petOf=r=>r>=20?1:r>=10?2:3,rk=r=>r<0?-r+'단':r+'급'; // petOf: 예전 두뇌의 세기. 단은 음수로 적습니다(-3은 3단)
// 캐릭터: pet 나, foe 컴퓨터, bp와 wp 둘이 둘 때 검은 돌과 흰 돌
for(const[k,d]of[['pet',2],['foe',petOf(O.rank)],['bp',1],['wp',3]])if(!PETS.includes(O[k]))O[k]=d;
const pets=(k,t)=>`<div><h3>${t}</h3><div class="opts pets">${PETS.map(x=>opt(k,x,NAME[x],'',ani(x))).join('')}</div></div>`;
const stars=(n,open)=>{if(open)return[[3,3]];const a={9:[2,6],13:[3,9],19:[3,9,15]}[n]||[],m=n>>1,o=a.flatMap(r=>a.map(c=>[r,c]));if(n%2&&n!==19&&n>3)o.push([m,m]);return o};
// 바둑판 그림. V: n, at(r,c)→글자, open(오른쪽·아래로 이어진 판), stars, 그 밖의 표시들
function board(V,cls=''){const{n}=V,S=10,m=8,L=(n-1)*S,W=L+2*m,x=c=>m+c*S,Z=n===19?1.07:1,y=r=>m+r*S*Z,H=(n-1)*S*Z+2*m,far=V.open?W:m+L,bot=V.open?H:H-m;let s=`<rect width="${W}" height="${H}" fill="url(#wood)"/>`;
 for(let i=1;i<6;i++)s+=`<path d="M0 ${H*i/6}q${W*.3} ${i%2?5:-5} ${W*.55} 0T${W} ${H*i/6+2}" stroke="#c98f3d" stroke-opacity=".28" fill="none"/>`;
 let l='';for(let i=0;i<n;i++)l+=`M${m} ${y(i)}H${far}M${x(i)} ${m}V${bot}`;s+=`<path d="${l}" stroke="#5b3a12" stroke-width=".55" stroke-linecap="square"/><path d="M${m} ${bot}V${m}H${far}${V.open?'':`V${bot}H${m}`}" stroke="#5b3a12" stroke-width="1" fill="none"/>`;
 for(const[r,c]of stars(n,V.open))s+=`<circle cx="${x(c)}" cy="${y(r)}" r="1.200" fill="#5b3a12"/>`;
 const st=(r,c,k,a='')=>`<g ${a}><ellipse cx="${x(c)+.5}" cy="${y(r)+.9}" rx="4.600" ry="4.500" fill="#4a2c08" opacity=".35"/><circle cx="${x(c)}" cy="${y(r)}" r="4.650" fill="url(#${k===1?'gb':'gw'})"/></g>`;
 const tx=(r,c,t,f)=>`<text x="${x(c)}" y="${y(r)+1.900}" font-size="5.400" text-anchor="middle" fill="${f}" font-family="Jua,sans-serif">${t}</text>`;
 for(let r=0;r<n;r++)for(let c=0;c<n;c++){const k=V.at(r,c),id=r+','+c;if(!k||k==='.')continue;
  if('XB1'.includes(k))s+=st(r,c,1,V.last===id&&V.drop?'class="drop"':V.dead?.has(id)?'opacity=".35"':'');else if('OW2'.includes(k))s+=st(r,c,2,V.last===id&&V.drop?'class="drop"':V.dead?.has(id)?'opacity=".35"':'');
  if(k==='1'||k==='2')s+=tx(r,c,k,k==='1'?'#fff':'#17282b');
  if(k==='B'||k==='W')s+=`<path d="M${x(c)} ${y(r)-2.500}l2.300 4h-4.600z" fill="none" stroke="${k==='B'?'#ffd84a':'#e8472c'}" stroke-width=".9"/>`;
  if(k==='+')s+=`<circle cx="${x(c)}" cy="${y(r)}" r="2.500" fill="#e8472c" stroke="#fff" stroke-width=".7"/>`;
  const q=V.num?.(r,c);if(q)s+=tx(r,c,q,k==='X'?'#ffd84a':'#c02a12')}
 for(const[r,c]of V.hit||[])s+=`<circle cx="${x(c)}" cy="${y(r)}" r="3" fill="#18a06a" stroke="#fff" stroke-width=".8"/>`;
 for(const[r,c]of V.glow||[])s+=`<circle class="pulse" cx="${x(c)}" cy="${y(r)}" r="4" fill="#ffd84a" fill-opacity=".6" stroke="#e8472c" stroke-width=".9"/>`;
 for(const[r,c]of V.warn||[])s+=`<circle class="pulse" cx="${x(c)}" cy="${y(r)}" r="4.900" fill="none" stroke="#e8472c" stroke-width="1"/>`;
 for(const[r,c,k]of V.land||[])s+=`<rect x="${x(c)-2}" y="${y(r)-2}" width="4" height="4" rx=".8" fill="${k===1?'#14181d':'#fff'}" stroke="${k===1?'#fff':'#14181d'}" stroke-width=".4"/>`;
 for(const[r,c,k]of V.gone||[])s+=st(r,c,k,'class="gone"');
 if(V.last&&!V.dead&&!V.num){const[r,c]=V.last.split(',');s+=`<circle cx="${x(+c)}" cy="${y(+r)}" r="1.300" fill="#e8472c"/>`}
 if(V.ghost){const[r,c,k]=V.ghost;s+=`<path d="M${m} ${y(r)}H${m+L}M${x(c)} ${m}V${H-m}" stroke="#e8472c" stroke-width=".7"/><g opacity=".7">${st(r,c,k)}</g>`}
 return`<svg class="bd ${cls}" viewBox="${V.box||`0 0 ${W} ${H}`}" ${cls?'aria-hidden="true"':'tabindex="0" role="application" aria-label="바둑판. 화살표로 움직이고 엔터로 둡니다."'}>${s}</svg>`}
const mini=(b,open)=>board({n:b.length,open,at:(r,c)=>b[r][c]},'mini');
// 누르는 판: 손가락을 대면 놓일 자리가 보이고, 떼면 놓입니다.
function live(box,view,tap){let V,cur=null;const draw=()=>{const f=box.contains(document.activeElement);V=view();const t=document.createElement('div');t.innerHTML=board({...V,ghost:cur&&V.free?.(...cur)?[...cur,V.color||1]:null});const n=t.firstChild,o=$('svg',box);if(o){o.innerHTML=n.innerHTML}else box.append(n);if(f)$('svg',box).focus()};draw();
 const sv=$('svg',box),pos=e=>{const r=sv.getBoundingClientRect(),W=(V.n-1)*10+16,Z=V.n===19?1.07:1,H=(V.n-1)*10*Z+16,c=Math.round(((e.clientX-r.left)/r.width*W-8)/10),y=Math.round(((e.clientY-r.top)/r.height*H-8)/10/Z);return y<0||c<0||y>=V.n||c>=V.n?null:[y,c]};
 const quiet=()=>{V={...view(),drop:0,gone:[]};sv.innerHTML='';const t=document.createElement('div');t.innerHTML=board({...V,ghost:cur&&V.free?.(...cur)?[...cur,V.color||1]:null});sv.innerHTML=t.firstChild.innerHTML};
 // 칸이 작은 화면에서는 누르는 동안 손가락 위에 둘레를 크게 보여 줍니다
 const lens=document.createElement('div');lens.className='lens';lens.hidden=true;box.append(lens);
 const zoom=e=>{const r=sv.getBoundingClientRect(),W=(V.n-1)*10+16;if(!cur||r.width/W*10>34||e.pointerType==='mouse'){lens.hidden=true;return}const Z=V.n===19?1.07:1,cx=8+cur[1]*10,cy=8+cur[0]*10*Z,t=document.createElement('div');t.innerHTML=board({...V,drop:0,gone:[],box:`${cx-25} ${cy-25} 50 50`,ghost:V.free?.(...cur)?[...cur,V.color||1]:null},'mini');lens.replaceChildren(t.firstChild);lens.hidden=false;const X=Math.max(0,Math.min(r.width-170,e.clientX-r.left-85)),Y=e.clientY-r.top-235;lens.style.left=X+'px';lens.style.top=(r.top+Y<4?e.clientY-r.top+70:Y)+'px'};
 let down=false;sv.onpointerdown=e=>{if(!view().on||e.button)return;down=true;sv.setPointerCapture(e.pointerId);cur=pos(e);quiet();zoom(e)};
 sv.onpointermove=e=>{if(!down)return;const p=pos(e);if(String(p)!==String(cur)){cur=p;quiet()}zoom(e)};
 sv.onpointerup=()=>{if(!down)return;down=false;lens.hidden=true;const p=cur;cur=null;if(p&&view().on)tap(...p);else quiet()};sv.onpointercancel=()=>{down=false;lens.hidden=true;cur=null;quiet()};
 sv.onkeydown=e=>{const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(d){e.preventDefault();cur??=[V.n>>1,V.n>>1];cur=cur.map((v,i)=>Math.max(0,Math.min(V.n-1,v+d[i])));quiet()}else if(cur&&(e.key==='Enter'||e.key===' ')){e.preventDefault();if(view().on)tap(...cur)}};
 return draw}
const bub=(k,t,dan)=>`<div class="bub"><div class="who">${ani(k,dan)}</div><div class="say"><p aria-live="polite">${esc(t)}</p>${ear(t)}</div></div>`;
const ear=t=>`<button class="ear" data-say="${esc(t)}" aria-label="읽어 주기">${EAR}</button>`;
const top=(t,back='home',x='')=>`<div class="top"><button data-go="${back}" aria-label="뒤로">뒤로</button><h2>${t}</h2>${x}</div>`;
app.addEventListener('click',e=>{const s=e.target.closest('[data-say]');if(s){s.classList.contains('on')?hush():say(s.dataset.say,s);return}const g=e.target.closest('[data-go]');if(g)go(g.dataset.go)});
const auto=t=>{if(O.auto)say(t,app.querySelector('.bub .ear'))};

/* ---------- 컴퓨터 생각 ---------- */
let wk=null,jobs={},jid=0;try{wk=new Worker('engine.js');wk.onmessage=e=>{jobs[e.data.id]?.(e.data.r);delete jobs[e.data.id]};wk.onerror=()=>{wk=null;for(const k in jobs)jobs[k]('again');jobs={}}}catch{}
const ask=async(job,g,o)=>{if(wk){const id=++jid,r=await new Promise(ok=>{jobs[id]=ok;wk.postMessage({id,job,g:pack(g),o})});if(r!=='again')return r}await new Promise(r=>setTimeout(r,60));try{return await JOB[job](g,o)}catch{return null}};
// 급수 두뇌에는 처음 판과 둔 순서를 함께 보냅니다
const askNet=(job,o={})=>ask(job,start(G.s),{mv:G.mv.slice(),...o});

/* ---------- 화면들 ---------- */
const go=h=>{if(location.hash.slice(1)===h)route();else location.hash=h};
let leave=null;
function route(){hush();leave?.();leave=null;const h=location.hash.slice(1),[a,b]=h.split('-');scrollTo(0,0);
 if(a==='solo'||a==='duo')setup(a);else if(a==='game'&&(G||loadGame()))game();else if(a==='learn')learn(COURSE,'learn');else if(a==='theory')learn(THEORY,'theory');else if(a==='lesson'&&[...COURSE,...THEORY].some(l=>l.id===b))lesson(b);else if(a==='drill')drillPage();else if(a==='words')words();else if(a==='quiz')quiz();else if(a==='guide')guide();else home()}
addEventListener('hashchange',route);

const HB=['','','................X..','..XX.....O...X.O...','...OX........XO....','..OOX.........O.O..','..X................','','..X.............O..','...................','...X...........X...','','..O............X...','..O..............X.','..OX..........OOX..','...OX..O..O.O.OXX..','...OX..........O...','..OXX..............',''];
function home(){const sv=LS.get('game',null),n=COURSE.filter(l=>P.done[l.id]).length,m=THEORY.filter(l=>P.done[l.id]).length;
 app.innerHTML=`<div class="wrap home"><div><div class="t"><h1>${esc(LS.get('title','')||'우리 바둑판')}</h1><p class="sub">동물 친구들과 바둑을 배우고 두어요.</p></div><div class="scene"><div class="pals">${ani(1)+ani(2)+ani(3)}</div>${board({n:19,at:(r,c)=>HB[r]?.[c]||'.'},'mini')}</div></div>
 <div class="menu">${sv&&!sv.over?'<button class="wide" data-go="game">두던 판 이어 두기</button>':''}<button class="hot" data-go="solo">혼자 두기<small>동물 친구와 둬요</small></button><button class="hot" data-go="duo">둘이 두기<small>한 판에서 번갈아 둬요</small></button><button data-go="learn">바둑 배우기<small>${COURSE.length}과 중 ${n}과 배웠어요</small></button><button data-go="theory">바둑 이론<small>${THEORY.length}과 중 ${m}과 배웠어요</small></button><button data-go="words">바둑 용어<small>그림 사전과 퀴즈</small></button><button data-go="drill">돌 잡기 연습<small>끝없이 나오는 문제</small></button><button class="wide" data-go="guide">어른을 위한 안내</button></div></div>`}

const opt=(k,v,t,s='',i='')=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(O[k])===String(v)}">${i}${t}${s?`<small>${s}</small>`:''}</button>`;
const WHO={30:'바둑을 처음 배운 친구예요.',25:'돌 잡기를 막 배웠어요.',20:'집 짓기를 알아요.',18:'단수를 잘 봐요.',15:'끊고 잇기를 해요.',12:'모양을 알고 둬요.',10:'꽤 잘 둬요.',7:'실수가 적어요.',5:'동네에서 잘 두는 편이에요.',3:'늘 가장 좋아 보이는 곳에 둬요.',1:'몇 수 앞을 내다보는 급수 가운데 가장 센 상대예요.','-1':'기본기가 단단해요. 어른도 이기기 쉽지 않아요.','-2':'빈틈을 잘 놓치지 않아요.','-3':'서너 수 앞을 내다봐요.','-4':'싸움을 잘해요.','-5':'모양도 싸움도 잘해요.','-6':'깊이 읽고 둬요.','-7':'아주 잘 두는 상대예요. 조금 오래 생각해요.','-8':'더 깊이 읽어요. 몇 초씩 생각해요.','-9':'이 앱에서 가장 센 상대예요. 한 수에 몇 초씩 생각해요.'};
function setup(mode){const solo=mode==='solo';if(solo)ask('warm',new Go(5),{rank:O.rank});const ok=!solo||O.me===1;
 app.innerHTML=`<div class="wrap">${top(solo?'혼자 두기':'둘이 두기')}<div class="set">
 ${solo?`<div><h3>상대의 급이나 단을 골라요</h3><div class="foe">${ani(O.foe,O.rank<0)}<div><b>${NAME[O.foe]} ${rk(O.rank)}</b><p>${WHO[O.rank]}${P.wins['r'+O.rank]?` 지금까지 ${P.wins['r'+O.rank]}번 이겼어요.`:''}</p></div></div>${[['급',r=>r>0,'숫자가 작을수록 세요'],['단',r=>r<0,'1급보다 세고, 숫자가 클수록 세요']].map(([t,f,d])=>`<h4>${t} <small>${d}</small></h4><div class="opts ranks">${RANKS.filter(f).map(r=>opt('rank',r,rk(r))).join('')}</div>`).join('')}<p class="note">급과 단은 어림이에요.${O.goal?' 돌 잡기 놀이에서는 급수에 맞춰 세기만 조절돼요.':''}</p></div>${pets('foe','상대 캐릭터')}${pets('pet','내 캐릭터')}`:`<div><h3>누가 둘까?</h3><div class="names"><label>검은 돌 (먼저)<input id="nb" maxlength="8" value="${esc(O.b)}"></label><label>흰 돌<input id="nw" maxlength="8" value="${esc(O.w)}"></label></div></div>${pets('bp','검은 돌 캐릭터')}${pets('wp','흰 돌 캐릭터')}`}
 <div><h3>어떤 바둑을 둘까?</h3><div class="opts">${opt('goal',1,'한 개 잡기','먼저 잡으면 이겨요')+opt('goal',3,'세 개 잡기','먼저 세 개 잡기')+opt('goal',0,'집 바둑','집이 많으면 이겨요')}</div></div>
 <div><h3>판 크기</h3><div class="opts">${[[19,'진짜 바둑판'],[13,'중간 연습 판'],[9,'작은 연습 판'],[7,'첫걸음 판']].map(([n,s])=>opt('n',n,n+'줄',s)).join('')}</div></div>
 ${solo?`<div><h3>내 돌</h3><div class="opts">${opt('me',1,'검은 돌','내가 먼저')+opt('me',2,'흰 돌','내가 나중에')}</div></div>`:''}
 ${ok?`<div><h3>검은 돌에게 도움 돌</h3><div class="opts">${opt('h',0,'없음')+opt('h',2,'두 개')+opt('h',4,'네 개')}</div></div>`:''}
 ${solo?'':`<div><h3>앉는 자리</h3><div class="opts">${opt('flip',false,'나란히')+opt('flip',true,'마주 보고','한쪽 이름표를 돌려요')}</div></div>`}
 <button class="hot big" id="go">시작!</button></div></div>`;
 const keep=()=>{if(!solo){O.b=$('#nb').value.trim()||'검은 돌';O.w=$('#nw').value.trim()||'흰 돌';saveO()}};if(!solo)$('#nb').oninput=$('#nw').oninput=keep;
 app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{keep();const v=b.dataset.v;O[b.dataset.k]=v==='true'?true:v==='false'?false:+v;saveO();const y=scrollY;setup(mode);scrollTo(0,y)});
 $('#go').onclick=()=>{keep();newGame({mode,level:petOf(O.rank),rank:O.rank,goal:O.goal,n:O.n,me:solo?O.me:0,h:ok?O.h:0,b:O.b,w:O.w,pets:solo?(O.me===1?[0,O.pet,O.foe]:[0,O.foe,O.pet]):[0,O.bp,O.wp],flip:!solo&&O.flip});go('game')}}

/* ---------- 두기 ---------- */
let G=null;
// 돌 잡기 놀이의 세기(신경망은 집 바둑만 배워서 예전 두뇌가 둡니다)
const CAPTURE={30:{level:1},25:{level:2,iters:15},20:{level:2,iters:40},18:{level:2,iters:80},15:{level:2,iters:150},12:{level:2,iters:300},10:{level:3,ms:250},7:{level:3,ms:600},5:{level:3,ms:1200},3:{level:3,ms:2000},1:{level:3,ms:3000}};
function start(s){const g=new Go(s.n);if(s.h){const a={7:2,9:2,13:3,19:3}[s.n],z=s.n-1-a;[[a,z],[z,a],[z,z],[a,a]].slice(0,s.h).forEach(([r,c])=>g.b[g.at(r,c)]=1);g.turn=2}return g}
function newGame(s){if(s.mode==='solo'&&!s.rank)s.rank={1:25,2:15,3:10}[s.level]||25;s.pets??=s.mode==='solo'?(s.me===1?[0,2,s.level]:[0,s.level,2]):[0,1,3];G={s,mv:[],g:start(s),over:null,dead:[],msg:s.mode==='duo'?SAY.hiduo:SAY['hi'+s.pets[3-s.me]],glow:[],gone:[],drop:0,busy:0,phase:''};keepGame()}
function keepGame(){LS.set('game',{s:G.s,mv:G.mv,over:!!G.over})}
function loadGame(){const x=LS.get('game',null);if(!x||x.over)return false;try{newGame(x.s);for(const p of x.mv){if(G.g.play(p)<0)throw 0;G.mv.push(p)}keepGame();return true}catch{G=null;return false}}
function game(){const s=G.s,solo=s.mode==='solo',him=solo?3-s.me:2,nm=c=>solo?(c===s.me?'나':NAME[s.pets[him]]+' '+rk(s.rank)):c===1?s.b:s.w;let alive=true;leave=()=>{alive=false;G&&G.busy++};
 app.innerHTML=`<div class="wrap">${top(s.goal?(s.goal===1?'한 개 먼저 잡기':'세 개 먼저 잡기'):'집 바둑')}<div class="play ${s.flip?'face':''} ${s.n===19?'big19':''}"><div class="col">${s.flip?'<div id="b2"></div>':''}<div class="bw"></div></div><div class="side">${s.flip?'':'<div id="b2"></div>'}<div id="msg"></div><div id="cnt"></div><div id="b1"></div><div class="btns" id="bt"></div></div></div></div><div id="end"></div>`;
 const mine=()=>!G.over&&!G.phase&&(!solo||G.g.turn===s.me),rc=p=>G.g.rc(p);
 const view=()=>{const g=G.g,warn=[];if(O.help&&!G.over&&!G.phase)for(const p of g.pts)if(g.b[p]&&g.libs(p,2)===1)warn.push(rc(p));const sc=G.phase?g.score(G.dead):null,done=new Map;
  return{n:s.n,on:mine()||G.phase==='count',color:g.turn,at:(r,c)=>['.','X','O'][g.b[g.at(r,c)]],free:(r,c)=>!G.phase&&!g.b[g.at(r,c)],last:g.last?rc(g.last)+'':'',drop:G.drop,gone:G.gone,glow:G.glow,warn,dead:sc?new Set(G.dead.map(p=>rc(p)+'')):null,land:sc?g.pts.filter(p=>sc.own[p]).map(p=>[...rc(p),sc.own[p]]):[],num:O.nums&&!G.phase?(r,c)=>g.b[g.at(r,c)]?g.libs(g.at(r,c)):0:null}};
 const draw=live($('.bw'),view,(r,c)=>{const g=G.g,p=g.at(r,c);if(G.phase==='count'){if(!g.b[p])return paint();const st=g.group(p).stones,on=G.dead.includes(p);G.dead=on?G.dead.filter(q=>!st.includes(q)):[...G.dead,...st];return paint()}
  const w=g.why(p);if(w){snd.no();tell(SAY[w]);return paint()}put(p)});
 function tell(t){G.msg=t;$('#msg').innerHTML=solo?bub(s.pets[him],t,s.rank<0):bub(2,t);auto(t)}
 const bar=(c,f)=>{const g=G.g;return`<div class="bar ${!G.over&&!G.phase&&g.turn===c?'now':''} ${f?'flip':''}">${dot(c)}${ani(s.pets[c],solo&&c===him&&s.rank<0)}<b>${esc(nm(c))}</b>${solo&&c===him&&g.turn===c&&!G.over&&!G.phase?'<i class="think">생각 중</i>':''}<span class="cap">잡은 돌 ${g.caps[c]}${s.goal?' / '+s.goal:''}</span></div>`};
 function paint(){draw();G.drop=0;G.gone=[];$('#b2').innerHTML=bar(solo?him:2,s.flip);$('#b1').innerHTML=bar(solo?s.me:1);
  if(G.phase==='count'){const z=G.g.score(G.dead);$('#cnt').innerHTML=`<div class="count">${[1,2].map(c=>`<div>${dot(c)}<span>빈 집 ${z.land[c]} + 잡은 돌 ${z.caps[c]}</span><b>${z.total[c]}집</b></div>`).join('')}<p>흐린 돌은 죽은 돌이에요. 잘못되었으면 돌을 눌러 고쳐요.</p></div>`}else $('#cnt').innerHTML='';
  $('#bt').innerHTML=G.phase==='count'?'<button class="hot" id="fin">이대로 끝내기</button><button id="undo">더 두기</button>':G.over?'<button class="hot" id="again">한 판 더</button><button id="undo">무르기</button>':`${s.goal?'':`<button class="hot" id="pass" ${mine()?'':'disabled'}>다 뒀어요</button>`}<button id="hint" ${mine()?'':'disabled'}>도와줘</button><button id="undo" ${G.mv.length?'':'disabled'}>무르기</button><button id="help" aria-pressed="${O.help}">단수 표시</button><button id="nums" aria-pressed="${O.nums}">숨구멍 수</button><button id="give">포기하기</button><button id="new">새로 두기</button>`;
  const on=(i,f)=>{const b=$('#'+i);if(b)b.onclick=f};on('pass',()=>put(0));on('hint',help);on('give',giveUp);on('undo',undo);on('new',()=>{G.over=1;keepGame();go(s.mode)});on('again',()=>{newGame(s);game()});on('fin',()=>{const z=G.g.score(G.dead).total;finish(z[1]>z[2]?1:z[1]<z[2]?2:0,z)});
  for(const k of['help','nums'])on(k,()=>{O[k]=!O[k];saveO();paint()})}
 function put(p){const g=G.g,c=g.turn;g.gone=[];const k=g.play(p);const gone=g.gone;g.gone=null;if(k<0)return;G.mv.push(p);G.glow=[];G.drop=1;G.gone=gone.map(q=>[...rc(q),3-c]);keepGame();if(p)snd.put();if(k)snd.cap();
  let t='';const me=solo&&c===s.me;if(solo){if(k)t=one(me?SAY.capMe:SAY.capAi);else if(p&&O.help){const his=g.pts.some(q=>g.b[q]===3-c&&g.libs(q,2)===1&&g.d.some(e=>g.group(q).stones.includes(p+e)));if(his)t=me?SAY.atariAi:SAY.atariMe}if(!p&&!me&&g.passes<2)t=SAY.aiPass}
  if(t)tell(t);
  if(s.goal&&g.caps[c]>=s.goal){paint();return void setTimeout(()=>alive&&finish(c),900)}
  if(g.passes>1)return s.goal?finish(g.caps[1]>g.caps[2]?1:g.caps[1]<g.caps[2]?2:0):count();
  paint();turn()}
 async function turn(){const g=G.g;if(!solo||g.turn===s.me||G.over||G.phase)return;const no=++G.busy,t0=Date.now(),r=(!s.goal&&await askNet('rank',{rank:s.rank}))||await ask('think',g,s.goal?{goal:s.goal,...CAPTURE[s.rank<0?1:s.rank]}:{level:s.level})||{p:g.moves()[0]||0};await new Promise(k=>setTimeout(k,Math.max(0,800-Date.now()+t0)));if(!alive||no!==G.busy)return;put(r.p)}
 async function count(){G.phase='wait';tell(SAY.count);paint();const no=++G.busy,d=await askNet('alive')||await ask('dead',G.g)||[];if(!alive||no!==G.busy)return;G.dead=d;G.phase='count';paint()}
 async function help(){const no=++G.busy;$('#hint').disabled=true;const h=(!s.goal&&await askNet('tip'))||await ask('hint',G.g,{goal:s.goal});if(!h||!alive||no!==G.busy||!mine())return;G.glow=h.p?[rc(h.p)]:[];tell(SAY['h'+h.why]);paint()}
 function undo(){G.busy++;$('#end').innerHTML='';if(!G.mv.length)return;do G.mv.pop();while(solo&&G.mv.length&&(start(s).turn+G.mv.length-1)%2+1!==s.me);const mv=G.mv;G.g=start(s);mv.forEach(p=>G.g.play(p));Object.assign(G,{over:null,phase:'',dead:[],glow:[]});keepGame();paint();turn()}
 // 포기: 잘못 누를 수 있어서 한 번 더 묻습니다. 둘이 둘 때는 지금 둘 차례인 사람이 포기합니다
 function giveUp(){const c=solo?s.me:G.g.turn,shut=()=>{$('#end').innerHTML=''};$('#end').innerHTML=`<div class="end" role="dialog" aria-label="포기하기"><div><h2>${solo?'정말 포기할까?':esc(nm(c))+', 정말 포기할까요?'}</h2><p>${solo?'포기하면 '+esc(nm(him))+'이 이겨요.':'포기하면 '+esc(nm(3-c))+' 쪽이 이겨요.'}</p><div class="btns"><button class="hot" id="stay">계속 둘래</button><button id="quit">포기할래</button></div></div></div>`;
  $('#stay').onclick=shut;$('#quit').onclick=()=>{if(G.over||G.phase)return shut();G.busy++;finish(3-c,null,nm(c))}}
 function finish(w,z,gave){G.over=1;G.phase=z?'end':'';keepGame();const win=solo&&w===s.me;if(win){const k='r'+s.rank;P.wins[k]=(P.wins[k]||0)+1;saveP()}const t=!w?SAY.tie:solo?(win?SAY.win:SAY.lose):w===1?SAY.black:SAY.white;tell(t);paint();(win||!solo)&&snd.win();
  $('#end').innerHTML=`<div class="end" role="dialog" aria-label="결과"><div>${ani(s.pets[w||him],solo&&w!==s.me&&s.rank<0)}<h2>${!w?'비겼어요':solo?(win?rk(s.rank)+'을 이겼다!':NAME[s.pets[him]]+' 승리'):esc(nm(w))+' 승리!'}</h2>${gave?`<p>${esc(gave)}${solo?'는':' 쪽에서'} 이번 판을 포기했어요.</p>`:''}${z?`<p class="big">${esc(nm(1))} ${z[1]}집, ${esc(nm(2))} ${z[2]}집</p>`:''}<div class="ln"><p>${t}</p>${ear(t)}</div><div class="btns"><button class="hot" id="ag">한 판 더</button><button id="see">판 보기</button><button data-go="home">처음으로</button></div></div></div>`;
  $('#end').onclick=e=>{const x=e.target.closest('[data-say],[data-go]');if(x?.dataset.say){e.stopPropagation();say(x.dataset.say,x)}else if(x?.dataset.go){e.stopPropagation();go(x.dataset.go)}};$('#ag').onclick=()=>{newGame(s);game()};$('#see').onclick=()=>$('#end').innerHTML=''}
 paint();tell(G.msg);voicePack('say');if(G.g.passes>1)count();else turn()}

/* ---------- 배우기 ---------- */
function learn(L,id){const nx=L.find(l=>!P.done[l.id]);app.innerHTML=`<div class="wrap">${top('배우기')}<div class="tabs" role="tablist"><button role="tab" aria-selected="${id==='learn'}" data-go="learn">기초 규칙</button><button role="tab" aria-selected="${id==='theory'}" data-go="theory">바둑 이론</button></div><div class="list">${L.map((l,i)=>`<button class="les ${l===nx?'next':''}" data-go="lesson-${l.id}">${mini((l.steps.find(x=>x.b.some(r=>/[XOBW]/.test(r)))||l.steps[0]).b)}<span><b>${i+1}. ${l.t}</b><small>${l.s}</small></span>${P.done[l.id]?STAR:''}</button>`).join('')}</div></div>`}
function lesson(id){const T=THEORY.some(l=>l.id===id),L=T?THEORY:COURSE,li=L.findIndex(l=>l.id===id),les=L[li];let i=0,alive=true;leave=()=>alive=false;voicePack(T?'theory':'course');voicePack('say');
 const show=()=>{const x=les.steps[i];let g=Go.from(x.b.map(r=>r.replace(/[12]/g,'.'))),ok=x.k==='talk',hit=[],glow=[],miss=0,qi=0,drop=0,gone=[],wait=false,moved=false;const q=x.q?.split(' ');
  const cell=c=>g.pts.filter(p=>{const[r,k]=g.rc(p);return x.b[r][k]===c}),tg=(cell('B')[0]||cell('W')[0]||0);
  const goal=x.k==='libs'?g.group(tg).libs:x.k==='house'?(o=>g.pts.filter(p=>o[p]===1))(g.score().own):null;
  const good=()=>x.k==='play'?cell('1'):x.k==='seq'?[g.at(+q[qi][0],+q[qi][1])]:x.k==='bad'?g.pts.filter(p=>!g.b[p]&&g.why(p)==='dead'):goal?goal.filter(p=>!hit.includes(p)):g.moves().filter(p=>{if(x.k==='any')return true;const v=look(g,p);if(x.k==='cap')return v.cap;const s=g.copy();s.play(p);const k=s.b[tg]?s.libs(tg,2):0;return x.k==='atari'?k===1:k>1});
  const orders=x.o?x.o.map((_,j)=>j).sort(()=>Math.random()-.5):[];
  app.innerHTML=`<div class="wrap">${top(les.t,T?'theory':'learn')}<div class="play"><div class="bw"></div><div class="side"><div class="steps" aria-label="${les.steps.length}개 중 ${i+1}번째">${les.steps.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div><div id="msg"></div><div class="btns" id="bt"></div>${T&&!i?`<div class="adult"><b>어른과 함께 읽기</b>${les.adult}</div>`:''}</div></div></div>`;
  const tell=t=>{$('#msg').innerHTML=bub(2,t);auto(t)};
  const btns=()=>{$('#bt').innerHTML=(x.k==='pick'&&!ok?orders.map(j=>`<button data-o="${j}">${x.o[j]}</button>`).join(''):'')+(i?'<button id="pv">앞으로</button>':'')+(ok?`<button class="hot" id="nx">${i<les.steps.length-1?'다음':'다 배웠다!'}</button>`:'');
   if($('#pv'))$('#pv').onclick=()=>{i--;show()};if($('#nx'))$('#nx').onclick=()=>{if(i<les.steps.length-1){i++;show()}else done()};
   app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>+b.dataset.o===x.a?yes():no())};
  const yes=()=>{ok=true;glow=[];snd.ok();tell(x.ok||SAY.yes);btns();draw()},no=()=>{miss++;snd.no();if(miss>1&&x.k!=='pick')glow=good().slice(0,goal?9:1).map(p=>g.rc(p));tell(one(SAY.no));const w=$('.bw');w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake');draw()};
  const mv=p=>{const c=g.turn;g.gone=[];const k=g.play(p);gone=g.gone.map(a=>[...g.rc(a),3-c]);g.gone=null;drop=1;moved=true;snd.put();if(k)snd.cap()};
  const view=()=>({n:g.n,open:x.open,on:!ok&&!wait&&x.k!=='pick',color:1,free:(r,c)=>!goal&&x.k!=='bad'&&!g.b[g.at(r,c)],at:(r,c)=>{const p=g.at(r,c),o=x.b[r][c];return g.b[p]?(g.b[p]===1?(o==='B'?'B':'X'):o==='W'?'W':'O'):x.k==='talk'&&'+12'.includes(o)?o:'.'},hit:hit.map(p=>g.rc(p)),glow,last:moved&&g.last?g.rc(g.last)+'':'',drop,gone});
  const paint=live($('.bw'),view,(r,c)=>{const p=g.at(r,c);if(hit.includes(p))return draw();const G0=good();
   if(!G0.includes(p))return no();miss=0;glow=[];
   if(goal){hit.push(p);if(hit.length===goal.length)return yes();snd.ok();return draw()}
   if(x.k==='bad'){hit=[p];return yes()}
   mv(p);if(x.k!=='seq')return yes();qi++;if(qi>=q.length)return yes();draw();wait=true;setTimeout(()=>{if(!alive||!$('.bw'))return;wait=false;mv(g.at(+q[qi][0],+q[qi][1]));qi++;draw()},700)});
  function draw(){paint();drop=0;gone=[]}
  tell(x.t);btns()};
 const done=()=>{P.done[id]=1;saveP();snd.win();const n=L[li+1]||(!T&&THEORY[0]);app.innerHTML=`<div class="end"><div>${ani(2)}<h2>별 하나 받았어!</h2><div style="width:70px">${STAR}</div><div class="ln"><p>${SAY.done}</p>${ear(SAY.done)}</div><div class="btns">${n?`<button class="hot" data-go="lesson-${n.id}">다음: ${n.t}</button>`:'<button class="hot" data-go="solo">한 판 두기</button>'}<button data-go="lesson-${id}">다시 하기</button><button data-go="${T?'theory':'learn'}">목록</button></div></div></div>`;if(O.auto)say(SAY.done)};
 show()}
function drillPage(){let n=0,alive=true;leave=()=>alive=false;voicePack('say');const next=()=>{const d=drill(n<3?5:n<8?7:9);let ok=false,miss=0,gone=[],drop=0;const g=d.g;
 app.innerHTML=`<div class="wrap">${top('돌 잡기 연습')}<div class="play"><div class="bw"></div><div class="side"><div id="msg"></div><div class="adult">이번에 맞힌 문제: ${n}개</div><div class="btns" id="bt"></div></div></div></div>`;
 const tell=t=>{$('#msg').innerHTML=bub(1,t);auto(t)};
 const paint=live($('.bw'),()=>({n:g.n,on:!ok,color:1,at:(r,c)=>['.','X','O'][g.b[g.at(r,c)]],free:(r,c)=>!g.b[g.at(r,c)],glow:miss>1&&!ok?[g.rc(d.p)]:[],last:ok?g.rc(g.last)+'':'',drop,gone}),(r,c)=>{if(g.at(r,c)!==d.p){miss++;snd.no();tell(one(SAY.no));return paint()}g.gone=[];g.play(d.p);gone=g.gone.map(a=>[...g.rc(a),2]);g.gone=null;ok=true;drop=1;n++;snd.put();snd.cap();tell(SAY.drillok);paint();$('#bt').innerHTML='<button class="hot" id="nx">다음 문제</button>';$('#nx').onclick=next});tell(SAY.drill)};next()}

/* ---------- 용어 ---------- */
function words(){voicePack('words');app.innerHTML=`<div class="wrap">${top('바둑 용어','home','<button class="hot" data-go="quiz">퀴즈</button>')}${WORDS.map(([t,w])=>`<h3 class="sec">${t}</h3><div class="list" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr))">${w.map(x=>`<div class="w">${mini(x[2],x[3])}<div><b>${x[0]}</b><br><small>${x[1]}</small></div>${ear(x[0]+'. '+x[1])}</div>`).join('')}</div>`).join('')}</div>`}
const QZ='활로 화점 천원 귀 변 잇기 끊기 축 장문 패 눈 양단수,한 칸 뜀,마늘모 날일자 호구 쌍립 빈삼각 소목 삼삼 공배 집'.split(',').flatMap((s,i)=>i===1?[s]:s.split(' ')),MIX=[['눈','집'],['화점','귀'],['소목','삼삼'],['호구','집'],['축','끊기'],['장문','끊기'],['장문','날일자']];
function quiz(){voicePack('words');voicePack('say');const all=WORDS.flatMap(x=>x[1]),sh=a=>a.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]),Q=sh(QZ).slice(0,5);let i=0,right=0;
 const show=()=>{const a=all.find(x=>x[0]===Q[i]),o=sh([a[0],...sh(QZ.filter(x=>x!==a[0]&&!MIX.some(m=>m.includes(x)&&m.includes(a[0])))).slice(0,2)]);let miss=0;
  app.innerHTML=`<div class="wrap">${top('용어 퀴즈','words')}<div class="play"><div class="bw">${mini(a[2],a[3])}</div><div class="side"><div class="steps">${Q.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div><div id="msg">${bub(2,SAY.quiz)}</div><div class="btns" id="bt">${o.map(x=>`<button data-o="${x}">${x}</button>`).join('')}</div></div></div></div>`;auto(SAY.quiz);
  app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(b.dataset.o!==a[0]){miss++;b.disabled=true;snd.no();const t=one(SAY.no);$('#msg').innerHTML=bub(2,t);return auto(t)}if(!miss)right++;snd.ok();const t=a[0]+'. '+a[1];$('#msg').innerHTML=bub(2,t);auto(t);$('#bt').innerHTML=`<button class="hot" id="nx">${i<4?'다음':'끝!'}</button>`;$('#nx').onclick=()=>{if(++i<5)return show();snd.win();app.innerHTML=`<div class="end"><div>${ani(2)}<h2>다섯 문제 끝!</h2><p>한 번에 맞힌 문제: ${right}개</p><div class="btns"><button class="hot" data-go="quiz">한 번 더</button><button data-go="words">용어 보기</button></div></div></div>`}})};show()}

function guide(){app.innerHTML=`<div class="wrap">${top('어른을 위한 안내')}<div class="doc">
<div><h3>이런 순서로 해 보세요</h3><p>먼저 기초 규칙에서 숨구멍과 돌 잡기, 단수까지 배운 뒤 7줄 판에서 "한 개 잡기"를 두세요. 익숙해지면 "세 개 잡기"로 넘어가고, 집 짓기와 두 눈을 배운 다음 "집 바둑"을 시작하면 자연스러워요. 하루에 한두 과면 충분해요.</p></div>
<div><h3>바둑 규칙 다섯 가지</h3><p>검은 돌이 먼저, 번갈아 한 번씩 둡니다. 숨구멍이 모두 막힌 돌은 따냅니다. 숨구멍이 없는 자리에는 둘 수 없지만 상대 돌을 따낼 수 있으면 됩니다. 패는 바로 되잡을 수 없습니다. 둘 다 더 둘 곳이 없으면 집을 세어 많은 쪽이 이깁니다.</p></div>
<div><h3>집 세는 법</h3><p>빈 집과 잡은 돌을 한 집씩 더합니다. 판에 남은 죽은 돌도 잡은 돌로 셉니다. 죽은 돌은 컴퓨터가 어림해서 골라 주니, 틀리면 그 돌을 눌러 고치세요. 아이가 쉽게 셀 수 있도록 덤은 넣지 않았어요. 정식 대국에서는 나중에 두는 흰 돌에게 덤을 줍니다.</p></div>
<div><h3>상대의 급과 단</h3><p>혼자 둘 때 30급부터 1급까지, 그 위로 1단부터 9단까지 고를 수 있어요. 컴퓨터끼리, 그리고 공개 바둑 프로그램과 두게 해서 맞춘 어림값이라 기원이나 인터넷 바둑의 급, 단과는 다를 수 있어요. 처음이라면 30급에서 시작해 두세 번 이기면 한 단계 올려 보세요. 바둑 두뇌는 공개 프로그램 KataGo(David J Wu)의 신경망이에요. 단은 더 큰 신경망으로 여러 수를 내다봐서, 처음 한 번은 불러오는 데 시간이 조금 걸려요.</p></div>
<div><h3>실력이 다를 때</h3><p>"도움 돌"로 검은 돌을 두 개나 네 개 먼저 놓고 시작하세요. 이것이 접바둑이에요. 무르기는 몇 번이든 할 수 있어요.</p></div>
<div><h3>바둑판 이름</h3><p>첫 화면에 나오는 이름이에요. 이 기기에만 저장돼요.</p><div class="names" style="margin-top:10px"><label>이름<input id="tt" maxlength="14" placeholder="우리 바둑판" value="${esc(LS.get('title',''))}"></label></div></div>
<div><h3>읽어 주는 소리</h3><p>평소에는 귀 단추를 눌러야 읽어 줘요. 목소리는 AI로 미리 녹음했어요.</p><div class="opts" style="margin-top:10px"><button id="au" aria-pressed="${O.auto}">저절로 읽어 주기 ${O.auto?'켜짐':'꺼짐'}</button></div></div></div></div>`;$('#tt').oninput=e=>LS.set('title',e.target.value.trim());$('#au').onclick=()=>{O.auto=!O.auto;saveO();guide()}}
route();window.BADUK={get G(){return G},COURSE,THEORY};
}
