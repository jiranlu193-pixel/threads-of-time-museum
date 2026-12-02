#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""GLB model pipeline for the jewelry museum (robust).

Fixes the failure mode where a full-file `curl` download of a large GLB
(raw Hunyuan output is 35-70 MB) gets cut short, leaving a truncated file
whose embedded PNG textures no longer decode. This script:

  1. submits an image-to-3D job (or accepts an existing job id),
  2. polls until DONE,
  3. downloads via parallel HTTP Range requests (16 chunks) — much faster
     and far less likely to be truncated than a single stream,
  4. verifies the GLB: byte length == declared length AND every embedded
     image decodes,
  5. compresses with compress_glb.py (textures down to web sizes),
  6. installs atomically (temp file -> os.replace).

Usage:
  # token via stdin
  echo -n "<token>" | python3 gen_glb.py a2 a3 d1
  # or resume from known job ids
  python3 gen_glb.py --job a2=1500029662872354816 d3=1500032728883535872

Reads MODELS_DIR from this file's location by default.
Requires: Pillow (use the managed venv python).
"""
import sys
import os
import io
import json
import time
import struct
import threading
import subprocess
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = HERE
COMPRESS_SCRIPT = os.path.join(HERE, "compress_glb.py")
COMPRESS_PY = "/Users/luguo/.workbuddy/binaries/python/envs/default/bin/python"
BUDDY_PY = "/Users/luguo/.workbuddy/binaries/python/versions/3.13.12/bin/python3"
CLOUD = ("/Applications/WorkBuddy.app/Contents/Resources/app.asar.unpacked/"
         "resources/builtin-skills/buddy-multimodal-generation/scripts/buddy-cloud.py")
IMG_BASE = "https://0db4caebc5e14aa6ab87dec7a5fedb2c.app.workbuddy.host/images/jpg"
ALL_IDS = ["m1", "m2", "m3", "r1", "r2", "r3", "b1", "b2", "b3", "g1", "g2", "g3",
           "v1", "v2", "v3", "e1", "e2", "e3", "a1", "a2", "a3", "d1", "d2", "d3"]
NCHUNK = 16
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/124.0 Safari/537.36")
LOG = "/tmp/gen_glb.log"
TOKEN = ""


def log(m):
    line = f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] {m}"
    print(line, flush=True)
    try:
        with open(LOG, "a") as f:
            f.write(line + "\n")
    except Exception:
        pass


# ---------------------------------------------------------------- verification
def glb_total(d):
    if len(d) < 12:
        return None
    magic, ver, total = struct.unpack("<III", d[:12])
    return total if magic == 0x46546C67 else None


def verify_bytes(d):
    """(ok, msg). ok requires exact length and every embedded image decodes."""
    from PIL import Image
    total = glb_total(d)
    if total is None:
        return False, "not a GLB"
    if len(d) != total:
        return False, f"truncated: {len(d)} != {total}"
    off = 12
    g = None
    bo = None
    while off < len(d) - 8:
        clen, ct = struct.unpack("<II", d[off:off + 8])
        if ct == 0x4E4F534A:
            g = json.loads(d[off + 8:off + 8 + clen].rstrip(b"\x00 ").decode())
            bo = off + 8 + clen
        off += 8 + clen
    b = d[bo + 8:]
    n = len(g.get("images", []))
    bad = 0
    for img in g.get("images", []):
        bv = g["bufferViews"][img["bufferView"]]
        o = bv.get("byteOffset", 0)
        L = bv["byteLength"]
        try:
            im = Image.open(io.BytesIO(b[o:o + L]))
            im.load()
        except Exception:
            bad += 1
    if bad:
        return False, f"{bad}/{n} textures corrupt"
    return True, f"OK {len(d)} bytes, {n} textures"


def verify_file(path):
    if not os.path.exists(path):
        return False, "missing"
    with open(path, "rb") as f:
        return verify_bytes(f.read())


# ------------------------------------------------------------------ cloud call
def buddy(args, timeout=180):
    p = subprocess.run([BUDDY_PY, CLOUD] + args, input=TOKEN,
                       capture_output=True, text=True, timeout=timeout)
    return p.stdout, p.stderr, p.returncode


def extract_json(text):
    if not text:
        return None
    s = text.find("{")
    if s < 0:
        return None
    depth = 0
    for i in range(s, len(text)):
        if text[i] == "{":
            depth += 1
        elif text[i] == "}":
            depth -= 1
            if depth == 0:
                try:
                    return json.loads(text[s:i + 1])
                except Exception:
                    return None
    return None


def submit(mid):
    """Return job id, 'LIMIT', or None."""
    out, err, rc = buddy(["3d", "--image-url", f"{IMG_BASE}/{mid}.jpg",
                          "--enable-pbr", "--face-count", "50000",
                          "--no-poll", "--token-stdin"])
    data = extract_json(out) or extract_json(out + err)
    if data and data.get("job_id"):
        return data["job_id"]
    blob = (out + err).lower()
    if "daily" in blob and "limit" in blob:
        return "LIMIT"
    if "concurrency" in blob or "429" in blob:
        return "429"
    log(f"{mid}: submit failed out={out.strip()[:200]} err={err.strip()[:200]}")
    return None


def glb_url(job):
    out, err, rc = buddy(["status", str(job), "--type", "3d", "--token-stdin"])
    data = extract_json(out)
    if not data:
        return None, "UNKNOWN"
    st = str(data.get("status", "")).upper()
    for f in (data.get("result_files") or []):
        if str(f.get("type", "")).lower() == "glb" and f.get("url"):
            return f["url"], st
    for f in (data.get("raw_result", {}) or {}).get("ResultFile3Ds", []) or []:
        if str(f.get("Type", "")).upper() == "GLB" and f.get("Url"):
            return f["Url"], st
    return None, st


# ----------------------------------------------------------------- download
def head_len(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Range": "bytes=0-0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        cr = r.headers.get("Content-Range")
        if cr and "/" in cr:
            return int(cr.split("/")[-1])
        cl = r.headers.get("Content-Length")
        return int(cl) if cl else None


def get_range(url, a, b, out, tries=6):
    hdr = {"User-Agent": UA, "Range": f"bytes={a}-{b}"}
    for t in range(tries):
        try:
            req = urllib.request.Request(url, headers=hdr)
            with urllib.request.urlopen(req, timeout=180) as r:
                data = r.read()
            if len(data) == b - a + 1:
                out.append(data)
                return len(data)
        except Exception:
            time.sleep(2 + 2 * t)
    return 0


def parallel_get(url, total, nchunk=NCHUNK):
    step = (total + nchunk - 1) // nchunk
    parts = []
    lock = threading.Lock()

    def worker(i):
        a = i * step
        b = min(total - 1, a + step - 1)
        if a >= total:
            return
        buf = []
        get_range(url, a, b, buf)
        with lock:
            parts.append((a, buf[0] if buf else b""))

    ts = [threading.Thread(target=worker, args=(i,)) for i in range(nchunk)]
    for t in ts:
        t.start()
    for t in ts:
        t.join()
    parts.sort(key=lambda x: x[0])
    out = bytearray()
    for off, data in parts:
        if off != len(out):
            return None
        out.extend(data)
    return bytes(out)


def compress(path):
    r = subprocess.run([COMPRESS_PY, COMPRESS_SCRIPT, path],
                       capture_output=True, text=True)
    log((r.stdout or r.stderr).strip()[:200])


# ------------------------------------------------------------------- main flow
def install(mid, job):
    dest = os.path.join(MODELS, f"{mid}.glb")
    ok, msg = verify_file(dest)
    if ok:
        log(f"{mid}: already valid ({msg}), skip")
        return True
    if os.path.exists(dest):
        log(f"{mid}: existing invalid ({msg})")

    for outer in range(4):
        if not job:
            for attempt in range(6):
                r = submit(mid)
                if r == "LIMIT":
                    log(f"{mid}: daily limit reached")
                    return "LIMIT"
                if r == "429":
                    time.sleep(30)
                    continue
                if r:
                    job = r
                    log(f"{mid}: submitted job_id={job}")
                    break
                time.sleep(30)
            if not job:
                log(f"{mid}: could not submit")
                return False

        for _ in range(120):
            url, st = glb_url(job)
            if st in ("DONE", "SUCCESS") and url:
                total = head_len(url)
                log(f"{mid}: DONE total={total}, parallel fetching")
                raw = parallel_get(url, total)
                if raw is None:
                    log(f"{mid}: parallel fetch incomplete, retry")
                    time.sleep(10)
                    continue
                ok, msg = verify_bytes(raw)
                log(f"{mid}: verify -> {msg}")
                if not ok:
                    time.sleep(10)
                    continue
                tmp = os.path.join("/tmp", f"{mid}_raw.glb")
                with open(tmp, "wb") as f:
                    f.write(raw)
                compress(tmp)
                ok2, msg2 = verify_file(tmp)
                log(f"{mid}: post-compress -> {msg2}")
                if ok2:
                    os.replace(tmp, dest)
                    log(f"{mid}: INSTALLED {os.path.getsize(dest)} bytes")
                    return True
                time.sleep(10)
                continue
            if st in ("FAILED", "FAIL", "ERROR"):
                log(f"{mid}: generation FAILED")
                return False
            time.sleep(15)
        log(f"{mid}: poll timeout, re-checking url (outer {outer + 1})")
    return False


def main():
    global TOKEN
    args = sys.argv[1:]
    jobs = {}
    ids = []
    if "--job" in args:
        i = args.index("--job")
        for spec in args[i + 1:]:
            mid, jid = spec.split("=", 1)
            jobs[mid] = jid
            ids.append(mid)
        args = args[:i]
    ids = ids + [a for a in args if a in ALL_IDS]
    if not ids:
        ids = [m for m in ALL_IDS if not verify_file(os.path.join(MODELS, f"{m}.glb"))[0]]
    if not sys.stdin.isatty():
        TOKEN = sys.stdin.read().strip()
    if not TOKEN:
        log("no token on stdin")
        sys.exit(2)
    log(f"=== gen_glb start ids={ids} ===")
    results = {}
    for mid in ids:
        try:
            results[mid] = install(mid, jobs.get(mid))
        except Exception as e:
            log(f"{mid}: EXCEPTION {type(e).__name__} {e}")
            results[mid] = False
    valid = [m for m in ALL_IDS if verify_file(os.path.join(MODELS, f"{m}.glb"))[0]]
    log(f"=== done. valid {len(valid)}/24, missing {[m for m in ALL_IDS if m not in valid]} ===")
    log(f"results: {results}")


if __name__ == "__main__":
    main()
