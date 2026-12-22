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
for mat in o.data.materials:
    datei={'f020_body':'f020_body_color.jpg','f020_head':'f020_head_color.jpg','f020_opacity':'f020_opacity_color.png'}[mat.name]
    mat.use_nodes=True;nt=mat.node_tree;nt.nodes.clear()
    aus=nt.nodes.new('ShaderNodeOutputMaterial');b=nt.nodes.new('ShaderNodeBsdfPrincipled');t=nt.nodes.new('ShaderNodeTexImage')
    t.image=bpy.data.images.load(R+datei);b.inputs['Roughness'].default_value=.75
    nt.links.new(t.outputs['Color'],b.inputs['Base Color']);nt.links.new(b.outputs['BSDF'],aus.inputs['Surface'])
    if 'opacity' in mat.name: nt.links.new(t.outputs['Alpha'],b.inputs['Alpha'])
bpy.ops.export_scene.gltf(filepath='/home/claude/ratespiele/modelle/lehrerin.glb',export_format='GLB',export_animations=False,export_morph=True,export_morph_normal=False,export_skins=True,export_image_format='AUTO')
