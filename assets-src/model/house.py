import bpy,math,random
from mathutils import Vector
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;C=S.collection
G={}
for g in ('base','f1','f1front','f2','f2front','roof','pv','equip'):
    e=bpy.data.objects.new('G_'+g,None);C.objects.link(e);G[g]=e
def mat(n,c,r=.6,m=0,bump=None,tr=0,em=0,alpha=1,noise=None):
    M=bpy.data.materials.new(n);M.use_nodes=True;t=M.node_tree;b=t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    b.inputs['Transmission Weight'].default_value=tr
    if em: b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    L=t.links;co=t.nodes.new('ShaderNodeTexCoord') if (bump or noise) else None
    if noise:
        nx=t.nodes.new('ShaderNodeTexNoise');nx.inputs['Scale'].default_value=noise[0];nx.inputs['Detail'].default_value=6
        mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=noise[2];L.new(co.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],nx.inputs['Vector'])
        rp=t.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.3;rp.color_ramp.elements[1].position=.72
        rp.color_ramp.elements[0].color=(*c,1);rp.color_ramp.elements[1].color=(*noise[1],1);L.new(nx.outputs[0],rp.inputs[0]);L.new(rp.outputs[0],b.inputs['Base Color'])
    if bump:
        ax,freq,st=bump
        if ax=='n':
            w=t.nodes.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=freq;w.inputs['Detail'].default_value=8;L.new(co.outputs['Object'],w.inputs['Vector']);out=w.outputs[0]
        else:
            # 溝：座標の小数部が小さい所だけへこませる
            sp=t.nodes.new('ShaderNodeSeparateXYZ');L.new(co.outputs['Object'],sp.inputs[0])
            def mt(op,a,bv):
                q=t.nodes.new('ShaderNodeMath');q.operation=op
                if hasattr(a,'node'):L.new(a,q.inputs[0])
                q.inputs[1].default_value=bv;return q.outputs[0]
            out=mt('GREATER_THAN',mt('FRACT',mt('MULTIPLY',sp.outputs[ax.upper()],freq),0),.09)
        bp=t.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=st;bp.inputs['Distance'].default_value=.02;L.new(out,bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
        if ax in 'xyz':
            mx=t.nodes.new('ShaderNodeMixRGB');mx.blend_type='MULTIPLY';mx.inputs[0].default_value=1
            g=t.nodes.new('ShaderNodeMapRange');L.new(out,g.inputs[0]);g.inputs[3].default_value=.52;g.inputs[4].default_value=1
            src=b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
            if src:L.new(src,mx.inputs[1])
            else: mx.inputs[1].default_value=(*c,1)
            L.new(g.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],b.inputs['Base Color'])
    return M
M=dict(
 siding=mat('siding',(.80,.80,.78),.7,bump=('z',5.2,.5)),
 plain=mat('plain',(.84,.835,.82),.75), inner=mat('inner',(.86,.85,.82),.8),
 wood=mat('wood',(.50,.29,.135),.5,noise=(3,(.64,.40,.21),(1,1,9)),bump=('x',7,.5)),
 woody=mat('woody',(.50,.29,.135),.5,noise=(3,(.64,.40,.21),(9,1,1)),bump=('y',5,.35)),
 furn=mat('furn',(.60,.40,.23),.5,noise=(4,(.70,.50,.30),(1,8,1))),
 ply=mat('ply',(.72,.56,.38),.55,noise=(2.5,(.80,.65,.47),(1,1,14))),
 metal=mat('metal',(.045,.052,.058),.38,.55), alu=mat('alu',(.55,.56,.57),.35,.9), steel=mat('steel',(.72,.73,.74),.18,1),
 frame=mat('frame',(.035,.038,.042),.4,.4), glass=mat('glass',(.80,.90,.94),.03,tr=1),
 pv=mat('pv',(.012,.03,.085),.12,.2), grid=mat('grid',(.35,.40,.46),.4,.5),
 conc=mat('conc',(.55,.55,.54),.85,bump=('n',18,.15)), grav=mat('grav',(.50,.49,.46),.95,bump=('n',60,1),noise=(55,(.72,.70,.66),(1,1,1))),
 lawn=mat('lawn',(.16,.26,.09),.95,bump=('n',70,1),noise=(26,(.27,.38,.14),(1,1,1))),
 leaf=mat('leaf',(.20,.31,.13),.9), leaf2=mat('leaf2',(.30,.41,.18),.9), bark=mat('bark',(.22,.15,.10),.9),
 white=mat('white',(.88,.88,.87),.35), fabric=mat('fabric',(.62,.66,.68),.95), linen=mat('linen',(.9,.89,.86),.95), dark=mat('dark',(.05,.055,.06),.5),
 tile=mat('tile',(.78,.84,.86),.3), fig=mat('fig',(.93,.93,.92),.6), water=mat('water',(.55,.78,.86),.05,tr=.6), copper=mat('copper',(.72,.36,.2),.3,1))
def link(o,g,m):
    if m:o.data.materials.append(M[m])
    if o.name not in C.objects:C.objects.link(o)
    o.parent=G[g];return o
def bx(g,x0,x1,y0,y1,z0,z1,m,bev=.008):
    me=bpy.data.meshes.new('b');cx,cy,cz=(x0+x1)/2,(y0+y1)/2,(z0+z1)/2;a,b,c=abs(x1-x0)/2,abs(y1-y0)/2,abs(z1-z0)/2
    v=[(i*a+cx,j*b+cy,k*c+cz) for i in(-1,1) for j in(-1,1) for k in(-1,1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.update()
    o=bpy.data.objects.new('b',me)
    if bev:
        w=o.modifiers.new('v','BEVEL');w.width=min(bev,min(a,b,c)*.9);w.segments=3 if bev>.03 else 2
        if bev>.03:
            for p in me.polygons:p.use_smooth=True
    return link(o,g,m)
def cyl(g,p,q,r,m,seg=24,r2=None):
    p,q=Vector(p),Vector(q);d=q-p
    me=bpy.data.meshes.new('c');n=seg;v=[];r2=r if r2 is None else r2
    for k,rr in((0,r),(d.length,r2)):
        for i in range(n):v.append((rr*math.cos(6.28318*i/n),rr*math.sin(6.28318*i/n),k))
    f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))]
    me.from_pydata(v,[],f);me.update()
    for P in me.polygons[:n]:P.use_smooth=True
    o=bpy.data.objects.new('c',me);o.location=p;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return link(o,g,m)
ball=None
def sph(g,p,r,m,sc=(1,1,1),sub=2):
    global ball
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1) if False else None
    import bmesh
    k=('s',sub,m)
    if k not in cache:
        me=bpy.data.meshes.new('s');bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);bm.to_mesh(me);bm.free()
        for P in me.polygons:P.use_smooth=True
        me.materials.append(M[m]);cache[k]=me
    o=bpy.data.objects.new('s',cache[k]);o.location=p;o.scale=(r*sc[0],r*sc[1],r*sc[2]);C.objects.link(o);o.parent=G[g];return o
cache={}
# 開口のある壁。ax='x' は x 方向に長い壁（y が厚み）
def wall(g,ax,a0,a1,t0,t1,z0,z1,ops,m,mi='inner',split=None):
    def P(u0,u1,w0,w1,mm=None):
        if u1-u0<1e-4 or w1-w0<1e-4:return
        o0,o1=(t0,t0+(t1-t0)*.55),(t0+(t1-t0)*.55,t1)
        for (q0,q1),mat_ in((o0,mm or m),(o1,mi)):
            (bx(g,u0,u1,q0,q1,w0,w1,mat_,0) if ax=='x' else bx(g,q0,q1,u0,u1,w0,w1,mat_,0))
    def seg(u0,u1,mm):
        us=sorted({u0,u1,*[v for o in ops for v in(o[0],o[1]) if u0<v<u1]})
        for i in range(len(us)-1):
            L,R=us[i],us[i+1];mid=(L+R)/2;zz=z0
            for o in sorted([o for o in ops if o[0]<=mid<=o[1]],key=lambda o:o[2]):
                P(L,R,zz,z0+o[2],mm);zz=z0+o[3]
            P(L,R,zz,z1,mm)
    for u0,u1,mm in(split or[(a0,a1,m)]):seg(u0,u1,mm)
    for o in ops:
        u0,u1,w0,w1=o[0],o[1],z0+o[2],z0+o[3];d0,d1=min(t0,t1)+.03,max(t0,t1)-.03;f=.055;k=o[4] if len(o)>4 else 'win'
        def F(a,b,c,d,mm,e0=d0,e1=d1):
            return bx(g,a,b,e0,e1,c,d,mm,.004) if ax=='x' else bx(g,e0,e1,a,b,c,d,mm,.004)
        ext=min(t0,t1)-.03 if t0<t1 else d0; e2=max(t0,t1)+.03 if t0>t1 else d1
        for a,b,c,d in((u0,u1,w0,w0+f),(u0,u1,w1-f,w1),(u0,u0+f,w0,w1),(u1-f,u1,w0,w1)):F(a,b,c,d,'frame',ext,e2)
        mid=(d0+d1)/2
        if k=='win':
            n=o[5] if len(o)>5 else 1
            for i in range(1,n):
                u=u0+(u1-u0)*i/n;F(u-f/2,u+f/2,w0,w1,'frame',mid-.03,mid+.03)
            F(u0+f,u1-f,w0+f,w1-f,'glass',mid-.006,mid+.006)
        else:
            F(u0+f,u1-f,w0+f,w1-f,'furn',mid-.03,mid+.03);h=u1-.2;yy=ext-.05
            cyl(g,(h,yy,w0+.7),(h,yy,w0+1.5),.016,'steel')
X,Y,T=3.6,2.7,.16;Z1,Z2,Z3=.40,3.10,5.78
# ---- 敷地
bx('base',-7.2,6.2,-5.6,4.6,-.42,-.02,'ply',.02);bx('base',-7.12,6.12,-5.52,4.52,-.02,.02,'conc',0)
bx('base',-3.55,6.12,-5.52,-2.95,.02,.09,'lawn',.02);bx('base',-7.12,-3.6,-5.52,4.52,.02,.06,'grav',.01);bx('base',3.7,6.12,-2.9,4.52,.02,.06,'grav',.01);bx('base',-3.55,3.7,2.85,4.52,.02,.09,'lawn',.02)
for i in range(6):bx('base',.72,1.72,-5.35+i*.42,-5.05+i*.42,.09,.13,'conc',.015)
bx('base',-X-.03,X+.03,-Y-.03,Y+.03,.02,Z1-.1,'conc',.01)
bx('base',-3.1,-.1,-3.95,-Y-.02,.05,.34,'woody',.01);bx('base',.55,1.95,-3.35,-Y-.02,.05,.3,'conc',.015);bx('base',.75,1.75,-3.65,-3.35,.05,.18,'conc',.015)
# 塀
for i in range(9):bx('base',-3.4,3.6,4.25,4.3,.12+i*.16,.24+i*.16,'wood',.004)
for x in(-3.4,-1.6,.2,2,3.55):bx('base',x-.03,x+.03,4.3,4.36,.05,1.62,'metal',.004)
for i in range(8):bx('base',5.98,6.03,-2.2,4.4,.12+i*.16,.24+i*.16,'wood',.004)
for y in(-2.2,0,2.2,4.35):bx('base',6.03,6.09,y-.03,y+.03,.05,1.46,'metal',.004)
# カーポート
for y in(-2.6,2.2):
    bx('base',-6.95,-6.83,y-.06,y+.06,.05,2.5,'alu',.01);bx('base',-6.95,-3.85,y-.05,y+.05,2.42,2.54,'alu',.01)
for x in(-6.95,-6.18,-5.4,-4.62,-3.89):bx('base',x-.025,x+.025,-3.3,2.9,2.54,2.6,'alu',.004)
bx('base',-6.95,-3.87,-3.3,2.9,2.6,2.625,'glass',0)
for y in(-3.3,2.9):bx('base',-6.98,-3.84,y-.03,y+.03,2.52,2.64,'alu',.006)
# 車（模型らしい簡略形）
bx('base',-6.2,-4.6,-2.2,1.5,.28,.86,'white',.2);bx('base',-6.08,-4.72,-1.25,1.25,.78,1.4,'dark',.22);bx('base',-6.02,-4.78,-1.0,1.05,1.3,1.44,'white',.07)
for x in(-6.2,-4.6):
    for y in(-1.45,.85):cyl('base',(x-.05,y,.34),(x+.05,y,.34),.3,'dark',32);cyl('base',(x-.06,y,.34),(x+.06,y,.34),.16,'alu',24)
for x in(-5.95,-4.85):bx('base',x-.14,x+.14,-2.215,-2.15,.6,.7,'steel',.02)
# 木
def tree(x,y,h,r,n,g='base',m=('leaf','leaf2')):
    cyl(g,(x,y,.05),(x+.05,y,h*.62),.05,'bark',10,.03)
    for i in range(7):
        a=random.random()*6.28;q=(x+math.cos(a)*r*.6,y+math.sin(a)*r*.6,h*(.62+random.random()*.25));cyl(g,(x+.03,y,h*(.35+random.random()*.25)),q,.018,'bark',6,.008)
    for i in range(n):
        while 1:
            p=[random.uniform(-1,1) for _ in range(3)];d=sum(t*t for t in p)
            if .12<d<1:break
        sph(g,(x+p[0]*r,y+p[1]*r,h*.78+p[2]*r*.95),random.uniform(.05,.115),random.choice(m),(1,1,.75),1)
tree(-2.75,-5.05,2.9,.62,300);tree(5.0,-4.5,2.7,.75,320);tree(5.2,3.6,3.5,.9,330);tree(-2.4,3.6,3.0,.8,240)
for i in range(16):
    x=2.3+i*.235
    for k in range(26):sph('base',(x+random.uniform(-.17,.17),-5.2+random.uniform(-.2,.2),.12+random.random()*.42),random.uniform(.05,.09),random.choice(('leaf','leaf2')),(1,1,.8),1)
# 人
def man(x,y,z,g='base',s=1):
    for k in(-.07,.07):cyl(g,(x+k,y,z),(x+k*.9,y,z+.8*s),.055,'fig',12,.07)
    cyl(g,(x,y,z+.76*s),(x,y,z+1.38*s),.13,'fig',16,.17);sph(g,(x,y,z+1.4*s),.16,'fig',(1.05,.7,.45));sph(g,(x,y,z+1.62*s),.115,'fig',(1,1,1.15))
    for k in(-.2,.2):cyl(g,(x+k,y,z+1.38*s),(x+k*1.15,y-.05,z+.78*s),.045,'fig',10,.035)
man(2.35,-3.9,.09);man(-.6,-3.35,.34,s=.72)
# ---- 1階
bx('f1',-X,X,-Y,Y,Z1-.1,Z1,'woody',0)
W1=[(-2.9,-.3,.02,2.2,'win',2),(.8,1.7,.02,2.25,'door'),(2.35,3.0,.95,2.1,'win')]
wall('f1front','x',-X,X,-Y,-Y+T,Z1,Z2-.12,W1,'siding',split=[(-X,.25,'siding'),(.25,X,'wood')])
wall('f1','x',-X,X,Y,Y-T,Z1,Z2-.12,[(-2.6,-1.2,.9,2.1,'win',2),(1.3,2.3,1.1,2.0,'win')],'siding')
wall('f1','y',-Y+T,Y-T,X,X-T,Z1,Z2-.12,[(-1.9,-.9,.9,2.1,'win',2)],'siding');wall('f1','y',-Y+T,Y-T,-X,-X+T,Z1,Z2-.12,[(-1.0,.6,.9,2.1,'win',2)],'siding')
bx('f1',.35,.45,-Y+T,-2.0,Z1,Z2-.12,'inner',0)
# キッチン
bx('f1',.75,3.0,.45,1.1,Z1,Z1+.86,'furn',.01);bx('f1',.7,3.05,.4,1.15,Z1+.86,Z1+.9,'white',.008);bx('f1',1.0,1.65,.58,.98,Z1+.895,Z1+.905,'steel',.004);bx('f1',2.1,2.75,.55,1.0,Z1+.9,Z1+.91,'dark',.004)
cyl('f1',(1.32,1.03,Z1+.9),(1.32,1.03,Z1+1.22),.016,'steel');cyl('f1',(1.32,1.03,Z1+1.22),(1.32,.8,Z1+1.2),.014,'steel');cyl('f1',(1.32,.8,Z1+1.2),(1.32,.8,Z1+.9),.009,'water');cyl('f1',(1.95,.7,Z1+.9),(1.95,.7,Z1+1.05),.04,'glass',24,.045);[sph('f1',(.95+random.uniform(-.09,.09),.95+random.uniform(-.06,.06),Z1+1.05+random.random()*.16),.05,'leaf2',(1,1,.6),1) for _ in range(24)];cyl('f1',(.95,.95,Z1+.9),(.95,.95,Z1+1.04),.06,'white',24,.075)
bx('f1',.6,3.3,2.0,Y-T,Z1,Z1+2.1,'furn',.01)
for i in range(1,4):bx('f1',.6+i*.675-.005,.6+i*.675+.005,1.985,2.0,Z1,Z1+2.1,'dark',0)
# 食卓・ソファ
bx('f1',-1.5,.1,.5,1.35,Z1+.68,Z1+.73,'furn',.01)
for x in(-1.42,.02):
    for y in(.58,1.27):bx('f1',x-.03,x+.03,y-.03,y+.03,Z1,Z1+.68,'furn',.004)
for x in(-1.1,-.3):
    for y,s in((.2,-1),(1.65,1)):bx('f1',x-.2,x+.2,y-.2,y+.2,Z1+.4,Z1+.45,'furn',.01);bx('f1',x-.2,x+.2,y+s*.18,y+s*.21,Z1+.45,Z1+.82,'furn',.01);[bx('f1',x+a-.015,x+a+.015,y+b-.015,y+b+.015,Z1,Z1+.4,'furn',0) for a in(-.17,.17) for b in(-.17,.17)]
bx('f1',-3.25,-2.4,-1.7,.5,Z1+.1,Z1+.42,'fabric',.06);bx('f1',-3.35,-3.1,-1.7,.5,Z1+.3,Z1+.82,'fabric',.07);bx('f1',-3.25,-2.4,-1.85,-1.65,Z1+.1,Z1+.6,'fabric',.06);bx('f1',-3.25,-2.4,.45,.65,Z1+.1,Z1+.6,'fabric',.06)
bx('f1',-2.1,-.3,-1.8,.0,Z1,Z1+.015,'linen',0);cyl('f1',(-1.5,-.9,Z1+.36),(-1.5,-.9,Z1+.4),.42,'furn',40);cyl('f1',(-1.5,-.9,Z1),(-1.5,-.9,Z1+.36),.05,'dark')
# ---- 2階
bx('f2',-X,X,-Y,Y,Z2-.12,Z2,'inner',0);bx('f2',-X+T,X-T,-Y+T,Y-T,Z2,Z2+.012,'woody',0)
wall('f2front','x',-X,X,-Y,-Y+T,Z2,Z3,[(-2.7,-1.1,.85,2.1,'win',2),(.7,2.7,.85,2.1,'win',2)],'siding')
wall('f2','x',-X,X,Y,Y-T,Z2,Z3,[(-2.5,-1.5,1,2.0,'win'),(1.4,2.2,1.2,2,'win')],'siding');wall('f2','y',-Y+T,Y-T,X,X-T,Z2,Z3,[(-1.5,.1,.85,2.1,'win',2)],'siding');wall('f2','y',-Y+T,Y-T,-X,-X+T,Z2,Z3,[(-.8,.6,.9,2.0,'win',2)],'siding')
bx('f2',.1,.2,-Y+T,Y-T,Z2,Z3-.3,'inner',0);bx('f2',.2,X-T,.75,.85,Z2,Z3-.3,'inner',0)
bx('f2',.2,X-T,.85,Y-T,Z2+.012,Z2+.03,'tile',0)
bx('f2',1.7,3.3,1.7,2.45,Z2,Z2+.55,'white',.06);bx('f2',1.8,3.2,1.8,2.35,Z2+.5,Z2+.54,'water',0);bx('f2',.35,1.1,2.0,2.5,Z2,Z2+.8,'furn',.01);bx('f2',.33,1.12,1.98,2.5,Z2+.8,Z2+.84,'white',.01)
def bed(x,y):
    bx('f2',x-.8,x+.8,y-1.05,y+1.05,Z2+.05,Z2+.28,'furn',.02);bx('f2',x-.78,x+.78,y-1.0,y+1.0,Z2+.28,Z2+.5,'linen',.07);bx('f2',x-.82,x+.82,y-1.03,y+.35,Z2+.36,Z2+.55,'fabric',.06);bx('f2',x-.8,x+.8,y+1.0,y+1.06,Z2,Z2+.95,'furn',.02)
    for k in(-.38,.38):bx('f2',x+k-.3,x+k+.3,y+.48,y+.9,Z2+.48,Z2+.62,'linen',.06)
bed(-1.7,1.2);bx('f2',1.1,2.9,-.0,.55,Z2+.7,Z2+.74,'furn',.01);[bx('f2',x-.02,x+.02,.0,.55,Z2,Z2+.7,'furn',0) for x in(1.14,2.86)];bx('f2',1.75,2.25,-.65,-.2,Z2+.42,Z2+.47,'fabric',.02);bx('f2',1.75,2.25,-.68,-.63,Z2+.47,Z2+.9,'fabric',.02);cyl('f2',(2,-.42,Z2),(2,-.42,Z2+.42),.03,'dark')
bx('f2',-3.3,-2.85,-2.4,-.9,Z2,Z2+2.0,'furn',.01)
# ---- 屋根（棟は x 方向）
ov=.55;ovx=.5;rise=1.75;hy=Y+ov;ang=math.atan2(rise,Y);n=Vector((0,-math.sin(ang),math.cos(ang)))
def slope(g,s,u0,u1,d0,d1,h0,h1,m,bev=.006):
    # s=-1 が手前の面。d は棟からの水平距離、h は面からの高さ
    ax=Vector((0,s*math.cos(ang),-math.sin(ang)));nn=Vector((0,s*math.sin(ang),math.cos(ang)));R=Vector((0,0,Z3+rise));L=1/math.cos(ang)
    v=[]
    for u in(u0,u1):
        for d in(d0,d1):
            for h in(h0,h1):v.append(R+Vector((u,0,0))+ax*d*L+nn*h)
    me=bpy.data.meshes.new('r');me.from_pydata([tuple(q) for q in v],[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);me.update();o=bpy.data.objects.new('r',me)
    if bev:w=o.modifiers.new('v','BEVEL');w.width=bev;w.segments=2
    return link(o,g,m)
for s in(-1,1):
    slope('roof',s,-X-ovx,X+ovx,0,hy,0,.1,'woody',0);slope('roof',s,-X-ovx-.03,X+ovx+.03,-.02 if s<0 else 0,hy+.03,.1,.16,'metal')
    k=-X-ovx
    while k<=X+ovx+.01:slope('roof',s,k-.012,k+.012,0,hy+.03,.16,.2,'metal',0);k+=.4
    gy=s*(hy+.09);gz=Z3+rise-(hy)*math.tan(ang)+.02
    bx('roof',-X-ovx-.03,X+ovx+.03,gy-.06,gy+.06,gz-.06,gz+.05,'metal',.012)
bx('roof',-X-ovx-.03,X+ovx+.03,-.12,.12,Z3+rise+.155,Z3+rise+.215,'metal',.01)
for sx in(-1,1):
    x0,x1=(X-T,X) if sx>0 else(-X,-X+T);me=bpy.data.meshes.new('g');q=[(-Y,Z3),(Y,Z3),(0,Z3+rise)]
    me.from_pydata([(x0,a,b) for a,b in q]+[(x1,a,b) for a,b in q],[],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]);me.update();link(bpy.data.objects.new('g',me),'roof','siding')
# 太陽光
pw,pl=1.08,.80
for i in range(6):
    for j in range(3):
        u=-3.35+i*(pw+.03);d=.28+j*(pl+.03);slope('pv',-1,u,u+pw,d,d+pl,.27,.31,'alu',.004);slope('pv',-1,u+.02,u+pw-.02,d+.02,d+pl-.02,.305,.315,'pv',0)
        for k in range(1,6):slope('pv',-1,u+pw*k/6-.003,u+pw*k/6+.003,d+.02,d+pl-.02,.315,.3165,'grid',0)
        for k in range(1,4):slope('pv',-1,u+.02,u+pw-.02,d+pl*k/4-.002,d+pl*k/4+.002,.315,.3165,'grid',0)
for j in(.5,1.0,1.4,1.85,2.2,2.6):slope('pv',-1,-3.4,3.35,j,j+.04,.2,.27,'alu',0)
# ---- 設備（右の外壁）
E=X+.08
bx('equip',X+.05,X+1.1,-.65,2.6,.04,.14,'conc',.012)
bx('equip',E+.05,E+.42,-.5,.35,.17,1.25,'white',.03);bx('equip',E+.42,E+.424,-.38,.23,1.05,1.12,'dark',0);bx('equip',E+.42,E+.426,.1,.2,.9,.96,'pv',0)
bx('equip',E+.05,E+.4,.6,1.4,.22,.92,'white',.02);cyl('equip',(E+.4,.9,.57),(E+.415,.9,.57),.27,'dark',40)
for r in(.08,.14,.2,.26):
    for i in range(40):pass
for i in range(9):bx('equip',E+.415,E+.425,.62,1.18,.3+i*.067,.308+i*.067,'white',0)
bx('equip',E+.05,E+.75,1.6,2.25,.2,2.05,'white',.03);bx('equip',E+.75,E+.756,1.75,2.1,.5,.95,'inner',.002)
cyl('equip',(E+.28,-1.35,.2),(E+.28,-1.35,1.35),.15,'steel',40);sph('equip',(E+.28,-1.35,1.35),.15,'steel',(1,1,.6),3);cyl('equip',(E+.28,-1.35,.06),(E+.28,-1.35,.2),.17,'dark',40)
for z in(.45,1.15):cyl('equip',(E+.12,-1.35,z),(E-.08,-1.35,z),.025,'copper',16)
cyl('equip',(E+.28,-1.35,.06),(E+.28,-1.75,.06),.025,'copper',16)
for y in(.0,1.0,1.9):cyl('equip',(E,y,1.0),(E,y,2.2 if y==.0 else 1.6),.02,'plain',12)
bx('equip',E-.06,E+.12,-.1,.25,2.0,2.45,'white',.02)
# 雨どい
for x in(X+.02,-X-.02):cyl('f2',(x,-Y-.02,Z2),(x,-Y-.02,Z3-.05),.035,'metal',14);cyl('f1',(x,-Y-.02,.1),(x,-Y-.02,Z2),.035,'metal',14)
# ---- 光と床
gp=bpy.data.meshes.new('p');gp.from_pydata([(-60,-60,-.42),(60,-60,-.42),(60,60,-.42),(-60,60,-.42)],[],[(0,1,2,3)]);ground=bpy.data.objects.new('ground',gp);C.objects.link(ground);ground.is_shadow_catcher=True
sl=bpy.data.lights.new('sun','SUN');sun=bpy.data.objects.new('sun',sl);C.objects.link(sun)
S.world=bpy.data.worlds.new('w');S.world.use_nodes=True;bg=S.world.node_tree.nodes['Background']
lamps=[]
for g,x,y,z,p in(('f1',-1.5,.2,Z2-.4,1),('f1',2,1.2,Z2-.4,1),('f1',2,-1.4,Z2-.4,.7),('f2',-1.7,0,Z3-.2,1),('f2',1.9,-.9,Z3-.2,1),('f2',2,1.7,Z3-.2,.7)):
    l=bpy.data.lights.new('l','POINT');l.shadow_soft_size=.25;l.color=(1,.72,.42);o=bpy.data.objects.new('l',l);o.location=(x,y,z);C.objects.link(o);o.parent=G[g];lamps.append((l,p))
cd=bpy.data.cameras.new('cam');cam=bpy.data.objects.new('cam',cd);C.objects.link(cam);S.camera=cam
def light(el,az,st,col=(1,.96,.9),wc=(.93,.96,1),ws=.78,lamp=0,soft=2.5):
    sun.rotation_euler=(math.radians(90-el),0,math.radians(az));sl.energy=st;sl.color=col;sl.angle=math.radians(soft)
    bg.inputs[0].default_value=(*wc,1);bg.inputs[1].default_value=ws
    for l,p in lamps:l.energy=lamp*p
def look(p,t,lens,fs=None):
    cam.location=p;cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();cd.lens=lens
    cd.dof.use_dof=bool(fs)
    if fs:cd.dof.aperture_fstop=fs;cd.dof.focus_distance=(Vector(t)-Vector(p)).length
def ease(t):t=max(0,min(1,t));return t*t*(3-2*t)
def explode(t):
    G['pv'].location.z=ease((t)/.75)*8.3;G['roof'].location.z=ease((t-.06)/.8)*6.5;G['f2'].location.z=ease((t-.14)/.86)*3.3
    G['f2front'].location=(0,-ease((t-.3)/.7)*1.75,G['f2'].location.z);G['f1front'].location=(0,-ease((t-.4)/.6)*1.75,0);G['equip'].location.x=ease((t-.3)/.7)*1.5
R=S.render;R.engine='CYCLES';S.cycles.device='CPU';S.cycles.use_denoising=True;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=7;S.cycles.transparent_max_bounces=12;S.cycles.caustics_reflective=False;S.cycles.caustics_refractive=False
R.film_transparent=True;R.use_persistent_data=True;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
R.image_settings.file_format='PNG';R.image_settings.color_mode='RGBA'
def shot(path,w,h,sp):
    R.resolution_x=w;R.resolution_y=h;S.cycles.samples=sp;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.03;R.filepath=path;bpy.ops.render.render(write_still=True)
