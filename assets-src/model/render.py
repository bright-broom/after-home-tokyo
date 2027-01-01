exec(open('house.py').read());exec(open('views.py').read())
import time,sys
import os
os.makedirs('out',exist_ok=True)
for n,w,h,sp in [('t07',1700,1160,40),('t12',1700,1160,40),('t17',1700,1160,48),('t21',1700,1160,64),('wall',1500,1200,40),('solar',1500,1000,40),('heat',1500,1000,40),('water',1500,1000,48),('siding',1500,1000,40),('roof',1500,1000,40),('yard',1500,1000,40)]:
    a=time.time();V(n)
    if n=='water':  # 台所の手前の仕切りを隠す
        for o in G['f1'].children:
            if o.type=='MESH':
                c=sum((v.co for v in o.data.vertices),Vector())/len(o.data.vertices)
                if abs(c.x-.4)<.06 and c.y<-1.9:o.hide_render=True
    shot(f'out/{n}.png',w,h,sp);print('T',n,time.time()-a,flush=True)
V('seq0')
for i in range(26):
    explode(i/25);shot(f'out/s{i:02d}.png',1080,1350,22);print('T',i,flush=True)
V('wall')
for k,m in M.items():
    t=m.node_tree;e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(1,1,1,1) if k=='siding' else (0,0,0,1);o=[x for x in t.nodes if x.type=='OUTPUT_MATERIAL'][0];t.links.new(e.outputs[0],o.inputs[0])
S.view_settings.view_transform='Raw';S.view_settings.look='None';S.cycles.use_denoising=False;ground.hide_render=True
shot('out/mask.png',1500,1200,32);print('DONE',flush=True)
