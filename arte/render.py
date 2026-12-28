# Gera toda a arte 3D do Melan Games.  blender -b -P arte/render.py -- <saida> [nomes...]
import bpy, sys, math, random
from mathutils import Vector
args = sys.argv[sys.argv.index('--')+1:]
SAIDA, SO = args[0], args[1:]
R = math.radians

def lin(h):
    h=h.lstrip('#'); f=lambda c: c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(cor, rug=.32, metal=0, sss=.12, trans=0, emi=0):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(cor); b.inputs['Roughness'].default_value=rug; b.inputs['Metallic'].default_value=metal
    b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Scale'].default_value=.12
    b.inputs['Coat Weight'].default_value=.35; b.inputs['Coat Roughness'].default_value=.12
    b.inputs['Transmission Weight'].default_value=trans
    if emi: b.inputs['Emission Color'].default_value=lin(cor); b.inputs['Emission Strength'].default_value=emi
    return m
def poe(o,m,liso=True):
    o.data.materials.clear(); o.data.materials.append(m)
    if liso and o.type=='MESH':
        for p in o.data.polygons: p.use_smooth=True
    return o
def esf(p,r,m,esc=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=p,rotation=[R(a) for a in rot]); o=bpy.context.object; o.scale=esc; return poe(o,m)
def cil(p,r,h,m,rot=(0,0,0),r2=None,bis=.05,v=64):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=p,rotation=[R(a) for a in rot]); o=bpy.context.object; poe(o,m)
    if bis: b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=5; b.limit_method='ANGLE'; b.angle_limit=R(40)
    return o
def cubo(p,t,m,rot=(0,0,0),bis=.15):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=[R(a) for a in rot]); o=bpy.context.object; o.scale=t
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); poe(o,m)
    b=o.modifiers.new('b','BEVEL'); b.width=bis; b.segments=8; return o
def toro(p,r,e,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=e,major_segments=72,minor_segments=24,location=p,rotation=[R(a) for a in rot]); return poe(bpy.context.object,m)
def tubo(pts,e,m,fechar=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=e; c.bevel_resolution=8; c.use_fill_caps=True
    s=c.splines.new('NURBS'); s.points.add(len(pts)-1)
    for a,b in zip(s.points,pts): a.co=(*b,1)
    s.use_endpoint_u=True; s.order_u=4; s.use_cyclic_u=fechar; s.resolution_u=16
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); c.materials.append(m)
    for q in (pts[0],pts[-1]):
        if not fechar: esf(q,e,m)
    return o
def placa(pts,prof,m,bis=.08,loc=(0,0,0),rot=(90,0,0)):
    c=bpy.data.curves.new('p','CURVE'); c.dimensions='2D'; c.fill_mode='BOTH'; c.extrude=prof; c.bevel_depth=bis; c.bevel_resolution=6
    s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for a,b in zip(s.points,pts): a.co=(b[0],b[1],0,1)
    s.use_cyclic_u=True
    o=bpy.data.objects.new('p',c); o.location=loc; o.rotation_euler=[R(a) for a in rot]; bpy.context.collection.objects.link(o); c.materials.append(m); return o
def letra(t,p,tam,m,rot=(90,0,0),prof=.05):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=tam; c.extrude=prof; c.bevel_depth=.02; c.align_x='CENTER'; c.align_y='CENTER'
    c.font=bpy.data.fonts.load('C:/Windows/Fonts/ariblk.ttf')
    o=bpy.data.objects.new('t',c); o.location=p; o.rotation_euler=[R(a) for a in rot]; bpy.context.collection.objects.link(o); c.materials.append(m); return o

PRETO='#1b1512'
def cara(y,z=0,s=1,feliz=True,dx=.34,x=0):
    k=mat(PRETO,.12,sss=0); w=mat('#ffffff',.2,emi=.6)
    for l in (-1,1):
        esf((x+l*dx*s,y,z+.08*s),.115*s,k,(1,.55,1.25)); esf((x+l*dx*s+.035*s,y-.062*s,z+.135*s),.036*s,w,(1,.5,1))
        esf((x+l*(dx+.24)*s,y+.09*s,z-.1*s),.095*s,mat('#ff8a8a',.6),(1,.35,.65))
    n=9; tubo([(x+.15*s*math.cos(R(200+i*140/(n-1))),y-.01*s,z-.02*s+.13*s*math.sin(R(200+i*140/(n-1)))) for i in range(n)],.028*s,k)
def folha(p,rot,c='#3f9b46',s=1,larg=.42):
    return esf(p,.5*s,mat(c,.4),(larg,.09,1),rot)

def av_melancia():
    o=esf((0,0,0),1,mat('#2f9e4f'),(1.04,1,.98))
    m=mat('#14612f')
    for a in range(0,360,36):
        pts=[]
        for i in range(15):
            t=R(8+i*164/14); w=.055*math.sin(i*2.1+a); f=R(a+18)+w
            pts.append((1.045*math.sin(t)*math.sin(f),-1.005*math.sin(t)*math.cos(f),.985*math.cos(t)))
        tubo(pts,.05,m)
    tubo([(0,0,.95),(.02,0,1.15),(.12,0,1.3),(.3,0,1.33)],.055,mat('#7a5a2c',.6)); cara(-1.0)
def av_abacaxi():
    esf((0,0,-.12),.92,mat('#ffb81f'),(.98,.95,1.08)); m=mat('#e58a0d')
    for i in range(130):
        z=1-2*(i+.5)/130; f=i*2.39996; r=math.sqrt(1-z*z)
        p=Vector((.9*r*math.cos(f),.875*r*math.sin(f),-.12+.99*z))
        if p.y<-.55 and abs(p.x)<.62 and abs(p.z+.05)<.36: continue
        esf(p,.075,m,(1,1,1))
    for a,h,t in [(0,1.05,0)]+[(a,.85,28) for a in range(0,360,60)]+[(a+30,.62,52) for a in range(0,360,60)]:
        o=esf((math.sin(R(t))*math.cos(R(a))*.42,math.sin(R(t))*math.sin(R(a))*.42,.93+.34*math.cos(R(t))*h),.42*h,mat('#38a34a',.4),(.36,.36,1),(0,t,a))
    cara(-.93,-.08)
def av_limao():
    esf((0,0,0),.95,mat('#d8ea2a'),(1,.97,.93)); esf((0,0,.86),.26,mat('#d8ea2a'),(1,1,.85)); esf((0,0,-.86),.24,mat('#d8ea2a'),(1,1,.7))
    tubo([(0,0,1.02),(0,0,1.14),(.05,0,1.22)],.05,mat('#7a5a2c',.6)); folha((.38,0,1.2),(0,68,0)); cara(-.93)
def av_uva():
    m=mat('#8a4be0')
    for z,n,r in [(.62,5,.5),(.1,7,.68),(-.42,5,.5),(-.86,1,0)]:
        for i in range(n):
            a=R(360*i/n+ (z*100)%40); esf((r*math.cos(a),r*math.sin(a),z),.36,m)
    esf((0,-.42,.1),.7,m,(1,.85,.86)); cara(-1.0,.1,.86)
    tubo([(0,0,.8),(0,0,1.1),(.1,0,1.25)],.06,mat('#7a5a2c',.6)); folha((-.36,0,1.12),(0,-70,0)); folha((.42,0,1.08),(0,75,0),s=.8)
def av_coco():
    esf((0,0,0),.98,mat('#8b5a35',.7),(1,.98,.98)); m=mat('#6d4122',.8); random.seed(3)
    for i in range(70):
        z=random.uniform(-.9,.95); f=random.uniform(0,6.28); r=math.sqrt(1-z*z)
        if math.sin(f)*r<-.6 and abs(z)<.45: continue
        tubo([(1.0*math.sqrt(max(0,1-(z+d)**2))*math.cos(f+d*.3),.98*math.sqrt(max(0,1-(z+d)**2))*math.sin(f+d*.3),.98*(z+d)) for d in (0,.03,.06,.09) if abs(z+d)<1][:4] or [(0,0,0)]*4,.016,m)
    esf((0,-.62,-.02),.62,mat('#fff3df',.5),(1.05,.66,.86)); cara(-1.03,-.02,.86)
    toro((.5,.0,.86),.17,.05,mat('#ff5a7a'),(60,30,0)); tubo([(.35,0,.7),(.45,0,1.1),(.62,0,1.42)],.05,mat('#ffffff')); 
def av_morango():
    o=esf((0,0,-.05),1,mat('#f5303f'),(.98,.92,1.02))
    for v in o.data.vertices:
        if v.co.z<0: k=1+.42*v.co.z*abs(v.co.z); v.co.x*=k; v.co.y*=k; v.co.z*=1.08
    s=mat('#ffd76a')
    for i in range(90):
        z=1-2*(i+.5)/90; f=i*2.39996; r=math.sqrt(1-z*z); k=1+.42*z*abs(z) if z<0 else 1
        p=(.985*r*k*math.cos(f),.925*r*k*math.sin(f),-.05+1.025*z*(1.08 if z<0 else 1))
        if p[1]<-.5 and abs(p[0])<.66 and abs(p[2]-.05)<.36: continue
        esf(p,.04,s,(1,1,1.5))
    for a in range(0,360,60): folha((.36*math.cos(R(a)),.36*math.sin(R(a)),.98),(0,76,a),s=.85,larg=.5)
    tubo([(0,0,.95),(0,0,1.15),(.07,0,1.28)],.055,mat('#2f7f38')); cara(-.92,.05)
def av_laranja():
    esf((0,0,0),1,mat('#ff8a1c',.42)); tubo([(0,0,.95),(0,0,1.08),(.03,0,1.16)],.055,mat('#5b7a2c',.6)); folha((.4,0,1.14),(0,66,0),s=1.05); folha((-.3,.1,1.1),(0,-60,20),s=.75); cara(-.98)
def av_abacate():
    def pera(y,e,m,ey):
        o=esf((0,y,-.1),1,m,(1,1,1))
        for v in o.data.vertices:
            z=v.co.z; k=(.92-.27*max(0,z+.1))*e; v.co.x*=k; v.co.y*=ey; v.co.z=z*1.12*e+(.06 if z>0 else 0)
        return o
    pera(.12,1.04,mat('#356b2c',.45),.62); pera(-.16,.92,mat('#dcec8a'),.5); esf((0,-.52,-.5),.36,mat('#8a5126',.25),(1,.75,1)); cara(-.63,.24,.8,dx=.3)

def garrafa(base=(0,0,0),rot=(0,0,0)):
    e=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(e)
    v=mat('#1f7a4a',.1,sss=0); ouro=mat('#ffc53d',.22,.75,0)
    perfil=[(0,-1.3),(.5,-1.3),(.55,-1.24),(.56,-1.1),(.56,.15),(.53,.35),(.42,.6),(.28,.84),(.205,1.05),(.19,1.3),(.19,1.62),(0,1.62)]
    me=bpy.data.meshes.new('g'); N=72; vs=[];fs=[]
    for r,z in perfil:
        for i in range(N): a=2*math.pi*i/N; vs.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(perfil)-1):
        for i in range(N): fs.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i))
    me.from_pydata(vs,[],fs); o=bpy.data.objects.new('g',me); bpy.context.collection.objects.link(o); poe(o,v)
    s=o.modifiers.new('s','SUBSURF'); s.levels=2; s.render_levels=2
    ps=[o,cil((0,0,1.32),.225,.66,ouro),toro((0,0,1.62),.2,.05,ouro),cil((0,0,-.45),.575,.82,mat('#fff3dc',.5),bis=.01),cil((0,0,-.45),.58,.1,mat('#ff4b57'),bis=.01)]
    for p in ps: p.parent=e
    return e
def rolha(p,rot):
    m=mat('#d9a566',.75); a=cil(p,.2,.34,m,rot,.17); v=Vector((0,0,1)); 
    from mathutils import Euler
    v.rotate(Euler([R(x) for x in rot])); esf(Vector(p)+v*.2,.25,m,(1,1,.75),rot)
def confete(n,c,r,sem=1):
    random.seed(sem); cs=['#ff4b57','#ffc53d','#3f6bff','#2ec4b6','#ff8fb8','#fff3dc']
    for i in range(n):
        d=Vector((random.gauss(0,1),random.gauss(0,.6),random.gauss(0,1))).normalized()*random.uniform(.45,1)*r
        q=Vector(c)+d; m=mat(cs[i%6],.35)
        if i%3: cubo(q,(.17,.05,.11),m,[random.uniform(0,180) for _ in '123'],.02)
        else: esf(q,.065,m)
def j_rolha():
    g=garrafa(); g.rotation_euler=(R(8),R(28),0); g.location=(-.42,0,-.35); g.scale=(1.05,)*3
    rolha((1.12,-.2,1.62),(0,36,0)); confete(34,(.95,0,1.12),1.05)
    for p,r in [((.55,-.1,1.3),.2),((.75,-.05,1.42),.15),((.45,-.05,1.5),.13)]: esf(p,r,mat('#fffaf0',.3))
def j_impostor():
    esf((0,0,-.2),1,mat('#ff8a1c',.42)); k=mat(PRETO,.2,sss=0)
    for l in (-1,1): toro((l*.36,-.98,-.02),.27,.055,k,(90,0,0)); esf((l*.36,-.93,-.02),.115,k,(1,.5,1.25)); esf((l*.36+.04,-1.0,.03),.035,mat('#ffffff',emi=.6)); cubo((l*.36,-1.04,.34),(.38,.09,.1),k,(0,l*14,0),.04)
    tubo([(-.1,-1.0,0),(0,-1.06,.04),(.05,-1.06,.04),(.1,-1.0,0)],.05,k); esf((0,-1.1,-.22),.19,mat('#ffb48a'),(1,1.1,1.1))
    for l in (-1,1): esf((l*.24,-1.05,-.47),.24,k,(1.15,.45,.5),(0,l*18,0)); esf((l*.48,-.95,-.5),.13,k,(1.3,.5,.5),(0,-l*25,0))
    f=mat('#4a3328',.7); cil((0,0,.66),1.12,.12,f,(0,0,0),1.05); cil((0,0,1.02),.72,.68,f,r2=.6,bis=.14); cil((0,0,.8),.735,.18,mat('#ff4b57'),r2=.71,bis=.02)
def j_rabisco():
    e=bpy.data.objects.new('l',None); bpy.context.collection.objects.link(e)
    ps=[cil((0,0,.2),.36,2.0,mat('#3f6bff'),v=6,bis=.06),cil((0,0,-1.1),.36,.62,mat('#f2c793',.6),(180,0,0),.13,bis=0),cil((0,0,-1.46),.125,.24,mat('#ff4b57'),(180,0,0),.02,bis=.01),cil((0,0,1.3),.37,.24,mat('#e8e8ee',.2,.8,0)),cil((0,0,1.6),.35,.42,mat('#ff8fb8'),bis=.14)]
    for p in ps: p.parent=e
    e.rotation_euler=(R(6),R(34),R(0)); e.location=(.42,-.25,.38)
    tubo([(-1.5,.1,-.3),(-1.2,.1,.75),(-.75,.1,.3),(-1.0,.1,-.75),(-.5,.1,-1.2),(-.1,.1,-.5),(-.45,.1,-.15),(-.6,.1,-.9),(-.35,-.1,-1.05)],.1,mat('#ff4b57'))
def j_sintonia():
    cil((0,.1,-.2),1.4,.4,mat('#fff3dc',.35),(90,0,0),bis=.12)
    cs=['#ff4b57','#ff9a1c','#ffd23d','#8fd14f','#ffd23d','#ff9a1c','#ff4b57']
    for i,c in enumerate(cs):
        a0,a1=180-i*180/7,180-(i+1)*180/7
        pts=[(1.18*math.cos(R(a0+(a1-a0)*t/8)),1.18*math.sin(R(a0+(a1-a0)*t/8))) for t in range(9)]+[(.45*math.cos(R(a1+(a0-a1)*t/8)),.45*math.sin(R(a1+(a0-a1)*t/8))) for t in range(9)]
        placa(pts,.05,mat(c),.012,(0,-.14,-.3))
    k=mat('#15211d',.2); cil((.34,-.33,.18),.055,1.15,k,(0,35,0),.03); cil((0,-.3,-.3),.24,.3,mat('#ff4b57'),(90,0,0),bis=.07)
    for x in (-.5,0,.5): esf((x,-.13,-.98),.1,mat('#2ec4b6'),(1,.6,1))
def j_cem():
    for t,p,c,r in [('1',(-.72,0,-.75),'#ffc22e',(0,0,-8)),('100',(.72,.1,-.72),'#ff4b57',(0,0,10)),('50',(.02,0,.6),'#fff3dc',(0,-7,3))]:
        cubo(p,(1.26,1.26,1.26),mat(c),r,.2); o=letra(t,(0,0,0),.86 if len(t)<2 else (.72 if len(t)<3 else .5),mat('#15211d',.3))
        from mathutils import Euler
        q=Euler([R(x) for x in r]); v=Vector((0,-.65,0)); v.rotate(q); o.location=Vector(p)+v; o.rotation_euler=(R(90),R(r[1]),R(r[2]))
def ovelha(p,s,la,pe,olhar=0):
    x,y,z=p; m=mat(la,.8); random.seed(5)
    for i in range(46):
        zz=1-2*(i+.5)/46; f=i*2.39996; r=math.sqrt(1-zz*zz); esf((x+s*.8*r*math.cos(f),y+s*.7*r*math.sin(f),z+s*.62*zz),s*.27,m)
    esf(p,s*.75,m); k=mat(pe,.4); esf((x+olhar,y-s*.86,z+s*.12),s*.42,k,(.85,.7,1.05))
    for i in range(6): esf((x+olhar+s*.24*math.cos(i*1.05),y-s*.82,z+s*.55+s*.06*math.sin(i*1.05)),s*.19,m)
    for l in (-1,1):
        esf((x+olhar+l*s*.42,y-s*.78,z+s*.2),s*.18,k,(1.3,.5,.6),(0,l*25,0)); esf((x+olhar+l*s*.15,y-s*1.13,z+s*.2),s*.09,mat('#ffffff',.2,emi=.3)); esf((x+olhar+l*s*.15,y-s*1.205,z+s*.2),s*.045,mat('#000000',.1))
        cil((x+l*s*.35,y-s*.3,z-s*.85),s*.12,s*.5,k); cil((x+l*s*.35,y+s*.3,z-s*.85),s*.12,s*.5,k)
def j_manada():
    ovelha((-.85,.5,.35),.72,'#fffaf0','#e0b28e'); ovelha((.95,.6,.42),.72,'#fffaf0','#e0b28e'); ovelha((.05,-.5,-.35),.88,'#3a3340','#17131a')
def j_casal():
    m=mat('#f0263c',.12)
    esf((-.72,0,-.55),.78,m); esf((.74,.1,-.45),.78,mat('#c9184f',.12)); cara(-.76,-.52,.78,x=-.7); cara(-.66,-.42,.78,x=.72)
    v=mat('#4e8b2f',.4); tubo([(-.72,0,.12),(-.6,0,.6),(-.25,0,1.1),(.15,0,1.35)],.055,v); tubo([(.74,.1,.22),(.7,.05,.7),(.45,0,1.1),(.15,0,1.35)],.055,v); folha((.62,0,1.42),(0,74,0),s=1.05)
    h=[(.42*16*math.sin(t)**3/16,.42*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))/16) for t in [.32+(2*math.pi-.64)*i/50 for i in range(51) if abs(i-25)>3]]
    placa(h,.07,mat('#fff3dc'),.06,(-.62,-.2,1.22),(90,14,0))
def j_relampago():
    placa([(.25,1.5),(-.85,-.15),(-.12,-.15),(-.42,-1.5),(.88,.35),(.12,.35),(.62,1.5)],.2,mat('#ffd23d',.2),.1,(0,0,0),(90,0,8))
    for p,s in [((-1.05,0,.85),.2),((1.15,.1,-.55),.16),((-.95,-.1,-.95),.13),((1.05,0,1.05),.12)]:
        placa([(s*(2 if i%2==0 else .7)*math.sin(R(i*45)),s*(2 if i%2==0 else .7)*math.cos(R(i*45))) for i in range(8)],.05,mat('#fff3dc'),.03,p)
def semente(x,z,rot,y=-.5,e=1):
    k=mat('#3b0a18',.15,sss=0); o=esf((x,y,z),.13*e,k,(.8,.5,1.25),(0,rot,0))
    for v in o.data.vertices:
        if v.co.z>0: f=1-.75*(v.co.z/(.13*e))**1.5; v.co.x*=f; v.co.y*=f
def logo():
    # a sacola de melancia da marca
    def meio(r,f=.94): return [(-r,.12),(-r,0)]+[(-r*math.cos(R(i*180/48)),-r*f*math.sin(R(i*180/48))) for i in range(1,48)]+[(r,0),(r,.12)]
    placa(meio(1.42),.34,mat('#0e6a43'),.09,(0,.02,.2)); placa(meio(1.2),.4,mat('#ddf3c8'),.05,(0,0,.215)); placa(meio(1.05),.45,mat('#ff365b'),.05,(0,0,.23))
    v=mat('#0e6a43'); n=24
    tubo([(-.55,0,.25),(-.55,0,.55)]+[(-.55*math.cos(R(i*180/n)),0,.8+.55*math.sin(R(i*180/n))) for i in range(n+1)]+[(.55,0,.55),(.55,0,.25)],.125,v)
    for x,z,r in [(-.52,-.06,16),(0,-.06,0),(.52,-.06,-16),(-.26,-.5,10),(.26,-.5,-10)]: semente(x,z,r)
def grupo(ps,rot,loc=(0,0,0),esc=1):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e)
    for p in ps: p.parent=e
    e.rotation_euler=[R(a) for a in rot]; e.location=loc; e.scale=(esc,)*3; return e
ACO=lambda: mat('#39424a',.28,.85,0)
PRT=lambda: mat('#171b1e',.5,.1,0)
VRD=lambda: mat('#0e6a43',.45,0,0)
def pecas_pistola():
    a,k,v=ACO(),PRT(),VRD(); ps=[cubo((0,.45,.16),(.36,2.1,.36),a,bis=.06),cubo((0,.4,-.1),(.32,1.9,.2),k,bis=.05),cubo((0,-.42,-.68),(.33,.52,1.15),k,(-15,0,0),.09),cubo((0,-.42,-.62),(.36,.36,.7),v,(-15,0,0),.06),toro((0,.12,-.36),.21,.045,k,(0,90,0)),cubo((0,.1,-.32),(.07,.08,.24),a,(18,0,0),.03),cil((0,1.52,.18),.1,.12,mat('#0a0c0d',.4),(90,0,0),bis=.01),cubo((0,1.36,.38),(.06,.1,.1),mat('#ff365b',.3,emi=1.5),bis=.02)]
    ps+=[cubo((l*.09,-.5,.38),(.07,.1,.1),k,bis=.02) for l in (-1,1)]+[cubo((l*.182,-.35+i*.09,.16),(.02,.035,.26),k,bis=.008) for l in (-1,1) for i in range(5)]
    return ps
def arma_pistola(): grupo(pecas_pistola(),(14,0,17),(.05,-.1,.05),1.02)
def arma_fuzil():
    a,k,v=ACO(),PRT(),VRD()
    grupo([cubo((0,0,0),(.34,1.5,.42),k,bis=.07),cubo((0,1.25,.04),(.3,1.15,.3),v,bis=.07),cil((0,2.25,.06),.075,1.1,a,(90,0,0),bis=.01),cil((0,2.85,.06),.12,.3,k,(90,0,0),bis=.03),cubo((0,.35,-.62),(.22,.42,.95),k,(14,0,0),.07),cubo((0,-.5,-.5),(.24,.32,.75),k,(-18,0,0),.08),cubo((0,-1.05,-.05),(.24,.85,.42),v,bis=.1),cubo((0,.15,.3),(.13,1.1,.1),a,bis=.02),cil((0,.05,.5),.2,.5,k,(90,0,0),bis=.03),cil((0,-.21,.5),.16,.02,mat('#ff365b',.1,emi=1.2),(90,0,0),bis=0),cubo((0,1.72,.32),(.06,.1,.3),k,bis=.02)],(13,0,16),(.12,.1,-.05),.86)
def arma_sniper():
    a,k,v=ACO(),PRT(),VRD()
    grupo([cubo((0,-.1,-.02),(.3,2.0,.36),v,bis=.1),cil((0,2.0,.1),.07,2.6,a,(90,0,0),bis=.01),cil((0,3.3,.1),.12,.36,k,(90,0,0),bis=.03),cubo((0,-1.2,-.12),(.27,.8,.52),v,bis=.12),cubo((0,.35,-.35),(.2,.42,.4),k,bis=.06),cubo((0,-.55,-.42),(.22,.3,.6),k,(-20,0,0),.08),cil((0,.05,.5),.14,1.2,k,(90,0,0),bis=.02),cil((0,.72,.5),.22,.36,k,(90,0,0),.17,bis=.03),cil((0,-.62,.5),.2,.28,k,(90,0,0),bis=.03),cil((0,-.77,.5),.16,.02,mat('#ff365b',.08,emi=1.4),(90,0,0),bis=0),cubo((0,.3,.27),(.1,.12,.24),a,bis=.02),cubo((0,-.3,.27),(.1,.12,.24),a,bis=.02),cil((.24,-.35,.08),.04,.3,a,(0,90,0),bis=.01),esf((.42,-.35,.08),.085,k)],(12,0,15),(.1,.05,-.1),.8)
def j_tiro():
    e=grupo(pecas_pistola(),(0,0,90),(.62,0,-.1),1.12); e.rotation_euler=(R(4),R(-12),R(78))
    def est(n,r1,r2,c,p):
        placa([((r1 if i%2==0 else r2)*math.sin(R(i*180/n)),(r1 if i%2==0 else r2)*math.cos(R(i*180/n))) for i in range(2*n)],.05,mat(c,.4,emi=.35),.02,p)
    est(9,.78,.42,'#ff365b',(-1.28,.1,.42)); est(8,.5,.25,'#ffe27a',(-1.28,-.02,.42)); est(7,.24,.12,'#ffffff',(-1.28,-.14,.42))
def j_stop():
    oct=lambda r:[(r*math.cos(R(22.5+45*i)),r*math.sin(R(22.5+45*i))) for i in range(8)]
    placa(oct(1.42),.16,mat('#ffffff'),.08,(0,0,.1)); placa(oct(1.24),.2,mat('#ff365b'),.05,(0,0,.1))
    letra('STOP',(0,-.27,.1),.82,mat('#ffffff',.3)); cil((0,.12,-1.4),.09,1.1,mat('#0e6a43'))
def j_bomba():
    esf((0,0,-.25),1.1,mat('#2b1a22',.18)); cil((.5,0,.72),.3,.28,mat('#4a3340',.3),(0,30,0),bis=.05)
    tubo([(.56,0,.82),(.72,0,1.12),(1.0,0,1.2),(1.2,0,1.02)],.06,mat('#e8c79a',.7))
    w=mat('#ffffff',.2,emi=.3); k=mat('#15060b',.1,sss=0)
    for l in (-1,1): esf((l*.36,-1.0,-.1),.24,w,(1,.5,1.15)); esf((l*.33,-1.115,-.1),.11,k,(1,.5,1.1)); cubo((l*.38,-1.08,.24),(.44,.1,.1),mat('#ff365b'),(0,l*20,0),.04)
    tubo([(.26*math.cos(R(20+i*17.5)),-1.06,-.72+.17*math.sin(R(20+i*17.5))) for i in range(9)],.045,w)
    for n,r,c,y in [(8,.42,'#ff365b',0),(7,.27,'#ffe27a',-.1)]: placa([((r if i%2==0 else r*.5)*math.sin(R(i*180/n)),(r if i%2==0 else r*.5)*math.cos(R(i*180/n))) for i in range(2*n)],.04,mat(c,.4,emi=.6),.02,(1.24,y,1.0))
def j_lorota():
    esf((-.2,0,-.05),1.05,mat('#ffcf5a',.4)); k=mat(PRETO,.12,sss=0); w=mat('#ffffff',.2,emi=.6)
    for l in (-1,1): esf((-.2+l*.36,-1.0,.22),.12,k,(1,.55,1.25)); esf((-.16+l*.36,-1.065,.28),.037,w); tubo([(-.2+l*.36-.17,-.98,.5+l*.05),(-.2+l*.36,-1.0,.57+l*.05),(-.2+l*.36+.17,-.98,.5+l*.05)],.032,k)
    cil((.42,-1.45,.05),.15,1.7,mat('#ff9a5c',.4),(62,0,52),.12,bis=.05); esf((1.06,-1.95,.44),.17,mat('#ff365b'))
    tubo([(-.45,-.97,-.42),(-.3,-1.0,-.5),(-.1,-1.0,-.5),(.12,-.93,-.36)],.04,k)
    tubo([(-.3,0,.95),(-.3,0,1.15),(-.2,0,1.3)],.055,mat('#0e6a43')); folha((.1,0,1.28),(0,70,0),'#0e6a43')
def j_testa():
    esf((0,0,-.35),1.05,mat('#ff8fa6',.4)); k=mat(PRETO,.12,sss=0); w=mat('#ffffff',.2,emi=.6)
    for l in (-1,1): esf((l*.36,-1.0,-.42),.12,k,(1,.55,1.25)); esf((l*.36+.04,-1.065,-.36),.037,w); esf((l*.62,-.86,-.62),.1,mat('#ff365b',.6),(1,.35,.65)); esf((l*.98,-.62,.42),.24,mat('#ff8fa6',.4),(1,.8,1))
    esf((0,-1.02,-.72),.13,k,(1,.5,.9))
    cubo((0,-.86,.62),(1.75,.16,1.0),mat('#3b0a18',.3),(-10,0,0),.07); cubo((0,-.95,.62),(1.58,.06,.84),mat('#ddf3c8',.4,emi=.15),(-10,0,0),.03); letra('?',(0,-.99,.62),.85,mat('#ff365b',.3),(80,0,0))
def j_cidade():
    def casa(x,y,h,l,c,t):
        cubo((x,y,-1.25+h/2),(l,.6,h),mat(c,.5),bis=.05); cil((x,y,-1.25+h+.2),l*.82,.44,mat(t,.5),(0,0,45),.05,bis=.02,v=4)
        for a in (-.2,.2): cubo((x+a*l,y-.31,-1.25+h*.62),(.17*l+.04,.04,.24),mat('#ffe27a',.4,emi=1.6),bis=.02)
    casa(-.95,.1,.9,.85,'#ddf3c8','#0e6a43'); casa(0,-.15,.66,.9,'#ff8fa6','#3b0a18'); casa(.95,.1,1.05,.8,'#ffffff','#ff365b')
    esf((.05,.6,.62),.8,mat('#ffe27a',.45,emi=.12)); k=mat(PRETO,.2,sss=0)
    for l in (-1,1): tubo([(.05+l*.28-.13,-.17,.62),(.05+l*.28,-.2,.54),(.05+l*.28+.13,-.17,.62)],.03,k)
    esf((.05,-.2,.34),.07,k,(1,.5,1)); m=mat('#ff365b',.5); cil((-.02,.6,1.36),.62,.75,m,(0,-14,0),.12,bis=.05); toro((.07,.6,1.08),.6,.13,mat('#ffffff',.8),(0,-14,0)); esf((-.12,.55,1.78),.17,mat('#ffffff',.8))

def j_batatacostas(): j_batata(False)
def j_batata(rosto=True):
    # caixinha de batata frita com cara de quem vigia
    import random; random.seed(7); y=mat('#ffd34d',.45)
    for i in range(13): cubo((-.72+.12*i,.12*((i%3)-1),.62+random.uniform(-.05,.32)),(.17,.17,1.5),y,(random.uniform(-6,6),(i-6)*2.2,0),.03)
    placa([(-.78,-1.35),(.78,-1.35),(1.05,.35),(.5,.16),(0,.1),(-.5,.16),(-1.05,.35)],.4,mat('#ff365b',.35),.1)
    if not rosto: return
    w=mat('#ffffff',.2,emi=.3); k=mat(PRETO,.12,sss=0)
    for l in (-1,1): esf((l*.34,-.5,-.35),.26,w,(1,.5,1.05)); esf((l*.3,-.63,-.33),.12,k,(1,.5,1)); cubo((l*.36,-.6,-.02),(.5,.12,.11),k,(0,l*14,0),.04)
    tubo([(-.2,-.52,-.88),(.2,-.52,-.88)],.045,k)
def j_cacada():
    v=mat('#0e6a43',.35); g=grupo([toro((0,0,.0),.86,.15,v,(90,0,0)),cil((0,0,-1.35),.15,1.05,mat('#ff365b',.35),bis=.06),cil((0,0,-.93),.12,.22,mat('#ffe27a',.3),bis=.03),cil((0,.03,0),.8,.05,mat('#e9fbff',.08,emi=.12),(90,0,0),bis=.01)],(0,38,-8),(.12,0,.3),1.0)
    w=mat('#ffffff',.2,emi=.3); k=mat(PRETO,.12,sss=0)
    esf((.12,-.12,.3),.52,w,(1,.45,1)); esf((.04,-.32,.28),.26,mat('#9ed98c',.25),(1,.4,1)); esf((.02,-.41,.27),.14,k,(1,.4,1)); esf((.1,-.47,.35),.05,mat('#ffffff',.1,emi=1))
    for x,z,r in [(-1.25,1.0,.0),(1.42,-.55,.0)]: placa([((.26 if i%2==0 else .1)*math.sin(R(i*45)),(.26 if i%2==0 else .1)*math.cos(R(i*45))) for i in range(8)],.08,mat('#ffe27a',.4,emi=.4),.03,(x,0,z))

def arma_garrafa():
    g=garrafa(); g.rotation_euler=(R(-74),0,R(9)); g.scale=(1,1,1); rolha((-.27,1.86,.55),(-74,0,9))
def arma_agua():
    a=mat('#ff7a1a'); b=mat('#2ec4b6'); c=mat('#ffd23d')
    ps=[cubo((0,0,0),(.62,1.5,.6),a,(0,0,0),.2),cil((0,1.35,.08),.2,1.3,b,(90,0,0)),cil((0,2.0,.08),.28,.26,c,(90,0,0),bis=.08),
        esf((0,-.25,.5),.4,mat('#6fd6ff',.08,sss=0),(.9,1.3,.75)),cil((0,-.25,.84),.14,.14,c),cubo((0,-.5,-.6),(.4,.44,1.0),b,(-14,0,0),.15),cubo((0,.85,.36),(.09,.2,.16),c,bis=.04),toro((0,.08,-.42),.2,.055,b,(0,90,0))]
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e)
    for p in ps: p.parent=e
    e.rotation_euler=(R(20),0,R(20)); e.location=(.1,0,-.05)

ARMAS=('arma_garrafa','arma_agua','arma_pistola','arma_fuzil','arma_sniper')
def render(nome,f):
    limpar(); sc=bpy.context.scene; f()
    sc.render.engine='CYCLES'
    pr=bpy.context.preferences.addons['cycles'].preferences if 'cycles' in bpy.context.preferences.addons else None
    if pr:
        for t in ('OPTIX','CUDA'):
            try: pr.compute_device_type=t; pr.get_devices(); break
            except Exception: pass
        for d in pr.devices: d.use=d.type!='CPU'
        sc.cycles.device='GPU'
    sc.cycles.samples=96; sc.cycles.use_denoising=True; sc.render.film_transparent=True
    sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
    sc.render.resolution_x=sc.render.resolution_y=1024 if nome in ('logo',)+ARMAS else 768
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.9,1); w.node_tree.nodes['Background'].inputs[1].default_value=.42
    arma=nome in ARMAS
    def luz(p,e,t,c):
        l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=t; l.color=c; o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
    if arma: luz((-3,-3,5),380,3,(1,.95,.88)); luz((4,1,3),200,2,(.7,.85,1)); luz((0,4,4),150,2,(1,.8,.6))
    else: luz((-3.5,-4.5,5),420,3,(1,.96,.9)); luz((4.5,-3,1.5),110,3,(1,.85,.8)); luz((2.5,4,4.5),420,2.5,(1,1,1)); luz((-4,3,0),120,2,(.8,.9,1))
    cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); bpy.context.collection.objects.link(co); sc.camera=co
    if arma: pos,alvo,cam.lens=(-.95,-4.3,1.75),(-.1,.3,.12),52
    else: pos,alvo,cam.lens=(0,-9,1.7),(0,0,.12),85
    if nome=='logo': alvo=(0,0,.1); cam.lens=80
    if nome in ('j_cidade','j_stop','j_lorota','j_testa','j_tiro','j_bomba','j_batata','j_batatacostas','j_cacada'): cam.lens=74
    if nome=='j_lorota': alvo=(.2,0,.12)
    if nome=='j_cidade': alvo=(0,0,.25)
    if nome=='j_rolha': alvo=(.15,0,.35); cam.lens=74
    if nome=='j_relampago': cam.lens=76
    if nome=='j_casal': alvo=(0,0,.3); cam.lens=80
    if nome=='j_manada': alvo=(0,0,.0); cam.lens=88
    co.location=pos; co.rotation_euler=(Vector(alvo)-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'{SAIDA}/{nome}.png'; bpy.ops.render.render(write_still=True)
todos={k:v for k,v in globals().items() if k.startswith(('av_','j_','arma_')) or k=='logo'}
for n,f in todos.items():
    if not SO or any(n.startswith(s) for s in SO): render(n,f); print('OK',n,flush=True)
