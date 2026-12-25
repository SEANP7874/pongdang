require('./src/data.js');require('./src/core.js');
const PD=globalThis.PD,{Core,K,PR,clamp}=PD;
const BOT={kid:{delay:.40,think:.30,sight:15,noise:.55,parry:.12,pred:.15,miss:.14},mid:{delay:.27,think:.18,sight:22,noise:.30,parry:.40,pred:.6,miss:.05},pro:{delay:.17,think:.10,sight:32,noise:.12,parry:.8,pred:1,miss:.01}};
function predX(e,tc,pred,G){let x=e.x;if(!pred)return x;const T=Math.min(tc,2)*pred;
  if(e.type==='jelly')x=e.bx+Math.sin((e.t+T)*e.w+e.seed+(e.ph||0))*e.amp;else if(e.type==='crab'||(e.type==='statue'&&!e.gate)){const L=e.type==='crab'?3.7:2.65;x=e.x+e.vx*T;while(Math.abs(x)>L)x=Math.sign(x)*2*L-x;}
  else if(e.gate)x=clamp(e.o.cx+Math.sin((e.t+T)*.75*e.q+e.o.ph)*e.o.w,-1.7,1.7)+e.gate*(e.o.gap+e.hw);else if(e.type==='ink')x=e.ax;return x;}
function decide(G,b,R){let best=0,bc=1e9;const hz=[],it=[];
  for(const e of G.ents){if(e.hit||e.safe||e.type==='fish')continue;const dm=e.d-G.d;if(dm<-3||dm>b.sight)continue;if(Core.ITEMS[e.type]){it.push([e.x,dm,e.type]);continue;}
    if(e.type==='shark'){if(G.fx.shark)continue;/* 예고선을 보고 상어가 지나갈 자리를 피함 */if(e.st>=1){const tc=dm/Math.max(4,G.spd),wt=e.st===1?e.w:0;if(e.gs==null)e.gs=(R()-.5)*b.noise*4;hz.push([e.x+(e.st===1?-e.side*9.8*e.q:e.vx)*Math.max(0,tc-wt)+e.gs,dm,{r:1.6,type:'shark'}]);}continue;}
    if(e.missFor==null)e.missFor=R()<b.miss?1:0;if(e.missFor&&dm>5)continue;
    const vr=e.type==='ink'?8.5:G.spd-(e.vd||0),tc=Math.max(0,dm/Math.max(4,vr));hz.push([predX(e,tc,b.pred,G),dm,e]);}
  const B=G.boss;
  for(let x=-3.9;x<=3.9;x+=.39){let c=Math.abs(x-G.px)*.10+Math.abs(x)*.03;
    for(const[ex,dm,e]of hz){if(ex==null){const d=Math.abs(dm*K);if(d<2)c+=(2-d)*3;continue;}
      const need=(e.type==='puffer'?1.0:e.r)+(e.hw||0)+PR+.25,g=need-Math.abs(x-ex);if(g>0)c+=g*5*(dm<9?1.6:1)*Math.max(.25,1-dm/40);
      /* 가로질러 가야 하면 위험 */if(dm<4.5&&((ex-G.px)*(ex-x)<0))c+=4;}
    for(const[ix,dm,t]of it){const near=Math.abs(x-ix);if(near<.6)c-=(t==='bub'?(G.o2<55?6:1.2):t==='icec'?(G.heat>35?5:1):t==='heart'||t==='star'?4:t==='coin'?.28:1)*Math.max(.2,1-dm/40);}
    if(B&&B.on){if(B.act.startsWith('slam')&&B.lanes&&B.T<B.tel+.6)for(const l of B.lanes)if(Math.abs(x-l)<1.25)c+=9;if(B.act==='wall'&&B.wy>G.oy/K-2)c+=Math.max(0,Math.abs(x-B.gap)-(B.gw-.6))*7;if(B.act==='suck'&&Math.abs(x)<2)c+=8;}
    c+=(R()-.5)*b.noise;if(c<bc){bc=c;best=x;}}
  return best+(R()-.5)*b.noise*1.2;}
function play(o,b,seed){const R=((a)=>()=>{a=(a*16807)%2147483647;return a/2147483647;})(seed*7919%2147483646+1);const G=Core.newRun(Object.assign({seed},o));if(module.exports.setup)module.exports.setup(G);let th=0,q=[],T=0;const dt=1/60;const why={};
  while(T<(o.max||240)){T+=dt;th-=dt;if(th<=0){th=b.think*(.8+.4*R());q.push([T+b.delay,decide(G,b,R)]);}
    const inp={};while(q.length&&q[0][0]<=T)inp.tx=q.shift()[1];
    if(G.chg>0&&G.pcd<=0)for(const e of G.ents)if(!e.hit&&!Core.ITEMS[e.type]&&!Core.HARD[e.type]&&e.type!=='fish'&&!e.safe){const D=Math.hypot(e.x-G.px,(e.d-G.d)*K);if(D<e.r+1.7&&e.d>G.d-1){if(e.pr==null)e.pr=R()<b.parry;if(e.pr)inp.parry=true;}}
    G.ev.length=0;Core.step(G,dt,inp);for(const v of G.ev)if(v.t==='hurt')why[v.why]=(why[v.why]||0)+1;else if(v.t==='ready')G.nR=(G.nR||0)+1;
    if(G.state==='buff')Core.pickBuff(G,G.offer[0].id);if(G.state==='dead'||G.state==='goal')break;}
  return{G,T,why};}
const newSave=()=>({coins:0,gems:0,stageUnlocked:1,best:{},stars:{},fails:{},bestDepth:0,xp:0,suits:{basic:1},suit:'basic',up:{fin:0,oxy:0,mag:0}});
function shop(S,st){/* 아이처럼 되는 대로 구매, 추천 수트가 있으면 장착 */
  for(let g=0;g<6;g++){let did=false;for(const s of PD.SUITS)if(!S.suits[s.id]&&(!s.need||S.stageUnlocked>s.need)){if(s.cost.c&&S.coins>=s.cost.c){S.coins-=s.cost.c;S.suits[s.id]=1;did=true;}else if(s.cost.g&&s.id!=='gold'&&S.gems>=s.cost.g){S.gems-=s.cost.g;S.suits[s.id]=1;did=true;}}
    for(const u of PD.UPG){const l=S.up[u.id];if(l<5&&S.coins>=u.cost(l)&&(S.suits.tube||u.cost(l)<250)){S.coins-=u.cost(l);S.up[u.id]++;did=true;break;}}if(!did)break;}
  const r=PD.STAGES[st].rec;S.suit=S.suits[r]?r:(S.suits.tube?'tube':'basic');}
module.exports={play,BOT,newSave,shop,PD};
if(require.main===module){const N=+process.argv[2]||60;
  for(const k of['kid','mid','pro']){const A=PD.STAGES.map(()=>({try1:0,tr:0,n:0,T:0,hp:0,rd:0,pr:0,lv:0,why:{},c:0,g:0,st:0}));
    for(let c=0;c<N;c++){const S=newSave();for(let s=0;s<10;s++){let t=0,ok=false;while(!ok&&t<12){t++;shop(S,s);const lv=PD.lvOf(S.xp);const r=play({save:S,stage:s},BOT[k],c*1000+s*37+t);if(t===1){A[s].lv+=lv;A[s].T+=r.T;A[s].rd+=r.G.nR||0;A[s].pr+=r.G.parries;for(const w in r.why)A[s].why[w]=(A[s].why[w]||0)+r.why[w];}const z=Core.settle(r.G,S);ok=z.clear;if(ok){A[s].st+=z.stars;if(t===1)A[s].try1++;}A[s].c+=z.coins;}A[s].tr+=t;A[s].n++;if(!ok)S.stageUnlocked=Math.max(S.stageUnlocked,s+2);}}
    console.log('== '+k);A.forEach((a,i)=>console.log(`S${i+1} ${PD.STAGES[i].name}`.padEnd(14),`첫시도 ${(a.try1/N*100).toFixed(0)}%`.padEnd(11),`평균시도 ${(a.tr/N).toFixed(1)}`,`Lv${(a.lv/N).toFixed(1)}`,`${(a.T/N).toFixed(0)}s`,`별${(a.st/N).toFixed(1)}`,`켜짐${(a.rd/N).toFixed(1)}회 튕김${(a.pr/N).toFixed(1)}`,`코인${(a.c/a.tr).toFixed(0)}`,Object.entries(a.why).sort((x,y)=>y[1]-x[1]).slice(0,5).map(x=>x[0]+(x[1]/N).toFixed(1)).join(' ')));}}
