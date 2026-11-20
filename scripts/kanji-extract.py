"""Extract local OCR candidates from the supplied Sou Matome kanji index.

OCR output is an intermediate artifact, never loaded directly by the website.
Uses the existing Windows OCR adapter; no scans are uploaded.
"""
import argparse
import hashlib
import importlib.util
import json
import sys
from pathlib import Path

import pymupdf


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--pages", default="140-160")
    args = parser.parse_args()
    sys.dont_write_bytecode = True
    spec = importlib.util.spec_from_file_location("ocr_adapter", Path(__file__).with_name("vocab-2500-extract.py"))
    adapter = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(adapter)
    args.out.mkdir(parents=True, exist_ok=True)
    images = []
    with pymupdf.open(args.pdf) as pdf:
        for page in adapter.pages(args.pages, len(pdf)):
            for col, (left, right) in enumerate([(43, 140), (140, 238), (238, 333), (333, 432), (432, 536)]):
                # Facing pages have a wider inner margin on the left.
                if page % 2:
                    left += 12
                    right += 12
                image = (args.out / f"p{page:03}-c{col}.png").resolve()
                pdf[page - 1].get_pixmap(dpi=288, clip=pymupdf.Rect(left, 197 if page == 140 else 45, right, 780)).save(image)
                images.append({"path": str(image), "output": str(image.with_suffix(".json")),
                               "page": page, "sha256": hashlib.sha256(image.read_bytes()).hexdigest()})
    adapter.win_ocr({"language": "ja", "dpi": 288, "crop": "index columns", "images": images})


if __name__ == "__main__":
    main()
