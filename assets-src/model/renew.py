# トップの「古い家を直す」場面を撮る。屋根・外壁・太陽光・庭の組み合わせ12枚（太陽光は屋根を直してから載せる）
# 使い方: python renew.py [幅 高さ 画質 組み合わせ...]  組み合わせは r（屋根）w（外壁）s（太陽光）g（庭）、何も直さないときは 0
import sys,os
src=open('house.py').read()
for a,b in(('# ---- 敷地','ground'),('# 塀','fence'),('# カーポート','carport'),('# 車','car'),('# 木\n','tree\n'),('# 人','man'),('# ---- 1階','house')):
    assert a in src,a;src=src.replace(a,f"SEC='{b.strip()}'\n"+a,1)
src=src.replace("    o.parent=G[g];return o\ndef bx","    o.parent=G[g];o['sec']=SEC;return o\ndef bx",1).replace("C.objects.link(o);o.parent=G[g];return o\ncache","C.objects.link(o);o.parent=G[g];o['sec']=SEC;return o\ncache",1)
exec("SEC='';"+src)
def add(n,*a,**k):M[n]=mat(n,*a,**k)
add('oldwall',(.50,.42,.29),.9,noise=(1.6,(.74,.67,.53),(1.6,1.6,.35)),bump=('z',5.2,.5))
add('oldwood',(.36,.31,.26),.9,noise=(3,(.52,.47,.41),(1,1,9)),bump=('x',7,.5))
add('oldroof',(.20,.075,.04),.95,noise=(1.7,(.42,.27,.19),(1,1,1)))
add('soil',(.30,.21,.13),1,bump=('n',30,.8),noise=(7,(.46,.36,.24),(1,1,1)))
add('block',(.42,.42,.39),.95,noise=(1.4,(.62,.61,.57),(1,1,.5)),bump=('z',5,.5))
add('weed',(.36,.38,.13),.95);add('weed2',(.50,.45,.20),.95);add('crack',(.12,.10,.08),1)
base=list(G['base'].children);new=[];old=[];SEC='old'
for o in base:
    s=o['sec'];ms=o.data.materials[0].name if o.data.materials else ''
    if s in('fence','carport') or ms=='lawn' or (s=='ground' and ms=='woody'):new.append(o)
    if s=='tree' and (o.location.y<-4.7 or (o.location.x<0)):new.append(o)
    if s=='man' and o.location.x<1:new.append(o)
random.seed(9)
def T(o):old.append(o)
T(bx('base',-3.55,6.12,-5.52,-2.95,.02,.08,'soil',.02));T(bx('base',-3.55,3.7,2.85,4.52,.02,.08,'soil',.02))
T(bx('base',5.95,6.10,-5.4,4.45,.05,1.15,'block',.015));T(bx('base',-3.4,5.95,4.3,4.45,.05,1.15,'block',.015))
for i in range(120):
    x=random.uniform(-3.4,5.8);y=random.uniform(-5.4,-3.0) if i<95 else random.uniform(3,4.2);h=random.uniform(.15,.52)
    if .6<x<1.9 and y<0:continue
    for k in range(9):
        a=random.random()*6.28;r=random.uniform(.05,.2);T(cyl('base',(x+math.cos(a)*.03,y+math.sin(a)*.03,.06),(x+math.cos(a)*r,y+math.sin(a)*r,.06+h*random.uniform(.6,1)),.014,random.choice(('weed','weed2')),5,.003))
for cx,cy,n in((3.9,-4.9,150),(-2.7,-4.6,110)):
    for k in range(n):T(sph('base',(cx+random.gauss(0,.38),cy+random.gauss(0,.25),.1+abs(random.gauss(0,.33))),random.uniform(.05,.1),random.choice(('weed','leaf')),(1,1,.8),1))
# 外壁：古い色に替える部材と、ひび
walls=[(o,o.data.materials[0].name) for g in('f1','f1front','f2','f2front','roof') for o in G[g].children if o.type=='MESH' and o.data.materials and o.data.materials[0].name in('siding','wood')]
cr=[]
def line(pts):
    for p,q in zip(pts,pts[1:]):cr.append(cyl('base',p,q,.011,'crack',5))
line([(-1.1,-Y-.004,Z2+.85),(-.95,-Y-.004,Z2+.6),(-.98,-Y-.004,Z2+.42),(-.7,-Y-.004,Z2+.2),(-.62,-Y-.004,Z2-.15),(-.4,-Y-.004,Z2-.35)])
line([(X+.004,-.9,Z1+.9),(X+.004,-1.1,Z1+.65),(X+.004,-1.05,Z1+.45),(X+.004,-1.35,Z1+.15)])
line([(X+.004,.1,Z2+.85),(X+.004,.35,Z2+.55),(X+.004,.3,Z2+.3),(X+.004,.6,Z2+.05)])
line([(2.7,-Y-.004,Z2+.85),(2.85,-Y-.004,Z2+.55),(2.82,-Y-.004,Z2+.35),(3.1,-Y-.004,Z2+.1)])
# 屋根：さび色と、浮いた棟
rf=[(o,o.data.materials[0].name) for o in G['roof'].children if o.data.materials and o.data.materials[0].name in('metal','woody')]
def state(c):
    r,w,s,g=[k in c for k in 'rwsg']
    for o in new:o.hide_render=not g
    for o in old:o.hide_render=g
    for o in cr:o.hide_render=w
    for o,m in walls:o.data.materials[0]=M[m] if w else M['oldwall' if m=='siding' else 'oldwood']
    for o,m in rf:o.data.materials[0]=M[m] if r else M['oldroof' if m=='metal' else 'oldwood']
    for k in('pv','equip'):
        for o in G[k].children:o.hide_render=not s
if __name__=='__main__':
    from PIL import Image
    import numpy as np
    explode(0);light(46,38,5.0);look((16,-23,17.5),(-.45,-.5,2.55),54)
    os.makedirs('out',exist_ok=True);dst='../../public/renew/';os.makedirs(dst+'m',exist_ok=True)
    for c in('0','rwsg','g','wg','rwg','r','w','rs','rw','rg','rsg','rws'):
        state(c);p=f'out/renew-{c}.png';shot(p,1360,1020,16)
        a=np.asarray(Image.open(p)).astype(float);h,w=a.shape[:2];x=np.arange(w)/w;y=np.arange(h)/h
        # 影だけを画面の端で消し、白い地に重ねる
        k=np.clip(np.minimum(np.minimum(x,1-x)[None,:],np.minimum(y,1-y)[:,None])/.07,0,1);k=k*k*(3-2*k);t=a[...,3]/255;soft=np.clip((.97-t)/.12,0,1);t=t*(1-soft*(1-k))
        im=Image.fromarray((a[...,:3]*t[...,None]+255*(1-t[...,None])).clip(0,255).astype('uint8'))
        im.save(f'{dst}{c}.webp',quality=82,method=6);im.resize((800,600),Image.LANCZOS).save(f'{dst}m/{c}.webp',quality=80,method=6);print('T',c,flush=True)
