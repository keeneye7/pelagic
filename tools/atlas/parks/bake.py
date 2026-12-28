"""Bake the two Pelagic valley surveys. Python 3.12 + NumPy, SciPy,
rasterio, FFmpeg and a C++17 compiler. See survey.py for data acquisition.
"""
import argparse,os,json,gzip
from pathlib import Path
import subprocess as sp
import numpy as np
from scipy import ndimage as nd
from survey import HERE,PARKS

# Original station intervals in metres. On a bridge the bare-earth return
# is the river's bed. Preserve cover on each bank, then fit the riding deck.
DECK={
 'zion':[(2654,2732)],
 'yosemite':[(11,87),(1530,1568),(9841,9943),(12410,12475)]
}
SUN={'zion':(-.724,1.036,.519),'yosemite':(-.48,.934,.69)}
def resample(p,delta):
    p=np.array(p)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p[:,:2],axis=0),axis=1))]
    n=max(2,int(np.ceil(s[-1]/delta)))
    grid=np.linspace(0,s[-1],n+1)
    return np.column_stack([np.interp(grid,s,c) for c in p.T]),grid

def sample(field,xy,cell=2.):
    return nd.map_coordinates(field,[field.shape[0]*.5-xy[:,1]/cell,
                                 field.shape[1]*.5+xy[:,0]/cell],order=1,mode='nearest')

def trace(park,base):
    lines=json.loads((HERE/(park+'-survey.json')).read_text())
    road,s=resample(lines['road'],1)
    z=nd.median_filter(sample(base,road),size=9)
    for p,q in DECK[park]:
        a,b=int(p),int(q)
        z[a:b+1]=np.linspace(z[a],z[b],b-a+1)
    # Smooth over lidar joins and ditch entrances while retaining climbs.
    loop=park=='yosemite'
    mode='wrap' if loop else 'nearest'
    h=nd.gaussian_filter1d(z,7.,mode=mode)
    for i in range(4):
        steep=nd.maximum_filter1d(np.abs(np.gradient(h)),41)>.087
        h+=nd.gaussian_filter1d(steep.astype(float),8.)*(nd.gaussian_filter1d(h,14.,mode=mode)-h)
    h+=.12
    if loop:h[-1]=h[0]
    poses=np.column_stack((road,h))
    path=resample(poses,3.3)[0]
    print(park,'road',s[-1],'max grade',100*np.max(np.abs(np.gradient(h))),flush=True)
    water=[]
    for name,points in lines['rivers']:
        arc,r=resample(points,2.)
        levels=sample(base,arc)
        if levels[0]<levels[-1]:
            arc=arc[::-1];levels=levels[::-1]
        falls='Creek' in name
        width=3.1 if falls else 8.2 if park=='zion' else 15.8
        # A low quantile close to the bank reduces mistakes where older
        # hydrography and the lidar channel have shifted relative to each other.
        tangent=np.gradient(arc,axis=0)
        tangent/=np.maximum(1.e-5,np.linalg.norm(tangent,axis=1,keepdims=True))
        side=tangent[:,::-1]*[1,-1]
        samples=np.array([sample(base,arc+side*d) for d in np.linspace(-.8*width,.8*width,13)])
        z=np.quantile(samples,.136,axis=0)
        if not falls:
            z=.55*np.minimum.accumulate(z)+.45*np.maximum.accumulate(z[::-1])[::-1]
            z=nd.gaussian_filter1d(z,5.)
        else:
            z=nd.gaussian_filter1d(z,1.44)
        level=z+(.69 if falls else .194)
        if falls:
            # In the valley, lidar returns often hit the top of the bridge.
            # Lower the stream itself and cut the bed underneath it. Smooth
            # the transition into the upstream and downstream channel.
            from scipy.spatial import cKDTree
            dist,index=cKDTree(poses[:,:2]).query(arc)
            below=poses[index,2]-1.81
            level+=np.minimum(below-level,0.)*(1.-ease((dist-10.)/21.))
            level=nd.gaussian_filter1d(level,1.23)
        radius=width*(.923+.139*np.sin(.031*r)+.22*np.cos(.0083*r)+.149*np.sin(r*.012))
        water.append({'name':name,'falls':falls,'points':np.column_stack([arc,level,radius])})
    return path,poses,water

def around(centres,terrain,spread):
    # Work only inside a narrow road/river corridor. Rasterise the measured
    # points, retain the nearest by squared distance, then apply one profile.
    h,w=terrain.shape
    x=centres[:,0]*.5+w*.5;y=h*.5-centres[:,1]*.5
    ix=x.round().astype('i');iy=y.round().astype('i')
    off=np.arange(-spread,spread+1,dtype='i')
    ox,oy=np.meshgrid(off,off)
    dist=np.full(h*w,1.e8,'f')
    who=np.zeros(h*w,'i')
    for k in range(0,len(ix),512):
        sl=slice(k,k+512)
        xx=ix[sl,None]+ox.ravel();yy=iy[sl,None]+oy.ravel()
        address=np.clip(xx,0,w-1)+w*np.clip(yy,0,h-1)
        d2=((xx-x[sl,None])**2+(yy-y[sl,None])**2).astype('f')
        np.minimum.at(dist,address.ravel(),d2.ravel())
        a,b=np.where(d2==dist[address])
        who[address[a,b]]=a+k
    indices=np.where(dist<(spread-.1)**2)[0]
    return indices,who[indices],np.sqrt(dist[indices])*2.

def ease(x):
    t=np.clip(x,0,1)
    return t*t*(3-2*t)

def jpg(field,out,quality):
    h,w,_=field.shape
    sp.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{w}x{h}',
            '-i','-','-frames:v','1','-pix_fmt','yuvj444p','-q:v',str(quality),
            '-update','1',out],input=field.astype(np.uint8).tobytes(),check=True)

def bake(park,folder,out):
    src=np.load(folder/(park+'dem.npy'))
    land=np.load(folder/(park+'land.npy'),mmap_mode='r')
    route,points,water=trace(park,src)
    h,w=src.shape
    surface=src.ravel()
    for q in water:
        row=q['points']
        if q['falls']:
            row=row[row[:,2]<1240.]
            if not len(row):continue
        dst,k,d=around(row,src,15)
        cut=row[k,2]-.85+.43*(d/row[k,3])**2
        weight=1.-ease((d-row[k,3]*.69)/(row[k,3]*.43))
        surface[dst]+=weight*np.minimum(0.,cut-surface[dst])
    idx,j,dist=around(points,src,11)
    diff=points[j,2]-.103-surface[idx]
    clear=1.-ease((dist-6.)/10.4)
    for a,b in DECK[park]:
        clear*=1.-ease(np.minimum(j-a,b-j)/10.)
    surface[idx]+=clear*diff
    dem=nd.gaussian_filter(src,.65)[::2,::2].copy()
    dem.tofile(folder/'field.f32')
    h,w=dem.shape
    # Store decimetres using row differences, followed by a vertical
    # predictor. Split the two sign-folded byte planes before DEFLATE.
    quant=np.rint(dem*10.).astype('i')
    zz=np.diff(quant,axis=1,prepend=0)
    zz=np.diff(zz,axis=0,prepend=0)
    if np.abs(zz).max()>32767:raise ValueError('out of range')
    zz=(zz<<1)^(zz>>31)
    packed=(zz&255).astype('u1').tobytes()+(zz>>8).astype('u1').tobytes()
    (out/(park+'-height.bin')).write_bytes(gzip.compress(packed,compresslevel=7,mtime=0))
    key=SUN[park]
    sp.run([folder/'horizons',str(w),str(h),str(key[0]),str(key[2]),folder/'field.f32',folder/'angles.u8'],check=True)
    angles=np.fromfile(folder/'angles.u8','u1').reshape(h,w,2)
    # Four measured bands -> dominant colour and a normalised vegetation field.
    averaged=[]
    for channel in range(4):
        band=land[channel].astype('f')
        if np.any(band==0):
            # Only a sliver at the edge of the CA acquisition is unobserved.
            bad=band==0
            band[bad]=[127,122,104,117][channel]
        averaged.append(nd.gaussian_filter(band,.76)[::2,::2].copy())
    red,green,blue,nir=averaged
    canopy=np.clip((nir-red)/(nir+red+1)*1.91,0,1)
    material=np.dstack((red,green,blue))
    jpg(material,out/(park+'-surface.jpg'),4)
    light=np.dstack([angles,canopy*255.])
    jpg(light,out/(park+'-sky.jpg'),3)
    # Tree candidates at a variable stand pitch, selected by actual NIR
    # response, slope, altitude and distance to the riding corridor.
    from scipy.spatial import cKDTree
    rng=np.random.default_rng(7341)
    x=rng.uniform(-w*2+18,w*2-18,1130000)
    y=rng.uniform(-h*2+18,h*2-18,len(x))
    xy=np.column_stack([x,y])
    tree=cKDTree(points[::6,:2])
    dd,nn=tree.query(xy,distance_upper_bound=960,workers=6)
    ok=np.isfinite(dd)&(dd>5.61)
    xy,dd,nn=xy[ok],dd[ok],nn[ok]
    cover=sample(canopy,xy,4)
    elev=sample(dem,xy,4)
    slope=np.hypot(sample(dem,xy+[3,0],4)-sample(dem,xy-[3,0],4),sample(dem,xy+[0,3],4)-sample(dem,xy-[0,3],4))/6.
    q=ease((cover-.271)/.48)*(1.-ease((slope-.19)/.74))
    q*=1.-ease((dd-315.)/630.)*.92
    q*=np.where(dd<69,1.9,.93)
    use=rng.random(len(q))<q
    for row in water:
        p=row['points']
        dist,index=cKDTree(p[:,:2]).query(xy,workers=6)
        use&=dist>p[index,3]*.84
    record=np.column_stack((xy,elev,cover))
    rows=record[use]
    print(park,'trees',len(rows),'height range',dem.min(),dem.max(),flush=True)
    data=np.rint(rows*[2,2,10,1000]).astype('<i2').tobytes()
    (out/(park+'-trees.bin')).write_bytes(gzip.compress(data,mtime=0))
    info=dict(id=park,park=True,loop=park=='yosemite',sun=key,grid=[w,h,4],
              path=route.round(3).tolist(),bridges=DECK[park],
              rivers=[dict(name=v['name'],falls=v['falls'],
                         points=resample(v['points'],3 if v['falls'] else 7)[0].round(2).tolist()) for v in water])
    (out/(park+'.json')).write_text(json.dumps(info,separators=(',',':'))+'\n')

if __name__=='__main__':
    cli=argparse.ArgumentParser()
    cli.add_argument('directory',type=Path)
    cli.add_argument('--out',type=Path,default=HERE.parents[2]/'public'/'atlas')
    cli.add_argument('--park',choices=list(PARKS))
    args=cli.parse_args()
    args.out.mkdir(exist_ok=True,parents=True)
    sp.run([os.environ.get('CXX','c++'),'-O3','-std=c++17','-pthread',HERE/'horizons.cpp',
            '-o',args.directory/'horizons'],check=True)
    for park in [args.park] if args.park else PARKS:bake(park,args.directory,args.out)
