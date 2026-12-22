import bpy,math
from mathutils import Vector
from PIL import Image
R='/home/claude/rb/'
for n,gr,fmt in [('f020_body_color',1024,'jpg'),('f020_head_color',1024,'jpg'),('f020_opacity_color',512,'png')]:
    im=Image.open(R+n+'.tga');im=im.resize((gr,int(gr*im.height/im.width)),Image.LANCZOS)
    im.convert('RGB').save(R+n+'.jpg',quality=86) if fmt=='jpg' else im.save(R+n+'.png')
    print(n,im.mode)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=R+'Business_Female_04_facial.fbx')
o=[x for x in bpy.data.objects if x.type=='MESH'][0]
keys=o.data.shape_keys.key_blocks
behalten=['Basis']+[k.name for k in keys if k.name.startswith(('AK_','AA_VI_10','AA_VI_11','AA_VI_13'))]
for k in list(keys)[::-1]:
    if k.name not in behalten: o.shape_key_remove(k)
# etwas weiblichere Silhouette: Hüfte, Taille, Oberweite (dezent, bekleidet)
M=o.matrix_world;Mi=M.inverted().to_3x3()
namen={g.index:g.name for g in o.vertex_groups}
g=lambda v,m,s:math.exp(-((v-m)/s)**2)
for i,v in enumerate(o.data.vertices):
    arm=sum(w.weight for w in v.groups if any(t in namen[w.group] for t in ('Arm','Hand','Finger','Clavicle')))
    if arm>.35: continue
    p=M@v.co;d=Vector((0,0,0))
    d.x=p.x*(.085*g(p.z,.90,.11)-.055*g(p.z,1.09,.08))
    if p.y>0: d.y=.016*g(p.z,.90,.09)          # hinten
    else: d.y=-.022*g(p.z,1.28,.055)*g(abs(p.x),.065,.055)  # vorne
    d=Mi@d
    for k in o.data.shape_keys.key_blocks: k.data[i].co+=d
    v.co+=d
exec(open('/home/claude/work/kleid.py').read())
for mat in o.data.materials:
    datei={'f020_body':'kleid.jpg','f020_head':'f020_head_color.jpg','f020_opacity':'f020_opacity_color.png'}[mat.name]
    mat.use_nodes=True;nt=mat.node_tree;nt.nodes.clear()
    aus=nt.nodes.new('ShaderNodeOutputMaterial');b=nt.nodes.new('ShaderNodeBsdfPrincipled');t=nt.nodes.new('ShaderNodeTexImage')
    t.image=bpy.data.images.load(R+datei);b.inputs['Roughness'].default_value=.75
    nt.links.new(t.outputs['Color'],b.inputs['Base Color']);nt.links.new(b.outputs['BSDF'],aus.inputs['Surface'])
    if 'opacity' in mat.name: nt.links.new(t.outputs['Alpha'],b.inputs['Alpha'])

from mathutils import Matrix,Quaternion
T=[x for x in bpy.data.objects if x.type=='ARMATURE'][0]
T.animation_data_clear()
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
teile=('Pelvis','Spine','Neck','Head','Clavicle','UpperArm','Forearm','Hand','Finger','Thigh','Calf','Foot','Toe')
namen_k=[b.name for b in T.data.bones if any(t in b.name for t in teile) and 'Nub' not in b.name]
def lesen(n,maxsek):
    vor=set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=f'/home/claude/anims/{n}.fbx')
    neu=[o for o in bpy.data.objects if o not in vor];a=[o for o in neu if o.type=='ARMATURE'][0]
    r0,r1=a.animation_data.action.frame_range;r1=min(r1,r0+maxsek*30);bilder=[]
    f=int(r0)
    while f<=int(r1):
        bpy.context.scene.frame_set(f);bpy.context.view_layer.update()
        rot={k:(a.matrix_world@a.pose.bones[k].matrix).to_quaternion() for k in namen_k if k in a.pose.bones}
        bilder.append((rot,(a.matrix_world@a.pose.bones['Bip01 Pelvis'].matrix).translation.copy()));f+=2
    for o in neu: bpy.data.objects.remove(o)
    return bilder
W=T.matrix_world.copy();Wi=W.inverted();Wq=W.to_quaternion()
def backen(name,bilder,versatz):
    akt=bpy.data.actions.new(name);T.animation_data_create();T.animation_data.action=akt
    zuletzt={}
    for i,(rot,becken) in enumerate(bilder):
        pose={}
        for b in T.data.bones:   # Eltern kommen vor den Kindern
            pm=pose[b.parent.name] if b.parent else Matrix.Identity(4)
            rel=(b.parent.matrix_local.inverted()@b.matrix_local) if b.parent else b.matrix_local.copy()
            frei=pm@rel
            if b.name not in rot: pose[b.name]=frei;continue
            q=Wq.inverted()@rot[b.name]
            ort=Wi@(becken+versatz) if b.name=='Bip01 Pelvis' else frei.translation
            soll=Matrix.LocRotScale(ort,q,None)
            basis=frei.inverted()@soll;pose[b.name]=soll
            p=T.pose.bones[b.name];p.rotation_mode='QUATERNION'
            bq=basis.to_quaternion()
            if b.name in zuletzt: bq.make_compatible(zuletzt[b.name])
            zuletzt[b.name]=bq;p.rotation_quaternion=bq;p.keyframe_insert('rotation_quaternion',frame=1+i*2)
            if b.name=='Bip01 Pelvis': p.location=basis.translation;p.keyframe_insert('location',frame=1+i*2)
    spur=T.animation_data.nla_tracks.new();spur.name=name;spur.strips.new(name,1,akt);spur.mute=True
    T.animation_data.action=None
    for p in T.pose.bones: p.matrix_basis=Matrix.Identity(4)
bpy.context.scene.render.fps=30
null=Vector((0,0,0))
versatz=Vector((0,0,0))
for name,datei in [('steh_ruhig','idle_breathe_01'),('steh_haar','idle_touch_hair_01'),('steh_winken','wave_01'),('steh_reden1','gestic_talk_self-assured_01'),
  ('steh_reden2','gestic_talk_self-assured_02'),('steh_klatschen','claphands_01'),('steh_lachen','gestic_laugh_loud'),('steh_sauer','idle_angry_01')]:
    b=lesen(datei,10);o=b[0][1];backen(name,b,versatz+Vector((-o.x,-o.y,0)))

bpy.ops.export_scene.gltf(filepath='/home/claude/ratespiele/modelle/lehrerin.glb',export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_optimize_animation_size=True,export_morph=True,export_morph_normal=False,export_skins=True,export_image_format='AUTO')
