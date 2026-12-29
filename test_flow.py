"""Run against a fresh test server only. Never connects to a payment network."""

import base64
import secrets

import cv2
import numpy as np
import requests

url = "http://127.0.0.1:8766/api/"


def post(op, fail=False, **kw):
    r = requests.post(url + op, json=kw, headers={"X-Sahaay": "local"}, timeout=30)
    assert r.status_code == (400 if fail else 200), (op, r.status_code, r.text[:150])
    return r.json()


def run():
    n = secrets.token_hex(4)
    base = dict(
        name="Sample",
        nonce=n,
        text="shop owner",
        topic="Shop",
        upi=n + "@demo",
        zone="Punjab floods",
        lat=18,
        lon=77,
        amount=3000,
    )
    d = post("create", **base)
    c = d["cases"][0]
    k = c["id"]
    budget = d["budget"]
    assert c["flags"] and len(post("create", **base)["cases"]) == len(d["cases"])
    post("evidence", id=k, note="Request a visit")
    post("correct", **base, id=k)
    post("decline", id=k, note="Request more proof")
    assert post("correct", **base, id=k)["cases"][0]["status"] == "Appeal"
    post("approve", id=k, count=2, note="Site visit")
    post("approve", True, id=k, count=2)
    post("retry", True, id=k)
    post("failure", id=k)
    post("retry", id=k)
    post("success", id=k)
    post("success", True, id=k)
    post("next", id=k)
    d = post("success", id=k)
    assert d["budget"] == budget - 6000 and d["cases"][0]["status"] == "Paid"
    assert (
        post("verify", id=k, i=0)["valid"]
        and not post("verify", id=k, i=0, receipt="wrong")["valid"]
    )
    print(
        "PASS appeal, evidence, duplicate prevention, retry, schedule, budget and receipt comparison"
    )
    assert post("draft", text="my shop lost stock and invoices")["topic"] == "Shop"
    assert post("ticket", note="payment pending")["tickets"][0]["topic"] == "Payments"
    post(
        "campaign",
        name=n,
        lat=22,
        lon=77,
        auto=1500,
        limit=3000,
        hours=12,
        radius=30,
        note="training",
    )
    base.update(
        nonce=n + "a",
        zone=n,
        lat=22,
        amount=1000,
        upi=n + "a@demo",
        photo="data:image/jpeg;base64,"
        + base64.b64encode(
            cv2.imencode(
                ".jpg",
                np.random.default_rng().integers(0, 256, (480, 600), dtype="uint8"),
            )[1]
        ).decode(),
    )
    d = post("create", **base)
    assert d["cases"][0]["status"] == "Pending", d["cases"][0]["flags"]
    print("PASS ticket routing, automatic reservation and wallet creation")


if __name__ == "__main__":
    run()
