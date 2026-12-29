import os
import sys
from pathlib import Path

os.chdir(Path(__file__).parent)
if __name__ == "__main__" and Path("../../work/runtime").is_dir():
    sys.path.append(str(Path("../../work/runtime").resolve()))
import base64
import hashlib
import json
import math
import re
import secrets
import sqlite3
import subprocess
import tempfile
import threading
import time
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone

import cv2 as cv
import numpy as np
import requests
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.staticfiles import StaticFiles
from topics import TopicIndex

hosted = os.getenv("SAHAAY_HOSTED") == "1"
if hosted:
    from cloud_store import current, transaction
else:
    state = Path("state")
    state.mkdir(exist_ok=True)
    db = sqlite3.connect(state / "cases.db", check_same_thread=False)
    db.execute("create table if not exists data(id primary key,value)")
lock = threading.RLock()


def get(k, default=None):
    if hosted:
        return current.get().get(k, default)
    r = db.execute("select value from data where id=?", (k,)).fetchone()
    return json.loads(r[0]) if r else default


def save(k, v):
    if hosted:
        return current.get().save(k, v)
    with db:
        db.execute("insert or replace into data values(?,?)", (k, json.dumps(v)))


def check(flag, msg):
    if not flag:
        raise HTTPException(400, msg)


def chain(action, key="", amount=0, receipt="", **fields):
    if hosted:
        return current.get().ledger.execute(action, key, amount, receipt, **fields)
    node.stdin.write(
        json.dumps(
            dict(action=action, key=key, amount=amount, receipt=receipt, **fields)
        )
        + "\n"
    )
    node.stdin.flush()
    raw = node.stdout.readline()
    check(raw, "Ledger stopped. Restart the app.")
    out = json.loads(raw)
    check("error" not in out, out.get("error", ""))
    return out


def uid(p):
    return p + secrets.token_hex(4).upper()


def now():
    return int(time.time())


def initial():
    return dict(
        cases=[],
        tickets=[],
        logs=[],
        campaigns=[
            dict(
                name=n, lat=a, lon=b, radius=r, limit=10000, auto=0, notice="", expiry=0
            )
            for n, a, b, r in [
                ("Punjab floods", 30.93, 74.62, 65),
                ("Assam floods", 26.14, 91.74, 80),
                ("Odisha cyclone", 19.81, 85.83, 100),
            ]
        ],
    )


def log(d, s):
    d["logs"].insert(0, [now(), s])


def distance(a, b, c, e):
    return round(
        12742
        * math.asin(
            min(
                1,
                math.sqrt(
                    math.sin(math.radians(c - a) / 2) ** 2
                    + math.cos(math.radians(a))
                    * math.cos(math.radians(c))
                    * math.sin(math.radians(e - b) / 2) ** 2
                ),
            )
        ),
        1,
    )


def decode(data):
    raw = base64.b64decode(data.split(",")[-1], validate=True)
    check(len(raw) < 4000000, "Image too large")
    a = cv.imdecode(np.frombuffer(raw, np.uint8), 0)
    check(a is not None and a.size < 20000000, "Use a smaller JPEG or PNG")
    return a


def features(a):
    return cv.ORB_create(nfeatures=1500).detectAndCompute(a, None)


def score(x, y):
    a, b = x
    c, d = y
    if b is None or d is None or len(d) < 2:
        return 0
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


def prep(a):
    height = round(800 * a.shape[0] / a.shape[1])
    check(1 <= height <= 5000, "Use a smaller JPEG or PNG")
    return features(cv.resize(a, (800, height)))


topics = {
    "Farm": "farm crops land livestock धान फसलें कृषि किसान खेत फसल    खेती farm flooded rice paddy farmer agriculture पशु",
    "Shop": "shop business stock inventory store दुकान सामान व्यापार  ",
    "Housing": "home shelter house roof rent घर मकान आश्रय   flood damaged housing",
    "Essentials": "food water transport clothes राशन पानी खाना   ",
    "Payments": "payout payment pending bank money upi refund पैसा भुगतान पैसे ",
    "Appeals": "appeal reject refused denied rejected review शिकायत  अस्वीकार",
}
classify = TopicIndex(topics).classify

plans = {
    "Farm": [
        "List damaged crops and plots",
        "Ask the agriculture office for an inspection",
        "Check the insurer’s filing deadline if covered",
    ],
    "Shop": [
        "List damaged stock and equipment",
        "Collect invoices or supplier statements",
        "Request an assessment and confirm reopening costs",
    ],
    "Housing": [
        "Confirm temporary accommodation with district staff",
        "Request a housing assessment",
        "Track repair assistance and any missing documents",
    ],
    "Essentials": [
        "List food, water and transport needs",
        "Confirm collection times with relief staff",
        "Check whether more supplies are needed",
    ],
}


def draft(text):
    nums = re.findall(
        r"(?:₹|rs\.?|inr)?\s*(\d{3,6})(?!\d)", text.lower().replace(",", "")
    )
    return dict(topic=classify(text), amount=int(nums[-1]) if nums else None)


def assess(d, c):
    zone = next(z for z in d["campaigns"] if z["name"] == c["zone"])
    c["distance"] = distance(c["lat"], c["lon"], zone["lat"], zone["lon"])
    flags = []
    if c["distance"] > zone["radius"]:
        flags.append("Outside campaign boundary · check alternate evidence")
    if c["amount"] > zone["limit"]:
        flags.append("Above campaign limit")
    if any(
        x["id"] != c["id"] and x["upi"].lower() == c["upi"].lower() for x in d["cases"]
    ):
        flags.append("Shared payout address")
    if c["photo"]:
        check(
            re.fullmatch(r"data:image/(jpeg|png);base64,[A-Za-z0-9+/=]+", c["photo"]),
            "Choose a JPEG or PNG photo",
        )
        a = decode(c["photo"])
        f = features(a)
        g = features(cv.flip(a, 1))
        refs = [("road sample", cv.imread("static/road.jpg", 0))] + [
            (x["id"], decode(x["photo"]))
            for x in d["cases"]
            if x["id"] != c["id"] and x["photo"]
        ]
        matches = []
        for name, b in refs:
            h = prep(b)
            m = max(score(f, h), score(g, h))
            if m >= 20:
                matches.append(f"{name} ({m} points)")
        if matches:
            flags.append("Similar image: " + ", ".join(matches))
        if f[1] is None or len(f[1]) < 20:
            flags.append("Too little detail")
    else:
        flags.append("No photo · offer field check")
    c["flags"] = flags
    return zone


def number(v, a, b):
    v = float(v)
    check(a <= v <= b, "Value outside permitted range")
    return v


def fill(d, c, p):
    for k in ["name", "zone", "text", "upi", "topic"]:
        c[k] = str(p.get(k, "")).strip()[:1600]
        check(c[k], f"Missing {k}")
    check(
        c["topic"] in plans and any(z["name"] == c["zone"] for z in d["campaigns"]),
        "Select a valid category and campaign",
    )
    check(
        re.fullmatch(r"[a-zA-Z0-9._-]+@demo", c["upi"]), "Use a fictional @demo address"
    )
    c.update(
        lat=number(p["lat"], -90, 90),
        lon=number(p["lon"], -180, 180),
        amount=int(number(p["amount"], 1, 50000)),
        photo=p.get("photo", ""),
        gps=str(p.get("gps", ""))[:60],
        tasks=["Check current official notices"]
        + plans[c["topic"]]
        + ["Confirm the payment result"],
        done=[],
        status="Review",
        deadline=str(p.get("deadline", ""))[:16],
    )
    return assess(d, c)


def add_payment(c):
    i = len(c["payments"]) + 1
    key = hashlib.sha256((c["secret"] + str(i)).encode()).hexdigest()
    a = chain("reserve", key, c["amount"], destination=c["upi"], wallet=c["wallet"])
    c["payments"].append(
        dict(
            key=key,
            amount=c["amount"],
            ref=a["payment"]["ref"],
            tx=a.get("tx"),
            status="Pending",
            at=now(),
        )
    )
    c["status"] = "Pending"


def ledger_receipt(item):
    return json.dumps(
        [item["ref"], item["amount"], "SIMULATED UPI SUCCESS"], separators=(",", ":")
    )


def approve(c, zone, count=1):
    check(c["amount"] <= zone["limit"], "Exceeds campaign cap")
    c["total"] = count
    add_payment(c)


def refresh(d):
    for c in d["cases"]:
        if c["status"] == "Scheduled" and c["due"] <= now():
            try:
                add_payment(c)
                log(d, c["id"] + " · Scheduled instalment reserved")
            except HTTPException:
                c["status"] = "Budget review"


def mutate(op, p):
    d = get("app", initial())
    refresh(d)
    note = str(p.get("note", "")).strip()[:600]
    if op == "campaign":
        name = p["name"].strip()[:80]
        check(
            name and not any(z["name"] == name for z in d["campaigns"]),
            "Use a unique campaign name",
        )
        d["campaigns"].append(
            dict(
                name=name,
                lat=number(p["lat"], -90, 90),
                lon=number(p["lon"], -180, 180),
                radius=number(p["radius"], 1, 500),
                limit=int(number(p["limit"], 1, 50000)),
                auto=int(number(p["auto"], 0, 5000)),
                notice=note,
                expiry=now() + 3600 * int(number(p["hours"], 1, 72)),
            )
        )
        log(d, "Opened " + name)
    elif op == "ticket":
        check(note, "Describe your issue")
        t = dict(id=uid("HELP-"), topic=classify(note), text=note, at=now(), reply="")
        d["tickets"].insert(0, t)
    elif op == "reply":
        t = next(t for t in d["tickets"] if t["id"] == p["id"])
        check(note, "Enter a reply")
        t["reply"] = note
    elif op == "create":
        check(p.get("nonce"), "Missing submission ID")
        if not any(x["nonce"] == p["nonce"] for x in d["cases"]):
            c = dict(
                id=uid("SA-"),
                nonce=p["nonce"],
                secret=secrets.token_hex(24),
                at=now(),
                payments=[],
                history=[],
                total=1,
            )
            zone = fill(d, c, p)
            c["wallet"] = chain("wallet")["address"]
            d["cases"].insert(0, c)
            if not c["flags"] and c["amount"] <= zone["auto"]:
                approve(c, zone)
                c["history"].append("Sandbox low-value rule applied")
            log(d, c["id"] + " · Request received")
    elif op != "state":
        c = next(x for x in d["cases"] if x["id"] == p["id"])
        zone = next(z for z in d["campaigns"] if z["name"] == c["zone"])
        status = c["status"]
        if op in ["approve", "decline", "evidence"]:
            check(status in ["Review", "Appeal", "Budget review"], "Already reviewed")
            if op == "approve":
                if c["flags"]:
                    check(note, "Record why the flagged evidence is acceptable")
                approve(c, zone, int(number(p["count"], 1, 3)))
            else:
                check(note, "A reason is required")
                c["status"] = "Declined" if op == "decline" else "Needs evidence"
        elif op == "correct":
            check(
                status in ["Declined", "Needs evidence", "Review", "Appeal"],
                "Case already approved",
            )
            fill(d, c, p)
            if status in ["Declined", "Appeal"]:
                c["status"] = "Appeal"
        elif op == "task":
            i = int(number(p["index"], 0, len(c["tasks"]) - 1))
            if i in c["done"]:
                c["done"].remove(i)
            else:
                c["done"].append(i)
        elif op == "next":
            check(status == "Scheduled", "Not scheduled")
            add_payment(c)
        elif op in ["success", "failure", "retry"]:
            item = c["payments"][-1]
            if op == "retry":
                check(status == "Failed", "Only confirmed failures can retry")
                chain("retry", item["key"], item["amount"])
                item["status"] = c["status"] = "Pending"
            else:
                check(status == "Pending", "Payment not pending")
                if op == "failure":
                    chain("failure", item["key"], item["amount"])
                    c["status"] = item["status"] = "Failed"
                else:
                    result = chain(
                        "pay", item["key"], item["amount"], ledger_receipt(item)
                    )
                    item.update(
                        status="Paid",
                        proof=result["proof"],
                        settlement=result.get("tx"),
                        confirmed=now(),
                    )
                    c["status"] = (
                        "Paid" if len(c["payments"]) >= c["total"] else "Scheduled"
                    )
                    c["due"] = now() + 604800
        else:
            raise HTTPException(400, "Unknown action")
        if op != "task":
            c["history"].append(op + (" · " + note if note else ""))
            log(d, c["id"] + " · " + op)
    save("app", d)
    for c in d["cases"]:
        c.pop("secret")
    return {**d, **chain("balance")}


@asynccontextmanager
async def lifespan(app):
    if hosted:
        yield
        return
    global node
    node = subprocess.Popen(
        ["node", "ledger.cjs"],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
    )
    chain("balance")
    try:
        yield
    finally:
        node.stdin.close()
        node.wait(timeout=10)


app = FastAPI(lifespan=lifespan, docs_url=None, redoc_url=None)
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["*.vercel.app", "testserver", "localhost", "127.0.0.1"]
    if hosted
    else ["127.0.0.1", "localhost", "testserver"],
)


@app.middleware("http")
async def guard(req: Request, next_call):
    from fastapi.responses import JSONResponse

    if req.method == "POST" and (
        req.headers.get("X-Sahaay") != "local"
        or int(req.headers.get("content-length", "0")) > 9000000
    ):
        return JSONResponse({"detail": "Invalid request or recording too large"}, 400)
    response = await next_call(req)
    if req.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "private, no-store"
    return response


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "ledger": "py-evm" if hosted else "ganache",
        "payments": "simulated",
    }


@app.get("/alerts")
def alerts():
    result = []
    ist = timezone(timedelta(hours=5, minutes=30))
    try:
        data = requests.get(
            "https://sachet.ndma.gov.in/cap_public_website/FetchAllAlertDetails",
            timeout=7,
        ).json()
        for item in data:
            try:
                start, end = [
                    int(
                        datetime.strptime(item[k], "%a %b %d %H:%M:%S IST %Y")
                        .replace(tzinfo=ist)
                        .timestamp()
                    )
                    for k in ["effective_start_time", "effective_end_time"]
                ]
                if start <= now() < end:
                    result.append(
                        dict(
                            start=start,
                            end=end,
                            area=item["area_description"],
                            kind=item["disaster_type"],
                            msg=item["warning_message"],
                            source=item["alert_source"],
                        )
                    )
            except (TypeError, KeyError, ValueError):
                continue
        return {"alerts": result, "time": now()}
    except Exception:
        return {"alerts": [], "error": "Feed unavailable. Check Sachet directly."}


@app.post("/api/{op}")
def api(op: str, p: dict, req: Request):
    if hosted and op not in {"voice", "draft"}:
        client = req.headers.get("X-Demo-Session", "")
        check(re.fullmatch(r"[0-9a-f-]{36}", client), "Missing session")
        with transaction(client):
            return dispatch(op, p)
    return dispatch(op, p)


def dispatch(op, p):
    try:
        if op == "draft":
            return draft(p["text"])
        if op == "voice":
            with tempfile.TemporaryDirectory() as tmp:
                path = Path(tmp) / "voice.wav"
                path.write_bytes(base64.b64decode(p["audio"]))
                lang = p["lang"]
                check(lang in ["hi", "en"], "Choose language")
                if hosted:
                    from cloud_voice import transcribe

                    return {"text": transcribe(path.read_bytes(), lang)}
                subprocess.run(
                    [
                        "voice/Release/whisper-cli.exe",
                        "-m",
                        "voice/tiny.bin",
                        "-f",
                        str(path),
                        "-l",
                        lang,
                        "-otxt",
                        "-t",
                        "4",
                    ],
                    capture_output=True,
                    timeout=90,
                    check=True,
                )
                return {
                    "text": Path(str(path) + ".txt").read_text(encoding="utf8").strip()
                }
        with lock:
            if op == "verify":
                c = next(x for x in get("app")["cases"] if x["id"] == p["id"])
                item = c["payments"][p["i"]]
                return chain(
                    "verify",
                    item["key"],
                    item["amount"],
                    p.get("receipt", ledger_receipt(item)),
                )
            return mutate(op, p)
    except HTTPException:
        raise
    except (StopIteration, KeyError, ValueError, IndexError, TypeError, cv.error):
        raise HTTPException(
            400, "Invalid fields or reference. Check the form and try again."
        )
    except (OSError, subprocess.SubprocessError):
        raise HTTPException(
            503, "Local service unavailable. Check the installation or type the report."
        )


if not hosted:
    app.mount("/", StaticFiles(directory="static", html=True))
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("SAHAAY_PORT", "8765")))
