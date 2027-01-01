# トップで動かす3Dの家を書き出す（public/house.gz）。部品ごとに「どの工事で、いつ、どこから来るか」を持たせる
# 使い方: model/ の中で python export3d.py
import json,struct,sys
import numpy as np
exec(open('renew.py').read().split("if __name__=='__main__'")[0])
explode(0)
PART={'static':0,'roof':1,'wall':2,'solar':3,'garden':4,'scaf':5}
out={};balls=[]   # (材質, 部位, 新旧) ごとにまとめる
dg=None
def tri(o):
    e=o.evaluated_get(dg);me=e.to_mesh();me.calc_loop_triangles();W=np.array(o.matrix_world)
    v=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',v);v=v.reshape(-1,3)@W[:3,:3].T+W[:3,3]
    n=np.array([c.vector for c in me.corner_normals]).reshape(-1,3)@np.linalg.inv(W[:3,:3]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    L=np.array([t.loops for t in me.loop_triangles]).reshape(-1);vi=np.array([l.vertex_index for l in me.loops])
    p=v[vi[L]];q=n[L];e.to_mesh_clear();return p[:,[0,2,1]]*[1,1,-1],q[:,[0,2,1]]*[1,1,-1]
UP={'f2':1,'f2front':1,'roof':2,'pv':3}   # 分解するときに、いっしょに持ち上がる階
def put(o,part,state,ofs=(0,0,0),dl=0,m=None,inside=0,up=None):
    global dg
    m=m or o.data.materials[0].name;p,n=tri(o);c=(p.min(0)+p.max(0))/2
    if ofs=='grow':c[1]=p[:,1].min();ofs=(0,0,0)
    if up is None:up=UP.get(o.parent.name[2:],0) if o.parent else 0
    out.setdefault((m,part,state,up,inside),[]).append((p,n,c,ofs,dl))
def ctr(o):
    b=[o.matrix_world@Vector(k) for k in o.bound_box];return sum(b,Vector())/8
rnd=random.Random(3)
# 屋根は1枚ずつ張り替えるので、継ぎ目ごとに分けて作り直す
for o in list(G['roof'].children):
    if o.type=='MESH' and o.data.materials and o.data.materials[0].name=='metal' :bpy.data.objects.remove(o)
SEC='strip';strips=[];N=20;x0=-X-ovx-.03;w=(2*(X+ovx)+.06)/N
for s in(-1,1):
    for i in range(N):
        a=slope('roof',s,x0+i*w+.003,x0+(i+1)*w-.003,-.02 if s<0 else 0,hy+.03,.1,.16,'metal',0);b=slope('roof',s,x0+i*w-.012,x0+i*w+.012,0,hy+.03,.16,.2,'metal',0);strips.append((s,i,a,b))
trim=[bx('roof',x0,-x0,-.12,.12,Z3+rise+.155,Z3+rise+.215,'metal',.01)]
for s in(-1,1):
    gy=s*(hy+.09);gz=Z3+rise-hy*math.tan(ang)+.02;trim.append(bx('roof',x0,-x0,gy-.06,gy+.06,gz-.06,gz+.05,'metal',.012))
SEC='deck'
deck=[bx('base',-3.1,-.1,-3.95+i*.137,-3.95+i*.137+.13,.05,.34,'woody',.006) for i in range(9)]
tuft=[]
for i in range(620):
    x,y=(rnd.uniform(-3.45,6.0),rnd.uniform(-5.42,-3.05)) if i<520 else (rnd.uniform(-3.45,3.6),rnd.uniform(2.95,4.2))
    if (.6<x<1.85 and y<0) or (-3.2<x<0 and y>-4.05 and y<0):continue
    h=rnd.uniform(.05,.12);tuft.append(cyl('base',(x,y,.08),(x+rnd.uniform(-.04,.04),y+rnd.uniform(-.04,.04),.09+h),.022,'leaf2' if i%3 else 'lawn',4,.002))
# 足場（手前と右の面）と職人
scaf=[];SEC='scaf';yf=-Y-.85;xr=X+.95;top=Z3+.25
fx=[-X-.5+i*(2*X+1.45)/6 for i in range(7)];ry=[yf+i*(2*Y+1.2)/4 for i in range(5)]
def pipe(a,b,d):scaf.append((cyl('base',a,b,.028,'steel',8),d))
def plank(a,b,c,d_,z,d):scaf.append((bx('base',a,b,c,d_,z,z+.04,'ply',0),d))
for i,x in enumerate(fx):
    for y in(yf,yf+.6):pipe((x,y,.05),(x,y,top),i/7*.35)
for i,y in enumerate(ry):
    for x in(xr,xr-.6):pipe((x,y,.05),(x,y,top),.3+i/5*.25)
for k,z in enumerate((1.9,3.75)):
    pipe((fx[0],yf,z),(fx[-1],yf,z),.35+k*.12);pipe((fx[0],yf,z+.95),(fx[-1],yf,z+.95),.4+k*.12);pipe((xr,ry[0],z),(xr,ry[-1],z),.45+k*.12);pipe((xr,ry[0],z+.95),(xr,ry[-1],z+.95),.5+k*.12)
    for i in range(6):plank(fx[i]+.02,fx[i+1]-.02,yf+.04,yf+.56,z,.45+k*.12+i*.02)
    for i in range(4):plank(xr-.56,xr-.04,ry[i]+.02,ry[i+1]-.02,z,.5+k*.12+i*.02)
before=set(C.objects);man(-1.9,yf+.3,1.94);man(1.6,yf+.3,3.79);man2=[o for o in C.objects if o not in before]
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
for o,d in scaf:put(o,'scaf','new','grow' if o.dimensions.z>1 else (0,.6,0),d)
def ball(o,part,state,dl):
    p=o.location;m=o.data.materials[0].name;balls.append([m,PART[part],int(state=='old')]+[round(v,3) for v in(p.x,p.z,-p.y,o.scale.x,o.scale.z,o.scale.y)]+[round(dl,3)])
def any_(o,part,state,ofs,dl):
    if o.data.name.startswith('s') and o.scale.x!=1:ball(o,part,state,dl)
    else:put(o,part,state,ofs,dl)
for o in man2:any_(o,'scaf','new',(0,.4,0),.75)
for s,i,a,b in strips:
    d=i/N*.72+(.1 if s>0 else 0)
    for o in(a,b):put(o,'roof','old',(rnd.uniform(-.4,.4),2.2,.8 if s<0 else -.8),d,'oldroof');put(o,'roof','new',(0,2.6,.5 if s<0 else -.5),d)
for o in trim:put(o,'roof','old',(0,1.6,0),0,'oldroof');put(o,'roof','new',(0,1.4,0),.95)
for o in deck:c=ctr(o);put(o,'garden','new',(-1.6,.5,.6),.32+(c.y+4)/1.3*.2)
for o in tuft:c=ctr(o);put(o,'garden','new','grow',.12+(c.x+3.5)/9.6*.6)
done={o for o,_ in scaf}|set(man2)|set(trim)|set(deck)|set(tuft)|{o for *_,a,b in strips for o in(a,b)}
def wk(c):return min(1,max(0,((c.x+X)+(c.y+Y))/(2*X+2*Y)))
for o in list(C.objects):
    if o in done or o.type!='MESH' or not o.data.materials or o.name=='ground':continue
    m=o.data.materials[0].name;g=o.parent.name[2:];s=o['sec'] if 'sec' in o else '';c=ctr(o)
    if g in('f1','f2','f1front','f2front'):
        # 家の中のものは外から見えないので省く
        e=[o.matrix_world@Vector(k) for k in o.bound_box];mx=max(max(abs(v.x)-X,abs(v.y)-Y) for v in e)
        if mx<-.16-1e-3 and m not in('siding','wood','frame','glass'):put(o,'static','new',(0,0,0),0,inside=1);continue
        if m=='inner':
            put(o,'static','new',(0,0,0),0,'plain' if mx>-.01 else 'inner',0 if mx>-.01 else 1)
            continue
        any_(o,'static','new',(0,0,0),0);continue
    if g=='roof':any_(o,'static','new',(0,0,0),0);continue
    if g=='pv':
        d=(c.x+3.4)/6.8;r=min(1,max(0,(Z3+rise-c.z)/1.7))
        if m=='alu' and o.dimensions.x>3:put(o,'solar','new',(0,.8,0),0)
        else:
            i=int(min(5,max(0,(c.x+3.35)//1.11)));j=int(min(2,max(0,((-c.y)-.28)//.83)));put(o,'solar','new',(0,2.4,.6),.12+(j*6+i)/18*.62)
        continue
    if g=='equip':any_(o,'solar','new',(1.6,0,0),.78+max(0,min(1,(c.y+1.4)/3.6))*.18);continue
    if o in cr:put(o,'wall','old',(0,0,0),wk(c),up=int(c.z>Z2));continue
    if o in old:
        d=.02+(c.x+3.5)/9.6*.3
        if m=='soil':continue
        any_(o,'garden','old',(0,-1.0,0) if m=='block' else (0,-.1,0),.05 if m=='block' else d);continue
    if s=='ground' and (m=='ply' or (m=='conc' and o.dimensions.x>12)):put(o,'static','new',(0,0,0),0,up=9);continue
    if m=='lawn':put(o,'static','new',(0,0,0),0,'turf');continue
    if o in new and m=='woody':continue
    if s=='fence':put(o,'garden','new','grow' if m=='metal' else (0,.9,0),(.30 if m=='metal' else .4+c.z/1.6*.18)+(0 if c.y>4 else .06));continue
    if s=='carport':put(o,'garden','new','grow' if o.dimensions.z>1 else (0,1.6,0),.45 if o.dimensions.z>1 else(.6 if m=='alu' else .74));continue
    if o in new:any_(o,'garden','new','grow',.55+(c.x+3.5)/9.6*.3);continue
    any_(o,'static','new',(0,0,0),0)
# まとめて詰める：位置と中心は1/2000m、法線は8bit、動きは1/200m
buf=bytearray();meta=[]
for(m,part,state,up,inside),L in sorted(out.items()):
    P=np.concatenate([a[0] for a in L]);Nn=np.concatenate([a[1] for a in L]);R=np.concatenate([np.tile(np.r_[a[2],a[3],a[4]],(len(a[0]),1)) for a in L])
    A=np.hstack([np.round(P*2000),np.round(R[:,:3]*2000),np.round(Nn*127),np.round(R[:,3:6]*30),np.round(R[:,6:]*250)]).astype('i4')
    U,ix=np.unique(A,axis=0,return_inverse=True);ix=ix.reshape(-1);n=len(U)
    rec=dict(m=m,p=PART[part],o=int(state=='old'),l=up,q=inside,n=n,i=len(ix));big=n>65535
    def w_(a,t):
        while len(buf)%4:buf.append(0)
        k=len(buf);buf.extend(a.astype(t).tobytes());return k
    rec['pos']=w_(U[:,:3],'<i2');rec['cen']=w_(U[:,3:6],'<i2');rec['nor']=w_(U[:,6:9],'i1');rec['ofs']=w_(U[:,9:12],'i1');rec['dl']=w_(U[:,12:],'u1');rec['idx']=w_(ix,'<u4' if big else '<u2');rec['big']=int(big);meta.append(rec)
h=json.dumps(dict(meshes=meta,balls=balls),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
import gzip;open('../../public/house.gz','wb').write(gzip.compress(struct.pack('<I',len(h))+h+buf,9))
print('OUT',len(buf)//1024,'KB','verts',sum(r['n'] for r in meta))
for r in meta:print('OUT',r['m'],r['p'],r['o'],r['l'],r['q'],r['n'])
