"""Compile the two NOAA NGS Guam topobathy 2020 GUVD04 metre tiles (InPort
64812) into the local coastal frame. Usage: python tools/terrain.py TILE_DIR
with numpy, scipy and rasterio. No internet or Python dependency at runtime.
"""
from pathlib import Path
import sys
import numpy as np
import rasterio
from scipy import ndimage as nd

out = Path(__file__).resolve().parents[1] / 'public/assets'
tiles = []
for north in [1500000, 1495000]:
    with rasterio.open(Path(sys.argv[1]) / f'2020_260000e_{north}n_DEM.tif') as src:
        assert src.crs.to_epsg() == 8693 and src.res == (1, 1)
        assert src.bounds.left == 260000 and src.bounds.top == north
        tiles.append(src.read(1, masked=True).filled(np.nan))
dem = np.vstack(tiles)

def sample(name, x, z):
    # Local beach stair at (0,31). Register the dry/wet contour, not the roof.
    east = 262369 + .83*x - .558*(z-31)
    north = 1495160 - .558*x - .83*(z-31)
    i, j = np.floor(1500000-north).astype(int), np.floor(east-260000).astype(int)
    assert 0 <= i.min() and i.max() < len(dem) and 0 <= j.min() and j.max() < dem.shape[1]
    data = dem[i,j]
    missing = ~np.isfinite(data)
    print(name, data.shape, 'missing', missing.sum(), '/', data.size,
          'range', np.nanmin(data), np.nanmax(data))
    if missing.any():
        closest = nd.distance_transform_edt(missing,return_distances=False,return_indices=True)
        data[missing] = data[tuple(closest[:,missing])]
    return data

z,x = np.mgrid[-960:721,-180:1101]
land = sample('land grid incl. coastal overlap', x, z)
mask = (x>=68)&(x<220)&(z>=-120)&(z<180)
sample('behind resorts', x[mask], z[mask])
nd.gaussian_filter(land,6)[::5,::5].astype('<f4').tofile(out/'tumon-land.bin')
z,x = np.mgrid[-1120:928,-1024:0]
bed = sample('bay',x,z)
mask = (x>=-520)&(x<-20)&(z>=-240)&(z<260)
sample('inshore',x[mask],z[mask])
# Local relief and clustered roughness distinguish reef heads from flat sand.
# Smooth the outer drop separately so isolated deep holes do not emit surf.
blur = nd.gaussian_filter
fine, broad = blur(bed,1.1), blur(bed,10)
rough = blur(abs(bed-fine),2.2)
coral = np.clip((rough-.018)*16 + (fine-broad)*1.74,0,1)
colonies = blur(coral,7)
coral = np.clip(.55*coral+1.18*colonies + .31*np.clip((broad+.98)*2,0,1)-.055,0,1)
labels,_ = nd.label(blur(bed,5)<-1.67)
ocean = labels == labels[1100,0]
edge = blur(nd.distance_transform_edt(ocean)-nd.distance_transform_edt(~ocean),3)
# RGB: inferred reef cover, relative depth in 0..6m, signed break distance.
# A: local crest strength, estimated from relief just inside the shelf.
energy = blur(np.clip((broad+.96)*1.5,0,1),16)
atlas = np.stack([coral, (.12-fine)/6, .5+edge/220, energy],axis=-1)
np.round(255*np.clip(atlas[::2,::2],0,1)).astype('uint8').tofile(out/'tumon-bay.bin')
for z0 in (-550,-380,-240,-100,0,100,200,350):
    print('outer shelf at z', z0, 'x',np.argmax(edge[z0+1120]<0)-1024)
