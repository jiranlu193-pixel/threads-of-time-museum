#!/usr/bin/env python3
"""Compress Hunyuan GLB models for the web.

- Albedo (baseColor) textures     -> JPEG 1024, 4:4:4, q88
- Metallic/roughness textures     -> PNG 512 (channel-critical)
- Normal maps                     -> PNG 768 (JPEG would corrupt directions)
- Geometry untouched
Rebuilds the GLB container with updated bufferViews.
"""
import struct, json, sys, io, os
from PIL import Image

def parse_glb(path):
    with open(path, 'rb') as f:
        data = f.read()
    if data[:4] != b'glTF':
        raise ValueError('not a GLB')
    off = 12
    jchunk = bchunk = None
    while off < len(data):
        clen, ctype = struct.unpack('<II', data[off:off + 8])
        payload = data[off + 8:off + 8 + clen]
        if ctype == 0x4E4F534A:
            jchunk = payload
        elif ctype == 0x004E4942:
            bchunk = payload
        off += 8 + clen
    return json.loads(jchunk.rstrip(b'\x00 ').decode('utf-8')), bchunk

def texture_roles(g):
    """map image index -> role by material references"""
    roles = {}
    mats = g.get('materials', [])
    for mi, mat in enumerate(mats):
        pbr = mat.get('pbrMetallicRoughness', {})
        for role, key in (('albedo', 'baseColorTexture'), ('metallicRoughness', 'metallicRoughnessTexture')):
            t = pbr.get(key)
            if t:
                img = g['textures'][t.get('index', 0)].get('source')
                if img is not None:
                    roles.setdefault(img, role)
        t = mat.get('normalTexture')
        if t:
            img = g['textures'][t.get('index', 0)].get('source')
            if img is not None:
                roles.setdefault(img, 'normal')
    # any unreferenced image -> albedo
    for i in range(len(g.get('images', []))):
        roles.setdefault(i, 'albedo')
    return roles

def encode(im, role):
    lim = {'albedo': 1024, 'normal': 768, 'metallicRoughness': 512}[role]
    w, h = im.size
    if max(w, h) > lim:
        s = lim / max(w, h)
        im = im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    buf = io.BytesIO()
    if role == 'albedo':
        im.convert('RGB').save(buf, 'JPEG', quality=88, optimize=True, subsampling=0)
        return buf.getvalue(), 'image/jpeg'
    else:
        im.save(buf, 'PNG', optimize=True)
        return buf.getvalue(), 'image/png'

def rebuild(g, bchunk, image_blobs):
    # map image index -> its bufferView index
    img_view = {}
    for i, img in enumerate(g.get('images', [])):
        if 'bufferView' in img:
            img_view[i] = img['bufferView']
    # walk bufferViews; replace image views with new blobs, keep others
    new_bin = bytearray()
    views = []
    for i, bv in enumerate(g['bufferViews']):
        start = bv.get('byteOffset', 0)
        length = bv.get('byteLength', 0)
        if i in set(img_view.values()) and i in _view_blob_map:
            blob, _ = _view_blob_map[i]
        else:
            blob = bchunk[start:start + length]
        pad = (4 - len(new_bin) % 4) % 4
        new_bin.extend(b'\x00' * pad)
        nbv = dict(bv)
        nbv['byteOffset'] = len(new_bin)
        nbv['byteLength'] = len(blob)
        new_bin.extend(blob)
        views.append(nbv)
    g['bufferViews'] = views
    for i, img in enumerate(g.get('images', [])):
        if i in image_blobs:
            img['mimeType'] = image_blobs[i][1]
    g['buffers'][0]['byteLength'] = len(new_bin)
    jstr = json.dumps(g, separators=(',', ':')).encode('utf-8')
    jpad = (4 - len(jstr) % 4) % 4
    jstr += b' ' * jpad  # JSON chunk MUST be padded with spaces (0x20), not NUL
    bpad = (4 - len(new_bin) % 4) % 4
    new_bin.extend(b'\x00' * bpad)
    total = 12 + 8 + len(jstr) + 8 + len(new_bin)
    out = struct.pack('<III', 0x46546C67, 2, total)
    out += struct.pack('<II', len(jstr), 0x4E4F534A) + jstr
    out += struct.pack('<II', len(new_bin), 0x004E4942) + bytes(new_bin)
    return out

def process(path):
    global _view_blob_map
    g, bchunk = parse_glb(path)
    roles = texture_roles(g)
    blobs = {}
    _view_blob_map = {}
    for i, img in enumerate(g.get('images', [])):
        bv = g['bufferViews'][img['bufferView']]
        raw = bchunk[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
        im = Image.open(io.BytesIO(raw))
        role = roles.get(i, 'albedo')
        blobs[i] = encode(im, role)
        _view_blob_map[img['bufferView']] = blobs[i]
    out = rebuild(g, bchunk, blobs)
    tmp = path + '.tmp'
    with open(tmp, 'wb') as f:
        f.write(out)
    os.replace(tmp, path)
    return len(out)

_view_blob_map = {}

if __name__ == '__main__':
    total = 0
    for p in sys.argv[1:]:
        before = os.path.getsize(p)
        n = process(p)
        total += n
        print(f"{os.path.basename(p)}: {before//1024}KB -> {n//1024}KB")
    print(f"TOTAL: {total//1024//1024}MB")
