/* 화면용 그림을 미리 그려 src/art.js 로 저장. 휴대폰에서 3D 썸네일을 새로 만들지 않아도 됨
   node art/make.js            전부 다시 그림
   node art/make.js suit:,face:  이름이 이렇게 시작하는 것만 다시 그림 */
const fs=require('fs'),OUT=__dirname+'/../src/art.js',K=['suit:basic','suit:tube','suit:shark','suit:robo','suit:heat','suit:cat','suit:gold','face:grin','face:joy','face:hurt','face:worry','prop:fin','prop:tank','prop:magnet','jelly','jelly:pink','puffer','crab','shark','statue','angler','lava','iceS','squid','coin','gem','heart','star','bub','fairy','icec'];
const only=process.argv[2]&&process.argv[2].split(',');const o={};if(fs.existsSync(OUT))for(const m of fs.readFileSync(OUT,'utf8').matchAll(/'([^']+)':'(data:[^']+)'/g))o[m[1]]=m[2];
require('./run.js')(['stage.js','props.js'],async p=>{for(const k of K){if(only&&!only.some(q=>k.startsWith(q)))continue;o[k]=await p.evaluate(k=>PROP.thumb(k).toDataURL('image/webp',.82),k);}
fs.writeFileSync(OUT,'/* 화면용 그림: art/make.js 가 3D 모델을 찍어 만든 파일이라 직접 고치지 않음 */\nwindow.ART_IMG={\n'+K.filter(k=>o[k]).map(k=>`'${k}':'${o[k]}'`).join(',\n')+'};\n');console.log(Object.keys(o).length+'장',(fs.statSync(OUT).size/1024).toFixed(0)+'KB');});
