"""Original lightbox artwork. blender -b -t 6 --python-exit-code 1 -P tools/shop-prints.py"""
import bpy
import math
from mathutils import Vector
from pathlib import Path

pi, cos, sin = math.pi, math.cos, math.sin
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 40
scene.cycles.max_bounces = 6
scene.cycles.use_denoising = True
scene.render.resolution_percentage = 100
scene.render.resolution_x, scene.render.resolution_y = 480, 800
scene.render.image_settings.file_format = 'JPEG'
scene.render.image_settings.quality = 92
scene.world = bpy.data.worlds.new('Softbox')
scene.world.color = (.37, .32, .29)


def surface(rgb, metal=0, gloss=.29, grain=False):
    m = bpy.data.materials.new('Print')
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = gloss
    if grain:
        n = t.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = 151
        bump = t.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .44
        bump.inputs['Distance'].default_value = .009
        t.links.new(n.outputs[0], bump.inputs['Height'])
        t.links.new(bump.outputs[0], b.inputs['Normal'])
    return m


def finish(mat):
    ob = bpy.context.object
    ob.data.materials.append(mat)
    items.append(ob)
    return ob


def block(loc, dims, mat, edge=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = finish(mat)
    ob.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if edge:
        b = ob.modifiers.new('round', 'BEVEL')
        b.segments, b.width = 10, edge
        ob.modifiers.new('normals', 'WEIGHTED_NORMAL')
    return ob


def line(points, width, mat):
    path = bpy.data.curves.new('strap', 'CURVE')
    path.dimensions, path.bevel_depth, path.bevel_resolution = '3D', width, 5
    sp = path.splines.new('POLY')
    sp.points.add(len(points)-1)
    for p, xyz in zip(sp.points, points):
        p.co = (*xyz, 1)
    ob = bpy.data.objects.new('trim', path)
    scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    return finish(mat)


def light(p, w, strength):
    bpy.ops.object.light_add(type='AREA', location=p)
    ob = bpy.context.object
    ob.rotation_euler = (Vector((0, 0, 1))-ob.location).to_track_quat('-Z','Y').to_euler()
    ob.data.energy = strength
    ob.data.size = w


def label(name, pos, size, mat):
    bpy.ops.object.text_add(location=pos, rotation=(pi/2,0,0))
    face = finish(mat).data
    face.body, face.size, face.align_x, face.extrude = name, size, 'CENTER', .002


gold = surface((.93,.57,.193),1,.157)
black = surface((.024,.016,.019),.43,.12)
paper = surface((.96,.85,.73))
light((-3,-2,5), 2.1, 530)
light((3,.85,3.4), 2.4, 730)
light((2,-3,.21), 1.9, 78)
bpy.ops.object.camera_add(location=(2.4,-7.65,2.59))
camera = scene.camera = bpy.context.object
camera.data.lens = 80
camera.rotation_euler = (Vector((0,0,1.45))-camera.location).to_track_quat('-Z','Y').to_euler()
for i, color in enumerate([(.76,.136,.058),(.012,.168,.176),(.51,.309,.236)]):
    items = []
    wall = surface(color, 0, .53)
    block((0,2.54,3),(18,.1,12),wall)
    block((0,0,-.09),(15,15,.15),wall)
    block((0,0,.22),(1.55,1.18,.47),wall,.011).rotation_euler.z=-.19
    if not i:
        hide = surface((.318,.024,.011),.045,.31,True)
        block((0,0,1.073),(1.56,.59,1.23),hide,.146)
        block((0,-.272,1.35),(1.478,.149,.704),hide,.073)
        for side in (-1,1):
            line([(.507*cos(a*.01*pi),side*.18,1.65+.71*sin(a*.01*pi)) for a in range(101)],.048,hide)
            for x in (-.507,.507):
                block((x,side*.181,1.673),(.129,.138,.089),gold,.021)
        for j in range(-26,27):
            block((j*.026,-.344,1.088),(.017,.007,.005),paper)
        block((0,-.35,1.108),(.282,.08,.32),gold,.036)
        block((0,-.4,1.108),(.174,.05,.125),black,.014)
        block((0,-.45,1.108),(.071,.1,.114),gold,.009)
    elif i==1:
        block((0,0,1.211),(1.134,.639,1.506),surface((.046,.48,.52),.441,.104),.121)
        block((0,0,2.01),(.49,.47,.22),gold,.031)
        block((0,0,2.277),(.844,.55,.384),black,.052)
        block((0,-.325,1.211),(.857,.032,.793),paper,.017)
        label('L A G O O N',(0,-.346,1.249),.102,black)
        label('EAU DE PARFUM',(0,-.346,1.093),.044,black)
    else:
        for j in range(3):
            bpy.ops.mesh.primitive_torus_add(major_radius=.718,minor_radius=.062,major_segments=96,
                minor_segments=24,location=(0,.052*j,1.213+.121*j),rotation=(1.16+.17*j,.25*j,.35*j-.49))
            finish(gold)
            for p in bpy.context.object.data.polygons:
                p.use_smooth = True
        for j in range(27):
            a = pi*j/26
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.077,location=(.712*cos(a),-.32-.17*sin(a),1.34-.64*sin(a)))
            finish(paper)
    scene.render.filepath = str(Path('public/assets/print-%d.jpg'%i).resolve())
    bpy.ops.render.render(write_still=True)
    for ob in items:
        bpy.data.objects.remove(ob, do_unlink=True)
