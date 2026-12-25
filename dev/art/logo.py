# '퐁당!' 로고: Jua 글자를 바람 넣은 튜브처럼 부풀리고, 받침 ㅇ 을 구명튜브로 그림
import os,sys,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as blur
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
A=os.path.dirname(os.path.abspath(__file__))+'/'
S_='src/' # 로고용 글꼴: 필요한 글자만 추린 파일 (OFL)
def font(f):
    F=TTFont(A+S_+f);return F.getBestCmap(),F.getGlyphSet()
def contours(ch,cm,gs,n=14):
    pen=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(pen);out=[];cur=[]
    for op,a in pen.value:
        if op=='moveTo':cur=[a[0]]
        elif op=='lineTo':cur.append(a[0])
        elif op=='curveTo':
            p0=cur[-1];p1,p2,p3=a
            for i in range(1,n+1):
                t=i/n;u=1-t;cur.append(tuple(u**3*p0[k]+3*u*u*t*p1[k]+3*u*t*t*p2[k]+t**3*p3[k] for k in(0,1)))
        elif op=='qCurveTo':
            pts=list(a)
            if pts[-1] is None:pts=pts[:-1]+[cur[0]]
            off=pts[:-1];end=pts[-1];p0=cur[-1]
            for i,q in enumerate(off):
                e=end if i==len(off)-1 else((q[0]+off[i+1][0])/2,(q[1]+off[i+1][1])/2)
                for j in range(1,n+1):
                    t=j/n;u=1-t;cur.append(tuple(u*u*p0[k]+2*u*t*q[k]+t*t*e[k] for k in(0,1)))
                p0=e
        elif op in('closePath','endPath'):out.append(cur)
    return out
W,H=2600,1240
hx=lambda s:np.array([int(s[i:i+2],16)/255 for i in(1,3,5)])
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def poly(cs,T):# cs: [(바깥,1),(안쪽,0)...]
    m=Image.new('L',(W*2,H*2),0);d=ImageDraw.Draw(m)
    for c,v in cs:d.polygon([(T(p)[0]*2,T(p)[1]*2) for p in c],fill=255*v)
    return np.asarray(m.resize((W,H),Image.LANCZOS),float)/255
def inflate(mask,pal,ang=None,puff=1.0):
    """마스크를 부풀린 입체로 음영. pal=(어두움,기본,밝음)"""
    b=mask>.5;d=edt(b);R=np.percentile(d[b],99.3)*1.04;t=np.clip(d/R,0,1);h=np.sqrt(np.clip(1-(1-t)**2,0,1))*R*puff;h=blur(h,R*.10)
    gy,gx=np.gradient(h);nz=1/np.sqrt(gx*gx+gy*gy+1);nx,ny=-gx*nz,-gy*nz
    L=np.array([-.38,-.70,.60]);L=L/np.linalg.norm(L);df=np.clip(nx*L[0]+ny*L[1]+nz*L[2],-1,1)
    k=ss(-.35,.98,df)[...,None];dk,ba,lt=pal
    col=np.where(k<.55,dk+(ba-dk)*ss(0,.55,k),ba+(lt-ba)*ss(.55,1.0,k))
    # 바닥에서 올라오는 반사광
    bo=(np.clip(ny,0,1)*(1-nz)**.8)[...,None];col=col+(hx('#bdf0ff')-col)*np.clip(bo*.42,0,1)
    # 풍선 광택: 창문 모양 반사 + 점광
    rx,ry=2*nz*nx,2*nz*ny;sb=ss(.20,.13,np.abs(rx+.42)-.16)*ss(.12,.05,np.abs(ry+.80)-.075);H_=np.array([-.30,-.55,1.0]);H_=H_/np.linalg.norm(H_);sp=np.clip(nx*H_[0]+ny*H_[1]+nz*H_[2],0,1)**70
    g=np.clip(sb*.0+sp*.0,0,1)[...,None]
    # 윗면을 따라 흐르는 긴 하이라이트
    hl=ss(.52,.66,-ny)*ss(.93,.80,-ny)*ss(-.60,-.05,-nx)*ss(.9,.3,-nx)
    g=np.clip(g+hl[...,None]*.92,0,1);col=col+(1-col)*g
    return np.clip(col,0,1),d,R
def dil(m,r):return ss(-1.0,1.0,r-edt(m<.5))
# 언어별 구성: 글꼴, 배율, 글자마다 (글자, 기울기, 위아래, 앞 글자와의 간격, 고리(바깥,안쪽,배율x,배율y,안쪽 비율x,y) 또는 None, 구멍 번호)
LANG={
 'ko':('ko.woff2',1.06,0,[('퐁',-5,-6,0,(2,3,1.03,1.16,.56,.36),(1,)),('당',3,14,-44,(0,3,1.03,1.16,.56,.36),()),('!',11,-20,59,None,())]),
 'en':('en.woff2',1.0,0,[('B',-6,8,0,None,(1,2)),('L',-3,-6,-14,None,()),('O',-4,10,-6,(0,1,1.02,1.0,.50,.50),()),('O',5,-8,-10,(0,1,1.02,1.0,.50,.50),()),('P',4,10,-6,None,(1,)),('!',11,-6,0,None,())]),
 'ja':('ja.woff2',.92,0,[('ポ',-5,-4,0,(0,2,1.60,1.60,.50,.50),()),('チ',3,16,-95,None,()),('ャ',-3,20,-130,None,()),('ン',4,2,-110,None,()),('！',9,-8,-300,None,())]),
 'zh':('zh.woff2',1.16,4,[('扑',-4,-4,0,None,()),('通',3,12,-10,None,(2,3)),('！',9,-20,-130,(1,None,1.75,1.75,.44,.44),())])}
def build(lang='ko'):
    global W
    f,sc,fat,cfg=LANG[lang];cm,gs=font(f)
    Y=(hx('#e88a00'),hx('#ffc31f'),hx('#ffe88c'));RD=(hx('#b3161c'),hx('#f5403c'),hx('#ff9a8e'));WH=(hx('#9fc6de'),hx('#f3faff'),hx('#ffffff'));BL=(hx('#0a62b8'),hx('#17a3ee'),hx('#a6e9ff'));pieces=[]
    wd=[gs[cm[ord(q[0])]].width*sc for q in cfg];tot=sum(wd)+sum(q[3] for q in cfg)*sc;W=int(tot+360);X=(W-tot)/2
    for(ch,rot,dy,gap,ring,holes),w_ in zip(cfg,wd):
        X+=gap*sc;cs=contours(ch,cm,gs);w=w_/sc;a=np.radians(rot);cx,cy=w/2,370;ca,sa=np.cos(a),np.sin(a);x0=X;X+=w_
        def T(p,s=sc,x0=x0,dy=dy,cx=cx,cy=cy,ca=ca,sa=sa):
            u,v=(p[0]-cx)*s,-(p[1]-cy)*s;return(x0+cx*s+u*ca-v*sa,H*.47+dy+u*sa+v*ca)
        rg=[i for i in(ring[:2] if ring else())if i is not None];outer=[i for i in range(len(cs)) if i not in holes and i not in rg]
        if outer:
            m=poly([(cs[i],1) for i in outer]+[(cs[i],0) for i in holes],T)
            if fat:m=np.clip(blur((edt(m<.5)<fat).astype(float),1.2),0,1)
            pieces.append((m,'B' if ch in'!！' else 'L',None))
        if ring:
            o=cs[ring[0]];xs=[p[0] for p in o];ys=[p[1] for p in o];c0=((min(xs)+max(xs))/2,(min(ys)+max(ys))/2);rx,ry=(max(xs)-min(xs))/2,(max(ys)-min(ys))/2
            if ring[2]>1.3:r_=(rx+ry)/2;rx=ry=r_
            rx*=ring[2];ry2=ry*ring[3];c0=(c0[0],c0[1]-(ry*.10 if lang=='ko' else 0));el=lambda kx,ky:[(c0[0]+rx*kx*np.cos(t),c0[1]+ry2*ky*np.sin(t)) for t in np.linspace(0,2*np.pi,160,endpoint=False)]
            pieces.append((poly([(el(1,1),1),(el(ring[4],ring[5]),0)],T),'R',(T(c0),rx*sc,ry2*sc,a)))
    U=np.zeros((H,W));C=np.zeros((H,W,3))
    yy,xx=np.mgrid[0:H,0:W].astype(float)
    order=[p for p in pieces if p[1] in 'LB']+[p for p in pieces if p[1]=='R']
    whole=np.max([p[0] for p in pieces],0)
    for m,k,q in order:
        if k in 'LB':col,d,R=inflate(m,Y if k=='L' else BL)
        else:
            (px,py),rx,ry,a=q;u=(xx-px)*np.cos(a)+(yy-py)*np.sin(a);v=-(xx-px)*np.sin(a)+(yy-py)*np.cos(a);th=np.arctan2(v/ry,u/rx)/(2*np.pi)+.5+.5/16
            f=(th*8)%2;aa=.012;st=ss(1-aa,1+aa,f)*(1-ss(2-aa,2,f))+0;r1,d,R=inflate(m,RD);w1,_,_=inflate(m,WH);col=r1*(1-st[...,None])+w1*st[...,None]
            # 튜브가 글자 위에 얹힌 그림자
            sh=blur(np.roll(m,(10,0),(0,1)),16)*(1-m)*.45;C=C*(1-sh[...,None]*np.array([.75,.60,.35]))
        # 조각끼리 만나는 가장자리를 살짝 어둡게
        e=ss(7,0,d)*.30;col=col*(1-e[...,None]*np.array([.55,.65,.45]))
        C=C*(1-m[...,None])+col*m[...,None];U=np.maximum(U,m)
    NV=hx('#051766');wo=dil(U,15);no=dil(U,40);ex=np.max([np.roll(no,s,0) for s in range(0,30,3)],0)
    out=np.zeros((H,W,4))
    def over(rgb,al):
        nonlocal out
        al=al[...,None];a0=out[...,3:];oa=al+a0*(1-al);out=np.concatenate([np.where(oa>0,(rgb*al+out[...,:3]*a0*(1-al))/np.maximum(oa,1e-6),0),oa],-1)
    over(np.ones((H,W,3))*hx('#020b3c'),ex);over(np.ones((H,W,3))*NV,no)
    over(np.ones((H,W,3)),wo);over(C,U)
    im=Image.fromarray((np.clip(out,0,1)*255+.5).astype('uint8'),'RGBA');return im.crop(im.getbbox())
if __name__=='__main__':
    for lang in(sys.argv[1].split(',') if len(sys.argv)>1 else LANG):
        im=build(lang);k=min(900/im.width,470/im.height);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
        im.save(A+f'logo_{lang}.png');im.save(A+f'logo-{lang}.webp',quality=86,method=6,alpha_quality=92);print(lang,im.size)
