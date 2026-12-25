/* ================================================================
   data.js : 스테이지, 수트, 성장, 저장 (화면과 무관한 데이터)
   ================================================================ */
(function(R){
"use strict";
const PD=R.PD=R.PD||{};
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* 문구 번역: 한국어 문장을 넣으면 지금 언어로 돌려줌 (표는 i18n.js) */
PD.lang='ko';const IX={en:0,ja:1,zh:2};
PD.L=(k,...a)=>{const t=R.I18N&&R.I18N.t[k],i=IX[PD.lang],s=i==null?k:t?t[i]:k;return a.length?s.replace(/\{(\d)\}/g,(_,n)=>a[n]):s;};
const L=PD.L;

/* ---------- 난이도 표 ----------
   len 길이(m), spd 하강속도(m/s), gap 패턴 간격(m), es 몬스터 속도 배율, o2 초당 산소 소모,
   bub 공기방울 간격(m), pn 튕기기를 켜는 데 필요한 피하기 횟수, night 용암의 밤 구간(진행도), pats [패턴, 비중, 등장 진행도], lv 난이도(1~5 조개)
   새 몬스터는 처음 25% 구간에 혼자 나와 배우고, 중반부터 섞여 나온다. */
PD.STAGES=[
 {name:'햇살 연안',   d0:0,   d1:450,  spd:8.6, gap:15,es:.75,o2:1.9,bub:88, lv:1,rec:'basic', pn:5,top:'#7fe3ff',bot:'#1c86d6',biome:'reef',
  pats:[['jelly1',5,0],['fish',2,0],['rest',3,0],['jelly2',3,.45]],tip:'해파리 사이로 쏙쏙! 코인 길이 안전한 길이야'},
 {name:'물고기 떼',   d0:450, d1:900,  spd:9.3, gap:12.5,es:.9,o2:2.1,bub:88, lv:1,rec:'basic', pn:6,top:'#57ccff',bot:'#0f6fc4',biome:'school',night:[[.72,.90]],
  pats:[['puf1',4,0],['fish',3,0],['rest',2,0],['jelly1',2,.2],['puf2',3,.4],['jelly2',2,.5]],tip:'복어가 작아졌을 때 지나가자!'},
 {name:'산호초 정원', d0:900, d1:1380, spd:9.8, gap:11,es:.95,o2:2.2,bub:90, lv:2,rec:'tube', pn:7,top:'#3fc0ee',bot:'#0a5aa8',biome:'coral',current:1,night:[[.55,.76]],
  pats:[['jelly2',3,0],['puf1',2,0],['rest',2,0],['jelly3',3,.3],['puf2',3,.35],['chest',1,.3],['fish',1,0]],tip:'물살이 옆으로 밀어! 반대로 버티자'},
 {name:'켈프 숲',     d0:1380,d1:1860, spd:9.9,gap:14,es:.80,o2:2.3,bub:92, lv:2,rec:'tube', pn:6,top:'#46c39c',bot:'#06574f',biome:'kelp',night:[[.42,.64]],
  pats:[['crab1',4,0],['rest',2,0],['jelly2',3,.2],['crab2',2,.6],['puf2',2,.4],['jelly3',2,.5],['chest',1,.3]],tip:'꽃게는 옆으로만 달려. 지나간 뒤를 노려!'},
 {name:'난파선',      d0:1860,d1:2370, spd:11,gap:8.4,es:1.05,o2:2.4,bub:94, lv:3,rec:'shark', pn:6,top:'#2f8fd0',bot:'#0a3479',biome:'wreck',night:[[.40,.60]],
  pats:[['shark1',4,0],['mine1',3,.12],['rest',2,0],['chest',2,.1],['crab1',1,.3],['mine3',4,.3],['shark2',3,.5]],tip:'빨간 선이 보이면 상어가 돌진해! 위아래로 피하자'},
 {name:'침몰 유적',   d0:2370,d1:2880, spd:10.4,gap:11.5,es:.86,o2:2.5,bub:96, lv:3,rec:'tube', pn:7,top:'#4d62c8',bot:'#121a5e',biome:'ruins',night:[[.35,.52],[.80,.93]],
  pats:[['stat1',4,0],['rest',2,0],['stat2',4,.25],['puf2',2,.3],['jelly3',2,.35],['chest',2,.1],['mine1',1,.5]],tip:'석상은 튕길 수 없어. 빈틈으로 빠져나가!'},
 {name:'심해 협곡',   d0:2880,d1:3420, spd:10.6,gap:10.2,es:.97,o2:3.1,bub:92, lv:4,rec:'cat', pn:7,top:'#26348f',bot:'#070b34',biome:'canyon',dark:1,
  pats:[['ang1',4,0],['rest',2,0],['jelly2',2,.1],['ang2',3,.4],['stat1',2,.35],['mine3',2,.4],['jelly3',2,.5],['chest',1,.2]],tip:'깜깜해! 아귀 불빛을 조심하고 산소를 아껴'},
 {name:'열수 분출구', d0:3420,d1:3960, spd:11.2,gap:9.8,es:1.0,o2:2.6,bub:96, lv:4,rec:'heat', pn:8,top:'#8a2a10',bot:'#25060c',biome:'vent',lava:1,
  pats:[['lava1',5,0],['rest',2,0],['lava2',4,.25],['ang1',2,.35],['mine1',2,.3],['crab2',2,.5],['chest',1,.2]],tip:'열기 게이지가 차기 전에 얼음 결정을 먹어!'},
 {name:'빙하 동굴',   d0:3960,d1:4530, spd:13.2,gap:3.6,es:1.32,o2:2.8,bub:96, lv:4,rec:'cat', pn:8,top:'#a4e8ff',bot:'#1c5b9e',biome:'ice',slip:1,
  pats:[['ice1',5,0],['rest',2,0],['ice2',5,.2],['jelly3',2,.3],['crab2',2,.35],['shark1',2,.5],['stat2',1,.6],['chest',1,.2]],tip:'미끌미끌! 미리미리 방향을 바꾸자'},
 {name:'해구 최심부', d0:4530,d1:5100, spd:10.2,gap:13,es:1,o2:2.2,bub:80, lv:5,rec:'tube', pn:4,top:'#1b2a7a',bot:'#02051c',biome:'abyss',dark:1,boss:1,
  pats:[['ang1',3,0],['jelly2',3,0],['rest',2,0],['mine1',1,0]],tip:'먹물탄을 튕겨서 대왕오징어에게 돌려줘!'},
];
PD.K=.37;            /* 1m = 0.37 월드 단위 */
PD.HALF=4.15;        /* 좌우 이동 한계 */
PD.PR=.50;           /* 라빈 판정 반지름 */

/* ---------- 성장 ---------- */
PD.lvXp=l=>260*(l-1)*(l-1);                         /* 레벨 l 에 필요한 누적 하강(m) */
PD.lvOf=xp=>1+Math.floor(Math.sqrt(Math.max(0,xp)/260));
PD.PERKS=[
 {lv:3, name:'긴 숨',        d:'산소가 10% 천천히 줄어요'},
 {lv:4, name:'튼튼한 심장',  d:'하트 +1, 은빛 배지'},
 {lv:6, name:'번개 손',      d:'튕기기 힘이 20% 빨리 모여요'},
 {lv:7, name:'폭탄 튕기기',  d:'튕기면 주변 몬스터도 날아가요, 금빛 배지'},
 {lv:9, name:'용감한 심장',  d:'하트 +1'},
 {lv:11,name:'한 번 더!',    d:'한 판에 한 번 다시 일어나요, 다이아 배지'},
 {lv:13,name:'긴 피버',      d:'피버가 3초 길어져요'},
 {lv:16,name:'전설의 심장',  d:'하트 +1'},
];
PD.maxHp=l=>3+(l>=4?1:0)+(l>=9?1:0)+(l>=16?1:0);

/* ---------- 수트 ---------- */
PD.SUITS=[
 {id:'basic',name:'기본 저지',   max:5,cost:{},       col:'#e23a3a',pro:'튕기기 범위가 넓고 PERFECT가 쉬워요',con:'특별한 능력은 없어요'},
 {id:'tube', name:'오리튜브',    max:5,cost:{c:500},  col:'#ffcf33',pro:'보호막이 저절로 다시 생겨요',con:'움직임이 15% 느려요'},
 {id:'shark',name:'샤크 수트',   max:5,cost:{g:60},   col:'#7fb3d1',need:3,pro:'상어가 안 물고, 움직임도 빨라요',con:'해파리와 복어에게 2배로 아파요'},
 {id:'robo', name:'로보 수트',   max:5,cost:{g:90},   col:'#45c8ff',pro:'코인과 아이템을 끌어당겨요',con:'산소가 30% 빨리 줄어요'},
 {id:'heat', name:'마그마 수트', max:5,cost:{c:1500}, col:'#ff7a3d',need:6,pro:'열기에 강하고 용암 방울을 견뎌요',con:'빙하에서 25% 더 미끄러져요'},
 {id:'cat',  name:'아쿠아캣',    max:5,cost:{g:75},   col:'#5fe0d8',pro:'몸이 날렵해 잘 안 부딪히고 산소를 아껴요',con:'코인을 20% 적게 얻어요'},
 {id:'gold', name:'골드 수트',   max:5,cost:{g:160},  col:'#ffd23d',need:10,pro:'코인 2배, 피버도 2배로 차올라요',con:'하트가 2개뿐이에요'},
];
PD.suit=id=>PD.SUITS.find(s=>s.id===id)||PD.SUITS[0];
PD.upCost=(s,lv)=>Math.round((s.cost.c||((s.cost.g||60)*6))*.42*lv/10)*10+120;
PD.suitText=(id,lv)=>{lv=Math.max(1,lv);const f=PD.fx(id,lv,{},1);switch(id){
  case'basic':return L('튕기기 범위 +{0}%',Math.round((f.parryR-1)*100));case'tube':return L('보호막 재생 {0}초',f.shieldCd.toFixed(0));case'shark':return L('상어 무시, 이동 +{0}%',Math.round((f.agi-1)*100));
  case'robo':return L('자석 반경 {0}',f.mag.toFixed(1));case'heat':return L('열기 -{0}%',Math.round((1-f.heat)*100));case'cat':return L('부딪힘 -{0}%, 산소 -{1}%',Math.round((1-f.body)*100),Math.round((1-f.oxy)*100));case'gold':return L('코인 x{0}',f.coin.toFixed(1));}return'';};
/* 장착 효과 계산 */
PD.fx=(id,lv,up,rl)=>{
  up=up||{};const f={agi:1,spd:1,oxy:1,heat:1,coin:1,body:1,parryR:1,parryCd:.8,pgain:1,pz:.11,shieldCd:0,shark:false,mag:0,hpFix:0,fever:1,feverT:7,slipPen:1,jelly:1,lavaOk:false,bomb:false,revive:false};
  if(id==='basic'){f.parryR=1.12+.04*lv;f.pz=.13+.012*lv;}
  if(id==='tube'){f.shieldCd=37-3.4*lv;f.agi=.85;}
  if(id==='shark'){f.shark=true;f.agi=1.10+.025*lv;f.spd=1.05;f.jelly=2;}
  if(id==='robo'){f.mag=1.9+.35*lv;f.oxy=1.3;}
  if(id==='heat'){f.heat=Math.max(.12,.45-.065*lv);f.lavaOk=true;f.slipPen=.75;}
  if(id==='cat'){f.oxy=.78-.05*lv;f.parryCd=.55;f.coin=.8;f.body=.74-.02*lv;}
  if(id==='gold'){f.coin=1.9+.1*lv;f.fever=2;f.hpFix=2;}
  f.agi*=1+.06*(up.fin||0);f.spd*=1+.015*(up.fin||0);f.oxy*=Math.pow(.92,up.oxy||0);if(up.mag)f.mag=Math.max(f.mag,.9+.38*up.mag);
  f.agi*=1+Math.min(.15,.01*(rl-1));if(rl>=3)f.oxy*=.9;if(rl>=6)f.pgain=1.2;if(rl>=7)f.bomb=true;if(rl>=11)f.revive=true;if(rl>=13)f.feverT+=3;return f;};
PD.UPG=[
 {id:'fin',name:'슈퍼 오리발',d:'더 날쌔게 움직여요',max:5,cost:l=>90+l*110},
 {id:'oxy',name:'왕큰 산소통',d:'산소가 8%씩 천천히 줄어요',max:5,cost:l=>90+l*110},
 {id:'mag',name:'코인 자석',  d:'어떤 수트든 코인을 끌어당겨요',max:5,cost:l=>120+l*130},
];
/* 무한 모드에서 1000m마다 고르는 임시 능력 */
PD.BUFFS=[
 {id:'hp',name:'하트 +1',d:'최대 하트가 늘고 모두 회복',ic:'heart'},{id:'oxy',name:'아가미',d:'산소 소모 -20%',ic:'bub'},{id:'coin',name:'황금 바다',d:'코인 +50%',ic:'coin'},
 {id:'mag',name:'왕자석',d:'끌어당기는 범위 증가',ic:'fairy'},{id:'agi',name:'돌고래 꼬리',d:'이동 +15%',ic:'star'},{id:'parry',name:'반사 신경',d:'튕기기 횟수 +1, 힘도 빨리 모임',ic:'icec'},
];

/* ---------- 저장 ---------- */
const KEY='pongdang_v4';
const S=PD.SAVE={v:4,coins:0,gems:0,stageUnlocked:1,best:{},stars:{},fails:{},bestDepth:0,xp:0,suits:{basic:1},suit:'basic',up:{fin:0,oxy:0,mag:0},sound:true,sens:1,free:true,ctl:0,lang:'',clearedAll:false,seen:{},cloud:{url:'',user:'',pin:''}};
PD.storageOK=true;
const F=['coins','gems','stageUnlocked','bestDepth','xp','suit','clearedAll'];
function norm(){if(!S.suits||!S.suits.basic)S.suits=Object.assign({basic:1},S.suits);if(!S.suits[S.suit])S.suit='basic';S.stageUnlocked=clamp(S.stageUnlocked|0||1,1,10);for(const k of['best','stars','fails','seen'])S[k]=S[k]||{};S.up=Object.assign({fin:0,oxy:0,mag:0},S.up);}
PD.exportData=()=>({v:4,coins:S.coins,gems:S.gems,stageUnlocked:S.stageUnlocked,best:S.best,stars:S.stars,bestDepth:S.bestDepth,xp:S.xp,suits:S.suits,suit:S.suit,up:S.up,clearedAll:S.clearedAll});
PD.applyData=d=>{if(!d)return false;for(const k of F)if(d[k]!==undefined)S[k]=d[k];for(const k of['best','stars','suits'])if(d[k])S[k]=d[k];if(d.up)Object.assign(S.up,d.up);norm();PD.persistLocal();return true;};
PD.persistLocal=()=>{try{R.localStorage.setItem(KEY,JSON.stringify(S));}catch(e){PD.storageOK=false;}};
PD.persist=()=>{PD.persistLocal();if(PD.onPersist)PD.onPersist();};
PD.load=()=>{
  try{const L=R.localStorage;const raw=L.getItem(KEY);
    if(raw){const d=JSON.parse(raw);for(const k in S)if(d[k]!==undefined&&k!=='v')S[k]=d[k];/* 조작이 바뀌었으므로 빠르기는 새 기준의 보통에서 다시 시작 */if(!d.ctl){S.sens=1;S.seen=S.seen||{};}}
    else{/* 이전 버전(v2, v3) 기록을 이어받음: 항목별로 더 좋은 쪽을 사용 */
      let got=false;for(const k of['pongdang_rabin_v2','pongdang_v3']){const r=L.getItem(k);if(!r)continue;const d=JSON.parse(r);got=true;
        for(const q of['coins','gems','stageUnlocked','bestDepth','xp'])S[q]=Math.max(S[q],Math.floor(+d[q]||0));S.clearedAll=S.clearedAll||!!d.clearedAll;if(d.sound!==undefined)S.sound=!!d.sound;
        for(const q in d.suits||{})S.suits[q]=Math.max(S.suits[q]||0,d.suits[q]|0);for(const q in d.up||{})S.up[q]=Math.max(S.up[q]||0,d.up[q]|0);if(d.suit)S.suit=d.suit;if(d.cloud&&d.cloud.user)Object.assign(S.cloud,d.cloud);}
      PD.migrated=got;}
    S.ctl=1;norm();}catch(e){PD.storageOK=false;}
};
PD.wipe=()=>{try{for(const k of[KEY,'pongdang_rabin_v2','pongdang_v3'])R.localStorage.removeItem(k);}catch(e){}};
PD.clamp=clamp;
})(typeof window!=='undefined'?window:globalThis);
