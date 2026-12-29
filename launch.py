import subprocess
import sys
import time
import urllib.request
import webbrowser

URL = "http://127.0.0.1:8765/"


def ready():
    try:
        with urllib.request.urlopen(URL, timeout=1) as response:
            return b"Sahaay AI" in response.read()
    except OSError:
        return False


if ready():
    webbrowser.open(URL)
else:
    print(
        "Starting local Sahaay AI at " + URL + " Keep this window open during the demo."
    )
    p = subprocess.Popen([sys.executable, "app.py"])
    for i in range(100):
        if ready():
            webbrowser.open(URL)
            break
        if p.poll() != None:
            sys.exit(1)
        time.sleep(1)
    sys.exit(p.wait())
