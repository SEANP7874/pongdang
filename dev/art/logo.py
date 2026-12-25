# '퐁당!' 로고: Jua 글자를 바람 넣은 튜브처럼 부풀리고, 받침 ㅇ 을 구명튜브로 그림
import os,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as blur
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
A=os.path.dirname(os.path.abspath(__file__))+'/'
F=TTFont(A+'../lib/jua.woff2');cm=F.getBestCmap();gs=F.getGlyphSet()
def contours(ch,n=14):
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
W,H=2240,1240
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
def build(scale=1.06,letters=None):
    Y=(hx('#e88a00'),hx('#ffc31f'),hx('#ffe88c'));RD=(hx('#b3161c'),hx('#f5403c'),hx('#ff9a8e'));WH=(hx('#9fc6de'),hx('#f3faff'),hx('#ffffff'))
    BL=(hx('#0a62b8'),hx('#17a3ee'),hx('#a6e9ff'));pieces=[];cfg=[('퐁',140,-5.0,-6,(2,3)),('당',915,3.0,14,(0,3)),('!',1835,11,-20,())]
    for ch,x0,rot,dy,ring in cfg:
        cs=contours(ch);w=gs[cm[ord(ch)]].width;a=np.radians(rot);cx,cy=w/2,370;ca,sa=np.cos(a),np.sin(a);s=scale
        def T(p,s=s,x0=x0,dy=dy,cx=cx,cy=cy,ca=ca,sa=sa):
            u,v=(p[0]-cx)*s,-(p[1]-cy)*s;return(x0+cx*s*.92+u*ca-v*sa,H*.47+dy+u*sa+v*ca)
        inner={'퐁':[1],'당':[]}.get(ch,[]);outer=[i for i in range(len(cs)) if i not in inner and i not in ring]
        pieces.append((poly([(cs[i],1) for i in outer]+[(cs[i],0) for i in inner],T),'B' if ch=='!' else 'L',None))
        if ring:
            o,i=cs[ring[0]],cs[ring[1]];xs=[p[0] for p in o];ys=[p[1] for p in o];c0=((min(xs)+max(xs))/2,(min(ys)+max(ys))/2);rx,ry=(max(xs)-min(xs))/2,(max(ys)-min(ys))/2
            ry2=ry*1.16;c0=(c0[0],c0[1]-ry*.10);el=lambda kx,ky:[(c0[0]+rx*kx*np.cos(t),c0[1]+ry2*ky*np.sin(t)) for t in np.linspace(0,2*np.pi,160,endpoint=False)]
            pieces.append((poly([(el(1.03,1.0),1),(el(.56,.36),0)],T),'R',(T(c0),rx*s,ry2*s,a)))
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
    im=build();w=900;im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);im.save(A+'logo_900.png');im.save(A+'logo.webp',quality=86,method=6,alpha_quality=92);print(im.size)
