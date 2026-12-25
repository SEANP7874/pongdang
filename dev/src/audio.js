/* audio.js : 외부 파일 없이 만드는 배경음악 4곡과 효과음 */
(function(){
"use strict";
let AC=null,M=null,B=null,E=null,LP=null,tim=null,next=0,st=0,cur='isle',want='isle';
const N=n=>440*Math.pow(2,(n-69)/12);
function init(){if(AC){if(AC.state==='suspended')AC.resume();return;}try{AC=new(window.AudioContext||window.webkitAudioContext)();M=AC.createGain();M.gain.value=PD.SAVE.sound?.8:0;
  const cp=AC.createDynamicsCompressor();M.connect(cp);cp.connect(AC.destination);LP=AC.createBiquadFilter();LP.type='lowpass';LP.frequency.value=9000;B=AC.createGain();B.gain.value=.30;B.connect(LP);LP.connect(M);E=AC.createGain();E.gain.value=.85;E.connect(M);
  next=AC.currentTime+.1;tim=setInterval(sched,40);}catch(e){}}
function osc(f,t,d,ty,v,dst,f2,at){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+(at||.008));g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(dst);o.start(t);o.stop(t+d+.03);}
let nb=null;function nz(t,d,v,dst,fr,ty,q){if(!nb){nb=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;}const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=nb;s.loop=true;f.type=ty||'bandpass';f.frequency.value=fr||2000;f.Q.value=q||1;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(dst);s.start(t,Math.random()*.5);s.stop(t+d+.02);return f;}
/* 코드 진행(루트, 종류)과 멜로디(8분음표, - 는 쉼) */
const SONG={
  isle:{bpm:108,ch:[[60,0],[67,0],[69,1],[65,0]],mel:'76 79 84 83 79 - 76 - | 74 79 83 81 79 - 74 - | 76 81 84 83 81 - 76 - | 77 81 84 81 79 77 76 74',lead:'triangle',v:.20,drum:1},
  day:{bpm:126,ch:[[60,0],[65,0],[69,1],[67,0]],mel:'84 - 79 76 79 - 84 86 | 88 - 84 81 84 - 81 - | 88 86 84 81 84 - 88 - | 86 - 83 79 83 86 91 -',lead:'square',v:.095,drum:2},
  night:{bpm:134,ch:[[57,1],[53,0],[55,0],[52,0]],mel:'69 - 72 76 - 75 76 - | 77 - 76 72 - 69 72 - | 74 - 71 74 - 79 77 74 | 76 - 75 76 80 - 83 -',lead:'sawtooth',v:.06,drum:3},
  boss:{bpm:152,ch:[[50,1],[50,1],[53,0],[48,0]],mel:'74 74 77 74 80 79 77 74 | 72 74 77 79 80 79 77 74 | 77 81 84 81 84 86 84 81 | 79 76 79 84 82 79 76 72',lead:'sawtooth',v:.07,drum:4}};
for(const k in SONG){const s=SONG[k];s.m=s.mel.split('|').map(b=>{const a=Array(16).fill(0);b.trim().split(/\s+/).forEach((q,i)=>{a[i*2]=q==='-'?0:+q;});return a;});}
function sched(){if(!AC||!PD.SAVE.sound)return;if(next<AC.currentTime)next=AC.currentTime+.05;
  while(next<AC.currentTime+.14){if(st%16===0&&want!==cur){cur=want;st=0;}if(cur==='off'){next+=.1;continue;}const s=SONG[cur],b=60/s.bpm/4,i=st%16,bar=Math.floor(st/16)%4,[r,mi]=s.ch[bar],t=next,tri=[0,mi?3:4,7,12];
    const m=s.m[bar][i];if(m){osc(N(m),t,b*2.6,s.lead,s.v,B);osc(N(m),t+b*1.5,b*1.6,s.lead,s.v*.28,B);if(s.lead!=='triangle')osc(N(m)*1.004,t,b*2.4,'triangle',s.v*1.1,B);}
    if(i%2===0)osc(N(r+12+tri[(i/2)%4]),t,b*1.5,'triangle',.075,B);
    if(cur==='boss'?i%2===0:(i%8===0||i%8===3||i%8===6))osc(N(r-12+(i%8===6?7:0)),t,b*(cur==='boss'?1.5:2.4),'triangle',.30,B);
    if(i===0)for(const k of tri.slice(0,3))osc(N(r+k),t,b*13,'sine',.055,B,null,.12);
    const d=s.drum;if(i%8===0||(d>=3&&i%8===6)||(d===4&&i%4===0)){osc(130,t,.13,'sine',.42,B,42);}if(d>1&&i%8===4)nz(t,.12,.20,B,1900,'bandpass',.8);if(d>1&&i%(d>=3?1:2)===0)nz(t,.028,i%4===2?.085:.045,B,8200,'highpass');
    st++;next+=b;}}
const e=f=>(...a)=>{if(!AC||!PD.SAVE.sound)return;try{f(AC.currentTime,...a);}catch(x){}};
const seq=(t,n,d,ty,v,g)=>n.forEach((k,i)=>osc(N(k),t+i*g,d,ty,v,E));
const A={init,
  music(k){want=k;},setSound(on){PD.SAVE.sound=on;init();if(M)M.gain.value=on?.8:0;PD.persist();},
  muffle(v){if(LP)LP.frequency.setTargetAtTime(v?650:9000,AC.currentTime,.1);},
  tap:e(t=>osc(660,t,.07,'triangle',.22,E,920)),deny:e(t=>osc(190,t,.18,'square',.10,E,120)),
  coin:e((t,k)=>{const n=83+Math.min(12,(k||0)%13);osc(N(n),t,.07,'square',.07,E);osc(N(n+5),t+.055,.17,'square',.07,E);}),
  gem:e(t=>seq(t,[84,88,91,96],.22,'triangle',.17,.055)),bub:e(t=>{osc(320,t,.16,'sine',.30,E,980);osc(520,t+.09,.16,'sine',.22,E,1500);}),ice:e(t=>{seq(t,[96,91,98],.25,'sine',.13,.05);nz(t,.18,.09,E,7000,'highpass');}),
  heart:e(t=>seq(t,[72,76,79,84],.22,'triangle',.20,.08)),star:e(t=>seq(t,[72,79,76,84,79,88],.16,'square',.10,.06)),chest:e(t=>seq(t,[67,72,76,79,84,88],.20,'triangle',.18,.065)),
  hurt:e(t=>{osc(300,t,.28,'sawtooth',.20,E,70);nz(t,.18,.26,E,700,'lowpass');}),swing:e(t=>{const f=nz(t,.16,.20,E,900,'bandpass',1.5);f.frequency.exponentialRampToValueAtTime(3800,t+.14);}),
  parry:e(t=>{osc(1240,t,.10,'square',.15,E,1900);osc(2480,t+.02,.26,'sine',.16,E);nz(t,.09,.30,E,3600,'bandpass',.7);osc(150,t,.12,'sine',.45,E,60);}),kill:e(t=>{nz(t,.12,.20,E,1300,'bandpass');osc(480,t,.14,'triangle',.20,E,140);}),turn:e(t=>{const f=nz(t,.13,.085,E,700,'bandpass',1.2);f.frequency.exponentialRampToValueAtTime(1700,t+.09);}),near:e(t=>osc(1250,t,.09,'sine',.10,E,1750)),
  ready:e(t=>{seq(t,[79,84,91],.18,'triangle',.22,.06);osc(520,t,.22,'sine',.18,E,1240);}),
  warn:e(t=>{for(let i=0;i<2;i++)osc(880,t+i*.14,.09,'square',.12,E);}),dash:e(t=>{const f=nz(t,.45,.30,E,400,'bandpass',.8);f.frequency.exponentialRampToValueAtTime(1900,t+.2);}),
  shield:e(t=>{osc(700,t,.25,'sine',.28,E,240);nz(t,.18,.14,E,3000,'highpass');}),shieldup:e(t=>seq(t,[76,83],.18,'sine',.17,.08)),
  fever:e(t=>seq(t,[72,76,79,84,79,84,88,91],.20,'square',.11,.055)),low:e(t=>{osc(520,t,.12,'square',.08,E);osc(440,t+.16,.16,'square',.08,E);}),
  jump:e(t=>{osc(260,t,.30,'square',.10,E,820);osc(130,t,.18,'triangle',.25,E,260);}),splash:e(t=>{const f=nz(t,.95,.62,E,2600,'lowpass');f.frequency.exponentialRampToValueAtTime(260,t+.85);osc(170,t,.45,'sine',.50,E,46);for(let i=0;i<7;i++)osc(400+i*90,t+.22+i*.07,.12,'sine',.11,E,900+i*130);}),
  perfect:e(t=>seq(t,[79,83,86,91,95],.26,'triangle',.20,.06)),good:e(t=>seq(t,[76,79,84],.20,'triangle',.18,.07)),
  goal:e(t=>{seq(t,[72,72,72,76,79,76,79,84],.24,'square',.10,.105);seq(t,[60,60,60,64,67,64,67,72],.26,'triangle',.20,.105);}),over:e(t=>seq(t,[67,65,63,60,55],.34,'triangle',.20,.17)),
  buy:e(t=>{seq(t,[84,88,91],.13,'square',.10,.06);nz(t+.16,.09,.12,E,6500,'highpass');}),lvup:e(t=>seq(t,[72,76,79,84,88,91],.26,'triangle',.20,.075)),
  roar:e(t=>{osc(110,t,1.5,'sawtooth',.34,E,46);osc(116,t,1.5,'sawtooth',.28,E,42);const f=nz(t,1.5,.42,E,500,'lowpass');f.frequency.setValueAtTime(900,t);}),slam:e(t=>{osc(130,t,.42,'sine',.62,E,34);nz(t,.40,.42,E,900,'lowpass');}),ink:e(t=>{osc(330,t,.20,'sawtooth',.13,E,95);nz(t,.13,.20,E,1000,'lowpass');}),bosshit:e(t=>{osc(230,t,.32,'square',.17,E,75);nz(t,.18,.32,E,1500,'bandpass');}),night:e(t=>seq(t,[64,63,60,56],.36,'sawtooth',.085,.14)),
};
window.Snd=A;
})();
