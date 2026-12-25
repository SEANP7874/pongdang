/* ================================================================
   geo.js : 모델링 도구 (전부 코드로 만드는 3D)
   Mesher   여러 도형을 정점 색과 함께 하나의 메시로 합침
   loft     단면을 이어 붙여 몸통, 팔다리, 상어 몸 등을 만듦
   toon     셀 셰이딩 + 림라이트 + 코스틱(물결 빛) 재질
   ================================================================ */
(function(){
"use strict";
const T=THREE, TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const _c=new T.Color(), _c2=new T.Color(), _v=new T.Vector3(), _n=new T.Vector3();

/* 결정적 난수와 노이즈 */
function rng(s){let a=(s*2654435761)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function h3(x,y,z){const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);}
function noise3(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z);
  const l=lerp,g=(i,j,k)=>h3(X+i,Y+j,Z+k);
  return l(l(l(g(0,0,0),g(1,0,0),u),l(g(0,1,0),g(1,1,0),u),v),l(l(g(0,0,1),g(1,0,1),u),l(g(0,1,1),g(1,1,1),u),v),w);}
function fbm(x,y,z){return noise3(x,y,z)*.55+noise3(x*2.1,y*2.1,z*2.1)*.28+noise3(x*4.3,y*4.3,z*4.3)*.17;}

class Mesher{
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[];}
  /* geo: BufferGeometry, col: hex 또는 (x,y,z,nx,ny,nz)=>hex, o:{p,r,s,m} */
  add(geo,col,o){
    o=o||{};const base=this.p.length/3;
    const m=o.m?o.m.clone():new T.Matrix4().compose(
      new T.Vector3(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),
      Array.isArray(o.s)?new T.Vector3(...o.s):new T.Vector3(1,1,1).multiplyScalar(o.s==null?1:o.s));
    const nm=new T.Matrix3().getNormalMatrix(m), P=geo.attributes.position,N=geo.attributes.normal,UV=geo.attributes.uv,flip=m.determinant()<0;
    const isF=typeof col==='function';if(!isF)_c.set(col);
    for(let k=0;k<P.count;k++){
      _v.fromBufferAttribute(P,k);_n.fromBufferAttribute(N,k);
      if(isF)_c.set(col(_v.x,_v.y,_v.z,_n.x,_n.y,_n.z));
      _v.applyMatrix4(m);_n.applyMatrix3(nm).normalize();
      this.p.push(_v.x,_v.y,_v.z);this.n.push(_n.x,_n.y,_n.z);this.c.push(_c.r,_c.g,_c.b);
      this.u.push(UV?UV.getX(k):0,UV?UV.getY(k):0);
    }
    const I=geo.index;
    if(I)for(let k=0;k<I.count;k+=3){const a=I.getX(k)+base,b=I.getX(k+1)+base,c=I.getX(k+2)+base;flip?this.i.push(a,c,b):this.i.push(a,b,c);}
    else for(let k=0;k<P.count;k+=3)flip?this.i.push(base+k,base+k+2,base+k+1):this.i.push(base+k,base+k+1,base+k+2);
    return this;
  }
  geo(){const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));
    g.setIndex(this.i);return g;}
}

/* 격자에서 메시 생성: f(u,v)=>[x,y,z], u 방향은 닫힘 */
function grid(f,nu,nv,closed){
  const p=[],uv=[],ix=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);uv.push(i/nu,j/nv);}
  const w=nu+1;
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;ix.push(a,b,c,b,d,c);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ix);g.computeVertexNormals();
  if(closed){const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*w,b=a+nu;
    _n.set(N.getX(a)+N.getX(b),N.getY(a)+N.getY(b),N.getZ(a)+N.getZ(b)).normalize();N.setXYZ(a,_n.x,_n.y,_n.z);N.setXYZ(b,_n.x,_n.y,_n.z);}}
  return g;
}
/* 외부를 향하도록 보정 */
function fixOut(g,cx,cy,cz){const P=g.attributes.position,N=g.attributes.normal;let s=0;
  for(let k=0;k<P.count;k++)s+=(P.getX(k)-(cx||0))*N.getX(k)+(P.getY(k)-(cy||0))*N.getY(k)+(P.getZ(k)-(cz||0))*N.getZ(k);
  if(s<0){const I=g.index.array;for(let k=0;k<I.length;k+=3){const t=I[k];I[k]=I[k+1];I[k+1]=t;}for(let k=0;k<N.array.length;k++)N.array[k]*=-1;}return g;}

const sph=(r,w,h)=>new T.SphereGeometry(r==null?1:r,w||20,h||14);
/* 둥근 상자류: e1,e2가 작을수록 각짐 */
function sq(rx,ry,rz,e1,e2,w,h){
  const sp=(a,e)=>Math.sign(a)*Math.pow(Math.abs(a),e);
  const g=grid((u,v)=>{const th=u*TAU,ph=(v-.5)*Math.PI,c=Math.cos(ph),s=Math.sin(ph);
    return[rx*sp(c,e1)*sp(Math.sin(th),e2),ry*sp(s,e1),rz*sp(c,e1)*sp(Math.cos(th),e2)];},w||24,h||16,true);
  /* 극점 법선 보정 */
  const N=g.attributes.normal,W=(w||24)+1,HH=(h||16);for(let i=0;i<W;i++){N.setXYZ(i,0,-1,0);N.setXYZ(HH*W+i,0,1,0);}
  return g;}
/* 단면 연결: secs=[{p:[x,y,z],a:반폭x,b:반폭z,e:각짐,tw}], y축 방향 기준 단면은 진행방향에 수직 */
function loft(secs,seg,sub){
  seg=seg||18;sub=sub||4;
  const cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
  const S=[];const n=secs.length;
  for(let i=0;i<n-1;i++){const A=secs[Math.max(0,i-1)],B=secs[i],C=secs[i+1],D=secs[Math.min(n-1,i+2)];
    for(let k=0;k<sub;k++){const t=k/sub,g=(f)=>cr(f(A),f(B),f(C),f(D),t);
      S.push({p:[g(q=>q.p[0]),g(q=>q.p[1]),g(q=>q.p[2])],a:Math.max(.0005,g(q=>q.a)),b:Math.max(.0005,g(q=>q.b==null?q.a:q.b)),e:lerp(B.e||1,C.e||1,t)});}}
  const L=secs[n-1];S.push({p:L.p,a:L.a,b:L.b==null?L.a:L.b,e:L.e||1});
  const m=S.length,fr=[];let N=null;const Tn=new T.Vector3();
  for(let i=0;i<m;i++){const a=S[Math.max(0,i-1)].p,b=S[Math.min(m-1,i+1)].p;Tn.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    if(!N){N=Math.abs(Tn.x)<.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1);}
    N=N.clone().addScaledVector(Tn,-N.dot(Tn)).normalize();fr.push([N,new T.Vector3().crossVectors(Tn,N)]);}
  const sp=(a,e)=>Math.sign(a)*Math.pow(Math.abs(a),e);
  const g=grid((u,v)=>{const i=Math.min(m-1,Math.round(v*(m-1))),q=S[i],f=fr[i],th=u*TAU,c=sp(Math.cos(th),q.e)*q.a,s=sp(Math.sin(th),q.e)*q.b;
    return[q.p[0]+f[0].x*c+f[1].x*s,q.p[1]+f[0].y*c+f[1].y*s,q.p[2]+f[0].z*c+f[1].z*s];},seg,m-1,true);
  const L2=[0];for(let i=1;i<m;i++)L2.push(L2[i-1]+Math.hypot(S[i].p[0]-S[i-1].p[0],S[i].p[1]-S[i-1].p[1],S[i].p[2]-S[i-1].p[2]));
  const UV=g.attributes.uv;for(let j=0;j<m;j++)for(let i=0;i<=seg;i++)UV.setY(j*(seg+1)+i,L2[j]/L2[m-1]);return g;
}
/* 점 목록을 따라가는 관 */
function tube(pts,rad,seg,sub){const f=typeof rad==='function'?rad:()=>rad;
  return loft(pts.map((p,i)=>({p,a:f(i/(pts.length-1))})),seg||8,sub||4);}
function capsule(a,b,r0,r1,seg){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d)||1,u=d.map(x=>x/L);
  const at=(t,r)=>({p:[a[0]+u[0]*t,a[1]+u[1]*t,a[2]+u[2]*t],a:r});
  return loft([at(-r0*.98,r0*.06),at(-r0*.7,r0*.7),at(0,r0),at(L,r1),at(L+r1*.7,r1*.7),at(L+r1*.98,r1*.06)],seg||12,3);}
/* 도톰한 별 */
function starGeo(R,r,h,n){n=n||5;const seg=n*2*6;
  const rad=a=>{const k=((a/TAU*n)%1+1)%1,t=Math.abs(k-.5)*2;return lerp(r,R,Math.pow(t,1.25));};
  const mk=s=>grid((u,v)=>{const a=u*TAU+Math.PI/2,q=rad(a)*v,z=h*Math.sqrt(Math.max(0,1-Math.pow(v,2.6)));return[Math.cos(a)*q,Math.sin(a)*q,s*z];},seg,8,true);
  const m=new Mesher();m.add(fixOut(mk(1),0,0,-9),'#fff');m.add(fixOut(mk(-1),0,0,9),'#fff');return m.geo();}

/* 공용 유니폼 */
const U={uT:{value:0},uCaus:{value:.5},uRim:{value:1},uRimCol:{value:new T.Color('#9fe6ff')},uGlow:{value:0}};

let gradTex=null;
function grad(){if(gradTex)return gradTex;
  const n=64,d=new Uint8Array(n*4);
  for(let i=0;i<n;i++){const x=i/(n-1);let v=.50+.24*smooth(.40,.50,x)+.26*smooth(.66,.80,x);v=Math.round(clamp(v,0,1)*255);d.set([v,v,v,255],i*4);}
  gradTex=new T.DataTexture(d,n,1);gradTex.minFilter=gradTex.magFilter=T.LinearFilter;gradTex.needsUpdate=true;return gradTex;}

/* 부드러운 명암 (라빈 전용): 계단 없이 이어지는 그림자 */
let gradST=null;function gradS(){if(gradST)return gradST;const n=128,d=new Uint8Array(n*4);for(let i=0;i<n;i++){const x=i/(n-1),v=Math.round((.46+.54*smooth(.22,.86,x))*255);d.set([v,v,v,255],i*4);}gradST=new T.DataTexture(d,n,1);gradST.minFilter=gradST.magFilter=T.LinearFilter;gradST.needsUpdate=true;return gradST;}
/* 셀 재질. opt: spec, rim, caus, sway{amp,freq}, swim{amp,k}, emis, opacity, map, side */
const cache={};
const NOISE='float vh3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float vn3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(vh3(i),vh3(i+vec3(1,0,0)),f.x),mix(vh3(i+vec3(0,1,0)),vh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(vh3(i+vec3(0,0,1)),vh3(i+vec3(1,0,1)),f.x),mix(vh3(i+vec3(0,1,1)),vh3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
function toon(opt){
  opt=opt||{};const fx=opt.fx||{},key=JSON.stringify(opt,(k,v)=>k==='uni'?undefined:v&&v.isTexture?v.uuid:v);if(!fx.uniq&&cache[key])return cache[key];
  const m=new T.MeshToonMaterial({color:opt.color||'#ffffff',vertexColors:opt.vc!==false,gradientMap:opt.soft?gradS():grad()});
  if(opt.map)m.map=opt.map;if(opt.emis){m.emissive=new T.Color(opt.emis);m.emissiveIntensity=opt.ei==null?1:opt.ei;}
  if(opt.opacity!=null){m.transparent=true;m.opacity=opt.opacity;if(opt.dw===false)m.depthWrite=false;}
  if(opt.side)m.side=opt.side;if(opt.flat)m.flatShading=true;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U,fx.uni||{});
    s.vertexShader='uniform float uT;varying vec3 vWP,vOP,vON;varying vec2 vU0;\n'+(fx.vpars?fx.vpars+'\n':'')+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vOP=position;vON=normal;vU0=uv;float sd=0.;${fx.vert||''}
      #ifdef USE_INSTANCING
        sd=instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3;
      #endif
      ${opt.sway?`{float h=max(0.,position.y*${opt.sway.dir||1}.);float w=pow(h,1.3)*${(+opt.sway.amp).toFixed(4)};
        transformed.x+=sin(uT*${(opt.sway.freq||1.5).toFixed(3)}+h*${(opt.sway.k||1).toFixed(3)}+sd)*w;transformed.z+=cos(uT*${((opt.sway.freq||1.5)*.8).toFixed(3)}+h*${(opt.sway.k||1).toFixed(3)}+sd)*w*.6;}`:''}
      ${opt.swim?`{float q=smoothstep(${(opt.swim.a||.8).toFixed(2)},${(opt.swim.b||-1.8).toFixed(2)},position.x);transformed.z+=sin(uT*${(opt.swim.f||8).toFixed(2)}+position.x*${(opt.swim.k||1.6).toFixed(2)})*${(+opt.swim.amp).toFixed(3)}*q;}`:''}
      `).replace('#include <project_vertex>',`#include <project_vertex>
      vec4 wpp=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wpp=instanceMatrix*wpp;
      #endif
      vWP=(modelMatrix*wpp).xyz;`);
    s.fragmentShader='uniform float uT,uCaus,uRim;uniform vec3 uRimCol;varying vec3 vWP,vOP,vON;varying vec2 vU0;\n'+(opt.grain||opt.fx?NOISE:'')+(fx.pars?fx.pars+'\n':'')+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      ${opt.grain?`{float g1=vn3(vOP*4.2),g2=vn3(vOP*11.),g3=vn3(vOP*27.);float ck=smoothstep(.0,.07,abs(vn3(vOP*vec3(3.1,5.2,3.1)+7.)-.5));diffuseColor.rgb*=(.74+.30*g1+.20*g2+.16*g3)*mix(.80,1.,ck);}`:''}${fx.color||''}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      ${opt.grain?'normal=normalize(normal+.62*(vec3(vn3(vOP*5.),vn3(vOP*5.+11.),vn3(vOP*5.+23.))-.5)+.30*(vec3(vn3(vOP*13.),vn3(vOP*13.+7.),0.5)-.5));':''}${fx.norm||''}`).replace('#include <opaque_fragment>',`
      ${opt.soft?'{/* 가까운 조명에 하얗게 날아가지 않게 */vec3 rt=outgoingLight/max(diffuseColor.rgb,vec3(.02));float mx=max(rt.r,max(rt.g,rt.b));if(mx>1.)outgoingLight*=(1.+(mx-1.)*.16)/mx;}':''}
      vec3 vd=normalize(vViewPosition);
      float rimv=pow(1.-clamp(dot(vd,normal),0.,1.),2.6);
      outgoingLight+=uRimCol*${opt.rimc?`vec3(${opt.rimc.map(v=>(+v).toFixed(2)).join(',')})`:'1.'}*rimv*uRim*${(opt.rim==null?.42:opt.rim).toFixed(3)}*(.35+.65*clamp(normal.y*.6+.5,0.,1.));
      ${opt.spec?`{vec3 hv=normalize(vec3(-.35,.8,.7));float sp=pow(clamp(dot(normal,normalize(hv+vd*.6)),0.,1.),${(opt.shin||46).toFixed(1)});outgoingLight+=vec3(1.)*smoothstep(.25,.6,sp)*${(+opt.spec).toFixed(3)};}`:''}
      ${opt.caus===0?'':`{vec2 q=vWP.xz*.55+vWP.y*vec2(.31,.23);float a=sin(q.x*2.1+uT*1.1+sin(q.y*1.7+uT*.7)*1.6);float b=sin(q.y*2.4-uT*.9+sin(q.x*1.9-uT*.6)*1.5);
        float c=pow(1.-abs(a*b),7.);vec3 wn=inverseTransformDirection(normal,viewMatrix);outgoingLight+=diffuseColor.rgb*c*uCaus*${(opt.caus==null?.5:opt.caus).toFixed(3)}*clamp(wn.y*.7+.45,0.,1.);}`}
      ${fx.post||''}
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>key;
  if(!fx.uniq)cache[key]=m;return m;
}
/* 외곽선: 뒤집힌 껍질 */
function outline(w,opt){
  opt=opt||{};const key='o'+w+JSON.stringify(opt);if(cache[key])return cache[key];
  const m=new T.MeshBasicMaterial({color:opt.color||'#17121f',side:T.BackSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=vec3(position)+normalize(normal)*${w.toFixed(4)};float sd=0.;
      ${opt.swim?`{float q=smoothstep(${(opt.swim.a||.8).toFixed(2)},${(opt.swim.b||-1.8).toFixed(2)},position.x);transformed.z+=sin(uT*${(opt.swim.f||8).toFixed(2)}+position.x*${(opt.swim.k||1.6).toFixed(2)})*${(+opt.swim.amp).toFixed(3)}*q;}`:''}`);};
  m.customProgramCacheKey=()=>key;cache[key]=m;return m;
}
/* 메시 + 외곽선 묶음 */
function solid(g,mat,ow,oo){const o=new T.Group();const a=new T.Mesh(g,mat);o.add(a);o.main=a;
  if(ow){const b=new T.Mesh(g,outline(ow,oo));o.add(b);o.line=b;}return o;}

/* 발광 스프라이트 */
let glowTex=null;
function glow(col,size,op){
  if(!glowTex){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(.6,'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);glowTex=new T.CanvasTexture(c);}
  const s=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op==null?1:op,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
  s.scale.set(size,size,1);return s;}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
function mixHex(a,b,t){return '#'+_c.set(a).lerp(_c2.set(b),clamp(t,0,1)).getHexString();}

/* ---------- 연속 곡면: 거리함수(SDF)로 정의한 형태에서 매끄러운 표면을 뽑아냄 ---------- */
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=Math.sqrt(a*a+b*b+d*d),e=a/r[0],f=b/r[1],g=d/r[2],k1=Math.sqrt(e*e+f*f+g*g);return k1<1e-6?-Math.min(...r):k0*(k0-1)/k1;};
/* 양 끝 반지름이 다른 캡슐 */
const cone=(x,y,z,a,b,r0,r1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz),0,1);return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-(r0+(r1-r0)*t);};
/* f(x,y,z)<0 이 안쪽. 표면 격자(surface nets) 후 실제 곡면으로 끌어붙이고 법선은 기울기에서 계산 */
function skin3(f,lo,hi,h){
  const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+1),[nx,ny,nz]=n,V=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
  /* 표면에서 먼 덩어리는 한 번만 계산해 건너뜀 */const B=5,R=h*(B-1)*.8661*1.5+h*2;
  for(let k0=0;k0<nz;k0+=B)for(let j0=0;j0<ny;j0+=B)for(let i0=0;i0<nx;i0+=B){const c=(B-1)/2,d=f(lo[0]+(i0+c)*h,lo[1]+(j0+c)*h,lo[2]+(k0+c)*h),far=Math.abs(d)>R;
    for(let k=k0;k<Math.min(nz,k0+B);k++)for(let j=j0;j<Math.min(ny,j0+B);j++)for(let i=i0;i<Math.min(nx,i0+B);i++)V[id(i,j,k)]=far?d:f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);}
  const cell=new Int32Array(nx*ny*nz).fill(-1),P=[];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,x=0,y=0,z=0;const v=[];for(let q=0;q<8;q++)v.push(V[id(i+(q&1),j+(q>>1&1),k+(q>>2))]);
    for(let q=0;q<8;q++)for(const b of[1,2,4]){if(q&b)continue;const a=v[q],d=v[q|b];if((a<0)===(d<0))continue;const t=a/(a-d);c++;x+=(q&1)+(b===1?t:0);y+=(q>>1&1)+(b===2?t:0);z+=(q>>2)+(b===4?t:0);}
    if(c){cell[id(i,j,k)]=P.length/3;P.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h);}}
  const G=(x,y,z)=>{const e=.004;return[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)].map(q=>q/(2*e));};
  const N=new Float32Array(P.length);for(let q=0;q<P.length;q+=3){for(let it=0;it<2;it++){const d=f(P[q],P[q+1],P[q+2]),g=G(P[q],P[q+1],P[q+2]),m=g[0]*g[0]+g[1]*g[1]+g[2]*g[2]+.02,s=clamp(d/m,-h*.5,h*.5)*.9;P[q]-=g[0]*s;P[q+1]-=g[1]*s;P[q+2]-=g[2]*s;}
    const g=G(P[q],P[q+1],P[q+2]),l=Math.hypot(...g)||1;N[q]=g[0]/l;N[q+1]=g[1]/l;N[q+2]=g[2]/l;}
  const I=[];const quad=(a,b,c,d)=>{if(a<0||b<0||c<0||d<0)return;const ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vy=P[c*3+1]-P[a*3+1],vz=P[c*3+2]-P[a*3+2];
    const s=(uy*vz-uz*vy)*(N[a*3]+N[c*3])+(uz*vx-ux*vz)*(N[a*3+1]+N[c*3+1])+(ux*vy-uy*vx)*(N[a*3+2]+N[c*3+2]);if(s>=0)I.push(a,b,c,a,c,d);else I.push(a,c,b,a,d,c);};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=V[id(i,j,k)]<0;
    if(a!==(V[id(i+1,j,k)]<0))quad(cell[id(i,j-1,k-1)],cell[id(i,j,k-1)],cell[id(i,j,k)],cell[id(i,j-1,k)]);
    if(a!==(V[id(i,j+1,k)]<0))quad(cell[id(i-1,j,k-1)],cell[id(i,j,k-1)],cell[id(i,j,k)],cell[id(i-1,j,k)]);
    if(a!==(V[id(i,j,k+1)]<0))quad(cell[id(i-1,j-1,k)],cell[id(i,j-1,k)],cell[id(i,j,k)],cell[id(i-1,j,k)]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setIndex(I);return g;}
window.G3={T,TAU,clamp,lerp,smooth,rng,noise3,fbm,Mesher,grid,fixOut,sph,sq,loft,tube,capsule,starGeo,U,toon,outline,solid,glow,canvasTex,mixHex,smin,smax,ell,cone,skin3};
})();
