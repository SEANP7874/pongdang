/* ================================================================
   rabin.js : 주인공 라빈 (귀여운 만화 꼬마)
   머리는 크고 동글동글, 몸은 작고 통통. 콩알 눈과 발그레한 볼, 도톰한 앞머리.
   몸은 body.js 의 이어진 곡면 + 뼈대
   ================================================================ */
(function(){
"use strict";
const {T,TAU,clamp,lerp,smooth,Mesher,grid,fixOut,sph,sq,loft,tube,capsule,starGeo,toon,outline,solid,glow,canvasTex,mixHex,noise3}=G3;
const SKIN='#ffdabd',SKIN_D='#ff9f8c',HAIR='#35231d',HAIR_L='#6d4a39',INK='#33201c';
const FY=.35;/* 얼굴 그림의 세로 중심 */

/* ---------- 표정: 단순하고 또렷한 만화 얼굴을 머리 재질에 직접 그림 ---------- */
const FACES={};
function face(name){
  if(FACES[name])return FACES[name];
  const S=1024,t=canvasTex(S,S,c=>{
    c.fillStyle=SKIN;c.fillRect(0,0,S,S);/* 바탕을 피부색으로 채워 경계 없이 이어짐 */
    c.setTransform(S/2,0,0,-S/2,S/2,S/2-FY*S/2);c.lineCap='round';c.lineJoin='round';
    const E=.400,EY=-.135,MY=-.500;
    const soft=(x,y,a,b,col,al)=>{c.save();c.translate(x,y);c.scale(a,b);const g=c.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=8;i++){const q=i/8;g.addColorStop(q,`rgba(${col},${(al*Math.pow(1-q*q,2)).toFixed(4)})`);}c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();};
    const line=(w,p,col)=>{c.strokeStyle=col||INK;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);c.stroke();};
    /* 볼 홍조, 콩알 코, 앞머리 그늘 */
    const base=b=>{for(const d of[-1,1]){soft(d*.620,-.385,.300,.215,'255,112,108',b*.80);soft(d*.590,-.325,.080,.045,'255,255,255',.34);}
      soft(0,-.355,.120,.055,'238,120,92',.36);soft(-.012,-.290,.050,.038,'255,255,255',.55);
      const g=c.createLinearGradient(0,.42,0,.12);g.addColorStop(0,'rgba(196,104,84,.46)');g.addColorStop(1,'rgba(224,134,104,0)');c.fillStyle=g;c.fillRect(-1,.12,2,.60);};
    /* 눈썹: 짧고 부드러운 한 획. in 안쪽 높이, out 바깥쪽 높이 */
    const brow=(i,o,arch,w)=>{for(const d of[-1,1])line(w||.027,[d*.315,EY+i,d*.405,EY+(i+o)/2+arch*2,d*.500,EY+o],'#5a3d33');};
    /* 눈: 까만 콩 같은 눈동자에 반짝임 하나 */
    const eye=(op,lx,ly)=>{for(const d of[-1,1]){const x=d*E+(lx||0),y=EY+(ly||0),a=.0800,b=.1080*op;
        const P=k=>{c.beginPath();c.ellipse(x,y,a*k,b*k,0,0,TAU);};
        P(1);c.fillStyle='#2b1814';c.fill();c.save();P(.97);c.clip();soft(x,y-b*.80,a*1.15,b*.95,'166,98,64',.80);c.restore();
        c.fillStyle='#fff';c.beginPath();c.ellipse(x+.024,y+b*.40,.0300,.0335,0,0,TAU);c.fill();c.globalAlpha=.80;c.beginPath();c.arc(x-.030,y-b*.44,.0130,0,TAU);c.fill();c.globalAlpha=1;}};
    const arc=(w,h,y,up)=>{for(const d of[-1,1])line(.030,[d*E-w,EY+y,d*E,EY+y+(up?h:-h),d*E+w,EY+y]);};
    /* 입 */
    const LIP='#8c3a34';
    const smile=(w,cv,y)=>{y=y||MY;line(.0235,[-w,y+cv,0,y-cv*1.7,w,y+cv],LIP);for(const d of[-1,1])line(.0170,[d*(w+.020),y+cv+.024,d*(w+.010),y+cv-.004,d*(w-.020),y+cv-.012],LIP);};
    const open=(w,h,y,teeth)=>{const P=()=>{c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(0,y-.045,w,y);c.bezierCurveTo(w*1.02,y-h*.80,w*.56,y-h,0,y-h);c.bezierCurveTo(-w*.56,y-h,-w*1.02,y-h*.80,-w,y);c.closePath();};
      P();c.fillStyle='#8e2832';c.fill();c.save();P();c.clip();c.fillStyle='#ff8d8f';c.beginPath();c.ellipse(0,y-h*1.02,w*.72,h*.50,0,0,TAU);c.fill();if(teeth){c.fillStyle='#fff';c.beginPath();c.moveTo(-w,y+.05);c.lineTo(w,y+.05);c.lineTo(w*.92,y-teeth*.55);c.quadraticCurveTo(0,y-teeth-.050,-w*.92,y-teeth*.55);c.closePath();c.fill();}c.restore();P();c.strokeStyle=LIP;c.lineWidth=.0235;c.stroke();};
    const grin=w=>{const y=MY+.040,P=()=>{c.beginPath();c.moveTo(-w,y+.030);c.quadraticCurveTo(0,y-.060,w,y+.030);c.quadraticCurveTo(w*.70,y-.130,0,y-.132);c.quadraticCurveTo(-w*.70,y-.130,-w,y+.030);c.closePath();};P();c.fillStyle='#fff';c.fill();c.strokeStyle=LIP;c.lineWidth=.0235;c.stroke();line(.010,[-w*.74,y-.052,0,y-.105,w*.74,y-.052],'rgba(140,58,52,.45)');};
    const sweat=(x,y,s)=>{c.fillStyle='#a8e8ff';c.beginPath();c.moveTo(x,y+.14*s);c.quadraticCurveTo(x+.085*s,y,x,y-.045*s);c.quadraticCurveTo(x-.085*s,y,x,y+.14*s);c.fill();c.strokeStyle='rgba(60,140,190,.7)';c.lineWidth=.010;c.stroke();c.fillStyle='#fff';c.beginPath();c.ellipse(x-.016*s,y+.01*s,.010*s,.022*s,.2,0,TAU);c.fill();};
    const wash=(col,a0,a1,y0,y1)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,`rgba(${col},${a0})`);g.addColorStop(1,`rgba(${col},${a1})`);c.fillStyle=g;c.fillRect(-1,-1.4,2,2.4);};
    /* 꼭 감은 눈 > < */
    const squeeze=()=>{for(const d of[-1,1]){c.strokeStyle=INK;c.lineWidth=.031;c.beginPath();c.moveTo(d*(E+.085),EY+.078);c.lineTo(d*(E-.085),EY);c.lineTo(d*(E+.085),EY-.078);c.stroke();}};
    if(name==='grin'){base(.60);brow(.232,.226,.024);eye(1,0,0);open(.118,.112,MY+.050);}
    else if(name==='blink'){base(.60);brow(.222,.216,.022);arc(.090,.075,.010,false);open(.118,.112,MY+.050);}
    else if(name==='smile'){base(.60);brow(.232,.226,.024);eye(1,0,0);smile(.125,.032);}
    else if(name==='joy'){base(.78);brow(.262,.254,.030);arc(.098,.130,-.030,true);open(.190,.205,MY+.080,.030);}
    else if(name==='wow'){base(.58);brow(.292,.286,.030);eye(1.18,0,.006);open(.078,.128,MY+.045);}
    else if(name==='puff'){base(.95);brow(.226,.236,.022);eye(.98,0,0);line(.0235,[-.052,MY+.006,0,MY+.040,.052,MY+.006],LIP);line(.014,[-.030,MY-.040,0,MY-.052,.030,MY-.040],'rgba(140,58,52,.55)');}
    else if(name==='worry'){wash('110,150,225',.30,0,.45,-.40);base(.34);brow(.300,.206,.010);eye(1.06,0,.004);line(.0235,[-.120,MY-.022,-.070,MY+.052,0,MY+.004,.070,MY-.044,.120,MY+.022],LIP);sweat(.70,.02,.95);}
    else if(name==='hurt'){base(.68);brow(.186,.250,.0);squeeze();open(.120,.120,MY+.050);sweat(.72,.0,.95);}
    else if(name==='hot'){wash('255,76,40',.06,.30,.5,-1.0);base(.72);brow(.186,.250,.0);squeeze();line(.0235,[-.115,MY-.030,-.058,MY+.048,0,MY,.058,MY-.048,.115,MY+.030],LIP);sweat(.70,.02,1);sweat(-.72,-.05,.8);}
    else if(name==='brave'){base(.62);brow(.168,.250,.006,.030);eye(1,0,0);grin(.165);}
  });
  t.anisotropy=8;t.needsUpdate=true;return FACES[name]=t;
}

/* ---------- 머리카락: 도톰하고 매끈한 다발이 모인 한 덩어리 ---------- */
const RAD=Math.PI/180;
function dir(az,el){return new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));}
const V3=a=>new T.Vector3(a[0],a[1],a[2]);
/* 머리 표면에서 법선 방향으로 r-1 만큼 띄운 점 */
function onHair(v,r){const g=Body.guide(Math.atan2(v.x,v.z),Math.acos(clamp(v.y,-1,1)));return V3(g.p).addScaledVector(V3(g.n),r-1);}
function onHead(v,r){const g=Body.radial([v.x,v.y,v.z]);return V3(g.p).addScaledVector(V3(g.n),r-1);}
/* 다발: [끝 각도(도), 끝 높이각, 끝 뾰족한 정도, 끝이 쏠리는 위치 0~1]. 앞머리는 옆으로 살짝 흐르고, 귀는 드러냄 */
const LOCKS=[[-150,2.24,.16,.5],[-120,2.10,.18,.5],[-101,1.70,.08,.4],[-80,1.60,.04,.5],[-58,1.70,.17,.62],[-33,1.47,.23,.66],[-9,1.43,.24,.68],[12,1.40,.21,.70],[41,1.48,.27,.70],[60,1.68,.20,.55],[82,1.60,.04,.5],[101,1.70,.08,.6],[121,2.10,.18,.5],[150,2.24,.16,.5],[180,2.28,.18,.5]];
function lockAt(a){let d=((a/RAD+180)%360+360)%360-180;const n=LOCKS.length;for(let i=0;i<n;i++){const b0=i?LOCKS[i-1][0]:-180,b1=LOCKS[i][0];if(d<=b1)return{i,p:(d-b0)/(b1-b0),L:LOCKS[i]};}return{i:n-1,p:1,L:LOCKS[n-1]};}
function hem(a){const q=lockAt(a),L=q.L,m=L[3],k=q.p<m?q.p/m:(1-q.p)/(1-m);return L[1]-L[2]*Math.pow(Math.max(0,1-smooth(0,1,k)*.55-clamp(k,0,1)*.45),1.35);}
const bulge=p=>Math.sqrt(Math.max(0,1-Math.pow(Math.abs(2*p-1),2.4)));
const CRA=Math.PI*.80,CRT=.26,CROWN=dir(CRA,Math.PI/2-CRT);
function slerp(A,B,t){const w=Math.acos(clamp(A.dot(B),-1,1));if(w<1e-4)return A.clone();const s=Math.sin(w);return A.clone().multiplyScalar(Math.sin((1-t)*w)/s).addScaledVector(B,Math.sin(t*w)/s);}
/* w: 가마 0, 끝 1 */
function hairT(w){return lerp(.130,.235,smooth(0,.42,w))-.100*smooth(.58,1,w);}
function hairGeo(){const nu=240,nv=34,lip=6,uv=[],col=[];
  const g=fixOut(grid((u,v)=>{const a=lerp(-Math.PI,Math.PI,u),q=lockAt(a),L=hem(a),K=1.22,j=v*(nv+lip),B=bulge(q.p);let w=Math.min(1,j/nv),cur=w*L,t=hairT(w)*lerp(1,.66+.34*B,smooth(.38,.95,w));const fl=.15*smooth(.35,1,w)*smooth(1.25,.55,Math.abs(a));
      if(j>nv){/* 끝을 둥글게 말아 도톰한 단면 */const f=(j-nv)/lip*Math.PI,h=t*.5;cur=L+h*.80*Math.sin(f);t=h*(1+Math.cos(f))-.020*(1-Math.cos(f))*.5;}
      let A=a+fl,th=cur;if(cur<K){const s=slerp(CROWN,new T.Vector3(Math.sin(a+fl)*Math.sin(K),Math.cos(K),Math.cos(a+fl)*Math.sin(K)),cur/K);A=Math.atan2(s.x,s.z);th=Math.acos(clamp(s.y,-1,1));}
      uv.push(a,w);const sh=lerp(1,.74+.26*B,smooth(.42,.95,w))*(j>nv?lerp(1,.62,(j-nv)/lip):1);col.push(sh,sh*lerp(1,.96,1-sh),sh*lerp(1,.94,1-sh));
      const h=Body.guide(A,th);return[h.p[0]+h.n[0]*t,h.p[1]+h.n[1]*t,h.p[2]+h.n[2]*t];},nu,nv+lip,true));
  const U=g.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,uv[i*2],uv[i*2+1]);g.setAttribute('color',new T.Float32BufferAttribute(col,3));return g;}
/* 끝이 둥근 새싹 머리 */
function sprout(P,R){return loft(P.map((p,i)=>({p,a:R[i],b:R[i]*.72})),20,7);}
const hairM=()=>toon({color:HAIR,soft:1,rim:.34,rimc:[1,.82,.70],caus:.14,fx:{id:'hairC',post:`
#if NUM_DIR_LIGHTS > 0
 {/* 정수리를 둘러싼 부드러운 윤기 띠 */vec3 V=normalize(vViewPosition),H=normalize(directionalLights[0].direction+V);float w=vU0.y,z=.030*sin(vU0.x*17.)+.014*sin(vU0.x*41.);
  float r=smoothstep(.115,.0,abs(w-.47-z))*smoothstep(.10,.75,dot(normal,V));outgoingLight+=vec3(.42,.27,.20)*r*.62+vec3(.40,.28,.22)*pow(max(0.,dot(normal,H)),16.)*.34;}
#endif
`}});
function hairGroup(ow){const g=new T.Group();g.add(solid(gg('hairC',hairGeo),hairM(),ow,{color:'#1d1210'}));
  g.add(solid(gg('hairS',()=>{const k=onHair(CROWN,1.10),q=new Mesher(),L=(d,h,s)=>{const x=d[0],z=d[1];q.add(sprout([[k.x-x*.05,k.y-.10,k.z-z*.05],[k.x+x*.02,k.y+.10*h,k.z+z*.02],[k.x+x*.17,k.y+.245*h,k.z+z*.17],[k.x+x*.36,k.y+.275*h,k.z+z*.36],[k.x+x*.52,k.y+.200*h,k.z+z*.52]],[.085*s,.088*s,.078*s,.050*s,.010]),'#ffffff');};
    L([.86,.34],.92,.90);L([-.72,.46],.70,.78);return q.geo();}),hairM(),ow,{color:'#1d1210'}));return g;}

/* ---------- 저지 텍스처 ---------- */
function badge(c,x,y,r,rank){
  const cols=[['#ffd54a','#ff9f1a'],['#e9f1f7','#93a7b8'],['#ffe45c','#ff9d00'],['#9ff3ff','#1fb2ff']][rank]||['#ffd54a','#ff9f1a'];
  c.fillStyle='#fff';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.lineWidth=r*.13;c.strokeStyle=cols[1];c.stroke();
  c.save();c.beginPath();c.arc(x,y,r*.88,0,TAU);c.clip();c.fillStyle='#2aa9e8';c.beginPath();c.moveTo(x-r,y+r*.35);for(let i=0;i<=8;i++)c.lineTo(x-r+i*r/4,y+r*(.38+(i%2?.12:-.02)));c.lineTo(x+r,y+r);c.lineTo(x-r,y+r);c.fill();c.restore();
  c.fillStyle=cols[0];c.strokeStyle='#7a3d00';c.lineWidth=r*.07;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=(i%2?.30:.66)*r;c.lineTo(x+Math.cos(a)*q,y-r*.08+Math.sin(a)*q);}c.closePath();c.fill();c.stroke();
}
const JS={
  basic:{b:'#2c303d',s:'#1f222c',t1:'#e23a3a',t2:'#ffffff'},tube:{b:'#2c303d',s:'#1f222c',t1:'#ffcf33',t2:'#ffffff'},
  shark:{b:'#5f86a3',s:'#47687f',t1:'#eaf4fa',t2:'#eaf4fa'},robo:{b:'#dfe7ee',s:'#a9b8c6',t1:'#27b7ff',t2:'#38465a'},
  heat:{b:'#b5352c',s:'#7f1f1c',t1:'#ffb340',t2:'#4a1512'},cat:{b:'#3fbfc9',s:'#2795a4',t1:'#fff1d6',t2:'#ff9fb8'},gold:{b:'#f3b51f',s:'#c37f0c',t1:'#fff3b8',t2:'#b3261e'}};
const texC={};
function jerseyTex(id,rank){const k=id+rank;if(texC[k])return texC[k];const s=JS[id];
  return texC[k]=canvasTex(1024,512,(c,w,h)=>{c.fillStyle=s.b;c.fillRect(0,0,w,h);
    const fx=.75*w;c.fillStyle=s.s;c.fillRect(0,h*.9,w,h*.1);
    c.strokeStyle=s.s;c.lineWidth=5;
    
    if(id==='shark'){c.fillStyle='#eef6fb';c.beginPath();c.ellipse(fx,h*.62,118,h*.46,0,0,TAU);c.fill();c.strokeStyle='#c4d8e4';c.lineWidth=5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(fx-90,h*(.5+i*.12));c.quadraticCurveTo(fx,h*(.55+i*.12),fx+90,h*(.5+i*.12));c.stroke();}
      for(const d of[-1,1])for(let i=0;i<3;i++){c.strokeStyle='#3f5d72';c.lineWidth=7;c.beginPath();c.moveTo(fx+d*(140+i*17),h*.3);c.lineTo(fx+d*(150+i*17),h*.52);c.stroke();}}
    if(id==='robo'){c.strokeStyle='#7c8ea1';c.lineWidth=6;for(const y of[.34,.7]){c.beginPath();c.moveTo(0,h*y);c.lineTo(w,h*y);c.stroke();}for(let i=0;i<9;i++){c.beginPath();c.moveTo(w*i/8,h*.34);c.lineTo(w*i/8,h*.7);c.stroke();}
      c.fillStyle='#38465a';c.fillRect(0,h*.78,w,h*.1);c.fillStyle='#27b7ff';for(let i=0;i<16;i++)c.fillRect(w*i/16+12,h*.81,34,h*.04);}
    if(id==='heat'){c.fillStyle='#4a1512';c.fillRect(0,h*.74,w,h*.1);c.fillStyle='#ffc24a';c.fillRect(fx-30,h*.725,60,h*.13);c.fillStyle='#4a1512';c.fillRect(fx-16,h*.755,32,h*.07);
      c.strokeStyle='#7f1f1c';c.lineWidth=7;for(const d of[-1,1]){c.beginPath();c.moveTo(fx+d*120,0);c.lineTo(fx+d*105,h*.74);c.stroke();}c.beginPath();c.moveTo(fx,0);c.lineTo(fx,h*.74);c.stroke();
      for(const d of[-1,1]){c.fillStyle='#ff9b3d';c.fillRect(fx+d*180-26,h*.3,52,12);c.fillRect(fx+d*180-26,h*.36,52,12);}}
    if(id==='cat'){c.fillStyle='#fff1d6';c.beginPath();c.ellipse(fx,h*.66,112,h*.40,0,0,TAU);c.fill();c.strokeStyle='#2795a4';c.lineWidth=16;c.lineCap='round';for(const d of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(fx+d*150,h*(.36+i*.17));c.lineTo(fx+d*235,h*(.32+i*.17));c.stroke();}}
    if(id==='gold'){c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<8;i++){c.beginPath();c.moveTo(w*i/8,h);c.lineTo(w*i/8+40,h);c.lineTo(w*i/8+110,0);c.lineTo(w*i/8+70,0);c.fill();}}
    if(id!=='robo')badge(c,fx,h*.56,id==='heat'?46:74,rank);
  });}
const GEO={};const gg=(k,f)=>GEO[k]||(GEO[k]=f());

function finGeo(c1,c2){const m=new Mesher();
  /* 발 주머니 */
  m.add(loft([{p:[0,.10,-.02],a:.15,b:.17},{p:[0,-.06,.02],a:.19,b:.2},{p:[0,-.2,.10],a:.2,b:.15},{p:[0,-.3,.16],a:.17,b:.07}],14,3),c1);
  /* 물갈퀴 날 */
  const B=loft([{p:[0,-.16,.08],a:.17,b:.075,e:.7},{p:[0,-.45,.16],a:.24,b:.06,e:.6},{p:[0,-.8,.20],a:.33,b:.048,e:.5},{p:[0,-1.12,.20],a:.38,b:.038,e:.45},{p:[0,-1.2,.19],a:.33,b:.02,e:.45}],20,4);
  m.add(B,(x,y,z)=>mixHex(c1,c2,(-y-.30)*1.5));
  for(const x of[-.2,0,.2])m.add(tube([[x*.75,-.3,.17],[x*1.1,-.7,.25],[x*1.45,-1.08,.235]],t=>.034*(1-t*.5),7,3),mixHex(c1,'#ffffff',.18));
  return m.geo();}
function clogGeo(){const m=new Mesher(),C='#2b3242',D='#1b202b';
  m.add(sq(.235,.10,.36,.6,.75,22,10),D,{p:[0,-.115,.10]});
  m.add(loft([{p:[0,-.06,-.24],a:.17,b:.12,e:.9},{p:[0,-.02,-.05],a:.215,b:.15,e:.85},{p:[0,-.02,.17],a:.235,b:.165,e:.85},{p:[0,-.05,.36],a:.20,b:.12,e:.9},{p:[0,-.08,.46],a:.09,b:.05}],18,4),C);
  for(let i=0;i<7;i++){const a=(i-3)*.42;m.add(sph(.028,8,6),D,{p:[Math.sin(a)*.17,.10-Math.abs(i-3)*.022,.20+Math.cos(a)*.10]});}
  m.add(starGeo(.075,.036,.035),'#ffd54a',{p:[.07,.155,.17],r:[-1.35,0,.3]});m.add(sph(.045,10,8),'#ff7aa8',{p:[-.09,.14,.21]});m.add(sph(.04,10,8),'#4fd0ff',{p:[0,.13,.32]});
  m.add(tube([[-.22,.03,-.02],[-.2,.05,-.2],[0,.07,-.29],[.2,.05,-.2],[.22,.03,-.02]],.03,8,4),C);return m.geo();}

/* ================================================================ */
const gl=h=>{const c=new T.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;};
/* 피부: 명암 경계에 붉은 기가 도는 부드러운 투과광 */
const SSS=`
#if NUM_DIR_LIGHTS > 0
 {float nl=dot(normal,directionalLights[0].direction);float tm=smoothstep(-.55,.0,nl)*(1.-smoothstep(.0,.70,nl));outgoingLight+=diffuseColor.rgb*vec3(.150,.040,.022)*tm;}
 {outgoingLight+=diffuseColor.rgb*vec3(.055,.030,.020)*(1.-clamp(normal.y*.5+.5,0.,1.));outgoingLight*=mix(vec3(1.),vec3(1.14,1.0,.86),smoothstep(.35,-.75,normal.y));}
#endif
`;
const FOLD='{vec3 q=vOP*vec3(3.2,4.4,3.2);normal=normalize(normal+.07*(vec3(vn3(q),vn3(q+9.),vn3(q+17.))-.5));}';
const skinFx={pars:'',color:'',post:SSS};
function jerseyMat(suit,rank){const s=JS[suit],a=Body.A,c=canvas=>{const t=canvas.clone();t.needsUpdate=true;return t;};const t=jerseyTex(suit,rank);t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;
  return toon({soft:1,vc:false,spec:suit==='robo'||suit==='gold'?.55:0,rim:.5,caus:.4,fx:{id:suit+rank,uni:{jT:{value:t}},pars:'uniform sampler2D jT;',norm:suit==='robo'?'':FOLD,color:`{
    vec2 q=vec2(abs(vOP.x)-${Body.SH[0].toFixed(3)},vOP.y-${Body.SH[1].toFixed(3)});float tt=dot(q,vec2(${Math.sin(a).toFixed(4)},${(-Math.cos(a)).toFixed(4)})),nn=dot(q,vec2(${Math.cos(a).toFixed(4)},${Math.sin(a).toFixed(4)}));
    vec3 jc=texture2D(jT,vec2(fract(atan(-vOP.z*1.32,vOP.x)/6.2831853),(vOP.y+.05)/1.52)).rgb;
    float aa=fwidth(tt)+.002,sl=smoothstep(.02-aa,.02+aa,tt)*step(-.34,nn);jc=mix(jc,${gl(s.b)},sl);
    /* 어깨부터 소매 끝까지 이어지는 줄 */float up=smoothstep(.10,.22,vON.y)*step(.22,abs(vOP.x)),az=abs(vOP.z+.01),bw=fwidth(vOP.z)+.002;jc=mix(jc,${gl(s.t1)},up*(1.-smoothstep(.066-bw,.066+bw,az)));jc=mix(jc,${gl(s.t2)},up*(1.-smoothstep(.026-bw,.026+bw,az)));
    /* 소매 단 */jc=mix(jc,${gl(s.t1)},smoothstep(${(Body.SL-.085).toFixed(3)}-aa,${(Body.SL-.085).toFixed(3)}+aa,tt)*step(-.34,nn));jc=mix(jc,${gl(s.t2)},smoothstep(${(Body.SL-.045).toFixed(3)}-aa,${(Body.SL-.045).toFixed(3)}+aa,tt)*step(-.34,nn));jc=mix(jc,${gl(s.s)}*.55,smoothstep(${(Body.SL-.012).toFixed(3)},${(Body.SL-.003).toFixed(3)},tt)*step(-.34,nn));
    diffuseColor.rgb*=jc;}`}});}
function headMat(id,hot){const uni={fT:{value:face('grin')},fD:{value:1}};const m=toon({soft:1,spec:.07,shin:12,rim:.42,rimc:[1,.86,.78],caus:.25,fx:{uniq:1,uni,id:'head',pars:'uniform sampler2D fT;uniform float fD;',color:`{vec4 fc=texture2D(fT,vec2(vOP.x*.5+.5,(vOP.y+.35)*.5+.5));float k=smoothstep(.04,.30,vON.z)*step(0.,vOP.z),ao=vColor.g/${new T.Color(SKIN).g.toFixed(4)};diffuseColor.rgb=mix(diffuseColor.rgb,fc.rgb*vec3(mix(1.,ao,.45),mix(1.,ao,.80),mix(1.,ao,.88)),k);}`,post:SSS}});return{m,uni};}

function build(suit,lv,rl){
  lv=lv||1;rl=rl||1;const rank=rl>=11?3:rl>=7?2:rl>=4?1:0,s=JS[suit],grow=1+.014*Math.min(12,rl-1);
  const root=new T.Group(),J={},extra=[],disp=[];
  const skin=toon({soft:1,spec:.07,shin:12,rim:.42,rimc:[1,.86,.78],caus:.30,fx:skinFx}),cloth=toon({soft:1,rim:.5,caus:.4,fx:{id:'cl',norm:FOLD}}),shiny=toon({soft:1,spec:.75});
  const add=(p,g,mat,ow,o)=>{const x=solid(g,mat,0);if(o){if(o.p)x.position.set(...o.p);if(o.r)x.rotation.set(...o.r);if(o.s)x.scale.setScalar(o.s);}p.add(x);return x;};
  const grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g;};
  const full=suit!=='basic'&&suit!=='tube';

  /* ---------- 뼈대 ---------- */
  const tor=J.torso=grp(root),pel=J.pel=grp(tor,0,.35,0);
  const arm=side=>{const mir=grp(tor);mir.scale.x=side;const sh=grp(mir,Body.SH[0],Body.SH[1],0),lo=grp(sh,0,-Body.UP,0),ha=grp(lo,0,-Body.FO,0);return{sh,lo,ha,mir};};
  const leg=side=>{const mir=grp(pel);mir.scale.x=side;const hp=grp(mir,Body.HP[0],Body.HP[1]-.35,0),kn=grp(hp,0,-Body.TH,0),an=grp(kn,0,-Body.SN,0);return{hp,kn,an};};
  J.L=arm(1);J.R=arm(-1);J.l=leg(1);J.r=leg(-1);J.L.sh.rotation.z=J.R.sh.rotation.z=Body.A;
  root.updateMatrixWorld(true);
  const skel=new T.Skeleton([tor,pel,J.L.sh,J.L.lo,J.L.ha,J.R.sh,J.R.lo,J.R.ha,J.l.hp,J.l.kn,J.l.an,J.r.hp,J.r.kn,J.r.an]);
  const sk=(g,mat,ow,oc)=>{const mk=m=>{const x=new T.SkinnedMesh(g,m);x.frustumCulled=false;tor.add(x);x.updateMatrixWorld(true);x.bind(skel,x.matrixWorld);return x;};return mk(mat);};
  const gc=suit==='robo'?'#5d6f84':suit==='heat'?'#5a1a18':suit==='cat'?'#fff1d6':suit==='gold'?'#fff3d0':suit==='shark'?'#eaf4fa':SKIN;
  const lim=full?(suit==='robo'?'#dfe7ee':s.b):SKIN,lm=full?cloth:skin;
  sk(Body.armGeo(lim,gc),lm);sk(Body.legGeo(lim),lm);sk(Body.shortsGeo(full?s.b:'#2a2e3b'),cloth);sk(Body.jerseyGeo(),jerseyMat(suit,rank));
  for(const k of['l','r']){J[k].kn.position.y=-Body.TH*grow;J[k].an.position.y=-Body.SN*grow;}

  /* 깃, 목 */
  const col=gg('collar'+suit,()=>{const m=new Mesher();m.add(new T.TorusGeometry(.315,.062,18,56),s.t1,{p:[0,1.365,.014],r:[Math.PI/2-.12,0,0]});m.add(new T.TorusGeometry(.300,.032,14,56),s.t2,{p:[0,1.415,.018],r:[Math.PI/2-.12,0,0]});return m.geo();});add(tor,col,toon({soft:1}),.012);
  const nk=new T.Mesh(gg('neck2',()=>{const m=new Mesher(),R=t=>.232-.018*Math.sin(Math.PI*clamp(t,0,1));m.add(loft([-.12,0,.25,.5,.75,1,1.12].map(t=>({p:[0,t,0],a:R(t)})),40,5),(x,y)=>mixHex(SKIN,SKIN_D,.12+.42*smooth(.35,1.0,y)));return m.geo();}),skin);tor.add(nk);
  const nA=new T.Vector3(0,1.26,-.01),nB=new T.Vector3(),nU=new T.Vector3(0,1,0),nQ=new T.Quaternion();
  /* 머리 위치(몸통 기준). 헤엄칠 때는 머리를 몸 앞쪽으로 내밀어 몸통과 다리가 가려지지 않게 함 */
  const hp=new T.Vector3(0,.855,.05),hpT=new T.Vector3(),hq=new T.Quaternion();let nkF=0;
  const placeHead=(free,k,hd)=>{if(free)hpT.set(0,.855,.05).applyQuaternion(neck.quaternion);else{tor.getWorldQuaternion(hq).invert();hpT.set(0,0,1).applyQuaternion(hq).multiplyScalar(hd);hpT.y+=.44+.6*(.58-hd);}
    hp.lerp(hpT,k);head.position.copy(hp).applyQuaternion(hq.copy(neck.quaternion).invert());nkF+=((free?0:1)-nkF)*k;};
  const linkNeck=()=>{nB.set(0,lerp(-.60,-.05,nkF),lerp(-.05,-.30,nkF)).applyQuaternion(head.quaternion).multiplyScalar(head.scale.x).add(head.position).applyQuaternion(neck.quaternion).add(neck.position).sub(nA);const L=nB.length()||1;nk.position.copy(nA);nk.quaternion.copy(nQ.setFromUnitVectors(nU,nB.divideScalar(L)));nk.scale.set(1,L,1);};

  /* 머리 */
  const neck=J.neck=grp(tor,0,1.40,0),head=J.head=grp(neck,0,.855,.05);head.scale.setScalar(.95);
  const hm=headMat();disp.push(hm.m);{const g=Body.headGeo(SKIN,SKIN_D);head.add(new T.Mesh(g,hm.m));}
  const hooded=suit==='shark'||suit==='cat',helm=suit==='heat'||suit==='robo';
  const hair=hairGroup(0);head.add(hair);if(helm)hair.scale.set(.985,.90,.985);

  /* 손목 단, 무릎 보호대, 신발 */
  if(full)for(const q of[J.L,J.R]){add(q.lo,gg('cuff'+s.t1,()=>new Mesher().add(new T.TorusGeometry(.104,.036,14,32),s.t1,{p:[0,-Body.FO+.040,.006],r:[Math.PI/2,0,0]}).geo()),toon({soft:1}),.014);}
  if(suit==='robo'||suit==='heat')for(const q of[J.l,J.r])add(q.kn,gg('knee'+s.s,()=>new Mesher().add(sq(.135,.135,.075,.9,.9,24,18),s.s,{p:[0,.0,.115]}).geo()),toon({soft:1,spec:.3}),.016);
  for(const q of[J.l,J.r]){const fc=suit==='heat'?['#7f1f1c','#ff8a3d']:suit==='robo'?['#38465a','#27b7ff']:suit==='shark'?['#47687f','#b9d6e6']:suit==='cat'?['#ffb45c','#fff1d6']:suit==='gold'?['#c37f0c','#fff0a0']:suit==='tube'?['#ff8a1f','#ffc14d']:['#22364f',['#2f9be6','#37c3ff','#46e0d0','#ffd54a'][rank]];
    q.fin=add(q.an,gg('fin'+fc,()=>finGeo(fc[0],fc[1])),shiny);q.clog=add(q.an,gg('clog',clogGeo),shiny);q.clog.position.y=-.04;}

  /* 산소통과 물안경, 스노클 */
  const gear=J.gear=grp(tor);
  const tk=suit==='gold'?['#ffe68a','#b3261e']:suit==='heat'?['#8c2a25','#ffb340']:suit==='robo'?['#38465a','#27b7ff']:['#c9d6e0','#ff7a3d'];
  const G3b=(x,y,z)=>Body.jersey(x,y,z);add(gear,gg('tank'+tk,()=>{const m=new Mesher();m.add(capsule([0,.35,-.62],[0,1.05,-.62],.235,.235,18),(x,y)=>y>.98?tk[1]:tk[0]);
    m.add(new T.TorusGeometry(.245,.03,8,22),'#39424f',{p:[0,.5,-.62],r:[Math.PI/2,0,0]});m.add(new T.TorusGeometry(.245,.03,8,22),'#39424f',{p:[0,.9,-.62],r:[Math.PI/2,0,0]});
    m.add(new T.CylinderGeometry(.07,.09,.16,12),'#7c8794',{p:[0,1.33,-.62]});m.add(sph(.06,10,8),'#e23a3a',{p:[.12,1.36,-.62]});
    for(const d of[-1,1]){const F=(x,y)=>Body.onJersey(d*x,y,1,.012),B=(x,y)=>Body.onJersey(d*x,y,-1,.012);let ty=1.7;for(let i=0;i<80&&G3b(d*.27,ty,-.02)>.004;i++)ty-=Math.max(.003,G3b(d*.27,ty,-.02)*.8);
      const P=[B(.22,.95),B(.25,1.20),[d*.27,ty+.012,-.02],F(.27,1.22),F(.285,1.05),F(.305,.85),F(.335,.68)];m.add(loft(P.map(p=>({p,a:.050,b:.050})),14,6),'#3d4654');}
    m.add(tube([[.12,1.36,-.58],[.42,1.5,-.32],[.50,1.42,.05]],.035,7,4),'#39424f');return m.geo();}),shiny,.015);
  if(!helm&&!hooded){
    const seat=(a,th,off)=>{const g=Body.guide(a,th),n=V3(g.n),x=new T.Vector3(n.z,0,-n.x).normalize(),y=new T.Vector3().crossVectors(n,x),p=V3(g.p).addScaledVector(n,off);return new T.Matrix4().makeBasis(x,y,n).setPosition(p);};
    add(head,gg('gog',()=>{const m=new Mesher(),B='#1f7fd1';
      for(const d of[-1,1])m.add(new T.TorusGeometry(.225,.058,20,56),B,{m:seat(d*.315,.84,.262).multiply(new T.Matrix4().makeScale(1.04,.92,1.0))});
      m.add(sq(.085,.050,.055,.8,.8,14,10),B,{m:seat(0,.84,.292)});
      const pts=[];for(let i=0;i<=40;i++){const a=lerp(.56,TAU-.56,i/40),b=(1-Math.cos(a))/2,th=lerp(.88,1.44,Math.pow(b,.85)),g=Body.guide(a,th),t=hairT(clamp(th/1.72,0,1))+.026;pts.push([0,1,2].map(k=>g.p[k]+g.n[k]*t));}m.add(loft(pts.map(p=>({p,a:.046,b:.046})),14,3),'#22364f');
      return m.geo();}),shiny);
    const lens=gg('lens',()=>{const m=new Mesher();for(const d of[-1,1])m.add(sq(.222,.200,.070,1,1,28,18),'#9ff0ff',{m:seat(d*.315,.84,.259)});return m.geo();});
    head.add(new T.Mesh(lens,toon({spec:1.2,opacity:.72,caus:0,rim:1,emis:'#1b7fb8',ei:.35})));
    J.snork=add(head,gg('snork',()=>{const m=new Mesher();m.add(tube([[1.20,-.06,.12],[1.27,.18,.05],[1.31,.60,-.06],[1.30,1.05,-.18],[1.25,1.42,-.28]],.070,16,6),(x,y)=>y>1.18?'#ff6a3d':'#35c4d8');return m.geo();}),shiny,.013);
  }

  /* ---------- 수트별 장비 ---------- */
  if(suit==='tube'){
    const duck=J.duck=grp(pel,0,-.17,0);
    add(duck,gg('duck',()=>{const m=new Mesher(),Y='#ffd21f';m.add(new T.TorusGeometry(.90,.33,18,40),(x,y,z)=>z<-.13?'#ffb300':Math.sin(Math.atan2(y,x)*6)>.72?'#fff':Y,{r:[Math.PI/2,0,0]});
      m.add(capsule([0,.12,1.02],[0,.42,1.14],.2,.2,14),Y);m.add(sph(.34,20,14),Y,{p:[0,.72,1.18]});m.add(sq(.2,.055,.17,.8,.9,16,10),'#ff8a1f',{p:[0,.64,1.52]});m.add(sq(.16,.04,.13,.8,.9,16,10),'#e06a00',{p:[0,.585,1.49]});
      for(const d of[-1,1]){m.add(sph(.075,12,10),'#1d1418',{p:[d*.2,.80,1.42]});m.add(sph(.028,8,6),'#fff',{p:[d*.19,.83,1.485]});m.add(sph(.07,10,8),'#ff9d7a',{p:[d*.27,.66,1.40],s:[1,.7,.5]});
        m.add(sq(.10,.17,.34,.9,.9,14,10),'#ffc400',{p:[d*1.18,.16,.25],r:[.25,d*.2,d*-.3]});}
      m.add(capsule([0,1.02,1.12],[.03,1.16,1.04],.05,.02,8),Y);m.add(sq(.16,.10,.24,.9,.9,12,8),'#ffc400',{p:[0,.22,-1.18],r:[-.5,0,0]});return m.geo();}),shiny,.022);
  }
  if(suit==='shark'||suit==='cat'){
    /* 후드: 얼굴만 내놓은 두건 */
    const sk=suit==='shark',C=sk?'#5f86a3':'#3fbfc9',C2=sk?'#eef6fb':'#fff1d6';hair.scale.set(.965,.90,.965);
    add(head,gg('hood'+suit,()=>{const m=new Mesher();
      const op=a=>{const c=Math.cos(a),sn=Math.sin(a);return .80+(sn>0?.02*sn:-.18*sn)+.10*Math.abs(c);};/* 얼굴 구멍 반경각 */
      const H=grid((u,v)=>{const a=u*TAU,th=lerp(op(a),Math.PI*.995,Math.pow(v,.8)),ch=smooth(-.15,-.95,Math.sin(a))*(1-smooth(0,.30,v)),r=1.20+.05*Math.sin(Math.min(1,v*8)*Math.PI*.5)-(v<.03?.05:0)-.135*ch;
        const d=new T.Vector3(Math.cos(a)*Math.sin(th),Math.sin(a)*Math.sin(th),Math.cos(th));const q=onHead(d,1);return[q.x*r*1.0,q.y*r*(q.y<0?.95:1.02),q.z*r];},48,24,true);
      m.add(fixOut(H),(x,y,z)=>sk&&y<-.62?C2:C);
      const rim=[];for(let i=0;i<=40;i++){const a=i/40*TAU,th=op(a);const d=new T.Vector3(Math.cos(a)*Math.sin(th),Math.sin(a)*Math.sin(th),Math.cos(th)),q=onHead(d,lerp(1.215,1.045,smooth(-.15,-.95,Math.sin(a))));rim.push([q.x,q.y,q.z]);}
      m.add(tube(rim,.065,10,2),sk?'#eef6fb':'#fff1d6');
      if(sk){/* 이빨, 눈, 지느러미 */
        for(let i=0;i<13;i++){const a=lerp(.16,.84,i/12)*Math.PI,th=op(a)-.01,d=new T.Vector3(Math.cos(a)*Math.sin(th),Math.sin(a)*Math.sin(th),Math.cos(th)),q=onHead(d,1.21);m.add(new T.ConeGeometry(.075,.21,4),'#fff',{p:[q.x*.97,q.y-.08,q.z+.03],r:[Math.PI-.15,.7,0]});}
        for(const d of[-1,1]){m.add(sph(.15,16,12),'#fff',{p:[d*.80,.86,.46]});m.add(sph(.095,14,10),'#16202c',{p:[d*.86,.89,.55]});m.add(sph(.03,8,6),'#fff',{p:[d*.86,.95,.63]});m.add(sq(.20,.045,.06,.8,.8,10,8),'#47687f',{p:[d*.78,1.02,.50],r:[.2,0,d*.35]});
          for(let i=0;i<3;i++)m.add(tube([[d*1.16,-.02-i*.02,-.10-i*.14],[d*1.20,-.2,-.12-i*.14],[d*1.13,-.38,-.10-i*.14]],.022,6,3),'#3c596e');}
        m.add(loft([{p:[0,1.05,-.10],a:.09,b:.50,e:.9},{p:[0,1.45,-.32],a:.07,b:.34,e:.9},{p:[0,1.82,-.62],a:.045,b:.17},{p:[0,1.98,-.80],a:.01,b:.02}],14,5),'#47687f');
      }else{for(const d of[-1,1]){m.add(loft([{p:[d*.55,.92,.02],a:.34,b:.16},{p:[d*.72,1.30,.02],a:.22,b:.11},{p:[d*.84,1.66,.0],a:.03,b:.02}],14,5),C);m.add(loft([{p:[d*.57,.98,.12],a:.21,b:.08},{p:[d*.71,1.28,.10],a:.13,b:.06},{p:[d*.81,1.54,.07],a:.02,b:.02}],12,4),'#ff9fb8');}
        for(let i=-1;i<2;i++)m.add(tube([[i*.2,1.20,.42],[i*.22,1.27,.12],[i*.2,1.24,-.18]],.045,7,3),'#2795a4');}
      return m.geo();}),toon({spec:.18}));
    J.tail=grp(pel,0,-.20,-.36);
    if(sk)add(J.tail,gg('stail',()=>{const m=new Mesher();m.add(loft([{p:[0,.05,.05],a:.3,b:.26},{p:[0,-.05,-.4],a:.2,b:.18},{p:[0,.02,-.8],a:.09,b:.09}],14,4),'#5f86a3');m.add(loft([{p:[0,0,-.72],a:.05,b:.12},{p:[0,.35,-1.0],a:.045,b:.17},{p:[0,.72,-1.25],a:.01,b:.02}],10,4),'#47687f');m.add(loft([{p:[0,0,-.72],a:.05,b:.12},{p:[0,-.25,-.95],a:.04,b:.13},{p:[0,-.46,-1.12],a:.01,b:.02}],10,4),'#47687f');return m.geo();}),cloth);
    else{add(J.tail,gg('ctail',()=>new Mesher().add(tube([[0,0,0],[0,-.1,-.45],[0,.15,-.85],[0,.65,-1.0],[0,1.05,-.85]],t=>.12*(1-.25*t),12,5),(x,y,z)=>y>.8?'#fff1d6':Math.sin((z*3-y*4)*3)>.5?'#2795a4':'#3fbfc9').geo()),cloth);
      add(tor,gg('bell',()=>{const m=new Mesher();m.add(new T.TorusGeometry(.32,.055,8,26),'#ff5d7d',{p:[0,1.40,.03],r:[Math.PI/2-.12,0,0]});m.add(sph(.12,16,12),'#ffd54a',{p:[0,1.30,.38]});m.add(new T.TorusGeometry(.12,.018,6,16),'#b87400',{p:[0,1.30,.38],r:[Math.PI/2,0,0]});return m.geo();}),shiny,.012);}
  }
  if(suit==='robo'){
    add(head,gg('rhelm',()=>{const m=new Mesher();const H=grid((u,v)=>{const a=u*TAU,f=Math.max(0,Math.cos(a)),th=v*lerp(2.05,1.02,smooth(.1,.7,Math.cos(a))),r=1.27;return[Math.sin(a)*Math.sin(th)*r,Math.cos(th)*r*1.0+.02,Math.cos(a)*Math.sin(th)*r];},48,20,true);
      m.add(fixOut(H),(x,y,z)=>Math.abs(x)<.16?'#27b7ff':(y<.05?'#a9b8c6':'#eef3f8'));
      for(const d of[-1,1]){m.add(new T.CylinderGeometry(.30,.33,.20,22),'#5d6f84',{p:[d*1.24,-.05,0],r:[0,0,Math.PI/2]});m.add(new T.CylinderGeometry(.17,.17,.26,18),'#27b7ff',{p:[d*1.27,-.05,0],r:[0,0,Math.PI/2]});}
      m.add(capsule([1.28,.1,-.05],[1.34,.95,-.15],.035,.025,8),'#5d6f84');m.add(sph(.09,12,10),'#ff4a4a',{p:[1.345,1.02,-.16]});return m.geo();}),shiny);
    head.add(new T.Mesh(gg('visor',()=>fixOut(grid((u,v)=>{const a=(u-.5)*2.35,b=(v-.5)*1.55+.0,r=1.235;return[Math.sin(a)*Math.cos(b)*r,Math.sin(b)*r,Math.cos(a)*Math.cos(b)*r];},24,18))),new T.MeshBasicMaterial({color:'#8fe4ff',transparent:true,opacity:.13,depthWrite:false})));
    add(tor,gg('rbody',()=>{const m=new Mesher();m.add(new T.TorusGeometry(.19,.05,10,24),'#38465a',{p:[0,.72,.42]});for(const d of[-1,1]){m.add(sq(.25,.175,.29,.8,.8,18,12),'#eef3f8',{p:[d*.585,1.17,0],r:[0,0,d*-.42]});m.add(sq(.05,.03,.2,.6,.6,8,6),'#27b7ff',{p:[d*.66,1.345,0],r:[0,0,d*-.42]});
      m.add(new T.CylinderGeometry(.13,.17,.34,16),'#38465a',{p:[d*.30,.18,-.60],r:[.25,0,0]});}return m.geo();}),shiny,.016);
    const core=J.core=new T.Mesh(sph(.16,16,12),new T.MeshBasicMaterial({color:'#8ff0ff'}));core.position.set(0,.72,.42);tor.add(core);const g=glow('#39c8ff',1.3,.8);g.position.set(0,.72,.62);tor.add(g);
    for(const d of[-1,1]){const th=glow('#4fd6ff',.7,.9);th.position.set(d*.30,-.05,-.68);tor.add(th);extra.push(q=>{th.material.opacity=.5+.4*Math.random();});}
  }
  if(suit==='heat'){
    add(head,gg('hhelm',()=>{const m=new Mesher();const H=grid((u,v)=>{const a=u*TAU,th=lerp(.86+.10*Math.abs(Math.cos(a)),Math.PI*.93,v),r=1.34+(v<.06?-.03:0);return[Math.cos(a)*Math.sin(th)*r,Math.sin(a)*Math.sin(th)*r+.02,Math.cos(th)*r];},48,22,true);
      m.add(fixOut(H),(x,y,z)=>Math.abs(x)<.05||Math.abs(Math.abs(x)-.62)<.03?'#8c2a25':'#c4483d');
      const rim=[];for(let i=0;i<=36;i++){const a=i/36*TAU,th=.86+.10*Math.abs(Math.cos(a));rim.push([Math.cos(a)*Math.sin(th)*1.35,Math.sin(a)*Math.sin(th)*1.35+.02,Math.cos(th)*1.35]);}m.add(tube(rim,.085,10,2),'#7a2622');
      for(const d of[-1,1]){m.add(new T.CylinderGeometry(.30,.34,.18,22),'#7a2622',{p:[d*1.32,-.05,-.05],r:[0,0,Math.PI/2]});m.add(new T.CylinderGeometry(.18,.18,.24,18),'#ffb340',{p:[d*1.34,-.05,-.05],r:[0,0,Math.PI/2]});}
      m.add(tube([[-1.3,-.35,-.2],[-1.45,-.8,-.4],[-1.1,-1.15,-.65],[-.5,-1.25,-.7]],.08,10,5),(x,y)=>Math.sin(y*40)>0?'#4a1512':'#7a2622');return m.geo();}),toon({spec:.4}));
    head.add(new T.Mesh(gg('hglass',()=>fixOut(grid((u,v)=>{const a=u*TAU,th=v*.92,r=1.31;return[Math.cos(a)*Math.sin(th)*r,Math.sin(a)*Math.sin(th)*r+.02,Math.cos(th)*r];},32,10,true))),new T.MeshBasicMaterial({color:'#ffb48a',transparent:true,opacity:.12,depthWrite:false})));
  }
  if(suit==='gold'){
    add(head,gg('crown',()=>{const m=new Mesher();const C=grid((u,v)=>{const a=u*TAU,z=Math.pow(Math.abs(Math.sin(a*2.5)),1.3),r=.52+.07*v;return[Math.cos(a)*r,v*(.22+.30*z),Math.sin(a)*r];},80,5,true);const D=grid((u,v)=>{const a=u*TAU,z=Math.pow(Math.abs(Math.sin(a*2.5)),1.3),r=.47+.07*v;return[Math.cos(a)*r,v*(.22+.30*z),Math.sin(a)*r];},80,5,true);
      const o={p:[.0,1.10,-.10],r:[-.16,0,-.10]};m.add(fixOut(C),'#ffcf33',o);const g=fixOut(D);const I=g.index.array;for(let k=0;k<I.length;k+=3){const t=I[k];I[k]=I[k+1];I[k+1]=t;}for(let k=0;k<g.attributes.normal.array.length;k++)g.attributes.normal.array[k]*=-1;m.add(g,'#d99a12',o);
      m.add(new T.TorusGeometry(.53,.05,8,36),'#ffe58a',{p:[0,1.13,-.10],r:[Math.PI/2-.16,0,0]});for(let i=0;i<5;i++){const a=i/5*TAU+Math.PI/2+.0;m.add(sph(.065,10,8),['#ff4a5e','#37c3ff'][i%2],{p:[Math.cos(a)*.56,1.18+Math.sin(a)*.09,-.10+Math.sin(a)*.55]});}return m.geo();}),shiny,.014);
    const cape=J.cape=new T.Mesh(gg('cape',()=>{const g=grid((u,v)=>[(u-.5)*(1.15+v*.9),-v*2.0,-.10*Math.cos((u-.5)*9)*v-.08*v],16,12);return new Mesher().add(g,(x,y)=>y<-1.86?'#ffcf33':'#c92a35').geo();}),toon({side:T.DoubleSide,sway:{amp:.10,freq:3.2,k:2.2,dir:-1}}));cape.position.set(0,1.36,-.40);tor.add(cape);J.capeOn=true;
  }
  /* 강화 5단계: 수트 오라 */
  if(lv>=3){const g=glow({basic:'#ff7a7a',tube:'#ffe066',shark:'#8fd0ff',robo:'#45d0ff',heat:'#ff7a2f',cat:'#7affea',gold:'#ffe066'}[suit],lv>=5?5.6:4.2,lv>=5?.34:.18);g.position.set(0,.9,-.9);tor.add(g);extra.push(t=>{g.material.opacity=(lv>=5?.30:.16)*(1+.3*Math.sin(t*3));});}

  /* ---------- 자세 ---------- */
  const P={};/* 목표 각도 */const Q=(k,o,a)=>{P[k]=[o,a];};
  const cur=new Map();
  const _q=new T.Quaternion(),_m=new T.Matrix4(),_X=new T.Vector3(),_Y=new T.Vector3(),_Z=new T.Vector3(),_u=new T.Vector3();
  const set=(o,x,y,z,k)=>{o.rotation.x+=(x-o.rotation.x)*k;o.rotation.y+=(y-o.rotation.y)*k;o.rotation.z+=(z-o.rotation.z)*k;};
  const rootQ=new T.Quaternion(),headQ=new T.Quaternion();
  const basis=(Yx,Yy,Yz,upx,upy,upz,q)=>{_Y.set(Yx,Yy,Yz).normalize();_u.set(upx,upy,upz);_u.addScaledVector(_Y,-_u.dot(_Y)).normalize();_Z.copy(_u).negate();_X.crossVectors(_Y,_Z);_m.makeBasis(_X,_Y,_Z);q.setFromRotationMatrix(_m);};
  const lookQ=(fx,fy,fz,roll,q)=>{_Z.set(fx,fy,fz).normalize();_Y.set(Math.sin(roll),Math.cos(roll),0);_X.crossVectors(_Y,_Z).normalize();_Y.crossVectors(_Z,_X);_m.makeBasis(_X,_Y,_Z);q.setFromRotationMatrix(_m);};
  let curFace='grin',blinkT=2,mode='stand',spin=0,spinV=0,pvS=0,aSS=1;
  const api={root,J,suit,lv,rl,
    setFace(n){if(n!==curFace){curFace=n;hm.uni.fT.value=face(n);}},
    getFace(){return curFace;},
    
    fins(on){for(const k of['l','r']){J[k].fin.visible=on;J[k].clog.visible=!on;}gear.visible=on;if(J.snork)J.snork.visible=on;},
    /* 튕기기 회전 */
    twirl(){spinV=TAU;spin=0;},
    /* pose: name, t, dt, o:{steer,-1~1, speed} */
    pose(name,t,dt,o){
      o=o||{};const k=o.snap?1:1-Math.exp(-dt*(o.rate||10)),st=o.steer||0,S=Math.sin,C=Math.cos;mode=name;
      for(const f of extra)f(t);
      if(J.tail)J.tail.rotation.set(.2*S(t*2.3),.45*S(t*3.1),0);
      if(J.core)J.core.scale.setScalar(1+.12*S(t*6));
      let hx=0,hy=0,hz=0,free=true,wx=0,wz=0,pv=0,aS=1,hd=.58;
      if(name==='stand'){
        const b=S(t*2.2);basis(0,1,0,0,0,-1,rootQ);tor.position.y=.015*b;
        set(J.L.sh,.05+.05*b,0,.34+.04*b,k);set(J.R.sh,.05-.05*b,0,.34+.04*b,k);set(J.L.lo,-.20,0,0,k);set(J.R.lo,-.20,0,0,k);set(J.L.ha,0,0,0,k);set(J.R.ha,0,0,0,k);
        for(const q of[J.l,J.r]){set(q.hp,0,0,.06,k);set(q.kn,0,0,0,k);set(q.an,0,.18,0,k);}
        hx=.02*b;hy=.18*S(t*.7);hz=.04*S(t*1.1);
      }else if(name==='ready'){/* 점프 직전: 무릎 굽혔다 폈다 */
        const b=.5+.5*S(t*7.4);basis(0,1,.10+.06*b,0,0,-1,rootQ);tor.position.y=-.14*b;
        set(J.L.sh,.7-.5*b,0,.35,k);set(J.R.sh,.7-.5*b,0,.35,k);set(J.L.lo,-.7,0,0,k);set(J.R.lo,-.7,0,0,k);
        for(const q of[J.l,J.r]){set(q.hp,-.55*b-.1,0,.05,k);set(q.kn,.95*b+.15,0,0,k);set(q.an,-.40*b,.15,0,k);}hx=-.1;
      }else if(name==='fly'){/* 두 팔 벌려 슈퍼맨 점프 */
        basis(o.ax||0,o.ay==null?.35:o.ay,o.az==null?.9:o.az,-.15,.55,1,rootQ);tor.position.y=0;
        pv=.9;aS=1.16;hd=.30;set(J.L.sh,.05,0,1.86+.14*S(t*11),k);set(J.R.sh,.05,0,1.86-.14*S(t*11),k);set(J.L.lo,-.1,0,0,k);set(J.R.lo,-.1,0,0,k);
        for(const [q,s] of[[J.l,1],[J.r,-1]]){set(q.hp,.12*s*S(t*8),0,.12,k);set(q.kn,.35+.25*s*S(t*8),0,0,k);set(q.an,.7,0,0,k);}
        free=false;lookQ(o.fx||0,o.fy||0,o.fz==null?1:o.fz,o.roll||0,headQ);
      }else if(name==='dive'||name==='boss'){
        /* 머리가 아래, 오리발이 위. 얼굴은 화면을 봄 */
        const sw=o.sway==null?S(t*.8)*.08:o.sway,lean=clamp(st*1.0+(o.side||.55)+sw,-1.35,1.35);wx=.10*S(t*(o.speed||1)*3.6);wz=clamp(-(o.whip||0),-.75,.75);
        const dv=o.dive||0,dn=Math.max(0,dv),ri=Math.max(0,-dv);basis(lean*lerp(.78,.55,dn),lerp(lerp(-.78,-1.05,dn),-.12,ri),lerp(lerp(.34,.16,dn),.80,ri),0,1,1.15,rootQ);pv=1.22;aS=1.16;tor.position.y=.04*S(t*3);
        const c=(t*(o.speed||1)*.62)%1,re=smooth(0,.38,c)*(1-smooth(.62,1,c));/* 0 앞으로 쭉, 1 뒤로 저음 */
        const az=lerp(lerp(lerp(2.02,1.05,re),.50+.10*S(t*9),dn),lerp(1.75,.70,re),ri),ax=lerp(lerp(.10,-.12,re),.18,dn);
        set(J.L.sh,ax,0,az,k);set(J.R.sh,ax,0,az,k);set(J.L.lo,lerp(-.10,-.75,Math.sin(re*Math.PI)),0,0,k);set(J.R.lo,lerp(-.10,-.75,Math.sin(re*Math.PI)),0,0,k);
        set(J.L.ha,-.1,0,.1,k);set(J.R.ha,-.1,0,.1,k);
        const f=t*(o.speed||1)*7.2;for(const [q,s] of[[J.l,1],[J.r,-1]]){const a=s*S(f);set(q.hp,.05+.34*a,0,.12,k);set(q.kn,.28+.26*s*S(f-.9),0,0,k);set(q.an,.62+.42*s*S(f-1.7),0,0,k);}
        free=false;lookQ(st*.52+lean*.10,-.08+.03*S(t*2),1,-lean*.22-st*.20,headQ);
      }else if(name==='spin'){
        pv=1.0;basis(st*.4,-.5,.8,0,1,.2,rootQ);set(J.L.sh,0,0,1.57,k);set(J.R.sh,0,0,1.57,k);set(J.L.lo,-.2,0,0,k);set(J.R.lo,-.2,0,0,k);
        for(const q of[J.l,J.r]){set(q.hp,-.5,0,.35,k);set(q.kn,1.2,0,0,k);set(q.an,.5,0,0,k);}free=false;lookQ(st*.2,-.1,1,0,headQ);
      }else if(name==='hurt'){
        pv=1.0;basis(.35,-.35,.8,0,1,.2,rootQ);set(J.L.sh,.2,0,1.9+.4*S(t*18),k);set(J.R.sh,.2,0,1.9-.4*S(t*18),k);set(J.L.lo,-.9,0,0,k);set(J.R.lo,-.9,0,0,k);
        for(const [q,s] of[[J.l,1],[J.r,-1]]){set(q.hp,-.4+.4*s*S(t*16),0,.5,k);set(q.kn,.9,0,0,k);set(q.an,.3,0,0,k);}free=false;lookQ(.15*S(t*20),-.05,1,.25*S(t*13),headQ);
      }else if(name==='win'){
        const b=Math.abs(S(t*5));basis(0,1,0,0,0,-1,rootQ);tor.position.y=.28*b;
        set(J.L.sh,-.25,0,2.02+.16*S(t*10),k);set(J.R.sh,-.25,0,2.02-.16*S(t*10),k);set(J.L.lo,-.12,0,.42,k);set(J.R.lo,-.12,0,.42,k);
        for(const q of[J.l,J.r]){set(q.hp,-.15-.35*(1-b),0,.14,k);set(q.kn,.2+.6*(1-b),0,0,k);set(q.an,-.2*(1-b),.1,0,k);}hz=.12*S(t*5);hx=-.12;
      }else if(name==='sink'){/* 꼬르륵 */
        pv=.9;basis(.5*S(t),.9,.3,0,0,-1,rootQ);for(const a of[J.L,J.R]){set(a.sh,-.3,0,1.9+.15*S(t*3),k);set(a.lo,-.5,0,0,k);}
        for(const [q,s] of[[J.l,1],[J.r,-1]]){set(q.hp,-.3+.15*s*S(t*3),0,.2,k);set(q.kn,.5,0,0,k);set(q.an,.4,0,0,k);}hz=.2*S(t*2);
      }
      root.quaternion.slerp(rootQ,o.snap?1:1-Math.exp(-dt*(o.rq||9)));
      if(spinV>0){const d=Math.min(spinV,dt*24);spinV-=d;spin+=d;}else spin=0;
      set(pel,wx,0,wz,1-Math.exp(-dt*16));
      if(J.capeOn)J.cape.rotation.x=(name==='stand'||name==='ready'||name==='win')?.12:.55+.15*S(t*4);
      if(free){set(neck,hx,hy,hz,k);head.quaternion.slerp(_q.identity(),k);}
      else{/* 목 관절을 월드 방향으로 */root.updateWorldMatrix(true,false);
        const pq=new T.Quaternion();tor.getWorldQuaternion(pq);const par=new T.Quaternion();if(root.parent)root.parent.getWorldQuaternion(par);
        _q.copy(pq).invert().multiply(par).multiply(headQ);neck.quaternion.slerp(_q,o.snap?1:1-Math.exp(-dt*14));head.quaternion.slerp(new T.Quaternion(),k);}
      if(o.pv!=null)pv=o.pv;pvS+=(pv-pvS)*(o.snap?1:k);/* 얼굴이 실제 위치에서 옆으로 벗어나지 않게 */_u.set(0,1,0).applyQuaternion(root.quaternion);root.position.x=free?root.position.x*(1-k):-_u.x*.42*(pvS/1.22);tor.position.y-=pvS;aSS+=(aS-aSS)*(o.snap?1:k);J.L.sh.scale.setScalar(aSS);J.R.sh.scale.setScalar(aSS);placeHead(free,o.snap?1:k,hd);tor.rotation.y=spin;linkNeck();
      blinkT-=dt;if(curFace==='grin'&&blinkT<0){hm.uni.fT.value=face('blink');if(blinkT<-.12){blinkT=2+Math.random()*3;hm.uni.fT.value=face('grin');}}
    },
    dispose(){for(const m of disp)m.dispose();skel.dispose();}
  };
  api.fins(false);return api;
}
window.Rabin={build,face,JS};
})();
