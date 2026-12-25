/* ================================================================
   core.js : 게임 규칙 (화면과 분리되어 있어 봇 시뮬레이션으로 난이도 검증 가능)
   좌표: x 는 월드 단위(-4.15~4.15), d 는 스크롤 거리(m).
   라빈은 화면 기준선(G.s)에서 위아래로 oy(월드 단위, 아래가 +)만큼 움직일 수 있어 실제 위치는 G.d = G.s + oy/K.
   높이는 하강 속도를 바꿈: 아래로 갈수록 빨라져 산소를 아끼고, 위로 갈수록 느려져 피하기 쉬움
   ================================================================ */
(function(R){
"use strict";
const PD=R.PD,{K,HALF,PR,clamp}=PD,TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t;
const ITEMS={coin:1,gem:1,fgem:1,bub:1,icec:1,star:1,heart:1,fairy:1,chest:1,goal:1};
const RAD={coin:.36,gem:.44,fgem:.46,bub:.60,icec:.52,star:.62,heart:.55,fairy:.58,chest:.78,jelly:.66,puffer:.62,crab:.62,shark:.62,mine:.66,statue:.62,angler:.80,lava:.60,iceS:.64,fish:.42,ink:.52};
const UP=1.25,DOWN=6.6,DOWN_BOSS=1.6;            /* 위아래로 움직일 수 있는 폭 */
/* ---------- 튕기기 힘 ----------
   기본은 피하기. 몬스터 하나를 피할 때마다 1, 아슬아슬하게 피하면 2 가 모이고, 필요한 만큼 모이면
   튕기기가 켜져 PMAX 번 쓸 수 있음. 다 쓰면 꺼지고 처음부터 다시 모음. 헛손질은 횟수를 쓰지 않음 */
const PMAX=3;
const needOf=G=>(G.endless?8+Math.min(6,Math.floor(G.depth/1000)):stageOf(G).pn)*[1,.8,.65][G.assist];
function power(G,v){if(G.chg>0||G.star>0||G.feverOn>0)return;G.pw=Math.min(100,G.pw+v*100*G.fx.pgain*(1+.25*(G.buffs.parry||0))/needOf(G));if(G.pw>=100)ready(G);}
function ready(G){G.pw=100;const m=PMAX+(G.buffs.parry||0);if(G.chg>=m)return;G.chg=G.chgM=m;say(G,'ready',{n:m});}
const HARD={statue:1,wall:1,slam:1};              /* 튕길 수 없는 것 */
let UID=1;
function mulberry(a){return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}

function newRun(o){
  const S=o.save||PD.SAVE,rl=PD.lvOf(S.xp),st=PD.STAGES[o.stage||0],fx=PD.fx(S.suit,S.suits[S.suit]||1,S.up,rl);
  const hp=fx.hpFix||PD.maxHp(rl),assist=o.endless?0:Math.min(2,Math.floor((S.fails&&S.fails[o.stage]||0)/2));
  const G={endless:!!o.endless,stage:o.stage||0,s:0,s0:0,depth:o.endless?0:st.d0,startD:o.endless?0:st.d0,spd:0,t:0,px:0,vx:0,tx:0,oy:0,vy:0,ty:0,d:0,hp,maxHp:hp,o2:100,heat:0,inv:0,shield:fx.shieldCd>0||assist>0,shT:0,
    parry:0,pcd:0,pw:0,chg:0,chgM:PMAX,pUse:0,combo:0,comboT:0,maxCombo:0,fever:0,feverOn:0,star:0,fairy:0,boost:0,x2:0,coins:0,gems:0,hits:0,parries:0,near:0,coinSeen:0,coinGot:0,nightT:0,night:false,cyc:0,
    ents:[],ev:[],next:16,nextBub:o.endless?70:st.bub*.75,nextIce:0,nextHeart:0,nextStar:o.endless?420:(o.stage>=2?(st.d1-st.d0)*(.35+.25*Math.random()):1e9),nextFairy:o.endless?260:(o.stage>=1?(st.d1-st.d0)*(.18+.5*Math.random()):1e9),
    lastPat:'',state:'play',stT:0,fx,rl,suit:S.suit,assist,buffs:{},nextBuff:1000,nextMini:1500,push:0,o2low:0,revived:!fx.revive,boss:null,rnd:o.seed!=null?mulberry(o.seed):Math.random,biome:-1,goalAt:0};
  if(st.boss&&!o.endless){G.boss={on:false,hp:45,max:45,phase:1,act:'wait',k:0,T:0,cd:2.6,n:0,mini:false};}
  return G;
}
const stageOf=G=>G.endless?PD.STAGES[Math.floor(G.depth/300)%9]:PD.STAGES[G.stage];
const say=(G,t,o)=>G.ev.push(Object.assign({t},o||{}));
function add(G,type,o){const e=Object.assign({id:UID++,type,d:G.s+60,x:0,r:RAD[type]||.6,vx:0,seed:G.rnd()*6.28,t:0},o);e.x=clamp(e.x,-HALF-3.5,HALF+3.5);if(type==='coin')G.coinSeen++;G.ents.push(e);return e;}

/* ---------- 패턴 ----------
   몬스터 배치와 함께, 안전한 길을 코인으로 알려줌. 반환값은 패턴 길이(m) */
const rr=(G,a,b)=>a+G.rnd()*(b-a),sg=G=>G.rnd()<.5?-1:1;
const trail=(G,d,n,f,st)=>{for(let i=0;i<n;i++)add(G,'coin',{d:d+i*(st||2.6),x:clamp(f(i/(n-1||1),i),-3.9,3.9)});};
const P={
  rest(G,d){const k=Math.floor(G.rnd()*4),s=sg(G),c=rr(G,-1.4,1.4);
    if(k===0)trail(G,d,8,u=>s*3*Math.sin(u*Math.PI*1.5));
    else if(k===1)for(const[x,y]of[[0,0],[-.9,2.6],[.9,2.6],[-1.8,5.2],[0,5.2],[1.8,5.2],[-.9,7.8],[.9,7.8],[0,10.4]])add(G,'coin',{d:d+y,x:c+x});
    else if(k===2){for(const x of[-2.2,2.2])for(let i=0;i<4;i++)add(G,'coin',{d:d+i*2.6,x});add(G,'gem',{d:d+13,x:0});}
    else for(const[x,y]of[[0,10.4],[-1,7.8],[1,7.8],[-2,5],[2,5],[-2,2.4],[2,2.4],[-1,.6],[1,.6],[0,2.6]])add(G,'coin',{d:d+y,x:c*.8+x});
    return 15;},
  fish(G,d,q){const s=sg(G),n=5+Math.floor(G.rnd()*3);for(let i=0;i<n;i++)add(G,'fish',{d:d+rr(G,-3,5),x:-s*(5+i*.7),vx:s*rr(G,1.6,2.4)});trail(G,d,5,u=>s*lerp(-1.5,1.5,u));return 8;},
  jelly1(G,d,q){const x=rr(G,-1.8,1.8);add(G,'jelly',{d,x,bx:x,amp:rr(G,.6,1.5),w:1.35*q});const s=x>0?-1:1;trail(G,d-4,4,()=>x+s*2.5);return 5;},
  jelly2(G,d,q){for(const s of[-1,1])add(G,'jelly',{d:d+(s>0?1.5:0),x:s*2.7,bx:s*2.7,amp:.65,w:1.5*q,ph:s});trail(G,d-3,4,()=>0);return 6;},
  jelly3(G,d,q){const s=sg(G);for(let i=0;i<3;i++)add(G,'jelly',{d:d+i*7,x:s*(i-1)*2.3,bx:s*(i-1)*2.3,amp:.9,w:1.6*q});trail(G,d-1,6,u=>s*lerp(2.6,-2.6,u)*.9,3.2);return 19;},
  puf1(G,d,q){const x=rr(G,-1.6,1.6);add(G,'puffer',{d,x,pt:rr(G,0,3),w:q});trail(G,d-3,4,()=>x+(x>0?-2.7:2.7));return 6;},
  puf2(G,d,q){const o=rr(G,0,3);for(const s of[-1,1])add(G,'puffer',{d,x:s*2.35,pt:o,w:q});trail(G,d-3,3,()=>0);if(G.rnd()<.5){add(G,'puffer',{d:d+11,x:0,pt:o+1.5,w:q});return 16;}return 6;},
  crab1(G,d,q){add(G,'crab',{d,x:sg(G)*3,vx:sg(G)*rr(G,2.2,3.2)*q});trail(G,d+3,4,u=>0);return 7;},
  crab2(G,d,q){const s=sg(G),v=rr(G,2.4,3.4)*q;add(G,'crab',{d,x:s*3.4,vx:-s*v});add(G,'crab',{d:d+6.5,x:-s*3.4,vx:s*v});trail(G,d+10,4,()=>s*2);return 13;},
  shark1(G,d,q){const s=sg(G);add(G,'shark',{d,x:-s*7.2,side:-s,face:s,st:0,n:2,q});trail(G,d-9,4,()=>s*1.5);return 17;},
  shark2(G,d,q){const s=sg(G);add(G,'shark',{d,x:-s*7.2,side:-s,face:s,st:0,n:1,q});add(G,'shark',{d:d+10,x:s*7.2,side:s,face:-s,st:0,n:2,q});add(G,'gem',{d:d+5,x:0});return 25;},
  mine1(G,d,q){const x=rr(G,-1.5,1.5);for(const s of[-1,1])add(G,'mine',{d:d+s,x:x+s*2.15});trail(G,d-3,4,()=>x);return 6;},
  mine3(G,d,q){const s=sg(G);for(let i=0;i<4;i++)add(G,'mine',{d:d+i*6,x:(i%2?1:-1)*s*rr(G,.9,1.7)});trail(G,d,8,(u,i)=>(Math.floor(i*2.6/6+.35)%2?-1:1)*s*2.4,2.5);return 23;},
  stat1(G,d,q){add(G,'statue',{d,x:rr(G,-2,2),hw:1.25,vx:sg(G)*rr(G,.85,1.4)*q});trail(G,d+4,3,()=>0);return 9;},
  stat2(G,d,q){const c=rr(G,-1,1),w=1.25;const o={cx:c,gap:1.95,w,ph:G.rnd()*6};add(G,'statue',{d,x:c-3.3,hw:1.55,gate:-1,o,q});add(G,'statue',{d,x:c+3.3,hw:1.55,gate:1,o,q});add(G,'coin',{d:d-2.5,x:c});add(G,'gem',{d:d+3,x:c});return 9;},
  ang1(G,d,q){add(G,'angler',{d,x:rr(G,-2.5,2.5),v:1.35*q});trail(G,d+5,4,u=>rr(G,-2,2));return 10;},
  ang2(G,d,q){for(const s of[-1,1])add(G,'angler',{d:d+(s>0?7:0),x:s*2.8,v:1.45*q});add(G,'gem',{d:d+13,x:0});return 17;},
  lava1(G,d,q){const L=Math.floor(G.rnd()*4);for(let i=0;i<4;i++)if(i!==L)add(G,'lava',{d:d+rr(G,0,5),x:-3.15+i*2.1,vd:-rr(G,2.2,3.6)*q});trail(G,d-4,5,()=>-3.15+L*2.1);return 9;},
  lava2(G,d,q){const s=sg(G);for(let i=0;i<5;i++)add(G,'lava',{d:d+i*4,x:s*(-3.2+i*1.6),vd:-2.6*q});trail(G,d-1,6,u=>s*lerp(1.8,-3.2,u),3.2);return 18;},
  ice1(G,d,q){const x=rr(G,-1.7,1.7);for(const s of[-1,1])add(G,'iceS',{d:d+s*1.2,x:x+s*2.3,r:.72});trail(G,d-3,4,()=>x);return 7;},
  ice2(G,d,q){let x=rr(G,-1.2,1.2);for(let i=0;i<3;i++){x=clamp(x+sg(G)*rr(G,1.0,1.7),-2.2,2.2);for(const s of[-1,1])if(Math.abs(x+s*2.2)<4.2)add(G,'iceS',{d:d+i*8.5,x:x+s*2.2,r:.70});add(G,'coin',{d:d+i*8.5-1,x});add(G,'coin',{d:d+i*8.5+1.5,x});}return 22;},
  chest(G,d,q){const x=sg(G)*rr(G,1.6,2.8);add(G,'chest',{d:d+4,x});add(G,'jelly',{d:d-2,x:x*.4,bx:x*.4,amp:1.1,w:1.4*q});return 10;},
};
PD.PAT=P;

function spawn(G){
  const st=stageOf(G),fin=G.endless?1e9:st.d1-st.d0;
  while(G.next<G.s+62){
    const d=G.next,pr=G.endless?clamp(.25+G.depth/3000,.25,1):d/fin;
    if(d>fin-22){G.next=1e9;break;}
    if(G.boss&&!G.boss.mini&&d>62){G.next=1e9;break;}
    const q=(st.es*(1+.14*pr)*(G.endless?1+Math.min(.45,G.depth/9000):1))*[1,.86,.74][G.assist];
    let id;const L=st.pats.filter(p=>pr>=p[2]&&(p[0]!==G.lastPat||p[0]==='rest'));
    /* 초반 25%: 새 몬스터만 소개. 패턴 3개마다 한 번은 쉬는 구간 */
    G.pc=(G.pc||0)+1;
    if(G.pc%4===0&&G.lastPat!=='rest')id='rest';
    else if(!G.endless&&pr<.2&&!G.boss)id=G.lastPat===st.pats[0][0]?(G.rnd()<.4?'rest':st.pats[0][0]):st.pats[0][0];
    else{let w=0;for(const p of L)w+=p[1];let r=G.rnd()*w;id=L[0][0];for(const p of L){r-=p[1];if(r<=0){id=p[0];break;}}}
    if(G.night&&id==='rest')id='nrest';
    let len;if(id==='nrest'){len=P.lava1(G,d,q*.9);add(G,'fgem',{d:d+3,x:rr(G,-3,3)});}else len=P[id](G,d,q);
    G.lastPat=id;const ez=[1,1.18,1.35][G.assist];
    G.next=d+len+st.gap*(1-.30*pr)*rr(G,.85,1.15)*ez*(G.endless?1-Math.min(.35,G.depth/12000):1);
  }
  /* 공기방울, 얼음, 별, 요정, 하트는 거리 기준으로 확실하게 배치 */
  const look=G.s+58,free=()=>rr(G,-3.2,3.2);
  if(G.nextBub<look&&(G.endless||G.nextBub<fin-8)){add(G,'bub',{d:G.nextBub,x:free()});G.nextBub+=st.bub*rr(G,.85,1.1)*[1,.85,.7][G.assist];}
  if((G.nightT>.05||st.lava)){if(G.nextIce<G.s+20)G.nextIce=G.s+34;if(G.nextIce<look){add(G,'icec',{d:G.nextIce,x:free()});G.nextIce+=rr(G,42,54);}}
  if(G.nextStar<look){add(G,'star',{d:G.nextStar,x:free()});G.nextStar+=G.endless?rr(G,480,700):1e9;}
  if(G.nextFairy<look){add(G,'fairy',{d:G.nextFairy,x:free()});G.nextFairy+=G.endless?rr(G,420,640):1e9;}
  const half=G.endless?0:fin*.55;if(!G.endless&&!G.boss&&!G.nextHeart&&G.s+50>half&&G.hp<G.maxHp){G.nextHeart=1;add(G,'heart',{d:G.s+58,x:free()});}
}

function hurt(G,dm,why,e){
  if(G.inv>0||G.state!=='play'||G.star>0||G.feverOn>0)return false;
  if(G.shield){G.shield=false;G.shT=0;G.inv=1.3;say(G,'shield');return false;}
  G.hp-=dm;G.hits++;G.inv=1.7;G.combo=0;G.fever=Math.max(0,G.fever-25);say(G,'hurt',{why,dm,x:G.px});
  if(G.hp<=0){if(!G.revived){G.revived=true;G.hp=1;G.inv=3;G.o2=Math.max(G.o2,60);say(G,'revive');}else{G.hp=0;G.state='dead';G.stT=0;say(G,'dead');}}
  return true;
}
function gain(G,n){G.combo+=n;G.comboT=2.8;G.maxCombo=Math.max(G.maxCombo,G.combo);}
function feverUp(G,v){if(G.feverOn>0)return;G.fever=Math.min(100,G.fever+v*G.fx.fever);if(G.fever>=100){G.fever=0;G.feverOn=G.fx.feverT;say(G,'fever');}}
function coinMul(G){return G.fx.coin*(1+Math.min(1,Math.floor(G.combo/15)*.25))*(G.x2>0?2:1)*(G.feverOn>0?3:1)*(G.nightT>.5?(stageOf(G).lava?1.4:2):1)*(1+.5*(G.buffs.coin||0));}
function take(G,e){
  const T=e.type;e.hit=true;
  if(T==='coin'){G.coinGot++;const v=G.fx.coin*0+coinMul(G);G.frac=(G.frac||0)+v;const n=Math.floor(G.frac);G.frac-=n;G.coins+=n;gain(G,1);feverUp(G,1.6);say(G,'coin',{x:e.x,d:e.d,n});}
  else if(T==='gem'){G.gems+=1;feverUp(G,4);say(G,'gem',{x:e.x,d:e.d,n:1});}
  else if(T==='fgem'){G.gems+=3;feverUp(G,8);say(G,'gem',{x:e.x,d:e.d,n:3});}
  else if(T==='bub'){G.o2=Math.min(100,G.o2+34);say(G,'bub',{x:e.x,d:e.d});}
  else if(T==='icec'){G.heat=Math.max(0,G.heat-48);say(G,'ice',{x:e.x,d:e.d});}
  else if(T==='heart'){if(G.hp<G.maxHp)G.hp++;else G.coins+=15;say(G,'heart',{x:e.x,d:e.d});}
  else if(T==='star'){G.star=5.5;G.inv=Math.max(G.inv,.2);say(G,'star',{x:e.x,d:e.d});if(G.boss&&G.boss.on)bossHit(G,5,'star');}
  else if(T==='fairy'){G.fairy=12;say(G,'fairy',{x:e.x,d:e.d});}
  else if(T==='chest'){const c=Math.round(18*coinMul(G)*.8+8);G.coins+=c;G.gems+=2;feverUp(G,12);say(G,'chest',{x:e.x,d:e.d,n:c});}
}
function kill(G,e,how){e.hit=true;e.kill=how;say(G,'kill',{x:e.x,d:e.d,id:e.id,type:e.type,how});}
function doParry(G,e){
  G.parries++;/* 한 번 휘두를 때 여럿을 튕겨도 1번으로 침 */if(!G.pUse){G.pUse=1;G.chg--;if(G.chg<=0){G.chg=0;G.pw=0;say(G,'spent');}}G.parryOk=.35;G.pcd=Math.min(G.pcd,.18);gain(G,3);feverUp(G,14);G.o2=Math.min(100,G.o2+3);const n=Math.max(1,Math.round(3*G.fx.coin));G.coins+=n;
  if(e.type==='ink'){e.ref=true;e.vd=26;e.safe=true;say(G,'reflect',{x:e.x,d:e.d,n});return;}
  kill(G,e,'parry');say(G,'parry',{x:e.x,d:e.d,n,type:e.type});
  if(e.type==='iceS')add(G,'icec',{d:e.d+9,x:e.x});
  if(G.fx.bomb||e.type==='mine')for(const o of G.ents)if(o!==e&&!o.hit&&!ITEMS[o.type]&&!HARD[o.type]&&o.type!=='ink'&&o.type!=='fish'&&Math.hypot(o.x-e.x,(o.d-e.d)*K)<(e.type==='mine'?4:2.6))kill(G,o,'blast');
}

/* ---------- 보스: 대왕오징어 ----------
   공격을 피하면 1, 먹물탄을 튕겨 돌려주면 3, 불가사리로 돌진하면 5 의 피해.
   그래서 튕기기를 못 해도 끝까지 피하면 이길 수 있음 */
function bossHit(G,n,how){const b=G.boss;if(!b||!b.on||b.act==='down'||b.act==='intro'||b.act==='roar')return;b.hp=Math.max(0,b.hp-n);say(G,'bosshit',{n,how});
  if(b.mini){if(b.hp<=0){b.act='down';b.T=0;say(G,'bossdown',{mini:true});}return;}
  const ph=b.hp>30?1:b.hp>15?2:3;
  if(b.hp<=0){b.act='down';b.T=0;for(const e of G.ents)if(!ITEMS[e.type])e.hit=true;/* 승리 보물 */for(let i=0;i<26;i++)add(G,i%6===5?'gem':'coin',{d:G.s+20+i*2.1,x:3.0*Math.sin(i*.55)});say(G,'bossdown');}
  else if(ph>b.phase){b.phase=ph;b.act='roar';b.T=0;for(const e of G.ents)if(!ITEMS[e.type])e.hit=true;if(ph===3)add(G,'heart',{d:G.s+34,x:rr(G,-2.5,2.5)});add(G,'bub',{d:G.s+44,x:rr(G,-3,3)});if(ph===3)add(G,'star',{d:G.s+56,x:rr(G,-2.5,2.5)});say(G,'bossphase',{ph});}}
function boss(G,dt){
  const b=G.boss,st=stageOf(G),fx=G.fx;b.T+=dt;b.x=lerp(b.x||0,clamp(G.px*.55+Math.sin(G.t*.8)*1.2,-2.4,2.4),1-Math.exp(-dt*1.2));
  if(!b.on){if(G.s>=62||b.mini){b.on=true;b.act='intro';b.T=0;b.bubT=5;/* 먹물탄을 되돌려줄 수 있게 시작할 때 켜 줌 */ready(G);say(G,'bossintro',{mini:b.mini});}return;}
  if(b.act==='intro'){if(b.T>3.4){b.act='idle';b.T=0;b.cd=1.0;}return;}
  if(b.act==='roar'){if(b.T>1.9){b.act='idle';b.T=0;b.cd=.8;}return;}
  if(b.act==='down'){return;}
  b.bubT-=dt;if(b.bubT<=0){b.bubT=rr(G,8,10);add(G,'bub',{d:G.s+58,x:rr(G,-3,3)});if(G.rnd()<.7)trail(G,G.s+50,4,()=>rr(G,-3,3));}
  b.starT=(b.starT==null?22:b.starT)-dt;if(b.starT<=0){b.starT=rr(G,26,32);add(G,'star',{d:G.s+58,x:rr(G,-3,3)});}
  if(b.act==='idle'){b.cd-=dt;if(b.cd<=0){
      const ph=b.mini?1:b.phase,L=ph===1?['slam','ink','slam','wall']:ph===2?['ink','slam2','wall','ink','slam2']:['slam3','ink','wall','slam2','ink','suck'];b.act=L[b.n%L.length];b.n++;b.T=0;b.hitP=G.hits;
      const ez=[1,1.2,1.4][G.assist];b.tel=(ph===1?.84:ph===2?.70:.60)*ez;b.rep=ph;b.first=1;
      if(b.act.startsWith('slam')){const n=b.act==='slam'?(b.mini?1:2):b.act==='slam2'?2:3;b.lanes=[];const L4=[-3.15,-1.05,1.05,3.15];let me=0;for(let i=1;i<4;i++)if(Math.abs(L4[i]-G.px)<Math.abs(L4[me]-G.px))me=i;const o=[0,1,2,3].filter(i=>i!==me);while(o.length>n-1)o.splice(Math.floor(G.rnd()*o.length),1);b.lanes=[me,...o].map(i=>L4[i]);say(G,'tele',{k:'slam'});}
      if(b.act==='wall'){b.gap=clamp(G.px+sg(G)*rr(G,1.6,3.0),-2.7,2.7);b.gw=ph===1?1.5:ph===2?1.3:1.15;b.wy=ph===1?30:ph===2?26:23;say(G,'tele',{k:'wall'});}
      if(b.act==='ink'){b.shots=ph===1?3:ph===2?4:5;b.shT=.5;}
      if(b.act==='suck'){say(G,'tele',{k:'suck'});}
    }return;}
  if(b.act.startsWith('slam')){const up=b.tel,end=up+.75;
    if(b.T>up&&b.T-dt<=up)say(G,'slam');
    if(b.T>up+.05&&b.T<up+.55)for(const x of b.lanes)if(Math.abs(G.px-x)<(.92+PR*.35)*fx.body)hurt(G,1,'slam');
    /* 2페이즈부터는 내려치기 중에 먹물탄도 날아옴 */if(!b.mini&&b.phase>1){const at=up*.35;if(b.T>at&&b.T-dt<=at){add(G,'ink',{d:G.s+31,x:b.x,ax:clamp(G.px+rr(G,-2.4,2.4),-3.6,3.6),vd:-8*[1,.86,.75][G.assist]});say(G,'inkshot');}}
    if(b.T>end){/* 연속 내려치기: 페이즈 수만큼, 갈수록 빠르게 라빈을 노림 */
      if(!b.mini&&b.rep>1){b.rep--;b.T=0;b.tel=Math.max(.50*[1,1.2,1.4][G.assist],b.tel*.86);const L4=[-3.15,-1.05,1.05,3.15],n=b.lanes.length;let me=0;for(let i=1;i<4;i++)if(Math.abs(L4[i]-G.px)<Math.abs(L4[me]-G.px))me=i;const o=[0,1,2,3].filter(i=>i!==me);while(o.length>n-1)o.splice(Math.floor(G.rnd()*o.length),1);b.lanes=[me,...o].map(i=>L4[i]);say(G,'tele',{k:'slam'});}
      else fin1(G,b);}
  }else if(b.act==='wall'){const v=st.spd+3;b.wy-=v*dt;/* 위로 올라오는 촉수 벽 */const y=b.wy*K-G.oy;if(Math.abs(y)<.62+PR*.5&&Math.abs(G.px-b.gap)>b.gw-PR*.55)hurt(G,1,'wall');if(b.wy<-16)fin1(G,b);
  }else if(b.act==='ink'){b.shT-=dt;if(b.shT<=0&&b.shots>0){b.shots--;b.shT=b.phase===3?.42:b.phase===2?.55:.7;const a=clamp(G.px+rr(G,-.9,.9),-3.6,3.6);add(G,'ink',{d:G.s+30,x:b.x||0,ax:a,vd:-(b.phase===1?9.5:b.phase===2?11:12.5)*[1,.86,.75][G.assist]});say(G,'inkshot');}
    if(b.shots<=0&&!G.ents.some(e=>e.type==='ink'&&!e.hit&&!e.ref))fin1(G,b);
  }else if(b.act==='suck'){/* 소용돌이: 가운데로 빨려 들어감. 가장자리로 버티기 */const k=clamp(b.T/.6,0,1)*clamp((4.2-b.T)/.6,0,1);G.pull=-Math.sign(G.px||.01)*3.0*k;if(b.T>1&&b.T<3.6&&Math.abs(G.px)<.75)hurt(G,1,'suck');if(b.T>4.2){G.pull=0;fin1(G,b);}}
}
function fin1(G,b){if(G.hits===b.hitP&&b.act!=='ink')power(G,1.5);if(G.hits===b.hitP&&b.act!=='ink')bossHit(G,b.act.startsWith('slam')&&!b.mini?1+b.phase:2,'dodge');if(b.act==='down'||b.act==='roar')return;b.act='idle';b.T=0;b.cd=(b.phase===1?.9:b.phase===2?.6:.4)*[1,1.2,1.4][G.assist];}

/* ---------- 한 프레임 ---------- */
function step(G,dt,inp){
  G.t+=dt;const st=stageOf(G),fx=G.fx;
  if(G.state==='dead'){G.stT+=dt;G.spd=lerp(G.spd,1.5,dt*3);G.s+=G.spd*dt;G.ty=0;move(G,dt,0);return;}
  if(G.state==='goal'){G.stT+=dt;G.spd=lerp(G.spd,2,dt*2);G.s+=G.spd*dt;G.oy*=Math.exp(-dt*1.6);G.vy=0;G.d=G.s+G.oy/K;return;}
  if(G.state==='buff')return;
  const pr=G.endless?0:clamp((G.depth-st.d0)/(st.d1-st.d0),0,1);
  /* 낮과 밤 */
  let nt=0;if(st.lava)nt=1;else if(G.endless){if(!st.dark&&G.depth>250){G.cyc+=dt;if(G.cyc%34>20)nt=1;}}else if(st.night)for(const n of st.night)if(pr>n[0]&&pr<n[1])nt=1;
  if(nt&&!G.night)say(G,st.lava?'lavazone':'night');if(!nt&&G.night)say(G,'day');G.night=!!nt;G.nightT=clamp(G.nightT+(nt?dt/1.8:-dt/1.8),0,1);
  /* 속도 */
  G.boost=Math.max(0,G.boost-dt);G.x2=Math.max(0,G.x2-dt);G.star=Math.max(0,G.star-dt);G.fairy=Math.max(0,G.fairy-dt);
  if(G.feverOn>0){G.feverOn-=dt;if(G.feverOn<=0)say(G,'feverend');}
  const inBoss=G.boss&&G.boss.on&&G.boss.act!=='down';
  const v=st.spd*fx.spd*(1+.20*pr+(G.endless?Math.min(.55,G.depth/7000):0))*(G.boost>0?1.45:1)*(G.star>0?1.35:1)*(G.feverOn>0?1.25:1)*[1,.95,.9][G.assist]*(G.boss&&G.boss.on&&G.boss.act==='down'?1.5:1)*(inBoss?1:G.oy>0?1+.30*G.oy/DOWN:1+.24*G.oy/UP);
  G.spd=lerp(G.spd,v,1-Math.exp(-dt*3));G.s+=G.spd*dt;
  if(G.boss&&!G.boss.mini&&G.boss.on){const b=G.boss,a=st.d0+62,z=st.d1-60;b.dr=lerp(b.dr==null?0:b.dr,1-b.hp/b.max,1-Math.exp(-dt*1.2));if(b.act!=='down')G.depth=a+(z-a)*b.dr;else G.depth+=G.spd*dt*1.6;}
  else if(!(G.boss&&G.boss.mini&&G.boss.on))G.depth+=G.spd*dt;
  /* 이동 */
  if(inp.parry&&G.chg>0&&G.pcd<=0&&G.parry<=0){G.parry=.34;G.pUse=0;G.pcd=fx.parryCd;say(G,'swing');}
  G.parry=Math.max(0,G.parry-dt);G.pcd=Math.max(0,G.pcd-dt);G.inv=Math.max(0,G.inv-dt);
  let push=G.pull||0;if(st.current&&!inBoss){const c=Math.sin(G.s*.045);G.cur=c>.25?1:c<-.25?-1:0;push+=G.cur*2.1;}else G.cur=0;
  if(inp.tx!=null)G.tx=inp.tx;if(inp.ty!=null)G.ty=inp.ty;move(G,dt,push);
  /* 산소, 열기 */
  G.o2-=st.o2*fx.oxy*Math.pow(.8,G.buffs.oxy||0)*(G.endless?1+Math.min(.5,G.depth/10000):1)*(G.feverOn>0||(G.boss&&(G.boss.act==='intro'||G.boss.act==='down'))?0:1)*dt;
  if(G.o2<26&&!G.o2low){G.o2low=1;say(G,'o2low');}if(G.o2>34)G.o2low=0;
  if(G.o2<=0){G.o2=32;G.inv=0;hurt(G,1,'o2');}
  if(G.nightT>.05)G.heat=Math.min(100,G.heat+6.6*G.nightT*fx.heat*dt);else G.heat=Math.max(0,G.heat-20*dt);
  if(G.heat>=100){G.heat=58;G.inv=0;hurt(G,1,'heat');}
  if(fx.shieldCd&&!G.shield){G.shT+=dt;if(G.shT>=fx.shieldCd){G.shield=true;G.shT=0;say(G,'shieldup');}}
  if(G.comboT>0){G.comboT-=dt;if(G.comboT<=0)G.combo=0;}
  /* 무한 모드 사건 */
  if(G.endless){const bi=Math.floor(G.depth/300)%9;if(bi!==G.biome){if(G.biome>=0)say(G,'biome',{i:bi});G.biome=bi;}
    if(G.depth>=G.nextMini&&!G.boss){G.boss={on:false,hp:8+Math.floor(G.depth/1500)*2,max:8+Math.floor(G.depth/1500)*2,phase:Math.min(3,Math.floor(G.depth/1500)),act:'wait',k:0,T:0,cd:2,n:0,mini:true};G.nextMini+=1500;}
    if(G.boss&&G.boss.act==='down'&&G.boss.T>2.6){G.boss=null;G.next=G.s+40;G.gems+=8;}
    if(G.depth>=G.nextBuff&&!G.boss){G.nextBuff+=1000;const p=PD.BUFFS.slice().sort(()=>G.rnd()-.5).slice(0,3);G.offer=p;G.state='buff';say(G,'buff',{list:p});}
  }
  if(!(G.boss&&(G.boss.on&&G.boss.mini)))spawn(G);if(G.boss)boss(G,dt);
  /* 물체 */
  const magR=Math.max(fx.mag,G.fairy>0?3.6:0,G.feverOn>0?3.2:0)+(G.buffs.mag||0)*1.1;
  for(const e of G.ents){if(e.hit)continue;e.t+=dt;
    switch(e.type){
      case'jelly':e.x=e.bx+Math.sin(e.t*e.w+e.seed+(e.ph||0))*e.amp;break;
      case'puffer':{e.pt+=dt*(.8+.2*e.w);const c=e.pt%3.2;e.inf=c<1.3?0:c<1.6?(c-1.3)/.3:c<2.9?1:(3.2-c)/.3;e.r=lerp(.48,1.0,e.inf);break;}
      case'crab':{/* 달리다 멈칫: 멈출 때가 지나갈 기회 */const c=(e.t+e.seed)%2.1;e.go=c<1.35?1:0;e.x+=e.vx*dt*(e.go?1.12:.08);}if(e.x>3.7){e.x=3.7;e.vx=-Math.abs(e.vx);}if(e.x<-3.7){e.x=-3.7;e.vx=Math.abs(e.vx);}break;
      case'fish':e.x+=e.vx*dt;break;
      case'statue':if(e.gate){const c=clamp(e.o.cx+Math.sin(e.t*.75*e.q+e.o.ph)*e.o.w,-1.7,1.7);e.vx=0;e.x=c+e.gate*(e.o.gap+e.hw);}else{e.x+=e.vx*dt;if(Math.abs(e.x)>2.65){e.x=2.65*Math.sign(e.x);e.vx*=-1;}}break;
      case'angler':{const dy=e.d-G.d;if(dy>2&&dy<34){e.vx=lerp(e.vx,clamp(G.px-e.x,-1,1)*e.v,dt*3);e.x+=e.vx*dt;}break;}
      case'lava':e.d+=e.vd*dt;break;
      case'shark':{const dy=e.d-G.s;
        if(e.st===0){if(dy<21){e.st=1;e.w=1.0*[1,1.25,1.45][G.assist]/Math.max(.9,e.q);e.d=G.s+dy;say(G,'warn',{id:e.id});}else break;}
        if(e.st===1){e.w-=dt;/* 라빈이 있는 높이를 노리지만 천천히 따라가므로 위아래로 빠져나갈 수 있음 */e.aim=e.aim==null?G.oy/K:e.aim+clamp(G.oy/K-e.aim,-7*dt,7*dt);e.rel=Math.max(3.5+e.aim,(e.rel==null?dy:e.rel)-G.spd*dt*.85);e.d=G.s+e.rel;e.x+=((e.side*5.6)-e.x)*Math.min(1,dt*5);if(e.w<=0){e.st=2;e.vx=-e.side*9.8*e.q;e.near2=0;say(G,'dash',{id:e.id});}}
        else if(e.st===2){e.x+=e.vx*dt;if(e.x*Math.sign(e.vx)>7){if(!fx.shark)power(G,1.5);e.n--;if(e.n>0){e.st=1;e.side=Math.sign(e.x);e.face=-e.side;e.rel=14+Math.max(0,G.oy/K);e.w=.95;e.d=G.s+e.rel;say(G,'warn',{id:e.id});}else e.hit=true;}}
        break;}
      case'ink':if(e.ref){e.d+=e.vd*dt;e.x+=((G.boss&&G.boss.x||0)-e.x)*Math.min(1,dt*3);if(e.d-G.s>27){e.hit=true;bossHit(G,3,'reflect');}}else{e.d+=(e.vd+G.spd)*dt;e.x+=(e.ax-e.x)*Math.min(1,dt*2.2);}break;
    }
    const dy=(e.d-G.d)*K;
    if(ITEMS[e.type]){
      if(e.type!=='goal'&&magR>0&&(e.type==='coin'||e.type==='gem'||e.type==='fgem'||e.type==='bub'||e.type==='icec')){const dx=G.px-e.x,D=Math.hypot(dx,dy);if(D<magR&&D>.1){const v2=(9+G.spd*K)*dt/D;e.x+=dx*v2;e.d-=dy*v2/K;}}
      if(e.type!=='goal'&&Math.hypot(e.x-G.px,(e.d-G.d)*K)<e.r+PR+.22)take(G,e);continue;}
    if(e.type==='fish'||e.safe)continue;
    /* 튕기기 */
    const hw=e.hw||0,ex=hw?Math.max(0,Math.abs(G.px-e.x)-hw):Math.abs(G.px-e.x),D=e.type==='shark'?Math.hypot(Math.max(0,ex-1.0),dy):Math.hypot(ex,dy);
    e.near=D<4;
    if(G.parry>0&&!HARD[e.type]&&D<e.r+1.45*fx.parryR){doParry(G,e);continue;}
    if(D<(e.r+PR-.16)*fx.body){
      if(G.star>0||G.feverOn>0){if(!HARD[e.type]){kill(G,e,'smash');gain(G,2);G.coins+=2;}continue;}
      if(e.type==='shark'&&fx.shark)continue;
      if(e.type==='lava'&&fx.lavaOk){kill(G,e,'melt');G.heat=Math.min(100,G.heat+8);continue;}
      const dm=(e.type==='jelly'||e.type==='puffer')?fx.jelly:1;const was=G.inv<=0;hurt(G,dm,e.type,e);if(was&&!HARD[e.type])kill(G,e,'bump');
    }else if(dy<-.2&&!e.nm){e.nm=1;const nr=D<e.r+PR+.75&&G.inv<=0;if(e.type!=='shark')power(G,(nr?2:1)*(e.gate?.5:1));if(nr){G.near++;gain(G,1);feverUp(G,5);say(G,'near',{x:e.x,d:e.d});}}
  }
  G.ents=G.ents.filter(e=>!e.hit&&e.d>G.s-26&&Math.abs(e.x)<13);
  if(G.parryOk)G.parryOk=Math.max(0,G.parryOk-dt);
  /* 도착 */
  if(!G.endless&&G.state==='play'){if(!G.goalAt&&st.d1-G.depth<50&&(!G.boss||G.boss.act==='down')){G.goalAt=1;add(G,'goal',{d:G.s+(st.d1-G.depth)*(G.boss?.62:1),x:0,r:3});}
    if(G.depth+G.oy/K*(G.boss?1.6:1)>=st.d1){G.depth=st.d1;G.state='goal';G.stT=0;say(G,'goal');}}
}
function move(G,dt,push){
  const st=stageOf(G),ag=G.fx.agi*(1+.15*(G.buffs.agi||0)),mx=14.5*ag,ice=st.slip&&!G.endless||(G.endless&&st.slip),acc=ice?5.2*G.fx.slipPen:32;
  /* 손가락을 바로 따라가되 멈출 때는 부드럽게 */const want=clamp((G.tx-G.px)*(ice?6:17*(.55+.45*ag)),-mx,mx),turn=!ice&&want*G.vx<0?1.35:1;G.vx+=(want-G.vx)*(1-Math.exp(-acc*turn*dt));G.px+=(G.vx+(push||0))*dt;
  if(G.px>HALF){G.px=HALF;if(G.vx>0)G.vx=0;}if(G.px<-HALF){G.px=-HALF;if(G.vx<0)G.vx=0;}
  /* 위아래: 물살을 거슬러 오르는 쪽이 조금 느림 */const bs=G.boss&&G.boss.on&&G.boss.act!=='down',lo=bs?DOWN_BOSS:DOWN;G.ty=clamp(G.ty,-UP,lo);const wy=clamp((G.ty-G.oy)*13,-9*ag,13*ag);G.vy+=(wy-G.vy)*(1-Math.exp(-26*dt));G.oy=clamp(G.oy+G.vy*dt,-UP,DOWN);G.d=G.s+G.oy/K;
}
function pickBuff(G,id){G.buffs[id]=(G.buffs[id]||0)+1;if(id==='hp'){G.maxHp++;G.hp=G.maxHp;}G.state='play';G.inv=2;}

/* 결과 정산 */
function settle(G,S){
  const clear=G.state==='goal'||G.state==='clear',st=PD.STAGES[G.stage],r={clear,lv0:PD.lvOf(S.xp),coins:G.coins,gems:G.gems,xp:Math.max(0,Math.floor(G.depth-G.startD)),stars:0};
  if(!clear&&!G.endless)r.coins=Math.round(G.coins*.7);
  if(clear){r.coinRate=G.coinSeen?G.coinGot/G.coinSeen:1;r.stars=1+(r.coinRate>=.6?1:0)+(G.hits===0?1:0);r.first=!S.stars[G.stage]&&S.stageUnlocked<=G.stage+1;if(r.first)r.gems+=12+G.stage*3;
    S.stars[G.stage]=Math.max(S.stars[G.stage]||0,r.stars);S.best[G.stage]=Math.max(S.best[G.stage]||0,r.coins);S.fails[G.stage]=0;S.stageUnlocked=Math.max(S.stageUnlocked,Math.min(10,G.stage+2));if(G.stage===9)S.clearedAll=true;
    r.newSuit=r.first?PD.SUITS.filter(q=>q.need===G.stage+1).map(q=>q.name):[];}
  else if(!G.endless)S.fails[G.stage]=(S.fails[G.stage]||0)+1;
  if(G.endless){r.rec=G.depth>S.bestDepth;S.bestDepth=Math.max(S.bestDepth,Math.floor(G.depth));}
  S.coins+=r.coins;S.gems+=r.gems;S.xp+=r.xp;r.lv1=PD.lvOf(S.xp);if(r.lv1>r.lv0){r.lvGem=(r.lv1-r.lv0)*5;S.gems+=r.lvGem;}return r;
}
PD.Core={PMAX,ready,UP,DOWN,DOWN_BOSS,newRun,step,settle,pickBuff,stageOf,ITEMS,HARD,RAD,add};
})(typeof window!=='undefined'?window:globalThis);
