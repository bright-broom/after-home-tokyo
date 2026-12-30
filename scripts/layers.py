from PIL import Image,ImageDraw,ImageFilter
import numpy as np
im=Image.open('i-house.jpg').convert('RGB');W,H=im.size;A=np.asarray(im).astype(float)/255
def poly(ps,blur=1.2):
    m=Image.new('L',(W*2,H*2),0);d=ImageDraw.Draw(m)
    for p in ps:d.polygon([(x*2,y*2) for x,y in p],fill=255)
    return np.asarray(m.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))).astype(float)/255
rooms=[[(977,362),(1396,342),(1396,652),(977,645)],[(1412,341),(1737,322),(1737,660),(1412,653)],[(977,668),(1737,687),(1737,1028),(977,955)]]
wins=[[(1797,391),(1815,396),(1815,520),(1797,521)],[(1859,409),(1895,415),(1894,523),(1859,522)],[(1798,755),(1815,746),(1815,866),(1798,874)],[(1859,733),(1873,726),(1873,822),(1859,832)]]
g=(A[...,1]-np.maximum(A[...,0],A[...,2]))>.03
tree=np.zeros((H,W));tree[720:1070,880:1062]=1
g=np.asarray(Image.fromarray((g*tree*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(2.2))).astype(float)/255
R=poly(rooms)*(1-g*.6);V=poly(wins)
yy=np.linspace(0,1,H)[:,None,None]
def grade(top,bot): return A*(np.array(top)*(1-yy)+np.array(bot)*yy)
def comp(out,rt,glow,wc):
    r=np.clip(A*np.array(rt),0,1);o=out*(1-R[...,None])+r*R[...,None]
    o=o*(1-V[...,None])+np.array(wc)*V[...,None]
    gl=np.asarray(Image.fromarray((np.clip(R*.9+V*.6,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(46))).astype(float)/255
    o=o+(1-np.clip(R+V,0,1))[...,None]*gl[...,None]*np.array([1,.68,.36])*glow*(A*.6+.2)
    return Image.fromarray((np.clip(o,0,1)*255).astype('uint8'))
ev=grade((.70,.66,.80),(1.0,.76,.60)); comp(ev,(1.03,.97,.86),.12,(1,.86,.6)).save('i-evening.jpg',quality=88)
ng=grade((.10,.17,.34),(.24,.33,.52));ng=ng*.94+np.array([.012,.02,.05]); P=poly([[(1067,716),(1121,712),(1121,905),(1067,925)],[(1078,418),(1107,418),(1107,533),(1078,533)],[(1583,415),(1620,415),(1620,503),(1583,503)]],1)*(1-g*.8)
n=np.asarray(comp(ng,(1.02,.93,.76),.42,(1,.82,.5))).astype(float)/255
n=n*(1-P[...,None]*.85)+P[...,None]*.85*np.array([.14,.2,.4])*(A*.5+.55)
Image.fromarray((np.clip(n,0,1)*255).astype('uint8')).save('i-night.jpg',quality=88)
mo=grade((.98,.93,.93),(1.0,.93,.82)); Image.fromarray((np.clip(mo+.015,0,1)*255).astype('uint8')).save('i-morning.jpg',quality=88)
# 外壁だけ透かして陰影を残す
wall=[[(1759,314),(1793,310),(1799,296),(1866,170),(1870,172),(1917,335),(1917,672),(1903,672),(1903,750),(1895,756),(1895,905),(1887,900),(1885,893),(1838,893),(1812,904),(1812,960),(1812,1006),(1790,1020),(1759,1042)]]
ex=[[(1793,386),(1819,392),(1819,526),(1793,525)],[(1854,402),(1899,409),(1898,529),(1854,527)],[(1793,750),(1819,738),(1819,873),(1793,881)],[(1855,728),(1877,718),(1877,829),(1855,838)],[(1858,678),(1876,680),(1876,704),(1858,703)],[(1774,966),(1793,966),(1793,1000),(1812,1030),(1812,1060),(1776,1010)]]
M=poly(wall,.7)*(1-poly(ex,.7))
L=A@np.array([.3,.59,.11]);ref=np.percentile(L[M>.9],88);sh=np.clip(1-L/ref,0,1)
out=np.zeros((H,W,4));al=1-M*(1-sh);out[...,3]=al;out[...,:3]=A*(1-M)[...,None]
k=np.where(al>0,1/np.maximum(al,1e-3),0)[...,None];out[...,:3]=np.clip(out[...,:3]*k,0,1)
o=Image.fromarray((out*255).astype('uint8'));B=(860,40,2036,1144);o.crop(B).save('i-wallcut.webp',quality=90,method=6)
s=[]
for c in ('#e9e2d2','#5d7384','#8b3f2e'):
    b=Image.new('RGBA',o.size,c);b.alpha_composite(o);s.append(b.crop(B).convert('RGB').resize((588,552)))
T=Image.new('RGB',(1764,552+990))
for i,x in enumerate(s):T.paste(x,(i*588,0))
for i,n in enumerate(('morning','evening','night')):T.paste(Image.open(f'i-{n}.jpg').resize((882,495)),((i%2)*882,552+(i//2)*495))
T.save('/tmp/l.png')
