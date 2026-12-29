import json
from pathlib import Path

import cv2 as cv
import numpy as np

cv.setRNGSeed(42)
orb = cv.ORB_create(nfeatures=1500)


def read(i):
    a = cv.imread("src%d.jpg" % i, 0)
    return cv.resize(a, (800, round(800 * a.shape[0] / a.shape[1])))


def features(a):
    return orb.detectAndCompute(a, None)


db = [features(read(i)) for i in range(1, 6)]


def score(x, y):
    a, b = x
    c, d = y
    m = [
        p
        for p, q in cv.BFMatcher(cv.NORM_HAMMING).knnMatch(b, d, k=2)
        if p.distance < 0.75 * q.distance
    ]
    if len(m) < 4:
        return 0
    _, mask = cv.findHomography(
        np.float32([a[p.queryIdx].pt for p in m]),
        np.float32([c[p.trainIdx].pt for p in m]),
        cv.RANSAC,
        4,
    )
    return int(mask.sum()) if mask is not None else 0


rows = []
for i in range(1, 6):
    a = read(i)
    h, w = a.shape
    for mode, q in [
        ("Crop", a[h // 5 : -h // 5, w // 5 : -w // 5]),
        ("Resize", cv.resize(a, None, fx=0.55, fy=0.55)),
        ("JPEG", a),
        ("Mirror", cv.flip(a, 1)),
    ]:
        data = cv.imencode(".jpg", q, [cv.IMWRITE_JPEG_QUALITY, 45])[1]
        Path(f"{i}{mode}.jpg").write_bytes(data)
        f = features(cv.imdecode(data, 0))
        scores = [score(f, x) for x in db]
        rev = features(cv.flip(cv.imdecode(data, 0), 1))
        both = [max(v, score(rev, x)) for v, x in zip(scores, db)]
        rows.append([i, mode, scores, both])
        print(i, mode, scores, both)
Path("scores.json").write_text(json.dumps(rows))
