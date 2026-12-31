from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlsplit
import re
class Preview(SimpleHTTPRequestHandler):
    def list_directory(self,path):
        self.send_error(404)
    def end_headers(self):
        immutable=re.fullmatch(r'/[0-9a-f]{64}\.[a-z]+',urlsplit(self.path).path)
        self.send_header('Cache-Control','private, max-age=31536000, immutable' if immutable else 'no-store')
        self.send_header('X-Robots-Tag','noindex, nofollow')
        super().end_headers()
ThreadingHTTPServer(('0.0.0.0',3000),partial(Preview,directory='.dam2/public')).serve_forever()
