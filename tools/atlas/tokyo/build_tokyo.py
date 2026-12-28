#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""Recreate the Tokyo river corridor from a few members of MLIT's 2025 CityGML archives.

Use --check to inspect the shipped database without fetching anything.
Run with no arguments to rebuild a separate city.json in this tools directory.
First-time extraction requires HTTP byte ranges and no credentials.
"""
from __future__ import annotations
import argparse, hashlib, io, json, math, re, struct, time, zipfile, zlib
import xml.etree.ElementTree as ET
from pathlib import Path
import requests, numpy as np
import shapely as shp
from shapely import Polygon, Point, LineString, box, union_all, make_valid
from pyproj import Transformer

BASE = Path(__file__).resolve().parent
CACHE = BASE / '.tokyo-cache'
SHIPPED = BASE.parents[2] / 'public' / 'atlas' / 'tokyo.json'
EXPECTED = '2707feb588050ba93b64cb7f3ae85e0bce3d7b1b6a862a59f9d6e8416cc14dda'
OFFLINE = False
ARCHIVES = {
    '13107-sumida-ku': ('a6/8b550a-071a-4e70-9296-4dc203a0065f/13107_sumida-ku_pref_2025_citygml_1_op.zip', 428853972, '294a10dd0fc19f2899b8790f1abc70d0'),
    '13106-taito-ku': ('80/45b2b1-5a88-40ab-9877-70b540b8707e/13106_taito-ku_city_2025_citygml_1_op.zip', 1067291271, 'c30c9f8cd102dd69e0e6bfae653f2848'),
}
SRC = 'https://assets.cms.plateau.reearth.io/assets/'
PUBLIC = 'https://www.geospatial.jp/ckan/dataset/plateau-'
SESS = requests.Session()

class Archive:
    """Reads just the ZIP directory, then one HTTP request per selected GML.
    Both the source ETag and the member checksum are checked.
    """
    def __init__(self, city):
        self.city = city
        filename, self.total, self.etag = ARCHIVES[city]
        self.url = SRC + filename
        self.cache = CACHE / self.etag
        self.cache.mkdir(parents=True, exist_ok=True)
        tail_start = max(0, self.total - 65536)
        tail = self.chunk('index-end', tail_start, self.total)
        e = tail.rfind(b'PK\x05\x06')
        if e < 0: raise ValueError('Missing ZIP directory')
        n, size, offset = struct.unpack_from('<HII', tail, e+10)
        start = offset
        if offset >= tail_start: catalog = tail[offset-tail_start:]
        else: catalog = self.chunk('index', start, offset+size) + tail[e:]
        with zipfile.ZipFile(io.BytesIO(catalog)) as f:
            members = f.infolist()
        if len(members) != n: raise ValueError('Incomplete ZIP directory')
        self.files = {}
        for j,v in enumerate(members):
            # The in-memory archive begins at the central directory. Adjust
            # each local file header back to its absolute byte range.
            a = v.header_offset + start
            b = members[j+1].header_offset + start if j+1 < n else offset
            if v.filename.endswith('.gml') and v.filename.startswith('udx/'):
                self.files[v.filename[4:]] = v,a,b
            elif v.filename=='codelists/SolitaryVegetationObject_species.xml':
                self.files['species.xml'] = v,a,b
    def chunk(self, key, start, end):
        c = self.cache / key
        size = end - start
        if not 0 <= start < end <= self.total or size > 85_000_000:
            raise ValueError(f'Unexpected archive range for {key}')
        if c.is_file() and c.stat().st_size == size: return c.read_bytes()
        if OFFLINE:
            raise FileNotFoundError(f'Missing cached {key} for {self.city}. Run once without --offline.')
        for attempt in range(3):
            try:
                with SESS.get(self.url, stream=True, timeout=(8,75), headers={'Range':f'bytes={start}-{end-1}', 'Accept-Encoding':'identity'}) as r:
                    r.raise_for_status()
                    if r.status_code != 206 or r.headers.get('Content-Range') != f'bytes {start}-{end-1}/{self.total}':
                        raise ValueError('Archive range unsupported or changed')
                    if r.headers.get('ETag','').strip('"') != self.etag: raise ValueError('Archive revision changed')
                    data = r.content
                    if len(data) != size: raise IOError('Incomplete ZIP member')
                c.write_bytes(data)
                return data
            except (requests.RequestException, IOError):
                if attempt >= 2: raise
                time.sleep(2**attempt)
    def data(self,path):
        v, start, end = self.files[path]
        data = self.chunk(path.replace('/','-')+'.zip-part',start,end)
        if data[:4] != b'PK\x03\x04' or v.compress_type not in (0,8):
            raise ValueError('Invalid or unsupported ZIP member '+path)
        length,extra = struct.unpack_from('<HH',data,26)
        head = 30+length+extra
        part = data[head:head+v.compress_size]
        raw = zlib.decompress(part,-15) if v.compress_type == 8 else part
        if len(raw)!=v.file_size or zlib.crc32(raw)!=v.CRC:
            raise ValueError('Bad ZIP member '+path)
        return raw

# The geographic coordinates in these CityGML files are latitude, longitude,
# orthometric height in EPSG:6697. Horizontal JGD2011 metres in Japan zone IX.
ORIGIN = (139.8,35.71)
TO_IX = Transformer.from_crs(6668,6677,always_xy=True)
OFFSET = np.array(TO_IX.transform(*ORIGIN))
LIMIT = box(-1650,-2220,1870,2600)
PROJ = "EPSG:6697 CityGML horizontal JGD2011 (EPSG:6668) to Japan Plane Rectangular CS IX (EPSG:6677) minus projected origin, metres [east, north]"
TAITO, SUMIDA = "13106-taito-ku", "13107-sumida-ku"
A = {}
USED = {}

def verify_members():
    """Compare the uncompressed inputs with their reference checksums."""
    manifest=(BASE/'members.sha256').read_text(encoding='ascii').splitlines()
    expected={}
    for line in manifest:
        digest,name=line.split('  ',1)
        expected[name]=digest
    seen={}
    for (ward,key),digest in USED.items():
        path=key if key.startswith('codelists/') else 'udx/'+key
        seen[ward+'/'+path]=digest
    changed=sorted(p for p in seen.keys()|expected.keys() if seen.get(p)!=expected.get(p))
    if changed:raise ValueError('Input checksum or inventory changed: '+', '.join(changed))

def project(t):
    x,y=TO_IX.transform(t[:,1],t[:,0])
    return np.column_stack((x,y)) - OFFSET

def members(ward, layer, mesh):
    if ward not in A:A[ward]=Archive(ward)
    group='533945' if mesh=='kanda' else '533946'+str(mesh)
    key=f'{layer}/{group}_{layer}_6697_op.gml'
    blob=A[ward].data(key)
    USED[ward,key]=hashlib.sha256(blob).hexdigest()
    if b'/0/6697' not in blob[:3600]:raise ValueError('Unexpected CityGML coordinates')
    # Only city object members. No downloaded images, geocoded addresses,
    # external references, model materials, textures or embedded appearances.
    for m in re.finditer(rb'<core:cityObjectMember>(.*?)</core:cityObjectMember>', blob, re.S):
        yield m[1]

def tag(data,key):
    start=data.find(b'<'+key+b'>')
    if start==-1:return b''
    return data[start+len(key)+2:data.index(b'</'+key+b'>',start)]

def name_of(obj):
    return tag(obj,b'gml:name').decode('utf-8')

def rawpoints(data):
    return np.fromstring(data,sep=' ',dtype=float).reshape((-1,3))

def position_lists(data):
    return re.findall(rb'<gml:posList>([^<]*)</gml:posList>',data)

def polygons(q):
    if q.is_empty:return
    if q.geom_type=='Polygon':yield q
    elif q.geom_type in ('MultiPolygon','GeometryCollection'):
        for item in q.geoms:yield from polygons(item)

def valid_polygon(xy):
    shape=Polygon(xy)
    if not shape.is_valid:shape=make_valid(shape)
    return shape

def water_parts(mesh=''):
    # The two overlapping ward archives have the exact same 533946 water GML.
    # Dissolve the triangles rather than assuming the collection of LOD0
    # curves already encodes which rings enclose islands.
    for w in members(TAITO,'wtr',mesh):
        coords=position_lists(tag(w,b'wtr:lod1MultiSurface'))
        if not coords: continue
        points=rawpoints(b' '.join(coords))
        a,b,c=points.min(axis=0)
        d,e,f=points.max(axis=0)
        if d<35.688 or a>35.735 or e<139.78 or b>139.824:continue
        if len(points)!=len(coords)*4:
            raise ValueError("Non-triangular water")
        tris=project(points).reshape(-1,4,2)
        pieces=shp.polygons(tris)
        pieces=pieces[shp.area(pieces)>1e-7]
        shape=union_all(pieces,grid_size=.005).intersection(LIMIT)
        if shape.area>=250:
            yield name_of(w),shape

# One CityGML per third-level regional mesh. These files include both banks.
BUILDING_MESHES = {
    TAITO: (32,33,43,53,54,63,64,74),
    SUMIDA: (34,44,55,65,75),
}

def city_meshes():
    for ward,meshes in BUILDING_MESHES.items():
        for mesh in meshes:
            yield ward,mesh

def city_objects(ward,mesh):
    for obj in members(ward, 'bldg',mesh):
        solid=tag(obj,b'bldg:lod1Solid')
        roof=tag(obj,b'bldg:lod0RoofEdge')
        if not solid or not roof:continue
        # LOD1 is a prism. Read the actual heights of its base and roof.
        # A building's measuredHeight field can cover a different mass of a
        # multipart property and can be misleading for extrusion.
        xyz=rawpoints(b' '.join(position_lists(solid)))
        h=float(xyz[:,2].max()-xyz[:,2].min())
        if not (1.0<h<500):continue
        f=tag(roof,b'gml:exterior')
        if not f:continue
        xy=project(rawpoints(tag(f,b'gml:posList')))
        exterior=max(polygons(valid_polygon(xy)),key=lambda g:g.area,default=None)
        if exterior is None or exterior.area<12:continue
        if not LIMIT.contains(exterior.centroid):continue
        yielding_id=tag(obj,b'uro:buildingID').decode()
        yield yielding_id,round(h,1),exterior,obj

def rounded_ring(shape, precision=1):
    """One non-self-intersecting CCW outer ring, with no duplicate endpoint."""
    raw=np.asarray(shape.exterior.coords)[:-1].round(precision)
    raw=raw[np.any(raw!=np.roll(raw,1,axis=0),axis=1)]
    if len(raw)<3:raise ValueError('Collapsed exterior ring')
    check=Polygon(raw)
    if not check.is_valid:
        if precision<3:return rounded_ring(shape,precision+1)
        raise ValueError('Invalid output ring')
    if not check.exterior.is_ccw:raw=raw[::-1]
    return raw.tolist()

def smooth(a,sigma):
    # Discrete Gaussian. Avoid any extra scientific Python dependency.
    n=int(sigma*4)
    k=np.exp(-0.5*(np.arange(-n,n+1)/sigma)**2)
    return np.convolve(np.pad(a,n,mode='symmetric'),k/k.sum(),mode='valid')

def at_y(poly,y):
    return poly.intersection(LineString([(-1700,y),(1900,y)]))

def split_holes(p):
    """Partition through actual island interiors, retaining dry islands.
    The cut lines are internal to the water, never use them as embankments.
    """
    if not p.interiors:
        yield p
        return
    y=Polygon(p.interiors[0]).representative_point().y
    x0,y0,x1,y1=p.bounds
    for a,b in ((y0-1,y),(y,y1+1)):
        for frag in polygons(p.intersection(box(x0-1,a,x1+1,b))):
            if frag.area>0.25:yield from split_holes(frag)

def fixed_spacing(line,step):
    dst=np.linspace(0,line.length,round(line.length/step)+1)
    return shp.get_coordinates(shp.line_interpolate_point(line,dst)).round(1)

def river_and_path():
    bodies=list(water_parts())
    raw=next(p for n,p in bodies if n=='隅田川')
    # Close centimetre-wide TIN seams between adjacent mesh boundaries.
    river=max(polygons(raw.buffer(.06,quad_segs=1).buffer(-.06,quad_segs=1)),key=lambda p:p.area)
    ys=np.arange(-1740,2361,dtype=float)
    x=np.array([at_y(river,y).bounds[0] for y in ys])
    sx=smooth(x,17)
    nx=np.hypot(1,np.gradient(sx))
    # Fictional level path on the west side. The real Sumida River Terrace
    # prohibits bicycle riding. Never treat this alignment as a cycling map.
    offset=8.8+1.7*(1.5*np.sin(ys*.029)+.95*np.sin(ys*.046)+.6*np.cos(ys*.082))
    px=sx-nx*offset
    deficit=np.maximum(0,px-x+6.7*nx)
    correction=np.lib.stride_tricks.sliding_window_view(np.pad(deficit,(14,13),mode='edge'),28).max(axis=1)
    px-=smooth(correction,8)
    line=LineString(np.column_stack([px,ys])[110:-110])
    path=LineString(fixed_spacing(line,12))
    # Both coastlines as ordered open lines, without artificial triangle
    # boundaries or the internal cuts used to encode islands without holes.
    ys=np.arange(-2218,2599,2.)
    bounds=np.array([at_y(river,y).bounds[::2] for y in ys])
    banks={side:np.array(LineString(np.column_stack((bounds[:,i],ys))).simplify(.38).coords).round(1).tolist()
           for i,side in enumerate(('west','east'))}
    simple=river.simplify(.28)
    if len(simple.interiors)!=len(river.interiors):raise ValueError('Lost an island')
    water=[rounded_ring(p,2) for p in split_holes(simple)]
    n_main=len(water)
    # These are separate mapped portions of the branch canal. Keep the
    # actual gates and gaps rather than inventing a continuous river.
    guard=union_all([Polygon(ring) for ring in water]).buffer(.025)
    for n,g in bodies:
        if n=='北十間川':
            for part in polygons(g.simplify(.25).difference(guard)):
                if part.area>25:water.extend(rounded_ring(p,2) for p in split_holes(part))
    inlet=next(g for n,g in water_parts('kanda') if n=='神田川')
    water.extend(rounded_ring(p,2) for p in split_holes(inlet.simplify(.25)))
    return path,river,water,n_main,banks

def lines(q):
    if q.is_empty:return
    if q.geom_type=='LineString':yield q
    elif q.geom_type in ('MultiLineString','GeometryCollection'):
        for item in q.geoms:yield from lines(item)

def viaduct():
    # Outline of the elevated expressway opposite the route. Horizontal
    # position only. Follow the branch nearest the river at ramp junctions.
    pieces=[]
    for m in (33,43,54,64,74):
        for o in members(TAITO,'tran',m):
            if name_of(o)!='首都高速6号向島線':continue
            pieces.extend(Polygon(project(rawpoints(x))) for x in position_lists(tag(o,b'tran:lod1MultiSurface')))
    road=union_all(pieces,grid_size=.01).buffer(.05)
    ys=np.arange(-2020,2481,2.)
    bounds=np.array([min(lines(at_y(road,y)),key=lambda g:g.bounds[0]).bounds[::2] for y in ys])
    x=smooth(bounds[:,0],20)
    half=8.5*np.hypot(1,np.gradient(x,2.0))
    c=np.minimum(np.mean(bounds,axis=1),bounds[:,0]+half)
    mid=LineString(np.column_stack((smooth(c,18),ys)))
    return {'id':'mukojima','name':'首都高速6号向島線','width':17,'axis':fixed_spacing(mid,25).tolist(),
            'basis':'PLATEAU LOD1 road envelope. Smoothed centre near the west edge, nominal width, no vertical data.'}

def street_trees(path,river):
    # Sparse roadside inventory only. Quantities and codes reflect coverage
    # in this release, not a census of the entire tree canopy along the river.
    raw=A[TAITO].data('species.xml')
    USED[TAITO,'codelists/SolitaryVegetationObject_species.xml']=hashlib.sha256(raw).hexdigest()
    species={e.findtext('{*}name'):e.findtext('{*}description')
             for e in ET.fromstring(raw).iterfind('.//{*}Definition')}
    rows={}
    for mesh in (33,43,53,54,64,74):
        for o in members(TAITO,'veg',mesh):
            if b'<veg:SolitaryVegetationObject ' not in o:continue
            pos=tag(o,b'gml:pos')
            h=re.search(rb'<veg:height [^>]*>([^<]*)<',o)
            if not pos or h is None:continue
            xy=tuple(project(rawpoints(pos))[0].round(1))
            p=Point(xy)
            if not (5.5<p.distance(path)<=230 and .25<p.distance(river)<=115):continue
            match=re.search(rb'<veg:species [^>]*>([^<]*)<',o)
            code=match[1].decode() if match else ''
            label=species.get(code,'')
            if not 1.5<=float(h[1])<=35:continue
            rows[xy]=[float(xy[0]),float(xy[1]),float(h[1]),1 if label.startswith('サクラ') else 0]
    return sorted(rows.values(),key=lambda t:(t[1],t[0]))

# Each listed colour is our illustrative sRGB choice, not a paint sample.
# Widths are nominal physical widths of the superstructures. Span counts
# refer to the main river structure. Additional approach spans are omitted.
# Approximate pier positions were identified from clusters of sub-metre Z
# vertices in the released LOD2 surfaces. Distances start at the west end
# of the enclosing LOD1 rectangle, which can include approaches and ramps.
BRIDGE_INFO={
    '両国橋':('ryogoku','plate-girder',24.9,3,'#788c81',[60.7,123.0]),
    'JR総武線隅田川橋梁':('sobu','langer-rail',11.9,3,'#cfb16e',[49.2,145.2]),
    '蔵前橋':('kuramae','deck-arch',23,3,'#e1ab32',[54.5,109.2]),
    '厩橋':('umaya','through-tied-arch',24.5,3,'#659c83',[66.9,123.5]),
    '駒形橋':('komagata','half-through-centre-arch',25.8,3,'#5287aa',[49.9,128.3]),
    '吾妻橋':('azuma','deck-arch',23.4,3,'#be4535',[53.4,103.0]),
    '東武スカイツリー線隅田川橋梁':('tobu','cantilever-warren-rail',11.8,3,'#abc2c7',[54.0,118.1]),
    '言問橋':('kototoi','plate-girder',22,3,'#78a2ad',[127.5,195.3]),
    '隅田公園桜橋':('sakura','x-box-girder',12,3,'#ded4bd',[49,120]),
    '白鬚橋':('shirahige','braced-tied-arch',22.8,3,'#d6d8d0',[63.3,142.3]),
}

def deck_and_axis(o):
    coords=position_lists(tag(o,b'brid:lod1Solid'))
    if not coords:return None
    p=Polygon(project(rawpoints(coords[0])))
    v=np.asarray(p.minimum_rotated_rectangle.exterior.coords)
    lengths=np.linalg.norm(np.diff(v,axis=0),axis=1)
    axis=((v[:-1]+v[1:])/2)[lengths<lengths.mean()]
    axis=axis[np.argsort(axis[:,0])].round(1)
    return p,axis

def deck_levels(o):
    floors=[]
    for surf in re.findall(rb'<brid:OuterFloorSurface[^>]*>(.*?)</brid:OuterFloorSurface>',o,re.S):
        for pos in position_lists(surf):
            xyz=rawpoints(pos)
            if len(xyz)>3:
                floors.append((Polygon(project(xyz)).area,float(np.median(xyz[:,2]))))
    top=rawpoints(b' '.join(position_lists(o)))[:,2].max()
    return round(max(floors)[1],1),round(float(top),1)

def crossings(path,river):
    results={}
    walk=None
    for ward,meshes in ((TAITO,[33,43,53,54,64,74]),(SUMIDA,[33])):
        for m in meshes:
            for o in members(ward,'brid',m):
                name=name_of(o)
                if not name and m!=33:continue
                shape=deck_and_axis(o)
                if shape is None:continue
                p,a=shape
                # Two unnamed bridges in 53394633. Match their LOD1 geometry,
                # location and orientation, not mutable feature order.
                if m==33 and not name:
                    if ward==TAITO and np.linalg.norm(a[0]-[-1098.5,-1723.9])<1:name='両国橋'
                    if ward==SUMIDA and np.linalg.norm(a[0]-[-997.3,-1455.5])<1:name='JR総武線隅田川橋梁'
                if name=='すみだリバーウォーク':
                    # The long, narrow walk lies below and just downstream of
                    # the railway and has return ramps at the western end.
                    walk={'name':name,'axis':[[23.6,291.6],[39.7,278.4],[31.3,267.4],[147.6,180.4],[154.5,176.5]],
                          'width':3.2,'deckZ':deck_levels(o)[0],'footprint':rounded_ring(p.simplify(.3))}
                    continue
                if name not in BRIDGE_INFO:continue
                key,form,width,spans,colour,piers=BRIDGE_INFO[name]
                centre=LineString(a)
                hit=path.intersection(centre)
                if key=='ryogoku':
                    # Rear scenery. Its negative station is a tangent extension.
                    q=np.asarray(path.coords[:2])
                    tangent=q[0]-q[1]
                    rear=LineString([q[0],q[0]+tangent*20]).intersection(centre)
                    station=-Point(q[0]).distance(rear)
                else:
                    if hit.geom_type!='Point' or hit.is_empty:raise ValueError('Missing underpass '+name)
                    station=path.project(hit)
                wet=max(lines(centre.intersection(river)),key=lambda g:g.length)
                wetspan=sorted(round(centre.project(Point(xy)),1) for xy in (wet.coords[0],wet.coords[-1]))
                deck,top=deck_levels(o)
                row={'id':key,'name':name,'type':form,'axis':a.tolist(),'station':round(station,1),
                     'width':width,'spans':spans,'color':colour,'deckZ':deck,'topZ':top,
                     'riverSpan':wetspan,'pierOffsets':piers}
                if key=='sakura':
                    row['footprint']=rounded_ring(p.simplify(.3))
                    row['arms']=[[[520.4,853.1],[555.0,845.4],[578.7,837.4],[606.0,820.0],[633.0,796.0],[656.4,759.7]],
                                 [[550.2,892.4],[575.1,856.7],[596.0,830.3],[625.0,814.4],[653.0,803.7],[683.0,795.2]]]
                if key=='kototoi':row['footprint']=rounded_ring(p.simplify(.3))
                results[key]=row
    if len(results)!=len(BRIDGE_INFO) or walk is None:raise ValueError('Incomplete bridge extraction')
    results['tobu']['walkway']=walk
    # Nominal span lengths from the JSCE historical steel bridge catalogue.
    # For JR use these nominal lengths centred on the plate-girder assembly,
    # rather than assuming every low vertex cluster denotes a main bearing.
    results['sobu']['nominalSpans']=[38,96,38]
    results['tobu']['nominalSpans']=[51.054,64.008,51.054]
    return sorted(results.values(),key=lambda row:row['station'])

# Map a few visible urban silhouettes to their source building records.
# Some CityGML objects lack semantic names. These labels identify context,
# not official identifiers or permission to use brands, designs or artwork.
ANCHORS={
    '13107-bldg-48153':('kokugikan','両国国技館','hipped-roof-arena'),
    '13107-bldg-48056':('edo-museum','東京都江戸東京博物館','raised-museum'),
    '13107-bldg-22912':('asahi-tower','アサヒビールタワー','amber-glass-office'),
    '13107-bldg-22859':('asahi-hall','スーパードライホール','dark-riverside-hall'),
    '13107-bldg-22817':('sumida-hall','墨田区役所 本庁舎','civic-tower'),
    '13106-bldg-28543':('asakusa-station','浅草駅','terminal'),
    '13106-bldg-28122':('sensoji-pagoda','浅草寺 五重塔','pagoda'),
    '13107-bldg-50205':('skytree','東京スカイツリー','broadcast-tower')
}

def landmark_data(code,h,p,blob):
    key,name,kind=ANCHORS[code]
    spot=np.array(p.centroid.coords[0])
    row={'id':key,'name':name,'type':kind,'xy':spot.round(1).tolist(),
         'height':h,'heightBasis':'LOD1','treatment':'replace'}
    if key=='skytree':
        # LOD1 includes the retail podium, observation tower, and East Tower
        # together. A tower extrusion of the entire footprint is incorrect.
        xyz=rawpoints(b' '.join(position_lists(blob)))
        top=project(xyz[xyz[:,2]>620])
        centre=(top.min(axis=0)+top.max(axis=0))/2
        row.update(xy=centre.round(1).tolist(),height=634,heightBasis='published',
                   decks=[350,450],treatment='add-above-podium',podiumHeight=h)
        upper=project(xyz[xyz[:,2]>120])
        mass=shp.MultiPoint(upper[upper[:,0]>1033]).convex_hull
        row2={'id':'east-tower','name':'東京スカイツリー イーストタワー','type':'office-tower',
              'xy':np.asarray(mass.centroid.coords[0]).round(1).tolist(),
              'height':158,'heightBasis':'published','footprint':rounded_ring(mass.simplify(.5)),
              'treatment':'add-above-podium','podiumHeight':h}
        return [row,row2]
    if key=='sensoji-pagoda':
        row.update(height=53,heightBasis='published')
    if key=='kokugikan':
        xyz=rawpoints(b' '.join(position_lists(blob)))
        row.update(height=round(float(np.ptp(xyz[:,2])),1),heightBasis='model-extent',eavesHeight=h)
    return [row]

def build_city(path,river,water,expressway):
    pts=[]
    seen=set()
    landmark_rows={}
    for ward,mesh in city_meshes():
        for code,h,p,blob in city_objects(ward,mesh):
            if code in seen:raise ValueError('Unexpected overlapping mesh records')
            seen.add(code)
            if code in ANCHORS:landmark_rows[code]=landmark_data(code,h,p,blob)
            pts.append((code,h,p))
    ids,h,geom=zip(*pts)
    geom=np.asarray(geom)
    h=np.asarray(h)
    area=shp.area(geom)
    dist=shp.distance(path,geom)
    bank=shp.distance(river,geom)
    forced=np.array([code in ANCHORS for code in ids])
    # Keep a dense band on both banks. Farther away retain higher towers
    # and the largest roof plates, including all landmarks.
    keep=(dist>=5.75)&(bank>.3)&((bank<246)|(dist<235)|(h>=35)|
           ((bank<370)&(h>=21))|((bank<510)&(area>640))|
           ((bank<610)&(h>=29))|((bank<800)&(area>1400))|forced)
    forbidden=shp.STRtree([Polygon(r) for r in water]+[LineString(expressway['axis']).buffer(8.55)])
    buildings=[]
    features=[]
    for idx in np.where(keep)[0]:
        code=ids[idx]
        p=geom[idx]
        epsilon=.2 if dist[idx]<100 or forced[idx] else (.4 if bank[idx]<250 else .75)
        ring=rounded_ring(p.simplify(epsilon))
        test=Polygon(ring)
        if test.distance(path)<5.55 or test.distance(river)<.15:
            ring=rounded_ring(p)
            test=Polygon(ring)
        if test.distance(path)<5.5 or test.distance(river)<.1:continue
        if len(forbidden.query(test,predicate='intersects'))>0:continue
        for row in landmark_rows.get(code,[]):
            row['buildingIndex']=len(buildings)
            row['station']=round(path.project(Point(row['xy'])),1)
            features.append(row)
        buildings.append([float(h[idx]),ring])
    if len(features)!=len(ANCHORS)+1:raise ValueError('Missing landmarks')
    return buildings,sorted(features,key=lambda row:row['station'])

def model():
    path,river,water,n,banks=river_and_path()
    bridges=crossings(path,river)
    elevated=viaduct()
    trees=street_trees(path,river)
    buildings,landmarks=build_city(path,river,water,elevated)
    return {
        'id':'tokyo','origin':list(ORIGIN),'projection':PROJ,
        'course':'Sumida River, west bank, northbound',
        'restriction':'Fictional indoor course only. Cycling is prohibited on the Sumida River Terrace. Do not use for navigation.',
        'length':round(path.length,1),'path':[list(q) for q in path.coords],
        'water':water,'waterNames':['隅田川']*n+['北十間川']*2+['神田川'],
        'banks':banks,'bridges':bridges,'viaduct':elevated,'landmarks':landmarks,
        'treeFields':['east','north','height','cherry'],'trees':trees,'buildings':buildings,
        'credits':{
            'source':'3D都市モデル（Project PLATEAU）台東区・墨田区（2025年度）CityGML v5',
            'publisher':'国土交通省都市局国際・デジタル政策課 / Project PLATEAU',
            'rights':'© Respective local public bodies. Taito and Sumida datasets, Tokyo, Japan.',
            'datasets':[PUBLIC+w+'-2025' for w in [TAITO,SUMIDA]],
            'terms':'https://www.mlit.go.jp/plateau/site-policy/',
            'license':'CC BY 4.0','licenseURL':'https://creativecommons.org/licenses/by/4.0/',
            'changes':'Pelagic selected, projected and simplified the data, derived heights, banks, bridge axes and an expressway centreline, and added context, illustrative colours and an original fictional course. No endorsement implied.'
        }
    }

def curve_radii(xy):
    delta=np.diff(np.asarray(xy),axis=0)
    norm=lambda a:np.linalg.norm(a,axis=1)
    a,b=delta[:-1],delta[1:]
    return norm(a)*norm(b)*norm(a+b)/(2*np.maximum(np.abs(a[:,0]*b[:,1]-a[:,1]*b[:,0]),1e-8))

def sightline(city,path,buildings):
    """A 2D broad-phase check, not a rendered image or a visibility claim.
    Report unoccluded portions of the Skytree axis over LOD1 building plates,
    ignoring bridges, traffic, vegetation, rack and antenna thickness.
    """
    tree=shp.STRtree(buildings)
    sky=next(row for row in city['landmarks'] if row['id']=='skytree')
    target=np.asarray(sky['xy'])
    for station in (75,240,500,730,975,1300,1530,1820,2110,2450,2750,3300):
        origin=np.asarray(path.interpolate(station).coords[0])
        fwd=np.asarray(path.interpolate(station+12).coords[0])-origin
        fwd/=np.linalg.norm(fwd)
        d=target-origin
        line=LineString([origin,target])
        deck=2.8
        hidden=0.
        for i in tree.query(line,predicate='intersects'):
            height=city['buildings'][i][0]
            s=buildings[i].distance(Point(origin)) if buildings[i].contains(Point(origin)) else Point(origin).distance(buildings[i].intersection(line))
            if s<.1:continue
            hidden=max(hidden,(height-deck)*line.length/s+deck)
        yaw=math.degrees(math.atan2(d[0]*fwd[1]-d[1]*fwd[0],np.dot(fwd,d)))
        elev=math.degrees(math.atan2(sky['height']-deck,line.length))
        vis=max(0,1-hidden/sky['height'])
        print(f's={station:4}  range={line.length:4.0f}m  right={yaw:5.1f}°  top={elev:4.1f}°  visible={vis:.0%}')

def check(city):
    def require(ok,why):
        if not ok:raise ValueError(why)
    require(city['origin']==list(ORIGIN) and city['projection']==PROJ,'Coordinate system changed')
    require('indoor' in city['restriction'] and 'prohibited' in city['restriction'],'Missing course restriction')
    credit=city['credits']
    require(credit['datasets']==[PUBLIC+w+'-2025' for w in (TAITO,SUMIDA)],'Missing source URL')
    require(credit['terms']=='https://www.mlit.go.jp/plateau/site-policy/' and
            credit['license']=='CC BY 4.0' and credit['licenseURL']=='https://creativecommons.org/licenses/by/4.0/',
            'Missing PLATEAU terms or license')
    require(all(credit[k] for k in ('source','publisher','rights','changes')),'Missing attribution')
    require(city['treeFields']==['east','north','height','cherry'],'Tree schema changed')
    require(len(city['trees'])==600 and sum(t[3] for t in city['trees'])==283,'Tree inventory changed')
    require(all(1.5<=h<=35 and kind in (0,1) for _,_,h,kind in city['trees']),'Invalid tree')
    require(all(1<=h<500 for h,_ in city['buildings']),'Invalid building height')
    path=LineString(city['path'])
    bgs=np.array([Polygon(r) for h,r in city['buildings']])
    water=np.array([Polygon(r) for r in city['water']])
    river=np.array([p for p,n in zip(water,city['waterNames']) if n=='隅田川'])
    surface=union_all(water)
    trees=shp.points(np.asarray(city['trees'])[:,:2])
    v=LineString(city['viaduct']['axis'])
    radii=curve_radii(city['path'])
    require(city['id']=='tokyo' and path.is_simple and abs(path.length-city['length'])<.1,'Bad path')
    require(4300<path.length<4600 and radii.min()>42,'Unexpected alignment')
    require(len(bgs)==8509,'Building count changed. Review fixed facade indices in asakusa.js.')
    require(len(city['waterNames'])==len(water) and len(river)>=2,'Water coverage')
    require(abs(shp.area(water).sum()-surface.area)<.001,'Overlapping water')
    require(sum(len(q.interiors) for q in polygons(union_all(river)))==4,'Island geometry')
    for rows in ([r for h,r in city['buildings']],city['water']):
        require(all(len(r)>=3 and r[0]!=r[-1] for r in rows),'Malformed ring')
    for group in (bgs,water):
        require(shp.is_valid(group).all() and (shp.area(group)>0).all(),'Invalid polygon')
        require(all(p.exterior.is_ccw for p in group),'Wrong winding')
    require(len(shp.STRtree(water).query(bgs,predicate='intersects')[0])==0,'Wet building')
    require(shp.distance(v,bgs).min()>=8.5,'Viaduct overlap')
    require(shp.distance(trees,path).min()>=5.5,'Tree on path')
    require(np.min(shp.distance(bgs,path))>=5.5,'Building on path')
    require(path.distance(surface)>=5.5,'Water on path')
    for side in ('west','east'):
        bank=LineString(city['banks'][side])
        require(bank.is_simple and bank.coords[0][1]<bank.coords[-1][1],'Invalid riverbank')
    require([b['id'] for b in city['bridges']]==[v[0] for v in BRIDGE_INFO.values()],'Bridge order changed')
    count=0
    for row in city['bridges']:
        line=LineString(row['axis'])
        require(row['axis'][0][0]<row['axis'][-1][0],'Reversed axis')
        if row['station']<0:continue
        hit=path.intersection(line)
        require(hit.geom_type=='Point' and not hit.is_empty,'Missing crossing')
        require(abs(path.project(hit)-row['station'])<=.1,'Station mismatch')
        require(all(line.interpolate(q).distance(path)>12 for q in row['pierOffsets']),'Pier blocking path')
        count+=1
    require(count==9,'Bridge count')
    expected={q[0] for q in ANCHORS.values()}|{'east-tower'}
    require(len(city['landmarks'])==len(expected) and {m['id'] for m in city['landmarks']}==expected,
            'Landmark set changed')
    for lm in city['landmarks']:
        require(0<=lm['buildingIndex']<len(bgs) and 0<lm['height']<=634,'Invalid landmark')
        ring=bgs[lm['buildingIndex']]
        require(ring.distance(Point(lm['xy']))<.1,'Landmark outside building')
    print(f"Path {path.length:.1f}m, {len(path.coords)} samples, minimum 3-point radius {radii.min():.1f}m")
    print(f"Clearances to river {shp.distance(path,river).min():.2f}m, all water {path.distance(surface):.2f}m, roof plates {shp.distance(bgs,path).min():.2f}m")
    print(f"{len(bgs)} buildings, {sum(len(p.exterior.coords)-1 for p in bgs)} vertices, {len(city['landmarks'])} landmarks, {len(water)} water polygons, {count} crossings")
    print(f"{len(trees)} trees, {sum(x[3] for x in city['trees'])} cherry trees. Elevated road centre {v.length:.0f}m")
    sightline(city,path,bgs)

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    mode=cli.add_mutually_exclusive_group()
    mode.add_argument('--check',nargs='?',type=Path,const=SHIPPED,metavar='FILE',
                      help='Validate an existing file offline. Defaults to public/atlas/tokyo.json.')
    mode.add_argument('--output','-o',type=Path,metavar='FILE',
                      help='Write regenerated JSON. Defaults to city.json next to this script.')
    cli.add_argument('--offline',action='store_true',help='During a rebuild, use cached archive ranges only.')
    cli.add_argument('--exact',action='store_true',
                     help='Require the reference SHA-256 for the JSON and, during rebuilds, every source member.')
    opts=cli.parse_args()
    OFFLINE=opts.offline or opts.check is not None
    try:
        if opts.check:
            data=opts.check.read_bytes()
            city=json.loads(data.decode('utf-8'))
        else:
            city=model()
            if opts.exact:verify_members()
            data=json.dumps(city,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode('utf-8')+b'\n'
            print(f'{len(USED)} geodata or code-list members used')
        check(city)
        digest=hashlib.sha256(data).hexdigest()
        print(f'{len(data):,} bytes, SHA-256 {digest}')
        if digest!=EXPECTED:
            note='Reference bytes differ. Check GEOS, PROJ, geometry order and the facade indices in asakusa.js.'
            if opts.exact:cli.error(note)
            print(note)
        if not opts.check:
            dst=opts.output or BASE/'city.json'
            dst.write_bytes(data)
            print(f'Wrote {dst.name}')
    except (ValueError, KeyError, OSError, requests.RequestException, zipfile.BadZipFile, zlib.error) as exc:
        cli.error(str(exc))
