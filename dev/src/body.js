/* ================================================================
   body.js : 라빈의 몸과 머리 형태
   몸통+소매, 팔+손, 바지, 다리를 각각 이어진 한 장의 곡면으로 만들고
   뼈대 가중치를 줘서 어깨, 팔꿈치, 무릎이 끊김 없이 휘어지게 함
   ================================================================ */
(function(){
"use strict";
const {T,clamp,lerp,smooth,smin,smax,ell,cone,skin3,noise3}=G3;
const A=1.22,SA=Math.sin(A),CA=Math.cos(A);        /* 만들 때의 팔 각도(중간 자세) */
const SH=[.43,1.06],HP=[.225,.02],UP=.42,FO=.36,TH=.46,SN=.40,SL=.33;/* 짧고 통통한 꼬마 비율. SL 소매 길이 */
/* 월드(정지 자세) → 팔 좌표. 팔 좌표에서는 팔이 -y 로 곧게 뻗음 */
const toArm=(x,y)=>{const a=x-SH[0],b=y-SH[1];return[a*CA+b*SA,-a*SA+b*CA];};
const fromArm=(u,v)=>[SH[0]+u*CA-v*SA,SH[1]+u*SA+v*CA];

/* ---------- 형태 ---------- */
function jersey(x,y,z){const X=Math.abs(x);
  let d=ell(x,y,z,[0,.98,0],[.44,.46,.345]);d=smin(d,ell(x,y,z,[0,.40,.050],[.525,.60,.45]),.38);/* 볼록한 배 */
  d=smin(d,cone(X,y,z,[.10,1.19,-.01],[SH[0]-.04,1.07,0],.17,.175),.24);
  const[u,v]=toArm(X,y);let s=cone(u,v,z,[0,.05,0],[.008,-SL-.12,0],.176,.238);s=smax(s,-v-SL,.05);
  d=smin(d,s,.16);d=smin(d,cone(x,y,z,[0,1.22,0],[0,1.42,.01],.31,.30),.14);
  d=smax(d,-(y+.05),.07);return smax(d,y-1.415,.03);}
function shorts(x,y,z){const X=Math.abs(x);let d=ell(x,y,z,[0,.06,.022],[.535,.34,.450]);
  const l=cone(X,y,z,[HP[0]-.005,-.02,0],[HP[0]+.035,-.50,0],.248,.285);d=smin(d,l,.13);
  d=smax(d,-(y+.385),.05);return smax(d,y-.17,.05);}
/* 팔 좌표에서 정의한 팔 + 손: 마디 없이 말랑하게, 손가락은 짧고 동글동글 */
function arm(u,v,z){const Y=-UP-FO;
  let d=cone(u,v,z,[0,-.14,0],[0,-UP,0],.136,.122);d=smin(d,cone(u,v,z,[0,-UP,0],[0,Y,.005],.122,.096),.08);
  let h=ell(u,v,z,[0,Y-.115,.010],[.142,.150,.104]);
  for(let i=0;i<4;i++){const a=-.084+i*.056,L=[.052,.076,.072,.048][i];h=smin(h,cone(u,v,z,[a,Y-.19,.015],[a*1.12,Y-.20-L,.030],.046,.041),.026);}
  h=smin(h,cone(u,v,z,[-.085,Y-.06,.035],[-.182,Y-.135,.078],.050,.045),.05);return smin(d,h,.10);}
/* 골반 좌표(고관절 원점)에서 정의한 다리 */
function leg(u,v,z){let d=cone(u,v,z,[0,-.16,0],[0,-TH,.006],.186,.152);return smin(d,cone(u,v,z,[0,-TH,.006],[0,-TH-SN-.06,-.004],.152,.124),.09);}
/* ---------- 머리 ----------
   만화 꼬마 비율의 둥근 찹쌀떡 모양. 볼이 아래쪽에서 통통하게 부풀고 턱은 짧고 둥긂.
   core 는 귀와 코를 뺀 기본 형태로 머리카락과 두건이 따라가는 기준면 */
function core(x,y,z){const X=Math.abs(x);
  let d=ell(x,y,z,[0,.13,-.05],[1.00,.92,.94]);d=smin(d,ell(X,y,z,[.340,-.36,.17],[.60,.50,.61]),.34);
  return smin(d,ell(x,y,z,[0,-.54,.20],[.54,.44,.55]),.26);}
const EAR=[.985,-.17,-.04];
function head(x,y,z){const X=Math.abs(x);let d=core(x,y,z);
  /* 콩알 같은 코 */d=smin(d,ell(x,y,z,[0,-.315,.800],[.092,.076,.100]),.11);
  /* 도톰한 반달 귀 */const c=Math.cos(.42),s=Math.sin(.42),ex=(X-EAR[0])*c-(z-EAR[2])*s,ez=(X-EAR[0])*s+(z-EAR[2])*c,yy=y-EAR[1];let e=ell(ex,yy,ez,[0,0,0],[.110,.205,.165]);e=smax(e,-ell(ex,yy,ez,[.110,.012,.015],[.070,.125,.095]),.05);
  return smin(d,e,.06);}
const grad3=(f,x,y,z)=>{const e=.004,a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l];};
/* 방위각 a, 높이각 th 로 머리 표면의 점과 법선. th 가 90도를 넘으면 옆면을 따라 똑바로 내려감 */
function guide(a,th,f){f=f||core;let o,d;if(th<=Math.PI/2){o=[0,.13,-.05];d=[Math.sin(a)*Math.sin(th),Math.cos(th),Math.cos(a)*Math.sin(th)];}else{o=[0,.13-(th-Math.PI/2),-.05];d=[Math.sin(a),0,Math.cos(a)];}
  let t=1.9;for(let i=0;i<48;i++){const q=f(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(q<.0012)break;t-=q*.86;if(t<.05)break;}const p=[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t];return{p,n:grad3(f,...p)};}
/* 머리 가운데에서 d 방향으로 쏜 점 (두건용) */
function radial(d,f){f=f||core;const o=[0,.02,-.05];let t=2.1;for(let i=0;i<48;i++){const q=f(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(q<.0012)break;t-=q*.86;if(t<.05)break;}const p=[o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t];return{p,n:grad3(f,...p)};}
/* 움푹한 곳이 어두워지는 정도를 거리함수에서 직접 계산 */
function occl(f,p,n){let o=0;for(const[h,w]of[[.045,.9],[.10,.75],[.20,.55],[.34,.35]]){const d=f(p[0]+n[0]*h,p[1]+n[1]*h,p[2]+n[2]*h);o+=clamp((h-d)/h,0,1)*w;}return 1-clamp(o*.34,0,.46);}

/* ---------- 메시 만들기 ---------- */
function attr(g,color,weight,ao){const P=g.attributes.position,Nn=g.attributes.normal,n=P.count,c=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),q=new T.Color();
  for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);q.set(color(x,y,z));if(ao)q.multiplyScalar(ao(x,y,z,[Nn.getX(i),Nn.getY(i),Nn.getZ(i)]));c[i*3]=q.r;c[i*3+1]=q.g;c[i*3+2]=q.b;
    if(weight){const w=weight(x,y,z).filter(a=>a[1]>1e-4).sort((a,b)=>b[1]-a[1]).slice(0,4);const s=w.reduce((a,b)=>a+b[1],0)||1;w.forEach((a,k)=>{si[i*4+k]=a[0];sw[i*4+k]=a[1]/s;});}}
  g.setAttribute('color',new T.BufferAttribute(c,3));if(weight){g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));}return g;}
/* 왼쪽 것을 옮기고 거울처럼 복사해 좌우 한 장으로 */
function both(g,map,nmap){const P=g.attributes.position,N=g.attributes.normal,n=P.count,p=new Float32Array(n*6),m=new Float32Array(n*6),I=g.index.array,ix=[];
  for(let i=0;i<n;i++){const a=map(P.getX(i),P.getY(i)),b=nmap(N.getX(i),N.getY(i)),z=P.getZ(i),w=N.getZ(i);p.set([a[0],a[1],z],i*3);m.set([b[0],b[1],w],i*3);p.set([-a[0],a[1],z],(n+i)*3);m.set([-b[0],b[1],w],(n+i)*3);}
  for(let i=0;i<I.length;i+=3)ix.push(I[i],I[i+1],I[i+2]);for(let i=0;i<I.length;i+=3)ix.push(I[i]+n,I[i+2]+n,I[i+1]+n);
  const r=new T.BufferGeometry();r.setAttribute('position',new T.BufferAttribute(p,3));r.setAttribute('normal',new T.BufferAttribute(m,3));r.setIndex(ix);return r;}
/* 뼈 번호: 0 가슴 1 골반 2~4 왼팔(어깨,팔꿈치,손목) 5~7 오른팔 8~10 왼다리 11~13 오른다리 */
const C={},once=(k,f)=>C[k]||(C[k]=f());
const jerseyGeo=()=>once('j',()=>attr(skin3(jersey,[-1.05,-.14,-.52],[1.05,1.52,.58],.044),()=>'#ffffff',(x,y)=>{const[u,v]=toArm(Math.abs(x),y);
  const a=smooth(-.20,.20,-v)*smooth(-.40,-.14,u),p=smooth(.66,.10,y)*(1-a);return[[x>0?2:5,a],[1,p],[0,Math.max(0,1-a-p)]];},(x,y,z,m)=>occl(jersey,[x,y,z],m)));
const shortsGeo=c=>once('s'+c,()=>attr(skin3(shorts,[-.70,-.48,-.54],[.70,.26,.58],.042),()=>c,(x,y)=>{const k=smooth(.10,-.24,y),l=smooth(-.09,.09,x);return[[1,1-k],[8,k*l],[11,k*(1-l)]];},(x,y,z,m)=>occl(shorts,[x,y,z],m)));
const armGeo=(c,h)=>once('a'+c+h,()=>{const g=both(skin3(arm,[-.32,-UP-FO-.40,-.22],[.24,.0,.22],.0250),fromArm,(a,b)=>[a*CA-b*SA,a*SA+b*CA]);
  return attr(g,(x,y)=>toArm(Math.abs(x),y)[1]<-UP-FO+.03?h:c,(x,y)=>{const v=-toArm(Math.abs(x),y)[1],e=smooth(UP-.14,UP+.14,v),w=smooth(UP+FO-.08,UP+FO+.07,v),b=x>0?2:5;return[[b,1-e],[b+1,e*(1-w)],[b+2,e*w]];},(x,y,z,m)=>{const q=toArm(Math.abs(x),y),X=x<0?-m[0]:m[0];return occl(arm,[q[0],q[1],z],[X*CA+m[1]*SA,-X*SA+m[1]*CA,m[2]]);});});
const legGeo=c=>once('l'+c,()=>{const g=both(skin3(leg,[-.28,-TH-SN-.24,-.26],[.28,.04,.26],.036),(a,b)=>[a+HP[0],b+HP[1]],(a,b)=>[a,b]);
  return attr(g,()=>c,(x,y)=>{const v=-(y-HP[1]),k=smooth(TH-.16,TH+.16,v),n=smooth(TH+SN-.10,TH+SN+.06,v),b=x>0?8:11;return[[b,1-k],[b+1,k*(1-n)],[b+2,k*n]];});});
const headGeo=(c,d)=>once('h'+c,()=>attr(skin3(head,[-1.26,-1.12,-1.14],[1.26,1.20,1.04],.047),(x,y,z)=>{const X=Math.abs(x),q=Math.hypot((y-EAR[1]-.012)/.14,(z-EAR[2]-.05)/.12);return X>1.0?G3.mixHex(c,d,smooth(1.2,.5,q)*smooth(1.0,1.04,X)*.85):c;},null,(x,y,z,m)=>occl(head,[x,y,z],m)));
/* 가방끈처럼 저지 표면에 딱 붙는 점 */
function onJersey(x,y,dir,off){let z=dir>0?.8:-.8;for(let i=0;i<60;i++){const d=jersey(x,y,z);if(d<.002)break;z-=dir*Math.max(.004,d*.8);}return[x,y,z+dir*(off||0)];}
window.Body={jersey,A,SH,HP,UP,FO,TH,SN,SL,jerseyGeo,shortsGeo,armGeo,legGeo,headGeo,onJersey,head,core,guide,radial,toArm};
})();
