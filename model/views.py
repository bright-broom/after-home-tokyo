
def V(n):
    explode(0)
    for g in G.values():
        for o in g.children:o.hide_render=False
    def hide(*gs):
        for g in gs:
            for o in G[g].children:o.hide_render=True
    def near(x0,x1,y0,y1,z=0):
        for o in G['base'].children:
            if o.type!='MESH':continue
            c=(o.matrix_world@o.data.vertices[0].co) if False else (o.location if o.location.length>.01 else sum((v.co for v in o.data.vertices),Vector())/len(o.data.vertices))
            if x0<c.x<x1 and y0<c.y<y1 and c.z>z:o.hide_render=True
    day=lambda:light(46,38,5.0)
    if n=='h': day();look((16,-23,15),(-.3,-.3,2.6),62)
    if n=='seq0': day();look((16,-23,17.5),(-.35,-.6,6.1),48)
    if n=='seq1': day();explode(1);look((16,-23,17.5),(-.35,-.6,6.1),48)
    if n=='t07': light(16,72,3.2,(1,.80,.58),(.84,.90,1),.75,8);look((17,-24,11),(-.2,0,2.8),60)
    if n=='t12': light(58,20,4.4);look((17,-24,11),(-.2,0,2.8),60)
    if n=='t17': light(9,-58,3.4,(1,.52,.26),(.78,.74,.92),.55,60);look((17,-24,11),(-.2,0,2.8),60)
    if n=='t21': light(40,40,.22,(.55,.68,1),(.10,.16,.36),.42,170);look((17,-24,11),(-.2,0,2.8),60)
    if n=='wall': light(42,62,4.0);look((20,-17,7),(.3,-.3,3.2),55)
    if n=='solar': light(38,48,4.6);look((7.5,-11.5,11.5),(1.0,-1.5,6.6),62,2.0)
    if n=='heat': light(46,66,4.8);near(5.9,6.2,-5,5,.1);look((11.5,-5.4,3.0),(3.9,.55,1.15),60,2.0)
    if n=='water': light(52,40,4.6);hide('f2','f2front','roof','pv','f1front');look((-1.3,-4.6,4.6),(1.75,.8,1.3),62,1.6)
    if n=='siding': light(40,62,4.2);near(4,6,-5.4,-3.5,.3);look((10.5,-9.5,3.4),(2.9,-2.2,3.2),52,2.4)
    if n=='roof': light(30,58,4.6);look((11.5,-9.0,8.6),(2.9,-.6,6.6),66,2.0)
    if n=='yard': light(36,36,4.6);look((-11.5,-13.5,4.4),(-3.9,-1.9,1.3),56,2.4)
