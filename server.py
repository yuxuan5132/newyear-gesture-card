# -*- coding: utf-8 -*-
"""Local CORS server for the gesture card. Python 3.8+ standard library only."""
import argparse
import socket
import sys
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent


class CorsHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Cross-Origin-Resource-Policy", "cross-origin")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        print("[serve] " + (fmt % args), flush=True)


def pick_port(start, host):
    for port in range(start, start + 40):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.settimeout(0.2)
            if s.connect_ex((host, port)) != 0:
                return port
    raise RuntimeError("No free port found from %d" % start)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8001)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--open", default="index.html", help="relative page filename to open")
    args = ap.parse_args()

    port = pick_port(args.port, args.host)
    url = "http://%s:%d/" % (args.host, port)
    print("READY " + url, flush=True)
    if args.open:
        page = url + quote(args.open)
        print("OPEN " + page, flush=True)
        webbrowser.open(page)

    handler = partial(CorsHandler, directory=str(ROOT))
    ThreadingHTTPServer((args.host, port), handler).serve_forever()


if __name__ == "__main__":
    main()
