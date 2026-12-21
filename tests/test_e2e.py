"""End-to-End-Test im Browser gegen tests/devserver.py (echte Datenbank, echte Regeln).
Voraussetzung: dist/ mit REST_URL/AUTH_URL auf den Testserver gebaut, Server läuft auf :8787.
  python3 tests/test_e2e.py [/pfad/zu/chrome]
"""
import json, sys, urllib.request
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:8787'
CHROME = sys.argv[1] if len(sys.argv) > 1 else '/usr/bin/google-chrome'
n = 0
def check(c, m):
    global n
    if not c: raise SystemExit('FAIL: ' + m)
    n += 1; print('ok  ', m)
def go(pg):
    pg.click('#lgGo')
    pg.wait_for_function("!$('loginOv').classList.contains('show') || ($('lgErr').textContent && !/Verbinde/.test($('lgErr').textContent))")
    pg.wait_for_timeout(250)
def down(flag):
    urllib.request.urlopen(urllib.request.Request(BASE + '/__down', data=json.dumps({'down': flag}).encode(), method='POST')).read()

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME)
    errs = []
    def page(ctx):
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); return pg

    # ---------- Lehrperson A legt zwei Klassen an ----------
    tA = b.new_context(); la = page(tA)
    la.goto(BASE + '/lehrer.html'); la.fill('#em', 'lehrer-a@test.ch'); la.fill('#pw', 'falsch'); la.click('#fLogin button.main')
    la.wait_for_timeout(400); check('falsch' in la.inner_text('#lErr'), 'Lehrer-Login mit falschem Passwort abgelehnt')
    la.fill('#pw', 'test1234'); la.click('#fLogin button.main'); la.wait_for_selector('#vHome:not(.hide)')
    for nm in ('4c Test', '4d Test'):
        la.fill('#newName', nm); la.click('#fNew button'); la.wait_for_timeout(400)
    rows = la.locator('#tClasses tr'); check(rows.count() == 2, 'Lehrperson A: zwei Klassen erstellt')
    code = la.locator('#tClasses tr', has_text='4c Test').locator('.code').inner_text().strip()
    code2 = la.locator('#tClasses tr', has_text='4d Test').locator('.code').inner_text().strip()

    # ---------- Gerät 1: Schüler mit altem lokalen Spielstand ----------
    d1 = b.new_context(); g1 = page(d1)
    g1.goto(BASE + '/')
    g1.evaluate("localStorage.setItem('pinsel',JSON.stringify({cur:'Alt',p:{Alt:{t:44,eq:{},inv:{},score:13,isl:{jo:5,fernrohr:true}}}}));localStorage.setItem('pinsel_lang','de')")
    g1.reload(); g1.wait_for_load_state('networkidle'); g1.wait_for_timeout(600); g1.click('#inGo'); g1.wait_for_selector('#loginOv.show')
    check('erfundenen Namen' in g1.inner_text('#loginOv'), 'Hinweis «erfundener Name» im Login')
    g1.fill('#lgCode', 'ABCDEF'); g1.fill('#lgName', 'Kapitän Blau'); g1.fill('#lgPin', '1234'); go(g1)
    check('gibt es nicht' in g1.inner_text('#lgErr'), '(b) falscher Klassencode: kein Zugang')
    g1.fill('#lgCode', code.lower()); g1.fill('#lgPin', '1234'); go(g1)
    check(not g1.is_visible('#loginOv'), 'erster Login erstellt Profil')
    check(g1.is_visible('#impOv'), 'alter lokaler Spielstand wird zum Import angeboten')
    g1.click('#impList button[data-n="Alt"]'); g1.wait_for_timeout(300)
    g1.keyboard.press('Escape'); g1.evaluate("document.querySelectorAll('.ov.show').forEach(o=>o.classList.remove('show'))")
    check(g1.evaluate('P().t') == 44 and g1.evaluate('S().jo') == 5, 'Import übernommen (44 Dublonen, Kapitel 1)')
    g1.evaluate("P().t+=1;stat('mara',true);save()"); g1.wait_for_timeout(3500)
    check(g1.evaluate("JSON.parse(localStorage.getItem('pinsel_online')).dirty") is False, 'Fortschritt automatisch an Server gesendet')

    # ---------- Gerät 2: gleicher Name + PIN ----------
    d2 = b.new_context(); g2 = page(d2)
    g2.goto(BASE + '/'); g2.evaluate("localStorage.setItem('pinsel_lang','de')"); g2.reload(); g2.wait_for_load_state('networkidle'); g2.wait_for_timeout(600); g2.click('#inGo')
    g2.fill('#lgCode', code); g2.fill('#lgName', 'kapitän blau'); g2.fill('#lgPin', '1234'); go(g2)
    check(g2.evaluate('P().t') == 45 and g2.evaluate('S().jo') == 5, '(c) Fortschritt auf zweitem Gerät vorhanden')
    g2.reload(); g2.wait_for_load_state('networkidle'); g2.wait_for_timeout(600)
    check(not g2.is_visible('#loginOv') and g2.evaluate('P().t') == 45, 'Sitzung bleibt nach Neuladen offen')

    # ---------- anderer Schüler, (a) und (e) ----------
    d3 = b.new_context(); g3 = page(d3)
    g3.goto(BASE + '/'); g3.evaluate("localStorage.setItem('pinsel_lang','de')"); g3.reload(); g3.wait_for_load_state('networkidle'); g3.wait_for_timeout(600); g3.click('#inGo')
    g3.fill('#lgCode', code); g3.fill('#lgName', 'Möwe'); g3.fill('#lgPin', '4321'); go(g3)
    check(g3.evaluate('P().t') == g3.evaluate('START'), '(a) zweiter Schüler startet mit eigenem, leerem Profil')
    tok = g3.evaluate("JSON.parse(localStorage.getItem('pinsel_online')).token")
    st = g3.evaluate("""async()=>{const r=await fetch(NET.rest+'/rpc/t_students',{method:'POST',headers:authHeaders(),body:JSON.stringify({p_class:'00000000-0000-0000-0000-000000000000'})});return r.status}""")
    check(st in (401, 403), '(a) Schüler kann Lehrerfunktionen nicht aufrufen')
    g3.click('#shopClose'); g3.evaluate("$('who').click()"); g3.wait_for_timeout(500)
    check(g3.is_visible('#loginOv') and g3.evaluate("localStorage.getItem('pinsel_online')") is None, 'Abmelden löscht die Sitzung auf dem Gerät')
    for i in range(5):
        g3.fill('#lgCode', code); g3.fill('#lgName', 'Kapitän Blau'); g3.fill('#lgPin', '0000'); go(g3)
    check('gesperrt' in g3.inner_text('#lgErr'), '(e) nach 5 falschen PINs gesperrt (Meldung im Spiel)')

    # ---------- Server pausiert: Spielen geht weiter, später wird übertragen ----------
    down(True)
    g1.evaluate('P().t+=5;save()'); g1.wait_for_timeout(3500)
    check(g1.is_visible('#netBan') and 'antwortet' in g1.inner_text('#netBan'), 'Hinweis im Spiel, wenn der Server nicht antwortet')
    la.goto(BASE + '/lehrer.html'); la.wait_for_timeout(800)
    check(la.is_visible('#ban') and 'Resume project' in la.inner_text('#ban'), 'Hinweis mit Anleitung im Lehrerbereich')
    down(False)
    g1.evaluate("dispatchEvent(new Event('online'))"); g1.wait_for_timeout(1500)
    check(g1.evaluate("JSON.parse(localStorage.getItem('pinsel_online')).dirty") is False and not g1.is_visible('#netBan'),
          'nach Rückkehr des Servers automatisch synchronisiert')

    # ---------- Lehrperson A: Übersicht, Entsperren, CSV ----------
    la.reload(); la.wait_for_selector('#vHome:not(.hide)')
    la.locator('#tClasses tr', has_text='4c Test').locator('[data-a=open]').click(); la.wait_for_timeout(600)
    txt = la.inner_text('#tStudents')
    check('Kapitän Blau' in txt and 'Möwe' in txt and '50' in txt, 'Lehrperson sieht Profile mit Dublonen')
    check('gesperrt' in txt, 'gesperrtes Profil ist markiert')
    with la.expect_download() as dl: la.click('#csv')
    csv = open(dl.value.path(), encoding='utf-8-sig').read()
    check(csv.startswith('"Pseudonym"') and 'Kapitän Blau' in csv, 'CSV-Export')
    la.locator('#tStudents tr', has_text='Kapitän Blau').locator('[data-a=reset_pin]').click()
    la.fill('#dIn', '7777'); la.click('#dOk'); la.wait_for_selector('#msg.show'); la.wait_for_timeout(300)
    d4 = b.new_context(); g4 = page(d4)
    g4.goto(BASE + '/'); g4.evaluate("localStorage.setItem('pinsel_lang','de')"); g4.reload(); g4.wait_for_load_state('networkidle'); g4.wait_for_timeout(600); g4.click('#inGo')
    g4.fill('#lgCode', code); g4.fill('#lgName', 'Kapitän Blau'); g4.fill('#lgPin', '7777'); go(g4)
    check(not g4.is_visible('#loginOv') and g4.evaluate('P().t') == 50, 'neuer PIN der Lehrperson funktioniert, Sperre aufgehoben')
    g2.evaluate('P().t+=1;save()'); g2.wait_for_timeout(3500)
    check(g2.is_visible('#loginOv'), 'nach PIN-Reset werden alte Geräte abgemeldet')

    # ---------- (d) Lehrperson B sieht nichts von A ----------
    tB = b.new_context(); lb = page(tB)
    lb.goto(BASE + '/lehrer.html'); lb.fill('#em', 'lehrer-b@test.ch'); lb.fill('#pw', 'test1234'); lb.click('#fLogin button.main')
    lb.wait_for_selector('#vHome:not(.hide)'); lb.wait_for_timeout(400)
    check('4c Test' not in lb.inner_text('#tClasses') and 'Noch keine Klasse' in lb.inner_text('#tClasses'), '(d) Lehrperson B sieht die Klassen von A nicht')

    # ---------- Archivieren und Löschen ----------
    la.click('#back'); la.wait_for_timeout(400)
    la.locator('#tClasses tr', has_text='4d Test').locator('[data-a=archive]').click(); la.click('#dOk'); la.wait_for_timeout(500)
    check('archiviert' in la.locator('#tClasses tr', has_text='4d Test').inner_text(), 'Klasse archiviert, Löschdatum sichtbar')
    la.locator('#tClasses tr', has_text='4c Test').locator('[data-a=delete]').click(); la.fill('#dIn', '4c Test'); la.click('#dOk'); la.wait_for_timeout(600)
    check('4c Test' not in la.inner_text('#tClasses'), 'Klasse mit allen Profilen sofort gelöscht')
    g4.evaluate('P().t+=1;save()'); g4.wait_for_timeout(3500)
    check(g4.is_visible('#loginOv'), 'Geräte einer gelöschten Klasse werden abgemeldet')

    # ---------- Datenschutzseite, keine externen Anfragen ----------
    ext = []
    d5 = b.new_context(); g5 = page(d5)
    g5.on('request', lambda r: ext.append(r.url) if not r.url.startswith((BASE, 'data:', 'blob:')) else None)
    g5.goto(BASE + '/datenschutz.html?lang=it'); check('Zurigo' in g5.inner_text('body'), 'Datenschutzseite (IT) nennt Zürich')
    g5.goto(BASE + '/'); g5.wait_for_timeout(1500); g5.goto(BASE + '/lehrer.html'); g5.wait_for_timeout(800)
    check(not ext, 'keine Anfragen an externe Dienste: ' + ', '.join(ext[:3]))
    check(not errs, 'keine JavaScript-Fehler: ' + '; '.join(errs[:3]))
    b.close()
print(f'\nAlle {n} Prüfungen bestanden.')
