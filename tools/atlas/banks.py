"""Triangulate riverbanks and sample local ground and plant positions.
Uses only the three separately licensed JSON input databases under public/atlas.
Run from this repository with Node, NumPy, SciPy and Shapely 2.1+.
"""
import gzip,json,subprocess
from pathlib import Path
import numpy as np
from scipy.spatial import Delaunay,cKDTree
import shapely as sh

root=Path(__file__).resolve().parents[2]
base=root/'public'/'atlas'
def line(id):
    program="""import fs from 'node:fs'
import {AtlasRoute} from './src/atlas/route.js'
const r=new AtlasRoute(JSON.parse(fs.readFileSync('public/atlas/'+process.argv[1]+'.json')))
console.log(JSON.stringify(Array.from({length:r.length+1},(_,i)=>r.at(i))))"""
    return np.array(json.loads(subprocess.check_output(['node','--input-type=module','-e',program,id],cwd=root)))
def smooth(x):
    x=np.clip(x,0,1)
    return x*x*(3-2*x)

def constrained(base,water):
    # Conforming Delaunay refinement. An unrepresented bank segment is
    # bisected until it becomes an actual edge of the terrain triangulation.
    # This keeps quays straight even beside a terrace only 5 m wide.
    lines=sh.get_parts(sh.segmentize(sh.boundary(water),13.))
    pieces=[]
    for line in lines:
        q=sh.get_coordinates(line)
        pieces.append(np.stack([q[:-1],q[1:]],axis=1))
    segments=np.round(np.concatenate(pieces),4)
    xy=np.unique(np.round(np.concatenate([base,segments.reshape(-1,2)]),4),axis=0)
    for iteration in range(16):
        domains=Delaunay(xy)
        lookup=cKDTree(xy)
        edges=lookup.query(segments)[1]
        source,target=np.sort(edges,axis=1).T
        indptr,indices=domains.vertex_neighbor_vertices
        found=np.isin(source*len(xy)+target,
            np.repeat(np.arange(len(xy),dtype=np.int64),np.diff(indptr))*len(xy)+indices)
        missing=segments[(~found)&(np.linalg.norm(segments[:,0]-segments[:,1],axis=1)>.03)]
        if not len(missing):break
        mid=np.round(missing.mean(1),4)
        segments=np.concatenate([segments[found],np.stack([missing[:,0],mid],axis=1),np.stack([mid,missing[:,1]],axis=1)])
        xy=np.unique(np.concatenate([xy,mid]),axis=0)
    else:raise ValueError('Bank edge recovery failed')
    return xy,domains

def bake(id):
    rng=np.random.default_rng(1671)
    d=json.loads((base/(id+'.json')).read_text())
    points=line(id)
    waters=[sh.Polygon(r).buffer(0) for r in d['water']]
    if id=='seoul':
        for a in d['islands']:
            if a['id'] in ('gavit','solvit','chavit','yebit'):
                waters.append(sh.Polygon(a['ring']).buffer(.16))
    water=sh.union_all(waters)
    shore=sh.get_coordinates(sh.segmentize(sh.boundary(water),15))
    if id=='nyc':
        # Preserve the East River beyond the north limit of the local survey.
        x=np.array([[-450,2490],[360,2490],[1180,3580],[1622,5250],[1353,6880],
                   [799,6940],[726,4480],[-11,2970]])
        # The extrapolated water is used only outside the measured box.
        extra=sh.Polygon(x).intersection(sh.box(-9000,2501,9000,8800))
        water=sh.union_all([water,extra])
    sh.prepare(water)
    buildings=[sh.Polygon(r).buffer(0) for _,r in d['buildings'] if len(r)>2]
    walls=sh.STRtree(buildings)
    centers=np.array([f.centroid.coords[0] for f in buildings])
    along=np.gradient(points[:,:2],axis=0)
    side=along[:,::-1]*[1,-1]
    side/=np.maximum(.002,np.linalg.norm(side,axis=1,keepdims=True))
    lookup=cKDTree(points[:,:2])
    banks=cKDTree(shore)
    if id=='nyc':
        z=np.maximum(np.array([v if v is not None else 3.1 for v in d['buildingGround']]),1.9)
        btree=cKDTree(centers)
        lower=cKDTree(points[:3785,:2])
    def grade(xy):
        distance,station=lookup.query(xy)
        toWater=banks.query(xy)[0]
        if id=='nyc':
            q,ii=btree.query(xy,k=4)
            weight=1./(q+4)
            far=(z[ii]*weight).sum(1)/weight.sum(1)
            near=station>=3804
            far=far+(2.27-far)*(1-smooth((toWater-7)/63))
            road=np.where(near,np.minimum(far,points[station,2]-.27),points[station,2]-.145)
            # The ramp crosses its own approach once. Never lift the land
            # or shore to the deck during the upper crossing.
            level=far+(road-far)*(1-smooth((distance-5.55)/29))
            close,first=lower.query(xy)
            deck=points[first,2]-.198
            level+=np.minimum(deck-level,0)*(1-smooth((close-5.68)/15))
            level=np.where((station>=3786)&(station<4520),np.minimum(level,14.37),level)
        elif id=='seoul':
            target=np.minimum(points[station,2]-.18,3.12+smooth((np.abs(station-1260)-480)/21)*3.2)
            level=target+smooth((distance-5)/23)*(4.3-target)
        else:
            level=points[station,2]-.124+smooth((distance-5.5)/14)*1.28
        # Soft green levees along the Hangang. Other cities use stone quay walls.
        if id=='seoul':
            level-=smooth((distance-8)/10)*(1-smooth((toWater-2)/20))*1.81
        return level,distance,station,toWater
    clouds=[]
    for spacing,r in [(1.8,3),(5.3,5),(14.,8),(43.,14),(92.,36),(169.,61)]:
        for sign in [-1,1]:clouds.append((points[:,:2]+side*spacing*sign)[::r])
    # Broad land beyond the camera, with a finer grid near the rider.
    for stride,limit in [(154,99999),(53,640),(13,111)]:
        x,y=np.meshgrid(np.arange(-7700,7701,stride),np.arange(-5200,8100,stride))
        xy=np.column_stack([x.ravel(),y.ravel()]).astype(float)
        if stride<154:xy=xy[np.isfinite(lookup.query(xy,distance_upper_bound=limit)[0])]
        clouds.append(xy+rng.uniform(-1,1,xy.shape)*.19*stride)
    xy,domains=constrained(np.vstack(clouds),water)
    tri=domains.simplices
    mid=xy[tri].mean(1)
    dry=~sh.contains_xy(water,mid[:,0],mid[:,1])
    tri=tri[dry]
    level,distance,idx,bank=grade(xy)
    # The single-use edges form closed retaining walls.
    edges=np.sort(np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]),axis=1)
    edges,count=np.unique(edges,axis=0,return_counts=True)
    edges=edges[count==1]
    pos=np.column_stack([xy,level,np.minimum(160,distance),np.minimum(170,bank)])
    trees=[]
    for scale,count in [(12,8000),(36,4100),(174,2800)]:
        sel=rng.integers(0,len(points),count)
        off=(5.45+rng.random(count)*scale)*rng.choice([-1,1],count)
        probes=points[sel,:2]+side[sel]*off[:,None]
        trees.append(probes)
    tp=np.vstack(trees)
    tx,ty=tp.T
    hs,dp,idx,shoreD=grade(tp)
    ok=(dp>5.34)&~sh.contains_xy(water,tx,ty)&(shoreD>1.8)
    if id=='nyc':ok&=(idx<3734)|(dp>26)
    if id=='seoul':ok&=(idx<760)|(idx>1754)|(dp>54)
    if id=='tokyo':ok&=dp>11.
    # Keep dramatic intervals of open water, short alleys and planted coves
    # alternating on the way into a bridge, instead of a wall of vegetation.
    lateral=((tp-points[idx,:2])*side[idx]).sum(axis=1)
    if id=='seoul':
        keep=.012+.146*smooth((np.sin(idx*.018)+.51*np.cos(idx*.026)-.87)/.46)
        ok&=(lateral>=0)|(rng.random(len(tp))<keep)
        ok&=~((idx>712)&(idx<1844)&(dp<171))
        ok&=~((idx>7140)&(idx<7490)&(dp<34))
    if id=='nyc':
        keep=.026+.212*smooth((np.sin(idx*.017)-.64)/.32)
        keep+=.21*((idx>2645)&(idx<3683))
        ok&=(lateral>=0)|(rng.random(len(tp))<keep)
        ok&=~((idx>2090)&(idx<2450)&(dp<114)&(lateral<1))
    if id=='tokyo':ok&=(lateral<0)|(dp>39)
    triangles=domains.find_simplex(tp)
    ok&=dry[triangles]&(triangles>=0)
    m=domains.transform[triangles]
    uv=np.einsum('ijk,ik->ij',m[:,:2],tp-m[:,2])
    bc=np.column_stack([uv,1-uv.sum(1)])
    hs=(bc*level[domains.simplices[triangles]]).sum(1)
    buf=walls.query(sh.points(tp),predicate='dwithin',distance=1.7)
    ok[buf[0]]=False
    # Fixed-size grid occupancy controls density without a random retry loop.
    cell=np.floor(tp/np.where(dp[:,None]<32,5.95,10.4))
    _,unique=np.unique(cell[ok],axis=0,return_index=True)
    grove=np.column_stack([tp[ok],hs[ok]])[unique]
    edgeGap=sh.distance(sh.points(xy[edges].mean(1)),sh.boundary(water))
    print(id,'quay edge error (<50m)',edgeGap[edgeGap<50].max(),flush=True)
    prefix=np.array([len(pos),len(tri),len(edges),len(grove)],'<u4').tobytes()
    raw=prefix+b''.join(v.astype(code).tobytes() for v,code in [
        (np.round(pos,2),'<f4'),(tri,'<u4'),(edges,'<u4'),(np.round(grove,2),'<f4')])
    (base/(id+'-bank.bin')).write_bytes(gzip.compress(raw,compresslevel=7,mtime=0))
    print(id,len(pos),'vertices',len(tri),'faces',len(grove),'trees',flush=True)
if __name__=='__main__':
    for city in ('seoul','nyc','tokyo'):bake(city)
