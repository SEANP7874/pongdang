/* http 로 띄워서 실제 배포와 같은 조건으로 확인 */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const MT={html:'text/html',woff2:'font/woff2',webp:'image/webp',js:'text/javascript',json:'application/json',png:'image/png',jpg:'image/jpeg'};
module.exports=async(fn,o)=>{o=o||{};const srv=http.createServer((q,r)=>{const f=path.join(__dirname,'..',decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':MT[f.split('.').pop()]||'text/plain'});r.end(d);});}).listen(0);const port=srv.address().port;
const br=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const E=new Set();
const open=async(lang,vp,q)=>{const c=await br.newContext({viewport:vp||{width:390,height:844},hasTouch:true,deviceScaleFactor:o.dpr||1,locale:o.locale||'ko-KR'});const p=await c.newPage();p.on('pageerror',e=>E.add('PAGE '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')E.add(m.text().slice(0,300));});p.on('response',r=>{if(r.status()>=400)E.add(r.status()+' '+r.url());});await p.goto(`http://localhost:${port}/index.html?q=${q||1}${lang?'&lang='+lang:''}`);await p.waitForFunction(()=>window.PD&&PD._dbg,null,{timeout:60000});await p.waitForTimeout(o.w||2200);return p;};
try{await fn(open,E);}catch(e){console.log('FAIL',e.message.slice(0,500));}console.log('ERRORS',[...E]);await br.close();srv.close();};
module.exports.sheet=(files,cols,w,h,out,s)=>require('child_process').execSync(`python3 -c "
from PIL import Image
F='${files.join(',')}'.split(',');s=${s||1};w=int(${w}*s);h=int(${h}*s);o=Image.new('RGB',((w+8)*${cols}-8,(h+8)*((len(F)+${cols}-1)//${cols})-8),'#fff')
for k,f in enumerate(F):o.paste(Image.open(f).convert('RGB').resize((w,h),Image.LANCZOS),((k%${cols})*(w+8),(k//${cols})*(h+8)))
o.save('${out}')"`,{cwd:__dirname});
