"""Check the bytes delivered to browsers by both local preview modes."""
import gzip
from http.client import HTTPConnection
from http.server import ThreadingHTTPServer
from threading import Thread
import unittest
from urllib.parse import quote

from preview import BASE, Preview


class QuietPreview(Preview):
    def log_message(self, *args):
        pass


class DeliveryTest(unittest.TestCase):
    def setUp(self):
        self.server = ThreadingHTTPServer(('127.0.0.1', 0), QuietPreview)
        self.server.root = BASE / 'source/dist'
        self.server.redirects = {}
        thread = Thread(target=self.server.serve_forever, args=(0.05,), daemon=True)
        thread.start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)
        self.client = HTTPConnection(*self.server.server_address, timeout=10)
        self.addCleanup(self.client.close)

    def fetch(self, path, encoding='gzip', method='GET', **headers):
        self.client.request(method, path, headers={'Accept-Encoding': encoding, **headers})
        response = self.client.getresponse()
        return response, response.read()

    def test_static_code_round_trip(self):
        for directory in ('source/dist', 'dist'):
            self.server.root = root = BASE / directory
            raw = sent = count = 0
            for file in root.rglob('*'):
                if file.suffix not in {'.html', '.js', '.css'}:
                    continue
                path = '/' + quote(file.relative_to(root).as_posix())
                response, payload = self.fetch(path)
                self.assertEqual(response.status, 200, path)
                self.assertEqual(response.getheader('Vary'), 'Accept-Encoding', path)
                self.assertEqual(len(payload), int(response.getheader('Content-Length')), path)
                data = gzip.decompress(payload) if response.getheader('Content-Encoding') else payload
                self.assertEqual(data, file.read_bytes(), path)
                raw += len(data)
                sent += len(payload)
                count += 1
            self.assertLessEqual(sent, raw / 2)
            print(f'{directory}: {count} files, {raw:,} -> {sent:,} bytes ({1 - sent/raw:.1%} saved)')

    def test_negotiation_and_cache(self):
        path = '/dashboard/purchase?tab=ai'
        response, data = self.fetch(path, 'br, gzip')
        self.assertEqual(response.getheader('Content-Encoding'), 'gzip')
        head, empty = self.fetch(path, method='HEAD')
        self.assertEqual(empty, b'')
        self.assertEqual(head.getheader('Content-Length'), str(len(data)))
        self.assertEqual(head.getheader('Content-Encoding'), 'gzip')
        for encoding in ('identity', 'br', 'gzip;q=0, *;q=1'):
            plain, body = self.fetch(path, encoding)
            self.assertIsNone(plain.getheader('Content-Encoding'))
            self.assertEqual(body, gzip.decompress(data))
        etag = response.getheader('ETag')
        self.assertTrue(etag)
        cached, empty = self.fetch(path, **{'If-None-Match': etag})
        self.assertEqual((cached.status, empty), (304, b''))
        fresh, body = self.fetch(path, **{'If-None-Match': '"old"'})
        self.assertEqual((fresh.status, body), (200, data))
        image, body = self.fetch('/assets/logo.jpg')
        self.assertIsNone(image.getheader('Content-Encoding'))
        self.assertEqual(body, (self.server.root / 'assets/logo.jpg').read_bytes())


if __name__ == '__main__':
    unittest.main()
