/* ================================================================
   rabin.js : 주인공 라빈 (캐릭터 시트 기준)
   짙은 갈색 앞머리, 굵은 눈썹, 자신만만한 미소, 검정 저지(빨강/흰 줄), 별 배지,
   참 장식 클로그, 오리발과 산소통, 수트 7종, 레벨에 따른 외형 성장
   ================================================================ */
(function(){
"use strict";
const {T,TAU,clamp,lerp,smooth,Mesher,grid,fixOut,sph,sq,loft,tube,capsule,starGeo,toon,outline,solid,glow,canvasTex,mixHex}=G3;
const SKIN='#fcc79b',SKIN_D='#eaaa7c',HAIR='#3a2620',HAIR_L='#7a4e38',INK='#1d1418';
const OW=.038;

/* ---------- 머리 형태 ---------- */
function headDeform(x,y,z){
  if(y<0){const k=Math.pow(-y,2.1);x*=1-.17*k;z*=1-.12*k;}
  const ch=Math.exp(-(Math.pow(y+.38,2)*9))*Math.exp(-Math.pow(z-.5,2)*2.2);x*=1+.05*ch;
  if(z<0)z*=.97;return[x*.975,y*(y<0?1.0:1.02),z*.96];
}
function headGeo(){const g=sph(1,44,32),P=g.attributes.position;
  for(let i=0;i<P.count;i++){const q=headDeform(P.getX(i),P.getY(i),P.getZ(i));P.setXYZ(i,q[0],q[1],q[2]);}g.computeVertexNormals();return g;}
/* 얼굴 데칼: 머리 앞면을 살짝 띄운 곡면, 정면 투영 UV */
function faceGeo(){return fixOut(grid((u,v)=>{const a=(u-.5)*2.36,b=(v-.5)*2.1-.12;
    const q=headDeform(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));return q.map(k=>k*1.006);},36,30));}

/* ---------- 표정 텍스처 ---------- */
const FACES={};
function face(name){
  if(FACES[name])return FACES[name];
  const S=640,t=canvasTex(S,S,c=>{
    c.setTransform(S/2,0,0,-S/2,S/2,S/2);c.lineCap='round';c.lineJoin='round';
    const E=.375,EY=-.10;
    const line=(w,p,col)=>{c.strokeStyle=col||INK;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)c.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);c.stroke();};
    const oval=(x,y,a,b,f,r)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r||0,0,TAU);c.fill();};
    /* 코 */
    line(.022,[-.045,-.335,.0,-.385,.055,-.335],'#b5653f');
    const blush=a=>{for(const d of[-1,1]){oval(d*.62,-.36,.15,.088,`rgba(255,96,92,${a})`);
      if(a>.35)for(let i=-1;i<2;i++)line(.014,[d*.62+i*.055-.02,-.40,d*.62+i*.055,-.36,d*.62+i*.055+.02,-.32],'rgba(214,52,60,.65)');}};
    const brow=(inY,outY,th,cv)=>{for(const d of[-1,1]){c.fillStyle='#2a1a16';c.beginPath();
      c.moveTo(d*.15,EY+inY-th*.5);c.quadraticCurveTo(d*.38,EY+(inY+outY)/2+cv-th*.3,d*.62,EY+outY);
      c.quadraticCurveTo(d*.38,EY+(inY+outY)/2+cv+th*1.0,d*.15,EY+inY+th*.55);c.closePath();c.fill();}};
    const eye=(w,h,lx,ly,lid)=>{for(const d of[-1,1]){c.save();c.beginPath();c.ellipse(d*E,EY,w,h,0,0,TAU);c.closePath();c.fillStyle='#fff';c.fill();c.clip();
        oval(d*E+lx,EY+ly,h*.86,h*.98,'#2b1a17');oval(d*E+lx,EY+ly-.03,h*.62,h*.66,'#55352a');oval(d*E+lx,EY+ly,h*.42,h*.5,'#120b0c');
        oval(d*E+lx-.045,EY+ly+.065,h*.3,h*.3,'#fff');oval(d*E+lx+.05,EY+ly-.07,h*.14,h*.14,'rgba(255,255,255,.85)');
        c.fillStyle='rgba(60,30,30,.20)';c.fillRect(d*E-w,EY+h*.45,w*2,h);c.restore();
        /* 윗눈꺼풀 */
        c.strokeStyle=INK;c.lineWidth=.052;c.beginPath();c.ellipse(d*E,EY-(lid||0),w*1.03,h*1.04,0,.10*Math.PI,.90*Math.PI);c.stroke();
        c.lineWidth=.02;c.beginPath();c.ellipse(d*E,EY,w*.98,h*1.0,0,1.18*Math.PI,1.82*Math.PI);c.stroke();}};
    const arcEye=()=>{for(const d of[-1,1])line(.058,[d*E-.17,EY-.05,d*E,EY+.20,d*E+.17,EY-.05]);};
    const grinMouth=()=>{/* 이를 드러낸 자신만만한 미소 */
      c.beginPath();c.moveTo(-.34,-.52);c.quadraticCurveTo(0,-.60,.36,-.47);c.quadraticCurveTo(.30,-.79,.02,-.80);c.quadraticCurveTo(-.27,-.79,-.34,-.52);c.closePath();
      c.fillStyle='#fff';c.fill();c.save();c.clip();c.fillStyle='rgba(120,150,190,.28)';c.fillRect(-.4,-.86,.8,.14);
      c.strokeStyle='rgba(60,60,90,.28)';c.lineWidth=.01;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*.105+.01,-.4);c.lineTo(i*.1+.01,-.9);c.stroke();}c.restore();
      c.beginPath();c.moveTo(-.34,-.52);c.quadraticCurveTo(0,-.60,.36,-.47);c.quadraticCurveTo(.30,-.79,.02,-.80);c.quadraticCurveTo(-.27,-.79,-.34,-.52);c.closePath();c.strokeStyle=INK;c.lineWidth=.036;c.stroke();line(.03,[-.38,-.47,-.36,-.52,-.32,-.535]);line(.03,[.39,-.42,.385,-.47,.34,-.49]);};
    const bigMouth=(w,h,y)=>{c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(0,y-.05,w,y);c.quadraticCurveTo(w*.95,y-h,0,y-h);c.quadraticCurveTo(-w*.95,y-h,-w,y);c.closePath();
      c.fillStyle='#7c1b22';c.fill();c.save();c.clip();oval(0,y-h*.98,w*.72,h*.42,'#f0707a');c.fillStyle='#fff';c.beginPath();c.moveTo(-w,y+.02);c.quadraticCurveTo(0,y-.05,w,y+.02);c.lineTo(w*.86,y-.095);c.quadraticCurveTo(0,y-.16,-w*.86,y-.095);c.closePath();c.fill();c.restore();
      c.strokeStyle=INK;c.lineWidth=.036;c.beginPath();c.moveTo(-w,y);c.quadraticCurveTo(0,y-.05,w,y);c.quadraticCurveTo(w*.95,y-h,0,y-h);c.quadraticCurveTo(-w*.95,y-h,-w,y);c.closePath();c.stroke();};
    const sweat=(x,y,s)=>{c.fillStyle='#8fe0ff';c.strokeStyle='#1c6fa8';c.lineWidth=.014;c.beginPath();c.moveTo(x,y+.16*s);c.quadraticCurveTo(x+.1*s,y,x,y-.05*s);c.quadraticCurveTo(x-.1*s,y,x,y+.16*s);c.fill();c.stroke();};
    if(name==='grin'){brow(.225,.36,.085,.035);eye(.175,.158,0,.0);grinMouth();blush(.20);}
    else if(name==='blink'){brow(.21,.34,.085,.035);for(const d of[-1,1])line(.055,[d*E-.17,EY,d*E,EY-.07,d*E+.17,EY]);grinMouth();blush(.20);}
    else if(name==='joy'){brow(.32,.33,.075,.10);arcEye();bigMouth(.30,.36,-.47);blush(.55);}
    else if(name==='wow'){brow(.33,.38,.07,.06);eye(.185,.20,0,.01);bigMouth(.17,.27,-.50);blush(.25);}
    else if(name==='puff'){/* 볼 빵빵 숨 참기 */brow(.26,.33,.08,.04);eye(.178,.168,0,-.005);blush(.5);line(.036,[-.085,-.60,0,-.57,.085,-.60]);
      for(const d of[-1,1])line(.02,[d*.36,-.50,d*.43,-.60,d*.36,-.70],'rgba(181,101,63,.8)');}
    else if(name==='worry'){const g=c.createLinearGradient(0,.55,0,-.35);g.addColorStop(0,'rgba(70,110,190,.62)');g.addColorStop(1,'rgba(70,110,190,0)');c.fillStyle=g;c.fillRect(-1,-.4,2,1.2);
      brow(.36,.20,.075,.02);eye(.19,.195,0,0);c.beginPath();c.moveTo(-.27,-.70);c.quadraticCurveTo(-.14,-.48,.02,-.52);c.quadraticCurveTo(.2,-.48,.28,-.68);c.quadraticCurveTo(.1,-.62,0,-.66);c.quadraticCurveTo(-.12,-.63,-.27,-.70);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=.034;c.stroke();
      sweat(.74,.12,1);sweat(-.72,-.06,.7);}
    else if(name==='hurt'){brow(.14,.36,.085,.0);for(const d of[-1,1]){line(.055,[d*(E+.15),EY+.12,d*E,EY+.03,d*(E-.13),EY]);line(.055,[d*(E+.15),EY-.12,d*E,EY-.04,d*(E-.13),EY]);}
      bigMouth(.24,.24,-.50);blush(.35);sweat(.76,.05,.9);}
    else if(name==='hot'){const g=c.createLinearGradient(0,.5,0,-.95);g.addColorStop(0,'rgba(255,60,30,.10)');g.addColorStop(1,'rgba(255,60,30,.45)');c.fillStyle=g;c.fillRect(-1,-1,2,1.6);
      brow(.12,.33,.085,0);for(const d of[-1,1]){line(.05,[d*(E+.16),EY+.09,d*E,EY+.01,d*(E-.14),EY-.02]);line(.045,[d*(E+.14),EY-.10,d*E,EY-.05,d*(E-.12),EY-.03]);}
      c.beginPath();c.moveTo(-.22,-.66);c.quadraticCurveTo(-.1,-.50,.04,-.52);c.quadraticCurveTo(.18,-.50,.24,-.62);c.quadraticCurveTo(.05,-.72,-.22,-.66);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=.034;c.stroke();sweat(.72,.08,1);sweat(-.70,.0,.8);}
    else if(name==='brave'){/* 보스전, 피버 */brow(.13,.36,.10,.02);eye(.175,.145,0,-.01,.02);grinMouth();blush(.25);}
  });
  return FACES[name]=t;
}

/* ---------- 머리카락 ---------- */
function dir(az,el){return new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));}
function onHead(v,r){const q=headDeform(v.x,v.y,v.z);return new T.Vector3(q[0]*r,q[1]*r,q[2]*r);}
/* 머리카락용: 정수리로 갈수록 부풀림 */
function onHair(v,r){const q=onHead(v,r);if(v.y>0){q.x*=1+.03*v.y;q.y+=.17*v.y*v.y;}return q;}
/* 머리 표면을 따라 흐르는 뾰족한 머리카락 다발 */
function lock(a,b,w,o){
  o=o||{};const A=dir(...a),B=dir(...b),n=12,secs=[],r0=o.r0||1.10,r1=o.r1||1.07,bul=o.bul==null?.09:o.bul;
  const pt=t=>{const v=A.clone().multiplyScalar(1-t).addScaledVector(B,t);if(o.mid)v.addScaledVector(dir(...o.mid),4*t*(1-t)*.35);v.normalize();
    return onHair(v,lerp(r0,r1,t)+bul*Math.sin(Math.PI*Math.min(1,t*1.15)));};
  const P=[];for(let i=0;i<=n;i++)P.push(pt(i/n));
  return fixOut(grid((u,v)=>{const i=v*n,k=Math.min(n-1,Math.floor(i)),c=P[k].clone().lerp(P[k+1],i-k);
    const tg=P[Math.min(n,k+1)].clone().sub(P[Math.max(0,k-1)]).normalize(),nn=c.clone().normalize(),bi=new T.Vector3().crossVectors(tg,nn).normalize();nn.crossVectors(bi,tg);
    const wd=w*(.62+.62*v)*(1-Math.pow(v,3.2))+.002,th=Math.min(wd*.5,.095)*(o.th||1),an=u*TAU,cs=Math.cos(an),sn=Math.sin(an);
    c.addScaledVector(bi,wd*Math.sign(cs)*Math.pow(Math.abs(cs),1.25)).addScaledVector(nn,th*sn);return[c.x,c.y,c.z];},14,14,true),P[6].x*.96,P[6].y*.96,P[6].z*.96);
}
function hairGeo(){
  const m=new Mesher();
  /* 모자처럼 덮는 바탕 */
  const hem=a=>{const c=Math.cos(a);/* a=0 앞, π 뒤 */return lerp(2.05,1.02,smooth(-.30,.72,c));};
  const cap=fixOut(grid((u,v)=>{const a=u*TAU,th=v*hem(a),wob=.018*Math.sin(a*13+v*3)+.012*Math.sin(a*29);
    const r=1.02+(.115+wob*smooth(0,.4,v))*Math.sqrt(Math.max(0,1-Math.pow(v,7)));const d=new T.Vector3(Math.sin(a)*Math.sin(th),Math.cos(th),Math.cos(a)*Math.sin(th));
    const q=onHead(d,r);return[q.x*(d.y>0?1+.03*d.y:1),q.y+(d.y>0?.17*d.y*d.y:0),q.z];},72,26,true));
  m.add(cap,(x,y,z)=>{const a=Math.atan2(x,z),s=Math.sin(a*22+y*4);return y>.35&&y<.95&&s>.55?'#553629':(s<-.8?'#2f1e19':HAIR);});
  const d=Math.PI/180,L=(a,b,w,o)=>m.add(lock([a[0]*d,a[1]*d],[b[0]*d,b[1]*d],w,o),(x,y,z)=>y>.42?'#432c24':HAIR);
  /* 앞머리: 오른쪽 위 가르마에서 왼쪽으로 쓸어내림 */
  L([26,66],[ 10,15],.20);L([22,68],[-10,11],.21);L([18,70],[-30,13],.21);L([14,72],[-50,10],.20);L([34,62],[30,17],.19);L([42,58],[48,12],.18);
  L([8,74],[-68,2],.18);L([54,54],[64,4],.16);L([20,72],[-20,20],.16,{r0:1.14,r1:1.12});L([30,66],[20,24],.15,{r0:1.14,r1:1.12});L([12,74],[-42,20],.16,{r0:1.14,r1:1.12});
  /* 옆머리 */
  for(const s of[-1,1]){L([s*62,50],[s*71,-13],.15);L([s*76,48],[s*80,10],.17);L([s*92,46],[s*96,8],.18);L([s*108,44],[s*112,-14],.19);L([s*122,44],[s*128,-32],.2);L([s*142,44],[s*145,-40],.2);L([s*162,44],[s*163,-44],.2);}
  L([180,44],[180,-48],.2);
  /* 정수리 삐침 */
  L([200,76],[214,58],.10,{r0:1.12,r1:1.34,bul:.05});L([170,78],[150,62],.09,{r0:1.12,r1:1.30,bul:.05});L([235,74],[262,60],.08,{r0:1.12,r1:1.27,bul:.04});
  /* 윤기 줄 */
  const H=(a,b,w)=>m.add(lock([a[0]*d,a[1]*d],[b[0]*d,b[1]*d],w,{r0:1.165,r1:1.155,bul:.065,th:.35}),HAIR_L);
  H([-26,60],[-44,34],.045);H([-12,62],[-28,32],.05);H([2,62],[-10,34],.045);H([44,52],[46,32],.04);H([-60,54],[-72,28],.04);H([80,52],[82,24],.04);
  return m.geo();
}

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
    if(id==='basic'||id==='tube'||id==='gold'){c.beginPath();c.moveTo(0,h*.40);c.lineTo(w,h*.40);c.stroke();c.beginPath();c.moveTo(0,h*.86);c.lineTo(w,h*.86);c.stroke();
      for(const u of[.5,1,0]){c.fillStyle=s.t1;c.fillRect(u*w-30,0,60,h*.24);c.fillStyle=s.t2;c.fillRect(u*w-12,0,24,h*.24);}}
    if(id==='shark'){c.fillStyle='#eef6fb';c.beginPath();c.ellipse(fx,h*.62,118,h*.46,0,0,TAU);c.fill();c.strokeStyle='#c4d8e4';c.lineWidth=5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(fx-90,h*(.5+i*.12));c.quadraticCurveTo(fx,h*(.55+i*.12),fx+90,h*(.5+i*.12));c.stroke();}
      for(const d of[-1,1])for(let i=0;i<3;i++){c.strokeStyle='#3f5d72';c.lineWidth=7;c.beginPath();c.moveTo(fx+d*(140+i*17),h*.3);c.lineTo(fx+d*(150+i*17),h*.52);c.stroke();}}
    if(id==='robo'){c.strokeStyle='#7c8ea1';c.lineWidth=6;for(const y of[.34,.7]){c.beginPath();c.moveTo(0,h*y);c.lineTo(w,h*y);c.stroke();}for(let i=0;i<9;i++){c.beginPath();c.moveTo(w*i/8,h*.34);c.lineTo(w*i/8,h*.7);c.stroke();}
      c.fillStyle='#38465a';c.fillRect(0,h*.78,w,h*.1);c.fillStyle='#27b7ff';for(let i=0;i<16;i++)c.fillRect(w*i/16+12,h*.81,34,h*.04);}
    if(id==='heat'){c.fillStyle='#4a1512';c.fillRect(0,h*.74,w,h*.1);c.fillStyle='#ffc24a';c.fillRect(fx-30,h*.725,60,h*.13);c.fillStyle='#4a1512';c.fillRect(fx-16,h*.755,32,h*.07);
      c.strokeStyle='#7f1f1c';c.lineWidth=7;for(const d of[-1,1]){c.beginPath();c.moveTo(fx+d*120,0);c.lineTo(fx+d*105,h*.74);c.stroke();}c.beginPath();c.moveTo(fx,0);c.lineTo(fx,h*.74);c.stroke();
      for(const d of[-1,1]){c.fillStyle='#ff9b3d';c.fillRect(fx+d*180-26,h*.3,52,12);c.fillRect(fx+d*180-26,h*.36,52,12);}}
    if(id==='cat'){c.fillStyle='#fff1d6';c.beginPath();c.ellipse(fx,h*.66,112,h*.40,0,0,TAU);c.fill();c.strokeStyle='#2795a4';c.lineWidth=16;c.lineCap='round';for(const d of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(fx+d*150,h*(.36+i*.17));c.lineTo(fx+d*235,h*(.32+i*.17));c.stroke();}}
    if(id==='gold'){c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<8;i++){c.beginPath();c.moveTo(w*i/8,h);c.lineTo(w*i/8+40,h);c.lineTo(w*i/8+110,0);c.lineTo(w*i/8+70,0);c.fill();}}
    badge(c,fx+(id==='shark'||id==='cat'?0:26),h*.55,id==='heat'?44:60,rank);
  });}
function sleeveTex(id){const k='s'+id;if(texC[k])return texC[k];const s=JS[id];
  return texC[k]=canvasTex(256,128,(c,w,h)=>{c.fillStyle=s.b;c.fillRect(0,0,w,h);for(const u of[0,1]){c.fillStyle=s.t1;c.fillRect(u*w-26,0,52,h);c.fillStyle=s.t2;c.fillRect(u*w-11,0,22,h);}
    /* 소매 끝 (v=1 이 캔버스 위쪽) */c.fillStyle=s.t1;c.fillRect(0,0,w,h*.10);c.fillStyle=s.t2;c.fillRect(0,h*.10,w,h*.05);
    if(id==='robo'){c.strokeStyle='#7c8ea1';c.lineWidth=4;c.strokeRect(-4,h*.4,w+8,h*.3);}});}

/* ---------- 팔다리 조각 (한쪽만 만들고 반대쪽은 뒤집음) ---------- */
function handGeo(col){const m=new Mesher();m.add(sq(.15,.17,.085,.7,.8,16,12),col,{p:[0,-.13,0]});
  for(let i=0;i<4;i++)m.add(capsule([-.095+i*.065,-.24,.0],[-.105+i*.072,-.37-(i===1||i===2?.035:0),.025],.038,.034,8),col);
  m.add(capsule([-.11,-.08,.04],[-.2,-.19,.09],.044,.038,8),col);return m.geo();}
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
function build(suit,lv,rl){
  lv=lv||1;rl=rl||1;const rank=rl>=11?3:rl>=7?2:rl>=4?1:0,s=JS[suit],grow=1+.012*Math.min(12,rl-1);
  const root=new T.Group(),J={},extra=[],disp=[];
  const skin=toon({spec:.06}),cloth=toon({}),shiny=toon({spec:.75}),hairM=toon({rim:.5}),glassM=toon({spec:1,opacity:.45,caus:0,rim:1});
  const add=(p,g,mat,ow,o)=>{const x=solid(g,mat,ow==null?OW:ow);if(o){if(o.p)x.position.set(...o.p);if(o.r)x.rotation.set(...o.r);if(o.s)x.scale.setScalar(o.s);}p.add(x);return x;};
  const grp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g;};

  /* 몸통 */
  const tor=J.torso=grp(root);
  const full=suit!=='basic'&&suit!=='tube';
  const tg=gg('torso',()=>loft([{p:[0,-.10,0],a:.05,b:.04},{p:[0,-.09,0],a:.58,b:.40,e:.86},{p:[0,.10,0],a:.61,b:.43,e:.86},{p:[0,.55,0],a:.59,b:.43,e:.88},{p:[0,.95,.0],a:.62,b:.42,e:.9},{p:[0,1.24,0],a:.56,b:.36,e:.92},{p:[0,1.42,0],a:.34,b:.29},{p:[0,1.50,0],a:.24,b:.235}],36,4));
  add(tor,tg,toon({map:jerseyTex(suit,rank),vc:false,spec:suit==='robo'||suit==='gold'?.7:0}));
  /* 깃 */
  const col=gg('collar'+suit,()=>{const m=new Mesher();m.add(new T.TorusGeometry(.275,.052,10,28),s.t1,{p:[0,1.415,.02],r:[Math.PI/2-.12,0,0]});m.add(new T.TorusGeometry(.25,.034,8,28),s.t2,{p:[0,1.45,.02],r:[Math.PI/2-.12,0,0]});return m.geo();});add(tor,col,cloth,.02);
  const nk=add(tor,gg('neck',()=>new Mesher().add(capsule([0,-.16,0],[0,.14,.02],.19,.17,14),SKIN).geo()),skin,0);nk.position.y=1.52;

  /* 머리 */
  const neck=J.neck=grp(tor,0,1.52,0),head=J.head=grp(neck,0,.84,.05);head.scale.setScalar(.90);
  const hg=gg('head',()=>{const m=new Mesher();m.add(headGeo(),(x,y,z)=>y<-.72?SKIN_D:SKIN);
    for(const d of[-1,1]){m.add(sq(.10,.21,.15,1,1,16,12),SKIN,{p:[d*1.03,-.17,.02],r:[0,d*.45,d*-.12]});m.add(sq(.05,.12,.085,1,1,12,10),SKIN_D,{p:[d*1.085,-.17,.085],r:[0,d*.45,d*-.12]});}
    return m.geo();});
  add(head,hg,skin);add(head,gg('nose',()=>new Mesher().add(sph(.085,14,10),'#f3b487',{p:[0,-.285,.925],s:[1,.8,.75]}).geo()),skin,0);
  const fm=new T.MeshBasicMaterial({map:face('grin'),transparent:true,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});disp.push(fm);
  const fmesh=new T.Mesh(gg('face',faceGeo),fm);fmesh.renderOrder=2;head.add(fmesh);
  const hooded=suit==='shark'||suit==='cat',helm=suit==='heat'||suit==='robo';
  const hair=add(head,gg('hair',hairGeo),hairM);if(helm)hair.scale.set(.985,.90,.985);

  /* 팔 */
  const arm=side=>{const mir=grp(tor);mir.scale.x=side;const sh=grp(mir,.575,1.20,0),lo=grp(sh,0,-.56,0),ha=grp(lo,0,-.50,0);
    const sg=gg('sleeve',()=>loft([{p:[0,.16,0],a:.03,b:.03},{p:[0,.14,0],a:.14,b:.15},{p:[0,.02,0],a:.215,b:.215},{p:[.015,-.22,0],a:.225,b:.225},{p:[.02,-.46,0],a:.235,b:.23},{p:[.02,-.475,0],a:.20,b:.195}],20,4));
    add(sh,sg,toon({map:sleeveTex(suit),vc:false,spec:suit==='robo'?.7:0}));
    if(full){const c=suit==='robo'?'#dfe7ee':s.b;add(sh,gg('ua'+c,()=>new Mesher().add(capsule([0,-.3,0],[0,-.56,0],.15,.145,12),c).geo()),cloth);
      add(lo,gg('fa'+c+s.s,()=>{const m=new Mesher();m.add(capsule([0,0,0],[0,-.42,0],.145,.13,12),c);m.add(new T.TorusGeometry(.135,.045,8,18),s.t1,{p:[0,-.40,0],r:[Math.PI/2,0,0]});return m.geo();}),cloth);}
    else{add(sh,gg('ua',()=>new Mesher().add(capsule([0,-.3,0],[0,-.56,0],.135,.125,12),SKIN).geo()),skin);
      add(lo,gg('fa',()=>new Mesher().add(capsule([0,0,0],[0,-.44,0],.125,.10,12),SKIN).geo()),skin);}
    const hc=suit==='robo'?'#5d6f84':suit==='heat'?'#5a1a18':suit==='cat'?'#fff1d6':suit==='gold'?'#fff3d0':suit==='shark'?'#eaf4fa':SKIN;
    add(ha,gg('hand'+hc,()=>handGeo(hc)),skin,OW*.8);
    return{sh,lo,ha,mir};};
  J.L=arm(1);J.R=arm(-1);

  /* 다리 */
  const leg=side=>{const mir=grp(tor);mir.scale.x=side;const hp=grp(mir,.30,.02,0),kn=grp(hp,0,-.62*grow,0),an=grp(kn,0,-.52*grow,0);
    const cS=full?s.b:'#2a2e3b',cH=full?s.s:'#1d202a';
    add(hp,gg('short'+cS,()=>new Mesher().add(loft([{p:[0,.10,0],a:.03,b:.03},{p:[-.02,.09,0],a:.26,b:.30},{p:[0,-.12,0],a:.31,b:.35},{p:[.03,-.44,0],a:.31,b:.33},{p:[.03,-.52,0],a:.305,b:.325},{p:[.03,-.525,0],a:.2,b:.2}],20,4),(x,y)=>y<-.44?cH:cS).geo()),cloth);
    const lc=full?s.b:SKIN,lm=full?cloth:skin;
    add(hp,gg('th'+lc,()=>new Mesher().add(capsule([0,-.38,0],[0,-.62,0],.185,.17,12),lc).geo()),lm);
    add(kn,gg('sn'+lc,()=>{const m=new Mesher();m.add(capsule([0,0,0],[0,-.48,0],.17,.135,12),lc);if(full)m.add(sq(.13,.14,.09,.9,.9,12,10),s.s,{p:[0,.0,.12]});return m.geo();}),lm);
    const fc=suit==='heat'?['#7f1f1c','#ff8a3d']:suit==='robo'?['#38465a','#27b7ff']:suit==='shark'?['#47687f','#b9d6e6']:suit==='cat'?['#ffb45c','#fff1d6']:suit==='gold'?['#c37f0c','#fff0a0']:suit==='tube'?['#ff8a1f','#ffc14d']:['#22364f',['#2f9be6','#37c3ff','#46e0d0','#ffd54a'][rank]];
    const fin=add(an,gg('fin'+fc,()=>finGeo(fc[0],fc[1])),shiny);fin.rotation.x=0;
    const clog=add(an,gg('clog',clogGeo),shiny);clog.position.y=-.04;
    return{hp,kn,an,fin,clog};};
  J.l=leg(1);J.r=leg(-1);

  /* 산소통과 물안경, 스노클 */
  const gear=J.gear=grp(tor);
  const tk=suit==='gold'?['#ffe68a','#b3261e']:suit==='heat'?['#8c2a25','#ffb340']:suit==='robo'?['#38465a','#27b7ff']:['#c9d6e0','#ff7a3d'];
  add(gear,gg('tank'+tk,()=>{const m=new Mesher();m.add(capsule([0,.35,-.62],[0,1.05,-.62],.235,.235,18),(x,y)=>y>.98?tk[1]:tk[0]);
    m.add(new T.TorusGeometry(.245,.03,8,22),'#39424f',{p:[0,.5,-.62],r:[Math.PI/2,0,0]});m.add(new T.TorusGeometry(.245,.03,8,22),'#39424f',{p:[0,.9,-.62],r:[Math.PI/2,0,0]});
    m.add(new T.CylinderGeometry(.07,.09,.16,12),'#7c8794',{p:[0,1.33,-.62]});m.add(sph(.06,10,8),'#e23a3a',{p:[.12,1.36,-.62]});
    for(const d of[-1,1])m.add(tube([[d*.30,1.33,-.25],[d*.38,1.25,.18],[d*.40,.95,.415],[d*.42,.6,.42],[d*.46,.30,.20],[d*.35,.28,-.40]],.045,8,4),'#454e5c');
    m.add(tube([[.12,1.36,-.58],[.42,1.5,-.32],[.50,1.42,.05]],.035,7,4),'#39424f');return m.geo();}),shiny,.028);
  if(!helm&&!hooded){
    add(head,gg('gog',()=>{const m=new Mesher();const tilt=.72;
      for(const d of[-1,1]){m.add(new T.TorusGeometry(.225,.055,10,24),'#1f7fd1',{p:[d*.27,.90,.93],r:[-tilt,d*.22,0],s:[1.12,.92,1]});}
      m.add(sq(.09,.05,.06,.8,.8,10,8),'#1f7fd1',{p:[0,.89,.985]});
      const pts=[];for(let i=0;i<=22;i++){const a=lerp(.42,TAU-.42,i/22);const q=onHair(new T.Vector3(Math.sin(a),lerp(.80,.10,(1-Math.cos(a))/2)*.95,Math.cos(a)).normalize(),1.165);pts.push([q.x,q.y,q.z]);}m.add(tube(pts,.05,8,2),'#22364f');
      return m.geo();}),shiny,.022);
    const lens=gg('lens',()=>{const m=new Mesher();for(const d of[-1,1])m.add(sq(.23,.185,.075,1,1,18,12),'#9ff0ff',{p:[d*.27,.90,.92],r:[-.72,d*.22,0]});return m.geo();});
    head.add(new T.Mesh(lens,toon({spec:1.2,opacity:.72,caus:0,rim:1,emis:'#1b7fb8',ei:.35})));
    J.snork=add(head,gg('snork',()=>{const m=new Mesher();m.add(tube([[1.10,-.42,.36],[1.17,-.05,.22],[1.18,.5,.02],[1.12,1.10,-.16],[1.08,1.42,-.24]],.062,10,5),(x,y)=>y>1.2?'#ff6a3d':'#35c4d8');return m.geo();}),shiny,.024);
  }

  /* ---------- 수트별 장비 ---------- */
  if(suit==='tube'){
    const duck=J.duck=grp(tor,0,.18,0);
    add(duck,gg('duck',()=>{const m=new Mesher(),Y='#ffd21f';m.add(new T.TorusGeometry(.90,.33,18,40),(x,y,z)=>z<-.13?'#ffb300':Math.sin(Math.atan2(y,x)*6)>.72?'#fff':Y,{r:[Math.PI/2,0,0]});
      m.add(capsule([0,.12,1.02],[0,.42,1.14],.2,.2,14),Y);m.add(sph(.34,20,14),Y,{p:[0,.72,1.18]});m.add(sq(.2,.055,.17,.8,.9,16,10),'#ff8a1f',{p:[0,.64,1.52]});m.add(sq(.16,.04,.13,.8,.9,16,10),'#e06a00',{p:[0,.585,1.49]});
      for(const d of[-1,1]){m.add(sph(.075,12,10),'#1d1418',{p:[d*.2,.80,1.42]});m.add(sph(.028,8,6),'#fff',{p:[d*.19,.83,1.485]});m.add(sph(.07,10,8),'#ff9d7a',{p:[d*.27,.66,1.40],s:[1,.7,.5]});
        m.add(sq(.10,.17,.34,.9,.9,14,10),'#ffc400',{p:[d*1.18,.16,.25],r:[.25,d*.2,d*-.3]});}
      m.add(capsule([0,1.02,1.12],[.03,1.16,1.04],.05,.02,8),Y);m.add(sq(.16,.10,.24,.9,.9,12,8),'#ffc400',{p:[0,.22,-1.18],r:[-.5,0,0]});return m.geo();}),shiny,.045);
  }
  if(suit==='shark'||suit==='cat'){
    /* 후드: 얼굴만 내놓은 두건 */
    const sk=suit==='shark',C=sk?'#5f86a3':'#3fbfc9',C2=sk?'#eef6fb':'#fff1d6';hair.scale.set(.96,.87,.96);
    add(head,gg('hood'+suit,()=>{const m=new Mesher();
      const op=a=>{const c=Math.cos(a),sn=Math.sin(a);return .80+(sn>0?.02*sn:-.18*sn)+.10*Math.abs(c);};/* 얼굴 구멍 반경각 */
      const H=grid((u,v)=>{const a=u*TAU,th=lerp(op(a),Math.PI*.995,Math.pow(v,.8)),r=1.20+.05*Math.sin(Math.min(1,v*8)*Math.PI*.5)-(v<.03?.05:0);
        const d=new T.Vector3(Math.cos(a)*Math.sin(th),Math.sin(a)*Math.sin(th),Math.cos(th));const q=onHead(d,1);return[q.x*r*1.0,q.y*r*(q.y<0?.95:1.02),q.z*r];},48,24,true);
      m.add(fixOut(H),(x,y,z)=>sk&&y<-.62?C2:C);
      const rim=[];for(let i=0;i<=40;i++){const a=i/40*TAU,th=op(a);const d=new T.Vector3(Math.cos(a)*Math.sin(th),Math.sin(a)*Math.sin(th),Math.cos(th)),q=onHead(d,1.215);rim.push([q.x,q.y,q.z]);}
      m.add(tube(rim,.065,10,2),sk?'#eef6fb':'#fff1d6');
      if(sk){/* 이빨, 눈, 지느러미 */
        for(let i=0;i<13;i++){const a=lerp(.16,.84,i/12)*Math.PI,th=op(a)-.01,d=new T.Vector3(Math.cos(a)*Math.sin(th),Math.sin(a)*Math.sin(th),Math.cos(th)),q=onHead(d,1.21);m.add(new T.ConeGeometry(.075,.21,4),'#fff',{p:[q.x*.97,q.y-.08,q.z+.03],r:[Math.PI-.15,.7,0]});}
        for(const d of[-1,1]){m.add(sph(.15,16,12),'#fff',{p:[d*.80,.86,.46]});m.add(sph(.095,14,10),'#16202c',{p:[d*.86,.89,.55]});m.add(sph(.03,8,6),'#fff',{p:[d*.86,.95,.63]});m.add(sq(.20,.045,.06,.8,.8,10,8),'#47687f',{p:[d*.78,1.02,.50],r:[.2,0,d*.35]});
          for(let i=0;i<3;i++)m.add(tube([[d*1.16,-.02-i*.02,-.10-i*.14],[d*1.20,-.2,-.12-i*.14],[d*1.13,-.38,-.10-i*.14]],.022,6,3),'#3c596e');}
        m.add(loft([{p:[0,1.05,-.10],a:.09,b:.50,e:.9},{p:[0,1.45,-.32],a:.07,b:.34,e:.9},{p:[0,1.82,-.62],a:.045,b:.17},{p:[0,1.98,-.80],a:.01,b:.02}],14,5),'#47687f');
      }else{for(const d of[-1,1]){m.add(loft([{p:[d*.55,.92,.02],a:.34,b:.16},{p:[d*.72,1.30,.02],a:.22,b:.11},{p:[d*.84,1.66,.0],a:.03,b:.02}],14,5),C);m.add(loft([{p:[d*.57,.98,.12],a:.21,b:.08},{p:[d*.71,1.28,.10],a:.13,b:.06},{p:[d*.81,1.54,.07],a:.02,b:.02}],12,4),'#ff9fb8');}
        for(let i=-1;i<2;i++)m.add(tube([[i*.2,1.20,.42],[i*.22,1.27,.12],[i*.2,1.24,-.18]],.045,7,3),'#2795a4');}
      return m.geo();}),toon({spec:.18}));
    J.tail=grp(tor,0,.15,-.38);
    if(sk)add(J.tail,gg('stail',()=>{const m=new Mesher();m.add(loft([{p:[0,.05,.05],a:.3,b:.26},{p:[0,-.05,-.4],a:.2,b:.18},{p:[0,.02,-.8],a:.09,b:.09}],14,4),'#5f86a3');m.add(loft([{p:[0,0,-.72],a:.05,b:.12},{p:[0,.35,-1.0],a:.045,b:.17},{p:[0,.72,-1.25],a:.01,b:.02}],10,4),'#47687f');m.add(loft([{p:[0,0,-.72],a:.05,b:.12},{p:[0,-.25,-.95],a:.04,b:.13},{p:[0,-.46,-1.12],a:.01,b:.02}],10,4),'#47687f');return m.geo();}),cloth);
    else{add(J.tail,gg('ctail',()=>new Mesher().add(tube([[0,0,0],[0,-.1,-.45],[0,.15,-.85],[0,.65,-1.0],[0,1.05,-.85]],t=>.12*(1-.25*t),12,5),(x,y,z)=>y>.8?'#fff1d6':Math.sin((z*3-y*4)*3)>.5?'#2795a4':'#3fbfc9').geo()),cloth);
      add(tor,gg('bell',()=>{const m=new Mesher();m.add(new T.TorusGeometry(.32,.055,8,26),'#ff5d7d',{p:[0,1.40,.03],r:[Math.PI/2-.12,0,0]});m.add(sph(.12,16,12),'#ffd54a',{p:[0,1.30,.38]});m.add(new T.TorusGeometry(.12,.018,6,16),'#b87400',{p:[0,1.30,.38],r:[Math.PI/2,0,0]});return m.geo();}),shiny,.022);}
  }
  if(suit==='robo'){
    add(head,gg('rhelm',()=>{const m=new Mesher();const H=grid((u,v)=>{const a=u*TAU,f=Math.max(0,Math.cos(a)),th=v*lerp(2.05,1.02,smooth(.1,.7,Math.cos(a))),r=1.27;return[Math.sin(a)*Math.sin(th)*r,Math.cos(th)*r*1.0+.02,Math.cos(a)*Math.sin(th)*r];},48,20,true);
      m.add(fixOut(H),(x,y,z)=>Math.abs(x)<.16?'#27b7ff':(y<.05?'#a9b8c6':'#eef3f8'));
      for(const d of[-1,1]){m.add(new T.CylinderGeometry(.30,.33,.20,22),'#5d6f84',{p:[d*1.24,-.05,0],r:[0,0,Math.PI/2]});m.add(new T.CylinderGeometry(.17,.17,.26,18),'#27b7ff',{p:[d*1.27,-.05,0],r:[0,0,Math.PI/2]});}
      m.add(capsule([1.28,.1,-.05],[1.34,.95,-.15],.035,.025,8),'#5d6f84');m.add(sph(.09,12,10),'#ff4a4a',{p:[1.345,1.02,-.16]});return m.geo();}),shiny);
    head.add(new T.Mesh(gg('visor',()=>fixOut(grid((u,v)=>{const a=(u-.5)*2.35,b=(v-.5)*1.55+.0,r=1.235;return[Math.sin(a)*Math.cos(b)*r,Math.sin(b)*r,Math.cos(a)*Math.cos(b)*r];},24,18))),new T.MeshBasicMaterial({color:'#8fe4ff',transparent:true,opacity:.13,depthWrite:false})));
    add(tor,gg('rbody',()=>{const m=new Mesher();m.add(new T.TorusGeometry(.19,.05,10,24),'#38465a',{p:[0,.72,.42]});for(const d of[-1,1]){m.add(sq(.30,.20,.32,.7,.7,18,12),'#eef3f8',{p:[d*.68,1.30,0],r:[0,0,d*-.35]});m.add(sq(.05,.03,.2,.6,.6,8,6),'#27b7ff',{p:[d*.74,1.485,0],r:[0,0,d*-.35]});
      m.add(new T.CylinderGeometry(.13,.17,.34,16),'#38465a',{p:[d*.30,.18,-.60],r:[.25,0,0]});}return m.geo();}),shiny,.03);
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
      m.add(new T.TorusGeometry(.53,.05,8,36),'#ffe58a',{p:[0,1.13,-.10],r:[Math.PI/2-.16,0,0]});for(let i=0;i<5;i++){const a=i/5*TAU+Math.PI/2+.0;m.add(sph(.065,10,8),['#ff4a5e','#37c3ff'][i%2],{p:[Math.cos(a)*.56,1.18+Math.sin(a)*.09,-.10+Math.sin(a)*.55]});}return m.geo();}),shiny,.026);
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
  let curFace='grin',blinkT=2,mode='stand',spin=0,spinV=0;
  const api={root,J,suit,lv,rl,
    setFace(n){if(n!==curFace){curFace=n;fm.map=face(n);}},
    getFace(){return curFace;},
    dim(v){fm.color.setScalar(v);},
    fins(on){for(const k of['l','r']){J[k].fin.visible=on;J[k].clog.visible=!on;}gear.visible=on;if(J.snork)J.snork.visible=on;},
    /* 튕기기 회전 */
    twirl(){spinV=TAU;spin=0;},
    /* pose: name, t, dt, o:{steer,-1~1, speed} */
    pose(name,t,dt,o){
      o=o||{};const k=o.snap?1:1-Math.exp(-dt*(o.rate||10)),st=o.steer||0,S=Math.sin,C=Math.cos;mode=name;
      for(const f of extra)f(t);
      if(J.tail)J.tail.rotation.set(.2*S(t*2.3),.45*S(t*3.1),0);
      if(J.core)J.core.scale.setScalar(1+.12*S(t*6));
      let hx=0,hy=0,hz=0,free=true;
      if(name==='stand'){
        const b=S(t*2.2);basis(0,1,0,0,0,-1,rootQ);tor.position.y=.015*b;
        set(J.L.sh,.05+.05*b,0,.20+.03*b,k);set(J.R.sh,.05-.05*b,0,.20+.03*b,k);set(J.L.lo,-.22,0,0,k);set(J.R.lo,-.22,0,0,k);set(J.L.ha,0,0,0,k);set(J.R.ha,0,0,0,k);
        for(const q of[J.l,J.r]){set(q.hp,0,0,.06,k);set(q.kn,0,0,0,k);set(q.an,0,.18,0,k);}
        hx=.02*b;hy=.18*S(t*.7);hz=.04*S(t*1.1);
      }else if(name==='ready'){/* 점프 직전: 무릎 굽혔다 폈다 */
        const b=.5+.5*S(t*7.4);basis(0,1,.10+.06*b,0,0,-1,rootQ);tor.position.y=-.14*b;
        set(J.L.sh,.7-.5*b,0,.35,k);set(J.R.sh,.7-.5*b,0,.35,k);set(J.L.lo,-.7,0,0,k);set(J.R.lo,-.7,0,0,k);
        for(const q of[J.l,J.r]){set(q.hp,-.55*b-.1,0,.05,k);set(q.kn,.95*b+.15,0,0,k);set(q.an,-.40*b,.15,0,k);}hx=-.1;
      }else if(name==='fly'){/* 두 팔 벌려 슈퍼맨 점프 */
        basis(o.ax||0,o.ay==null?.35:o.ay,o.az==null?.9:o.az,0,1,0,rootQ);tor.position.y=0;
        set(J.L.sh,0,0,2.45+.08*S(t*9),k);set(J.R.sh,0,0,2.45-.08*S(t*9),k);set(J.L.lo,-.1,0,0,k);set(J.R.lo,-.1,0,0,k);
        for(const [q,s] of[[J.l,1],[J.r,-1]]){set(q.hp,.12*s*S(t*8),0,.12,k);set(q.kn,.35+.25*s*S(t*8),0,0,k);set(q.an,.7,0,0,k);}
        free=false;lookQ(o.fx||0,o.fy||0,o.fz==null?1:o.fz,o.roll||0,headQ);
      }else if(name==='dive'||name==='boss'){
        /* 머리가 아래, 오리발이 위. 얼굴은 화면을 봄 */
        const sw=o.sway==null?S(t*.8)*.10:o.sway,lean=clamp(st*.85+(o.side||.55)+sw,-1.05,1.05);
        basis(lean*.95,-.80,.46,0,1,.25,rootQ);tor.position.y=.04*S(t*3);
        const c=(t*(o.speed||1)*.62)%1,re=smooth(0,.38,c)*(1-smooth(.62,1,c));/* 0 앞으로 쭉, 1 뒤로 저음 */
        const az=lerp(2.75,1.05,re),ax=lerp(-.25,-.55,re);
        set(J.L.sh,ax,0,az,k);set(J.R.sh,ax,0,az,k);set(J.L.lo,lerp(-.10,-.75,Math.sin(re*Math.PI)),0,0,k);set(J.R.lo,lerp(-.10,-.75,Math.sin(re*Math.PI)),0,0,k);
        set(J.L.ha,-.1,0,.1,k);set(J.R.ha,-.1,0,.1,k);
        const f=t*(o.speed||1)*7.2;for(const [q,s] of[[J.l,1],[J.r,-1]]){const a=s*S(f);set(q.hp,.05+.34*a,0,.12,k);set(q.kn,.28+.26*s*S(f-.9),0,0,k);set(q.an,.62+.42*s*S(f-1.7),0,0,k);}
        free=false;lookQ(st*.30+lean*.10,-.08+.03*S(t*2),1,-lean*.24-st*.10,headQ);
      }else if(name==='spin'){
        basis(st*.4,-.5,.8,0,1,.2,rootQ);set(J.L.sh,0,0,1.57,k);set(J.R.sh,0,0,1.57,k);set(J.L.lo,-.2,0,0,k);set(J.R.lo,-.2,0,0,k);
        for(const q of[J.l,J.r]){set(q.hp,-.5,0,.35,k);set(q.kn,1.2,0,0,k);set(q.an,.5,0,0,k);}free=false;lookQ(st*.2,-.1,1,0,headQ);
      }else if(name==='hurt'){
        basis(.35,-.35,.8,0,1,.2,rootQ);set(J.L.sh,.2,0,1.9+.4*S(t*18),k);set(J.R.sh,.2,0,1.9-.4*S(t*18),k);set(J.L.lo,-.9,0,0,k);set(J.R.lo,-.9,0,0,k);
        for(const [q,s] of[[J.l,1],[J.r,-1]]){set(q.hp,-.4+.4*s*S(t*16),0,.5,k);set(q.kn,.9,0,0,k);set(q.an,.3,0,0,k);}free=false;lookQ(.15*S(t*20),-.05,1,.25*S(t*13),headQ);
      }else if(name==='win'){
        const b=Math.abs(S(t*5));basis(0,1,0,0,0,-1,rootQ);tor.position.y=.28*b;
        set(J.L.sh,-.2,0,2.6+.2*S(t*10),k);set(J.R.sh,-.2,0,2.6-.2*S(t*10),k);set(J.L.lo,-.35,0,0,k);set(J.R.lo,-.35,0,0,k);
        for(const q of[J.l,J.r]){set(q.hp,-.15-.35*(1-b),0,.14,k);set(q.kn,.2+.6*(1-b),0,0,k);set(q.an,-.2*(1-b),.1,0,k);}hz=.12*S(t*5);hx=-.12;
      }else if(name==='sink'){/* 꼬르륵 */
        basis(.5*S(t),.9,.3,0,0,-1,rootQ);for(const a of[J.L,J.R]){set(a.sh,-.3,0,1.9+.15*S(t*3),k);set(a.lo,-.5,0,0,k);}
        for(const [q,s] of[[J.l,1],[J.r,-1]]){set(q.hp,-.3+.15*s*S(t*3),0,.2,k);set(q.kn,.5,0,0,k);set(q.an,.4,0,0,k);}hz=.2*S(t*2);
      }
      root.quaternion.slerp(rootQ,o.snap?1:1-Math.exp(-dt*(o.rq||9)));
      if(spinV>0){const d=Math.min(spinV,dt*24);spinV-=d;spin+=d;}else spin=0;
      if(J.capeOn)J.cape.rotation.x=(name==='stand'||name==='ready'||name==='win')?.12:.55+.15*S(t*4);
      if(free){set(neck,hx,hy,hz,k);head.quaternion.slerp(_q.identity(),k);}
      else{/* 목 관절을 월드 방향으로 */root.updateWorldMatrix(true,false);
        const pq=new T.Quaternion();tor.getWorldQuaternion(pq);const par=new T.Quaternion();if(root.parent)root.parent.getWorldQuaternion(par);
        _q.copy(pq).invert().multiply(par).multiply(headQ);neck.quaternion.slerp(_q,o.snap?1:1-Math.exp(-dt*14));head.quaternion.slerp(new T.Quaternion(),k);}
      tor.rotation.y=spin;nk.scale.setScalar(free?1:.72);nk.position.y=free?1.52:1.44;
      blinkT-=dt;if(curFace==='grin'&&blinkT<0){fm.map=face('blink');if(blinkT<-.12){blinkT=2+Math.random()*3;fm.map=face('grin');}}
    },
    dispose(){for(const m of disp)m.dispose();}
  };
  api.fins(false);return api;
}
window.Rabin={build,face,JS};
})();
