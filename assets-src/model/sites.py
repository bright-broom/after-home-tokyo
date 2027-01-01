# 法人・土地・採用のページに使う模型。使い方： python sites.py factory land storage crew
import sys,re,os
# 追加： vacant（空き地） row（発電所の寄り）
src=open('house.py').read();os.makedirs('out',exist_ok=True)
helpers=src[:src.index('# ---- 敷地')];tail=src[src.index('# ---- 光と床'):]
pick=lambda a,b:src[src.index(a):src.index(b)]
trees=pick('def tree(','tree(-2.75');people=pick('def man(','man(2.35')
want=sys.argv[1:] or ['factory','land','storage','crew']
def panel(cx,cy,cz,w,l,tilt,g='base'):
    P=[bx(g,-w/2,w/2,-l/2,l/2,-.02,.02,'alu',.004),bx(g,-w/2+.02,w/2-.02,-l/2+.02,l/2-.02,.02,.026,'pv',0)]
    P+=[bx(g,-w/2+w*k/6-.004,-w/2+w*k/6+.004,-l/2+.02,l/2-.02,.026,.028,'grid',0) for k in range(1,6)]+[bx(g,-w/2+.02,w/2-.02,-l/2+l*k/4-.003,-l/2+l*k/4+.003,.026,.028,'grid',0) for k in range(1,4)]
    for o in P:o.location=(cx,cy,cz);o.rotation_euler=(math.radians(tilt),0,0)
def plate(x,y,top):
    bx('base',-x,x,-y,y,-.42,-.02,'ply',.02);bx('base',-x+.08,x-.08,-y+.08,y-.08,-.02,.03,top,0)
def fence(x0,x1,y0,y1,h=1.3):
    def run(p,q):
        n=max(1,round((Vector(q)-Vector(p)).length/1.6))
        for i in range(n+1):
            a=Vector(p).lerp(Vector(q),i/n);cyl('base',(a.x,a.y,.02),(a.x,a.y,h),.03,'alu',10)
        for z in(.35,.7,1.05,h-.03):cyl('base',(*p,z),(*q,z),.012,'alu',8)
    run((x0,y1),(x1,y1));run((x1,y1),(x1,y0));run((x0,y1),(x0,y0))
def truck(x,y,s=1):
    bx('base',x-1.0,x+1.0,y,y+3.6,.62,2.5,'white',.05);bx('base',x-.95,x+.95,y-1.35,y-.08,.45,1.3,'white',.12);bx('base',x-.9,x+.9,y-1.25,y-.1,1.2,2.05,'dark',.16);bx('base',x-.88,x+.88,y-1.1,y-.12,1.95,2.1,'white',.06);bx('base',x-.8,x+.8,y-1.0,y+3.5,.4,.62,'metal',.02)
    for a in(-.95,.95):
        for b in(-.75,2.7):cyl('base',(x+a-.1,y+b,.38),(x+a+.1,y+b,.38),.38,'dark',28);cyl('base',(x+a-.11,y+b,.38),(x+a+.11,y+b,.38),.19,'alu',20)
def unit(x,y,w=1.9,d=5.2,h=2.5):
    bx('base',x-w/2-.2,x+w/2+.2,y-d/2-.2,y+d/2+.2,.03,.22,'conc',.02);bx('base',x-w/2,x+w/2,y-d/2,y+d/2,.24,h,'white',.03)
    n=4
    for i in range(n):
        a=y-d/2+.12+i*(d-.24)/n;b=a+(d-.24)/n-.08
        bx('base',x+w/2,x+w/2+.025,a,b,.4,h-.18,'white',.01);cyl('base',(x+w/2+.05,b-.1,1.1),(x+w/2+.05,b-.1,1.5),.02,'dark',10)
        for k in range(9):bx('base',x+w/2+.022,x+w/2+.034,a+.12,b-.12,1.72+k*.05,1.735+k*.05,'dark',0)
    bx('base',x-w/2+.15,x+w/2-.15,y-d/2-.03,y-d/2,.4,h-.18,'white',.01)
    for k in range(8):bx('base',x-w/2+.35,x+w/2-.35,y-d/2-.045,y-d/2-.028,.7+k*.07,.72+k*.07,'dark',0)
    m=max(1,int(d//1.6));fr=min(.5,w*.3)
    for i in range(m):v=y-d/2+d*(i+.5)/m;cyl('base',(x,v,h),(x,v,h+.1),fr,'alu',36);cyl('base',(x,v,h+.1),(x,v,h+.105),fr*.84,'dark',36)
def pole(x,y,h=7.5):
    cyl('base',(x,y,0),(x,y,h),.13,'conc',20,.09)
    for z in(h-.5,h-1.3):
        cyl('base',(x-.95,y,z),(x+.95,y,z),.04,'alu',10)
        for k in(-.85,0,.85):cyl('base',(x+k,y,z),(x+k,y,z+.22),.05,'white',14)
def scene(n):
    global X,Y,T,Z1,Z2,Z3
    if n=='factory':
        plate(11,8,'conc');bx('base',-10.9,-7.6,-7.9,7.9,.03,.1,'lawn',.02);bx('base',7.8,10.9,-7.9,7.9,.03,.1,'lawn',.02)
        H=4.6;bx('base',-7,7,-3.2,6,.03,.5,'conc',.01);M['fac']=mat('fac',(.82,.82,.80),.5,bump=('x',3.2,.6));M['facy']=mat('facy',(.82,.82,.80),.5,bump=('y',3.2,.6))
        bx('base',-7,7,-3.16,5.96,.5,H,'fac',0);bx('base',-7.02,-6.98,-3.16,5.96,.5,H,'facy',0);bx('base',6.98,7.02,-3.16,5.96,.5,H,'facy',0);bx('base',-7.12,7.12,-3.32,6.12,H,H+.22,'metal',.02);bx('base',-6.9,6.9,-3.1,5.9,H+.2,H+.26,'plain',0)
        for x in(-5.2,-1.7):
            bx('base',x-1.35,x+1.35,-3.25,-3.12,.1,3.3,'frame',.01)
            for k in range(20):bx('base',x-1.25,x+1.25,-3.29,-3.2,.14+k*.155,.28+k*.155,'alu',.01)
            bx('base',x-1.7,x+1.7,-4.1,-3.2,3.45,3.55,'metal',.01)
        bx('base',1.0,2.0,-3.28,-3.12,.1,2.4,'frame',.01);bx('base',1.08,1.92,-3.3,-3.2,.12,2.32,'furn',.01)
        for x in(3.0,5.0):bx('base',x-.05,x+1.55,-3.26,-3.12,1.2,2.5,'frame',.01);bx('base',x+.03,x+1.47,-3.28,-3.2,1.28,2.42,'glass',0);bx('base',x+.72,x+.78,-3.3,-3.2,1.28,2.42,'frame',0)
        for y in(-1.4,1.0,3.4):bx('base',6.95,7.05,y,y+1.6,2.6,3.6,'frame',.01);bx('base',7.03,7.07,y+.07,y+1.53,2.67,3.53,'dark',0)
        for i in range(11):
            for j in range(6):panel(-6.0+i*1.2,-2.4+j*1.45,H+.55,1.14,1.2,12)
        for j in range(6):
            for x in(-6.5,6.5):bx('base',x-.03,x+.03,-2.95+j*1.45,-1.9+j*1.45,H+.26,H+.42,'alu',0)
        unit(9.1,1.2,1.5,3.6,2.1);truck(-1.7,-7.2);man(1.6,-4.4,.03);man(2.5,-4.9,.03);tree(-9.2,-5.6,3.2,.8,300);tree(-9.3,2.5,3.8,1,330);tree(9.3,-5.8,3.0,.8,300)
        day(46,36,4.8);look((23,-32,21),(.2,-.3,1.9),62)
    if n=='land':
        plate(12,8.5,'lawn');bx('base',-11.9,-8.9,-8.4,8.4,.03,.09,'grav',.01)
        for r in range(4):
            y=-5.4+r*3.7
            for i in range(14):
                for k in(0,1):
                    t=math.radians(20);q=(k-.5)*1.24;panel(-7.3+i*1.18,y+q*math.cos(t),1.25+q*math.sin(t),1.13,1.2,20)
            for i in range(8):
                x=-7.6+i*2.35;cyl('base',(x,y-.8,.03),(x,y-.8,.92),.045,'alu',12);cyl('base',(x,y+.8,.03),(x,y+.8,1.5),.045,'alu',12)
        fence(-8.6,11.4,-7.9,7.9);unit(-10.3,5.0,1.3,2.6,1.9);pole(-10.4,.9,7.2);man(-10.0,-4.4,.09);man(-9.4,-5.2,.09);tree(-10.8,-7.2,2.9,.7,280);tree(10.6,-7.6,0.9,.3,80)
        day(40,42,4.8);look((21,-33,22),(-.2,-.3,.9),60)
    if n=='storage':
        plate(11,7.5,'grav');bx('base',-10.9,10.9,-7.4,-5.4,.03,.1,'lawn',.02)
        for i in range(5):unit(-6.6+i*3.05,.9)
        bx('base',7.6,9.6,-2.2,2.6,.03,.22,'conc',.02);bx('base',7.8,9.4,-.2,2.3,.22,2.1,'white',.03);bx('base',7.95,9.25,-2.0,-.7,.22,1.7,'white',.03)
        for k in range(6):bx('base',9.4,9.46,-.05+k*.38,.15+k*.38,.5,1.8,'alu',.01)
        fence(-10.2,10.2,-4.9,6.8);pole(9.6,5.9,6.4);man(-3.2,-4.0,.03);man(-2.3,-4.3,.03);tree(-9.6,-6.3,2.8,.75,300);tree(6.8,-6.4,2.6,.7,280)
        day(42,40,4.8);look((22,-28,17),(.4,-.6,1.1),62)
def vacant():
    plate(12,8.5,'lawn');bx('base',-11.9,11.9,-8.4,-6.6,.03,.09,'grav',.01)
    for i in range(420):
        x,y=random.uniform(-11.4,11.4),random.uniform(-6.1,8.1)
        if random.random()<.75:sph('base',(x,y,.08),random.uniform(.05,.13),random.choice(('leaf','leaf2')),(1,1,1.3),1)
    fence(-11.4,11.4,-6.3,7.9,1.1);tree(-9.4,5.6,3.8,1.1,340);tree(8.8,6.0,3.2,.9,320);tree(9.9,-4.6,2.6,.7,260);pole(-10.6,-7.4,7.2)
    man(1.2,-7.3,.09);man(2.1,-7.6,.09)
    day(40,42,4.8);look((21,-33,20),(-.2,-.3,1.2),60)
def day(el,az,st):light(el,az,st)
for kind in want:
    if kind=='crew':
        exec(src.replace('man(2.35,-3.9,.09);man(-.6,-3.35,.34,s=.72)',''),globals())
        M['cap']=mat('cap',(.86,.42,.14),.35);M['vest']=mat('vest',(.10,.16,.28),.7)
        for x,y,z,s in((.1,-4.55,.09,1.02),(-1.0,-4.35,.09,.98),(1.25,-4.75,.12,.95),(2.6,-4.3,.09,1.0)):
            man(x,y,z,s=s);sph('base',(x,y,z+1.68*s),.128,'cap',(1,1.05,.8),3);cyl('base',(x,y,z+.8*s),(x,y,z+1.36*s),.142,'vest',20,.184)
        bx('base',1.12,1.42,-5.08,-5.02,1.05,1.42,'furn',.01);bx('base',1.15,1.39,-5.085,-5.075,1.08,1.36,'linen',0)
        explode(0);light(42,40,4.8);look((7.2,-15.5,4.0),(.75,-2.6,1.75),58,4)
    else:
        exec(helpers,globals());exec(trees,globals());exec(people,globals());exec(tail,globals());vacant() if kind=='vacant' else scene('land' if kind=='row' else kind)
        if kind=='row':light(38,48,4.8);look((13.5,-16.5,4.6),(3.6,-2.6,1.2),56,3)
    sc=float(os.environ.get('K','1'));shot(f'out/{kind}.png',int(1500*sc),int(1000*sc),int(os.environ.get('SP','40')));print('DONE',kind,flush=True)
if os.environ.get('K','1')=='1':
    from PIL import Image
    for n in want:
        x=Image.open(f'out/{n}.png');b=Image.new('RGBA',x.size,'#eef1f2');b.alpha_composite(x);b.convert('RGB').save(f'../../src/assets/{n}.webp',quality=84,method=6)
