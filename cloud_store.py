"""Private per-browser demo snapshots. A contested write must fail, never overwrite."""

import gzip
import hashlib
import json
from contextlib import contextmanager
from contextvars import ContextVar
from copy import deepcopy
from fastapi import HTTPException
from vercel.blob import sync as blob
from cloud_ledger import Ledger

current = ContextVar("case_session")


class Session:
    def __init__(self, data):
        self.data = data
        self.ledger = Ledger(data.setdefault("journal", []))

    def get(self, key, default):
        return deepcopy(self.data.get(key, default))

    def save(self, key, value):
        self.data[key] = deepcopy(value)


@contextmanager
def transaction(client):
    prefix = "demo/v1/" + hashlib.sha256(client.encode()).hexdigest() + "/"
    previous = max((b.pathname for b in blob.query_blobs(prefix=prefix)), default=None)
    revision = int(previous.split("/")[-1]) if previous else 0
    raw = (
        gzip.decompress(blob.get_blob(previous, access="private").body)
        if previous
        else b"{}"
    )
    session = Session(json.loads(raw))
    token = current.set(session)
    try:
        yield
        updated = json.dumps(
            session.data, separators=(",", ":"), ensure_ascii=False
        ).encode()
        if len(updated) > 3900000:
            raise HTTPException(413, "Demo storage full. Try a smaller photo.")
        if updated != raw:
            try:
                blob.put_blob(
                    prefix + f"{revision + 1:012d}",
                    gzip.compress(updated),
                    access="private",
                    allow_overwrite=False,
                )
            except blob.BlobError as exc:
                raise HTTPException(
                    409, "Could not save. Refresh before retrying."
                ) from exc
            if previous:
                try:
                    blob.delete_blob(previous)
                except blob.BlobError:
                    pass
    finally:
        current.reset(token)
