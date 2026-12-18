"""Repackage the verified WICK 0.4 fullscreen WebView with a new offline build.
Run from the repo root after WICK_ANDROID=1 npm run build. Sign with apksigner.
"""
import argparse
import hashlib
import os
from pathlib import Path
import struct
from zipfile import ZipFile, ZipInfo, ZIP_STORED, ZIP_DEFLATED

BASE_SHA256 = "438204f15b3d6347cebbd606902095c265f65d60701f7b4a14f6f60cc7143a42"
ORIGINAL = "ee.wick.lanternworks"
RESCUES = os.environ.get("VITE_RESCUES") == "1"
FORGE = RESCUES or os.environ.get("VITE_FORGE") == "1"
APPLICATION = "ee.wick.forgepreview" if FORGE else "ee.wick.lanternlight"
VERSION = "0.7.1" if RESCUES else ("0.6.1" if FORGE else "0.5")
CODE = 9 if RESCUES else (7 if FORGE else 5)


def manifest(data):
    # The pinned 0.4 manifest has a single UTF-16 string pool without styles.
    kind, header, size, count, styles, flags, start = struct.unpack_from("<HHIIIII", data, 8)
    if (kind, header, styles, flags) != (1, 28, 0, 0):
        raise ValueError("Unexpected manifest string pool")
    strings = []
    for offset in struct.unpack_from(f"<{count}I", data, 8 + header):
        pos = 8 + start + offset
        length = struct.unpack_from("<H", data, pos)[0]
        strings.append(data[pos + 2:pos + 2 + 2 * length].decode("utf-16le"))

    # Keep the original activity in classes.dex. The application ID is separate
    # so devices with a differently signed version can install both games.
    mapping = {ORIGINAL: APPLICATION, ".Wick": ORIGINAL + ".Wick",
               "WICK": "WICK Forge" if FORGE else "WICK " + VERSION, "0.4": VERSION}
    pool = bytearray(data[8:8 + start])
    for index, value in enumerate(strings):
        text = mapping.get(value, value).encode("utf-16le")
        struct.pack_into("<I", pool, header + index * 4, len(pool) - start)
        pool.extend(struct.pack("<H", len(text) // 2) + text + bytes(2))
    pool.extend(bytes(-len(pool) % 4))
    struct.pack_into("<I", pool, 4, len(pool))

    chunks = bytearray(data[8 + size:])
    pos = 0
    updated = False
    while pos < len(chunks):
        tag, header, length = struct.unpack_from("<HHI", chunks, pos)
        if tag == 0x102:  # XML start element
            ext = pos + header
            first, stride, attrs = struct.unpack_from("<HHH", chunks, ext + 8)
            for attr in range(ext + first, ext + first + stride * attrs, stride):
                name = struct.unpack_from("<I", chunks, attr + 4)[0]
                if strings[name] == "versionCode":
                    struct.pack_into("<I", chunks, attr + 16, CODE)
                    updated = True
        pos += length
    if not updated:
        raise ValueError("Version code missing")
    return data[:4] + struct.pack("<I", 8 + len(pool) + len(chunks)) + pool + chunks


def write(out, name, data):
    info = ZipInfo(name)
    if name.endswith((".js", ".css", ".html", ".xml", ".dex")):
        info.compress_type = ZIP_DEFLATED
    else:
        info.compress_type = ZIP_STORED
        # Word-align uncompressed resources, including resources.arsc.
        padding = -(out.fp.tell() + 30 + len(name.encode())) % 4
        if padding:
            info.extra = struct.pack("<HH", 0xCAFE, padding) + bytes(padding)
    out.writestr(info, data)


def package(base, output):
    if hashlib.sha256(base.read_bytes()).hexdigest() != BASE_SHA256:
        raise ValueError("Expected the original WICK-0.4.apk")
    root = Path("dist")
    if '<script defer src="./assets/' not in (root / "index.html").read_text():
        raise ValueError("Build with WICK_ANDROID=1 npm run build first")
    with ZipFile(base) as src, ZipFile(output, "x") as out:
        write(out, "AndroidManifest.xml", manifest(src.read("AndroidManifest.xml")))
        for entry in ("classes.dex", "res/drawable-nodpi-v4/wick.png"):
            write(out, entry, src.read(entry))
        table = src.read("resources.arsc")
        old, new = (v.encode("utf-16le") for v in (ORIGINAL, APPLICATION))
        if table.count(old) != 1 or len(old) != len(new):
            raise ValueError("Unexpected Android resource package")
        write(out, "resources.arsc", table.replace(old, new))
        for path in sorted(root.rglob("*")):
            if path.is_file():
                write(out, "assets/" + path.relative_to(root).as_posix(), path.read_bytes())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base", type=Path)
    parser.add_argument("unsigned", type=Path)
    args = parser.parse_args()
    package(args.base, args.unsigned)
