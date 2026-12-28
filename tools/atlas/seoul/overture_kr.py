# SPDX-License-Identifier: MIT
"""Read the public Overture release by HTTP range, never entire data parts."""

import hashlib
import io
import struct
import time
from pathlib import Path

import pyarrow as pa
import pyarrow.parquet as pq
import requests
import shapely as s

RELEASE = "2026-12-16.0"
INDEX = "https://stac.overturemaps.org/" + RELEASE + "/collections.parquet"
ROOT = Path(__file__).resolve().parent
CACHE = ROOT / "work"
BBOX = 126.905, 37.49, 127.026, 37.556
REGION = s.box(*BBOX)
SESSION = requests.Session()
SESSION.headers.update(
    {"User-Agent": "PelagicSeoul/1.0 (small area open data study)", "Accept-Encoding": "identity"}
)
CAP = 96 * 1024 * 1024
bytes_read = 0


def block(url, start, length, key):
    global bytes_read
    file = CACHE / (key + "-" + str(start) + "-" + str(length) + ".dat")
    if file.is_file() and file.stat().st_size == length:
        return file.read_bytes()
    if length > 16 * 1024 * 1024 or bytes_read + length > CAP:
        raise ValueError("Unexpected source size. Aborting before a large transfer")
    for attempt in range(3):
        try:
            with SESSION.get(
                url,
                headers={"Range": f"bytes={start}-{start + length - 1}"},
                stream=True,
                timeout=(6, 35),
            ) as r:
                r.raise_for_status()
                if r.status_code != 206 or not r.headers.get("Content-Range", "").startswith(
                    f"bytes {start}-{start + length - 1}/"
                ):
                    raise RuntimeError("Range requests not supported")
                data = r.raw.read(length + 1)
                if len(data) != length:
                    raise IOError("short read")
            file.write_bytes(data)
            bytes_read += len(data)
            return data
        except (requests.RequestException, IOError):
            if attempt == 2:
                raise
            time.sleep(1.5**attempt)


class Part(io.RawIOBase):
    def __init__(self, rec):
        super().__init__()
        asset = rec["assets"]["aws"]
        self.size = asset["file:size"]
        self.url = asset["href"]
        if not self.url.startswith(
            "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/release/" + RELEASE + "/"
        ):
            raise ValueError("Unexpected source")
        if not rec["id"].isdigit():
            raise ValueError("Unexpected catalog ID")
        self.key = rec["collection"] + rec["id"] + hashlib.sha256(self.url.encode()).hexdigest()[:10]
        self.pos = 0
        self.buffers = []
        file_end = block(self.url, self.size - 8, 8, self.key)
        if not file_end.endswith(b"PAR1"):
            raise ValueError("not parquet")
        meta_len = struct.unpack("<I", file_end[:4])[0]
        self.fill(self.size - 8 - max(65536, meta_len), 8 + max(65536, meta_len))
        self.parquet = pq.ParquetFile(self, pre_buffer=False)
        self.rgs = [self.parquet.metadata.row_group(j) for j in range(self.parquet.num_row_groups)]
        self.columns = {
            self.rgs[0].column(i).path_in_schema: i for i in range(self.rgs[0].num_columns)
        }

    def readable(self):
        return True

    def seekable(self):
        return True

    def seek(self, offset, whence=0):
        self.pos = (0, self.pos, self.size)[whence] + offset
        return self.pos

    def tell(self):
        return self.pos

    def fill(self, start, n):
        self.buffers.append((start, block(self.url, start, n, self.key)))

    def read(self, n=-1):
        start = self.pos
        n = self.size - start if n < 0 else min(self.size - start, n)
        for p, b in self.buffers:
            if p <= start and p + len(b) >= start + n:
                self.pos += n
                return b[start - p : start + n - p]
        raise IOError(f"unplanned read {start} {n}")

    def candidates(self):
        x, y, X, Y = BBOX
        for j, rg in enumerate(self.rgs):

            def st(k):
                return rg.column(self.columns["bbox." + k]).statistics

            q = (st("xmin").min, st("ymin").min, st("xmax").max, st("ymax").max)
            if q[0] <= X and q[1] <= Y and q[2] >= x and q[3] >= y:
                yield j, q

    def chunks(self, j, cols):
        rg = self.rgs[j]
        spans = []
        for path, i in self.columns.items():
            if path.split(".")[0] in cols:
                f = rg.column(i)
                p = f.dictionary_page_offset if f.has_dictionary_page else f.data_page_offset
                spans.append((p, p + f.total_compressed_size))
        out = []
        for a, b in sorted(spans):
            if out and a - out[-1][1] < 16_384:
                out[-1] = (out[-1][0], b)
            else:
                out.append((a, b))
        return out

    def rows(self, j, cols):
        for start, end in self.chunks(j, cols):
            self.fill(start, end - start)
        try:
            return self.parquet.read_row_group(j, columns=cols, use_threads=False)
        finally:
            self.buffers = self.buffers[:1]


def catalog():
    CACHE.mkdir(exist_ok=True)
    file = CACHE / (RELEASE + ".parquet")
    if not file.exists():
        with SESSION.get(INDEX, timeout=30, stream=True) as r:
            r.raise_for_status()
            data = r.raw.read(4 * 1024 * 1024)
        if not data.endswith(b"PAR1"):
            raise RuntimeError("unexpected STAC index")
        file.write_bytes(data)
    # Water first so the transport step can clip long rail centerlines.
    order = {"water": 0, "building": 1, "segment": 2}
    records = pq.read_table(file).to_pylist()
    for rec in sorted(records, key=lambda r: (order.get(r["collection"], 3), r["id"])):
        if rec["collection"] in ("water", "building", "segment") and REGION.intersects(
            s.from_wkb(rec["geometry"])
        ):
            yield rec


COLUMNS = {
    "water": ["geometry", "id", "class", "sources"],
    "building": [
        "geometry",
        "id",
        "class",
        "names",
        "height",
        "is_underground",
        "num_floors",
        "sources",
    ],
    "segment": ["geometry", "id", "class", "access_restrictions", "sources"],
}


def rows(selected=None):
    for rec in catalog():
        kind = rec["collection"]
        if selected and kind not in selected:
            continue
        p = Part(rec)
        for j, q in p.candidates():
            small = p.rows(j, ["bbox"])
            b = small["bbox"].combine_chunks()
            x, y, X, Y = BBOX
            ok = (
                (b.field("xmin").to_numpy() <= X)
                & (b.field("ymin").to_numpy() <= Y)
                & (b.field("xmax").to_numpy() >= x)
                & (b.field("ymax").to_numpy() >= y)
            )
            if not ok.any():
                continue
            if kind == "segment":
                # Avoid unrelated long-range rows. The downstream whitelist
                # checks that every bridge, cycleway and walkway was found.
                cls = p.rows(j, ["class"])
                if (
                    not any(
                        c in ["cycleway", "footway", "path", "pedestrian", "bridleway", "service"]
                        for c in cls["class"].filter(pa.array(ok)).to_pylist()
                    )
                    and ok.sum() < 10
                ):
                    continue
            yield kind, rec["id"], j, p.rows(j, COLUMNS[kind]).filter(pa.array(ok))
