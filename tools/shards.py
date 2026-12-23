#!/usr/bin/env python3
"""Print GitHub matrix JSON: python3 shards.py <first> <last> <shards>"""
import sys, json, math
a, b, n = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
total = b - a + 1
n = max(1, min(n, total))
size = math.ceil(total / n)
inc = []
for i in range(n):
    s = a + i * size
    e = min(b, s + size - 1)
    if s > b: break
    inc.append({"i": i, "range": f"{s}-{e}"})
print(json.dumps({"include": inc}))
