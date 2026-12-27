"""Mix a swath of measured Nā Pali relief with Pelagic's fictional coast.

No new network dependency at runtime. One byte per 4 m sample. The stamp
changes neither the road centreline nor the dimensions of the reef atlas.
"""
from argparse import ArgumentParser
from subprocess import run
from hashlib import sha256
from pathlib import Path
import numpy as np
import rasterio as rio
from rasterio.enums import Resampling
from rasterio.transform import from_origin
from rasterio.warp import reproject
from scipy.ndimage import gaussian_filter, map_coordinates

ROOT = 'https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/'
PROJECT = 'HI_FEMAR9Kauai_2019_D19'
GAPS = 'USGS_13_n23w160_20260324.tif'
CHECK = {
    '42y245': '7ef18fd4be4f83f130cfeae7a59b758739032aba70401429ea65a2664fba5df5',
    '42y246': '1abf9de6df3fa28191f8f6a91ed31b3078714673717e4f6c2f172ad63e1b07cd',
    '43y245': 'bd258363527224f2fe9881a7437a26a1d89029d84e29a87852df6020e11da3c0',
    '43y246': '7c9e17eeb69787934c836dfd27a5f11f8d07fc5660d62cef90426f6460e21027',
    GAPS: 'bf4d6af80281c9208b23da409c877f325ce942b5e9fe650e668d4fb0aa0d45d3',
}
STEP = 4
SIZE = 20000 // STEP


def source(name):
    if name == GAPS:
        return ROOT + '13/TIFF/historical/n23w160/' + name
    return ROOT + f'1m/Projects/{PROJECT}/TIFF/USGS_1M_4_x{name}_{PROJECT}.tif'


def smooth(a, b, x):
    k = np.clip((x - a) / (b - a), 0., 1.)
    return k * k * (3. - 2. * k)


def mix(a, b, k):
    return a + (b - a) * k


def mosaic(folder):
    # All four 1 m tiles are in NAD83 / UTM zone 4N. Remove their 6 m
    # overlap and integrate at 4 m before the non-linear UV transform.
    n = SIZE // 2
    land = np.zeros((SIZE, SIZE), dtype='float32')
    coarse = np.empty_like(land)
    for tile, checksum in CHECK.items():
        path = folder / source(tile).split('/')[-1]
        with path.open('rb') as stream:
            h = sha256()
            while chunk := stream.read(1 << 20):
                h.update(chunk)
            if h.hexdigest() != checksum:
                raise ValueError('Check input version: ' + str(path))
        with rio.open(path) as dem:
            if tile == GAPS:
                reproject(rio.band(dem, 1), coarse, dst_crs='EPSG:26904', dst_nodata=0,
                          dst_transform=from_origin(420000, 2460000, STEP, STEP),
                          resampling=Resampling.bilinear)
                continue
            x, y = map(int, tile.split('y'))
            i, j = (246 - y) * n, (x - 42) * n
            assert dem.crs.to_epsg() == 26904 and dem.shape == (10012, 10012)
            land[i:i+n, j:j+n] = dem.read(
                1, window=rio.windows.Window(6, 6, 10000, 10000), out_shape=(n, n),
                resampling=Resampling.average, masked=True).filled(np.nan)
    # Honour the lidar boundary. A narrow weight ramp removes datum jumps
    # around cloud gaps, while retaining real stream beds and ocean flats.
    valid = np.isfinite(land)
    confidence = smooth(.5, .992, gaussian_filter(valid.astype('float32'), 1.85)) * valid
    return mix(coarse, np.nan_to_num(land), confidence).clip(0, 1700)


def terrain(dem, base, reflectance=None):
    s, x = np.mgrid[0:8192:4, -2048:2048:4].astype('float32')
    if base.shape != (2048, 1024):
        raise ValueError('Unexpected coast dimensions')
    def at(e, n):
        xx = (e - 420000.) / STEP - .5
        yy = (2460000. - n) / STEP - .5
        return map_coordinates(dem, [yy, xx], order=1, mode='nearest')

    # Trace SW along the line of the cliffs. The slope tapers into a
    # second valley at either end of the period. Blend two overlapping
    # survey swaths there, not a mirrored repetition of the same summit.
    def coast(d, inland):
        e = 436985. - 1.244*d + .422*inland
        n = 2455110. - .616*d - .906*inland
        return at(e, n)
    t = np.remainder(s + 2468, 8192)
    f = (-x - 48) * 1.72
    left = coast(t, f)
    join = smooth(7260, 8192, t)
    left = mix(left, coast(t - 8192, f), join)
    h = .548*left - 7.2
    # Keep a traversable central saddle and a clear channel beyond the
    # western headland. Tidal shelf and the route are still procedural.
    h = mix(h, -18., smooth(1558, 1924, -x))
    z = mix(base, h, smooth(126., 375., -x))

    # Cut a few smaller volcanic stacks from the same outcrop by changing
    # scale and clipping around the hand-placed offshore reef contours.
    u = np.remainder(s + 613., 8192.)
    b = (x - 888.) * 2.68
    channel = coast(764. + .617*u + b*.46, 1130. + b*.27 + 100*np.sin(u*.0048))
    channel = mix(channel, coast(764. + .617*(u-8192) + b*.46,
                                1130. + b*.27 + 100*np.sin((u-8192)*.0048)), smooth(7360, 8192, u))
    hummocks = np.clip((channel - 532.) * .00141, -.49, .43)
    sculpted = base * (1.045 + hummocks*.74)
    z = mix(z, sculpted, smooth(4., 32., base) * smooth(250., 489., x))
    heights = z.clip(-16, 752)
    if reflectance is None:
        return heights
    # Reuse the very same deformations for the spectral footprint. The
    # two UTM 4N datums agree to within this 10 m grid's sampling interval.
    def warp(q):
        def patch(d):
            e = 436985. - 1.244*d + .422*f
            n = 2455110. - .616*d - .906*f
            return map_coordinates(q, [(2456500.-n)/10.-.5, (e-424000.)/10.-.5],
                                   order=1, mode='nearest')
        return mix(patch(t), patch(t - 8192), join)
    return heights, [warp(q) for q in reflectance]


DATES = ['S2B_4QDK_20210602_0_L2A', 'S2A_4QDK_20230627_0_L2A',
         'S2B_4QDK_20230801_0_L2A', 'S2C_4QDK_20250716_0_L2A']
COGS = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/4/Q/DK/'


def multispectral(folder, fetch):
    """Read just the same small UTM window of each summer survey."""
    rows = []
    folder.mkdir(exist_ok=True)
    for granule in DATES:
        vals = []
        date = granule.split('_')[2]
        for band, key in [('B04', 'red'), ('B03', 'green'), ('B08', 'nir')]:
            p = folder / f'{granule}-{key}.npy'
            if not p.exists() and fetch:
                url = COGS+f'{date[:4]}/{int(date[4:6])}/{granule}/{band}.tif'
                with rio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_TIMEOUT=40,
                             GDAL_HTTP_MAX_RETRY=2), rio.open('/vsicurl/'+url) as ds:
                    if ds.crs.to_epsg() != 32604 or ds.res != (10., 10.):
                        raise ValueError(url)
                    np.save(p, ds.read(1, window=ds.window(424000, 2445000, 440000, 2456500)))
            a = np.load(p, allow_pickle=False)
            if a.shape != (1150, 1600) or a.dtype != 'uint16':
                raise ValueError(p)
            vals.append(a.astype('float32') * .0001)
        red, green, nir = vals
        # BOA offset has already been applied by the COG provider.
        ndvi = (nir - red) / np.maximum(.004, nir + red)
        # Reject very bright clouds and near-black shadows, then prefer
        # high-contrast measurements. This is an art mask, not a scientific
        # classification or a representation of land use.
        confidence = (1. - smooth(.095, .235, green))*smooth(.011, .036, green)
        confidence *= 1. - .92*smooth(.175, .33, red)
        rows.append((ndvi, red, green, confidence))
    denom = sum(row[3] for row in rows)
    prefer = 1./np.maximum(denom, .001)
    v, r, g = [sum(row[i] * row[3] for row in rows) * prefer for i in range(3)]
    v[denom < .01] = .49
    g[denom < .01] = .062
    r[denom < .01] = .048
    vegetation = smooth(.19, .815, v)
    local = gaussian_filter(g, 2.65)
    tone = .53 + 9.5*(g-local) + 2.7*(g-.061) + .71*(r-.05)
    return vegetation, np.clip(tone, .06, .973)


def encode(path, a, quality=2):
    raw = np.round(np.clip(a, 0., 1.) * 255).astype('uint8')
    h, w = raw.shape[:2]
    run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-n', '-f', 'rawvideo',
         '-pixel_format', 'rgb24', '-video_size', f'{w}x{h}', '-i', 'pipe:0',
         '-frames:v', '1', '-pix_fmt', 'yuvj444p', '-q:v', str(quality), '-threads', '1',
         str(path)], input=raw.tobytes(), check=True)


def bake_light(height, fields, folder):
    # Use full-precision gradients before the game height grid is quantised.
    # Sunlight at noon comes from the ocean along (east, up, north).
    dy, dx = np.gradient(height, 4.)
    r = .5 / np.sqrt(1. + dx*dx + dy*dy)
    fine = height - gaussian_filter(height, 1.25, mode='wrap')
    broad = height - gaussian_filter(height, 6., mode='wrap')
    peak = .5 + .136*fine + .027*broad
    sky = np.ones_like(height)
    for step in [2, 4, 7, 12, 18, 26, 40, 62, 91, 140]:
        rise = np.roll(height, (-step, -round(.712*step)), axis=(0, 1))
        sky = np.minimum(sky, smooth(-.19, .12, 1.16 + (height - rise)/(step*4.)))
    leaf, tone = fields
    valid = smooth(-.5, 5., height)
    signal = valid * smooth(455, 355, np.arange(height.shape[1], dtype='float32'))
    normals = np.stack([.5-dx*r*valid, .5+dy*r*valid, mix(.5, peak, valid)], -1)
    canopy = np.stack([mix(1., sky, valid), mix(.51, leaf, signal), mix(.5, tone, signal)], -1)
    encode(folder/'wind-slope.jpg', normals, 1)
    encode(folder/'wind-field.jpg', canopy, 2)



def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--urls', action='store_true')
    parser.add_argument('--input', type=Path, help='Local USGS GeoTIFF directory')
    parser.add_argument('--base', type=Path, help='Procedural tropic.bin from tools/coast.cpp')
    parser.add_argument('--out', type=Path, help='New combined tropic.bin')
    parser.add_argument('--cache', type=Path, help='Local spectral windows. Enables the light and land cover bake.')
    parser.add_argument('--fetch', action='store_true', help='Fetch only missing windows from Sentinel-2 COGs.')
    args = parser.parse_args()
    if args.urls:
        print(*map(source, CHECK), sep='\n')
        return
    if not all([args.input, args.base, args.out]) or args.out.exists():
        parser.error('Provide --input, --base and a new --out')
    base = (np.fromfile(args.base, 'uint8').reshape(2048, 1024).astype('float32') / 255)**2 * 768 - 16
    dem = mosaic(args.input)
    if args.cache:
        heights, signal = terrain(dem, base, multispectral(args.cache, args.fetch))
        bake_light(heights, signal, args.out.parent)
    else:
        heights = terrain(dem, base)
    data = np.round(np.sqrt((heights + 16.)/768.)*255).astype('uint8')
    print('height range in metres', heights.min(), heights.max())
    args.out.write_bytes(data.tobytes())
    print(args.out, sha256(data).hexdigest())


if __name__ == '__main__':
    main()
