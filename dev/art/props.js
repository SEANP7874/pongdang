/* 상점 소품 3종과 화면용 그림 목록 */
window.PROP=(()=>{const T=THREE,{Mesher,toon,sph,tube,loft,capsule,sq,mixHex,lerp,TAU,starGeo}=G3;
const mat=()=>toon({soft:1,spec:.7,shin:50,rim:.45,rimc:[1,1,1]});const mesh=m=>new T.Mesh(m.geo(),mat());
function fin(){const g=new T.Group();for(const d of[-1,1]){const m=new Mesher(),c1='#0b57b0',c2='#22b8f4';
    m.add(loft([{p:[0,-.12,.0],a:.10,b:.10},{p:[0,-.02,0],a:.25,b:.20},{p:[0,.18,0],a:.30,b:.24},{p:[0,.42,0],a:.30,b:.20},{p:[0,.62,0],a:.31,b:.12}],28,5),'#ffd23d');
    m.add(loft([{p:[0,.44,.02],a:.26,b:.10,e:.8},{p:[0,.75,.0],a:.36,b:.085,e:.65},{p:[0,1.20,-.03],a:.47,b:.07,e:.55},{p:[0,1.72,-.03],a:.56,b:.055,e:.5},{p:[0,1.90,-.02],a:.52,b:.03,e:.5}],30,6),(x,y)=>mixHex(c1,c2,(y-.5)*.95));
    for(const x of[-.52,0,.52])m.add(tube([[x*.45,.52,.09],[x*.72,1.05,.075],[x*.96,1.68,.055]],t=>.050*(1-t*.35),12,5),x?'#ffd23d':'#ffffff');
    m.add(new T.TorusGeometry(.27,.045,14,40),'#e79a00',{p:[0,.05,0],r:[Math.PI/2,0,0],s:[1,.8,1]});
    const q=mesh(m);q.position.set(d*.50,-.95,d*.10);q.rotation.z=-d*.23;q.rotation.y=d*.22;g.add(q);}return g;}
function tank(){const m=new Mesher();m.add(capsule([0,-.55,0],[0,.52,0],.50,.50,44),(x,y)=>y>.60?'#ff7a3d':y<-.62?'#8fa8bb':Math.abs(y-.02)<.17?'#ffffff':'#1a9fe8');
  for(const y of[.30,-.26])m.add(new T.TorusGeometry(.505,.040,12,60),'#0b3f86',{p:[0,y,0],r:[Math.PI/2,0,0]});
  m.add(new T.CylinderGeometry(.17,.20,.24,28),'#9fb2c2',{p:[0,1.10,0]});m.add(new T.CylinderGeometry(.13,.13,.50,24),'#c9d6e0',{p:[0,1.28,0],r:[0,0,Math.PI/2]});m.add(sq(.15,.15,.13,.6,.6,22,16),'#e8372f',{p:[.36,1.28,0]});m.add(sph(.10,20,14),'#5c7185',{p:[-.30,1.28,0]});
  m.add(tube([[-.32,1.28,.02],[-.72,1.18,.10],[-.82,.70,.22],[-.62,.30,.42],[-.48,.10,.52]],.070,14,8),'#26334a');m.add(sq(.17,.14,.10,.7,.7,20,14),'#26334a',{p:[-.44,.02,.55],r:[.1,.4,.2]});
  const g=new T.Group();g.add(mesh(m));g.rotation.set(.10,-.30,-.13);g.position.y=-.25;return g;}
function magnet(){const m=new Mesher(),R=.62,r=.27;m.add(new T.TorusGeometry(R,r,30,60,Math.PI),'#f5403c',{});for(const d of[-1,1]){m.add(new T.CylinderGeometry(r,r,.52,36),'#f5403c',{p:[d*R,-.25,0]});m.add(new T.CylinderGeometry(r*1.02,r*1.02,.36,36),'#f4faff',{p:[d*R,-.68,0]});m.add(sph(r*1.02,36,20),'#f4faff',{p:[d*R,-.86,0],s:[1,.35,1]});}
  const g=new T.Group(),a=mesh(m);a.position.y=.30;g.add(a);const c=Cr.make.coin().o;c.scale.setScalar(.34);c.position.set(0,-.62,.30);c.rotation.y=.35;g.add(c);
  const s=new Mesher();for(const[x,y,k]of[[-.05,-1.32,.12],[.55,-1.22,.09],[-.58,-1.20,.09]])s.add(starGeo(k,k*.42,.04,4),'#ffd23d',{p:[x,y,.3]});g.add(mesh(s));g.rotation.z=.20;return g;}
/* 화면용 썸네일: 배경 투명 */
function thumb(k){const o={size:[192,192],ss:3,fov:30,hi:1.6,di:2.0,dir:[3,8,7],sky:'#fbfdff',gnd:'#9cc6de'};
  if(k.startsWith('suit:'))return ART.shoot(s=>{const r=Rabin.build(k.slice(5),1,1);r.setFace('grin');for(let i=0;i<3;i++)r.pose('stand',1,.016,{snap:true});const g=new T.Group();g.add(r.root);g.rotation.y=.25;s.add(g);},Object.assign(o,{cam:[0,2.36,7.0],at:[0,2.24,0],fov:27}));
  if(k.startsWith('face:'))return ART.shoot(s=>{const r=Rabin.build('basic',1,1);r.setFace(k.slice(5));for(let i=0;i<3;i++)r.pose('stand',0,.016,{snap:true});r.J.neck.rotation.set(.02,-.05,.05);r.J.torso.children.forEach(c=>{if(c!==r.J.neck)c.visible=false;});s.add(r.root);},Object.assign(o,{cam:[0,2.62,8.4],at:[0,2.52,0],fov:21.5}));
  if(k.startsWith('prop:'))return ART.shoot(s=>{s.add({fin,tank,magnet}[k.slice(5)]());},Object.assign(o,{cam:[0,.35,6.4],at:[0,.02,0],fov:27}));
  if(k==='squid')return ART.shoot(s=>{const q=Cr.squid();for(let i=0;i<8;i++)q.up(1+i*.05,.05,{px:-3,py:4,rage:.6});s.add(q.o);},Object.assign(o,{cam:[0,1.2,26],at:[0,1,0]}));
  const z={shark:9.6,crab:7.7,statue:7.9,puffer:6.2,jelly:6.6,angler:7.3,lava:6.9,iceS:5.4,mine:5.4,coin:4.3,gem:4.9,heart:4.8,star:5.2,bub:4.6,icec:5,fairy:5.4,chest:5.2}[k.split(':')[0]]||6,yy=k.startsWith('jelly')||k==='mine'?-.35:.05;
  return ART.shoot(s=>{const pk=k.split(':'),R0=Math.random;if(pk[0]==='jelly')Math.random=()=>pk[1]?.01:.5;/* 색을 고정 */const q=Cr.make[pk[0]]();Math.random=R0;q.up({seed:pk[1]?.95:.6,inf:1,face:1,st:1,vx:1,x:0,d:0,t:1},1.0,.1,{px:0});s.add(q.o);},Object.assign(o,{cam:[0,k==='chest'?1.6:yy+.05,z],at:[0,yy,0]}));}
return{fin,tank,magnet,thumb};})();
