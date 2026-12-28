"""GIS inputs for two virtual routes. No raster services at runtime.
The small filtered vector extracts are archived alongside this script.
Download DEMs and sample 4x NAIP overviews with --fetch. See README.md.
"""
from pathlib import Path
from hashlib import sha256
from concurrent.futures import ThreadPoolExecutor
import argparse, json, math, subprocess
import numpy as np
import rasterio as rio
from rasterio.enums import Resampling

HERE=Path(__file__).resolve().parent
MANIFEST=json.loads((HERE/'inputs.json').read_text())
PARKS={'zion': (325000,4125000,9984,9984), 'yosemite': (269500,4179800,15360,11264)}
ROAD={
    'zion':[392784,169151],
    'yosemite':[6023,768,6025,779,6027,785,789,829,1032,3804,1031,949,914,924,
                6051,-936,-941,-992,3788,-5983,-5984,-5995,-6028,-5998,-6031,
                -5560,-6030,-6029,-1029,-1006,-977,-950,-817,-818,-806,-805,-797]
}

def acquire(name,folder,fetch):
    info=MANIFEST[name]
    target=folder/name
    if fetch and not target.exists():
        if name.endswith('.tif'):
            subprocess.run(['curl','-fsSL','--retry','3',info['url'],'-o',str(target)],check=True)
        else:
            with rio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif',
                         GDAL_HTTP_TIMEOUT='40',GDAL_HTTP_MAX_RETRY='2'):
                with rio.open(info['url']) as src:
                    shape=(4, math.ceil(src.height/4), math.ceil(src.width/4))
                    raw=src.read(out_shape=shape,resampling=Resampling.nearest)
                    np.savez(target,raw=raw,bbox=tuple(src.bounds))
    if not target.is_file():
        raise FileNotFoundError(str(target)+' is missing. Pass --fetch.')
    if name.endswith('.npz'):
        checksum=sha256(np.load(target)['raw'].tobytes()).hexdigest()
    else:
        checksum=sha256()
        with target.open('rb') as src:
            for block in iter(lambda:src.read(2**20),b''):
                checksum.update(block)
        checksum=checksum.hexdigest()
    if checksum!=info['sha256']:
        raise ValueError('Changed data: '+name)

def vectors(source,park):
    from pyproj import Transformer
    import shapely.geometry as geom
    import shapely.ops as ops
    import shapely
    tr=Transformer.from_crs(4326,26912 if park=='zion' else 26911,always_xy=True)
    cx,cy,w,h=PARKS[park]
    def convert(row):
        g=geom.shape(row['geometry'])
        def relative(x,y):
            xx,yy=tr.transform(x,y)
            return np.asarray(xx)-cx,np.asarray(yy)-cy
        return shapely.transform(g,relative,interleaved=False)
    def load(name):
        return json.loads((source/(name+'.json')).read_text())['features']
    records=load('uzion' if park=='zion' else 'qyosemite')
    byid={r['properties']['OBJECTID']:convert(r) for r in records}
    road=[]
    for idx in ROAD[park]:
        seg=np.array(byid[abs(idx)].coords)[::1 if idx>0 else -1,:2]
        if road and np.linalg.norm(road[-1]-seg[0])>.12:raise ValueError('Road gap at '+str(idx))
        road.extend(seg[int(bool(road)):])
    area=geom.box(-w/2+70,-h/2+70,w/2-70,h/2-70)
    names=['North Fork Virgin River'] if park=='zion' else ['Merced River','Bridalveil Creek','Yosemite Creek']
    network=load('water'+park)
    rivers=[]
    for name in names:
        rows=[convert(row) for row in network if row['properties']['gnis_name']==name]
        joined=ops.linemerge(ops.unary_union(rows)).intersection(area)
        for f in ([joined] if joined.geom_type=='LineString' else joined.geoms):
            if f.length>35:
                rivers.append([name,np.array(f.coords)[:,:2].round(2).tolist()])
    d={'road':np.asarray(road).round(3).tolist(),'rivers':rivers}
    (HERE/(park+'-survey.json')).write_text(json.dumps(d,separators=(',',':'))+'\n')

def mosaic(source,park):
    # Height from lidar at two-metre centres and five-band environmental
    # sampling. Co-locate the NAD83 data using the transform in each tile.
    cx,cy,width,height=PARKS[park]
    w,h=width//2,height//2
    x=np.arange(w,dtype='f8')*2+cx-width/2
    y=-np.arange(h,dtype='f8')*2+cy+height/2
    dem=np.full((h,w),np.nan,'f')
    naip=np.zeros((4,h,w),np.uint8)
    for fn,entry in MANIFEST.items():
        if entry['park']!=park:continue
        path=source/fn
        if fn.endswith('.tif'):
            with rio.open(path) as ras:
                left,bot,right,top=ras.bounds
                stride=ras.width/float(right-left)
                xx=np.floor((x-left)*stride).astype(int)
                yy=np.floor((top-y)*stride).astype(int)
                ax,ay=np.where((xx>=0)&(xx<ras.width))[0],np.where((yy>=0)&(yy<ras.height))[0]
                zz=ras.read(1)[np.ix_(yy[ay],xx[ax])]
                ii=np.ix_(ay,ax)
                dem[ii]=np.where((zz>200)&(zz<4700),zz,dem[ii])
        else:
            with np.load(path) as d:
                values=d['raw']
                left,bot,right,top=d['bbox']
            xx=np.floor((x-left)*values.shape[2]/(right-left)).astype(int)
            yy=np.floor((top-y)*values.shape[1]/(top-bot)).astype(int)
            ax=np.where((xx>=0)&(xx<values.shape[2]))[0]
            ay=np.where((yy>=0)&(yy<values.shape[1]))[0]
            limit=np.ix_(np.arange(4),ay,ax)
            sample=values[np.ix_(np.arange(4),yy[ay],xx[ax])]
            naip[limit]=np.where(sample[0:1]>0,sample,naip[limit])
    bad=np.isnan(dem)
    print(park,'missing',bad.mean(), 'ortho unobserved',np.mean(naip[0]==0),flush=True)
    if bad.any():
        from scipy.ndimage import distance_transform_edt
        hood=distance_transform_edt(bad,return_distances=False,return_indices=True)
        dem[bad]=dem[tuple(hood[:,bad])]
    np.save(source/(park+'dem.npy'),dem)
    np.save(source/(park+'land.npy'),naip)

if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('directory',type=Path)
    p.add_argument('--fetch',action='store_true')
    p.add_argument('--vectors',action='store_true',help='Re-extract paths from local WGS84 road/hydrography queries')
    args=p.parse_args()
    args.directory.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(lambda f:acquire(f,args.directory,args.fetch),MANIFEST))
    for park in PARKS:
        if args.vectors:vectors(args.directory,park)
        mosaic(args.directory,park)
