"""Bake Val de Bagnes relief, tree cover and three original powder lines.

Inputs: swisstopo OGD swissALTI3D and SWISSIMAGE tiles at 2 m in EPSG:2056.
All terrain edits, freeride lines, village and vegetation are for the game.
Nothing here is fit for a real descent or for navigation.
"""
from pathlib import Path
import os, gzip, struct, subprocess, sys
import numpy as np
import rasterio
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates

dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
# Convert LV95 to game coordinates. x = north-1105000, z = east-2584200.
def load():
    if os.environ.get('POWDER_CACHE') and Path('z.npy').is_file():
        return np.load('z.npy'), np.load('rgb.npy')
    a = np.empty((5000,6000), dtype='f4')
    rgb = np.empty((*a.shape,3), dtype='uint8')
    for x in range(2577,2589):
        for y in range(1100,1110):
            box = np.s_[(y-1100)*500:(y-1099)*500,(x-2577)*500:(x-2576)*500]
            with rasterio.open(f'tiles/height-{x}-{y}.tif') as ds:
                a[box] = ds.read(1)[::-1,:]
            with rasterio.open(f'tiles/ortho-{x}-{y}.tif') as ds:
                rgb[box] = ds.read().transpose(1,2,0)[::-1,:]
    return a, rgb

def saturate(x): return np.clip(x,0.,1.)
def step(a,b,x):
    v = saturate((x-a)/(b-a))
    return v*v*(3.-2.*v)

# A spine at 200 m intervals, from village to summit. Deviations from the
# spine represent the carve of the bike, not changes to the underlying DEM.
detours = [
    [4730,4790,4740,4880,4930,5050,5130,5200,5140,5310,5230,5390,5280,5430,5370],
    [5200,5250,5160,5180,5320,5370,5330,5440,5560,5630,5510,5610,5530,5600,5460],
    [4240,4340,4420,4570,4490,4610,4780,4800,4840,4740,4850,4900,4980,5070,5220]
]
def course(i):
    e = np.arange(4000.,6801.)
    d = e[-1]-e
    spine = CubicSpline(e[::200],detours[i],bc_type='natural')(e)
    t = .061*d + .79*np.sin(.013*d+i) + .48*np.sin(.027*d)
    j = (6.8+2.3*np.cos(d*.017+i))*np.sin(t+i*3.)
    j += 2.3*np.sin(.093*d+1.3*np.sin(.014*d)-i*3.)+1.15*np.sin(.133*d+i)
    # A few comparatively straight fall-line sections to let the rider run.
    x = spine+j*(.48+.52*step(-1.,.33,np.cos(d*.020+i)))
    return x, spine

H, rgb = load()
# A packed 4 m atlas keeps the aspect and forest patterns of the whole valley
# even where the mesh is only one sample per 32 m. Derive cover from canopy
# darkness and chroma in SWISSIMAGE, then shape it around the new runs.
lines=[course(i) for i in range(3)]
def height_at(x,e,h=H):
    return map_coordinates(h,[(x-1.)*.5,(e+2999.)*.5],order=1,mode='nearest')

def drape():
    # A smooth fall line through graded terrain with fine-scale wind drifts.
    # Interpolate over the occasional access road or lift embankment.
    zone = np.s_[1800:3100,3430:5010]
    original=H[zone]
    x,z=np.ogrid[3601.:6201.:2,3861.:7021.:2]
    z=z.astype('f4');x=x.astype('f4')
    smooth=gaussian_filter(original,2.45)
    broad=gaussian_filter(original,5.8)
    active=step(3810,3990,z)*step(6980,6810,z)
    envelope=step(3870,4000,x)*step(6000,5860,x)
    smooth+=.092*np.sin(.31*x+.26*z)+.065*np.sin(x*.17-z*.82)
    smooth+=.229*np.sin(.114*x+.16*z+.9*np.cos(.25*x))*np.sin(x*.126+z*.042)
    for i,(path,spine) in enumerate(lines):
        east=np.arange(4000,6801)
        bank=np.clip((height_at(path+6,east)-height_at(path-6,east))/12.,-.31,.31)
        bank=gaussian_filter1d(bank,10)
        track=gaussian_filter1d(height_at(path,east),10)
        track+=.17*np.sin(east*.176+i)+.36*np.sin(east*.071-i)
        # A soft cut and fill envelope guarantees a run-out after each roll
        # and bounds the fall on the steepest convex side of the escarpment.
        for bound,sign in [(.099,1.),(1.16,-1.)]:
            q=sign*(track-bound*east)
            q=.5*(np.maximum.accumulate(q)+np.minimum.accumulate(q[::-1])[::-1])
            track=gaussian_filter1d(bound*east+q*sign,3.1)
        dist=x-np.interp(z,east,path)
        band=x-np.interp(z,east,spine)
        snow=np.interp(z,east,track)+dist*np.interp(z,east,bank)
        snow+=.058*np.sin(.37*x+.25*z)*np.sin(.29*z)
        snow+=.0025*np.minimum(abs(dist),14)**2
        smooth+=(broad-smooth)*.31*step(65,15,abs(band))
        smooth+=(snow-smooth)*step(34,4,abs(dist))*active
    original+=(smooth-original)*active*envelope
    with (dest/'arcs.bin').open('wb') as out:
        out.write(struct.pack('<I',len(lines)))
        for i,(path,spine) in enumerate(lines):
            # Offset the south and north start to avoid summit buildings.
            high=[6760,6680,6580][i]
            low=[4025,4140,4010][i]
            e=np.arange(high,low-1,-1)
            x=path[e-4000]
            y=height_at(x,e)
            xyz=np.column_stack([x-5000,y-2000,e-4200])
            d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(xyz,axis=0),axis=1))]
            xyz=CubicSpline(d,xyz)(np.arange(0,np.floor(d[-1])+1))
            slope=np.gradient(gaussian_filter1d(xyz[:,1],2.1))
            curve=np.gradient(np.arctan2(np.gradient(xyz[:,0]),-np.gradient(xyz[:,2])))
            print('line',i,len(xyz)-1,'m',np.round(xyz[[0,-1],1]+2000),
              'dy',np.round(np.quantile(slope,[0,.1,.5,.91,.99,1]),2),
              'turn',round(np.max(abs(curve)),3),'up',np.round(slope[slope>0].sum()),flush=True)
            out.write(struct.pack('<I',len(xyz)))
            out.write(xyz.astype('<f4').tobytes())
    return zone

drape()
if os.environ.get('TRACE_ONLY'): sys.exit()
def forest_map():
    # Preserve the geometry of forest edges visible from above the town.
    image=rgb.reshape(2500,2,3000,2,3).mean(axis=(1,3),dtype=np.float32)
    r,g,b=image.transpose(2,0,1)
    cover=step(105,35,r*.65+g*.27+b*.08)
    cover*=.53+.47*step(-5,18,g-r)
    y=H.reshape(2500,2,3000,2).mean(axis=(1,3))
    cover*=step(2470.,2030.,y)
    x,z=np.ogrid[2.:10000.:4,-2998.:9000.:4]
    # A broad treeline with irregular open meadows. Keep even the shortest
    # slalom line completely clear of trunks and any overhanging limbs.
    z=z.astype('f4');x=x.astype('f4')
    edge=.43*np.sin(x*.021+z*.016)+.28*np.cos(.073*x-.038*z)+.28*np.sin(x*.051+z*.08)
    height=y+68.*edge+47.*np.sin(.0051*z)
    woods=step(2370,2040,height)*step(1495,1615,height)
    woods*=step(3710,4140,z)*step(3540,4340,x)*step(6270,5610,x)
    cover=np.maximum(cover,woods*step(-.97,.24,edge+.42*np.cos(.0094*x)))
    path_clear=np.ones_like(y)
    for i,(path,spine) in enumerate(lines):
        east=np.arange(4000,6801)
        delta=x-np.interp(z,east,path)
        band=x-np.interp(z,east,spine)
        rim=15.+7.*np.sin(.016*z+i*2.)+4.*np.sin(.034*z+i)+4.*edge
        clearing=step(rim,rim+11,abs(band))*step(7,11,abs(delta))
        clearing*=step(15.,27.,abs(band))+step(1810.,2100.,y)*.42
        screened=step(3880,4060,z)*step(6980,6750,z)
        cover=np.maximum(cover,woods*step(82,27,abs(band))*(.78+.22*edge))
        path_clear=np.minimum(path_clear,1.-screened*(1.-saturate(clearing)))
    # The mountain normal and canopy fraction are sampled bilinearly with
    # small anisotropic kernels in the renderer. Origin is the SW corner.
    sx,sz=np.gradient(y,4.)
    inv=125./np.sqrt(1.+sx*sx+sz*sz)
    enough=gaussian_filter(cover,.78)*path_clear
    atlas=np.dstack([255.*saturate(enough),128.-inv*sx,128.-inv*sz]).astype('uint8')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-s','3000x2500','-pix_fmt','rgb24',
        '-i','pipe:0','-frames:v','1','-pix_fmt','yuvj444p','-q:v','3',str(dest/'silva.jpg')],
        input=atlas.tobytes(),check=True)
    return enough

def tiles(cover):
    # Slippy terrain, 256 m squares, one shared edge everywhere. Match
    # boundary heights to the coarser adjacent mesh to avoid hairline gaps.
    nx,nz=38,46
    loX,loZ=-4864,-7040
    levels=np.full((nx,nz),8,dtype=np.int32)
    for i,j in np.ndindex(nx,nz):
        x,e=loX+256*i+128+5000,loZ+256*j+128+4200
        dist=1e9
        for path,_ in lines:
            dist=min(dist,np.sqrt(((e-np.arange(4000,6801))**2+(x-path)**2).min()))
        levels[i,j]=128 if dist<238 else 64 if dist<465 else 32 if dist<1120 else 16 if dist<2410 else 8
    with gzip.GzipFile(str(dest/'valley.bin'),mode='wb',compresslevel=7,mtime=0) as out:
        out.write(struct.pack('<4i',nx,nz,loX,loZ))
        for i,j in np.ndindex(nx,nz):
            n=levels[i,j]
            u,v=np.mgrid[:n+1,:n+1]
            x=loX+256*i+u*(256//n)+5000
            z=loZ+256*j+v*(256//n)+4200
            y=height_at(x,z)
            for a,b,line in [(i-1,j,y[0,:]),(i+1,j,y[-1,:]),(i,j-1,y[:,0]),(i,j+1,y[:,-1])]:
                if not (0<=a<nx and 0<=b<nz): continue
                limit=levels[a,b]
                if limit>=n: continue
                k=np.arange(0,n+1,n//limit)
                line[:]=np.interp(np.arange(n+1),k,line[k])
            out.write(struct.pack('<H',n))
            out.write(np.round((y-400.)*24.).astype('<u2').tobytes())
        # Deterministic tree stands. The game uses meshes only within sight.
        random=np.random.default_rng(1273)
        a,b=np.mgrid[3260:6600:6,3240:7000:6]
        a=a+random.random(a.shape)*5.9
        b=b+random.random(b.shape)*5.9
        density=map_coordinates(cover,[(a-2)*.25,(b+2998)*.25],order=1)
        keep=random.random(density.shape)<density*.87
        trees=np.column_stack([(a[keep]-5000)*10,(b[keep]-4200)*10,255*density[keep]])
        print('trees',len(trees),'vertices',np.sum((levels+1)**2),flush=True)
        out.write(struct.pack('<I',len(trees)))
        out.write(np.round(trees).astype('<i2').tobytes())
tiles(forest_map())
