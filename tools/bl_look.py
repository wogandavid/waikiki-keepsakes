import bpy,sys,math,mathutils
out,*ms=sys.argv[1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;x=0
for m in ms:
    before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'mdl/{m}/{m}.gltf');new=[o for o in bpy.data.objects if o not in before]
    pts=[o.matrix_world@mathutils.Vector(c) for o in new if o.type=='MESH' for c in o.bound_box];lo=[min(p[i] for p in pts) for i in range(3)];hi=[max(p[i] for p in pts) for i in range(3)];s=2/max(hi[i]-lo[i] for i in range(3))
    e=bpy.data.objects.new('e',None);sc.collection.objects.link(e);e.scale=(s,)*3;e.location=(x-(lo[0]+hi[0])/2*s,-(lo[1]+hi[1])/2*s,-lo[2]*s)
    for o in new:
        if o.parent is None:o.parent=e
        if o.type=='MESH': print(m,o.name,len(o.data.polygons),[round(v,2) for v in o.dimensions],[q.name for q in o.data.materials])
    x+=2.1
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);cam.data.type='ORTHO';cam.data.ortho_scale=2.1*len(ms);cam.location=((x-2.1)/2,-20,8);cam.rotation_euler=(math.radians(71),0,0);sc.camera=cam
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=4;l.rotation_euler=(.7,.5,0);sc.collection.objects.link(l)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,.9,1)
sc.render.engine='CYCLES';sc.cycles.samples=8;sc.render.resolution_x=1400;sc.render.resolution_y=1400*2//(2*len(ms))+40;sc.render.filepath=out;sc.view_settings.view_transform='Standard';bpy.ops.render.render(write_still=True)
