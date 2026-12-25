/* ================================================================
   creatures.js : 몬스터, 아이템, 대왕오징어 (전부 코드 모델링)
   각 make 함수는 {o:Object3D, up(e,t,dt,ctx)} 를 돌려줌. 반지름 1 기준.
   ================================================================ */
(function(){
"use strict";
const {T,TAU,clamp,lerp,smooth,rng,fbm,noise3,Mesher,grid,fixOut,sph,sq,loft,tube,capsule,starGeo,toon,outline,solid,glow,canvasTex,mixHex,U}=G3;
const S=Math.sin,C=Math.cos,GEO={},gg=(k,f)=>GEO[k]||(GEO[k]=f());
const OW=.05,INK='#16121c';
const eyeball=(m,x,y,z,r,o)=>{o=o||{};const d=o.d||[0,0,1],L=Math.hypot(...d);const n=d.map(v=>v/L);
  m.add(sph(r,18,14),o.w||'#ffffff',{p:[x,y,z]});m.add(sph(r*.66,16,12),o.i||'#1a1420',{p:[x+n[0]*r*.44,y+n[1]*r*.44,z+n[2]*r*.44]});
  m.add(sph(r*.22,8,6),'#ffffff',{p:[x+n[0]*r*.98-r*.2,y+n[1]*r*.98+r*.28,z+n[2]*r*.98]});};

/* ---------- 해파리 ---------- */
function jelly(){
  const o=new T.Group(),PAL=[['#ff8fc7','#ff4fa3','#ffd2ea'],['#b79bff','#7d5bff','#e6dcff'],['#7fe3ff','#2bb2ff','#d9f8ff']],k=(Math.random()*3)|0,p=PAL[k];
  const bell=solid(gg('jb'+k,()=>{const g=fixOut(grid((u,v)=>{const a=u*TAU,ph=v*1.75,fr=v>.8?(v-.8)/.2:0,r=S(ph)*1.0*(1+.05*fr*S(a*8)),y=C(ph)*.92+.02-(v>.9?-.06*(v-.9)*10:0);return[C(a)*r,y,S(a)*r];},48,20,true));
    return new Mesher().add(g,(x,y,z)=>{const a=Math.atan2(z,x);return y<-.02?p[1]:(S(a*8)>.72&&y<.72?p[1]:mixHex(p[0],p[2],(y-.1)*1.1));}).geo();}),toon({opacity:.86,spec:.9,rim:1,caus:.2}),OW);
  o.add(bell);
  const core=new T.Mesh(gg('jc',()=>{const m=new Mesher();for(let i=0;i<4;i++){const a=i/4*TAU+.4;m.add(sq(.26,.16,.2,1,1,12,8),'#fff2b8',{p:[C(a)*.32,.30,S(a)*.32]});}return m.geo();}),new T.MeshBasicMaterial({color:'#fff0b0',transparent:true,opacity:.8}));core.scale.setScalar(.9);o.add(core);
  const fc=solid(gg('jf',()=>{const m=new Mesher();for(const d of[-1,1]){m.add(sq(.10,.14,.06,1,1,12,10),INK,{p:[d*.30,.26,.93],r:[-.25,d*.3,0]});m.add(sph(.036,8,6),'#fff',{p:[d*.28,.32,.985]});m.add(sq(.09,.05,.03,1,1,10,8),'#ff6d8f',{p:[d*.48,.10,.87],r:[0,d*.5,0]});}
    m.add(tube([[-.10,.14,.985],[0,.07,1.0],[.10,.14,.985]],.026,6,4),INK);return m.geo();}),toon({}),0);o.add(fc);
  const ten=new T.Mesh(gg('jt'+k,()=>{const m=new Mesher();for(let i=0;i<10;i++){const a=i/10*TAU,r=.80,L=1.5+.5*(i%3)*.5;m.add(tube([[C(a)*r,0,S(a)*r],[C(a)*r*.95,-L*.33,S(a)*r*.95],[C(a)*r*.85,-L*.66,S(a)*r*.85],[C(a)*r*.8,-L,S(a)*r*.8]],t=>.05*(1-t*.75),6,4),i%2?p[1]:p[0]);}
    for(let i=0;i<4;i++){const a=i/4*TAU+.5,r=.26;m.add(loft([{p:[C(a)*r,.05,S(a)*r],a:.10,b:.05},{p:[C(a)*r*1.2,-.45,S(a)*r],a:.15,b:.04},{p:[C(a)*r,-.95,S(a)*r],a:.10,b:.03},{p:[C(a)*r*1.1,-1.35,S(a)*r],a:.02,b:.01}],8,4),p[2]);}return m.geo();}),toon({sway:{amp:.22,freq:3.0,k:2.6,dir:-1},rim:.8,spec:.3}));o.add(ten);
  const gl=glow(p[0],3.4,.30);gl.position.z=-.4;o.add(gl);
  return{o,up(e,t){const q=t*3.2+e.seed,a=S(q);bell.scale.set(1+.10*a,1-.13*a,1+.10*a);fc.scale.copy(bell.scale);fc.position.z=.0;ten.scale.set(1+.10*a,1+.12*C(q),1+.10*a);o.position.y+=.16*S(q-.8);o.rotation.z=-.22*C(t*1.6+e.seed);}};
}

/* ---------- 복어 ---------- */
function puffer(){
  const o=new T.Group(),bd=new T.Group();o.add(bd);
  const body=solid(gg('pb',()=>{const g=sph(1,36,26);return new Mesher().add(g,(x,y,z)=>{if(y<-.12)return mixHex('#fff3cf','#ffd98a',(y+1)*.6);const n=noise3(x*3.4+9,y*3.4,z*3.4);return n>.66&&z<.93?'#c4661a':mixHex('#ffb52e','#ff8f1f',y);}).geo();}),toon({spec:.45}),OW);bd.add(body);
  const sp=solid(gg('ps',()=>{const m=new Mesher(),N=46;for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996,d=new T.Vector3(C(a)*r,y,S(a)*r);if(d.z>.72&&Math.abs(d.y)<.6)continue;
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),M=new T.Matrix4().compose(d.clone().multiplyScalar(1.10),q,new T.Vector3(1,1,1));m.add(new T.ConeGeometry(.085,.34,7),(x,yy)=>yy>0?'#fff7df':'#e07a12',{m:M});}return m.geo();}),toon({}),.03);bd.add(sp);
  const fc=solid(gg('pf',()=>{const m=new Mesher();for(const d of[-1,1]){eyeball(m,d*.42,.24,.80,.25,{d:[-d*.12,-.05,1]});m.add(sq(.24,.07,.10,.9,.9,12,8),'#d9731a',{p:[d*.43,.50,.86],r:[.3,0,d*-.32]});m.add(sq(.12,.07,.04,1,1,10,8),'#ff7a6b',{p:[d*.62,-.10,.78],r:[0,d*.6,0]});}
    m.add(new T.TorusGeometry(.12,.062,10,18),'#ff6f5e',{p:[0,-.12,1.0],s:[1.25,.9,1]});m.add(sph(.09,10,8),'#7c1b22',{p:[0,-.12,.97]});return m.geo();}),toon({spec:.5}),.03);bd.add(fc);
  const fin=[];for(const d of[-1,1]){const f=solid(gg('pfin',()=>new Mesher().add(loft([{p:[0,0,0],a:.05,b:.16},{p:[.28,.05,-.05],a:.04,b:.28},{p:[.5,.08,-.1],a:.02,b:.24}],12,4),x=>x>.32?'#ffd98a':'#ff8f1f').geo()),toon({}),.03);f.position.set(d*.93,-.05,.1);f.scale.x=d;bd.add(f);fin.push(f);}
  const tail=solid(gg('ptail',()=>new Mesher().add(loft([{p:[0,0,-.9],a:.16,b:.12},{p:[0,.02,-1.2],a:.07,b:.18},{p:[0,.04,-1.55],a:.03,b:.32}],12,4),'#ff8f1f').geo()),toon({}),.03);bd.add(tail);
  return{o,up(e,t){const k=e.inf||0;const s=lerp(.72,1.0,k)*(1+.03*S(t*6+e.seed));bd.scale.setScalar(s);sp.scale.setScalar(lerp(.80,1.02,k));sp.visible=k>.05;fc.scale.setScalar(1);for(let i=0;i<2;i++)fin[i].rotation.z=(i?-1:1)*(.3+.5*S(t*14+e.seed));tail.rotation.y=.4*S(t*8);o.rotation.set(.05,.28*S(t*1.3+e.seed),.10*S(t*2+e.seed));o.position.x+=k>.05&&k<.95?.05*S(t*60):0;}};
}

/* ---------- 꽃게 ---------- */
function crab(){
  const o=new T.Group();
  const body=solid(gg('cb',()=>{const m=new Mesher();m.add(sq(1.0,.62,.72,.9,.92,30,20),(x,y,z)=>y<-.22?'#ffd9b8':(noise3(x*5+3,y*5,z*5)>.74?'#ff9a6a':mixHex('#f4502a','#ff7a45',y+.3)),{p:[0,0,0]});
    for(let i=0;i<7;i++){const a=(i-3)*.42;m.add(new T.ConeGeometry(.08,.2,7),'#ffd0a0',{p:[S(a)*.98,.42*C(a)+.06,.05],r:[0,0,-a]});}
    for(const d of[-1,1]){m.add(capsule([d*.30,.45,.42],[d*.36,.86,.50],.07,.065,8),'#f4502a');eyeball(m,d*.37,1.0,.54,.21,{d:[-d*.15,-.15,1]});m.add(sq(.10,.05,.03,1,1,8,6),'#ff9d8a',{p:[d*.58,-.02,.60],r:[0,d*.6,0]});}
    m.add(tube([[-.24,.0,.70],[-.08,-.10,.73],[.08,-.10,.73],[.24,.0,.70]],.035,7,4),'#5a1410');m.add(sq(.05,.07,.03,.6,.6,8,6),'#fff',{p:[-.1,-.125,.735]});m.add(sq(.05,.07,.03,.6,.6,8,6),'#fff',{p:[.1,-.125,.735]});return m.geo();}),toon({spec:.55}),OW);o.add(body);
  const claw=[];for(const d of[-1,1]){const g=new T.Group();g.position.set(d*.86,.05,.22);g.scale.x=d;o.add(g);
    const a=solid(gg('ca',()=>{const m=new Mesher();m.add(capsule([0,0,0],[.42,.22,.12],.13,.12,10),'#f4502a');m.add(sq(.34,.42,.24,.95,.95,18,12),(x,y)=>y>.15?'#ff8a55':'#f4502a',{p:[.62,.52,.16],r:[0,0,-.3]});m.add(loft([{p:[.62,.80,.16],a:.17,b:.14},{p:[.50,1.12,.2],a:.10,b:.09},{p:[.66,1.34,.24],a:.015,b:.015}],10,4),'#ffd9b8');return m.geo();}),toon({spec:.55}),OW);g.add(a);
    const j=new T.Group();j.position.set(.86,.78,.16);g.add(j);j.add(solid(gg('cj',()=>new Mesher().add(loft([{p:[0,0,0],a:.13,b:.12},{p:[.10,.28,.04],a:.09,b:.08},{p:[-.04,.52,.06],a:.012,b:.012}],10,4),'#ffd9b8').geo()),toon({spec:.55}),OW));claw.push([g,j]);}
  const legs=[];for(let q=0;q<2;q++){const l=solid(gg('cl'+q,()=>{const m=new Mesher();for(const d of[-1,1])for(let i=0;i<3;i++){if((i+(d>0?1:0))%2!==q)continue;const z=.25-i*.28;m.add(tube([[d*.78,-.12,z],[d*1.18,.10,z*1.2],[d*1.42,-.30,z*1.3],[d*1.50,-.74,z*1.3]],t=>.095*(1-t*.7),8,4),(x,y)=>y<-.45?'#8c2a16':'#f4502a');}return m.geo();}),toon({spec:.3}),.04);o.add(l);legs.push(l);}
  return{o,up(e,t){const f=t*13+e.seed;legs[0].rotation.x=.24*S(f);legs[1].rotation.x=-.24*S(f);legs[0].position.y=.05*C(f);legs[1].position.y=-.05*C(f);body.position.y=.06*Math.abs(S(f));
    claw.forEach(([g,j],i)=>{g.rotation.z=(i?1:-1)*0+.22*S(t*4+i*2);j.rotation.z=-.12-.45*Math.max(0,S(t*6+i*1.3));});o.rotation.set(.18,0,clamp(-(e.vx||0)*.05,-.25,.25));}};
}

/* ---------- 상어 ---------- */
const SW={amp:.34,k:1.15,a:.9,b:-2.0,f:9};
function shark(){
  const o=new T.Group(),bd=new T.Group();o.add(bd);
  const TOP='#4d7391',TOP2='#36566f',BEL='#f2f8fb';
  const body=solid(gg('sb',()=>{const m=new Mesher();
    m.add(loft([{p:[2.02,.08,0],a:.02,b:.02},{p:[1.9,.09,0],a:.20,b:.20},{p:[1.5,.06,0],a:.44,b:.44},{p:[.8,.0,0],a:.62,b:.60},{p:[0,-.02,0],a:.66,b:.60},{p:[-.9,.02,0],a:.46,b:.38},{p:[-1.7,.08,0],a:.20,b:.17},{p:[-2.2,.10,0],a:.11,b:.09},{p:[-2.3,.10,0],a:.01,b:.01}],28,6),
      (x,y,z)=>{const l=-.10+.05*S(x*3.4)+(x>1.2?.02:0);return y<l?BEL:(x>-.2&&x<.55&&Math.abs(((x+.2)%.19)-.09)<.022&&y<.26&&y>-.1?'#27404f':mixHex(TOP,TOP2,y*1.4));});
    /* 등, 가슴, 꼬리 지느러미 */
    m.add(loft([{p:[.12,.45,0],a:.50,b:.09,e:.9},{p:[-.12,.90,0],a:.32,b:.065,e:.9},{p:[-.42,1.32,0],a:.10,b:.035},{p:[-.52,1.42,0],a:.01,b:.01}],14,5),TOP2);
    for(const d of[-1,1])m.add(loft([{p:[.45,-.25,d*.45],a:.34,b:.07},{p:[.18,-.52,d*.95],a:.24,b:.05},{p:[-.18,-.78,d*1.36],a:.06,b:.02}],12,4),(x,y)=>y<-.6?'#2c4759':TOP);
    m.add(loft([{p:[-2.05,.12,0],a:.18,b:.07},{p:[-2.45,.62,0],a:.18,b:.05},{p:[-2.85,1.12,0],a:.03,b:.015}],12,5),TOP2);m.add(loft([{p:[-2.05,.08,0],a:.16,b:.07},{p:[-2.35,-.30,0],a:.14,b:.045},{p:[-2.58,-.62,0],a:.03,b:.015}],12,5),TOP2);
    m.add(loft([{p:[-1.2,.36,0],a:.14,b:.04},{p:[-1.42,.62,0],a:.03,b:.015}],10,4),TOP2);
    /* 눈, 화난 눈썹, 코 */
    for(const d of[-1,1]){eyeball(m,1.18,.26,d*.44,.17,{d:[.45,.0,d*1],i:'#101820'});m.add(sq(.24,.055,.08,.8,.8,12,8),TOP2,{p:[1.18,.44,d*.46],r:[d*.3,0,-.42]});m.add(sph(.032,8,6),'#1c2f3c',{p:[1.86,.18,d*.12]});
      /* 흉터 */m.add(tube([[.72,.40,d*.50],[.60,.30,d*.56],[.52,.18,d*.60]],.022,6,3),'#d9e6ee');}
    return m.geo();}),toon({swim:SW,spec:.4}),OW,{swim:SW});bd.add(body);
  /* 입: 위턱 이빨과 벌어지는 아래턱 */
  const mouth=new T.Mesh(gg('sm',()=>{const m=new Mesher();m.add(sq(.50,.20,.38,.9,.9,20,12),'#8c1a2a',{p:[1.30,-.17,0]});for(const d of[-1,1])for(let i=0;i<6;i++)m.add(new T.ConeGeometry(.055,.17,4),'#fff',{p:[1.02+i*.125,-.17,d*(.42-i*i*.0095)],r:[Math.PI,0,0]});return m.geo();}),toon({}));bd.add(mouth);
  const jaw=new T.Group();jaw.position.set(.82,-.24,0);bd.add(jaw);jaw.add(solid(gg('sj',()=>{const m=new Mesher();m.add(loft([{p:[-.05,-.06,0],a:.12,b:.44},{p:[.35,-.10,0],a:.12,b:.42},{p:[.75,-.06,0],a:.09,b:.28},{p:[.98,.0,0],a:.02,b:.05}],20,4),(x,y)=>y>-.02?'#c43a4a':BEL);for(const d of[-1,1])for(let i=0;i<5;i++)m.add(new T.ConeGeometry(.05,.16,4),'#fff',{p:[.30+i*.13,.06,d*(.38-i*i*.014)]});return m.geo();}),toon({spec:.3}),.04));
  return{o,up(e,t,dt){const f=e.face||1;bd.rotation.y=(f>0?0:Math.PI)+f*-.28*(1);const op=e.st===2?1:(e.st===1?.55:.12+.08*S(t*3));jaw.rotation.z+=(-op*.62-jaw.rotation.z)*Math.min(1,dt*14);bd.rotation.z=f*(e.st===2?.05*S(t*20):.05*S(t*2));bd.scale.setScalar(e.st===1?1+.05*S(t*40):1);}};
}

/* ---------- 기뢰 ---------- */
function mine(){
  const o=new T.Group();
  const b=solid(gg('mb',()=>{const m=new Mesher();m.add(sph(.84,30,22),(x,y,z)=>{const n=fbm(x*3+5,y*3,z*3);return Math.abs(y)<.07?'#2a3038':n>.60?'#a8552b':n>.52?'#7c4a34':mixHex('#4a5663','#66788a',y*.6+.4);});
    const D=[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[.7,.7,0],[-.7,.7,0],[0,.7,.7],[.7,-.7,0],[-.7,-.7,0],[.58,.1,.8],[-.58,.1,.8],[0,-.6,.8]];
    for(const d of D){const v=new T.Vector3(...d).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v);m.add(new T.CylinderGeometry(.075,.13,.26,10),(x,y)=>y>.05?'#ffcf4a':'#39424d',{m:new T.Matrix4().compose(v.clone().multiplyScalar(.93),q,new T.Vector3(1,1,1))});}
    for(let i=0;i<16;i++){const a=i/16*TAU;m.add(sph(.035,6,5),'#b9c6d2',{p:[C(a)*.86,.0,S(a)*.86]});}
    /* 해골 대신 느낌표 표식 */m.add(sq(.07,.20,.03,.7,.7,8,8),'#ffd54a',{p:[0,.30,.80],r:[-.35,0,0]});
    return m.geo();}),toon({spec:.6}),OW);o.add(b);
  const ch=new T.Mesh(gg('mc',()=>{const m=new Mesher();for(let i=0;i<12;i++)m.add(new T.TorusGeometry(.11,.035,6,12),'#39424d',{p:[0,-.98-i*.17,0],r:[0,i%2*Math.PI/2,0],s:[.8,1.15,1]});return m.geo();}),toon({sway:{amp:.10,freq:1.6,k:.7,dir:-1}}));o.add(ch);
  const L=new T.Mesh(sph(.12,12,8),new T.MeshBasicMaterial({color:'#ff3b30'}));L.position.set(0,.0,.86);o.add(L);const g=glow('#ff4a30',2.0,.7);g.position.set(0,0,1.0);o.add(g);
  return{o,up(e,t){const k=Math.pow(.5+.5*S(t*(e.near?16:5)+e.seed),3);L.material.color.setRGB(.35+.65*k,.05+.2*k,.05);g.material.opacity=.15+.8*k;o.rotation.z=.12*S(t*1.2+e.seed);b.rotation.y=.3*S(t*.6+e.seed);}};
}

/* ---------- 유적 석상 (가로로 넓은 수호석) ---------- */
function statue(){
  const o=new T.Group();
  const b=solid(gg('stb',()=>{const m=new Mesher();
    const st=(x,y,z)=>{const n=fbm(x*2.2+7,y*2.2,z*2.2);if(y>.45&&n>.50)return n>.6?'#5fae52':'#7cc465';const cr=Math.abs(noise3(x*2.7+1,y*2.7+4,z*2.7)-.5);return cr<.018?'#4d5268':mixHex('#8a90a8','#b7bccd',n*1.1+y*.18);};
    m.add(sq(1.62,.98,.62,.34,.42,44,28),st);m.add(sq(1.72,.20,.70,.4,.4,40,10),(x,y,z)=>{const g=Math.abs(((x*2.4)%1+1)%1-.5);return g<.12?'#ffcf5a':'#737a94';},{p:[0,.80,0]});m.add(sq(1.74,.17,.72,.4,.4,36,8),'#737a94',{p:[0,-.86,0]});
    m.add(sq(1.10,.13,.20,.6,.6,24,10),'#737a94',{p:[0,.44,.58]});m.add(sq(.19,.38,.26,.7,.7,16,12),st,{p:[0,.10,.68]});m.add(sq(.26,.13,.24,.8,.8,14,10),st,{p:[0,-.18,.70]});
    m.add(sq(.78,.20,.12,.5,.5,24,10),'#2d3145',{p:[0,-.50,.60]});for(let i=0;i<6;i++)m.add(sq(.095,.10,.06,.5,.5,10,8),'#e6e8f0',{p:[-.55+i*.22,-.43+(i%2)*-.13,.71]});
    for(const d of[-1,1]){m.add(new T.TorusGeometry(.30,.085,10,22),'#737a94',{p:[d*1.62,.0,.20],r:[0,Math.PI/2,0]});m.add(sq(.33,.20,.10,.8,.8,18,12),'#23273a',{p:[d*.55,.20,.58]});m.add(sq(.10,.55,.10,.5,.5,10,10),'#737a94',{p:[d*1.24,-.05,.60]});}
    for(let i=0;i<9;i++){const x=(i-4)*.38;m.add(tube([[x,.98,.3],[x+.05,.80,.66],[x+.02,.80-.18-(i*7%5)*.07,.72]],t=>.05*(1-t*.7),6,3),i%2?'#4f9a48':'#7cc465');}
    return m.geo();}),toon({}),.06);o.add(b);
  const ey=[];for(const d of[-1,1]){const e=new T.Mesh(sq(.15,.12,.05,1,1,12,10),new T.MeshBasicMaterial({color:'#5cf2ff'}));e.position.set(d*.55,.20,.68);o.add(e);const g=glow('#46e6ff',1.5,.7);g.position.set(d*.55,.20,.85);o.add(g);ey.push([e,g,d]);}
  return{o,up(e,t,dt,c){const k=.6+.4*S(t*3+e.seed);for(const[a,g,d]of ey){g.material.opacity=.35+.5*k;const lx=clamp(((c?c.px:0)-e.x)*.05,-.10,.10);a.position.x=d*.55+lx;g.position.x=a.position.x;}o.rotation.z=.03*S(t*7+e.seed);o.rotation.y=clamp(-(e.vx||0)*.05,-.2,.2);}};
}

/* ---------- 아귀 ---------- */
function angler(){
  const o=new T.Group(),bd=new T.Group();o.add(bd);
  bd.add(solid(gg('ab',()=>{const m=new Mesher();
    m.add(sq(1.02,.92,.86,1,1,36,26),(x,y,z)=>y<-.42?'#7a63b0':noise3(x*4,y*4+3,z*4)>.70?'#7e62c4':mixHex('#33235f','#573f98',y+.4));
    for(let i=0;i<5;i++)m.add(new T.ConeGeometry(.07,.36,7),'#9d84e0',{p:[(i-2)*.18,.95-Math.abs(i-2)*.05,-.25],r:[-.5,0,-(i-2)*.2]});
    for(const d of[-1,1]){eyeball(m,d*.46,.30,.68,.23,{d:[-d*.2,-.1,1],w:'#fff6b0',i:'#1a0f2e'});m.add(sq(.27,.08,.12,.9,.9,12,8),'#33235f',{p:[d*.46,.55,.74],r:[.2,0,d*.38]});m.add(loft([{p:[d*.9,-.1,0],a:.10,b:.20},{p:[d*1.3,.0,-.1],a:.05,b:.32},{p:[d*1.5,.06,-.15],a:.02,b:.28}],10,4),'#7e62c4');}
    m.add(sq(.70,.30,.30,1,.9,28,14),'#1c0a24',{p:[0,-.30,.62]});for(let i=0;i<7;i++){const x=(i-3)*.19;m.add(new T.ConeGeometry(.07,.30+(i%2)*.10,6),'#f4f0ff',{p:[x,-.18,.92-Math.abs(x)*.35],r:[Math.PI,0,0]});}
    return m.geo();}),toon({spec:.5}),OW));
  const jaw=new T.Group();jaw.position.set(0,-.38,.10);bd.add(jaw);jaw.add(solid(gg('aj',()=>{const m=new Mesher();m.add(sq(.80,.22,.66,.9,.95,28,14),(x,y)=>y>.06?'#4a1838':'#573f98',{p:[0,-.16,.32]});for(let i=0;i<8;i++){const x=(i-3.5)*.18;m.add(new T.ConeGeometry(.065,.36+(i%2)*.12,6),'#f4f0ff',{p:[x,.12,.88-Math.abs(x)*.45]});}return m.geo();}),toon({spec:.4}),OW));
  const tail=solid(gg('at',()=>new Mesher().add(loft([{p:[0,.05,-.7],a:.38,b:.34},{p:[0,.1,-1.2],a:.12,b:.20},{p:[0,.12,-1.65],a:.04,b:.48}],12,4),'#573f98').geo()),toon({}),.04);bd.add(tail);
  const lure=new T.Group();lure.position.set(0,.82,.18);bd.add(lure);lure.add(new T.Mesh(gg('al',()=>new Mesher().add(tube([[0,0,0],[0,.55,.18],[0,.80,.62],[0,.58,1.0]],t=>.06*(1-t*.5),8,6),'#573f98').geo()),toon({})));
  const bulb=new T.Mesh(sph(.17,14,10),new T.MeshBasicMaterial({color:'#fff7a8'}));bulb.position.set(0,.52,1.04);lure.add(bulb);const g=glow('#ffe95e',4.2,.95);g.position.copy(bulb.position);lure.add(g);
  return{o,up(e,t,dt){lure.rotation.set(.12*S(t*2),0,.20*S(t*1.7+e.seed));g.material.opacity=.7+.25*S(t*5);jaw.rotation.x=.10+.30*(.5+.5*S(t*3.4+e.seed));tail.rotation.y=.5*S(t*6);bd.rotation.y=clamp((e.vx||0)*.22,-.7,.7);bd.rotation.x=-.12;}};
}

/* ---------- 용암 방울 ---------- */
let lavaMat=null;
function lavaM(){if(lavaMat)return lavaMat;lavaMat=new T.ShaderMaterial({uniforms:{uT:U.uT},vertexShader:`uniform float uT;varying vec3 vP,vN,vV;
    void main(){vP=position;float s=modelMatrix[3].x*3.;vec3 p=position+normal*(.06+.045*sin(position.y*5.+uT*6.+s)+.03*sin(position.x*6.-uT*5.+s));vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float uT;varying vec3 vP,vN,vV;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.2,37.7)))*43758.5);}float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
    void main(){float a=n(vP*2.6+vec3(0,-uT*1.6,0))*.65+n(vP*5.5+vec3(0,-uT*2.4,0))*.35;float r=pow(1.-max(0.,dot(normalize(vN),normalize(vV))),1.6);
    vec3 c=mix(vec3(1.,.93,.38),vec3(1.,.36,.05),smoothstep(.30,.56,a));c=mix(c,vec3(.42,.05,.03),smoothstep(.60,.70,a));c=mix(c,vec3(.75,.10,.03),r*.75);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`});return lavaMat;}
function lava(){
  const o=new T.Group();const m=new T.Mesh(gg('lv',()=>loft([{p:[0,1.02,0],a:.02},{p:[0,.97,0],a:.30},{p:[0,.72,0],a:.70},{p:[0,.35,0],a:.94},{p:[0,-.1,0],a:.98},{p:[0,-.55,0],a:.78},{p:[0,-1.0,0],a:.44},{p:[0,-1.45,0],a:.16},{p:[0,-1.75,0],a:.02}],30,5)),lavaM());o.add(m);
  o.add(new T.Mesh(m.geometry,outline(.15,{color:'#5a0d08'})));
  const f=solid(gg('lf',()=>{const q=new Mesher();for(const d of[-1,1]){q.add(sq(.13,.17,.07,1,1,12,10),'#3a0a08',{p:[d*.32,.34,.90]});q.add(sph(.045,8,6),'#fff3a0',{p:[d*.29,.41,.97]});q.add(sq(.19,.045,.05,.8,.8,10,6),'#3a0a08',{p:[d*.33,.58,.84],r:[0,0,d*.45]});}q.add(sq(.17,.09,.06,1,1,12,8),'#3a0a08',{p:[0,.02,.98]});return q.geo();}),toon({caus:0,rim:0}),0);f.position.z=.16;o.add(f);
  const g=glow('#ff6a1f',4.6,.75);g.position.z=-.3;o.add(g);const sat=[];for(let i=0;i<3;i++){const s=new T.Mesh(sph(.16-.03*i,10,8),lavaM());o.add(s);sat.push(s);}
  return{o,up(e,t){const s=1+.06*S(t*7+e.seed);m.scale.set(s,2-s,s);sat.forEach((q,i)=>{const p=(t*1.1+i*.33+e.seed)%1;q.position.set(.5*S(i*2.4+e.seed),-1.3-p*1.8,0);q.scale.setScalar(1-p);});g.material.opacity=.6+.2*S(t*9+e.seed);o.rotation.z=.1*S(t*3+e.seed);}};
}

/* ---------- 얼음 결정 ---------- */
function crystal(m,L,r,col,o){const g=loft([{p:[0,-L*.42,0],a:r*.35},{p:[0,-L*.2,0],a:r},{p:[0,L*.36,0],a:r*.92},{p:[0,L*.62,0],a:.01}],6,1).toNonIndexed();g.computeVertexNormals();m.add(g,col,o);}
function iceS(){
  const o=new T.Group();const b=solid(gg('is',()=>{const m=new Mesher(),c=(x,y,z)=>mixHex('#2f7fd6','#b8ecff',.42+y*.42+z*.2);crystal(m,1.7,.42,c);for(let i=0;i<6;i++){const a=i/6*TAU;crystal(m,1.15+.2*(i%2),.26,c,{p:[C(a)*.40,-.05,S(a)*.40],r:[S(a)*.85,0,-C(a)*.85]});}
    for(let i=0;i<4;i++){const a=i/4*TAU+.4;crystal(m,.8,.2,c,{p:[C(a)*.35,-.5,S(a)*.35],r:[S(a)*2.2,0,-C(a)*2.2]});}return m.geo();}),toon({opacity:.93,spec:1.1,shin:18,rim:1.1}),.06,{color:'#0c2f6e'});o.add(b);
  /* 화난 얼굴: 먹는 얼음과 구분 */const f=solid(gg('if',()=>{const q=new Mesher();for(const d of[-1,1]){q.add(sq(.16,.20,.07,1,1,12,10),'#ffffff',{p:[d*.27,.12,.70]});q.add(sph(.095,10,8),'#0b1c4f',{p:[d*.25,.10,.755]});q.add(sq(.21,.055,.06,.8,.8,10,6),'#0b1c4f',{p:[d*.28,.36,.72],r:[0,0,d*.45]});}q.add(sq(.17,.07,.05,1,1,12,8),'#0b1c4f',{p:[0,-.20,.72]});for(const d of[-1,1])q.add(new T.ConeGeometry(.045,.12,4),'#fff',{p:[d*.07,-.19,.77],r:[Math.PI,0,0]});return q.geo();}),toon({caus:0}),.025,{color:'#0c2f6e'});o.add(f);
  const g=glow('#9fe9ff',3.2,.35);g.position.z=-.4;o.add(g);
  return{o,up(e,t){b.rotation.y=.5*S(t*.9+e.seed);o.rotation.z=.35*S(t*1.4+e.seed);}};
}

/* ---------- 물고기 (해롭지 않음) ---------- */
const FW={amp:.22,k:2.4,a:.5,b:-1.3,f:11};
function fish(){
  const P=[['#ff8a3d','#fff','#1f2430'],['#37b6ff','#ffe35a','#0d4f8a'],['#ffd23d','#2b3a8c','#ff8a1f'],['#ff6d9e','#ffe0ec','#b52a62']],k=(Math.random()*4)|0,p=P[k],o=new T.Group();
  const b=solid(gg('fh'+k,()=>{const m=new Mesher();m.add(loft([{p:[1.0,0,0],a:.03,b:.03},{p:[.88,0,0],a:.22,b:.16},{p:[.45,.02,0],a:.50,b:.28},{p:[-.1,.02,0],a:.52,b:.27},{p:[-.7,.0,0],a:.22,b:.12},{p:[-.95,0,0],a:.13,b:.07}],20,5),(x)=>Math.abs(x-.38)<.09||Math.abs(x+.28)<.10?p[1]:p[0]);
    m.add(loft([{p:[-.88,0,0],a:.10,b:.06},{p:[-1.2,.0,0],a:.05,b:.04},{p:[-1.25,0,0],a:.02,b:.02}],8,2),p[0]);for(const d of[-1,1])m.add(loft([{p:[-.92,0,0],a:.10,b:.05},{p:[-1.25,d*.30,0],a:.13,b:.035},{p:[-1.52,d*.52,0],a:.03,b:.015}],10,4),p[2]);
    m.add(loft([{p:[.15,.42,0],a:.34,b:.05},{p:[-.12,.78,0],a:.20,b:.035},{p:[-.38,.92,0],a:.03,b:.012}],10,4),p[2]);for(const d of[-1,1]){eyeball(m,.62,.12,d*.20,.13,{d:[.3,0,d]});m.add(loft([{p:[.22,-.08,d*.25],a:.12,b:.03},{p:[-.05,-.22,d*.45],a:.14,b:.02},{p:[-.2,-.28,d*.55],a:.03,b:.01}],8,3),p[2]);}return m.geo();}),toon({swim:FW,spec:.5}),OW,{swim:FW});o.add(b);
  return{o,up(e,t){b.rotation.y=(e.vx>0?-.3:Math.PI+.3);b.rotation.z=(e.vx>0?1:-1)*.08*S(t*3+e.seed);}};
}

/* ================= 아이템 ================= */
const GOLD='#ffcb2e',GOLD2='#e08a00';
function coin(){const o=new T.Group();const b=solid(gg('co',()=>{const m=new Mesher(),R=[Math.PI/2,0,0];m.add(loft([{p:[0,-.14,0],a:.92},{p:[0,-.15,0],a:.98},{p:[0,.15,0],a:.98},{p:[0,.14,0],a:.92}],36,1),GOLD2,{r:R});for(const d of[-1,1]){m.add(new T.TorusGeometry(.88,.11,10,36),'#ffe27a',{p:[0,0,d*.12]});m.add(new T.CircleGeometry(.85,32),GOLD,{p:[0,0,d*.10],r:[0,d<0?Math.PI:0,0]});m.add(starGeo(.55,.27,.12),'#fff0a0',{p:[0,0,d*.10]});}return m.geo();}),toon({spec:1.1,shin:26,rim:.5}),.05,{color:'#6b3a00'});o.add(b);return{o,up(e,t){b.rotation.y=t*3.4+e.seed+e.d*.25;}};}
function gemGeo(c1,c2){const prof=[[0,-1.0],[.98,.16],[.98,.28],[.58,.62],[0,.62]];const g=grid((u,v)=>{const i=Math.min(4,Math.round(v*4)),a=Math.floor(u*8+.0001)/8*TAU;return[C(a)*prof[i][0],prof[i][1],S(a)*prof[i][0]];},8,4,true).toNonIndexed();g.computeVertexNormals();fixOut2(g);return new Mesher().add(g,(x,y,z,nx,ny,nz)=>mixHex(c1,c2,clamp(.5+nx*.35+ny*.35+nz*.25,0,1))).geo();}
function fixOut2(g){const P=g.attributes.position,N=g.attributes.normal;let s=0;for(let k=0;k<P.count;k++)s+=P.getX(k)*N.getX(k)+P.getY(k)*N.getY(k)+P.getZ(k)*N.getZ(k);if(s<0){for(let k=0;k<P.count;k+=3){for(const A of[P,N]){const a=[A.getX(k+1),A.getY(k+1),A.getZ(k+1)];A.setXYZ(k+1,A.getX(k+2),A.getY(k+2),A.getZ(k+2));A.setXYZ(k+2,...a);}}for(let k=0;k<N.array.length;k++)N.array[k]*=-1;}}
function gem(fire){return()=>{const o=new T.Group();const b=solid(gg('ge'+fire,()=>fire?gemGeo('#e0330c','#ffe07a'):gemGeo('#1a8fe8','#f0fdff')),toon({spec:1.4,shin:14,rim:1,caus:0}),.05,{color:fire?'#5a0d08':'#0b3f7a'});o.add(b);const g=glow(fire?'#ff7a2f':'#6fd8ff',4.0,.6);g.position.z=-.5;o.add(g);return{o,up(e,t){b.rotation.set(.25,t*2.2+e.seed,.1*S(t*2));g.material.opacity=.4+.25*S(t*5+e.seed);}};};}
let bubM=null;function bubMat(){return bubM||(bubM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT},vertexShader:'varying vec3 vN,vV;uniform float uT;void main(){vec3 p=position*(1.+.03*sin(uT*5.+position.y*4.));vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normal;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying vec3 vN,vV;void main(){vec3 n=normalize(vN),v=normalize(vV);float f=pow(1.-abs(dot(n,v)),2.2);float s=smoothstep(.93,.97,dot(n,normalize(vec3(-.5,.65,.6))))+.6*smoothstep(.97,.985,dot(n,normalize(vec3(.5,-.55,.65))));vec3 c=mix(vec3(.45,.86,1.),vec3(.92,1.,1.),f)+s;gl_FragColor=vec4(c,.16+f*.75+s*.8);\n#include <colorspace_fragment>\n}'}));}
function bubble(){const o=new T.Group();const b=new T.Mesh(sph(1,28,20),bubMat());o.add(b);const i=solid(gg('o2',()=>{const m=new Mesher();m.add(new T.TorusGeometry(.26,.085,8,22),'#ffffff',{p:[-.18,.04,0]});m.add(tube([[.18,-.06,0],[.28,.04,0],[.36,-.05,0],[.22,-.24,0],[.40,-.25,0]],.05,6,4),'#ffffff');return m.geo();}),new T.MeshBasicMaterial({color:'#eafcff'}),.05,{color:'#1673b8'});o.add(i);
  return{o,up(e,t){o.position.y+=.12*S(t*2.4+e.seed);i.rotation.y=.35*S(t*2+e.seed);b.scale.set(1+.04*S(t*4),1-.04*S(t*4),1);}};}
function icec(){const o=new T.Group();const b=solid(gg('ic',()=>{const m=new Mesher(),c=(x,y,z)=>mixHex('#35a9f0','#ffffff',.5+y*.5);crystal(m,1.9,.42,c);crystal(m,1.3,.32,c,{p:[.45,-.25,.1],r:[0,0,-.4]});crystal(m,1.2,.30,c,{p:[-.45,-.28,.1],r:[0,0,.42]});crystal(m,.9,.25,c,{p:[.1,-.4,.4],r:[.5,0,0]});return m.geo();}),toon({spec:1.2,shin:16,rim:1,caus:0,emis:'#1f8fe0',ei:.5}),.05,{color:'#ffffff'});o.add(b);const g=glow('#7fe0ff',4.6,.95);g.position.z=-.5;o.add(g);return{o,up(e,t){b.rotation.y=t*1.6+e.seed;o.position.y+=.1*S(t*3+e.seed);}};}
function star(){const o=new T.Group();const b=solid(gg('sta',()=>{const m=new Mesher();m.add(starGeo(1.12,.56,.36),(x,y,z)=>{const n=noise3(x*6+3,y*6,1);return n>.72&&z>0?'#ffb066':mixHex('#ff7a2b','#ff9f45',y*.6+.5);});for(const d of[-1,1]){m.add(sq(.075,.12,.05,1,1,10,8),INK,{p:[d*.18,.12,.36]});m.add(sph(.03,6,5),'#fff',{p:[d*.165,.17,.405]});m.add(sq(.08,.05,.03,1,1,8,6),'#ff5d6d',{p:[d*.34,-.02,.32]});}m.add(tube([[-.13,-.02,.375],[0,-.12,.39],[.13,-.02,.375]],.028,6,4),INK);return m.geo();}),toon({spec:.5}),.055);o.add(b);const g=glow('#ffd23d',5.2,.7);g.position.z=-.6;o.add(g);return{o,up(e,t){b.rotation.z=.25*S(t*3+e.seed);b.rotation.y=.5*S(t*2);b.scale.setScalar(1+.06*S(t*8));g.material.rotation=t;}};}
function heart(){const o=new T.Group();const b=solid(gg('he',()=>{const m=new Mesher();for(const d of[-1,1])m.add(loft([{p:[0,-1.05,0],a:.01,b:.01},{p:[d*.04,-.90,0],a:.16,b:.12},{p:[d*.20,-.42,0],a:.42,b:.32},{p:[d*.40,.10,0],a:.56,b:.42},{p:[d*.46,.46,0],a:.50,b:.38},{p:[d*.46,.74,0],a:.30,b:.24},{p:[d*.46,.86,0],a:.02,b:.02}],24,6),(x,y)=>mixHex('#e0284c','#ff5a76',y*.5+.6));return m.geo();}),toon({spec:1.1,shin:22}),.055);o.add(b);const g=glow('#ff7a90',4.0,.6);g.position.z=-.5;o.add(g);return{o,up(e,t){const k=1+.12*Math.pow(Math.abs(S(t*3)),6);b.scale.setScalar(k);b.rotation.y=.5*S((t-1)*1.8);}};}
/* 물방울 요정: 캐릭터 시트의 파란 물방울 친구 */
function fairy(){const o=new T.Group();const b=solid(gg('fa',()=>{const m=new Mesher(),c=(x,y,z)=>mixHex('#3aa6ea','#a8ecff',y*.5+.55);m.add(loft([{p:[0,-.75,0],a:.10},{p:[0,-.70,0],a:.45},{p:[0,-.2,0],a:.78},{p:[0,.32,0],a:.62},{p:[0,.75,0],a:.27},{p:[.10,1.08,0],a:.12},{p:[.34,1.22,0],a:.04}],26,5),c);
    for(const d of[-1,1]){m.add(sq(.10,.14,.05,1,1,12,10),'#12304f',{p:[d*.27,.02,.70]});m.add(sph(.045,8,6),'#fff',{p:[d*.25,.08,.755]});m.add(sq(.11,.06,.03,1,1,10,8),'#ff8fb0',{p:[d*.47,-.16,.60],r:[0,d*.6,0]});m.add(capsule([d*.66,-.28,.1],[d*.92,-.42,.2],.11,.08,10),'#5cc0f2');m.add(sq(.17,.10,.22,1,1,12,8),'#3aa6ea',{p:[d*.27,-.80,.12]});}
    m.add(tube([[-.11,-.10,.755],[0,-.19,.77],[.11,-.10,.755]],.028,6,4),'#12304f');return m.geo();}),toon({spec:1.1,rim:1}),.05,{color:'#0f4f86'});o.add(b);
  const w=[];for(const d of[-1,1]){const q=new T.Mesh(gg('fw',()=>new Mesher().add(loft([{p:[0,0,0],a:.05,b:.10},{p:[.42,.30,-.1],a:.04,b:.27},{p:[.78,.48,-.15],a:.02,b:.10}],12,4),'#fff3a8').geo()),toon({opacity:.85,rim:1,spec:.8}));q.position.set(d*.45,.05,-.45);q.scale.x=d;o.add(q);w.push(q);}
  const g=glow('#8fe6ff',3.6,.6);g.position.z=-.6;o.add(g);return{o,up(e,t){for(let i=0;i<2;i++)w[i].rotation.y=(i?-1:1)*(.3+.7*S(t*24));o.position.y+=.18*S(t*3+(e.seed||0));o.rotation.z=.12*S(t*2.2);}};}
function chest(){const o=new T.Group();const b=solid(gg('cs',()=>{const m=new Mesher(),w=(x,y)=>Math.abs(((y*4)%1+1)%1-.5)<.06?'#6b3a17':'#a8622c';m.add(sq(1.0,.46,.66,.3,.3,28,16),w,{p:[0,-.34,0]});for(const x of[-.72,0,.72])m.add(sq(.11,.50,.70,.3,.3,14,12),GOLD,{p:[x,-.34,0]});m.add(sq(1.05,.09,.70,.3,.3,24,8),GOLD,{p:[0,.06,0]});m.add(sq(.2,.24,.10,.6,.6,14,10),'#ffe27a',{p:[0,-.10,.70]});m.add(sph(.06,8,6),'#4a2408',{p:[0,-.10,.79]});
    for(let i=0;i<16;i++){const r=rng(i+3);m.add(sph(.16+.05*r(),10,8),['#ffcb2e','#ffe27a','#ff5d7d','#5cd6ff'][i%4],{p:[(r()-.5)*1.5,.12+r()*.18,(r()-.5)*.9],s:[1,.75,1]});}return m.geo();}),toon({spec:.6}),.05);o.add(b);
  const lid=new T.Group();lid.position.set(0,.10,-.62);o.add(lid);lid.add(solid(gg('cs2',()=>{const m=new Mesher();const g=x=>sq(1.0,.52,.66,.35,1,26,16);m.add(g(),(x,y)=>'#a8622c',{p:[0,.02,.62],s:[1,1,1]});for(const x of[-.72,0,.72])m.add(sq(.11,.56,.70,.5,1,12,14),GOLD,{p:[x,.02,.62]});return m.geo();}),toon({spec:.6}),.05));const g=glow('#ffe27a',5.0,.75);g.position.set(0,.4,.2);o.add(g);
  return{o,up(e,t){lid.rotation.x=-.75-.12*S(t*4);o.rotation.set(.18,.35*S(t*1.2+e.seed),.05*S(t*2));g.material.opacity=.55+.25*S(t*5);}};}
/* 먹물탄 */
function ink(){const o=new T.Group();const b=solid(gg('ink',()=>{const m=new Mesher();m.add(sph(.86,24,18),(x,y,z)=>noise3(x*3,y*3,z*3)>.6?'#7a3fd0':'#3b1d6e');for(let i=0;i<8;i++){const a=i/8*TAU;m.add(sph(.28,12,10),'#512a92',{p:[C(a)*.72,S(a)*.72,.1]});}for(const d of[-1,1]){m.add(sq(.15,.19,.06,1,1,12,10),'#ff5dc8',{p:[d*.28,.12,.86]});}return m.geo();}),toon({spec:1.1,rim:1,caus:0}),.07,{color:'#ff8fe0'});o.add(b);const g=glow('#c86bff',4.4,.75);g.position.z=-.5;o.add(g);return{o,up(e,t){b.rotation.z=t*4+e.seed;b.scale.setScalar(1+.07*S(t*14));if(e.ref){g.material.color.set('#7affff');}else g.material.color.set('#c86bff');}};}

/* 도착 링 */
function goal(){const o=new T.Group();const r=solid(gg('gl',()=>{const m=new Mesher();m.add(new T.TorusGeometry(1,.09,14,72),(x,y)=>Math.floor((Math.atan2(y,x)/TAU+1)*16)%2?'#fff':'#ff4d5e');for(let i=0;i<8;i++){const a=i/8*TAU;m.add(starGeo(.13,.065,.06),GOLD,{p:[C(a)*1.0,S(a)*1.0,.10],r:[0,0,a]});}return m.geo();}),toon({spec:.7}),.02);r.rotation.x=-1.12;o.add(r);const g=glow('#ffe98a',4.6,.55);o.add(g);return{o,up(e,t){r.rotation.z=t*.8;g.material.opacity=.4+.2*S(t*6);}};}

/* ================================================================
   대왕오징어
   몸통(외투막)은 숨쉬듯 부풀고, 지느러미는 물결치고, 눈은 라빈을 쫓고 깜빡임.
   다리 8개와 긴 촉수 2개는 매 프레임 곡선을 다시 계산해 실제로 꿈틀거림.
   ================================================================ */
class Tentacle{
  constructor(len,r0,opt){opt=opt||{};this.n=opt.n||22;this.s=opt.s||9;this.len=len;this.r0=r0;this.club=opt.club;const n=this.n,s=this.s;
    this.P=new Float32Array((n+1)*(s+1)*3);this.N=new Float32Array(this.P.length);const col=new Float32Array(this.P.length),ix=[];
    const c1=new T.Color(opt.c1||'#d6455f'),c2=new T.Color(opt.c2||'#ffc9b8'),c3=new T.Color(opt.c3||'#8f1f4a'),q=new T.Color();
    for(let i=0;i<=n;i++)for(let j=0;j<=s;j++){const a=j/s*TAU,u=i/n,k=(i*(s+1)+j)*3,under=C(a)>.35;q.copy(under?c2:c1);if(!under&&noise3(i*.55+(opt.seed||0)*7,j*1.3,3)>.66)q.copy(c3);if(u>.86&&!under)q.lerp(c3,.35);col[k]=q.r;col[k+1]=q.g;col[k+2]=q.b;}
    for(let i=0;i<n;i++)for(let j=0;j<s;j++){const a=i*(s+1)+j,b=a+1,c=a+s+1,d=c+1;ix.push(a,b,c,b,d,c);}
    const g=this.g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('normal',new T.BufferAttribute(this.N,3));g.setAttribute('color',new T.BufferAttribute(col,3));g.setIndex(ix);
    this.o=new T.Group();this.mesh=new T.Mesh(g,opt.mat);this.line=new T.Mesh(g,outline(opt.ow||.09,{color:opt.oc||'#2a0c22'}));this.mesh.frustumCulled=this.line.frustumCulled=false;this.o.add(this.mesh,this.line);
    /* 빨판 */
    this.ns=opt.suck==null?16:opt.suck;this.suck=new T.InstancedMesh(gg('suck',()=>{const m=new Mesher();m.add(new T.TorusGeometry(.62,.30,8,16),'#fff1e6');m.add(new T.CircleGeometry(.5,14),'#e58a94',{p:[0,0,.02]});return m.geo();}),toon({spec:.4}),this.ns*2);this.suck.frustumCulled=false;this.o.add(this.suck);
    this.cx=[];for(let i=0;i<=n;i++)this.cx.push(new T.Vector3());this.fN=this.cx.map(()=>new T.Vector3());this.fB=this.cx.map(()=>new T.Vector3());}
  rad(u){let r=this.r0*Math.pow(1-u,.72)+.035;if(this.club){r=this.r0*(1-.45*u)*(1-smooth(.96,1,u)*.85)+(u>.74?this.r0*1.0*S(clamp((u-.74)/.26,0,1)*Math.PI):0);}return r;}
  /* f(u,out): 중심선. up: 빨판이 향할 방향 */
  update(f,ux,uy,uz){const n=this.n,s=this.s,c=this.cx,t=new T.Vector3(),N0=new T.Vector3(ux,uy,uz);
    for(let i=0;i<=n;i++)f(i/n,c[i]);
    for(let i=0;i<=n;i++){t.copy(c[Math.min(n,i+1)]).sub(c[Math.max(0,i-1)]).normalize();const N=this.fN[i].copy(i?this.fN[i-1]:N0);N.addScaledVector(t,-N.dot(t));if(N.lengthSq()<1e-6)N.set(t.y,-t.x,0);N.normalize();const B=this.fB[i].crossVectors(t,N),r=this.rad(i/n);
      for(let j=0;j<=s;j++){const a=j/s*TAU,x=C(a),y=S(a),k=(i*(s+1)+j)*3,nx=N.x*x+B.x*y,ny=N.y*x+B.y*y,nz=N.z*x+B.z*y;this.N[k]=nx;this.N[k+1]=ny;this.N[k+2]=nz;this.P[k]=c[i].x+nx*r;this.P[k+1]=c[i].y+ny*r;this.P[k+2]=c[i].z+nz*r;}}
    this.g.attributes.position.needsUpdate=true;this.g.attributes.normal.needsUpdate=true;
    const M=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3();
    for(let q=0;q<this.ns;q++){const u=this.club?lerp(.60,.985,q/this.ns):lerp(.10,.93,q/this.ns),fi=u*n,i=Math.min(n-1,Math.floor(fi)),w=fi-i,r=this.rad(u);
      for(let d=0;d<2;d++){const an=(d?1:-1)*.42;Z.copy(this.fN[i]).multiplyScalar(C(an)).addScaledVector(this.fB[i],S(an)).normalize();Y.copy(c[i+1]).sub(c[i]).normalize();X.crossVectors(Y,Z).normalize();Y.crossVectors(Z,X);const sc=r*.36;
        M.makeBasis(X.multiplyScalar(sc),Y.multiplyScalar(sc),Z.clone().multiplyScalar(sc));const p=new T.Vector3().copy(c[i]).lerp(c[i+1],w).addScaledVector(Z,r*.98);M.setPosition(p);this.suck.setMatrixAt(q*2+d,M);}}
    this.suck.instanceMatrix.needsUpdate=true;}
}
function squid(){
  const o=new T.Group(),bd=new T.Group();o.add(bd);
  const skinTex=canvasTex(1024,1024,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a32a55');g.addColorStop(.45,'#d8455f');g.addColorStop(.8,'#ee6b68');g.addColorStop(1,'#f58a78');c.fillStyle=g;c.fillRect(0,0,w,h);const r=rng(5);
    for(let i=0;i<900;i++){const x=r()*w,y=r()*h,q=2+r()*r()*17;c.fillStyle=r()<.72?`rgba(120,18,66,${.18+r()*.4})`:`rgba(255,196,170,${.2+r()*.3})`;for(const k of[-w,0,w]){c.beginPath();c.ellipse(x+k,y,q,q*(.7+r()*.5),0,0,TAU);c.fill();}}
    for(let i=0;i<7;i++){c.strokeStyle='rgba(120,18,66,.28)';c.lineWidth=16;c.beginPath();for(let x=0;x<=w;x+=16)c.lineTo(x,h*(.12+i*.11)+S(x/w*TAU*3+i)*14);c.stroke();}});
  const mat=toon({map:skinTex,vc:false,spec:.26,shin:34,rim:.9,caus:.25,emis:'#ff2a50',ei:0});const armM=toon({spec:.6,shin:22,rim:.9,caus:.25});
  /* 외투막 */
  const man=solid(gg('sqm',()=>loft([{p:[0,-.2,0],a:1.35,b:1.18},{p:[0,.3,0],a:1.78,b:1.50},{p:[0,1.4,0],a:2.05,b:1.72},{p:[0,2.8,-.05],a:1.92,b:1.60},{p:[0,4.1,-.15],a:1.40,b:1.18},{p:[0,5.1,-.3],a:.72,b:.62},{p:[0,5.75,-.45],a:.18,b:.16},{p:[0,5.85,-.48],a:.01,b:.01}],44,7)),mat,.10,{color:'#2a0c22'});man.position.y=.6;bd.add(man);
  /* 지느러미: 물결 */
  const fins=[];for(const d of[-1,1]){const f=solid(gg('sqf',()=>new Mesher().add(loft([{p:[.2,0,0],a:1.75,b:.18,e:1},{p:[.9,.18,0],a:1.65,b:.13},{p:[1.7,.42,0],a:1.25,b:.09},{p:[2.45,.68,0],a:.62,b:.05},{p:[2.8,.80,0],a:.05,b:.02}],26,6),(x,y,z)=>noise3(x*2,y*2,z*2)>.62?'#a32a55':mixHex('#d8455f','#ff9c94',x*.32)).geo()),armM,.08,{color:'#2a0c22'});f.position.set(d*.75,4.25,-.2);f.scale.x=d;bd.add(f);fins.push(f);}
  /* 머리 */
  const head=new T.Group();bd.add(head);head.add(solid(gg('sqh',()=>{const m=sq(1.72,1.22,1.42,1,1,40,28);return m;}),mat,.10,{color:'#2a0c22'}));head.position.y=.05;
  head.add(solid(gg('sqh2',()=>{const m=new Mesher();for(const d of[-1,1]){m.add(new T.TorusGeometry(.74,.20,14,34),'#b5304f',{p:[d*1.00,.12,1.10],r:[0,d*.42,0]});m.add(sq(.88,.21,.34,.9,.9,24,12),'#8f1f4a',{p:[d*.98,.78,1.22],r:[.25,d*.4,d*.36]});}
    for(let i=0;i<5;i++)m.add(sph(.10+.03*(i%2),10,8),'#8f1f4a',{p:[(i-2)*.42,1.0-Math.abs(i-2)*.05,.95]});return m.geo();}),armM,.06,{color:'#2a0c22'}));
  const eyes=[];for(const d of[-1,1]){const g=new T.Group();g.position.set(d*.98,.12,.98);g.rotation.y=d*.32;head.add(g);const ball=new T.Mesh(sph(.68,30,22),toon({spec:.9,shin:60,rim:.2,caus:0,vc:false,color:'#fff4d0'}));g.add(ball);
    const pu=new T.Group();g.add(pu);const tx=canvasTex(256,256,(c,w)=>{const q=c.createRadialGradient(128,128,10,128,128,124);q.addColorStop(0,'#fff27a');q.addColorStop(.55,'#ffb21f');q.addColorStop(1,'#d9480f');c.fillStyle=q;c.beginPath();c.arc(128,128,124,0,TAU);c.fill();c.strokeStyle='rgba(120,30,0,.45)';c.lineWidth=3;for(let i=0;i<40;i++){const a=i/40*TAU;c.beginPath();c.moveTo(128+C(a)*50,128+S(a)*50);c.lineTo(128+C(a)*118,128+S(a)*118);c.stroke();}c.fillStyle='#140810';c.beginPath();c.ellipse(128,128,84,40,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(92,88,20,0,TAU);c.fill();c.beginPath();c.arc(160,160,9,0,TAU);c.fill();c.lineWidth=10;c.strokeStyle='#5a1606';c.beginPath();c.arc(128,128,120,0,TAU);c.stroke();});
    const ir=new T.Mesh(new T.CircleGeometry(.44,32),new T.MeshBasicMaterial({map:tx,transparent:true}));ir.position.z=.64;pu.add(ir);
    const lid=solid(gg('sqlid',()=>fixOut(grid((u,v)=>{const a=(u-.5)*Math.PI*1.06,b=v*Math.PI*.5;return[.74*S(a)*C(b),.74*S(b),.74*C(a)*C(b)];},22,12))),toon({vc:false,color:'#c23a58',spec:.4}),.03,{color:'#2a0c22'});g.add(lid);const gl=glow('#ffcf4a',2.6,.0);gl.position.z=.9;g.add(gl);eyes.push({g,pu,lid,gl,d});}
  /* 부리 */
  const beak=new T.Group();beak.position.set(0,-.62,1.28);head.add(beak);const bu=solid(gg('bk1',()=>new Mesher().add(loft([{p:[0,.20,-.2],a:.34,b:.26},{p:[0,.05,.12],a:.27,b:.2},{p:[0,-.18,.34],a:.02,b:.02}],14,4),'#3b2230').geo()),toon({spec:1}),.03),bl=solid(gg('bk2',()=>new Mesher().add(loft([{p:[0,-.22,-.2],a:.28,b:.22},{p:[0,-.16,.08],a:.2,b:.15},{p:[0,-.02,.26],a:.02,b:.02}],14,4),'#553447').geo()),toon({spec:1}),.03);beak.add(bu,bl);
  /* 다리 8 + 촉수 2 */
  const arms=[];for(let i=0;i<8;i++){const a=lerp(-1.18,1.18,(i+.5)/8),t=new Tentacle(1,.46-.03*Math.abs(i-3.5)*.3,{mat:armM,seed:i,n:22,s:9,suck:15});bd.add(t.o);arms.push({t,a,i,L:6.2+1.2*S(i*2.1),ph:i*1.35});}
  const long=[];for(const d of[-1,1]){const t=new Tentacle(1,.24,{mat:armM,seed:20+d,n:30,s:8,club:true,suck:14,ow:.07});bd.add(t.o);long.push({t,d});}
  const aura=glow('#ff3b6b',15,.0);aura.position.set(0,1.6,-3);bd.add(aura);
  let blink=2,rage=0,hurt=0,q=0,phv=0;const L=new T.Vector3();
  return{o,bd,head,hit(){hurt=1;},
    /* c:{px,py(라빈의 로컬 위치), rage:0~1, act:'idle'|'slam'|'ink'|'wall'|'roar'|'dizzy', k:진행도} */
    up(t,dt,c){
      rage+=((c.rage||0)-rage)*Math.min(1,dt*2);hurt=Math.max(0,hurt-dt*2.4);const act=c.act||'idle',sp=1+.7*rage;
      const jet=Math.pow(.5+.5*S(t*1.9*sp),3),br=1+.055*S(t*3.8*sp);phv+=dt*(1.9+1.6*rage);
      man.scale.set(br*(1-.05*jet),1+.06*jet-.03*S(t*3.8*sp),br);
      const w=act==='dizzy'?.5*S(t*6):.10*S(t*1.1)+(act==='roar'?.05*S(t*50):0);bd.rotation.z=w;bd.rotation.y=.18*S(t*.7)+(act==='dizzy'?t*3:0);bd.position.y=.35*S(t*1.4)+.5*jet;bd.rotation.x=act==='roar'?-.22:.04*S(t);
      const sh=hurt>0?.16*S(t*70)*hurt:0;bd.position.x=sh;
      for(const f of fins){f.rotation.x=.55*S(t*3.4*sp+(f.scale.x>0?0:.5));f.rotation.z=f.scale.x*(.12+.20*S(t*3.4*sp-.9));f.position.y=4.25*man.scale.y;}
      /* 피부색 변화: 화나면 붉게 맥동 */
      mat.emissive.set('#ff1f45');mat.emissiveIntensity=hurt>0?.9*hurt:rage*(.13+.10*S(t*6))+(act==='ink'?.12:0);
      aura.material.opacity=.10+.22*rage+.05*S(t*3);
      /* 눈 */
      blink-=dt;const bk=blink<0?S(clamp(-blink/.18,0,1)*Math.PI):0;if(blink<-.18)blink=1.6+Math.random()*3;
      for(const e of eyes){const lx=clamp((c.px||0)*.10,-.55,.55),ly=clamp((c.py||0)*.05,-.45,.45);e.pu.rotation.y+=((lx-e.d*.18)-e.pu.rotation.y)*Math.min(1,dt*6);e.pu.rotation.x+=(-ly-e.pu.rotation.x)*Math.min(1,dt*6);if(act==='dizzy')e.pu.rotation.set(.3*S(t*9+e.d),.3*C(t*9),0);
        const cl=act==='dizzy'?.55:hurt>.3?1.3:lerp(.0,.42,rage);e.lid.rotation.x=lerp(-.55+cl,1.35,bk);e.lid.rotation.z=-e.d*.30*(.4+rage);e.gl.material.opacity=.15+.45*rage;}
      const op=act==='roar'?1:act==='ink'?.8:.18+.15*S(t*4);bu.rotation.x=-.5*op;bl.rotation.x=.75*op;
      /* 다리 */
      const reach=act==='roar'?1:0;q+=((act==='slam'||act==='wall'?1:0)-q)*Math.min(1,dt*5);
      for(const a of arms){const base=a.a,L0=a.L*(1-.10*jet),side=S(base),ph=a.ph,front=(a.i%2)?1:-.35;
        a.t.update((u,out)=>{const amp=(.25+1.25*u)*(1+.35*rage),wv=S(u*4.6-phv*2.0+ph)*amp*.55+S(u*2.2-phv*1.1+ph*1.7)*amp*.45,curl=Math.pow(u,2.2);
          const an=base*(1+.28*reach)+.10*S(t*.9+ph);let x=S(an)*L0*u*(.62+.38*u)+C(an)*wv*.62,y=-C(an)*L0*u*(1-.32*curl*(1+reach))-.55,z=.55+front*1.15*S(u*2.3)+.7*C(u*3.6-phv*1.6+ph)*u;
          /* 끝을 말아 올림 */const cu=curl*(1.5+.5*S(t*1.3+ph));x+=(side>=0?1:-1)*cu*.55;y+=cu*1.25+reach*u*2.8+q*u*1.1;out.set(x+S(base)*1.05*(1-u),y,z);},0,.15,1);}
      for(const l of long){l.t.update((u,out)=>{const w2=S(u*5-phv*1.7+l.d)*u*1.1;out.set(l.d*(1.2+u*2.7+1.2*S(u*3.1))+w2*.6,-.5-u*8.6+3.6*u*u*(1+.3*S(t*1.2+l.d))+q*u*3.0+reach*u*4.2,1.0+1.7*S(u*Math.PI)+.6*C(phv+u*3));},0,.2,1);}
    }};
}
/* 공격용 촉수: 아래에서 솟구치거나 양옆에서 막음 */
function strike(){const t=new Tentacle(1,.86,{mat:toon({spec:.6,shin:22,rim:.9,caus:.2}),seed:33,n:30,s:11,suck:24,ow:.10});return{o:t.o,t};}

window.Cr={make:{jelly,puffer,crab,shark,mine,statue,angler,lava,iceS,fish,coin,gem:gem(false),fgem:gem(true),bub:bubble,icec,star,heart,fairy,chest,ink,goal},squid,strike,Tentacle,crystal,bubMat,lavaM};
})();
