"""Serve REDROCK locally. Only the selected static website tree is exposed."""
from argparse import ArgumentParser
import gzip
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
import os
from pathlib import Path
import shutil
from urllib.parse import urlsplit, unquote

BASE = Path(__file__).resolve().parents[1]
TYPES = {'.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
         '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2'}

def accepts_gzip(header):
    # An explicit gzip preference takes priority over the wildcard.
    wildcard = False
    for item in header.lower().split(','):
        coding, _, params = item.partition(';')
        try:
            allowed = not params or float(params.partition('=')[2]) > 0
        except ValueError:
            allowed = False
        if coding.strip() == 'gzip':
            return allowed
        if coding.strip() == '*':
            wildcard = allowed
    return wildcard


class Preview(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    timeout = 15

    def do_GET(self):
        self.serve(True)

    def do_HEAD(self):
        self.serve(False)

    def serve(self, send_body):
        if self.headers.get("Host", "").split(":")[0].lower() not in {"localhost", "127.0.0.1"}:
            self.send_error(403)
            return
        request = urlsplit(self.path)
        path = unquote(request.path)
        if any(ch in path for ch in ['\\', ':', '\x00']) or any(
                part.startswith('.') for part in path.split('/')):
            self.send_error(404)
            return
        if path in self.server.redirects:
            self.send_response(302)
            suffix = '?' + request.query if request.query else ''
            self.send_header('Location', self.server.redirects[path]+suffix)
            self.send_header('Content-Length', '0')
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            return
        root = self.server.root
        rel = path.strip('/')
        names = [rel, rel+'.html', rel+'/index.html'] if rel else ['index.html']
        for name in names:
            try:
                file = (root / name).resolve()
                if root not in file.parents or not file.is_file():
                    continue
                handle = file.open('rb')
            except (ValueError, OSError):
                continue
            with handle:
                mime = TYPES.get(file.suffix) or mimetypes.guess_type(file.name)[0] or 'application/octet-stream'
                if mime.startswith('text/'):
                    mime += '; charset=utf-8'
                stat = os.fstat(handle.fileno())
                compressible = file.suffix in {'.html', '.css', '.js', '.svg', '.xml', '.txt'}
                etag = f'W/"{stat.st_mtime_ns:x}-{stat.st_size:x}"'
                validators = self.headers.get('If-None-Match', '').split(',')
                cached = any(tag.strip() in (etag, '*') for tag in validators)
                self.send_response(304 if cached else 200)
                self.send_header('ETag', etag)
                self.send_header('Cache-Control', 'no-cache')
                if compressible:
                    self.send_header('Vary', 'Accept-Encoding')
                if cached:
                    self.end_headers()
                    return
                payload = None
                if compressible and stat.st_size >= 256 and accepts_gzip(self.headers.get('Accept-Encoding', '')):
                    payload = handle.read()
                    encoded = gzip.compress(payload, compresslevel=6, mtime=0)
                    if len(encoded) < len(payload):
                        payload = encoded
                        self.send_header('Content-Encoding', 'gzip')
                self.send_header('Content-Type', mime)
                self.send_header('X-Content-Type-Options', 'nosniff')
                self.send_header('Content-Length', str(len(payload) if payload is not None else stat.st_size))
                self.end_headers()
                if send_body:
                    try:
                        if payload is None:
                            shutil.copyfileobj(handle, self.wfile)
                        else:
                            self.wfile.write(payload)
                    except (BrokenPipeError, ConnectionResetError):
                        pass
            return
        self.send_error(404, "No matching local page")

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--release', action='store_true', help='Use the deployable dist folder')
    parser.add_argument('--port', type=int)
    args = parser.parse_args()
    root = (BASE / ('dist' if args.release else 'source/dist')).resolve()
    if not (root / 'index.html').is_file():
        parser.error(f'Missing index.html in {root}')
    redirects = {}
    for line in (root / '_redirects').read_text(encoding='utf-8').splitlines():
        items = line.split()
        if len(items)==3 and items[0].startswith('/') and items[1].startswith('/') and not items[1].startswith('//'):
            redirects[items[0]]=items[1]
    if args.release:
        redirects.update({'/en/':'/', '/en':'/', '/zh/':'/zh'})
    port = args.port if args.port is not None else (4174 if args.release else 4173)
    with ThreadingHTTPServer(('127.0.0.1', port), Preview) as server:
        server.root = root
        server.redirects = redirects
        base = 'http://127.0.0.1:'+str(server.server_port)
        print('REDROCK', 'release' if args.release else 'preview', flush=True)
        for target in (('/zh' if args.release else '/?lang=zh-CN'), '/dashboard', '/dashboard/purchase?tab=ai'):
            print(base+target, flush=True)
        print('Press Ctrl+C to stop.', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass

if __name__ == '__main__':
    main()
