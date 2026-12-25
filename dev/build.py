# src 의 코드를 하나의 index.html 로 합침 (폰트는 실제 쓰인 글자만 추려서 내장)
import re,base64,subprocess,os,sys
D=os.path.dirname(os.path.abspath(__file__));rd=lambda p:open(os.path.join(D,p),encoding='utf-8').read()
JS=['art','i18n','geo','body','rabin','creatures','data','core','world','audio','main']
uri=lambda p,t:f'data:image/{t};base64,'+base64.b64encode(open(os.path.join(D,p),'rb').read()).decode()
URL='https://seanp7874.github.io/pongdang/'
# ---------- 글꼴: 화면에 실제로 나오는 글자만 추려 언어별 파일로 저장 ----------
# FONT_SRC 에 글꼴 꾸러미(node_modules) 위치를 주면 새로 추리고, 없으면 fonts/ 에 있는 것을 그대로 씀
raw=rd('src/ui.html')+''.join(rd(f'src/{j}.js') for j in JS if j!='art')
i18=re.sub(r'/\*.*?\*/','',rd('src/i18n.js'),flags=re.S);rows=re.findall(r"\[((?:'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\")(?:,(?:'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\")){2})\]",i18);cols=['','','']
for r in rows:
    q=re.findall(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"",r)
    for k in range(3):cols[k]+=q[k][0] or q[k][1]
ASC=''.join(map(chr,range(32,127)))+'«»…';NAMES='한국어日本語简体中文';hang=''.join(c for c in raw if '가'<=c<='힣' or 'ㄱ'<=c<='ㅣ')
FS=os.environ.get('FONT_SRC');FD=os.environ.get('FONT_OUT') or os.path.join(D,'fonts');N='@fontsource/'
SETS={'ko-t':(N+'bagel-fat-one/files/bagel-fat-one-korean-400-normal.woff2',hang),'en-t':(N+'bagel-fat-one/files/bagel-fat-one-latin-400-normal.woff2',ASC),'ko-b':('@kfonts/nanum-square-round/NanumSquareRoundEB.woff2',hang+ASC+'·'),
 'en-b':(N+'fredoka/files/fredoka-latin-600-normal.woff2',ASC),'ja-t':(N+'mochiy-pop-one/files/mochiy-pop-one-japanese-400-normal.woff2',cols[1]+ASC),'ja-b':(N+'m-plus-rounded-1c/files/m-plus-rounded-1c-japanese-800-normal.woff2',cols[1]+ASC),
 'zh-t':(N+'zcool-kuaile/files/zcool-kuaile-chinese-simplified-400-normal.woff2',cols[2]+ASC),'zh-b':(N+'noto-sans-sc/files/noto-sans-sc-chinese-simplified-700-normal.woff2',cols[2]+ASC)}
if FS:
    os.makedirs(FD,exist_ok=True)
    for k,(f,t) in SETS.items():
        o=os.path.join(FD,k+'.woff2');tx=os.path.join(FD,'_.txt');open(tx,'w',encoding='utf-8').write(''.join(sorted(set(t))));subprocess.run([sys.executable,'-m','fontTools.subset',os.path.join(FS,f),'--text-file='+tx,'--flavor=woff2','--output-file='+o,'--layout-features=kern','--no-notdef-outline'],check=True);os.remove(tx)
        from fontTools.ttLib import TTFont
        miss=[c for c in sorted(set(t)) if ord(c)>32 and ord(c) not in TTFont(o).getBestCmap()];print(k,os.path.getsize(o)//1024,'KB',len(set(t)),'자',('없는 글자 '+''.join(miss)) if miss else '')
from PIL import Image
LH=Image.open(os.path.join(D,'art/logo-ko.webp')).height
# 글꼴과 3D 코드보다 먼저 뜨는 로딩 화면
VER='8'
# 저장해 둔 언어, 없으면 휴대폰 언어. 주소 끝에 ?lang=en 처럼 적으면 그 언어로 열림
LANG0='''(function(){var L=(location.search.match(/[?&]lang=(ko|en|ja|zh)/)||[])[1];if(!L)try{L=(JSON.parse(localStorage.getItem('pongdang_v4')||'{}')||{}).lang;}catch(e){}if(!L){var n=(navigator.language||'ko').toLowerCase();L=n.indexOf('ko')===0?'ko':n.indexOf('ja')===0?'ja':n.indexOf('zh')===0?'zh':'en';}window.LANG0=L;document.documentElement.lang=L==='zh'?'zh-CN':L;({ko:['ko-t','en-t','ko-b'],en:['en-t','en-b'],ja:['ja-t','ja-b'],zh:['zh-t','zh-b']}[L]).forEach(function(f){var l=document.createElement('link');l.rel='preload';l.as='font';l.type='font/woff2';l.crossOrigin='anonymous';l.href='fonts/'+f+'.woff2?v='''+VER+'''';document.head.appendChild(l);});})();'''
BOOTL='''window.LOGO_KO=document.getElementById('bootL').src;if(LANG0!=='ko')document.getElementById('bootL').src='logo-'+LANG0+'.webp?v='''+VER+'''';'''
BOOT='''html,body{margin:0;height:100%;overflow:hidden;background:#0b4fa8}#boot{position:fixed;inset:0;z-index:20;overflow:hidden;background:linear-gradient(#7fdcff,#c9f3ff 62%);transition:opacity .5s;display:grid;justify-items:center;align-content:start}#bootL{width:min(80vw,380px,56vh);height:auto;margin-top:13vh;animation:bf 2.6s ease-in-out infinite}#boot .sea{position:absolute;left:0;right:0;bottom:0;height:31vh;background:linear-gradient(#1a8fdc,#0b4fa8)}#bootR{position:absolute;left:50%;width:min(64vw,300px,40vh);height:auto;bottom:calc(31vh - 12px);transform:translateX(-50%);animation:bo 2.2s ease-in-out infinite}#boot svg{position:absolute;left:0;width:200%;height:60px;top:-26px;animation:bw 7s linear infinite}#boot .bd{position:absolute;bottom:13vh;display:flex;gap:5px}#boot .bd i{width:21px;height:15px;border-radius:50%;background:linear-gradient(rgba(255,255,255,.75),rgba(255,255,255,0) 45%,rgba(5,23,102,.30)),#fff;animation:bb 1.35s ease-in-out infinite}#boot .bd i:nth-child(odd){background:linear-gradient(rgba(255,255,255,.75),rgba(255,255,255,0) 45%,rgba(5,23,102,.30)),#f5403c}'''+''.join(f'#boot .bd i:nth-child({i+1}){{animation-delay:{i*.09:.2f}s}}' for i in range(9))+'''@keyframes bf{50%{transform:translateY(-9px) rotate(-1deg)}}@keyframes bo{50%{transform:translateX(-50%) translateY(9px) rotate(2.2deg)}}@keyframes bw{to{transform:translateX(-37.5%)}}@keyframes bb{30%{transform:translateY(-11px)}60%{transform:none}}#boot.no{align-content:center;text-align:center;font-size:22px;color:#051766}'''
html=f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>퐁당! 3000m 다이빙</title>
<meta name="description" content="라빈과 함께 바다 끝 5100m까지 내려가는 3D 다이빙 게임">
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/png" sizes="48x48" href="icon48.png?v=6">
<link rel="icon" type="image/png" sizes="192x192" href="icon192.png?v=6">
<link rel="apple-touch-icon" href="icon180.png?v=6">
<meta name="apple-mobile-web-app-title" content="퐁당!">
<meta name="theme-color" content="#051766">
<meta property="og:type" content="website">
<meta property="og:site_name" content="퐁당!">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="{URL}">
<meta property="og:title" content="퐁당! 라빈의 3000m 다이빙">
<meta property="og:description" content="설치 없이 바로! 라빈과 함께 바다 끝까지 내려가 봐요.">
<meta property="og:image" content="{URL}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<style>{BOOT}</style>
<script>{LANG0}</script>
</head>
<body>
<div id="boot" role="img" aria-label="퐁당! 바다 여는 중"><img id="bootL" alt="" width="900" height="{LH}" src="{uri('art/logo-ko.webp','webp')}"><script>{BOOTL}</script><div class="sea"><img id="bootR" alt="" width="440" height="440" src="{uri('art/boot.webp','webp')}"><svg viewBox="0 0 800 60" preserveAspectRatio="none"><path d="M0 26C50 6 100 6 150 24S250 44 300 26 400 6 450 24 550 44 600 26 700 6 800 26V60H0z" fill="#1a8fdc"/><path d="M0 26C50 6 100 6 150 24S250 44 300 26 400 6 450 24 550 44 600 26 700 6 800 26" fill="none" stroke="#fff" stroke-width="7" vector-effect="non-scaling-stroke"/></svg></div><div class="bd">{'<i></i>'*9}</div></div>
<style>
{''.join(f"@font-face{{font-family:P{k.replace('-','')};src:url(fonts/{k}.woff2?v={VER}) format('woff2');font-display:block}}" for k in SETS)}
{rd('src/style.css')}</style>
{rd('src/ui.html')}
<!-- three.js r160 (MIT License, Copyright 2010-2023 Three.js Authors) -->
<script>{rd('lib/three.min.js')}</script>
'''+''.join(f'<script>\n{rd(f"src/{j}.js")}</script>\n' for j in JS)+'''<script>
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
</script>
</body>
</html>
'''
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(html);print(len(html)//1024,'KB')
