# src 의 코드를 하나의 index.html 로 합침 (폰트는 실제 쓰인 글자만 추려서 내장)
import re,base64,subprocess,os,sys
D=os.path.dirname(os.path.abspath(__file__));rd=lambda p:open(os.path.join(D,p),encoding='utf-8').read()
JS=['geo','body','rabin','creatures','data','core','world','audio','main']
src=rd('src/ui.html')+''.join(rd(f'src/{j}.js') for j in JS)+'준비 중이 브라우저는를지원하지 않아요풍덩가나다라마바사아자차카타파하'
chars=''.join(sorted(set(c for c in src if ord(c)>126)))+''.join(chr(i) for i in range(32,127))
F=os.environ.get('JUA')
if F:
    open('/tmp/chars.txt','w',encoding='utf-8').write(chars)
    subprocess.run([sys.executable,'-m','fontTools.subset',F,'--text-file=/tmp/chars.txt','--flavor=woff2','--output-file='+os.path.join(D,'lib/jua.woff2'),'--layout-features=*'],check=True)
font=base64.b64encode(open(os.path.join(D,'lib/jua.woff2'),'rb').read()).decode()
html=f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>퐁당! 3000m 다이빙</title>
<meta name="description" content="라빈과 함께 바다 끝 5100m까지 내려가는 3D 다이빙 게임">
<link rel="manifest" href="manifest.json">
<link rel="icon" href="icon192.png">
<link rel="apple-touch-icon" href="icon192.png">
<meta name="theme-color" content="#051766">
<style>
@font-face{{font-family:Jua;src:url(data:font/woff2;base64,{font}) format('woff2');font-display:block}}
{rd('src/style.css')}</style>
</head>
<body>
<div id="boot">바다 여는 중</div>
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
