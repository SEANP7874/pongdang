/* 아이콘, 로고, 공유 그림을 그리는 공용 도구 (sheet2.html 위에서 실행) */
window.ART=(()=>{const T=THREE,{Mesher,toon,sph,tube,loft,capsule,smooth,lerp,TAU}=G3;
/* 투명 배경으로 렌더해서 캔버스로 돌려줌 */
function shoot(build,o){const S=o.size||[1024,1024],q=o.ss||2,s=new T.Scene();const h=new T.HemisphereLight(o.sky||'#fffaf2',o.gnd||'#a9cde4',o.hi||1.55),d=new T.DirectionalLight(o.sun||'#fff3da',o.di||2.05);d.position.set(...(o.dir||[3.2,7,8]));s.add(h,d);G3.U.uCaus.value=o.caus||0;G3.U.uT.value=1.2;
  const c=new T.PerspectiveCamera(o.fov||24,S[0]/S[1],.1,200);c.position.set(...o.cam);c.lookAt(...o.at);const upd=build(s,c);if(upd)upd();s.updateMatrixWorld(true);
  const rd=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rd.setPixelRatio(1);rd.setSize(S[0]*q,S[1]*q);rd.setClearColor(0,0);rd.render(s,c);const k=document.createElement('canvas');k.width=S[0];k.height=S[1];const x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(rd.domElement,0,0,S[0],S[1]);rd.dispose();rd.forceContextLoss();return k;}
/* 스티커처럼 바깥 테두리 두르기 */
function sticker(img,r,col){const k=document.createElement('canvas');k.width=img.width;k.height=img.height;const x=k.getContext('2d');for(let i=0;i<72;i++){const a=i/72*TAU;x.drawImage(img,Math.cos(a)*r,Math.sin(a)*r);}for(let i=0;i<36;i++){const a=i/36*TAU;x.drawImage(img,Math.cos(a)*r*.55,Math.sin(a)*r*.55);}x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,k.width,k.height);return k;}
/* 줄무늬 튜브: 조각을 따로 만들어 경계가 또렷함. 접합선과 바람 구멍까지 */
function ringTube(R,r,c1,c2,n,o){o=o||{};n=(n||4)*2;const m=new Mesher(),a=TAU/n;for(let i=0;i<n;i++)m.add(new T.TorusGeometry(R,r,48,28,a*1.001),i%2?c2:c1,{r:[0,0,i*a]});
  const g=new T.Group();g.add(new T.Mesh(m.geo(),toon({soft:1,spec:.55,shin:70,rim:.30,rimc:[1,1,1]})));if(o.seam!==0){const q=new Mesher();q.add(new T.TorusGeometry(R,r*1.004,48,160),'#ffffff');}return g;}
const water=(col)=>toon({color:col||'#e9fbff',soft:1,spec:1.1,shin:40,rim:.9});
function drop(p,s,d,col){/* 물방울: 끝이 뾰족한 방울 */const g=new Mesher();g.add(loft([{p:[0,-1,0],a:.05},{p:[0,-.82,0],a:.52},{p:[0,-.35,0],a:.92},{p:[0,.15,0],a:.80},{p:[0,.75,0],a:.40},{p:[0,1.35,0],a:.03}],24,6),'#ffffff');const m=new T.Mesh(g.geo(),water(col));m.scale.setScalar(s);m.position.set(...p);if(d){m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d).normalize().negate());}return m;}
function rays(x,w,h,cx,cy,c1,c2,n){x.fillStyle=c1;x.fillRect(0,0,w,h);x.fillStyle=c2;const R=Math.hypot(w,h);for(let i=0;i<n;i++){const a=i/n*TAU,b=a+TAU/n*.5;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);x.lineTo(cx+Math.cos(b)*R,cy+Math.sin(b)*R);x.fill();}}
/* 만화풍 물보라: 넓은 뿌리에서 휘어 올라가 뾰족하게 끝나는 물줄기. [뿌리x, 뿌리y, 폭, 높이, 휘는 정도] */
function splash(x,L,o){o=o||{};for(const[bx,by,w,len,bd]of L){const tx=bx+bd,ty=by-len,g=x.createLinearGradient(0,by,0,ty);g.addColorStop(0,o.c0||'#6fcdf6');g.addColorStop(.55,o.c1||'#d9f4ff');g.addColorStop(1,'#ffffff');
    x.beginPath();x.moveTo(bx-w,by);x.bezierCurveTo(bx-w*.55,by-len*.35,bx-w*.10+bd*.15,by-len*.72,tx,ty);x.bezierCurveTo(bx+w*.30+bd*.35,by-len*.66,bx+w*.62,by-len*.30,bx+w*1.05,by);x.closePath();x.fillStyle=g;x.lineJoin='round';x.strokeStyle='#ffffff';x.lineWidth=o.lw||10;x.stroke();x.fill();}}
/* 몽글몽글한 물거품 더미: 원들의 합집합. [x,y,r] */
function foam(x,L){const all=(gr,f)=>{x.beginPath();for(const[a,b,r]of L){x.moveTo(a+r+gr,b);x.arc(a,b,r+gr,0,TAU);}x.fillStyle=f;x.fill();};const T0=Math.min(...L.map(q=>q[1]-q[2])),B=Math.max(...L.map(q=>q[1]+q[2]));
  all(0,'#ffffff');x.save();x.beginPath();for(const[a,b,r]of L){x.moveTo(a+r,b);x.arc(a,b,r,0,TAU);}x.clip();for(const[a,b,r]of L){const g=x.createRadialGradient(a-r*.25,b-r*.35,r*.35,a,b,r*1.05);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.62,'rgba(246,253,255,.9)');g.addColorStop(1,'rgba(150,218,248,.75)');x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();}const g=x.createLinearGradient(0,T0,0,B);g.addColorStop(.35,'rgba(120,205,245,0)');g.addColorStop(1,'rgba(90,188,240,.65)');x.fillStyle=g;x.fillRect(0,T0,x.canvas.width,B-T0);x.restore();}
function bead(x,a,b,r){const g=x.createRadialGradient(a-r*.3,b-r*.35,r*.1,a,b,r);g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#dff6ff');g.addColorStop(1,'#8fdcff');x.fillStyle=g;x.beginPath();x.arc(a,b,r,0,TAU);x.fill();}
return{foam,splash,bead,shoot,sticker,ringTube,drop,water,rays};})();
