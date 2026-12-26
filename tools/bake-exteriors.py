"""Street architecture, metre units. Run blender -b --factory-startup --python-exit-code 1 -P tools/bake-exteriors.py.

Author principal shells in their own frames. Sweep the windows and crown
along the same datum. Export only indexed geometry and linear vertex colour
with a mild Cycles ambient occlusion bake. No camera images or light probes.
"""
from math import cos, sin, pi, sqrt
from pathlib import Path
import struct
import bpy
import bmesh

out = Path(__file__).resolve().parents[1] / 'public/assets/exteriors.bin'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.render.bake.target = 'VERTEX_COLORS'
scene.cycles.samples = 24
scene.cycles.use_denoising = False
scene.world = bpy.data.worlds.new('Court')
scene.world.light_settings.distance = 1.45
data = bytearray()
vertices, faces, colors = [], [], []


def quad(a, b, c, d, tone):
    n = len(vertices)
    vertices.extend([a, b, c, d])
    colors.append(tone)
    faces.append([n, n+1, n+2, n+3])


def profile(path, a, b, inner, outer, bottom, top, color, count=1):
    """Closed strip, possibly with an arched soffit or sloping roof."""
    def section(t):
        def value(z, r):
            return z(t, r) if callable(z) else z
        def point(r, z):
            x, y = path(t, r)
            return x, y, value(z, r)
        return (point(inner, bottom), point(outer, bottom), point(outer, top), point(inner, top))
    p = section(a)
    quad(*p, color)
    for j in range(1, count + 1):
        q = section(a + (b - a) * j / count)
        for i in range(4):
            quad(p[i-1], p[i], q[i], q[i-1], color)
        p = q
    quad(*reversed(p), color)


def export(name, bevel):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    tones = list(dict.fromkeys(colors))
    for color in tones:
        mat = bpy.data.materials.new(hex(color))
        mat.diffuse_color = [((color >> bit & 255)/255)**2.2 for bit in (16,8,0)] + [1]
        mesh.materials.append(mat)
    for poly, color in zip(mesh.polygons, colors):
        poly.material_index = tones.index(color)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    # Weld within each disconnected solid, including hidden end caps.
    bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=.00001)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    mod = obj.modifiers.new('Soft masonry edge', 'BEVEL')
    mod.width = bevel
    mod.segments = 2
    mod.limit_method = 'ANGLE'
    mod.angle_limit = .49
    mod.use_clamp_overlap = True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    mesh = obj.data
    mesh.color_attributes.new('occlusion', 'FLOAT_COLOR', 'CORNER')
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    ao = mesh.color_attributes['occlusion'].data
    mesh.calc_loop_triangles()
    indices, records = [], {}
    for tri in mesh.loop_triangles:
        tone = mesh.materials[tri.material_index].diffuse_color
        for i in tri.loops:
            loop = mesh.loops[i]
            x, y, z = mesh.vertices[loop.vertex_index].co
            nx, ny, nz = loop.normal
            k = .54 + .46 * min(1, max(0, ao[i].color[0]))
            record = struct.pack('<3h3b3B', *(round(v * 1000) for v in (x, z, -y)),
                                 *(round(v * 127) for v in (nx,nz,-ny)),
                                 *(round(255 * k * c) for c in tone[:3]))
            indices.append(records.setdefault(record, len(records)))
    assert 0 < len(records) < 65536
    data.extend(struct.pack('<12sII', name.encode(), len(records), len(indices)))
    data.extend(b''.join(records))
    data.extend(struct.pack('<%dH' % len(indices), *indices))
    print('Exterior:', name, len(records), len(indices)//3, flush=True)
    bpy.data.objects.remove(obj, do_unlink=True)
    vertices.clear()
    faces.clear()
    colors.clear()


def rotunda(s, r):
    # Arc length from Coach. Tangent to the side window at the stair landing.
    a = s / 8.18
    return (8.18+r)*sin(a), 8.18-(8.18+r)*cos(a)


white, cream, gilded = 0xfffcf4, 0xddd3c1, 0xbd914d
span = pi * 8.18/2
pitch = span/3
for i in range(4):
    t = pitch*i
    l = max(0,t-.45)
    r = min(span,t+.45)
    profile(rotunda,l,r,-.62,0,-.09,9.44,white,4)
    if i == 3:
        break
    a, b = r+.001, t+pitch-.451
    def arch(s, depth):
        u = (2*s-a-b)/(b-a)
        return 8.31+.762*sqrt(max(0,1-.94*u*u))
    profile(rotunda,a,b,-.62,0,arch,9.44,white,20)
    profile(rotunda,a,b,-.89,0,4.32,5.32,white,10)
    profile(rotunda,a,b,-.972,-.63,5.23,5.36,cream,10)
    profile(rotunda,a,b,-.91,-.633,4.23,4.33,cream,10)
# Deep gallery floor, soffit and roof planes terminate at the recessed glazing.
for z in (4.49,9.255,11.18):
    profile(rotunda,0,span,-3.3,-.64,z-.13,z,cream,32)
profile(rotunda,0,span,-.61,.009,9.441,11.19,white,46)
for j in range(3):
    z = 10.668+j*.235
    profile(rotunda,0,span,-.05,.143+.087*j,z,z+.16,gilded,48)
profile(rotunda,.11,span-.11,-.53,-.084,11.19,11.76,white,39)
export('gallery',.023)

# Hipped, tiled roof. The long edges retain their pitch behind the fascia.
def hip(x, r):
    return x,r
# Fold the four continuous sloping planes at the diagonal hip seams.
def tile(s, r):
    return (s*(6.51+abs(r)*5.42/6.53),r)
def skin(s,r):
    return 2.96*(1-abs(r)/6.53)
def below(s,r):
    return skin(s,r)-.165
for side in [-1,1]:
    profile(tile,-1,1,0,6.53*side,below,skin,0x826253)
    def end(s,r):
        return side*(6.51+.014+abs(r)*5.42/6.53), s*abs(r)
    profile(end,-1,1,.015,6.53,below,skin,0x92735b)
    for i in range(1,16):
        r=side*(6.53*i/16)
        profile(tile,-1,1,r-.023,r+.023,skin,lambda t,v:skin(t,v)+.05,0x755845)
    for j in (-1,1):
        profile(tile, j*.995, j*1.005,0,side*6.53,skin,lambda t,v:skin(t,v)+.115,0xb28e69)
profile(hip,-6.65,6.65,-.12,.12,2.93,3.111,0x997054)
export('hip',.011)
out.write_bytes(data)
