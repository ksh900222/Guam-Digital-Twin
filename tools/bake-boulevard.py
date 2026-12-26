"""Run from the project root: blender -b --factory-startup -t 6 --python-exit-code 1 -P tools/bake-boulevard.py
Build original street assets. Bake diffuse transport to vertex colours in Cycles.
All dimensions are metres. +Z is up and the shop faces -Y in Blender.
"""
from math import cos, sin, pi
from pathlib import Path
import struct
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 16
scene.cycles.max_bounces = 4
scene.cycles.seed = 31
scene.render.bake.target = 'VERTEX_COLORS'
scene.world = bpy.data.worlds.new('Sky beyond the glass')
scene.world.color = (.16, .19, .22)
mat = bpy.data.materials.new('Diffuse receiver')
mat.use_nodes = True
mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.69, .69, .69, 1)
objects = []
out = Path('public/assets')


def add(color, group=0, smooth=False):
    ob = bpy.context.object
    if smooth:
        for p in ob.data.polygons:
            p.use_smooth = True
    ob.data.materials.append(mat)
    attr = ob.data.attributes.new('finish', 'INT', 'POINT')
    attr.data.foreach_set('value', [color + (group << 24)] * len(ob.data.vertices))
    objects.append(ob)
    return ob


def box(x, y, z, w, d, h, col, bevel=0, group=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    ob = add(col, group)
    ob.dimensions = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = ob.modifiers.new('Edge', 'BEVEL')
        mod.width = bevel
        mod.segments = 3
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return ob


def lathe(x, y, rows, col, group=0, n=16, ripple=0):
    # Variable elliptical sections. Final columns offset a section for posture.
    v, faces = [], []
    for j, (z, a, b, *shift) in enumerate(rows):
        for i in range(n):
            u = 2*pi*i/n
            s = 1+ripple*cos(u*7+j*.1)
            v.append((x+a*s*cos(u)+(shift[0] if shift else 0),
                      y+b*s*sin(u)+(shift[1] if len(shift)>1 else 0), z))
            if j:
                k, l = (j-1)*n+i, (j-1)*n+(i+1)%n
                faces.append((k, l, l+n, k+n))
    faces += [tuple(reversed(range(n))), tuple(range(len(v)-n, len(v)))]
    mesh = bpy.data.meshes.new('Profile')
    mesh.from_pydata(v, [], faces)
    obj = bpy.data.objects.new('Form', mesh)
    scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    add(col, group, True)


def oval(x, y, z, a, b, c, col, group=0):
    lathe(x, y, [(z+c*sin(i*.30), a*cos(i*.30), b*cos(i*.30)) for i in range(-5, 6)], col, group, 12)


def bake(name):
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    ob = bpy.context.object
    m = ob.data
    light = m.color_attributes.new(name='Irradiance', type='FLOAT_COLOR', domain='CORNER')
    m.color_attributes.active_color = light
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
    m.calc_loop_triangles()
    attr = m.attributes['finish'].data
    light = m.color_attributes['Irradiance'].data
    vertices, indices = {}, []
    for t in m.loop_triangles:
        for k in t.loops:
            i = m.loops[k].vertex_index
            x, y, z = ob.matrix_world @ m.vertices[i].co
            a, b, c = m.corner_normals[k].vector
            col = attr[i].value
            # Three.js metres, Y-up. Pack linear RGB irradiance with sqrt encoding.
            key = struct.pack('<3h3b7B', *(round(v*6000) for v in (x,z,-y)),
                              *(round(v*127) for v in (a,c,-b)),
                              (col>>16)&255, (col>>8)&255, col&255, col>>24,
                              *(round(128*max(0,min(3.96,v))**.5) for v in light[k].color[:3]))
            indices.append(vertices.setdefault(key, len(vertices)))
    assert len(vertices) < 65536
    with (out / ('walk-'+name+'.bin')).open('wb') as f:
        f.write(struct.pack('<2I',len(vertices),len(indices)))
        f.writelines(vertices)
        f.write(struct.pack('<%dH'%len(indices),*indices))
    print(name, len(vertices), len(indices)//3, 'triangles')
    if name in ('leather', 'fashion', 'cafe'):
        # Orthographic far impostor of this exact bay, combined by cell at runtime.
        color = m.color_attributes.new(name='paint', type='FLOAT_COLOR', domain='POINT')
        for i,v in enumerate(color.data):
            key = attr[i].value
            v.color_srgb = (*( (key>>j & 255)/255 for j in (16,8,0) ),1)
        node = mat.node_tree.nodes.new('ShaderNodeVertexColor')
        node.layer_name = 'paint'
        mat.node_tree.links.new(node.outputs[0],mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
        bpy.ops.object.camera_add(location=(0,-5,1.5),rotation=(pi/2,0,0))
        camera = scene.camera = bpy.context.object
        camera.data.type = 'ORTHO'
        camera.data.ortho_scale = 4
        scene.render.resolution_percentage = 100
        scene.render.resolution_x, scene.render.resolution_y = 512,384
        scene.render.image_settings.file_format = 'JPEG'
        scene.render.filepath = str((out / ('walk-'+name+'.jpg')).resolve())
        bpy.ops.render.render(write_still=True)
        mat.node_tree.nodes.remove(node)
        bpy.data.objects.remove(camera,do_unlink=True)
        ob.select_set(True)
    bpy.ops.object.delete()
    objects.clear()


def lamp(x,y,z,energy,size):
    bpy.ops.object.light_add(type='AREA',location=(x,y,z))
    ob = bpy.context.object
    ob.data.energy = energy
    ob.data.color = (1,.75,.52)
    ob.data.size = size
    return ob


bronze, oak, linen, black = 0xc09859, 0x8a5436, 0xecdac0, 0x28232a
bags = [0xbd5c2d,0x1d4244,0xb39f79,0x773336,0x36201b,0xb7894f]


def bag(x,y,z,s,col):
    box(x,y,z+.128*s,.405*s,.176*s,.258*s,col,.042*s)
    box(x,y-.09*s,z+.165*s,.39*s,.014*s,.128*s,col,.006*s)
    box(x,y-.105*s,z+.121*s,.057*s,.014*s,.042*s,bronze,.005*s,7)
    for i in range(9):
        a = pi*(i+.5)/9
        ob = box(x+.099*s*cos(a),y,z+(.248+.117*sin(a))*s,.045*s,.023*s,.019*s,black)
        ob.rotation_euler.y = pi/2-a


for i in (-1,1):
    lamp(i*.95,-.32,2.76,41,.68)
lamp(0,.44,2.65,38,1.4)
for style in range(3):
    # 4 m shop bay with a circulation strip behind the display tables.
    box(0,0,.075,3.99,1.76,.15,0xcdbdaa,.025)
    box(0,0,2.89,3.99,1.76,.19,linen)
    for x in (-.95,.95):
        box(x,-.32,2.785,.39,.19,.028,0xffe8c6,.009,8)
    for i in range(16):
        box((i-7.5)*.25,.84,1.48,.246,.07,2.73,oak if style else 0xd9c3a2,.006)
    for i in (-1,1):
        box(i*1.96,0,1.51,.077,1.73,2.75,0x684d36)
        box(i*1.69,.489,1.45,.033,.04,2.58,bronze,0,7)
    if not style:
        for j in range(3):
            z = .76+j*.57
            box(0,.59,z,3.54,.416,.047,oak,.009)
            box(0,.39,z-.028,3.49,.038,.018,0xffdeae,0,8)
            for k in range(5):
                bag((k-2)*.68,.55,z+.024,.78+.12*((k+2*j)%3),bags[(k+j*2)%6])
        for j in (-1,0,1):
            z=.72-.19*abs(j)
            box(j,-.48,.15+z/2,.72,.57,z,0xdabfa3,.027)
            box(j,-.48,.17+z,.74,.58,.035,bronze,.01,7)
            bag(j,-.52,.19+z,1.2,bags[2+j])
    elif style == 2:
        for shelf in (1.46,1.97):
            box(0,.61,shelf,3.56,.387,.051,black,.006)
            for i in range(12):
                x = .281*(i-5.5)
                box(x,.576,shelf+.177,.19,.15,.3,bags[(i//3)%6],.021)
                box(x,.499,shelf+.172,.12,.009,.115,linen)
        box(0,-.255,.533,3.69,.776,.83,0x513429,.023)
        for i in range(36):
            box((i-17.5)*.101,-.658,.53,.079,.035,.736,oak,.007)
        box(0,-.255,.99,3.78,.85,.093,linen,.022)
        box(.92,-.115,1.28,1.23,.56,.49,0x383d3f,.068,7)
        for i in range(4):
            x = .515+i*.252
            lathe(x,-.168,[(1.53,.066,.066),(1.646,.093,.093)],linen)
            box(x,-.415,1.38,.035,.061,.063,bronze,0,7)
        for x in (-1.54,-.93,-.32):
            box(x,-.39,1.077,.56,.43,.073,black,.028)
            for j in (-1,0,1):
                oval(x+j*.157,-.39,1.162,.075,.134,.065,0xd18a3c)
        for i in (-1,1):
            x=i*1.23
            box(x,-.53,2.535,.019,.019,.61,black)
            lathe(x,-.53,[(1.991,.256,.256),(2.051,.251,.251),(2.198,.114,.114),(2.26,.044,.044)],bronze,7)
            oval(x,-.53,1.987,.175,.175,.026,0xffe6bd,8)
    else:
        box(0,.52,2.28,3.39,.042,.042,bronze,.01,7)
        for i in range(11):
            x=(i-5)*.286
            box(x,.5,2.206,.019,.02,.15,bronze)
            lathe(x,.5,[(.69,.159,.227),(.79,.14,.2), (1.35,.098,.136),
                        (1.55,.101,.15), (1.76,.152,.26), (2,.149,.28),
                        (2.087,.11,.25), (2.14,.079,.081)],
                  [0x275668,0xc46837,0xecc696,0xede6df,0x86a7a0][i%5],0,32,.1)
        box(0,-.42,.79,3.16,.61,.084,oak,.025)
        for x in (-1.47,1.47):
            box(x,-.42,.46,.074,.49,.62,bronze,.01,7)
        for i in range(5):
            for j in range(3+i%2):
                box(.578*(i-2),-.44,.874+j*.086,.48,.334,.088,bags[(j+i)%6],.039)
    bake(['leather','fashion','cafe'][style])

for ob in list(scene.objects):
    if ob.type == 'LIGHT':
        bpy.data.objects.remove(ob,do_unlink=True)
lamp(.5,-.6,4,90,4)
skin,hair,shirt,pants=0xbb7857,0x271b16,0xefdfbe,0x2b4453
for style in (0,1):
    # Separate limb tags let all visitors share one GPU walk cycle.
    for i in (-1,1):
        x=.097*i
        lathe(x,0,[(.074,.036,.044),(.24,.052,.065,0,.009),(.35,.054,.064),
            (.47,.055,.057,0,-.022),(.54,.067,.084),(.79,.083,.109)],skin,2+i)
        lathe(x,0,[(.52,.085,.094),(.68,.086,.11),(.84,.1,.121),(.92,.094,.111)],pants,2+i)
        oval(x,-.036,.068,.058,.137,.061,0xf2efe6,2+i)
        oval(x,-.05,.027,.062,.14,.026,0x714431,2+i)
        x=i*.202
        lathe(x,0,[(.783,.032,.039,i*.054,-.064),(.89,.03,.03,i*.052,-.041),
           (1.03,.044,.046,.047*i,-.006),(1.143,.039,.044,.04*i,.019),
           (1.32,.059,.067,.01*i),(1.38,.045,.052)],skin,5+i)
        lathe(x,0,[(1.14,.069,.087,.032*i),(1.33,.068,.08),(1.408,.049,.054,-.04*i)],shirt,5+i)
        oval(x+.057*i,-.062,.794,.034,.036,.067,skin,5+i)
    lathe(0,0,[(.813,.197,.145),(.854,.199,.15),(.938,.182,.13),(1.053,.161,.113),
       (1.16,.177,.138),(1.285,.197,.144),(1.38,.213,.102),(1.43,.088,.083)],shirt,0,24,.026)
    oval(0,0,1.445,.071,.067,.132,skin)
    lathe(0,-.014,[(1.486,.048,.065,0,-.024),(1.535,.078,.098),
          (1.611,.089,.115),(1.676,.09,.104),(1.725,.057,.075)],skin)
    oval(0,.018,1.673,.098,.109,.098,hair)
    if not style:
        oval(0,-.037,1.687,.105,.115,.092,hair)
        oval(.038,-.088,1.7,.078,.064,.047,hair)
        for side in (-1,1):
            oval(.082*side,.012,1.642,.018,.073,.053,hair)
        for j in (-1,1):
            oval(j*.056,.133,1.24,.091,.072,.158,0x724033)
    if style:
        oval(0,.099,1.506,.093,.069,.18,hair)
        oval(0,0,1.692,.234,.242,.017,0xeabf78)
        oval(0,0,1.713,.143,.14,.091,0xe6b974)
        lathe(0,0,[(1.703,.146,.143),(1.739,.143,.14)],black)
    else:
        oval(0,.153,1.152,.156,.093,.245,0x754c39)
        for i in (-1,1):
            oval(.134*i,.021,1.282,.024,.15,.147,0x513227)
    for i in (-1,1):
        oval(i*.088,-.013,1.587,.014,.024,.029,skin)
        oval(i*.043,-.116,1.61,.042,.016,.026,black)
    oval(0,-.128,1.578,.013,.018,.025,skin)
    bake('hat' if style else 'pack')
