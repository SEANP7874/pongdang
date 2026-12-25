/* ================================================================
   world.js : 수면 위 섬 풍경, 바닷속 10가지 구역, 입자 효과
   ================================================================ */
(function(){
"use strict";
const {T,TAU,clamp,lerp,smooth,rng,fbm,noise3,Mesher,grid,fixOut,sph,sq,loft,tube,capsule,starGeo,toon,outline,solid,glow,canvasTex,mixHex,U}=G3;
const S=Math.sin,C=Math.cos,GEO={},gg=(k,f)=>GEO[k]||(GEO[k]=f());

/* ================= 입자 ================= */
class Parts{
  constructor(n){this.n=n;this.i=0;const g=this.g=new T.BufferGeometry();this.p=new Float32Array(n*3);this.c=new Float32Array(n*4);this.s=new Float32Array(n);this.k=new Float32Array(n);this.q=[];for(let i=0;i<n;i++)this.q.push({l:0});
    g.setAttribute('position',new T.BufferAttribute(this.p,3));g.setAttribute('col',new T.BufferAttribute(this.c,4));g.setAttribute('size',new T.BufferAttribute(this.s,1));g.setAttribute('kind',new T.BufferAttribute(this.k,1));
    this.m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uS:{value:800}},vertexShader:`attribute vec4 col;attribute float size,kind;varying vec4 vC;varying float vK;uniform float uS;void main(){vC=col;vK=kind;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uS/-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`varying vec4 vC;varying float vK;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a;vec3 c=vC.rgb;
        if(vK<.5){a=smoothstep(1.,.0,r);a*=a;}
        else if(vK<1.5){a=smoothstep(1.,.92,r)*(.16+.75*pow(r,5.));float h=smoothstep(.26,.12,length(p-vec2(-.38,-.42)));a=max(a,h);c+=h;}
        else if(vK<2.5){float q=abs(p.x)*abs(p.y);a=smoothstep(.10,.0,q)*smoothstep(1.,.2,r);}
        else{a=smoothstep(1.,.86,r)*smoothstep(.62,.82,r);}
        if(a<.01)discard;gl_FragColor=vec4(c,a*vC.a);
        #include <colorspace_fragment>
      }`});
    this.o=new T.Points(g,this.m);this.o.frustumCulled=false;this.o.renderOrder=5;}
  /* o:{x,y,z,vx,vy,vz,col,size,life,kind(0빛 1기포 2별 3고리),grav,grow,drag} */
  add(o){const i=this.i=(this.i+1)%this.n,q=this.q[i];Object.assign(q,{x:0,y:0,z:0,vx:0,vy:0,vz:0,size:.2,life:1,kind:0,grav:0,grow:0,drag:.5,a:1},o);q.l=q.L=q.life;const c=new T.Color(o.col||'#fff');q.r=c.r;q.gg=c.g;q.b=c.b;}
  burst(n,f){for(let i=0;i<n;i++)this.add(f(i));}
  up(dt,sy){for(let i=0;i<this.n;i++){const q=this.q[i];if(q.l<=0){this.s[i]=0;continue;}q.l-=dt;const d=Math.exp(-q.drag*dt);q.vx*=d;q.vz*=d;q.vy=q.vy*d+q.grav*dt;q.x+=q.vx*dt;q.y+=q.vy*dt+(q.fix?0:sy);q.z+=q.vz*dt;q.size+=q.grow*dt;
      const u=clamp(q.l/q.L,0,1);this.p[i*3]=q.x+(q.kind===1?.06*S(q.l*7+i):0);this.p[i*3+1]=q.y;this.p[i*3+2]=q.z;this.c[i*4]=q.r;this.c[i*4+1]=q.gg;this.c[i*4+2]=q.b;this.c[i*4+3]=q.a*Math.min(1,u*2.5);this.s[i]=Math.max(0,q.size);this.k[i]=q.kind;}
    for(const k of['position','col','size','kind'])this.g.attributes[k].needsUpdate=true;}
}

/* ================= 바위와 장식 ================= */
function rockGeo(seed,ry){const g=new T.IcosahedronGeometry(1,4),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);let r=.72+.52*fbm(x*1.5+seed*7,y*1.5,z*1.5);r+=.10*Math.round(noise3(x*3+seed,y*5,z*3)*3)/3;P.setXYZ(i,x*r,y*r*ry,z*r);}
  /* 이어지는 법선 */const key={},N=new Float32Array(P.count*3);g.computeVertexNormals();const n0=g.attributes.normal;for(let i=0;i<P.count;i++){const k=P.getX(i).toFixed(3)+P.getY(i).toFixed(3)+P.getZ(i).toFixed(3);const a=key[k]||(key[k]=[0,0,0]);a[0]+=n0.getX(i);a[1]+=n0.getY(i);a[2]+=n0.getZ(i);}
  for(let i=0;i<P.count;i++){const a=key[P.getX(i).toFixed(3)+P.getY(i).toFixed(3)+P.getZ(i).toFixed(3)],L=Math.hypot(...a)||1;N[i*3]=a[0]/L;N[i*3+1]=a[1]/L;N[i*3+2]=a[2]/L;}
  g.setAttribute('normal',new T.BufferAttribute(N,3));return g;}
const rockCol=(c1,c2,c3,top)=>(x,y,z,nx,ny)=>{const n=fbm(x*3,y*3,z*3);if(top&&ny>.62&&n>.42)return mixHex(top,'#ffffff',(n-.42)*.35);return n>.60?c3:mixHex(c1,c2,n*1.4-.1+y*.12);};

/* 바이옴별 바위 색과 장식 */
const BIO={
  reef:  {rock:['#8a7466','#c9a988','#6d5a52','#8ccf6a'],deco:['coralA','coralB','tubeS','kelpS','anem'],bg:'#3f9ed0'},
  school:{rock:['#6b7a92','#9fb0c4','#54617a','#6fc3a0'],deco:['coralB','kelpS','anem','coralA','shell'],bg:'#2f86c4'},
  coral: {rock:['#9a5f74','#d08e92','#7c4a62','#ff9fb0'],deco:['coralA','coralB','fan','tubeS','anem'],bg:'#2773b4'},
  kelp:  {rock:['#4c6b52','#7d9a68','#3b5444','#a9d45c'],deco:['kelpL','kelpL','kelpS','shell','fan'],bg:'#1c7a68'},
  wreck: {rock:['#4f5d78','#7c8ba4','#3e4a63',null],deco:['mast','barrel','anchor','kelpS','hull'],bg:'#1d5a98'},
  ruins: {rock:['#565f8c','#8890b8','#434b75','#7fb87a'],deco:['column','arch','column','urn','kelpS'],bg:'#2c3b86'},
  canyon:{rock:['#2b2f63','#4a4f8c','#20244e',null],deco:['glowM','crysP','glowM','spike'],bg:'#151a55'},
  vent:  {rock:['#3d1d1a','#6a2f22','#2a1213',null],deco:['chimney','lavaR','chimney','spike'],bg:'#4a130c'},
  ice:   {rock:['#7fb9dc','#d8f3ff','#5c98c4','#ffffff'],deco:['iceSp','iceSp','iceB','crysB'],bg:'#4a93c8'},
  abyss: {rock:['#1c1f4c','#343a78','#14163a',null],deco:['glowM','bone','spike','glowM'],bg:'#0a0d38'},
};
const branch=(m,c1,c2,seed,lv)=>{const r=rng(seed);const go=(p,d,L,w,k)=>{const e=[p[0]+d[0]*L,p[1]+d[1]*L,p[2]+d[2]*L];m.add(capsule(p,e,w,w*.72,7),(x,y)=>mixHex(c1,c2,k*.33+.1));if(k<lv)for(let i=0;i<2+(r()<.35?1:0);i++){const a=(r()-.5)*1.7,b=(r()-.5)*1.3;const n=[d[0]+S(a),d[1]*.9+.25,d[2]+S(b)],q=Math.hypot(...n);go(e,n.map(v=>v/q),L*(.68+.2*r()),w*.72,k+1);}else m.add(sph(w*1.05,7,5),c2,{p:e});};go([0,-.1,0],[0,1,0],.52,.13,0);};
const DECO={
  coralA:{sw:0,g(){const m=new Mesher();branch(m,'#ff5a7a','#ffc2b0',3,3);return m.geo();}},
  coralB:{sw:0,g(){const m=new Mesher();branch(m,'#ff9a2e','#ffe89a',11,3);return m.geo();}},
  fan:{sw:.03,g(){const m=new Mesher();for(let i=0;i<11;i++){const a=(i-5)*.20;m.add(tube([[0,0,0],[S(a)*.6,C(a)*.6,.03],[S(a*1.15)*1.35,C(a*1.1)*1.4,0]],t=>.055*(1-t*.6),6,5),'#b04be0');}for(let j=1;j<6;j++){const pts=[];for(let i=0;i<=12;i++){const a=(i/12-.5)*2.0,R=.24*j;pts.push([S(a)*R,C(a)*R,0]);}m.add(tube(pts,.026,5,2),'#e59bff');}return m.geo();}},
  tubeS:{sw:.0,g(){const m=new Mesher(),r=rng(4);for(let i=0;i<6;i++){const a=i/6*TAU,h=.6+r()*.9,x=C(a)*.32*(i?1:0),z=S(a)*.32;m.add(loft([{p:[x,-.1,z],a:.12},{p:[x*1.2,h*.6,z*1.2],a:.17},{p:[x*1.35,h,z*1.35],a:.22},{p:[x*1.35,h-.02,z*1.35],a:.13},{p:[x*1.3,h-.3,z*1.3],a:.08}],12,3),(X,y)=>y>h-.05?'#fff27a':mixHex('#7a4be0','#c48bff',y/h));}return m.geo();}},
  anem:{sw:.16,g(){const m=new Mesher();m.add(sq(.42,.3,.42,.9,1,18,10),'#ff7f6b',{p:[0,.1,0]});for(let i=0;i<22;i++){const a=i*2.4,q=.08+.30*Math.sqrt(i/22);m.add(tube([[C(a)*q,.3,S(a)*q],[C(a)*q*1.7,.62,S(a)*q*1.7],[C(a)*q*2.1,.95,S(a)*q*2.1]],t=>.065*(1-t*.25),6,3),(x,y)=>y>.82?'#fff':'#ff9fc4');}return m.geo();}},
  shell:{sw:0,g(){const m=new Mesher();for(const k of[0,1])m.add(grid((u,v)=>{const a=(u-.5)*2.5,R=v*(.72+.04*C(a*14));return[S(a)*R,C(a)*R*(k?.35:1),(k?.55:.0)*v+.18*S(v*Math.PI)*(k?1:-1)];},40,8),(x,y)=>S(Math.atan2(x,y)*14)>.3?'#ffd9e6':'#ff9fbe',{p:[0,0,0]});m.add(sph(.17,16,12),'#ffffff',{p:[0,.24,.30]});return m.geo();},side:1},
  kelpS:{sw:.13,g(){const m=new Mesher(),r=rng(8);for(let k=0;k<4;k++){const x=(r()-.5)*.7,z=(r()-.5)*.5,h=1.5+r()*1.4;m.add(loft([{p:[x,-.1,z],a:.04,b:.03},{p:[x+.10,h*.35,z],a:.13,b:.025},{p:[x-.08,h*.7,z],a:.12,b:.025},{p:[x,h,z],a:.01,b:.01}],8,5),(X,y)=>mixHex('#1f7a45','#9fe05c',y/h));}return m.geo();}},
  kelpL:{sw:.045,g(){const m=new Mesher(),r=rng(18);for(let k=0;k<3;k++){const x=(k-1)*.55,z=(r()-.5)*.6,h=6.5+r()*2;m.add(tube([[x,-.3,z],[x+.2,h*.33,z],[x-.15,h*.66,z],[x,h,z]],.055,6,8),'#3b7d34');for(let i=1;i<15;i++){const y=i/15*h,s=i%2?1:-1;m.add(loft([{p:[x,y,z],a:.03,b:.03},{p:[x+s*.35,y+.18,z+.1],a:.15,b:.025},{p:[x+s*.75,y+.10,z+.16],a:.11,b:.02},{p:[x+s*1.05,y-.12,z+.2],a:.01,b:.01}],7,3),mixHex('#4c9c3a','#b6dc52',r()));m.add(sph(.075,8,6),'#d9c64a',{p:[x+s*.08,y+.02,z]});}}return m.geo();}},
  mast:{sw:0,g(){const m=new Mesher();const w=(x,y,z)=>noise3(x*3,y*9,z*3)>.6?'#5b3b22':'#8a5d36';m.add(capsule([0,-.5,0],[.5,4.2,0],.17,.13,10),w);m.add(capsule([-1.2,2.9,.1],[1.7,2.55,.1],.10,.08,8),w);m.add(grid((u,v)=>[-1.0+u*2.4,2.75-u*.3-v*1.7-.25*S(u*7)*v,.25+.22*S(u*3.1)*S(v*3)],14,10),(x,y)=>noise3(x*2,y*2,1)>.70?'#8f8a78':'#cfc7ae');for(let i=0;i<3;i++)m.add(new T.TorusGeometry(.19,.04,6,14),'#d9b56a',{p:[.12+i*.14,1+i*.9,0],r:[1.5,0,0]});return m.geo();},side:1},
  barrel:{sw:0,g(){const m=new Mesher();const b=o=>{m.add(loft([{p:[0,-.5,0],a:.02},{p:[0,-.5,0],a:.32},{p:[0,0,0],a:.42},{p:[0,.5,0],a:.32},{p:[0,.5,0],a:.02}],16,3),(x,y,z)=>S(Math.atan2(z,x)*8)>.85?'#5b3b22':'#94632f',o);for(const y of[-.3,.3])m.add(new T.TorusGeometry(.40,.035,6,20),'#5d6675',{p:[(o.p[0]||0),(o.p[1]||0)+y,o.p[2]||0],r:[1.571,0,0]});};b({p:[0,.4,0]});b({p:[.8,.36,.15]});b({p:[.35,1.25,.05]});return m.geo();}},
  anchor:{sw:0,g(){const m=new Mesher(),c=(x,y,z)=>noise3(x*4,y*4,z*4)>.62?'#a8552b':'#5d6b80';m.add(capsule([0,.2,0],[0,2.2,0],.10,.10,8),c);m.add(new T.TorusGeometry(.22,.07,8,18),c,{p:[0,2.5,0]});m.add(capsule([-.6,1.95,0],[.6,1.95,0],.07,.07,8),c);const p=[];for(let i=0;i<=10;i++){const a=lerp(-1.25,1.25,i/10);p.push([S(a)*1.0,1.15-C(a)*1.0,0]);}m.add(tube(p,.10,8,2),c);for(const d of[-1,1])m.add(new T.ConeGeometry(.2,.42,4),c,{p:[d*1.0,.95,0],r:[0,0,d*-.3]});return m.geo();}},
  hull:{sw:0,g(){const m=new Mesher();for(let i=0;i<6;i++){const a=[];for(let k=0;k<=8;k++){const t=k/8*1.9;a.push([S(t)*1.6-.2,2.4-C(t)*1.9,-i*.45]);}m.add(tube(a,.11,7,2),'#6e4727');}for(let k=0;k<6;k++){const t=.25+k*.28;m.add(sq(.055,.20,1.35,.5,.5,10,8),k%2?'#8a5d36':'#7a4f2c',{p:[S(t)*1.68-.2,2.4-C(t)*1.98,-1.1],r:[0,0,t]});}return m.geo();}},
  column:{sw:0,g(){const m=new Mesher();const c=(x,y,z)=>y>1.4&&noise3(x*4,y*4,z*4)>.6?'#6fae66':mixHex('#8d93b8','#cfd4ea',noise3(x*2,y*3,z*2));m.add(fixOut(grid((u,v)=>{const a=u*TAU,r=.42*(1-.10*v)*(1-.07*Math.pow(Math.abs(S(a*7)),.7));return[C(a)*r,-.2+v*2.9,S(a)*r];},56,6,true),0,1.25,0),c);m.add(sq(.62,.15,.62,.3,.3,18,8),c,{p:[0,-.2,0]});m.add(sq(.60,.14,.60,.3,.3,18,8),c,{p:[0,2.75,0]});m.add(new T.TorusGeometry(.45,.09,8,24),c,{p:[0,2.55,0],r:[1.571,0,0]});return fixW(m.geo());}},
  arch:{sw:0,g(){const m=new Mesher(),c=(x,y,z)=>noise3(x*3,y*3,z*3)>.66?'#6fae66':mixHex('#7d84ac','#b9bfda',noise3(x*2+3,y*2,z*2));for(let i=0;i<4;i++)for(const d of[-1,1])m.add(sq(.30,.27,.34,.3,.35,14,8),c,{p:[d*1.05,i*.54,0],r:[0,(i%2)*.1,0]});for(let i=0;i<7;i++){const a=(i/6-.5)*Math.PI;m.add(sq(.27,.31,.34,.35,.35,14,8),i===3?'#ffcf5a':c,{p:[S(a)*1.05,2.05+C(a)*1.05,0],r:[0,0,-a]});}return m.geo();}},
  urn:{sw:0,g(){return new Mesher().add(loft([{p:[0,0,0],a:.2},{p:[0,.05,0],a:.24},{p:[0,.5,0],a:.52},{p:[0,.9,0],a:.42},{p:[0,1.15,0],a:.2},{p:[0,1.3,0],a:.27},{p:[0,1.28,0],a:.16},{p:[0,1.0,0],a:.12}],22,4),(x,y)=>Math.abs(y-.62)<.08?'#3a5fb0':(Math.abs(y-.78)<.03?'#ffcf5a':'#c8764a')).geo();}},
  glowM:{sw:.05,glow:'#4dffd8',g(){const m=new Mesher(),r=rng(6);for(let i=0;i<5;i++){const x=(r()-.5)*1.3,z=(r()-.5)*.8,h=.6+r()*1.1,w=.24+r()*.22;m.add(tube([[x,-.1,z],[x+.08,h*.5,z],[x,h,z]],.055,7,3),'#5a5fb8');m.add(loft([{p:[x,h-.02,z],a:w},{p:[x,h+.10,z],a:w*.92},{p:[x,h+w*.75,z],a:w*.4},{p:[x,h+w*.85,z],a:.01}],16,3),(X,y,Z)=>noise3(X*9,y*9,Z*9)>.62?'#d8fff5':'#35e0c0');}return m.geo();},emis:'#1ec8a8',ei:.32},
  crysP:{sw:0,glow:'#b06bff',g(){const m=new Mesher();for(let i=0;i<6;i++){const a=i*1.1;Cr.crystal(m,1.2+.7*(i%3)*.6,.2,(x,y)=>mixHex('#6a32d0','#e3b8ff',y*.6+.5),{p:[S(a)*.4,.35,C(a)*.3],r:[C(a)*.5,0,-S(a)*.55]});}return m.geo();},emis:'#7a2fe0',ei:.45},
  crysB:{sw:0,glow:'#8fe9ff',g(){const m=new Mesher();for(let i=0;i<7;i++){const a=i*.95;Cr.crystal(m,1.4+.6*(i%3)*.7,.22,(x,y)=>mixHex('#4db8ec','#ffffff',y*.6+.5),{p:[S(a)*.45,.35,C(a)*.3],r:[C(a)*.5,0,-S(a)*.55]});}return m.geo();},emis:'#2f9fe0',ei:.3},
  spike:{sw:0,g(){const m=new Mesher(),r=rng(9);for(let i=0;i<5;i++){const h=.9+r()*1.5,x=(r()-.5)*1.3,z=(r()-.5)*.7;m.add(loft([{p:[x,-.2,z],a:.34},{p:[x+.05,h*.4,z],a:.2},{p:[x-.03,h*.75,z],a:.1},{p:[x,h,z],a:.01}],8,3),(X,y)=>mixHex('#2a2d5c','#5f66a8',y/h));}return m.geo();}},
  bone:{sw:0,g(){const m=new Mesher();m.add(tube([[-1.4,.2,0],[-.5,.55,0],[.6,.6,0],[1.6,.3,0]],.13,8,5),'#cfd0dd');for(let i=0;i<7;i++){const x=-1.1+i*.36,h=1.0-.10*Math.abs(i-3);for(const d of[-1,1])m.add(tube([[x,.5,0],[x+.1,.5+h*.3,d*.55],[x+.18,.1-h*.2,d*.75]],t=>.065*(1-t*.5),6,4),'#e4e4ee');}return m.geo();}},
  chimney:{sw:0,glow:'#ff6a1f',g(){const m=new Mesher(),r=rng(5);for(let i=0;i<3;i++){const h=1.5+r()*1.6,x=(i-1)*.62,z=(r()-.5)*.4;m.add(loft([{p:[x,-.2,z],a:.52},{p:[x+.05,h*.4,z],a:.34},{p:[x-.05,h*.8,z],a:.27},{p:[x,h,z],a:.31},{p:[x,h-.02,z],a:.18},{p:[x,h-.35,z],a:.13}],14,4),(X,y,Z)=>y>h-.06||noise3(X*5,y*4,Z*5)>.70?'#ff7a1f':mixHex('#2a1414','#5e3026',noise3(X*4,y*4,Z*4)));}return m.geo();},emis:'#ff3a00',ei:.10},
  lavaR:{sw:0,glow:'#ff8a2a',g(){const m=new Mesher();m.add(rockGeo(12,.7),(x,y,z)=>Math.abs(noise3(x*3,y*3,z*3)-.5)<.05?'#ffb52e':'#3a1a16',{s:.95,p:[0,.3,0]});return m.geo();},emis:'#ff4a00',ei:.12},
  iceSp:{sw:0,g(){const m=new Mesher(),r=rng(14);for(let i=0;i<6;i++){const h=1+r()*2.0,x=(r()-.5)*1.5,z=(r()-.5)*.7;m.add(loft([{p:[x,-.2,z],a:.36},{p:[x,h*.4,z],a:.21},{p:[x+.03,h*.75,z],a:.09},{p:[x,h,z],a:.01}],7,2),(X,y)=>mixHex('#69bfe8','#ffffff',y/h));}return m.geo();},spec:.9},
  iceB:{sw:0,g(){return new Mesher().add(sq(.75,.6,.6,.35,.4,18,12),(x,y)=>mixHex('#6cc0ea','#f4fdff',y*.7+.5),{p:[0,.35,0],r:[.2,.5,.15]}).add(sq(.45,.38,.42,.35,.4,16,10),'#bfeaff',{p:[.8,.15,.2],r:[0,.2,-.2]}).geo();},spec:.9},
};
function fixW(g){return g;}

/* ================= 바닷속 ================= */
class Sea{
  constructor(){this.o=new T.Group();this.bio='';
    /* 배경: 깊이에 따라 색이 변하고 빛줄기가 흔들림 */
    this.bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uT:U.uT,a:{value:new T.Color()},b:{value:new T.Color()},ray:{value:1},asp:{value:.5},sc:{value:0},lava:{value:0},star:{value:0}},
      vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',
      fragmentShader:`varying vec2 v;uniform float uT,ray,asp,sc,lava,star;uniform vec3 a,b;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float y=v.y;vec3 c=mix(b,a,smoothstep(-.05,1.05,y));vec2 p=vec2((v.x-.5)*asp,v.y);
        /* 물결 얼룩 */float m=n(p*vec2(3.,2.)+vec2(0.,-sc*.25)+uT*.05)*.6+n(p*vec2(7.,5.)+vec2(0.,-sc*.4))*.4;c*=.90+.20*m;
        /* 빛줄기 */float an=(p.x-.12)/(1.55-y*.95);float r=n(vec2(an*9.+uT*.10,3.))*n(vec2(an*21.-uT*.14,7.));r=smoothstep(.20,.62,r)*smoothstep(.05,1.,y);c+=ray*r*vec3(.75,.95,1.)*.55;
        c+=ray*.30*pow(y,5.)*vec3(.8,1.,1.);
        /* 발광 플랑크톤 */if(star>.01){vec2 q=p*vec2(16.,16.)+vec2(0.,-sc*2.2);vec2 id=floor(q);float t=h(id);vec2 f=fract(q)-vec2(.3+.4*h(id+3.),.3+.4*h(id+9.));float d=smoothstep(.10,.0,length(f))*step(.86,t)*(.5+.5*sin(uT*2.+t*60.));c+=star*d*mix(vec3(.3,1.,.9),vec3(.7,.5,1.),h(id+5.));}
        /* 용암의 밤 */c=mix(c,mix(vec3(.42,.03,.02),vec3(.95,.30,.06),pow(1.-y,1.6)*(.75+.35*m)),lava*.82);
        float vg=length((v-.5)*vec2(1.,1.1));c*=1.-.45*smoothstep(.35,.85,vg);gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`}));this.bg.frustumCulled=false;this.bg.renderOrder=-10;this.o.add(this.bg);
    this.rocks=[];this.decos=[];this.glows=[];this.H=34;
    const mat=toon({caus:.55,rim:.30,grain:1}),dummy=new T.Object3D();this.dummy=dummy;
    this.mat=mat;this.set('reef');
    /* 앞쪽 큰 기포와 눈처럼 떠다니는 부유물 */
    const n=170,g=new T.BufferGeometry(),p=new Float32Array(n*3),z=new Float32Array(n);const r=rng(77);for(let i=0;i<n;i++){p[i*3]=(r()-.5)*22;p[i*3+1]=r()*40;p[i*3+2]=-9+r()*15;z[i]=.03+r()*.07;}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('size',new T.BufferAttribute(z,1));
    this.snowM=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,sc:{value:0},uS:{value:800},c:{value:new T.Color('#dff6ff')},op:{value:.6}},vertexShader:'attribute float size;uniform float sc,uS,uT;varying float a;void main(){vec3 p=position;p.y=mod(p.y+sc,40.)-20.;p.x+=.3*sin(uT*.6+position.y);vec4 mv=modelViewMatrix*vec4(p,1.);a=smoothstep(20.,14.,abs(p.y));gl_PointSize=size*uS/-mv.z;gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 c;uniform float op;varying float a;void main(){float r=length(gl_PointCoord*2.-1.);float k=smoothstep(1.,.2,r);gl_FragColor=vec4(c,k*op*a);\n#include <colorspace_fragment>\n}'});
    this.snow=new T.Points(g,this.snowM);this.snow.frustumCulled=false;this.o.add(this.snow);
  }
  set(b){if(this.bio===b)return;this.bio=b;const B=BIO[b];for(const x of this.rocks.concat(this.decos,this.glows)){this.o.remove(x);if(x.dispose)x.dispose();}this.rocks=[];this.decos=[];this.glows=[];
    const R=rng(b.length*31+b.charCodeAt(0)),D=this.dummy,H=this.H;
    /* 바위벽: 가까운 층 + 먼 층 */
    for(let k=0;k<3;k++){const g=gg('rk'+b+k,()=>new Mesher().add(rockGeo(k+1+b.length,1.15),rockCol(...B.rock)).geo());const n=12,m=new T.InstancedMesh(g,this.mat,n);m.frustumCulled=false;m.userData.it=[];
      for(let i=0;i<n;i++){const far=i%3===2,side=(i+k)%2?1:-1,s=far?3.0+R()*2.4:1.7+R()*1.5;m.userData.it.push({x:side*(far?7.2+R()*4:6.0+R()*.9+s*.62),y:(i+k/3)/n*H,z:far?-8-R()*5:-2.6-R()*1.8,s,sy:s*(.8+R()*.6),r:R()*6.28,rz:(R()-.5)*.6});}this.o.add(m);this.rocks.push(m);}
    /* 장식 */
    B.deco.forEach((id,k)=>{const d=DECO[id],g=gg('de'+id,d.g);const mat=toon({caus:.6,rim:.55,spec:d.spec||.15,sway:d.sw?{amp:d.sw,freq:1.4,k:.9}:undefined,emis:d.emis,ei:d.ei,side:d.side?T.DoubleSide:undefined});const n=6,m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;m.userData.it=[];
      for(let i=0;i<n;i++){const side=(i+k)%2?1:-1,big=id==='kelpL',s=(big?.85:.80)+R()*.5,far=!big&&i%3===2;m.userData.it.push({x:side*(far?6.6+R()*2:5.15+R()*.7),y:(i/n+k/(n*B.deco.length))*H+R(),z:far?-5.5-R()*2:-1.0-R()*1.7,s:s*(far?1.5:1),sy:s*(far?1.5:1),r:R()*6.28,rz:side*(.10+R()*.55),up:1});}
      this.o.add(m);this.decos.push(m);if(d.glow)m.userData.it.forEach((q,i)=>{if(i%2)return;const s=glow(d.glow,4.4,.38);s.userData.q=q;this.o.add(s);this.glows.push(s);});});
  }
  /* sc: 스크롤된 월드 거리 */
  up(sc,c){const D=this.dummy,H=this.H;
    for(const m of this.rocks.concat(this.decos)){const it=m.userData.it;for(let i=0;i<it.length;i++){const q=it[i],par=q.z<-5?.72:1;let y=((q.y+sc*par)%H+H)%H-H*.5;q.cy=y-1.5;D.position.set(q.x*(c.wide||1),q.cy,q.z);D.rotation.set(q.up?0:q.r*.2,q.r,q.rz);D.scale.set(q.s,q.sy,q.s);D.updateMatrix();m.setMatrixAt(i,D.matrix);}m.instanceMatrix.needsUpdate=true;}
    for(const g of this.glows){const q=g.userData.q;g.position.set(q.x*(c.wide||1),q.cy+1.1,q.z+.8);}
    this.snowM.uniforms.sc.value=sc;const u=this.bg.material.uniforms;u.sc.value=sc*.06;u.asp.value=c.asp;
  }
}

/* ================= 수면 위 섬 ================= */
class Isle{
  constructor(){const o=this.o=new T.Group();
    this.sky=new T.Mesh(new T.SphereGeometry(120,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{uT:U.uT,set:{value:0}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 p;uniform float uT,set;void main(){float y=max(p.y,0.);vec3 c=mix(vec3(.80,.95,1.),vec3(.22,.62,.95),pow(y,.55));vec3 d=mix(vec3(1.,.80,.52),vec3(.36,.36,.72),pow(y,.5));c=mix(c,d,set);vec3 s=normalize(vec3(.42,mix(.42,.10,set),-.9));float k=max(0.,dot(normalize(p),s));c+=vec3(1.,.9,.62)*(smoothstep(.9965,.9975,k)+.55*pow(k,60.)+.22*pow(k,8.));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`}));o.add(this.sky);
    /* 바다 */
    this.waterM=new T.ShaderMaterial({uniforms:{uT:U.uT,set:{value:0}},vertexShader:`uniform float uT;varying vec3 w;varying float hh;float wv(vec2 p){return .16*sin(p.x*.55+uT*1.2)+.12*sin(p.y*.75-uT*1.0+p.x*.3)+.06*sin(p.x*1.7+p.y*1.3+uT*2.1);}void main(){vec3 p=position;hh=wv(p.xz);p.y+=hh;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader:`uniform float uT,set;varying vec3 w;varying float hh;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}vec2 h2(vec2 p){return vec2(h(p),h(p+17.3));}
      float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=.5+.42*sin(uT*.9+6.28*h2(i+g));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
      void main(){float dist=length(w-cameraPosition);vec3 v=normalize(cameraPosition-w);float fr=pow(1.-clamp(v.y,0.,1.),3.);vec3 c=mix(vec3(.03,.50,.80),vec3(.16,.80,.92),smoothstep(-.3,.35,hh));c=mix(c,vec3(.62,.90,1.),fr*.6);
        float f=vor(w.xz*.62);float e=smoothstep(.13,.02,f)*smoothstep(46.,8.,dist);c=mix(c,vec3(.92,1.,1.),e*.62);float f2=vor(w.xz*.27+4.);c+=smoothstep(.10,.0,f2)*.12*smoothstep(80.,10.,dist);
        c=mix(c,mix(vec3(.72,.92,1.),vec3(1.,.78,.52),set),smoothstep(35.,95.,dist));c=mix(c,c*vec3(1.05,.80,.78),set*.6);gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`});
    const wg=new T.PlaneGeometry(200,160,110,90);wg.rotateX(-Math.PI/2);const w=this.water=new T.Mesh(wg,this.waterM);w.position.set(0,0,-30);o.add(w);
    /* 절벽 섬 */
    const cl=new T.Group();o.add(cl);const M=toon({caus:0,rim:.25}),Mg=toon({caus:0,rim:.2,grain:1});
    const cliff=grid((u,v)=>{const a=u*TAU;const y=lerp(-2.5,5.0,v),st=Math.floor(v*6)/6;let r=lerp(4.6,3.5,Math.pow(v,.6))+.55*fbm(C(a)*2+3,v*5,S(a)*2)*2-.5+.16*S(st*40);return[C(a)*r*1.05-4.9,y+.25*noise3(C(a)*3,v*3,S(a)*3),S(a)*r-1.0];},64,22,true);
    cl.add(new T.Mesh(new Mesher().add(fixOut(cliff,-4.9,1,-1),(x,y,z)=>{const n=fbm(x*1.4,y*2.6,z*1.4);return y<-.2?'#6f5a4c':S(y*4.2+n*3)>.72?'#9c7a5d':mixHex('#b58f6b','#e0bf94',n);}).geo(),Mg));
    const top=grid((u,v)=>{const a=u*TAU,r=v*(4.25+.45*noise3(C(a)*3+9,1,S(a)*3)+(v>.9?.12*S(a*17):0));return[C(a)*r*1.05-4.9,5.12+.50*(1-v*v)+.12*noise3(C(a)*r,2,S(a)*r)-(v>.93?.55*(v-.93)/.07:0),S(a)*r-1.0];},80,16,true);
    cl.add(solid(new Mesher().add(fixOut(top,-4.9,0,-1),(x,y,z)=>{const n=fbm(x*1.6,1,z*1.6);return y<4.95?'#4c9a3a':mixHex('#62bb47','#b2e36a',n*1.3-.2);}).geo(),M,.05));
    /* 풀, 꽃 */
    {const m=new Mesher(),r=rng(3);for(let i=0;i<70;i++){const a=r()*TAU,q=Math.sqrt(r())*3.7,x=C(a)*q-4.9,z=S(a)*q-1;if(x>-3.0&&z>-.8)continue;const y=5.45;for(let k=0;k<3;k++)m.add(new T.ConeGeometry(.045,.34+r()*.2,4),mixHex('#3f9a3a','#9ede5a',r()),{p:[x+(k-1)*.07,y+.1,z],r:[0,r()*3,(k-1)*.35]});if(i%4===0){m.add(capsule([x,y,z],[x,y+.32,z],.018,.015,5),'#3f9a3a');for(let k=0;k<5;k++)m.add(sph(.06,7,5),['#fff','#ff8fb0','#ffe15a'][i%3],{p:[x+C(k*1.257)*.08,y+.36,z+S(k*1.257)*.08],s:[1,.5,1]});m.add(sph(.045,7,5),'#ffb01f',{p:[x,y+.38,z]});}}cl.add(new T.Mesh(m.geo(),toon({caus:0,sway:{amp:.0,freq:2,k:1}})));}
    /* 야자수 */
    const palm=(x,z,h,ry)=>{const g=new T.Group();g.position.set(x,5.35,z);g.rotation.y=ry;const m=new Mesher();m.add(tube([[0,-.2,0],[.25,h*.35,0],[.35,h*.7,0],[.75,h,0]],t=>.19*(1-.35*t),10,7),(X,y)=>((y*3.2)%1+1)%1<.2?'#7a5633':'#b98a54');for(let i=0;i<3;i++)m.add(sph(.17,12,9),'#7a4a26',{p:[.75+C(i*2.1)*.2,h-.12,S(i*2.1)*.2]});g.add(solid(m.geo(),M,.03));
      const l=new Mesher();for(let i=0;i<9;i++){const a=i/9*TAU,L=1.75+.25*(i%2),pts=[];for(let k=0;k<=6;k++){const t=k/6;pts.push({p:[.75+C(a)*L*t,h+.55*S(t*2.1)-.95*t*t,S(a)*L*t],a:.03+.32*S(Math.min(1,t*1.15)*Math.PI)*.75,b:.03});}l.add(loft(pts,8,3),(X,y,Z)=>mixHex('#2f8f3f','#8fdc55',Math.hypot(X-.75,Z)/2));}const lv=solid(l.geo(),toon({caus:0}),.03);g.add(lv);this.pl=(this.pl||[]);this.pl.push(lv);cl.add(g);};
    palm(-6.6,-1.8,3.4,.4);palm(-5.5,-3.2,2.7,2.2);
    /* 등대 */
    {const m=new Mesher();m.add(fixOut(grid((u,v)=>{const a=u*TAU,r=lerp(.85,.55,v);return[C(a)*r,v*4.2,S(a)*r];},28,12,true),0,2.1,0),(x,y)=>Math.floor(y/.84)%2?'#fff':'#e8423f');m.add(new T.CylinderGeometry(.82,.72,.18,24),'#3b4a63',{p:[0,4.25,0]});m.add(new T.CylinderGeometry(.42,.42,.75,20),'#fff3a0',{p:[0,4.7,0]});for(let i=0;i<8;i++)m.add(capsule([C(i*.785)*.44,4.3,S(i*.785)*.44],[C(i*.785)*.44,5.1,S(i*.785)*.44],.03,.03,5),'#3b4a63');m.add(new T.ConeGeometry(.70,.62,24),'#e8423f',{p:[0,5.36,0]});m.add(sph(.09,8,6),'#ffd54a',{p:[0,5.72,0]});m.add(sq(.22,.42,.08,.5,.5,10,8),'#6e4727',{p:[0,.42,.84]});const g=solid(m.geo(),M,.04);g.position.set(-8.0,5.35,-3.2);cl.add(g);}
    /* 나무 다이빙대 */
    {const m=new Mesher(),w=(x,y,z)=>noise3(x*2,y*8,z*9)>.62?'#a8713c':'#cf9552';for(let i=0;i<9;i++)m.add(sq(.21,.07,.78,.4,.4,12,8),w,{p:[-2.35+i*.44,5.72,.0]});for(const z of[-.62,.62])m.add(capsule([-2.6,5.58,z],[1.3,5.58,z],.08,.08,8),'#8a5d36');for(const x of[-2.2,.1])for(const z of[-.62,.62])m.add(capsule([x,4.0,z],[x,6.6,z],.09,.09,8),'#8a5d36');for(const z of[-.62,.62])m.add(tube([[-2.2,6.55,z],[-1.0,6.32,z],[.1,6.55,z]],.045,6,5),'#f3e2b8');
      m.add(sq(.62,.36,.06,.4,.4,14,10),'#fff6df',{p:[-2.2,7.15,.62]});m.add(starGeo(.2,.09,.05),'#ffb01f',{p:[-2.2,7.15,.73]});const g=solid(m.geo(),M,.028);cl.add(g);
      const b=this.board=new T.Group();b.position.set(1.05,5.80,0);cl.add(b);b.add(solid(new Mesher().add(sq(1.15,.055,.46,.35,.35,24,8),(x,y,z)=>x>.85?'#ff5d4a':Math.abs(z)<.05?'#fff':'#36b8f0',{p:[1.0,0,0]}).geo(),toon({spec:.5,caus:0}),.03));}
    /* 돛단배와 먼 섬, 갈매기, 구름 */
    {const b=this.boat=new T.Group();const m=new Mesher();m.add(loft([{p:[-1.3,.35,0],a:.02,b:.02},{p:[-1.0,.1,0],a:.32,b:.42},{p:[0,0,0],a:.42,b:.58},{p:[1.0,.12,0],a:.32,b:.36},{p:[1.5,.42,0],a:.02,b:.02}],14,4),(x,y)=>y>.22?'#fff':'#e8423f');m.add(capsule([0,.3,0],[0,2.9,0],.05,.04,6),'#8a5d36');m.add(grid((u,v)=>[.08+u*1.15*(1-v),.6+v*2.2,.16*S(u*3)*(1-v)],8,8),'#fff6df');m.add(grid((u,v)=>[-.08-u*.8*(1-v),.6+v*1.8,.12*S(u*3)*(1-v)],8,8),'#ffb84a');b.add(new T.Mesh(m.geo(),toon({caus:0,side:T.DoubleSide})));b.position.set(9,.1,-22);b.scale.setScalar(1.5);o.add(b);
      const f=new Mesher();f.add(rockGeo(3,.55),(x,y)=>y>.12?'#7ccf6a':'#c9a77e',{s:[7,5,4],p:[24,-.6,-62]});f.add(rockGeo(5,.6),(x,y)=>y>.15?'#8ad877':'#c9a77e',{s:[5,3.6,3],p:[13,-.6,-70]});o.add(new T.Mesh(f.geo(),toon({caus:0})));
      this.cl=[];const cm=toon({caus:0,rim:.1,emis:'#cfe9ff',ei:.32});for(let i=0;i<7;i++){const r=rng(i+20),q=new Mesher();for(let k=0;k<7;k++)q.add(sph(1,14,10),'#ffffff',{p:[(k-3)*.85,.5*S(k*1.1+i)*r(),(r()-.5)*.8],s:[1+.3*r(),.75+.35*S(k/6*Math.PI),1]});const c=new T.Mesh(q.geo(),cm);c.position.set(-26+i*9.5,15+r()*13,-46-r()*16);c.scale.setScalar(1.1+r()*1.1);o.add(c);this.cl.push(c);}
      this.gull=[];for(let i=0;i<4;i++){const g=new T.Group();const bd=new T.Mesh(gg('gb',()=>new Mesher().add(loft([{p:[-.4,.02,0],a:.02},{p:[0,0,0],a:.10},{p:[.3,.05,0],a:.09},{p:[.45,.03,0],a:.01}],8,3),x=>x>.38?'#ffb01f':'#fff').geo()),toon({caus:0}));g.add(bd);const ws=[];for(const d of[-1,1]){const w2=new T.Mesh(gg('gw',()=>new Mesher().add(loft([{p:[0,0,0],a:.13,b:.02},{p:[0,.12,.45],a:.11,b:.018},{p:[-.12,.02,.95],a:.03,b:.01}],8,3),(x,y,z)=>z>.75?'#4a5568':'#fff').geo()),toon({caus:0}));w2.scale.z=d;g.add(w2);ws.push([w2,d]);}g.userData.w=ws;o.add(g);this.gull.push(g);}}
  }
  up(t,set){this.sky.material.uniforms.set.value=set||0;this.waterM.uniforms.set.value=set||0;this.boat.position.y=.12+.16*S(t*1.1);this.boat.rotation.z=.07*S(t*1.3);this.boat.position.x=9+3*S(t*.05);this.cl.forEach((c,i)=>{c.position.x+=.0022*(1+i%3);if(c.position.x>42)c.position.x=-42;});for(const p of this.pl){p.rotation.z=.03*S(t*1.3);p.rotation.x=.02*S(t*1.7);}
    this.gull.forEach((g,i)=>{const a=t*.25+i*1.6;g.position.set(C(a)*(6+i*2)+1,9.5+i*.9+.4*S(t+i),S(a)*4-9);g.rotation.y=-a-Math.PI/2+Math.PI;g.scale.setScalar(.9);for(const[w,d]of g.userData.w)w.rotation.x=d*-.5*S(t*7+i);});}
}
window.World={Parts,Sea,Isle,BIO};
})();
