# src 의 코드를 하나의 index.html 로 합침 (폰트는 실제 쓰인 글자만 추려서 내장)
import re,base64,subprocess,os,sys
D=os.path.dirname(os.path.abspath(__file__));rd=lambda p:open(os.path.join(D,p),encoding='utf-8').read()
JS=['art','geo','body','rabin','creatures','data','core','world','audio','main']
uri=lambda p,t:f'data:image/{t};base64,'+base64.b64encode(open(os.path.join(D,p),'rb').read()).decode()
URL='https://seanp7874.github.io/pongdang/'
src=rd('src/ui.html')+''.join(rd(f'src/{j}.js') for j in JS)+'준비 중이 브라우저는를지원하지 않아요풍덩가나다라마바사아자차카타파하'
chars=''.join(sorted(set(c for c in src if ord(c)>126)))+''.join(chr(i) for i in range(32,127))
F=os.environ.get('JUA')
if F:
    open('/tmp/chars.txt','w',encoding='utf-8').write(chars)
    subprocess.run([sys.executable,'-m','fontTools.subset',F,'--text-file=/tmp/chars.txt','--flavor=woff2','--output-file='+os.path.join(D,'lib/jua.woff2'),'--layout-features=*'],check=True)
font=base64.b64encode(open(os.path.join(D,'lib/jua.woff2'),'rb').read()).decode()
from PIL import Image
LH=Image.open(os.path.join(D,'art/logo.webp')).height
# 글꼴과 3D 코드보다 먼저 뜨는 로딩 화면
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
</head>
<body>
<div id="boot" role="img" aria-label="퐁당! 바다 여는 중"><img id="bootL" alt="" width="900" height="{LH}" src="{uri('art/logo.webp','webp')}"><div class="sea"><img id="bootR" alt="" width="440" height="440" src="{uri('art/boot.webp','webp')}"><svg viewBox="0 0 800 60" preserveAspectRatio="none"><path d="M0 26C50 6 100 6 150 24S250 44 300 26 400 6 450 24 550 44 600 26 700 6 800 26V60H0z" fill="#1a8fdc"/><path d="M0 26C50 6 100 6 150 24S250 44 300 26 400 6 450 24 550 44 600 26 700 6 800 26" fill="none" stroke="#fff" stroke-width="7" vector-effect="non-scaling-stroke"/></svg></div><div class="bd">{'<i></i>'*9}</div></div>
<style>
@font-face{{font-family:Jua;src:url(data:font/woff2;base64,{font}) format('woff2');font-display:block}}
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
open(os.path.join(D,'index.html'),'w',encoding='utf-8').write(html);print(len(html)//1024,'KB, font',len(font)//1024,'KB, glyphs',len(chars))
