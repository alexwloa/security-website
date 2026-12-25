"""Usage: python render/pack.py <framesDir> <targetDir> <quality>. Turns rendered PNG frames into numbered WebP files."""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image


def convert(job):
    source, target, quality = job
    Image.open(source).convert("L").convert("RGB").save(target, quality=quality, method=6)
    return target.stat().st_size


if __name__ == "__main__":
    source, target, quality = Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3])
    target.mkdir(parents=True, exist_ok=True)
    jobs = [(f, target / f"{int(f.stem):03d}.webp", quality) for f in sorted(source.glob("*.png"))]
    with ProcessPoolExecutor(4) as pool:
        sizes = list(pool.map(convert, jobs))
    print(f"{len(sizes)} frames, {sum(sizes) / 1e6:.1f} MB, largest {max(sizes) / 1e3:.0f} KB")
