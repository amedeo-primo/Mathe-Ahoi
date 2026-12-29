#!/usr/bin/env python3
"""Baut die Webseite nach dist/.

  python3 build.py                    # nur lokal (ohne Server, wie früher)
  SUPABASE_URL=https://xyz.supabase.co SUPABASE_ANON_KEY=eyJ... python3 build.py

Die anon-Schlüssel ist öffentlich (sie steht in jeder Webseite, die Supabase nutzt).
Ein service_role-Schlüssel wird nie gebraucht und darf hier nie stehen.
"""
import base64, json, os, re, shutil, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, DIST = os.path.join(ROOT, 'src'), os.path.join(ROOT, 'dist')

def sounds_js():
    """Geräusche (CC0, siehe src/game/sounds/CREDITS.txt) als data-URIs, damit nichts von aussen geladen wird."""
    import base64, glob
    d = {}
    for f in sorted(glob.glob(os.path.join(SRC, 'game', 'sounds', '*.mp3'))):
        d[os.path.splitext(os.path.basename(f))[0]] = 'data:audio/mpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
    return 'const SFXDATA=' + json.dumps(d) + ';\n'

def read(*p):
    with open(os.path.join(SRC, *p), encoding='utf-8') as f:
        return f.read()

def fonts_css():
    faces = [('400', 'normal'), ('400', 'italic'), ('600', 'normal'), ('600', 'italic')]
    css = []
    for w, st in faces:
        for sub, rng in (('latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'),
                         ('latin-ext', 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF')):
            fn = f'stix-two-text-{sub}-{w}-{st}.woff2'
            data = base64.b64encode(open(os.path.join(SRC, 'fonts', fn), 'rb').read()).decode()
            css.append(f'@font-face{{font-family:"STIX Two Text";font-style:{st};font-weight:{w};font-display:swap;'
                       f'src:url(data:font/woff2;base64,{data}) format("woff2");unicode-range:{rng}}}')
    # Handschrift für Knochen-Bens Zettel (Homemade Apple, Apache 2.0)
    hd = base64.b64encode(open(os.path.join(SRC, 'fonts', 'homemade-apple-latin-400-normal.woff2'), 'rb').read()).decode()
    css.append(f'@font-face{{font-family:"Homemade Apple";font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{hd}) format("woff2")}}')
    return '<style>' + ''.join(css) + '</style>'

def main():
    url = os.environ.get('SUPABASE_URL', '').strip().rstrip('/')
    anon = os.environ.get('SUPABASE_ANON_KEY', '').strip()
    rest = os.environ.get('REST_URL', '').strip()        # nur für Tests mit eigenem PostgREST
    authu = os.environ.get('AUTH_URL', '').strip()
    if 'service_role' in anon:
        sys.exit('Fehler: Das ist der service_role-Schlüssel. Nur den anon-Schlüssel verwenden!')
    cfg = {'url': url, 'anon': anon}
    if rest: cfg['rest'] = rest
    if authu: cfg['auth'] = authu
    config = json.dumps(cfg)
    i18n = json.dumps(json.loads(read('i18n.json')), ensure_ascii=False, separators=(',', ':'))
    fonts = fonts_css()

    game = (read('game', 'template.html')
            .replace('{{FONTS}}', fonts)
            .replace('{{STYLE}}', read('game', 'style.html'))
            .replace('{{AVATAR}}', read('game', 'avatar.js'))
            .replace('{{CONFIG}}', config)
            .replace('{{I18N}}', i18n)
            .replace('{{SLOT}}', sounds_js() + read('game', 'slot.js') + '\n' + read('game', 'barbier.js') + '\n' + read('game', 'npc_anim.js') + '\n' + read('game', 'kerker.js') + '\n' + read('game', 'zelle.js') + '\n' + read('game', 'flucht.js') + '\n' + read('game', 'irrgang.js') + '\n' + read('game', 'irrgang2.js') + '\n' + read('game', 'irrgang3.js') + '\n' + read('game', 'irrgang3_obj.js') + '\n' + read('game', 'irrgang_ep.js') + '\n' + read('game', 'kirche.js') + '\n' + read('game', 'vektor_proto.js') + '\n' + read('game', 'kanonefx.js') + '\n' + read('game', 'testlauf.js'))
            .replace('{{ONLINE}}', read('net.js') + '\n' + read('game', 'online.js')))
    left = re.findall(r'\{\{[A-Z0-9_]+\}\}', game)
    if left:
        sys.exit('Platzhalter nicht ersetzt: ' + ', '.join(left))

    if os.path.exists(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)
    with open(os.path.join(DIST, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(game)
    for page in ('lehrer.html', 'datenschutz.html'):
        p = os.path.join(SRC, page)
        if os.path.exists(p):
            html = (read(page).replace('{{FONTS}}', fonts).replace('{{CONFIG}}', config)
                    .replace('{{NET}}', read('net.js')))
            with open(os.path.join(DIST, page), 'w', encoding='utf-8') as f:
                f.write(html)
    open(os.path.join(DIST, '.nojekyll'), 'w').close()
    # Grenzwert-Puzzle (eigenständige Unterrichts-App, nutzt nur Realtime-Broadcast, keine Tabellen)
    pz = os.path.join(SRC, 'puzzle')
    if os.path.isdir(pz):
        out = os.path.join(DIST, 'grenzwert-puzzle')
        shutil.copytree(pz, out)
        with open(os.path.join(out, 'index.html'), encoding='utf-8') as f:
            html = f.read().replace('{{CONFIG}}', config)
        with open(os.path.join(out, 'index.html'), 'w', encoding='utf-8') as f:
            f.write(html)
    shutil.copy(os.path.join(SRC, 'fonts', 'STIX-OFL-LICENSE.txt'), DIST)
    shutil.copy(os.path.join(SRC, 'fonts', 'HomemadeApple-Apache-LICENSE.txt'), DIST)
    mode = 'online (' + (rest or url) + ')' if (url or rest) else 'nur lokal'
    print(f'dist/ gebaut: {mode}, index.html {len(game)//1024} KB')

if __name__ == '__main__':
    main()
