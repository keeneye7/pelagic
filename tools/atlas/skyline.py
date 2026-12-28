"""Seoul's distant mountain ridges. SRTM courtesy of the U.S. Geological
Survey, via Mapzen Terrain Tiles. The handoff to the local city model is
graded, not intended for navigation. Coordinates in local AEQD metres."""
import argparse, gzip, hashlib, urllib.request
from pathlib import Path
import numpy as np
from pyproj import Transformer
from scipy import ndimage as nd

SOURCE="https://s3.amazonaws.com/elevation-tiles-prod/skadi/N37/"
CHECKSUM={
    'N37E126.hgt.gz':'50823f56c5b9574cd61d52ea1122a1377b922eb4ea568aff6da93b4e57dc59c8',
    'N37E127.hgt.gz':'ef253d549196ce2239cb8c8c85f912b7f660855dc2cdf969dd174d2689b44a11'
}
def ridges(directory,fetch):
    parts=[]
    for name,digest in CHECKSUM.items():
        f=directory/name
        if fetch and not f.exists():urllib.request.urlretrieve(SOURCE+name,f)
        data=f.read_bytes()
        if hashlib.sha256(data).hexdigest()!=digest:raise ValueError(name+' checksum')
        parts.append(np.frombuffer(gzip.decompress(data),'>i2').reshape(3601,3601)[:,:3600])
    field=np.concatenate(parts,1)
    e,n=np.meshgrid(np.arange(-12000,12001,60),np.arange(13800,-9601,-60))
    convert=Transformer.from_crs('+proj=aeqd +lat_0=37.52 +lon_0=126.97 +ellps=WGS84',4326,always_xy=True)
    lon,lat=convert.transform(e,n)
    raster=nd.map_coordinates(field.astype('f'),[(38-lat)*3600,(lon-126)*3600],order=1)
    height=nd.gaussian_filter(nd.median_filter(raster,3),.86)
    # Exclude small roof clusters in the urban canyon; re-seat Seoul Tower
    # at its site elevation, independent of the SRTM radar return.
    radius=np.hypot(e-1609.05,n-3467.92)
    mask=np.clip((height-47.)/50,0,1)
    z=np.maximum(-2,(height-7)*mask*mask*(3-2*mask)-1.)
    weight=np.exp(-(radius/176.)**2)
    z=z+(241.-z)*weight
    z[radius<75]=241.
    z[np.hypot(e,n)<1040]=-2.
    root=Path(__file__).resolve().parents[2]/'public'/'atlas'
    header=np.array([z.shape[1],z.shape[0],60,-12000,13800],'<i2').tobytes()
    (root/'seoul-ridges.bin').write_bytes(gzip.compress(header+np.rint(z*4).astype('<i2').tobytes(),mtime=0))
    print(z.shape,z.min(),z.max())
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('directory',type=Path)
    p.add_argument('--fetch',action='store_true')
    opts=p.parse_args()
    opts.directory.mkdir(parents=True,exist_ok=True)
    ridges(opts.directory,opts.fetch)
