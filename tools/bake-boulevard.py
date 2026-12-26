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
    if name in ('leather', 'fashion', 'cafe', 'salon', 'market'):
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
        scene.render.resolution_x, scene.render.resolution_y = 640,480
        scene.render.image_settings.file_format = 'JPEG'
        scene.render.image_settings.quality = 92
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
    # The seam, front flap and hardware catch the narrow light above the shelf.
    lathe(x,y,[(z+h*s,a*s,b*s) for h,a,b in [
        (0,.192,.078),(.018,.221,.098),(.079,.216,.096),
        (.221,.179,.076),(.25,.174,.061),(.259,.162,.056)]],col,0,20)
    box(x,y-.083*s,z+.177*s,.333*s,.032*s,.147*s,col,.014*s)
    box(x,y-.102*s,z+.111*s,.311*s,.008*s,.006*s,0x674333)
    for edge in (-1,1):
        box(x+.099*s*edge,y-.047*s,z+.247*s,.028*s,.042*s,.042*s,bronze,0,7)
    box(x,y-.105*s,z+.121*s,.057*s,.014*s,.042*s,bronze,.005*s,7)
    for i in range(9):
        a = pi*(i+.5)/9
        ob = box(x+.099*s*cos(a),y,z+(.248+.117*sin(a))*s,.045*s,.023*s,.019*s,black)
        ob.rotation_euler.y = pi/2-a


# New display rooms are 3.6 m deep. Leave the walker's light rig unchanged.
def niche(x,y,z,r,h,c):
    # The back of a rounded niche, stepped trim and brass reveals.
    for i in range(16):
        a = (i+.5)*pi/16
        for dr,dy,col in [(0,0,c),(.034,-.015,bronze)]:
            o=box(x+(r+dr)*cos(a),y+dy,z+h+(r+dr)*sin(a),
                  (r+dr)*.202,.085,.052,col)
            o.rotation_euler.y=pi/2-a
    for side in (-1,1):
        box(x+side*r,y,z+h/2,.067,.087,h,c)
        box(x+side*(r+.039),y-.019,z+h/2,.019,.083,h,bronze,0,7)


def drum(x,y,h,r,c):
    lathe(x,y,[(.055,r*.91,r*.91),(.108,r*.91,r*.91),(.124,r,r),
        (h-.045,r,r),(h-.02,r*.98,r*.98),(h,r*.93,r*.93)],c,0,32)
    lathe(x,y,[(h-.092,r+.002,r+.002),(h-.066,r+.002,r+.002)],bronze,7,32)


def pendant(x,y,h,c):
    box(x,y,(2.95+h)*.5,.013,.013,2.95-h,black)
    lathe(x,y,[(h,.18,.18),(h+.043,.179,.179),(h+.142,.12,.12),
               (h+.165,.035,.035),(h+.26,.031,.031)],c,7,24)
    oval(x,y,h-.01,.148,.148,.04,0xffedbb,8)


def dress(x,y,dy,c):
    skin=0xe3caa2
    for i in (-1,1):
        lathe(x+.084*i,y,[(dy,.045,.106,0,-.05),(dy+.08,.032,.039),
              (dy+.37,.054,.058),(dy+.57,.058,.056),(dy+.88,.084,.084)],skin)
        lathe(x+.22*i,y,[(dy+.85,.029,.036,.055*i,-.073),
               (dy+1.17,.042,.05,.042*i,.02),(dy+1.46,.062,.077)],skin)
    lathe(x,y,[(dy+.49,.294,.223),(dy+.56,.265,.21),(dy+.86,.181,.145),
                (dy+1.05,.128,.12),(dy+1.28,.172,.143),(dy+1.45,.224,.115),
                (dy+1.50,.165,.096),(dy+1.536,.073,.075)],c,0,36,.059)
    lathe(x,y,[(dy+1.027,.146,.139),(dy+1.07,.146,.14)],bronze,7)
    box(x,y-.14,dy+1.047,.052,.022,.039,bronze,.005,7)
    # Cross-body bag, strap following the bust down to one hip.
    side=1 if x>0 else -1
    for j in range(10):
        t=(j+.5)/10
        ob=box(x+side*(.342*t-.146),y-.139,dy+1.457-.609*t,.019,.015,.076,black)
        ob.rotation_euler.y=-side*.511
    bag(x+side*.187,y-.146,dy+.714,.494,0x85301b if side>0 else 0x223541)
    oval(x,y,dy+1.54,.064,.062,.117,skin)
    oval(x,y-.008,dy+1.731,.104,.112,.147,skin)
    lathe(x,y,[(dy+1.796,.237,.237),(dy+1.811,.239,.239),
                (dy+1.823,.125,.125),(dy+1.92,.106,.106)],linen,0,28)


for i in (-1,1):
    lamp(i*.98,-.87,2.66,53,.68)
    lamp(i*1.23,.96,2.63,49,.6)
lamp(0,.45,2.72,56,1.3)
lamp(0,-3.8,2.58,63,3)
for style,name in enumerate(['leather','fashion','cafe','salon','market']):
    pale=0xe8cda3 if style!=3 else 0xc2dacc
    wall=[0x875339,0x385152,0x4d342b,0x224548,0xdddaca][style]
    for i in range(6):
        for j in range(5):
            box((i-2.5)*.666,(j-2)*.713,.028,.665,.711,.055,pale)
    box(0,0,2.952,3.998,3.59,.095,linen)
    box(0,1.761,1.48,3.996,.07,2.91,wall)
    for x in (-1.978,1.978):
        box(x,0,1.511,.043,3.59,2.912,wall)
        for i in range(17):
            box(x*.975,.19*i-1.53,1.49,.066,.057,2.89,oak if style!=3 else 0x3c6864)
        for h in (.16,2.66,2.792):
            box(x*.969,0,h,.091,3.59,.051,bronze,0,7)
        box(x*.946,0,2.759,.022,3.51,.036,0xffe09d,0,8)
    for y in (-1.24,.04,1.17):
        for x in (-1.28,0,1.28):
            lathe(x,y,[(2.824,.089,.089),(2.927,.108,.108)],black)
            lathe(x,y,[(2.806,.061,.061),(2.826,.061,.061)],linen,8)
    if style==0:
        for j in (-1,0,1):
            x=j*1.248
            niche(x,1.576,.28,.54,1.71,linen)
            box(x,1.54,.276,1.17,.385,.453,oak,.012)
            for i in range(3):
                z=.54+i*.571
                box(x,1.437,z,1.134,.462,.049,bronze,0,7)
                box(x,1.203,z-.025,1.08,.028,.018,linen,0,8)
                for s in (-1,1):
                    bag(x+s*.256,1.412,z+.026,.843+.084*sin(i+j+s),bags[(2*i+j+s)%6])
        for j in (-1,0,1):
            h=.921-.21*abs(j)+.102*j
            drum(j*.954,-.91+.19*j,h,.452,0xbc8669 if j else linen)
            bag(j*.954,-.91+.19*j,h+.016,1.31-.18*abs(j),bags[j+2])
        for i in (-1,1):
            pendant(i*1.11,-.74,2.16-.131*i,bronze)
    elif style==1:
        box(0,1.313,2.293,3.52,.043,.046,bronze,0,7)
        for i in range(13):
            x=(i-6)*.255
            box(x,1.313,2.181,.019,.02,.202,bronze)
            hem=.57+.19*cos(i*3.8)**2+.35*(i//4%2)
            lathe(x,1.313,[(hem,.107,.218), (hem+.031,.103,.212),(1.35,.089,.158),
                           (1.76,.101,.26),(2,.104,.28),(2.087,.094,.25),(2.14,.061,.081)],
                  [0x91492d,0xc99866,0xe4d8c5,0x528882,0x182e43][i//3],0,20,.147)
            box(x,1.03,1.87,.033,.021,.109,linen)
        box(0,1.302,2.393,3.57,.592,.054,oak)
        for j in (-1,1):
            box(j*1.751,1.32,1.22,.038,.056,2.12,bronze,0,7)
            bag(j*1.18,1.303,2.427,.926,bags[j+1])
        for i,c in [(-1,0xe4a04b),(1,0x277c83)]:
            drum(i*.941,-.8+.22*i,.24,.51,linen)
            dress(i*.941,-.8+.22*i,.24,c)
        drum(0,-1.195,.563,.319,bronze)
        bag(0,-1.2,.567,.88,0x982e23)
    elif style==2:
        # Framed chalkboards above the two illuminated shelves.
        for x in (-1.18,0,1.18):
            box(x,1.626,2.445,1.122,.073,.578,oak)
            box(x,1.579,2.445,1.071,.036,.526,0x252c2c)
            for j in range(4):
                box(x-.058,1.558,2.579-j*.086,.596+.152*cos(j+x),.01,.016,linen)
                box(x+.41,1.558,2.579-j*.086,.083,.01,.02,linen)
        for h in (1.31,1.82):
            box(0,1.54,h,3.69,.344,.055,oak)
            box(0,1.359,h-.026,3.61,.029,.024,linen,0,8)
            for j in range(15):
                x=.228*(j-7)
                lathe(x,1.521,[(h+.028,.085,.084),(h+.215,.077,.076),
                      (h+.289,.086,.024),(h+.317,.086,.021)],bags[(j//4)%6],0,10)
                box(x,1.428,h+.169,.121,.013,.12,linen)
        box(.41,.067,.53,3.06,.769,.939,0x513429,.019)
        for i in range(36):
            box(.41+(i-17.5)*.084,-.338,.529,.063,.031,.89,oak)
        box(.41,.059,1,3.15,.859,.081,linen,.02)
        box(1.24,.02,1.306,1.114,.527,.506,0x383d3f,.068,7)
        for i in range(4):
            x=.866+i*.252
            lathe(x,-.018,[(1.56,.066,.066),(1.675,.093,.093)],linen)
            box(x,-.282,1.38,.033,.06,.063,bronze,0,7)
        for side in (-1,1):
            box(-.316+.776*side,-.17,1.306,.024,.399,.532,bronze,0,7)
        box(-.316,-.18,1.58,1.58,.427,.035,bronze,0,7)
        box(-.316,-.373,1.532,1.57,.019,.026,linen,0,8)
        for x in (-.812,-.314,.178):
            box(x,-.16,1.078,.477,.38,.071,black,.021)
            for j in (-1,0,1):
                oval(x+j*.137,-.161,1.172,.064,.125,.061,0xd18a3c)
            box(x,-.16,1.348,.473,.388,.02,oak)
            for j in (-1,0,1):
                lathe(x+j*.145,-.176,[(1.36,.054,.088),(1.47,.056,.091),
                       (1.48,.056,.091)],0xf7dfae,0,10)
                oval(x+j*.145,-.185,1.487,.026,.03,.02,0xbd4033)
        for x in (-1.33,.03,1.35):
            pendant(x,-.54,2.204,bronze)
        for x in (-1.211,.864):
            lathe(x,-1.185,[(.056,.255,.255),(.103,.23,.23),(.14,.047,.047),(.73,.047,.047)],black)
            lathe(x,-1.185,[(.73,.445,.445),(.796,.445,.445)],oak,0,28)
            for j in (-1,1):
                lathe(x+.162*j,-1.17,[(.797,.053,.053),(.95,.072,.072)],linen)
                lathe(x+.572*j,-1.177,[(.055,.151,.151),(.43,.161,.161),(.492,.179,.179)],0x397267)
    elif style==3:
        for j in (-1,1):
            x=j*1.079
            box(x,1.54,1.452,1.423,.291,2.63,pale,.041)
            for h in (.54,.931,1.322,1.713,2.104):
                box(x,1.25,h,1.35,.33,.044,bronze)
                box(x,1.071,h-.013,1.324,.022,.022,linen,0,8)
                for i in range(7):
                    a=x+.173*(i-3)
                    k=.124+.086*cos(i*.84)**2
                    lathe(a,1.187,[(h+.024,.058,.062),(h+k,.058,.062),
                          (h+k+.024,.029,.031)],bags[(i//3+j+int(h*4))%6],0,10)
                    box(a,1.187,h+k+.041,.061,.063,.043,bronze,0,7)
        for j in (-1,1):
            drum(.84*j,-.778,.814,.607,wall)
            drum(.84*j,-.778,.873,.565,pale)
            lathe(.84*j,-.778,[(.876,.186,.147),(.941,.156,.117),(1.251,.281,.138),
                 (1.32,.218,.131),(1.373,.107,.091),(1.486,.097,.084)],black)
            for i in range(-11,12):
                t=i/11
                oval(.84*j+.118*t,-.921+.057*abs(t),1.124+.22*t*t,.013,.012,.014,bronze,7)
            oval(.84*j,-.929,1.093,.036,.029,.042,0xe6bc6a,7)
        for i in range(5):
            pendant((i-2)*.471,-.567,2.14+.143*cos(i*1.51),bronze)
    else:
        # A bright grocery aisle with two shorter gondolas at the window.
        wrappers=[0xdb4c31,0x218569,0x3367a2,0xebb64d,0xea8448,0x3b5054,0x9c333b]
        for x in (-1.28,0,1.28):
            box(x,0,2.791,.134,3.12,.044,0xfff9de,0,8)
        for x,y,w,n,rows in [(0,1.47,3.57,19,6),(-1.16,-.66,1.4,8,4),(1.18,-.43,1.37,7,3)]:
            box(x,y,.17,w,.402,.23,0x143352)
            box(x,y+.2,.186+rows*.167,w,.041,rows*.334,linen)
            for row in range(rows):
                h=.292+.334*row
                box(x,y,h,w,.446,.034,linen)
                box(x,y-.225,h,.998*w,.016,.046,0x334e69)
                box(x,y-.187,h-.023,.998*w,.024,.018,0xfff6d4,0,8)
                for j in range(n):
                    a=x+w*((j+.5)/n-.5)
                    height=.202+.074*sin(j//3+row)**2
                    ink=wrappers[(j//3+row*4+n)%len(wrappers)]
                    box(a,y-.08,h+.019+.5*height,w/n-.022,.172,height,ink)
                    box(a,y-.171,h+.079,.123,.011,.061,linen)
                    box(a,y-.169,h+height-.032,.105,.011,.024,0xeabb65)
    bake(name)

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
