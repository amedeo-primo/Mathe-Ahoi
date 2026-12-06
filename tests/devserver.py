#!/usr/bin/env python3
"""Lokaler Testserver: liefert dist/ aus und ahmt die beiden Supabase-Schnittstellen nach,
die die Seite benutzt (PostgREST /rest/v1/rpc/* und GoTrue /auth/v1/token).
Nur für Tests! Rollen, JWT-Claims und Request-Header werden wie bei PostgREST gesetzt,
damit RLS und die Sicherheitsfunktionen in der echten Datenbank geprüft werden.

  python3 tests/devserver.py 8787 "postgresql://postgres@/insel?host=/tmp&port=54329"
Lehrpersonen für Tests:  lehrer-a@test.ch / lehrer-b@test.ch, Passwort: test1234
"""
import base64, hashlib, hmac, json, os, sys, time, uuid
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import psycopg

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8787
DSN = sys.argv[2] if len(sys.argv) > 2 else "postgresql://postgres@/insel?host=/tmp&port=54329"
DIST = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'dist')
SECRET = b'test-secret'
TEACHERS = {'lehrer-a@test.ch': '11111111-1111-1111-1111-111111111111',
            'lehrer-b@test.ch': '22222222-2222-2222-2222-222222222222'}
ANON = 'test-anon-key'
DOWN = {'flag': False}

def b64(b): return base64.urlsafe_b64encode(b).rstrip(b'=').decode()
def jwt(claims):
    h = b64(json.dumps({'alg': 'HS256', 'typ': 'JWT'}).encode()); p = b64(json.dumps(claims).encode())
    s = b64(hmac.new(SECRET, f'{h}.{p}'.encode(), hashlib.sha256).digest()); return f'{h}.{p}.{s}'
def verify(tok):
    try:
        h, p, s = tok.split('.')
        if not hmac.compare_digest(b64(hmac.new(SECRET, f'{h}.{p}'.encode(), hashlib.sha256).digest()), s): return None
        c = json.loads(base64.urlsafe_b64decode(p + '==')); return c if c.get('exp', 0) > time.time() else None
    except Exception: return None

class H(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=DIST, **k)
    def log_message(self, *a): pass
    def cors(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Headers', 'authorization, apikey, content-type')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()
    def reply(self, code, obj):
        body = json.dumps(obj).encode(); self.send_response(code); self.cors()
        self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(body)))
        self.end_headers(); self.wfile.write(body)
    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0); body = json.loads(self.rfile.read(n) or b'{}')
        if self.path == '/__down':
            DOWN['flag'] = bool(body.get('down')); return self.reply(200, DOWN)
        if DOWN['flag']: return self.reply(503, {'message': 'paused'})
        if self.path.startswith('/auth/v1/token'):
            if 'grant_type=refresh_token' in self.path:
                c = verify(body.get('refresh_token', ''))
                if not c: return self.reply(400, {'error_description': 'Invalid Refresh Token'})
                email = c['email']
            else:
                email = body.get('email', '').lower()
                if email not in TEACHERS or body.get('password') != 'test1234':
                    return self.reply(400, {'error_description': 'Invalid login credentials'})
            sub = TEACHERS[email]; now = int(time.time())
            return self.reply(200, {'access_token': jwt({'sub': sub, 'role': 'authenticated', 'email': email, 'exp': now + 3600}),
                                    'refresh_token': jwt({'sub': sub, 'email': email, 'exp': now + 86400 * 30}),
                                    'expires_in': 3600, 'user': {'id': sub, 'email': email}})
        if self.path.startswith('/auth/v1/logout'): return self.reply(204, {})
        if not self.path.startswith('/rest/v1/rpc/'): return self.reply(404, {'message': 'not found'})
        if self.headers.get('apikey') != ANON: return self.reply(401, {'message': 'Invalid API key'})
        fn = self.path.rsplit('/', 1)[1]
        tok = (self.headers.get('Authorization') or '').replace('Bearer ', '')
        role, claims = 'anon', {}
        if tok and tok != ANON:
            c = verify(tok)
            if not c: return self.reply(401, {'message': 'JWT expired', 'code': 'PGRST301'})
            role, claims = c.get('role', 'anon'), c
        hdrs = {k.lower(): v for k, v in self.headers.items()}
        hdrs.setdefault('x-forwarded-for', self.client_address[0])
        try:
            with psycopg.connect(DSN, autocommit=False) as cn:
                cn.execute("select set_config('request.jwt.claims', %s, true), set_config('request.headers', %s, true)",
                           (json.dumps(claims), json.dumps(hdrs)))
                cn.execute(f'set local role {role}')
                if not fn.replace('_', '').isalnum(): raise ValueError('name')
                args = ','.join(f'{k} => %s' for k in body)
                vals = [json.dumps(v) if isinstance(v, (dict, list)) else v for v in body.values()]
                r = cn.execute(f'select public.{fn}({args})', vals).fetchone()[0]
                cn.commit()
            return self.reply(200, r)
        except psycopg.errors.InsufficientPrivilege as e:
            return self.reply(401 if role == 'anon' else 403, {'code': '42501', 'message': str(e).split('\n')[0]})
        except psycopg.Error as e:
            return self.reply(400, {'code': e.sqlstate, 'message': (e.diag.message_primary or str(e))})

if __name__ == '__main__':
    print(f'Testserver auf http://localhost:{PORT}  (dist: {DIST})')
    ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
