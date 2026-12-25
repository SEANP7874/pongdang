const {play,BOT,newSave,PD}=require('./sim.js');const N=150;
console.log('clear% / coins (kid bot, suit Lv2, Rabin Lv4)');console.log('        '+PD.SUITS.map(s=>s.id.padStart(9)).join(''));
for(let s=0;s<10;s++){let r=('S'+(s+1)+' rec '+PD.STAGES[s].rec).padEnd(12);for(const u of PD.SUITS){let c=0,m=0;for(let i=0;i<N;i++){const S=newSave();S.xp=PD.lvXp(4)+5;S.suits[u.id]=2;S.suit=u.id;const q=play({save:S,stage:s},BOT.kid,i*31+s);if(q.G.state==='goal')c++;m+=q.G.coins;}r+=((c/N*100).toFixed(0)+'/'+(m/N).toFixed(0)).padStart(9);}console.log(r);}
