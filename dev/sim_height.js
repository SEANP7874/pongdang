/* 위아래 이동을 넣은 뒤의 난이도: 가만히, 항상 맨 위, 가운데 아래, 항상 맨 아래, 상황에 따라 */
const{play,BOT,newSave,shop,PD}=require('./sim.js');const N=+process.argv[2]||60,C=PD.Core;
const step0=C.step;let mode=null;C.step=(G,dt,inp)=>{if(mode){inp.ty=mode(G,dt);}return step0(G,dt,inp);};
const M={'가만히':null,'맨 위':()=>-C.UP,'중간 아래':()=>3,'맨 아래':()=>C.DOWN,'왔다갔다':G=>{G._q=(G._q||0);const w=Math.floor(G.t/1.3);if(w!==G._w){G._w=w;G._y=-C.UP+Math.random()*(C.UP+C.DOWN);}return G._y;}};
for(const k of['kid','mid'])for(const m in M){const R=[];for(let s=0;s<10;s++){let ok=0,T=0,o2=0,h=0;for(let c=0;c<N;c++){const S=newSave();S.xp=[0,450,900,1400,1900,2400,2900,3400,4000,4600][s];S.coins=300+s*260;S.gems=s*18;S.stageUnlocked=s+1;shop(S,s);mode=M[m];const r=play({save:S,stage:s},BOT[k],c*977+s*31+7);mode=null;const z=r.G.state==='goal';ok+=z;T+=r.T;o2+=r.why.o2||0;h+=r.G.hits;}R.push(`${(ok/N*100).toFixed(0)}%/${(T/N).toFixed(0)}s/${(o2/N).toFixed(1)}`);}console.log((k+' '+m).padEnd(10),R.join('  '));}
