"""Measure post-composite stills, using NVLabs FLIP externally.

Each equal-size frame counts equally. Report both the complete screen
and the upper tail. The test has no human subjects and no motion model.
"""
from pathlib import Path
from importlib.metadata import version
from hashlib import sha256
import argparse
import json

import flip_evaluator
import numpy as np


def compare(root, manifest, pose, ppd):
    source = root / pose["id"]
    def file(suffix):
        return source.with_name(source.name + "-" + suffix + ".png")
    result = dict(pose)
    result["digest"] = {name: sha256(file(name).read_bytes()).hexdigest()
                        for name in ("raw", "target", "resolved")}
    for name in ("raw", "resolved"):
        image, mean, meta = flip_evaluator.evaluate(
            str(file("target")), str(file(name)), "LDR", inputsRGB=True,
            applyMagma=False, parameters={"ppd": float(ppd)})
        if (image.shape[:2] != (manifest["height"], manifest["width"])
                or not np.isfinite(image).all() or meta["ppd"] != ppd):
            raise ValueError(f"Invalid evaluation for {pose['id']}")
        result[name] = dict(mean=float(mean), p95=float(np.quantile(image, .95)),
                            p99=float(np.quantile(image, .99)))
    return result


def main():
    p = argparse.ArgumentParser()
    p.add_argument("folder", type=Path)
    p.add_argument("--ppd", type=float, default=67)
    args = p.parse_args()
    if not 10 <= args.ppd <= 180:
        raise ValueError("Use a viewing assumption between 10 and 180 pixels per degree")
    poses = json.loads((args.folder / "poses.json").read_text())
    entries = poses["entries"]
    if len(entries) != 18 or len({e["id"] for e in entries}) != 18:
        raise ValueError("Need all 18 views from flip-samples.mjs")
    rows = [compare(args.folder, poses, pose, args.ppd) for pose in entries]
    def pooled(name):
        return {k: float(np.mean([r[name][k] for r in rows])) for k in ("mean", "p95", "p99")}
    total = {key: pooled(key) for key in ("raw", "resolved")}
    lower = {key: sum(r["raw"][key] > r["resolved"][key] for r in rows)
             for key in total["raw"]}
    report = dict(metric="LDR-FLIP", package=version("flip-evaluator"),
                  size=[poses["width"], poses["height"]], pixelsPerDegree=args.ppd,
                  views=len(rows), reservedSet=poses.get("holdout", False),
                  averageOfFrames=total, lowerErrorFrames=lower, checks=rows)
    print(json.dumps(report, indent=2, allow_nan=False))


if __name__ == "__main__":
    main()
