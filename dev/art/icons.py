# extra.js 가 그린 1024 원본에서 앱 아이콘 크기별 파일을 만들어 지정한 폴더에 저장: python3 art/icons.py ../
import sys,os
from PIL import Image
A=os.path.dirname(os.path.abspath(__file__))+'/';O=sys.argv[1] if len(sys.argv)>1 else A
a=Image.open(A+'icon_any.png').convert('RGB');m=Image.open(A+'icon_mask.png').convert('RGB')
for im,n,f in[(a,48,'icon48'),(a,180,'icon180'),(a,192,'icon192'),(a,512,'icon512'),(m,192,'icon-mask192'),(m,512,'icon-mask512')]:im.resize((n,n),Image.LANCZOS).save(os.path.join(O,f+'.png'),optimize=True)
