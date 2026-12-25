/* ================================================================
   main.js : 화면 연출, 카메라, 입력, 메뉴
   ================================================================ */
(function(){
"use strict";
const {T,TAU,clamp,lerp,smooth,U,glow,toon,solid,Mesher,sph,mixHex,canvasTex}=G3;const {Core,SAVE,STAGES,K,HALF,L}=PD;
const $=id=>document.getElementById(id),S=Math.sin,C=Math.cos,R=Math.random,rr=(a,b)=>a+(b-a)*R(),fmt=n=>(n|0).toLocaleString('ko-KR');
const ez=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
PD.load();PD.lang=I18N.html[window.LANG0]?window.LANG0:'ko';

/* ---------- 렌더러 ---------- */
const cv=$('cv');let rd;try{rd=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});}catch(e){$('boot').className='no';$('boot').innerHTML='<p>'+L('이 브라우저는 3D를<br>지원하지 않아요')+'</p>';return;}
rd.autoClear=true;const qp=+(new URLSearchParams(location.search).get('q')||0);let DPR=qp||Math.min(window.devicePixelRatio||1,2),W=1,H=1;
const isleS=new T.Scene(),seaS=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,320);
const mkL=s=>{const h=new T.HemisphereLight('#f2fbff','#6aa6c8',1.75),d=new T.DirectionalLight('#fff3da',2.3);d.position.set(3,8,7);s.add(h,d);return{h,d};};
const Li=mkL(isleS),Ls=mkL(seaS);const lamp=new T.PointLight('#f3f7ff',0,16,1.6);seaS.add(lamp);const uL=new T.PointLight('#ff5a1f',0,30,1.2);uL.position.set(0,-13,4);seaS.add(uL);
seaS.fog=new T.Fog('#2a86c4',22,52);
const isle=new World.Isle();isleS.add(isle.o);const sea=new World.Sea();seaS.add(sea.o);
const PF=new World.Parts(520),PI=new World.Parts(160);seaS.add(PF.o);isleS.add(PI.o);
let VW=9.8;/* z=0 평면에서 보이는 너비 */const PY=3.7;
function size(){W=innerWidth;H=innerHeight;rd.setPixelRatio(DPR);rd.setSize(W,H,false);cam.aspect=W/H;const z=H*DPR/(2*Math.tan(22*Math.PI/180));for(const m of[PF.m,PI.m,sea.snowM])m.uniforms.uS.value=z;}
addEventListener('resize',size);size();

/* ---------- 라빈 ---------- */
let rab=null,rabK='';const hold=new T.Group();
const FY0=6.52;/* 다이빙대 위에 발이 닿는 높이 */
function setRab(suit,parent,force){suit=suit||SAVE.suit;const k=suit+(SAVE.suits[suit]||1)+'/'+PD.lvOf(SAVE.xp);if(k!==rabK||force){if(rab){hold.remove(rab.root);rab.dispose();}rab=Rabin.build(suit,SAVE.suits[suit]||1,PD.lvOf(SAVE.xp));hold.add(rab.root);rabK=k;}if(parent&&hold.parent!==parent)parent.add(hold);}
setRab(null,isleS);
/* 부속 효과 */
const shieldM=new T.Mesh(sph(1,28,20),Cr.bubMat());shieldM.scale.setScalar(1.75);seaS.add(shieldM);
const auraG=glow('#ffd23d',7,.0);seaS.add(auraG);const lampG=glow('#fff0b8',11,0);seaS.add(lampG);
const ringM=new T.Mesh(new T.RingGeometry(.88,1,56),new T.MeshBasicMaterial({color:'#bff4ff',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,fog:false}));seaS.add(ringM);
/* 튕기기가 켜지면 남은 횟수만큼 라빈 둘레를 도는 물방울 구슬 */
const orbs=[];for(let i=0;i<6;i++){const o=new T.Group(),m=new T.Mesh(sph(.17,16,12),new T.MeshBasicMaterial({color:'#fff3b0',fog:false})),g=glow('#ffc21f',1.25,.95);o.add(g,m);o.visible=false;o.scale.setScalar(0);seaS.add(o);orbs.push(o);}let orbN=0;
const fairyV=Cr.make.fairy();fairyV.o.scale.setScalar(.42);const fairyH=new T.Group();fairyH.add(fairyV.o);seaS.add(fairyH);

/* ---------- 물체 풀 ---------- */
const pool={},live=new Map(),ghosts=[];const SC={jelly:.72,puffer:.95,crab:.68,shark:.98,mine:.78,statue:1,angler:.92,lava:.66,iceS:.62,fish:.42,coin:.42,gem:.44,fgem:.46,bub:.60,icec:.52,star:.66,heart:.52,fairy:.58,chest:.74,ink:.62,goal:3.2};
function getV(type){const p=pool[type]||(pool[type]=[]);let v=p.pop();if(!v){const h=new T.Group(),m=Cr.make[type]();h.add(m.o);v={h,m,type};}seaS.add(v.h);v.h.visible=true;v.h.scale.setScalar(SC[type]);v.h.rotation.set(0,0,0);v.m.o.position.set(0,0,0);v.m.o.rotation.set(0,0,0);return v;}
function putV(v){seaS.remove(v.h);pool[v.type].push(v);}
/* 상어 돌진 예고선 */
const warnT=canvasTex(256,64,(c,w,h)=>{c.fillStyle='rgba(255,60,70,.42)';c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*64+12,14);c.lineTo(i*64+38,32);c.lineTo(i*64+12,50);c.lineTo(i*64+24,50);c.lineTo(i*64+50,32);c.lineTo(i*64+24,14);c.fill();}});warnT.wrapS=T.RepeatWrapping;
const lines=[];for(let i=0;i<4;i++){const t=warnT.clone();t.needsUpdate=true;const m=new T.Mesh(new T.PlaneGeometry(16,1.15),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,opacity:0}));m.position.z=-.8;seaS.add(m);lines.push(m);}
/* 보스 */
let SQ=null,sqH=new T.Group(),strikes=[],cols=[];
function needSquid(){if(SQ)return;SQ=Cr.squid();sqH.add(SQ.o);seaS.add(sqH);for(let i=0;i<4;i++){const s=Cr.strike();s.o.visible=false;seaS.add(s.o);strikes.push(s);const m=new T.Mesh(new T.PlaneGeometry(1.9,30),new T.MeshBasicMaterial({color:'#ff3b52',transparent:true,opacity:0,depthWrite:false,fog:false}));m.position.set(0,-4,-.9);seaS.add(m);cols.push(m);}
  const w=glow('#8f6bff',7,0);seaS.add(w);SQ.whirl=w;}
sqH.visible=false;

/* ---------- 상태 ---------- */
let scr='title',G=null,t=0,last=0,pt=1,shake=0,slow=0,camM='title',camT=0,face='grin',faceT=0,steer=0,side=.55,div=0,slowSt=0,lastDir=0,jp=null,flash=0,fov=45,zoom=0,sunset=0,res=null,kb={l:0,r:0,u:0,d:0},locSuit='basic',locRot=0,hud={},introT=0,squash=0;
const camP=new T.Vector3(4,7,9),camL=new T.Vector3(1.9,6.4,0),wp=new T.Vector3(),wl=new T.Vector3();
const mode=()=>(scr==='play'||scr==='pause'||scr==='clear'||scr==='over'||scr==='buff')?'sea':'isle';

/* ---------- 화면 전환 ---------- */
const SCR=['title','map','locker','grow','shop','set','jump','modal'];
function show(s){scr=s;for(const k of SCR)$(k).classList.toggle('on',k===s||(k==='modal'&&(s==='pause'||s==='clear'||s==='over'||s==='buff'||s==='ending'||s==='lang')));$('hud').classList.toggle('on',s==='play'||s==='pause'||s==='buff');$('modal').classList.toggle('mid',s==='pause'||s==='buff'||s==='lang');money();
  if(s==='title'){camM='title';Snd.music('isle');setRab(null,isleS);hold.rotation.set(0,0,0);title();}
  if(s==='map'){mapUI();}if(s==='locker'){camM='locker';locSuit=SAVE.suit;locRot=0;lockUI();}if(s==='grow'){camM='locker';locRot=0;setRab(null,isleS);growUI();}if(s==='shop')shopUI();if(s==='set')setUI();}
function money(){document.querySelectorAll('.cC').forEach(e=>e.textContent=fmt(SAVE.coins));document.querySelectorAll('.cG').forEach(e=>e.textContent=fmt(SAVE.gems));}
function toast(s){const d=document.createElement('div');d.textContent=s;$('toast').appendChild(d);while($('toast').children.length>(scr==='play'?1:2))$('toast').firstChild.remove();setTimeout(()=>d.remove(),2300);}
function lvInfo(){const l=PD.lvOf(SAVE.xp),a=PD.lvXp(l),b=PD.lvXp(l+1);return{l,p:clamp((SAVE.xp-a)/(b-a),0,1),n:Math.ceil(b-SAVE.xp)};}
const SNDI=on=>`<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5z" fill="currentColor"/>${on?'<path d="M15.3 8.6a5 5 0 010 6.8M18 6a8.6 8.6 0 010 12" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'}</svg>`;
function title(){const v=lvInfo();$('tLv').textContent=L('라빈 Lv.{0}',v.l);$('tXp').style.width=v.p*100+'%';$('tNx').textContent=L('레벨 업까지 {0}m',fmt(v.n));const o=SAVE.stageUnlocked>=4,i=SAVE.stageUnlocked-1;$('bEnd').disabled=!o;$('tBest').textContent=o?(SAVE.bestDepth?L('최고 {0}m',fmt(SAVE.bestDepth)):L('도전해 봐!')):L('3단계 깨면 열림');$('tSt').textContent=SAVE.clearedAll?L('어느 바다로 갈까?'):L('{0}단계 {1}',i+1,L(STAGES[i].name));
  $('bSnd').innerHTML=SNDI(SAVE.sound);$('tSave').textContent=SAVE.cloud.user&&SAVE.cloud.url?L('클라우드 저장: {0}',SAVE.cloud.user):PD.storageOK?'':L('이 화면에서는 저장이 안 돼요');}

/* ---------- 3D 썸네일 ---------- */
/* 미리 그려 둔 그림(art.js)이 있으면 그대로 쓰고, 없으면 그 자리에서 찍음 */
const TH={},ART=window.ART_IMG||{};const ICN=k=>`url(${thumb(k)})`;
function thumb(k){if(ART[k])return ART[k];if(TH[k])return TH[k];const s=new T.Scene();mkL(s);const c=new T.PerspectiveCamera(30,1,.1,100);const g=new T.Group();s.add(g);let un=null;
  const tt=U.uT.value;U.uT.value=1.2;const e={seed:.6,inf:1,face:1,st:1,vx:1,x:0,d:0,t:1};
  if(k.startsWith('suit:')){const r=Rabin.build(k.slice(5),1,1);r.setFace('grin');r.pose('stand',1,.016,{snap:true});g.add(r.root);r.root.position.y=-2.25;g.rotation.y=.25;c.position.set(0,.12,6.6);un=()=>r.dispose();}
  else if(k==='squid'){const q=Cr.squid();for(let i=0;i<8;i++)q.up(1+i*.05,.05,{px:-3,py:4,rage:.6});g.add(q.o);c.position.set(0,1.2,26);}
  else{const q=Cr.make[k]();q.up(e,1.0,.1,{px:0});g.add(q.o);const z={shark:9.6,crab:6.4,statue:7.6,puffer:6.2,jelly:6.6,angler:6.4,lava:6,iceS:5.4,mine:5.4,coin:4.4,gem:5,heart:5,star:5.4,bub:4.6,icec:5,fairy:5.4,chest:5.2,fish:6}[k]||6;c.position.set(0,k==='jelly'||k==='mine'?-.35:k==='chest'?1.6:.1,z);}
  c.lookAt(0,k==='jelly'||k==='mine'?-.35:k==='squid'?1:.05,0);const pr=rd.getPixelRatio();rd.setPixelRatio(1);rd.setSize(192,192,false);rd.setClearColor(0,0);rd.setRenderTarget(null);const ca=document.createElement('canvas');ca.width=ca.height=192;const cc=ca.getContext('2d');
  if(k.startsWith('suit:')||['shark','jelly','puffer','crab','statue','angler','lava','iceS','squid','mine','fish'].includes(k)){const q=cc.createLinearGradient(0,0,0,192);const D={squid:['#3a46b0','#0b1250'],angler:['#3a4bb8','#101a5e'],lava:['#ff9a5a','#6a1c10'],iceS:['#c8f2ff','#4a9fd4']}[k]||['#c4f0ff','#5cc0ee'];q.addColorStop(0,D[0]);q.addColorStop(1,D[1]);cc.fillStyle=q;cc.fillRect(0,0,192,192);}
  rd.setClearColor(0x000000,0);rd.render(s,c);/* 투명 배경 합성 */cc.drawImage(cv,0,0,192,192);rd.setPixelRatio(pr);rd.setSize(W,H,false);U.uT.value=tt;if(un)un();return TH[k]=ca.toDataURL('image/png');}

/* ---------- 지도 ---------- */
const FOE=['jelly','puffer','jelly:pink','crab','shark','statue','angler','lava','iceS','squid'];const st3=n=>`<span class="stars" aria-label="${L('별 {0}개',n)}">${[0,1,2].map(i=>`<i class="ic star ${i<n?'':'off2'}"></i>`).join('')}</span>`;
const LOCK='<svg viewBox="0 0 24 24"><path d="M7.5 11V8a4.5 4.5 0 019 0v3" fill="none" stroke="currentColor" stroke-width="2.8"/><rect x="4.5" y="10.5" width="15" height="10.5" rx="3.2" fill="currentColor"/></svg>';
const BG=[['#c4f0ff','#5cc0ee'],['#b9ecff','#46aee6'],['#ffd9e2','#ff9db4'],['#c8f4d8','#4fb98c'],['#bfe0f5','#4b87b8'],['#cdd3ff','#6b78d2'],['#8591e8','#2a3590'],['#ffc08a','#c8431c'],['#e6faff','#7cc6ea'],['#7f8ae0','#1a2370']];
/* 구역마다 다른 바다 풍경 그림자 */
const DECO=['<circle cx="70" cy="22" r="13"/><circle cx="38" cy="48" r="8"/><circle cx="78" cy="70" r="6"/><circle cx="52" cy="92" r="11"/><circle cx="26" cy="104" r="5"/>',
 '<path d="M18 34c12-12 32-12 42 0l12-9v18l-12-9c-10 12-30 12-42 0zM42 74c9-9 24-9 32 0l10-7v14l-10-7c-8 9-23 9-32 0zM12 104c8-8 20-8 27 0l9-6v12l-9-6c-7 8-19 8-27 0z"/>',
 '<path d="M56 120V62M56 96C56 80 34 82 34 62V44M56 78c0-16 24-14 24-34V24M34 62c-8 0-14-4-14-14V38M80 44c8 0 12-6 12-14" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>',
 '<path d="M30 122c16-22-10-38 4-60S22 24 38 2M66 122c-14-20 12-34-2-56s12-32 0-50M88 122c8-18-8-26 0-44" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>',
 '<path d="M6 82h92l-14 30H22zM50 78V12l36 48H56v18zM44 20v44H16z"/>',
 '<path d="M14 118V46H8V36h34v10h-6v72zM62 118V70l8-8 6 6 8-10v60h8v6H54v-6zM56 28h38v10H56z"/>',
 '<path d="M100 0c-24 10-14 28-32 38s-8 26-26 34 0 26-18 48h76z"/><circle cx="22" cy="30" r="6"/><circle cx="12" cy="66" r="4"/>',
 '<path d="M34 120l12-44h26l14 44z"/><circle cx="58" cy="58" r="14"/><circle cx="74" cy="36" r="11"/><circle cx="54" cy="20" r="8"/><circle cx="76" cy="10" r="6"/>',
 '<path d="M52 118L36 60 56 14l20 44zM22 118L12 84l14-26 12 24zM84 118l-8-30 14-22 12 24-6 28z"/>',
 '<path d="M96 120C70 96 100 74 74 54S30 58 34 34 62 12 60 26M44 122c-6-22 10-26-2-42" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/>'];
function mapUI(){const u=SAVE.stageUnlocked,h=142,Y0=52,n=STAGES.length,HH=h*n+Y0+16,X=i=>i%2?80:20;let s=`<div class="mp" style="min-height:${HH}px">${DECO.map((d,i)=>`<svg class="dc ${i%2?'l':'r'}" style="top:${Y0+i*h-12}px" viewBox="0 0 100 120" fill="currentColor">${d}</svg>`).join('')}`;
  const way=(c,o)=>`<path d="M${X(0)} ${Y0+50} ${STAGES.slice(1).map((_,i)=>{const y=Y0+50+(i+1)*h;return`C${X(i)} ${y-h*.45} ${X(i+1)} ${y-h*.55} ${X(i+1)} ${y}`;}).join(' ')}" fill="none" stroke="${c}" stroke-width="11" stroke-dasharray=".1 28" stroke-dashoffset="${o}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
  s+=`<svg class="way" viewBox="0 0 100 ${HH}" preserveAspectRatio="none">${way('#ffffff',0)}${way('#f5403c',14)}</svg>`;
  STAGES.forEach((q,i)=>{const open=i<u,cur=i===u-1&&!SAVE.stars[i],r=PD.suit(q.rec);s+=`<button class="nd ${i%2?'r':'l'} ${open?'':'lock'} ${cur?'cur':''}" style="top:${Y0+i*h}px" data-i="${i}" ${open?'':'disabled'}>${cur?`<img class="me" alt="" src="${thumb('face:joy')}">`:''}<span class="fc"><span class="pt" style="background:linear-gradient(${BG[i]})"><img alt="" src="${thumb(FOE[i])}"></span>${open?'':`<span class="bd">${LOCK}</span>`}</span><span class="tx"><b>${i+1}. ${L(q.name)}</b><small>${fmt(q.d0)}~${fmt(q.d1)}m<span class="dif" aria-label="${L('난이도 {0}',q.lv)}">${[1,2,3,4,5].map(k=>`<i class="${k<=q.lv?'a':''}"></i>`).join('')}</span></small>${open?(SAVE.stars[i]?st3(SAVE.stars[i]):`<small><img alt="" src="${thumb('suit:'+r.id)}">${L('{0} 추천',L(r.name))}</small>`):''}</span></button>`;});
  $('mapB').innerHTML=s+'</div>';$('mapB').querySelectorAll('.nd').forEach(b=>b.onclick=()=>{Snd.tap();startJump({stage:+b.dataset.i});});$('mapB').scrollTop=Math.max(0,(u-1)*h-200);icons();}
/* ---------- 라커룸 ---------- */
const nxt=(a,b)=>{let i=0;while(i<b.length&&a[i]===b[i])i++;return b.slice(b.lastIndexOf(' ',i)+1);};/* 앞뒤가 같은 말은 빼고 */
const PR=(g,c)=>`<i class="ic ${g?'gem':'coin'}"></i>${fmt(g||c)}`;
function lockUI(){$('lkS').innerHTML=PD.SUITS.map(s=>{const l=SAVE.suits[s.id],ok=!s.need||SAVE.stageUnlocked>s.need||(s.need===10&&SAVE.clearedAll);return`<button data-s="${s.id}" aria-label="${L(s.name)}" class="${s.id===locSuit?'on':''} ${l?'':'no'}"><img alt="" src="${thumb('suit:'+s.id)}"><em>${l?`Lv.${l}`:ok?PR(s.cost.g,s.cost.c):LOCK+L('잠김')}</em></button>`;}).join('');
  $('lkS').querySelectorAll('button').forEach(b=>b.onclick=()=>{Snd.tap();locSuit=b.dataset.s;const x=$('lkS').scrollLeft;lockUI();$('lkS').scrollLeft=x;});
  const s=PD.suit(locSuit),lv=SAVE.suits[s.id]||0,eq=SAVE.suit===s.id;setRab(locSuit,isleS);
  let b='';const ok=!s.need||SAVE.stageUnlocked>s.need||(s.need===10&&SAVE.clearedAll);
  if(!lv){const g=s.cost.g,c=s.cost.c,can=ok&&(g?SAVE.gems>=g:SAVE.coins>=c),nd=g?g-SAVE.gems:c-SAVE.coins;b=ok?`<button class="btn go" id="lkB" ${can?'':'disabled'}>${can?L('{0} 사기',PR(g,c)):PR(g,c)}</button>${can?'':`<p style="text-align:center;color:var(--mut);margin-top:9px;line-height:1.3">${L(g?'다이아 {0}개만 더 모으면 돼요':'코인 {0}개만 더 모으면 돼요',fmt(nd))}</p>`}`:`<button class="btn" disabled>${L('{0}단계를 깨면 살 수 있어요',s.need)}</button>`;}
  else{const up=lv<s.max,c=PD.upCost(s,lv);b=`<div class="two">${eq?`<button class="btn" disabled>${L('입고 있어요')}</button>`:`<button class="btn sky" id="lkE">${L('입기')}</button>`}${up?`<button class="btn go sz" id="lkU" ${SAVE.coins>=c?'':'disabled'}>${L('강화')}${PR(0,c)}</button>`:`<button class="btn" disabled>${L('최고 단계')}</button>`}</div>`;}
  $('lkI').innerHTML=`<div class="sn"><h3>${L(s.name)}</h3><div class="pips" aria-label="${L('강화 {0}단계',lv)}">${[1,2,3,4,5].map(i=>`<i class="${i<=lv?'a':''}"></i>`).join('')}</div></div><div class="pc"><div><span class="p">${L('장점')}</span><p>${L(s.pro)}</p></div><div><span class="c">${L('단점')}</span><p>${L(s.con)}</p></div><div><span class="f">${L('효과')}</span><p>${PD.suitText(s.id,lv||1)}${lv&&lv<s.max?` (${L('강화하면 {0}',nxt(PD.suitText(s.id,lv),PD.suitText(s.id,lv+1)))})`:''}</p></div></div>${b}`;
  const B=$('lkB'),E=$('lkE'),Q=$('lkU');if(B)B.onclick=()=>{if(s.cost.g)SAVE.gems-=s.cost.g;else SAVE.coins-=s.cost.c;SAVE.suits[s.id]=1;SAVE.suit=s.id;Snd.lvup();happy();PD.persist();money();lockUI();toast(L('{0} 획득!',L(s.name)));};if(E)E.onclick=()=>{SAVE.suit=s.id;Snd.buy();happy();PD.persist();lockUI();};if(Q)Q.onclick=()=>{SAVE.coins-=PD.upCost(s,lv);SAVE.suits[s.id]++;Snd.lvup();happy();PD.persist();money();setRab(locSuit,isleS,true);lockUI();};}
function happy(){faceT=1.6;face='joy';const p=hold.position;PI.burst(26,()=>({x:p.x,y:p.y+.8,z:p.z+.3,vx:rr(-3,3),vy:rr(1,5),vz:rr(-1,2),col:['#ffe45c','#7fe3ff','#ff8fb0','#fff'][R()*4|0],size:rr(.16,.34),life:rr(.6,1.1),kind:2,grav:-5}));}
function growUI(){const v=lvInfo();$('grI').innerHTML=`<div class="sn"><h3>${L('라빈 Lv.{0}',v.l)}</h3><span>${L('누적 {0}m 다이빙',fmt(SAVE.xp))}</span></div><span class="xp" style="margin-bottom:8px"><i style="width:${v.p*100}%"></i></span><p style="color:var(--mut);margin-bottom:12px;line-height:1.4">${L('{0}m만 더 가면 레벨 업! 지금 하트 {1}개, 이동 +{2}%',fmt(v.n),PD.maxHp(v.l),Math.min(15,v.l-1))}</p>${PD.PERKS.map(p=>`<div class="pk ${v.l>=p.lv?'a':''}"><em>Lv.${p.lv}</em><b>${L(p.name)}</b><small>${L(p.d)}</small></div>`).join('')}`;}
function shopUI(){const ic={fin:'prop:fin',oxy:'prop:tank',mag:'prop:magnet'};$('shB').innerHTML=PD.UPG.map(u=>{const l=SAVE.up[u.id],c=u.cost(l);return`<section class="card up"><span class="pi"><img alt="" src="${thumb(ic[u.id])}"></span><div class="sn"><h3>${L(u.name)}</h3><div class="pips" aria-label="${L('강화 {0}단계',l)}">${[1,2,3,4,5].map(i=>`<i class="${i<=l?'a':''}"></i>`).join('')}</div></div><p style="margin:0">${L(u.d)}</p>${l<u.max?`<button class="btn go sz" data-u="${u.id}" ${SAVE.coins>=c?'':'disabled'}>${L('강화')}${PR(0,c)}</button>`:`<button class="btn" disabled>${L('최고 단계')}</button>`}</section>`;}).join('')+`<div class="talk"><img alt="" src="${thumb('face:joy')}"><p>${L('한 번 강화한 장비는 어떤 수트를 입어도 같이 써져!')}</p></div>`;$('shB').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const u=PD.UPG.find(q=>q.id===b.dataset.u);SAVE.coins-=u.cost(SAVE.up[u.id]);SAVE.up[u.id]++;Snd.buy();PD.persist();money();shopUI();});}
/* ---------- 설정, 클라우드 ---------- */
let busy=false,lastC=0;async function api(a,x){const c=SAVE.cloud;if(!c.url||!c.user||!c.pin)return{ok:false,err:L('닉네임, PIN, 서버 주소를 먼저 입력해 주세요')};try{const r=await fetch(c.url,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(Object.assign({action:a,user:c.user,pin:c.pin},x||{}))});return await r.json();}catch(e){return{ok:false,err:L('서버에 연결하지 못했어요')};}}
const cSave=()=>api('save',{data:PD.exportData(),bestDepth:SAVE.bestDepth,level:PD.lvOf(SAVE.xp)});
PD.onPersist=()=>{if(!SAVE.cloud.url||!SAVE.cloud.user||Date.now()-lastC<25000)return;lastC=Date.now();cSave();};
const SENS=['느리게','보통','빠르게','아주 빠르게'];
/* 고르기 단추 묶음: id, 이름들, 지금 값, 골랐을 때 */
function seg(id,names,cur,f){const e=$(id);e.innerHTML=names.map((n,i)=>`<button data-n="${i}" class="${i===cur?'on':''}">${n}</button>`).join('');e.querySelectorAll('button').forEach(b=>b.onclick=()=>{f(+b.dataset.n);Snd.tap();PD.persistLocal();seg(id,names,+b.dataset.n,f);});}
const sensUI=id=>seg(id||'sensB',SENS.map(n=>L(n)),SAVE.sens,i=>SAVE.sens=i);
const freeUI=()=>seg('freeB',[L('상하좌우'),L('좌우만')],SAVE.free?0:1,i=>SAVE.free=!i);
/* ---------- 언어 ---------- */
const LG=I18N.langs.map(l=>l[0]);
function setLang(l,save){PD.lang=l;if(save){SAVE.lang=l;PD.persistLocal();}document.documentElement.lang=I18N.html[l];document.title=L('퐁당! 라빈의 3000m 다이빙');
  document.querySelectorAll('[data-t]').forEach(e=>{if(!e.dataset.k)e.dataset.k=e.textContent;e.textContent=L(e.dataset.k);});document.querySelectorAll('[data-ta]').forEach(e=>{if(!e.dataset.ka)e.dataset.ka=e.getAttribute('aria-label');e.setAttribute('aria-label',L(e.dataset.ka));});
  $('logoI').src=l==='ko'?LOGO_KO:`logo-${l}.webp?v=7`;$('logoI').alt=L('퐁당!');}
const langUI=()=>seg('langB',I18N.langs.map(l=>`<span lang="${I18N.html[l[0]]}">${l[1]}</span>`),LG.indexOf(PD.lang),i=>{setLang(LG[i],1);sensUI();freeUI();$('svN').textContent=svNote();});
function langPick(){show('lang');pan(`<h2>${L('언어')}</h2><div class="lgs">${I18N.langs.map(l=>`<button class="btn ${l[0]===PD.lang?'go sz':''}" data-l="${l[0]}" lang="${I18N.html[l[0]]}">${l[1]}</button>`).join('')}</div>`);$('pan').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{Snd.tap();setLang(b.dataset.l,1);show('title');});}
const svNote=()=>PD.storageOK?L('이 기기에 자동으로 저장되고 있어요.'):L('이 화면에서는 저장이 안 돼요. 다른 브라우저로 열어 주세요.');
function setUI(){langUI();sensUI();freeUI();$('svN').textContent=svNote();$('iU').value=SAVE.cloud.user;$('iP').value=SAVE.cloud.pin;$('iS').value=SAVE.cloud.url;}
const readC=()=>{SAVE.cloud.user=$('iU').value.trim();SAVE.cloud.pin=$('iP').value.trim();SAVE.cloud.url=$('iS').value.trim();PD.persistLocal();};for(const k of['iU','iP','iS'])$(k).onchange=readC;
$('bCs').onclick=async()=>{readC();if(busy)return;busy=true;toast(L('저장하는 중'));const r=await cSave();busy=false;toast(r.ok?L('클라우드에 저장했어요'):r.err||L('저장하지 못했어요'));};
$('bCl').onclick=async()=>{readC();if(busy)return;busy=true;toast(L('불러오는 중'));const r=await api('load');busy=false;if(r.ok&&r.data){PD.applyData(r.data);money();toast(L('불러왔어요! 이어서 모험하자'));}else toast(r.err||L('저장된 기록이 없어요'));};
$('bRk').onclick=async()=>{readC();const r=await api('top');const e=$('rank');e.textContent='';if(!r.ok){const p=document.createElement('p');p.textContent=r.err||L('순위를 불러오지 못했어요');e.appendChild(p);return;}const tb=document.createElement('table');(r.list||[]).slice(0,10).forEach((q,i)=>{const tr=tb.insertRow();tr.insertCell().textContent=L('{0}위',i+1);tr.insertCell().textContent=String(q.user).slice(0,12);tr.insertCell().textContent=fmt(q.bestDepth)+'m · Lv.'+(q.level|0);});e.appendChild(tb);if(!(r.list||[]).length)e.textContent=L('아직 기록이 없어요. 1등에 도전!');};
let wipe=0;$('bWipe').onclick=()=>{if(!wipe){wipe=1;$('bWipe').textContent=L('정말 지울까요? 한 번 더 누르면 지워요');setTimeout(()=>{wipe=0;$('bWipe').textContent=L('기록 지우기');},4000);return;}PD.wipe();PD.persist=PD.persistLocal=()=>{};location.reload();};

/* ---------- 버튼 ---------- */
const on=(id,f)=>$(id).onclick=()=>{Snd.init();Snd.tap();f();};
on('bGo',()=>show('map'));on('bEnd',()=>startJump({endless:true}));on('bLock',()=>show('locker'));on('bShop',()=>show('shop'));on('bSet',()=>show('set'));on('bGrow',()=>show('grow'));on('bLang',langPick);on('bSnd',()=>{Snd.setSound(!SAVE.sound);title();});on('bJb',()=>show(jp&&jp.o.endless?'title':'map'));on('bPause',()=>pause());
document.querySelectorAll('.bk').forEach(b=>{b.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 4.5L7.5 12l7.5 7.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';b.onclick=()=>{Snd.tap();show('title');};});
$('bJump').onpointerdown=e=>{e.preventDefault();doJump();};

/* ================= 점프 장면 ================= */
function startJump(o){show('jump');$('jump').classList.remove('fly');$('judge').className='';camM='jump';setRab(null,isleS);rab.fins(false);sunset=o.endless?1:0;const s=STAGES[o.stage||0],fx=PD.fx(SAVE.suit,SAVE.suits[SAVE.suit]||1,SAVE.up,PD.lvOf(SAVE.xp));
  $('jN').textContent=o.endless?L('무한 모드'):L('{0}단계, {1}m에서 {2}m까지',o.stage+1,fmt(s.d0),fmt(s.d1));$('jT').textContent=o.endless?L('끝없는 해구'):L(s.name);$('jP').textContent=o.endless?L('1000m마다 새로운 힘을 고르자!'):L(s.tip);jp={o,ph:'gauge',t:0,fx,pos:0};document.querySelector('.zp').style.width=fx.pz*100+'%';document.querySelector('.zg').style.width='30%';Snd.music('isle');}
function doJump(){if(!jp||jp.ph!=='gauge'||scr!=='jump')return;Snd.init();const a=Math.abs(jp.pos);jp.j=a<jp.fx.pz?'PERFECT!':a<.30?'GOOD!':'점프!';jp.ph='fly';jp.t=0;$('judge').textContent=jp.j==='점프!'?L('점프!'):jp.j;$('judge').className='on';$('jump').classList.add('fly');Snd.jump();if(jp.j==='PERFECT!'){Snd.perfect();slow=.25;}else if(jp.j==='GOOD!')Snd.good();}
function jumpStep(dt){jp.t+=dt;const p=hold.position;
  if(jp.ph==='gauge'){jp.pos=S(jp.t*3.3);$('gzN').style.left=(50+jp.pos*48)+'%';p.set(2.75,FY0,0);hold.scale.setScalar(.54);hold.rotation.set(0,.55,0);rab.pose('ready',t,dt);rab.setFace('grin');isle.board.rotation.z=-.05*(.5+.5*S(t*7.4));}
  else{const u=jp.t/1.55,y0=FY0;isle.board.rotation.z=.16*Math.exp(-jp.t*3)*S(jp.t*26);if(u<1){p.set(2.75+u*3.1,y0+4.9*Math.sin(Math.min(1,u*1.0)*Math.PI*.62)-10.9*u*u*u,0+u*1.6);const fl=smooth(.10,.62,u);hold.rotation.set(0,.35,0);const a=lerp(.35,-1.15,smooth(.35,1,u));rab.setFace(jp.j==='PERFECT!'?'joy':'grin');
      rab.pose('fly',t,dt,{ax:.75*(1-u*.4),ay:a,az:.6,fz:1,fy:.12,fx:.2,roll:-.25,rate:12});hold.rotation.z=-TAU*fl;if(R()<.6)PI.add({x:p.x+rr(-.3,.3),y:p.y+rr(-.3,.6),z:p.z,col:jp.j==='PERFECT!'?'#ffe45c':'#fff',size:rr(.14,.3),life:.6,kind:2});}
    else if(!jp.spl){jp.spl=1;hold.visible=false;Snd.splash();shake=.6;for(let i=0;i<90;i++){const a=R()*TAU,q=rr(.4,2.4);PI.add({x:p.x+C(a)*q*.4,y:.15,z:p.z+S(a)*q*.4,vx:C(a)*q*1.6,vz:S(a)*q*1.6,vy:rr(3,10.5),col:R()<.6?'#ffffff':'#a8ecff',size:rr(.16,.55),life:rr(.6,1.2),kind:0,grav:-15,drag:.2});}}
    if(u>1.30){flash=1;enterSea();}}}
/* ================= 바다 진입 ================= */
function enterSea(){hold.visible=true;hold.rotation.set(0,0,0);const o=jp.o;G=Core.newRun(o);PD._G=G;res=null;for(const v of live.values())putV(v);live.clear();for(const g of ghosts)putV(g.v);ghosts.length=0;
  if(jp.j==='PERFECT!'){G.boost=3;G.x2=10;G.coins+=20;G.fever=40;setTimeout(()=>toast(L('퍼펙트 입수! 10초 동안 코인 2배')),500);}else if(jp.j==='GOOD!'){G.boost=1.6;G.coins+=8;}
  show('play');setRab(null,seaS);rab.fins(true);hold.scale.setScalar(.72);introT=1.55;steer=0;sq0=0;hud={};camM='sea';sqH.visible=false;strikes.forEach(s=>s.o.visible=false);cols.forEach(c=>c.material.opacity=0);const st=Core.stageOf(G);sea.set(st.biome);seaLook(1);if(st.boss||o.endless)needSquid();$('fl').innerHTML='';
  Snd.music(st.lava?'night':'day');for(let i=0;i<60;i++)PF.add({x:rr(-3,3),y:PY+rr(-3,3),z:rr(-2,3),vx:rr(-1,1),vy:rr(2,7),col:'#e8fbff',size:rr(.1,.55),life:rr(.7,1.7),kind:1,drag:1});
  if(!SAVE.seen.tut&&!o.endless){SAVE.seen.tut=1;SAVE.seen.free=1;setTimeout(()=>toast(L('손가락을 대고 상하좌우로 끌어 봐!')),1700);setTimeout(()=>toast(L('아래로 가면 빨라지고, 위로 가면 천천히!')),4600);SAVE.seen.pw=1;setTimeout(()=>toast(L('몬스터를 피하면 튕기기 힘이 모여!')),7800);}
  else if(!SAVE.seen.free&&SAVE.free){SAVE.seen.free=1;setTimeout(()=>toast(L('이제 위아래로도 움직일 수 있어!')),1700);setTimeout(()=>toast(L('아래로 가면 빨라지고, 위로 가면 천천히!')),4600);}
  else if(!SAVE.seen.pw){SAVE.seen.pw=1;setTimeout(()=>toast(L('몬스터를 피하면 튕기기 힘이 모여!')),1700);}
  else if(G.assist)setTimeout(()=>toast(L('도움 모드: 보호막을 갖고 시작해요')),1500);}
let sq0=0;
/* 구역 색, 빛 */
const cA=new T.Color(),cB=new T.Color(),LAV=new T.Color('#ff7a3a');
function seaLook(k){const st=Core.stageOf(G);if(sea.bio!==st.biome)sea.set(st.biome);const n=G.nightT,dk=st.dark?1:0,u=sea.bg.material.uniforms;const pr=G.endless?0:clamp((G.depth-st.d0)/(st.d1-st.d0),0,1);
  cA.set(st.top);cB.set(st.bot);if(!G.endless&&G.stage<9){cA.lerp(new T.Color(STAGES[G.stage+1].top),pr*.35);cB.lerp(new T.Color(STAGES[G.stage+1].bot),pr*.35);}u.a.value.lerp(cA,k);u.b.value.lerp(cB,k);const dl=clamp(1-(G.endless?G.depth%2700:G.depth)/2600,0,1);u.ray.value=lerp(u.ray.value,(st.biome==='ice'?.45:dl*.75+.06)*(1-n)*(dk?0.1:1),k);u.lava.value=lerp(u.lava.value,n,k);u.star.value=lerp(u.star.value,dk?1:(G.depth>2200&&!st.lava&&st.biome!=='ice'?.35:0),k);
  const mid=cB.clone().lerp(cA,.42);if(n>0)mid.lerp(new T.Color('#7a1d0c'),n*.8);seaS.fog.color.lerp(mid,k);const bf=G.boss&&G.boss.on;seaS.fog.near=lerp(seaS.fog.near,bf?29:dk?19:23,k);seaS.fog.far=lerp(seaS.fog.far,bf?58:dk?38:54,k);
  Ls.h.color.lerp(new T.Color(st.top).lerp(new T.Color('#fff'),.72).lerp(LAV,n*.45),k);Ls.h.groundColor.lerp(new T.Color(st.bot).lerp(new T.Color('#9fc4e8'),.35),k);Ls.h.intensity=lerp(Ls.h.intensity,dk?1.05:1.75,k);Ls.d.intensity=lerp(Ls.d.intensity,dk?.85:2.2-.5*n,k);Ls.d.color.lerp(new T.Color('#fff3da').lerp(new T.Color('#ffb27a'),n),k);
  const bo=G.boss&&G.boss.on&&sqH.visible;uL.intensity=lerp(uL.intensity,bo?72:n*150,k);if(bo){uL.position.set(sqH.position.x*.6,sqH.position.y+4,5.5);uL.color.lerp(new T.Color(G.boss.phase>1?'#ff8f9a':'#ffd9d0'),k);}else{uL.position.set(0,-13,4);uL.color.set('#ff5a1f');}lamp.intensity=lerp(lamp.intensity,dk?14:0,k);U.uCaus.value=lerp(U.uCaus.value,(1-n)*(dk?.05:.25+.65*dl),k);U.uRimCol.value.lerp(new T.Color(n>.5?'#ffb27a':dk?'#8fb4ff':'#b8f0ff'),k);U.uRim.value=lerp(U.uRim.value,dk?1.6:1,k);sea.snowM.uniforms.c.value.lerp(new T.Color(n>.5?'#ffb060':'#dff6ff'),k);}

/* ---------- 이벤트 처리 ---------- */
const Y=e=>PY-(e.d-G.s)*K;let RY=PY;/* 라빈의 화면 높이 */
function ft(x,y,s,c){const v=new T.Vector3(x,y,0).project(cam),d=document.createElement('div');d.className='ft';d.textContent=s;d.style.left=(v.x*.5+.5)*W+'px';d.style.top=(-v.y*.5+.5)*H+'px';if(c)d.style.color=c;$('fl').appendChild(d);while($('fl').children.length>12)$('fl').firstChild.remove();setTimeout(()=>d.remove(),850);}
const spark=(x,y,n,cs,o)=>PF.burst(n,()=>{const a=R()*TAU,q=rr(1.5,5.5);return Object.assign({x,y,z:.6,vx:C(a)*q,vy:S(a)*q,vz:rr(-.5,2),col:cs[R()*cs.length|0],size:rr(.14,.36),life:rr(.35,.8),kind:2,drag:2.4},o||{});});
const ring=(x,y,c,s)=>PF.add({x,y,z:.5,col:c,size:s||.6,grow:9,life:.38,kind:3,drag:0,fix:1});
function setF(f,s){face=f;faceT=s;}
const WHY={o2:'숨이 차! 공기방울을 찾아!',heat:'앗 뜨거워! 얼음 결정을 찾아!'};
function ev(e){const x=e.x||0,y=e.d!=null?Y(e):RY;switch(e.t){
  case'coin':Snd.coin(G.combo);if(hud.cf==null||t-hud.cf>.12){hud.cf=t;ft(x,y,'+'+Math.max(1,e.n),'#ffe45c');}spark(x,y,4,['#ffe45c','#fff'],{life:.35,size:.2});break;
  case'gem':Snd.gem();ft(x,y,L('다이아 +{0}',e.n),'#a8f0ff');spark(x,y,14,['#a8f0ff','#fff','#4fd0ff']);setF('wow',.7);break;
  case'bub':Snd.bub();ft(x,y,L('산소!'),'#c8f6ff');PF.burst(14,()=>({x:x+rr(-.5,.5),y:y+rr(-.5,.5),z:.5,vx:rr(-1.5,1.5),vy:rr(1,4),col:'#d8f8ff',size:rr(.1,.35),life:rr(.5,1.1),kind:1}));setF('puff',1);break;
  case'ice':Snd.ice();ft(x,y,L('시원해!'),'#d8f8ff');spark(x,y,16,['#fff','#a8ecff']);setF('joy',.8);break;
  case'heart':Snd.heart();ft(x,y,L('하트!'),'#ff9db0');spark(x,y,16,['#ff7a90','#ffd0da']);setF('joy',.9);hud.hp=-1;break;
  case'star':Snd.star();toast(L('불가사리 친구와 무적 돌진!'));spark(x,y,26,['#ffe45c','#ff9a2e','#fff']);setF('joy',2);break;
  case'fairy':Snd.star();toast(L('물방울 요정이 아이템을 모아 줘!'));spark(x,y,18,['#8fe6ff','#fff']);setF('joy',1);break;
  case'chest':Snd.chest();ft(x,y,L('보물! 코인 +{0}',e.n),'#ffe45c');spark(x,y,30,['#ffe45c','#fff','#ffb01f']);setF('wow',1);break;
  case'swing':Snd.swing();rab.twirl();ringM.material.opacity=.9;ringM.userData.s=.8;break;
  case'parry':case'reflect':Snd.parry();slow=.07;shake=Math.max(shake,.22);ring(x,y,'#dffaff',1);spark(x,y,20,['#fff','#8fe9ff','#ffe45c']);ft(x,y,e.t==='reflect'?L('되돌리기!'):L('튕겼다!'),'#8ff2ff');setF('brave',.8);break;
  case'kill':{const v=live.get(e.id);if(v&&e.how!=='bump'){live.delete(e.id);const s=x>=G.px?1:-1;ghosts.push({v,t:.75,vx:s*rr(5,10),vy:rr(3,8),vz:rr(5,12),r:rr(8,16)*s,seed:R()*6});if(e.how!=='parry'){Snd.kill();spark(x,y,12,['#fff','#ffe45c']);}}break;}
  case'ready':Snd.ready();ft(G.px,RY+1.6,L('튕기기 준비!'),'#ffe45c');ring(G.px,RY,'#ffe45c',1);spark(G.px,RY,16,['#ffe45c','#fff']);if((SAVE.seen.rd||0)<3&&!(G.boss&&G.boss.on)){SAVE.seen.rd=(SAVE.seen.rd||0)+1;toast(L('튕기기 {0}번! 부딪히기 직전에 톡!',e.n));}break;
  case'spent':ring(G.px,RY,'#8fdcf8',.8);break;
  case'near':Snd.near();ft(x,y,L('아슬아슬!'),'#fff');break;
  case'shield':Snd.shield();ring(G.px,RY,'#c8f6ff',1);toast(L('보호막이 지켜 줬어!'));PF.burst(24,()=>({x:G.px,y:RY,z:.6,vx:rr(-5,5),vy:rr(-5,5),col:'#d8f8ff',size:rr(.1,.4),life:.7,kind:1}));break;case'shieldup':Snd.shieldup();break;
  case'hurt':Snd.hurt();shake=.75;slow=.08;setF('hurt',1.0);spark(G.px,RY,18,['#ff7a8a','#fff']);$('vig').className='';$('vig').style.opacity=1;setTimeout(()=>$('vig').style.opacity=0,260);if(WHY[e.why])toast(L(WHY[e.why]));if(navigator.vibrate)try{navigator.vibrate(70);}catch(_){}break;
  case'revive':Snd.lvup();toast(L('한 번 더! 다시 일어났어!'));flash=.6;setF('brave',2);break;
  case'dead':Snd.over();Snd.music('off');setF('hurt',9);setTimeout(()=>{if(G&&G.state==='dead')finish();},1700);break;
  case'fever':Snd.fever();flash=.5;toast(L('피버! 무적 + 코인 3배'));setF('brave',G.fx.feverT);break;case'feverend':break;
  case'warn':Snd.warn();break;case'dash':Snd.dash();break;
  case'night':Snd.night();toast(L('용암의 밤! 뜨겁지만 코인 2배'));Snd.music('night');setF('hot',1.6);break;case'lavazone':Snd.night();toast(L('용암 지대! 얼음 결정으로 식히자'));break;case'day':Snd.good();toast(L('다시 시원해졌어!'));if(!G.boss||!G.boss.on)Snd.music('day');break;
  case'o2low':Snd.low();toast(L('산소가 부족해!'));setF('puff',2);break;
  case'biome':toast(L('{0} 구역!',L(STAGES[e.i].name)));flash=.35;break;
  case'bossintro':needSquid();sqH.visible=true;sq0=0;Snd.music('boss');Snd.roar();shake=1;$('warn').className='on';$('warn').firstChild.textContent=L('경고!');$('warn').lastChild.textContent=L(e.mini?'오징어가 길을 막았다!':'대왕오징어 등장!');setTimeout(()=>$('warn').className='',2500);setF('worry',2.4);break;
  case'bossphase':Snd.roar();shake=1.1;flash=.35;toast(L(e.ph===2?'대왕오징어가 화났다! 연속 공격 조심':'마지막 힘! 소용돌이를 조심해'));setF('worry',1.5);break;
  case'bosshit':Snd.bosshit();SQ.hit();shake=Math.max(shake,.35);ft(sqH.position.x*.8,sqH.position.y+3,L(e.how==='dodge'?'피했다! -{0}':e.how==='star'?'돌진! -{0}':'명중! -{0}',e.n),'#ffb0c0');spark(sqH.position.x,sqH.position.y+2,14,['#ff8fb0','#fff','#ffe45c'],{z:-2});break;
  case'bossdown':Snd.goal();shake=1.3;flash=.9;slow=.5;toast(L(e.mini?'오징어를 물리쳤다! 다이아 +8':'대왕오징어를 이겼다!'));setF('joy',4);if(e.mini)setTimeout(()=>{if(G&&!G.boss)Snd.music('day');},3200);break;
  case'tele':Snd.warn();if(e.k==='suck')toast(L('소용돌이! 가장자리로 버텨!'));break;case'slam':Snd.slam();shake=Math.max(shake,.6);break;case'inkshot':Snd.ink();break;
  case'goal':Snd.goal();Snd.music('isle');setF('joy',9);flash=.4;toast(L('도착!'));ring(0,RY,'#ffe45c',2);setTimeout(()=>{if(G&&G.state==='goal')finish();},2500);break;
  case'buff':buffUI(e.list);break;}}

/* ---------- 결과 창 ---------- */
const pan=(h)=>{$('pan').innerHTML=h;icons();};
function rew(r){const v=lvInfo();return`<div class="rw"><span><i class="ic coin"></i>+${fmt(r.coins)}</span><span><i class="ic gem"></i>+${r.gems}</span><span>${L('경험치 +{0}m',fmt(r.xp))}</span></div><div class="lvb"><b>Lv.${v.l}</b><span class="xp"><i style="width:${v.p*100}%"></i></span></div>${r.lvGem?`<div class="note"><b>${L('레벨 업! Lv.{0}에서 Lv.{1}',r.lv0,r.lv1)}</b> (${L('다이아 +{0}',r.lvGem)})${PD.PERKS.filter(p=>p.lv>r.lv0&&p.lv<=r.lv1).map(p=>`<br>${L('새 능력 {0}: {1}',`<b>${L(p.name)}</b>`,L(p.d))}`).join('')}</div>`:''}`;}
const sc3=r=>`<div class="sc3">${[[1,L('도착')],[r.coinRate>=.6,r.coinRate>=.6?L('코인 60%'):L('코인 {0}/60%',Math.round(r.coinRate*100))],[!G.hits,G.hits?L('{0}번 부딪힘',G.hits):L('안 부딪히기')]].map(q=>`<div class="${q[0]?'on':''}"><i class="ic star"></i><span>${q[1]}</span></div>`).join('')}</div>`;
const iga=w=>(w.charCodeAt(w.length-1)-0xAC00)%28?'이':'가';/* 받침에 맞는 조사 */
const tipb=(k,h)=>`<div class="tipb"><img class="${k[0]}" alt="" src="${thumb(k)}"><p>${h}</p></div>`;
function finish(){if(res)return;res=Core.settle(G,SAVE);const o=jp.o,r=res;PD.persist();if(r.lvGem)setTimeout(()=>Snd.lvup(),700);
  if(r.clear){if(G.stage===9){ending(r);return;}show('clear');camM='win';pan(`<h2>${L('{0} 클리어!',L(STAGES[G.stage].name))}</h2>${sc3(r)}${rew(r)}${r.newSuit&&r.newSuit.length?`<div class="note">${L('라커룸에 새 수트가 들어왔어요: {0}',r.newSuit.map(n=>L(n)).join(', '))}</div>`:''}<button class="btn go" id="mN">${L('다음 바다로!')}</button><div class="two"><button class="btn line" id="mR">${L('다시 하기')}</button><button class="btn sky" id="mL">${L('라커룸')}</button></div>`);
    btn('mN',()=>startJump({stage:G.stage+1}));btn('mR',()=>startJump(o));btn('mL',()=>show('locker'));}
  else{show('over');camM='win';const st=STAGES[G.stage];pan(G.endless?`<h2>${L(r.rec?'신기록!':'멋진 도전!')}</h2><p style="font-size:40px;color:var(--navy);line-height:1.1">${fmt(G.depth)}m</p><p>${L('최고 기록 {0}m',fmt(SAVE.bestDepth))}</p>${rew(r)}<button class="btn go" id="mR">${L('다시 도전!')}</button><div class="two"><button class="btn sky" id="mL">${L('라커룸')}</button><button class="btn line" id="mT">${L('처음으로')}</button></div>`
      :`<h2>${L('꼬르륵... 아까워!')}</h2><p>${G.boss&&G.boss.on?L('대왕오징어 체력이 {0}% 남았어요',Math.ceil(G.boss.hp/G.boss.max*100)):L('도착까지 {0}m 남았어요',fmt(st.d1-G.depth))}</p>${rew(r)}${SAVE.fails[G.stage]>=2?tipb('face:hurt',L('다음에는 도움 모드가 켜져! 보호막을 갖고 시작하고 몬스터도 느려져.')):SAVE.suit!==st.rec?tipb('suit:'+st.rec,L('이 바다에는 {0} 잘 맞아!',`<b>${L(PD.suit(st.rec).name)}</b>${PD.lang==='ko'?iga(PD.suit(st.rec).name):''}`)):tipb('face:hurt',L(st.tip))}<button class="btn go" id="mR">${L('다시 도전!')}</button><div class="two"><button class="btn sky" id="mL">${L('라커룸')}</button><button class="btn line" id="mT">${L('처음으로')}</button></div>`);
    btn('mR',()=>startJump(o));btn('mL',()=>show('locker'));btn('mT',()=>show('title'));}}
function ending(r){show('ending');setRab(null,isleS);rab.fins(false);camM='end';sunset=1;flash=1;Snd.music('isle');pan(`<h2>${L('바다 끝까지 정복!')}</h2><p>${L('라빈이 5,100m 해구 바닥에 도착했어요.')}</p>${sc3(r)}${rew(r)}<div class="note">${L('골드 수트를 살 수 있어요. 끝없는 해구에서 더 깊이 내려가 봐요!')}</div><button class="btn go" id="mT">${L('처음으로')}</button>`);btn('mT',()=>{sunset=0;show('title');});}
function btn(id,f){const b=$(id);if(b)b.onclick=()=>{Snd.tap();f();};}
function pause(){if(scr!=='play'||!G||G.state!=='play')return;show('pause');Snd.muffle(1);pan(`<h2>${L('잠깐 쉬는 중')}</h2><button class="btn go" id="mC">${L('계속하기')}</button><div class="seg" id="mG" aria-label="${L('움직임 빠르기')}"></div><button class="btn sky" id="mS">${L(SAVE.sound?'소리 끄기':'소리 켜기')}</button><button class="btn line" id="mQ">${L('그만하기')}</button><p style="font-size:15px">${L('그만해도 모은 코인의 70%는 가져가요.')}</p>`);sensUI('mG');btn('mC',()=>{Snd.muffle(0);show('play');});btn('mS',()=>{Snd.setSound(!SAVE.sound);$('mS').textContent=L(SAVE.sound?'소리 끄기':'소리 켜기');});btn('mQ',()=>{Snd.muffle(0);if(!res){const f=SAVE.fails[G.stage];res=Core.settle(G,SAVE);if(!G.endless)SAVE.fails[G.stage]=f||0;PD.persist();}show('title');});}
function buffUI(list){show('buff');Snd.lvup();const at=performance.now(),go=id=>{Core.pickBuff(G,id);show('play');};
  try{pan(`<h2>${L('{0}m 돌파!',fmt(Math.floor(G.depth/1000)*1000))}</h2><p>${L('이번 다이빙 동안 쓸 힘을 하나 골라요.')}</p><div class="bf">${list.map(b=>`<button data-b="${b.id}"><img alt="" src="${thumb(b.ic)}"><b>${L(b.name)}</b><small>${L(b.d)}</small></button>`).join('')}</div>`);
    /* 다이빙 중이던 손가락이 잘못 누르지 않게 잠깐 뒤부터 받음 */$('pan').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{if(performance.now()-at<350)return;Snd.buy();go(b.dataset.b);});}
  catch(e){/* 창을 못 그려도 게임은 멈추지 않게 첫 번째 힘으로 이어감 */console.error(e);go(list[0].id);}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});

/* ---------- 입력: 상대 드래그 + 톡 튕기기 ---------- */
let drag=null,wantP=false;
cv.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();if(scr==='jump'){doJump();return;}if(scr==='locker'||scr==='grow'){drag={id:e.pointerId,x:e.clientX,r:locRot};return;}if(scr!=='play')return;if(drag){wantP=true;return;}drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,x0:e.clientX,y0:e.clientY,m:0};});
const GAIN=[1.0,1.3,1.6,2.0];/* 1 이면 손가락과 똑같은 거리 */
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;if(scr==='locker'||scr==='grow'){locRot=drag.r+(e.clientX-drag.x)*.012;return;}if(scr!=='play'||!G)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m=Math.max(drag.m,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));if(!dx&&!dy)return;
  /* 크게 휙 끌 때만 살짝 더 멀리 */const now=e.timeStamp,v=Math.hypot(dx,dy)/Math.max(6,now-(drag.lt||now-16))*1000/W;drag.lt=now;const q=VW/W*GAIN[SAVE.sens==null?1:SAVE.sens]*(1+Math.min(.18,v*.07));
  G.tx=clamp(G.tx+dx*q,-HALF,HALF);if(SAVE.free)G.ty=clamp(G.ty+dy*q,-Core.UP,Core.DOWN);});
const up=e=>{if(!drag||e.pointerId!==drag.id)return;if(scr==='play'&&e.timeStamp-drag.t<230&&drag.m<12)wantP=true;drag=null;};addEventListener('pointerup',up);addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.id)drag=null;});
let noT=-9;/* 아직 꺼져 있을 때 누르면 모으는 방법을 알려줌 */function noPow(){if(scr!=='play'||!G||G.state!=='play'||G.chg>0)return;const b=$('bParry');b.classList.remove('no');void b.offsetWidth;b.classList.add('no');Snd.deny();if(t-noT>5){noT=t;toast(L('몬스터를 피하면 튕기기 힘이 모여!'));}}
$('bParry').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();wantP=true;noPow();/* 버튼을 누른 손가락으로도 바로 끌 수 있음 */if(!drag&&scr==='play'){try{$('bParry').releasePointerCapture(e.pointerId);}catch(_){}drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:0,x0:e.clientX,y0:e.clientY,m:99};}});
const KEY={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'u',w:'u',ArrowDown:'d',s:'d'};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=KEY[e.key];if(k)kb[k]=1;if(e.key===' '||(e.key==='ArrowUp'&&scr==='jump')){if(e.repeat)return;e.preventDefault();if(scr==='jump')doJump();else if(scr==='play')wantP=true;}if(e.key==='Escape')pause();});
addEventListener('keyup',e=>{const k=KEY[e.key];if(k)kb[k]=0;});
addEventListener('contextmenu',e=>e.preventDefault());

/* ================= 바다 장면 그리기 ================= */
function seaView(dt,rt){
  const st=Core.stageOf(G);seaLook(1-Math.exp(-dt*1.6));const dead=G.state==='dead',goal=G.state==='goal';/* 결과 화면에서는 남은 물체를 치움 */if(scr==='clear'||scr==='over')G.ents=G.ents.filter(e=>e.type==='goal'?false:Math.abs(e.x-G.px)>2.2);
  sea.up(G.s*K,{asp:cam.aspect,wide:1});
  /* 라빈 */
  const x=G.px,vx=G.vx;RY=PY-G.oy;const vy=G.vy;steer=ez(steer,clamp(vx/10,-1,1),11,dt);slowSt=ez(slowSt,steer,5,dt);div=ez(div,clamp(vy/9,-1,1),9,dt);/* 몸이 기우는 쪽은 확실히 움직일 때만 바꿈 */if(Math.abs(vx)>2.6)side=ez(side,.40*Math.sign(vx),4.5,dt);
  /* 방향을 홱 꺾으면 물살이 튐 */const dr=Math.abs(vx)>7?Math.sign(vx):0;if(dr&&dr!==lastDir){if(lastDir&&G.state==='play'){Snd.turn();for(let i=0;i<9;i++)PF.add({x:x-dr*rr(.2,.9),y:RY+rr(-.5,1.2),z:rr(-.4,.6),vx:-dr*rr(3,8),vy:rr(-.6,1.8),col:'#e8fbff',size:rr(.10,.30),life:rr(.35,.7),kind:1,drag:3});}lastDir=dr;}
  hold.position.x=x;hold.position.y=RY+.07*S(t*2.2);hold.position.z=0;
  if(faceT>0)faceT-=dt;const base=dead?'hurt':G.feverOn>0||G.star>0?'brave':G.o2<26?'puff':G.nightT>.6&&G.heat>45?'hot':(G.boss&&G.boss.on&&G.boss.act!=='down'&&G.boss.phase===3)?'worry':G.hp===1&&G.maxHp>1?'worry':'grin';rab.setFace(faceT>0?face:base);
  const bl=G.inv>0&&scr==='play'&&G.state==='play'&&G.star<=0&&G.feverOn<=0&&S(t*42)>.35;rab.root.visible=!bl;
  rab.pose(dead?'sink':goal&&G.stT>.5?'win':face==='hurt'&&faceT>.45&&!goal?'hurt':'dive',t,dt,{steer,side,pv:goal&&G.stT>.5?1.15:undefined,dive:div,whip:(steer-slowSt)*.70,rate:12,rq:12,speed:clamp(G.spd/9+Math.abs(vx)*.035+div*.55,.55,2.4)});
  hold.scale.setScalar(ez(hold.scale.x,.72*(G.feverOn>0?1.10:1),6,dt));
  /* 오리발 기포와 강화 흔적 */
  pt-=dt;const rk=rab.rl>=11?'#a8ecff':rab.rl>=7?'#ffe45c':rab.rl>=4?'#e8f4ff':'#d8f6ff';
  if(pt<0&&!dead){pt=.045;/* 힘차게 내려가거나 솟구칠 때 물방울 줄기 */if(Math.abs(div)>.45)for(let i=0;i<2;i++)PF.add({x:x+rr(-.7,.7),y:RY+(div>0?rr(.6,2.4):rr(-1.4,-.3)),z:rr(-.8,.2),vx:rr(-.4,.4),vy:div>0?rr(4,8):-rr(2,5),col:'#e8fbff',size:rr(.10,.30),life:rr(.3,.6),kind:1,drag:1});PF.add({x:x-side*2.2+rr(-.3,.3),y:RY+1.7+rr(-.2,.3),z:-.6,vx:rr(-.3,.3),vy:rr(.5,1.6),col:rk,size:rr(.07,.24),life:rr(.6,1.3),kind:1});
    if(G.boost>0||G.star>0||G.feverOn>0)for(let i=0;i<2;i++)PF.add({x:x+rr(-.9,.9),y:RY+rr(.4,2.2),z:-.7,vy:rr(3,8),col:G.feverOn>0?['#ff5d7d','#ffe45c','#5fe08a','#45c8ff','#b06bff'][R()*5|0]:'#ffe45c',size:rr(.2,.42),life:.6,kind:2});
    if(rab.rl>=7&&R()<.35)PF.add({x:x+rr(-.8,.8),y:RY+rr(.3,1.6),z:-.4,vy:rr(.5,2),col:rk,size:rr(.12,.24),life:.8,kind:2});
    if(R()<.35)PF.add({x:rr(-6,6),y:-14,z:rr(-5,2),vy:rr(1,4),col:G.nightT>.5?'#ff9a4a':'#cfefff',size:rr(.1,G.nightT>.5?.25:.38),life:rr(2,4),kind:G.nightT>.5?0:1,drag:.05});
    if(G.cur&&R()<.8)PF.add({x:-G.cur*6,y:rr(-9,8),z:rr(-1,2.5),vx:G.cur*rr(9,14),col:'#e8fbff',size:rr(.1,.2),life:.9,kind:0,drag:0});}
  const au=G.feverOn>0?1:G.star>0?.9:0;auraG.position.set(x,RY+.3,-1);auraG.material.opacity=ez(auraG.material.opacity,au*.65,8,dt);auraG.material.color.set(G.feverOn>0?`hsl(${(t*260)%360|0},95%,62%)`:'#ffcf3a');auraG.scale.setScalar(7+S(t*12)*.6);
  lamp.position.set(x,RY-.4,3.6);lampG.position.set(x,RY-.6,-1.6);lampG.material.opacity=ez(lampG.material.opacity,st.dark?.26:0,2,dt);
  shieldM.visible=G.shield&&!dead;shieldM.position.set(x,RY+.25,0);shieldM.scale.setScalar(1.72+.05*S(t*5));
  if(ringM.material.opacity>0){ringM.userData.s+=dt*5;ringM.material.opacity=Math.max(0,ringM.material.opacity-dt*2.8);ringM.position.set(x,RY,.9);ringM.scale.setScalar(Math.min(1.6*G.fx.parryR+.35,ringM.userData.s));}
  for(let i=0;i<6;i++){const o=orbs[i],q=i<G.chg&&!dead&&!goal?1:0,k=ez(o.scale.x,q,q?9:14,dt);orbN=ez(orbN,Math.max(1,G.chg),1.2,dt);o.scale.setScalar(k);o.visible=k>.03;if(o.visible){const a=t*2.3+i*TAU/orbN;o.position.set(x+1.55*C(a),RY+.35+.38*S(a),1.25*S(a)+.2);}}
  fairyH.visible=G.fairy>0;if(G.fairy>0){fairyH.position.set(ez(fairyH.position.x,x+1.35*C(t*1.6),7,dt),RY+1.0+.4*S(t*2.3),.7*S(t*1.6)+.4);fairyV.up({seed:0},t,dt);}
  /* 물체 */
  const ctx={px:x};let li=0;const seen=new Set();
  for(const e of G.ents){const y=Y(e);if(y<-22)continue;let v=live.get(e.id);if(!v){if(e.hit)continue;v=getV(e.type);live.set(e.id,v);}seen.add(e.id);
    v.h.position.set(e.x,y+(e.type==='goal'&&goal?Math.pow(Math.max(0,G.stT-.25),2)*14:0),0);if(e.type==='goal'&&y>PY+14)v.h.visible=false;v.m.o.position.set(0,0,0);v.m.up(e,t,dt,ctx);if(e.type==='puffer')v.h.scale.setScalar(SC.puffer);if(e.type==='iceS'||e.type==='lava')v.h.scale.setScalar(SC[e.type]*(e.r/.62));if(e.type==='statue')v.h.scale.setScalar((e.hw+.55)/1.72);if(e.type==='goal')v.h.scale.set(3.2,3.2,3.2);
    if(e.type==='shark'&&e.st===1&&li<4){const m=lines[li++];m.position.set(0,y,-.8);m.material.map.offset.x-=dt*2.4*(e.side<0?1:-1);m.scale.x=e.side<0?1:-1;m.material.side=T.DoubleSide;m.material.opacity=.55+.4*S(t*22);}}
  for(;li<4;li++)lines[li].material.opacity=0;
  for(const[id,v]of live)if(!seen.has(id)){live.delete(id);putV(v);}
  for(let i=ghosts.length-1;i>=0;i--){const g=ghosts[i];g.t-=dt;if(g.t<=0){putV(g.v);ghosts.splice(i,1);continue;}g.vy-=16*dt;const p=g.v.h.position;p.x+=g.vx*dt;p.y+=g.vy*dt;p.z+=g.vz*dt;g.v.h.rotation.z-=g.r*dt;g.v.h.rotation.x+=g.r*.6*dt;}
  bossView(dt);
}
function bossView(dt){const b=G.boss;if(!SQ)return;if(!b||!b.on){if(sqH.visible){sqH.visible=false;strikes.forEach(s=>s.o.visible=false);cols.forEach(c=>c.material.opacity=0);SQ.whirl.material.opacity=0;}return;}
  sqH.visible=true;const ms=b.mini?.72:1,A=b.act;let tx=b.x||0,ty=-6.1,tz=-5.2,s=.92*ms;
  if(A==='intro'){const u=clamp(b.T/3.4,0,1);ty=lerp(-24,-6.1,1-Math.pow(1-smooth(0,.62,u),2));tx=S(u*7)*2.4*(1-u);tz=lerp(-9,-5.2,u);}
  if(A==='down'){const u=clamp(b.T/3.0,0,1);ty=-6.1-22*u*u;tz=-5.2-9*u;s*=1-.35*u;tx=S(b.T*5)*1.6;if(R()<.6)PF.add({x:sqH.position.x+rr(-3,3),y:sqH.position.y+rr(-2,5),z:-2,vy:rr(3,7),col:'#e8d8ff',size:rr(.2,.7),life:1.1,kind:1});}
  if(A==='roar'){ty=-4.6;tz=-3.6;}if(A.startsWith('slam')){ty=-7.0;const h=b.T>b.tel&&b.T<b.tel+.3;if(h)ty=-5.6;}if(A==='ink')ty=-5.4;
  const kk=A==='intro'?30:4;sqH.position.set(ez(sqH.position.x,tx,kk,dt),ez(sqH.position.y,ty,kk,dt),ez(sqH.position.z,tz,kk,dt));sqH.scale.setScalar(s);
  SQ.up(t,dt,{px:G.px-sqH.position.x,py:RY-sqH.position.y,rage:b.mini?.3:(b.phase-1)*.5,act:A==='intro'?(b.T>1.5&&b.T<2.9?'roar':'idle'):A==='roar'?'roar':A==='down'?'dizzy':A.startsWith('slam')?'slam':A==='wall'?'wall':A==='ink'?'ink':'idle'});
  /* 내려치기: 빨간 기둥 예고 후 촉수가 솟구침 */
  const sl=A.startsWith('slam')&&b.lanes;for(let i=0;i<4;i++){const c=cols[i],q=strikes[i];
    if(sl&&i<b.lanes.length){const X=b.lanes[i],up=b.T-b.tel;c.position.x=X;c.material.opacity=up<0?(.16+.20*(.5+.5*S(t*(14+16*b.T/b.tel)))):Math.max(0,.25-up);q.o.visible=true;
      const h=up<0?-10.6+.8*S(t*9+i)+1.5*clamp(b.T/b.tel,0,1):up<.12?lerp(-9,PY+3.2,up/.12):up<.5?PY+3.2:lerp(PY+3.2,-18,clamp((up-.5)/.28,0,1));
      q.t.update((u,o)=>{const yy=lerp(-19,h,u),w=.42*S(u*7+t*9+i)*(up>0&&up<.5?.35:1)*(1-u*.3);o.set(X+w,yy,.25*C(u*6+t*7));},0,0,1);}
    else if(A==='wall'&&i<2){const d=i?1:-1,y=PY-b.wy*K,ex=b.gap+d*b.gw;c.material.opacity=0;q.o.visible=true;q.t.update((u,o)=>{const x=lerp(d*9.5,ex,u);o.set(x,y+.35*S(u*8+t*6+i)*(1-u*.4)+(u>.9?.4*(u-.9)*10:0),.3*C(u*7+t*5));},0,1,.35);}
    else{c.material.opacity=0;q.o.visible=false;}}
  if(A==='wall'){const y=PY-b.wy*K;if(R()<.5)PF.add({x:b.gap+rr(-b.gw,b.gw)*.7,y:y+rr(-.6,.6),z:.3,vy:rr(1,3),col:'#8ff7c8',size:.24,life:.5,kind:2});}
  const wh=SQ.whirl;if(A==='suck'){const k=clamp(b.T/.6,0,1)*clamp((4.2-b.T)/.6,0,1);wh.position.set(0,PY,-1.2);wh.material.opacity=.75*k;wh.scale.setScalar(4.5+S(t*9)*.4);for(let i=0;i<4;i++){const a=R()*TAU,q=rr(2.5,6);PF.add({x:C(a)*q,y:PY+S(a)*q,z:0,vx:-C(a)*q*1.7-S(a)*4,vy:-S(a)*q*1.7+C(a)*4,col:R()<.5?'#c8a8ff':'#fff',size:rr(.1,.24),life:.55,kind:0,drag:0,fix:1});}}else wh.material.opacity=0;
}
/* ---------- HUD ---------- */
function setv(k,v,f){if(hud[k]!==v){hud[k]=v;f(v);}}
function hudUp(){setv('hp',G.hp*100+G.maxHp,()=>{let s='';for(let i=0;i<G.maxHp;i++)s+=`<i class="ic heart ${i<G.hp?'':'off'} ${i===G.hp-1?'bm':''}"></i>`;$('hearts').innerHTML=s;icons();});setv('c',G.coins,v=>$('hc').textContent=fmt(v));setv('g',G.gems,v=>$('hg').textContent=v);setv('d',Math.max(0,Math.floor(G.depth+G.oy/K)),v=>$('hd').textContent=fmt(v));
  setv('n',G.endless?(G.depth>SAVE.bestDepth&&SAVE.bestDepth?L('신기록 도전 중!'):L(STAGES[Math.floor(G.depth/300)%9].name)):L(STAGES[G.stage].name),v=>$('hn').textContent=v);
  setv('o',Math.round(G.o2),v=>{$('gO2').querySelector('i').style.height=v+'%';$('gO2').classList.toggle('low',v<26);});const hot=G.nightT>.05||G.heat>1;setv('hot',hot,v=>$('hud').classList.toggle('hot',v));setv('h',Math.round(G.heat),v=>{$('gHeat').querySelector('i').style.height=v+'%';$('gHeat').classList.toggle('low',v>76);});
  const st=STAGES[G.stage],p=G.endless?(G.depth%1000)/1000:clamp((G.depth-st.d0)/(st.d1-st.d0),0,1);setv('p',Math.round(p*200),v=>{$('ropeF').style.width=v/2+'%';$('ropeP').style.left=v/2+'%';});
  setv('f',G.feverOn>0?Math.round(G.feverOn/G.fx.feverT*100):Math.round(G.fever),v=>$('fev').querySelector('i').style.width=v+'%');setv('fo',G.feverOn>0,v=>$('fev').classList.toggle('on',v));
  setv('cb',G.combo,v=>{const c=$('combo');c.style.opacity=v>=5?1:0;c.querySelector('b').textContent=v;c.classList.remove('bump');void c.offsetWidth;c.classList.add('bump');});
  /* 튕기기: 꺼져 있으면 테두리가 차오르고, 켜지면 노란 버튼과 남은 횟수 구슬 */const pn=G.chg>0;setv('pn',pn,v=>$('bParry').className=v?'rdy':'');setv('pc',pn?60:Math.round(G.pw*.6),v=>$('pr').style.strokeDashoffset=283*(1-v/60));setv('pb',pn?G.chg*10+G.chgM:0,v=>$('prN').innerHTML=v?Array.from({length:G.chgM},(_,i)=>`<i class="${i<G.chg?'a':''}"></i>`).join(''):'');
  const b=G.boss&&G.boss.on&&G.boss.act!=='down'?G.boss:null;setv('bo',!!b,v=>$('bossb').style.display=v?'block':'none');if(b){setv('bh',Math.round(b.hp/b.max*200),v=>$('bossb').querySelector('i').style.width=v/2+'%');setv('bn',L(b.mini?'길 막는 오징어':'대왕오징어'),v=>$('bname').textContent=v);}
  setv('cu',G.cur||0,v=>{$('cur').style.opacity=v?1:0;if(v)$('cur').textContent=v>0?L('물살')+' »':'« '+L('물살');});}
/* 아이콘은 3D 모델을 찍어서 사용 */
let icDone=false;function icons(){if(icDone)return;icDone=true;const s=document.createElement('style');s.textContent=['coin','gem','heart','star'].map(k=>`.ic.${k}{background-image:${ICN(k)}}`).join('');document.head.appendChild(s);}

/* ================= 카메라 ================= */
function camera(dt,rt){
  let k=5,f=45;const asp=W/H,nar=clamp(.62/asp,.98,1.5);
  if(camM==='title'){wp.set(2.75+S(t*.25)*.7,7.86,7.5*nar);wl.set(2.35,6.98+.9*(nar-1),0);f=42;k=2.6;}
  else if(camM==='locker'){{const ds=7.4*nar,ly=8.62-.72*ds*.384;wp.set(2.75,ly+.75,ds);wl.set(2.75,ly,0);f=42;}k=4;}
  else if(camM==='end'){wp.set(3.6+S(t*.3)*1.0,7.2,8.0*nar);wl.set(2.6,5.0,0);f=44;k=2.5;}
  else if(camM==='jump'){const u=jp&&jp.ph==='fly'?clamp(jp.t/1.55,0,1.3):0;if(!u){wp.set(7.6*Math.max(1,nar*.9),8.3,10.6*nar);wl.set(2.5,5.7,-.4);}else{const p=hold.position;wp.set(p.x+2.4,Math.max(2.6,p.y+1.1),p.z+8.6*nar);wl.set(p.x,Math.max(.6,p.y-.2),p.z);k=6;}f=46;}
  else{/* 바다: 살짝 위에서 아래를 내려다보며, 화면 비율에 상관없이 놀이 영역이 다 보이게 */
    const need=9.9,dist=25.2;f=2*Math.atan(Math.max(need/asp/2,9.6)/dist)*180/Math.PI;f=clamp(f,40,58);const b=G&&G.boss&&G.boss.on&&G.boss;const cy=G?-G.oy*.30:0;wp.set(G.px*.16,6.6+cy,24.4);wl.set(G.px*.10,-1.75+cy,0);k=6;
    if(introT>0){const u=smooth(0,1,introT/1.55);wp.lerp(new T.Vector3(1.2,PY-1.1,7.6),u);wl.lerp(new T.Vector3(-.2,PY+.35,0),u);k=introT>1.4?60:9;}
    if(b&&b.act==='intro'){const u=smooth(.1,.4,b.T/3.4)*(1-smooth(.80,1,b.T/3.4));wp.lerp(new T.Vector3(0,1.5,17),u);wl.lerp(new T.Vector3(sqH.position.x*.5,sqH.position.y+1.5,-4),u*.85);k=4;}
    if(G&&G.state==='goal'){const u=smooth(.3,1.2,G.stT);wp.lerp(new T.Vector3(G.px+.5,RY+.7,8.6*nar),u);wl.lerp(new T.Vector3(G.px,RY-.4,0),u);k=4;}
    if(camM==='win'){wp.set(G.px+.4+S(t*.5)*.5,RY+.6,9.6*nar);wl.set(G.px,RY-2.3,0);k=3.5;}
    f+=(G&&(G.boost>0||G.star>0||G.feverOn>0)&&G.state==='play'?4:0)+(G&&G.state==='play'?Math.max(0,div)*2.2:0);}
  /* 가로 화면: 메뉴는 가운데, 라빈은 오른쪽 */if(asp>.95&&camM!=='sea'&&camM!=='jump'){const q=wp.distanceTo(wl)*Math.tan(f*Math.PI/360)*asp*.60;wp.x-=q;wl.x-=q;}
  const a=1-Math.exp(-dt*k);if(camM!==camera.m){const cut=(camera.m==null)||((camM==='sea')!==(camera.m==='sea')&&camM!=='win')||camM==='end';camera.m=camM;if(cut){camP.copy(wp);camL.copy(wl);fov=f;}}
  camP.lerp(wp,a);camL.lerp(wl,a);fov=lerp(fov,f,a);cam.position.copy(camP);if(shake>0){shake=Math.max(0,shake-rt*1.7);const q=shake*shake*.55;cam.position.x+=rr(-q,q);cam.position.y+=rr(-q,q);}cam.fov=fov;cam.lookAt(camL);if(mode()==='sea'&&G)cam.rotation.z+=-steer*.016;cam.updateProjectionMatrix();
  VW=2*25.6*Math.tan(fov*Math.PI/360)*asp;}

/* ================= 루프 ================= */
let slowN=0,acc=0,fr=0;
function loop(ts){requestAnimationFrame(loop);const rt=Math.min(.05,(ts-last)/1000||.016);last=ts;
  /* 느린 기기에서는 해상도를 자동으로 낮춤 */acc+=rt;fr++;if(acc>2){const ms=acc/fr*1000;if(ms>26&&DPR>.8&&!qp&&!document.hidden){DPR=Math.max(.75,DPR*.8);size();}acc=0;fr=0;}
  let dt=rt;if(slow>0){slow-=rt;dt=rt*.18;}t+=dt;U.uT.value=t;
  if(flash>0){flash=Math.max(0,flash-rt*1.9);$('flash').style.opacity=Math.min(1,flash);}
  if(scr==='jump'&&jp)jumpStep(dt);
  if(mode()==='sea'&&G){if(introT>0)introT-=rt;
    if(scr==='play'){const inp={parry:wantP};wantP=false;if(kb.l||kb.r)G.tx=clamp(G.px+(kb.r-kb.l)*1.6,-HALF,HALF);if(SAVE.free&&(kb.u||kb.d))G.ty=clamp(G.oy+(kb.d-kb.u)*1.6,-Core.UP,Core.DOWN);if(!SAVE.free)G.ty=0;G.ev.length=0;let n=dt>.024?2:1;for(let i=0;i<n;i++){Core.step(G,dt/n,inp);inp.parry=false;}const E=G.ev.slice();G.ev.length=0;for(const e of E)ev(e);if(scr==='play'){hudUp();$('gHeat');}}
    const run=scr==='pause'||scr==='buff'?0:dt;if(scr==='clear'||scr==='over'){G.stT+=dt;G.s+=(scr==='clear'?1.2:.6)*dt;if(scr==='clear'&&R()<.25)PF.add({x:G.px+rr(-2.5,2.5),y:RY+3,z:rr(-1,1.5),vy:-rr(1,2.5),vx:rr(-.5,.5),col:['#ffe45c','#ff8fb0','#7fe3ff','#8fe08a'][R()*4|0],size:rr(.18,.34),life:2,kind:2,drag:.1});}
    if(run){seaView(run,rt);PF.up(run,G.spd*K*run*.75);}camera(rt,rt);rd.render(seaS,cam);
    const ho=G.nightT>.5&&G.heat>70&&scr==='play';if(ho!==hud.ho){hud.ho=ho;if(ho){$('vig').className='heat';$('vig').style.opacity=.8;}else $('vig').style.opacity=0;}
  }else{
    if(scr!=='jump'){hold.visible=true;rab.root.visible=true;hold.scale.setScalar(.54);hold.position.set(2.75,FY0,0);if(faceT>0)faceT-=rt;rab.fins(false);const lk=scr==='locker'||scr==='grow';hold.rotation.set(0,lk?locRot+.12*S(t*.6):.12+.18*S(t*.5),0);rab.setFace(faceT>0?face:scr==='ending'?'joy':'grin');rab.pose(faceT>0||scr==='ending'?'win':'stand',t,dt);isle.board.rotation.z=.01*S(t*2.2);
      if(scr==='ending'&&R()<.2)PI.add({x:2.75+rr(-3,3),y:9.6,z:rr(-1,1.5),vy:-rr(1,3),vx:rr(-.5,.5),col:['#ffe45c','#ff8fb0','#7fe3ff','#8fe08a'][R()*4|0],size:rr(.16,.3),life:2.4,kind:2,drag:.1});}
    U.uRimCol.value.set('#cdeeff');U.uRim.value=.8;if(scr!=='jump'&&scr!=='ending')sunset=0;const ss=sunset;Li.d.color.set(ss?'#ffc48a':'#fff3da');isle.up(t,ss);PI.up(dt,0);camera(rt,rt);rd.render(isleS,cam);}
}
/* 디버그용 */PD._dbg={get G(){return G;},show,startJump,doJump,enter(o,j){startJump(o);jp.j=j||'점프!';enterSea();introT=0;},get scr(){return scr;},finish,set slow(v){slow=v;},needSquid,rd,ending,get rab(){return rab;}};
document.querySelectorAll('[data-art]').forEach(e=>e.src=thumb(e.dataset.art));setLang(PD.lang);icons();show('title');if(PD.migrated)setTimeout(()=>toast(L('예전 기록을 그대로 이어받았어요!')),900);
requestAnimationFrame(ts=>{last=ts;loop(ts);const b=$('boot'),done=()=>{if(b.dataset.x)return;b.dataset.x=1;b.style.opacity=0;setTimeout(()=>b.remove(),550);};/* 글꼴이 준비되면 가림막을 걷음 */if(document.fonts&&document.fonts.ready)document.fonts.ready.then(done);setTimeout(done,2500);});
})();
