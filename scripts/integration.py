"""Exercise the full desktop API on an ephemeral loopback port and empty state."""

import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import test_flow


def run():
    with tempfile.TemporaryDirectory() as folder:
        for file in [
            "app.py",
            "topics.py",
            "ledger.cjs",
            "mock-bank.cjs",
            "Relief.sol",
        ]:
            shutil.copy(ROOT / file, folder)
        shutil.copytree(ROOT / "static", Path(folder) / "static")
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        env = dict(
            os.environ,
            SAHAAY_PORT=str(port),
            NODE_PATH=str(ROOT / "node_modules"),
            SAHAAY_HOSTED="0",
        )
        test_flow.url = f"http://127.0.0.1:{port}/api/"
        server = subprocess.Popen([sys.executable, "app.py"], cwd=folder, env=env)
        try:
            for _ in range(120):
                if server.poll() is not None:
                    raise RuntimeError("Server failed to start")
                try:
                    with urllib.request.urlopen(
                        test_flow.url + "health", timeout=1
                    ) as response:
                        assert b"ganache" in response.read()
                    break
                except OSError:
                    time.sleep(0.5)
            else:
                raise TimeoutError("Test server did not start")
            test_flow.run()
        finally:
            server.terminate()
            server.wait(timeout=15)
            if os.name == "nt":
                time.sleep(1)


if __name__ == "__main__":
    run()
