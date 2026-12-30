from PIL import Image
import numpy as np
O='../images/'
def fade(im,m):
    # 影だけを画面の端で消す（家本体の不透明な部分は残す）
    a=np.asarray(im).astype(float);h,w=a.shape[:2];x=np.arange(w)/w;y=np.arange(h)/h
    e=np.minimum(np.minimum(x,1-x)[None,:],np.minimum(y,1-y+m)[:,None]);k=np.clip(e/m,0,1);k=k*k*(3-2*k);t=a[...,3]/255
    soft=np.clip((.97-t)/.12,0,1);a[...,3]*=1-soft*(1-k);return Image.fromarray(a.astype('uint8'))
for i in range(26):fade(Image.open(f'out/s{i:02d}.png'),.12).save(O+f's{i:02d}.webp',quality=80,method=6)
for n in('t07','t12','t17','t21'):fade(Image.open(f'out/{n}.png'),.32 if n=='t21' else .14).save(O+n+'.webp',quality=86,method=6)
for n in('solar','heat','water','siding','roof','yard'):
    x=Image.open(f'out/{n}.png');b=Image.new('RGBA',x.size,'#eef1f2');b.alpha_composite(x);b.convert('RGB').save(O+n+'.webp',quality=84,method=6)
x=fade(Image.open('out/wall.png'),.10);b=Image.new('RGBA',x.size,'#f4f5f6');b.alpha_composite(x);A=np.asarray(b.convert('RGB')).astype(float)/255
m=Image.open('out/mask.png');M=np.asarray(m)[...,0].astype(float)/255*(np.asarray(m)[...,3]/255.)
L=A@np.array([.3,.59,.11]);ref=np.percentile(L[M>.95],90);print('ref',ref,M.mean())
sh=np.clip(1-L/ref,0,1);al=1-M*(1-sh);o=np.zeros((*L.shape,4));o[...,3]=al;o[...,:3]=np.clip(A*(1-M)[...,None]/np.maximum(al,1e-3)[...,None],0,1)
q=Image.fromarray((o*255).astype('uint8'));q.save(O+'wallcut.webp',quality=90,method=6)
