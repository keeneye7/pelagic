"""Rebuild the Grand-Saint-Bernard data from local swisstopo OGD files.

Run from a directory containing pass.{dbf,shp,shx} (TLM_STRASSE, Feb 2026)
and tiles/{height,ortho}-EEEE-NNNN.tif (2 m, LV95). Output goes to the path
given on the command line. No game runtime depends on Python.
"""
from pathlib import Path
import gzip, json, sys, subprocess
import numpy as np
import rasterio
import shapefile
from scipy.ndimage import gaussian_filter, gaussian_filter1d, distance_transform_edt, map_coordinates
from scipy.interpolate import CubicSpline
from scipy.spatial import Delaunay, cKDTree

dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
# Ordered records in the public 2026-02 SHP. Negative indices are reversed.
links = [93267,93268,93276,93277,93263,93264,93265,93262,93261,93260,93259,93258,93253,
 -93251,-93250,-103221,-93254,-93252,40121,103225,38623,126740,38626,126724,126725,38622,
 -44827,-44826,-44825,-126726,-126741,-126742,-44824,-38621,-38630,-38629,-38620,-38619,-38633,
 -103124,-103134,-38632,-38618,-38617,-103118,-103132,-38616,-103119,-103133,-38631,
 -44739,-103121,-44738,-103120,-38615,-38614,-38637,-38613,-38636,-38612,-38611,-38610,
 -119530,-38609,-38608,-103131,-125408,-38607,-38606]

def road():
    file = shapefile.Reader('pass')
    pts, ranges = [], []
    for key in links:
        line = file.shape(abs(key))
        val = file.record(abs(key))
        controls = list(zip(line.points, line.z))
        if key < 0: controls.reverse()
        start = max(0, len(pts)-1)
        for idx, ((east,north),height) in enumerate(controls):
            point = [east-2580000,north-1080000,height]
            if pts:
                sep = np.linalg.norm(np.subtract(point,pts[-1]))
                if sep < .1: continue
                if not idx: assert sep<4, (key, sep)
            pts.append(point)
        if val.KUNSTBAUTE in ('Galerie','Tunnel'):
            ranges.append([start,len(pts)-1,1 if val.KUNSTBAUTE=='Galerie' else 2])
    pts = np.array(pts)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
    fine = CubicSpline(d,pts)(np.arange(0,d[-1],.5))
    fine[:,:2] = gaussian_filter1d(fine[:,:2],3,axis=0)
    # Join the service slip road to the centre of the covered road.
    weight=np.clip((35-np.linalg.norm(fine[:,:2]-[1295,3497],axis=1))/16,0,1)
    fine[:,:2] += weight[:,None]*(gaussian_filter1d(fine[:,:2],16,axis=0)-fine[:,:2])
    fine[:,2] = gaussian_filter1d(fine[:,2],9)
    arclen = np.r_[0, np.cumsum(np.linalg.norm(np.diff(fine,axis=0),axis=1))]
    station = np.arange(0,int(arclen[-1])+1)
    xyz = CubicSpline(arclen,fine)(station)
    areas = np.zeros(len(xyz))
    for a,b,t in ranges:
        start,end = np.interp([d[a],d[b]],np.arange(len(fine))*.5,arclen)
        areas[round(start):round(end)]=t
    np.column_stack([xyz,areas]).astype('<f4').tofile(dest/'road.bin')
    print('metres',len(xyz)-1,'start, finish',xyz[[0,-1],2],'galleries',np.where(np.diff(areas)!=0)[0])
    print('grades',np.quantile(np.gradient(xyz[:,2])*100,[0,.02,.5,.98,1]))
    print('turn',np.max(abs(np.diff(np.unwrap(np.arctan2(*np.diff(xyz[:,:2],axis=0).T))))))
    return xyz,areas

def load():
    H=np.full((8000,5000),-9999,dtype='f4')
    rgb=np.zeros((3,*H.shape),dtype='uint8')
    for x in range(2576,2586):
        for y in range(1078,1094):
            for kind,target in [('height',H),('ortho',rgb)]:
                path=Path(f'tiles/{kind}-{x}-{y}.tif')
                if not path.exists(): continue
                with rasterio.open(path) as im:
                    i,j=(y-1078)*500,(x-2576)*500
                    target[...,i:i+500,j:j+500]=im.read()[...,::-1,:]
    return H,rgb

def bake(track,areas):
    H,rgb=load()
    # Local shading over a series of hill scales, preserving cliff shadows
    # in the winter material even when summer colours are completely hidden.
    valid=H>0
    print('coverage',valid.mean(),np.quantile(H[valid],[0,.25,.95,1]))
    idy,idx=distance_transform_edt(~valid[::8,::8],return_distances=False,return_indices=True)
    y,x=np.nonzero(~valid)
    H[y,x]=H[idy[y//8,x//8]*8,idx[y//8,x//8]*8]+np.sin(.006*x)*64+np.sin(.015*y)*33
    H[y,x]=gaussian_filter(H,7)[y,x]
    del y,x
    # Drape the road cleanly with room for a paved shoulder. Terrain above
    # the covered gallery is retained starting just outside the roof.
    tree=cKDTree(track[:,:2])
    x0,y0=-3999,-1999
    near=np.zeros(H.shape,dtype=bool)
    near[np.rint((track[:,1]-y0)/2).astype(int),np.rint((track[:,0]-x0)/2).astype(int)]=True
    distance=distance_transform_edt(~near).astype('f4')*2
    i,j=np.nonzero(distance<19)
    d,n=tree.query(np.column_stack((x0+j*2,y0+i*2)))
    cut=track[n,2]-.29-.048*d
    t=np.clip((d-np.where(areas[n]>0,6.8,4.9))/6,0,1)
    H[i,j]=cut+(H[i,j]-cut)*t*t*(3-2*t)
    # Project the horizon into every pixel. Two staggered sweeps follow
    # the summer and winter sun towards the west-northwest (E, N = -2, 1).
    shadows=H.copy()
    for col in range(2,H.shape[1]):
        shadows[:-1,col]=np.maximum(shadows[:-1,col],shadows[1:,col-2]-3.88)
    lit=gaussian_filter(np.clip(1.1-(shadows-H)*.4,0.,1.),.9)
    sunlight=(lit.reshape(4000,2,2500,2).mean(axis=(1,3))*255).astype('uint8')
    del shadows,lit
    # Irregular LOD based on distance to the pass. Adjacent partitions use
    # the exact same vertices on each kilometre boundary.
    nx,ny=H.shape[1],H.shape[0]
    slopeY,slopeX=np.gradient(H,2.)
    slope=np.hypot(slopeX,slopeY)
    # Retain 4 m relief normals on distant, decimated slopes. The red
    # channel is the terrain shadow, green and blue store the x,z slopes.
    inv=126/np.sqrt(1.+slope*slope)
    def pack(s):
        return (128+(inv*s).reshape(4000,2,2500,2).mean(axis=(1,3))).astype('uint8')
    lightmap=np.dstack([sunlight,pack(-slopeX),pack(slopeY)])
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-s','2500x4000','-pix_fmt','rgb24',
                    '-i','pipe:0','-frames:v','1','-pix_fmt','yuvj444p','-q:v','3',str(dest/'solar.jpg')],
                   input=lightmap.tobytes(),check=True)
    del lightmap,inv,sunlight
    coarse=gaussian_filter(H[::4,::4],9)
    occlusion=np.clip(.918+(H-gaussian_filter(H,6))*.032+
                      (H-coarse.repeat(4,axis=0).repeat(4,axis=1))*.0045,.43,1.)
    tint=rgb.astype('float32')
    invalid=(tint.max(axis=0)<2)|(tint.min(axis=0)>248)|~valid
    tint[:,invalid]=np.array([[118],[120],[107]])
    albedo=tint.reshape(3,4000,2,2500,2).mean(axis=(2,4)).astype('uint8')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-s','2500x4000','-pix_fmt','rgb24',
                   '-i','pipe:0','-frames:v','1','-q:v','3',str(dest/'albedo.jpg')],
                   input=albedo.transpose(1,2,0).tobytes(),check=True)
    # Encode local coordinates, surface derivatives and ambient occlusion.
    # This is a GIS mesh, generated for rendering and not for navigation.
    pad=500
    nverts=0
    with gzip.GzipFile(str(dest/'relief.bin'),mode='wb',compresslevel=7,mtime=0) as out:
        for y in range(0,ny,pad):
          for x in range(0,nx,pad):
            v,u=np.mgrid[0:pad+1,0:pad+1]
            I=np.minimum(y+v,ny-1);J=np.minimum(x+u,nx-1)
            d=distance[I,J]
            gap=np.select([d<15,d<69,d<240,d<680,d<1500],[1,2,4,8,12],default=20)
            select=((u%gap==0)&(v%gap==0))|(((u==pad)|(u==0))&(v%8==0))|(((v==pad)|(v==0))&(u%8==0))
            select[-1,-1]=True
            # Use identical boundary samples in all four directions.
            select[:,-1]=((v[:,-1]%np.minimum(gap[:,-1],5))==0)
            select[:,0]=(v[:,0]%np.minimum(gap[:,0],5))==0
            select[-1,:]=(u[-1,:]%np.minimum(gap[-1,:],5))==0
            select[0,:]=(u[0,:]%np.minimum(gap[0,:],5))==0
            select[np.ix_([0,-1],[0,-1])]=True
            i,j=I[select],J[select];U,V=u[select],v[select]
            n=len(i);nverts+=n
            assert n<65535
            faces=Delaunay(np.column_stack((U,V))).simplices.astype('<u2')
            data=np.column_stack([U,V,np.round(16*H[i,j])]).astype('<u2')
            shade=np.column_stack([np.clip(128-54*slopeX[i,j],0,255),np.clip(128+54*slopeY[i,j],0,255),
               255*occlusion[i,j],np.minimum(255,d[select])]).astype('uint8')
            out.write(np.array([x,y,n,len(faces)],dtype='<u4').tobytes())
            out.write(data.tobytes());out.write(shade.tobytes());out.write(faces.tobytes())
    print('terrain vertices',nverts,flush=True)

if __name__=='__main__':
    xyz,areas=road()
    bake(xyz,areas)
