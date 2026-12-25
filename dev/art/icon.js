(()=>{const T=THREE,{smooth,lerp,TAU,sph}=G3;
/* 라빈이 튜브를 끼고 물에 퐁당 */
window.iconFig=(o)=>ART.shoot((s)=>{const r=Rabin.build('basic',1,1);r.setFace(o.face||'joy');for(let i=0;i<3;i++)r.pose('stand',0,.016,{snap:true});const J=r.J;
  J.neck.rotation.set(.03,-.06,.09);
  if(o.arms==='up'){for(const[q,d]of[[J.L,1],[J.R,-1]]){q.sh.rotation.set(-.35,0,2.0+(d>0?.10:-.02));q.lo.rotation.set(-.10,0,.45);}}
  else{for(const q of[J.L,J.R]){q.sh.rotation.set(-.62,-.10,.92);q.lo.rotation.set(-.70,0,-.42);q.ha.rotation.set(.35,0,0);}}
  r.root.updateMatrixWorld(true);r.pose&&0;s.add(r.root);
  const t=ART.ringTube(1.30,.43,o.c1||'#f8453f',o.c2||'#eef6fc',4);t.rotation.set(Math.PI/2+.13,0,.42);t.position.set(0,.62,.06);s.add(t);
 },Object.assign({cam:[0,2.72,10.4],at:[0,2.16,0],fov:19.4,caus:0,hi:1.55,di:1.9},o.view||{}));
window.iconArt=(o)=>{const W=1024,k=document.createElement('canvas');k.width=k.height=W;const x=k.getContext('2d');const f=iconFig(o);
  if(o.bg==='sun'){ART.rays(x,W,W,W*.5,W*.52,'#ffd23d','#ffc21f',14);}
  else if(o.bg==='sky'){ART.rays(x,W,W,W*.5,W*.52,'#7fe0ff','#97e8ff',14);}
  else{ART.rays(x,W,W,W*.5,W*.52,'#22a7ea','#35b4f2',14);}
  let g=x.createRadialGradient(W*.5,W*.46,60,W*.5,W*.46,W*.62);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,W);
  const wave=(y,a,ph,c1,c2)=>{x.beginPath();x.moveTo(-10,W+10);for(let i=0;i<=80;i++){const u=i/80;x.lineTo(u*W*1.02-10,y+a*Math.sin(u*TAU*1.5+ph)+a*.4*Math.sin(u*TAU*3.1+ph*2));}x.lineTo(W+10,W+10);x.closePath();const q=x.createLinearGradient(0,y-a,0,W);q.addColorStop(0,c1);q.addColorStop(1,c2);x.fillStyle=q;x.fill();};
  const Y=o.wy||.80;wave(W*(Y-.045),16,.4,'#5cc8f5','#1479c4');
  if(o.spl!==0){for(const d of[-1,1]){const k=d<0?1:1.06;ART.foam(x,[[.49,.80,.095],[.40,.79,.070],[.475,.675*(2-k),.058],[.335,.815,.055],[.425,.715*(2-k),.040],[.50,.585*(2-k),.036]].map(q=>[W*(.5+d*q[0]),W*q[1],W*q[2]*k]));}
    for(const[a,b,r]of[[.075,.470,.022],[.135,.395,.014],[.050,.330,.017],[.110,.255,.011],[.920,.440,.024],[.868,.350,.014],[.955,.300,.018],[.900,.215,.011]])ART.bead(x,W*a,W*b,W*r);}
  if(o.stick)x.drawImage(ART.sticker(f,o.stick,'#ffffff'),0,0);x.drawImage(f,0,0);
  /* 앞 물결과 거품 */wave(W*(Y+.085),14,2.3,'#1f9fe6','#0b4fa8');x.save();x.globalAlpha=.95;x.strokeStyle='#fff';x.lineWidth=15;x.lineCap='round';x.beginPath();for(let i=0;i<=80;i++){const u=i/80,q=W*(Y+.085)+14*Math.sin(u*TAU*1.5+2.3)+14*.4*Math.sin(u*TAU*3.1+4.6);i?x.lineTo(u*W*1.02-10,q):x.moveTo(u*W*1.02-10,q);}x.stroke();x.restore();
  return k;};})();
