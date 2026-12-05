"""launcher.py — Start the app and open it in the browser. Run: python -m src.launcher.

Used by the desktop shortcut. It runs without a console window (pythonw), so when there is no console
the output goes to data/app.log instead.
"""

import os
import socket
import sys
import threading
import time
import urllib.request
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOST = "127.0.0.1"
PORT = int(os.environ.get("PLONKME_PORT", "8000"))
URL = f"http://{HOST}:{PORT}"
WAIT_S = 180


def _log_to_file() -> None:
    """Pythonw has no stdout / stderr: give the loggers a file to write to."""
    if sys.stdout is not None and sys.stderr is not None:
        return
    log = ROOT / "data" / "app.log"
    log.parent.mkdir(parents=True, exist_ok=True)
    stream = log.open("a", encoding="utf-8", buffering=1)
    sys.stdout = sys.stderr = stream


def _running() -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex((HOST, PORT)) == 0


def _open_when_up() -> None:
    deadline = time.time() + WAIT_S
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(f"{URL}/api/health", timeout=2) as r:
                if r.status == 200:
                    webbrowser.open(URL)
                    return
        except OSError:
            time.sleep(0.5)


def main() -> None:
    os.chdir(ROOT)
    sys.path.insert(0, str(ROOT))
    _log_to_file()
    if _running():  # already open: just show it
        webbrowser.open(URL)
        return
    threading.Thread(target=_open_when_up, daemon=True).start()
    import uvicorn

    uvicorn.run("src.api.app:app", host=HOST, port=PORT, log_level="info")


if __name__ == "__main__":
    main()
