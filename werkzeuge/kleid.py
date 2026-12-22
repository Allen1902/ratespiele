# ---------- Rock und Bluse ----------
import numpy as np
from PIL import ImageDraw,ImageFilter
T0=[x for x in bpy.data.objects if x.type=='ARMATURE'][0]
kp=lambda n:T0.matrix_world@T0.data.bones[n].head_local
def anteil(v,*t): return sum(w.weight for w in v.groups if any(x in namen[w.group] for x in t))
def verschiebe(i,d):
    d=Mi@d
    for k in o.data.shape_keys.key_blocks: k.data[i].co+=d
    o.data.vertices[i].co+=d
# Hosenbeine zu schlanken Beinen verengen
for i,v in enumerate(o.data.vertices):
    p=M@v.co
    if p.z>.82 or p.z<.075 or anteil(v,'Thigh','Calf','Foot','Pelvis')<.4: continue
    s='L' if (p.x>0)==(kp('Bip01 L Thigh').x>0) else 'R'
    h,k,f=kp(f'Bip01 {s} Thigh'),kp(f'Bip01 {s} Calf'),kp(f'Bip01 {s} Foot')
    a,b=(h,k) if p.z>k.z else (k,f)
    u=max(0,min(1,(p.z-a.z)/(b.z-a.z)));achse=a.lerp(b,u)
    weg=Vector((p.x-achse.x,p.y-achse.y,0));r=weg.length
    soll=float(np.interp(p.z,[.075,.11,.30,.38,.49,.60,.75,.90],[.046,.034,.056,.050,.044,.060,.078,.10]))
    if r>soll or p.z<.5:
        blend=min(1,(.82-p.z)/.12)
        verschiebe(i,weg*((soll/r-1)*blend if r>1e-6 else 0))
# Jackenschoß anlegen, damit die Bluse wie in den Rock gesteckt wirkt
for i,v in enumerate(o.data.vertices):
    p=M@v.co
    if p.z<.78 or p.z>1.04 or anteil(v,'Arm','Hand','Finger')>.3: continue
    f_=float(np.interp(p.z,[.78,.86,.98,1.04],[1,.88,.93,1]))
    verschiebe(i,Vector((p.x*(f_-1),(p.y-.01)*(f_-1),0)))
# Farben in der Textur nach Körperteil setzen
bild=Image.open(R+'f020_body_color.tga').convert('RGB').resize((1024,1024),Image.LANCZOS)
W_,H_=bild.size;uv=o.data.uv_layers.active.data
masken={k:Image.new('L',bild.size,0) for k in ('bluse','rock','haut')}
stift={k:ImageDraw.Draw(m) for k,m in masken.items()}
for f in o.data.polygons:
    if o.data.materials[f.material_index].name!='f020_body': continue
    vs=[o.data.vertices[i] for i in f.vertices];z=sum((M@v.co).z for v in vs)/len(vs)
    hand=sum(anteil(v,'Hand','Finger') for v in vs)/len(vs);arm=sum(anteil(v,'Arm','Clavicle') for v in vs)/len(vs)
    if (hand>.95) or z<.105: continue
    art='bluse' if (arm>.3 or z>.93) else 'rock' if z>.52 else 'haut'
    pts=[(uv[l].uv.x*W_,(1-uv[l].uv.y)*H_) for l in f.loop_indices]
    stift[art].polygon(pts,fill=255,outline=255)
px=np.asarray(bild).astype(np.float32)
hell=px.mean(axis=2);r,g_,b=px[...,0],px[...,1],px[...,2]
schonhaut=(r>110)&(r-b>30)&(r>g_)
weich=np.asarray(Image.fromarray(hell.astype(np.uint8)).filter(ImageFilter.MedianFilter(9))).astype(np.float32)
schatten=np.clip(.82+(weich-np.median(weich[np.asarray(masken['bluse'])>0]))/110,.6,1.08)
grau=(np.abs(r-b)<25)&(hell>90)
schatten[grau]=.92
erg=px.copy()
for art,farbe in [('bluse',(236,226,214)),('rock',(34,30,38)),('haut',(205,155,128))]:
    m=masken[art].filter(ImageFilter.MaxFilter(5));mm=(np.asarray(m)>0)&~schonhaut
    s_=schatten if art!='haut' else np.ones_like(schatten)
    if art=='rock': s_=np.clip(.9+(weich-40)/160,.75,1.15)
    erg[mm]=np.array(farbe)*s_[mm][:,None]
Image.fromarray(np.clip(erg,0,255).astype(np.uint8)).save(R+'kleid.jpg',quality=90)
# Rock bis zum Knie
knie=kp('Bip01 L Calf').z
hoehen=[1.02,.97,.93,.89,.84,.78,.72,.66,.60,.55,knie+.005]
punkte=[M@v.co for v in o.data.vertices if anteil(v,'Arm','Hand','Finger')<.2]
N=48;ringe=[]
for z in hoehen:
    band=[p for p in punkte if abs(p.z-z)<.045]
    if not band: band=[p for p in punkte if abs(p.z-z)<.1]
    cy=(max(p.y for p in band)+min(p.y for p in band))/2
    ax=max(abs(p.x) for p in band)+.006;ay=(max(p.y for p in band)-min(p.y for p in band))/2+.006
    ringe.append([z,cy,ax,ay])
for i in range(1,len(ringe)):   # nach unten nie sprunghaft enger werden
    ringe[i][2]=max(ringe[i][2],ringe[i-1][2]*.93);ringe[i][3]=max(ringe[i][3],ringe[i-1][3]*.93)
for k_ in (2,3):   # Rockform glätten
    w_=[r_[k_] for r_ in ringe]
    for i in range(1,len(ringe)-1): ringe[i][k_]=max(w_[i]*.97,(w_[i-1]+2*w_[i]+w_[i+1])/4)
ecken,flaechen=[],[]
e=.8
for z,cy,ax,ay in ringe:
    for j in range(N):
        w=2*math.pi*j/N;c,s_=math.cos(w),math.sin(w)
        ecken.append(Vector((ax*math.copysign(abs(c)**e,c),cy+ay*math.copysign(abs(s_)**e,s_),z)))
for i in range(len(ringe)-1):
    for j in range(N):
        a=i*N+j;b_=i*N+(j+1)%N
        flaechen.append((a,a+N,b_+N,b_))
netz=bpy.data.meshes.new('rock');netz.from_pydata(ecken,[],flaechen);netz.update()
for f in netz.polygons: f.use_smooth=True
rock=bpy.data.objects.new('rock',netz);bpy.context.collection.objects.link(rock)
gr={n:rock.vertex_groups.new(name=n) for n in ('Bip01 Pelvis','Bip01 L Thigh','Bip01 R Thigh')}
links=1 if kp('Bip01 L Thigh').x>0 else -1
for i,p in enumerate(ecken):
    tief=max(0,min(1,(.93-p.z)/(.93-knie)));k=min(.92,tief**.7)
    l=max(0,min(1,.5+links*p.x/.14))
    gr['Bip01 L Thigh'].add([i],k*l,'REPLACE');gr['Bip01 R Thigh'].add([i],k*(1-l),'REPLACE');gr['Bip01 Pelvis'].add([i],1-k,'REPLACE')
rock.modifiers.new('a','ARMATURE').object=T0
rock.parent=T0;rock.matrix_parent_inverse=T0.matrix_world.inverted()
mr=bpy.data.materials.new('rock');mr.use_nodes=True
bs=mr.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.016,.013,.019,1);bs.inputs['Roughness'].default_value=.7
mr.use_backface_culling=False;netz.materials.append(mr)
