const fs=require('fs');const logo='data:image/png;base64,'+fs.readFileSync(__dirname+'/logo_900.png').toString('base64');
require('./run.js')(['stage.js','icon.js'],async(p,save)=>{
/* 로딩 화면: 튜브 낀 라빈 (투명) */await save(`(()=>{const f=iconFig({arms:'up',view:{cam:[0,2.55,10.6],at:[0,1.80,0],fov:22.5}});const k=document.createElement('canvas');k.width=k.height=440;const x=k.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(ART.sticker(f,13,'#ffffff'),0,0,440,440);x.drawImage(f,0,0,440,440);return k;})()`,'boot.webp','image/webp',.86);
await p.evaluate(u=>new Promise(r=>{const i=new Image();i.onload=()=>{window.LOGO=i;r();};i.src=u;}),logo);
/* 링크 공유 그림 1200x630 */await save(`(()=>{const W=1200,H=630,k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d');ART.rays(x,W,H,860,300,'#7fdcff','#96e6ff',18);let g=x.createRadialGradient(860,290,40,860,290,560);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);
 const wave=(y,a,ph,c1,c2,ln)=>{const f=u=>y+a*Math.sin(u*TAU*1.6+ph)+a*.4*Math.sin(u*TAU*3.3+ph*2);x.beginPath();x.moveTo(-10,H+10);for(let i=0;i<=100;i++)x.lineTo(i/100*(W+20)-10,f(i/100));x.lineTo(W+10,H+10);x.closePath();const q=x.createLinearGradient(0,y-a,0,H);q.addColorStop(0,c1);q.addColorStop(1,c2);x.fillStyle=q;x.fill();if(ln){x.strokeStyle='#fff';x.lineWidth=ln;x.beginPath();for(let i=0;i<=100;i++)x.lineTo(i/100*(W+20)-10,f(i/100));x.stroke();}};const TAU=G3.TAU;
 wave(462,14,.6,'#4cc0f2','#1479c4');
 const f=iconFig({arms:'up',view:{cam:[0,2.55,10.6],at:[0,1.95,0],fov:21.5}});const s=600,X=570,Y=22;
 ART.foam(x,[[600,520,62],[668,500,44],[560,470,34],[1128,520,66],[1060,498,46],[1172,462,36],[1100,452,24]]);for(const[a,b,r]of[[640,300,15],[606,232,9],[676,366,10],[1120,286,16],[1160,214,9],[1082,360,10],[60,120,12],[92,72,7],[540,96,9]])ART.bead(x,a,b,r);
 x.drawImage(ART.sticker(f,18,'#ffffff'),X,Y,s,s);x.drawImage(f,X,Y,s,s);wave(548,13,2.3,'#1f9fe6','#0b4fa8',11);
 const L=window.LOGO,lw=548,lh=lw*L.height/L.width;x.drawImage(L,52,118,lw,lh);
 x.font='44px JuaX';x.textAlign='center';x.lineJoin='round';const tx=52+lw/2-8,ty=118+lh+66;x.fillStyle='#051766';const tw=x.measureText('라빈의 3000m 다이빙').width+64;x.beginPath();x.roundRect(tx-tw/2,ty-46,tw,66,33);x.fill();x.fillStyle='#ffffff';x.fillText('라빈의 3000m 다이빙',tx,ty+3);return k;})()`,'og.jpg','image/jpeg',.88);
await save(`iconArt({bg:'sun',stick:19,arms:'hold'})`,'icon_any.png');await save(`iconArt({bg:'sun',stick:17,arms:'hold',wy:.80,view:{fov:24.2,at:[0,2.02,0]}})`,'icon_mask.png');});
