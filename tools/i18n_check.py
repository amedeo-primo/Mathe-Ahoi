#!/usr/bin/env python3
"""Listet Texte, die in src/i18n.json noch keine Übersetzung (EN, IT) haben.
Schlüssel = deutscher Text; ${...} wird zu {0}, {1}, ...  Aufruf: python3 tools/i18n_check.py"""
import json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def keys_in(js):
    out, i = [], 0
    while True:
        i = js.find('_`', i)
        if i < 0: return out
        if i > 0 and (js[i-1].isalnum() or js[i-1] in '_$'): i += 2; continue
        j, k, depth, n, parts = i + 2, '', 0, 0, ''
        buf = ''
        while j < len(js):
            c = js[j]
            if depth == 0 and c == '`': break
            if depth == 0 and js.startswith('${', j):
                depth = 1; buf += '{%d}' % n; n += 1; j += 2; continue
            if depth > 0:
                if c == '{': depth += 1
                elif c == '}': depth -= 1
                elif c == '`':  # verschachteltes Template überspringen
                    m = j + 1
                    while m < len(js) and js[m] != '`': m += 1
                    j = m
                j += 1; continue
            if c == '\\': buf += js[j+1]; j += 2; continue
            buf += c; j += 1
        out.append(buf); i = j + 1

def main():
    d = json.load(open(os.path.join(ROOT, 'src', 'i18n.json'), encoding='utf-8'))
    files = ['src/game/template.html', 'src/game/online.js', 'src/game/avatar.js', 'src/game/slot.js', 'src/game/barbier.js', 'src/game/npc_anim.js', 'src/game/kerker.js', 'src/game/zelle.js', 'src/game/flucht.js', 'src/game/irrgang.js', 'src/game/irrgang2.js', 'src/game/irrgang3.js', 'src/game/irrgang_ep.js', 'src/game/kirche.js', 'src/game/vektor_proto.js']
    miss = []
    for f in files:
        s = open(os.path.join(ROOT, f), encoding='utf-8').read()
        ks = keys_in(s) + re.findall(r'data-i="([^"]+)"', s) + [m.split('|', 1)[1] for m in re.findall(r'data-ia="([^"]+)"', s)]
        for k in ks:
            if k not in d and k.strip() and not re.fullmatch(r'[\s{}0-9·:|.,()+\-]*', k) and k not in miss:
                miss.append(k)
    for k in miss: print(repr(k))
    print(f'{len(miss)} fehlende Übersetzungen', file=sys.stderr)
    sys.exit(1 if miss else 0)

if __name__ == '__main__':
    main()
