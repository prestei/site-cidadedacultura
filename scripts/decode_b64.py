#!/usr/bin/env python3
"""Decode base64 image from stdin to file. Usage: decode_b64.py OUTFILE"""
import base64
import sys

if len(sys.argv) != 2:
    sys.exit("usage: decode_b64.py OUTFILE")

data = sys.stdin.read().strip()
out = sys.argv[1]
with open(out, "wb") as f:
    f.write(base64.b64decode(data))
print(f"Wrote {out} ({len(data)} b64 chars)")