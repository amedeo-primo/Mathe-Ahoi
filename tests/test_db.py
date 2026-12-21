"""Sicherheitstests der Datenbank (direkt in PostgreSQL, Rollen wie bei PostgREST).
Aufruf: python3 tests/test_db.py "postgresql://postgres@/insel?host=/tmp&port=54329"
"""
import sys, json, uuid, psycopg

DSN = sys.argv[1] if len(sys.argv) > 1 else "postgresql://postgres@/insel?host=/tmp&port=54329"
conn = psycopg.connect(DSN, autocommit=True)
ok = 0

def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1
    print("ok  ", msg)

def as_role(role, sub=None, ip="10.0.0.1"):
    conn.execute("reset role")
    conn.execute("select set_config('request.jwt.claims', %s, false)", (json.dumps({"sub": sub, "role": role}) if sub else "",))
    conn.execute("select set_config('request.headers', %s, false)", (json.dumps({"x-forwarded-for": ip}),))
    conn.execute(f"set role {role}")

def call(fn, *args):
    ph = ",".join(["%s"] * len(args))
    return conn.execute(f"select public.{fn}({ph})", args).fetchone()[0]

def denied(sql, *args):
    try:
        conn.execute(sql, args)
        return False
    except psycopg.Error:
        return True

# frische Daten
conn.execute("reset role")
conn.execute("delete from classes; delete from code_attempts; delete from teacher_settings")
A, B = str(uuid.uuid4()), str(uuid.uuid4())

# Lehrperson A: zwei Klassen, Lehrperson B: eine Klasse
as_role("authenticated", A)
c1 = call("t_create_class", "4c Test")
c2 = call("t_create_class", "4d Test")
check(len(c1["code"]) == 6 and not set(c1["code"]) & set("0O1IL"), "Klassencode 6 Zeichen ohne 0/O/1/I/L: " + c1["code"])
as_role("authenticated", B)
c3 = call("t_create_class", "Fremde Klasse")

# Schüler: erster Login legt Profil an
as_role("anon")
r = call("s_login", c1["code"].lower(), "Kapitän Blau", "1234")
check("token" in r and r["new"], "erster Login erstellt Profil (Code gross/klein egal)")
tok1 = r["token"]
r2 = call("s_login", c1["code"], "Möwe_7", "4321")
tok2 = r2["token"]
r = call("s_save", tok1, json.dumps({"t": 33, "score": 7, "isl": {"jo": 5}}), json.dumps([{"id": "jo", "open": True, "done": True, "n": 5, "z": 5, "r": 5, "f": 2}]), 0)
check(r.get("ver") == 1, "Speichern mit Token")

# (c) Fortschritt auf anderem Gerät: neuer Login gleicher Name + PIN
r = call("s_login", c1["code"], "kapitän blau", "1234")
check(not r["new"] and r["progress"]["t"] == 33 and r["ver"] == 1, "(c) Fortschritt bleibt beim Login auf anderem Gerät")
check(call("s_load", tok1)["progress"]["score"] == 7, "(c) altes Gerät lädt weiterhin")

# (a) kein Zugriff auf fremde Daten
check(call("s_load", tok2)["name"] == "Möwe_7", "(a) Token 2 liefert nur das eigene Profil")
check(denied("select * from students"), "(a) anon kann Tabelle students nicht lesen")
check(denied("select * from sessions"), "(a) anon kann Sitzungen nicht lesen")
check(denied("update students set progress='{}'"), "(a) anon kann nicht direkt schreiben")
check(denied("select public._token_student(%s)", tok1), "(a) interne Funktion gesperrt")
check(denied("select public.t_students(%s)", c1["id"]), "(a) Lehrerfunktionen für anon gesperrt")
check(denied("select public.s_load(%s)", "x" * 48), "(a) falsches Token abgelehnt")

# (b) falscher Code
r = call("s_login", "ZZZZZZ", "Kapitän Blau", "1234")
check(r.get("error") == "bad_code", "(b) falscher Klassencode gibt keinen Zugang")
r = call("s_login", c3["code"], "Kapitän Blau", "1234")
check(r.get("new") is True, "(b) gleicher Name in anderer Klasse ist ein anderes Profil")

# (e) Sperre nach 5 falschen PINs
for i in range(4):
    r = call("s_login", c1["code"], "Möwe_7", "0000")
check(r.get("error") == "bad_pin" and r.get("left") == 1, "(e) Restversuche werden gezählt")
r = call("s_login", c1["code"], "Möwe_7", "0000")
check(r.get("error") == "locked" and r["seconds"] == 900, "(e) nach 5 Fehlern 15 Minuten gesperrt")
r = call("s_login", c1["code"], "Möwe_7", "4321")
check(r.get("error") == "locked", "(e) auch der richtige PIN wird während der Sperre abgelehnt")

# (e) Codeversuche pro IP begrenzt
as_role("anon", ip="10.9.9.9")
for i in range(10):
    call("s_login", "QQQQQ" + str(i), "x", "1111")
r = call("s_login", c1["code"], "Kapitän Blau", "1234")
check(r.get("error") == "too_many", "(e) nach 10 falschen Codes ist diese IP 15 Minuten blockiert")
as_role("anon", ip="10.0.0.2")
check("token" in call("s_login", c1["code"], "Kapitän Blau", "1234"), "(e) andere IP ist nicht betroffen")
conn.execute("reset role")
iphash = conn.execute("select ip_hash from code_attempts limit 1").fetchone()[0]
check(len(iphash) == 64 and "10.9" not in iphash, "Privatsphäre: IP nur als Hash gespeichert")

# (d) Lehrperson sieht nur eigene Klassen
as_role("authenticated", B)
names = [c["name"] for c in call("t_classes")]
check(names == ["Fremde Klasse"], "(d) Lehrperson B sieht nur ihre Klasse")
check(call("t_students", c1["id"]) == [], "(d) B sieht keine Schüler von A")
check(conn.execute("select count(*) from students").fetchone()[0] == 1, "(d) RLS: B liest direkt nur eigene Schüler")
sid1 = None
conn.execute("reset role")
sid1 = conn.execute("select id from students where name='Kapitän Blau' and class_id=%s", (c1["id"],)).fetchone()[0]
as_role("authenticated", B)
check(denied("select public.t_student_action(%s,'delete')", sid1), "(d) B kann Schüler von A nicht löschen")
check(denied("select public.t_update_class(%s,'delete')", c1["id"]), "(d) B kann Klasse von A nicht löschen")
check(denied("select pin_hash from students"), "PIN-Hash ist auch für Lehrpersonen nicht lesbar")

as_role("authenticated", A)
st = call("t_students", c1["id"])
blau = [s for s in st if s["name"] == "Kapitän Blau"][0]
check(blau["chapters"]["jo"]["r"] == 5 and blau["dublonen"] == 33, "A sieht Fortschritt pro Kapitel")
call("t_student_action", [s for s in st if s["name"] == "Möwe_7"][0]["id"], "reset_pin", "9999")
as_role("anon", ip="10.0.0.3")
check("token" in call("s_login", c1["code"], "Möwe_7", "9999"), "PIN-Reset durch Lehrperson hebt Sperre auf")

# Konflikt zwischen zwei Geräten: Stand mit mehr Aufgaben gewinnt
as_role("anon")
t_a = call("s_login", c1["code"], "Kapitän Blau", "1234")["token"]
t_b = call("s_login", c1["code"], "Kapitän Blau", "1234")["token"]
v = call("s_load", t_a)["ver"]
call("s_save", t_a, json.dumps({"t": 50, "score": 10}), "[]", v)
r = call("s_save", t_b, json.dumps({"t": 34, "score": 8}), "[]", v)
check(r.get("conflict") and r["progress"]["score"] == 10, "Konflikt: älterer Stand überschreibt neueren nicht")

# Archivieren: Code weg, Login unmöglich; Löschung nach X Monaten
as_role("authenticated", A)
code1 = c1["code"]
call("t_update_class", c1["id"], "archive", None)
as_role("anon", ip="10.0.0.4")
check(call("s_login", code1, "Kapitän Blau", "1234").get("error") == "bad_code", "archivierte Klasse: kein Login")
check(denied("select public.s_load(%s)", t_a), "archivierte Klasse: Sitzungen beendet")
as_role("authenticated", A)
call("t_settings", 3)
conn.execute("reset role")
conn.execute("update classes set archived_at = now() - interval '2 months' where id=%s", (c1["id"],))
as_role("anon"); call("ping")
conn.execute("reset role")
check(conn.execute("select count(*) from classes where id=%s", (c1["id"],)).fetchone()[0] == 1, "nach 2 von 3 Monaten noch vorhanden")
conn.execute("update classes set archived_at = now() - interval '4 months' where id=%s", (c1["id"],))
as_role("anon"); r = call("ping")
conn.execute("reset role")
check(r["purged_classes"] == 1 and conn.execute("select count(*) from students where class_id=%s", (c1["id"],)).fetchone()[0] == 0,
      "nach Ablauf: Klasse und alle Schülerdaten gelöscht")

# Klasse löschen sofort
as_role("authenticated", A)
call("t_update_class", c2["id"], "delete", None)
check(call("t_classes") == [], "Klasse sofort löschen")
conn.execute("reset role")
# ---------- Nachrichten ----------
as_role("authenticated", A)
k = call("t_create_class", "Chat-Test")
as_role("anon", ip="10.1.1.1")
ta = call("s_login", k["code"], "Ara", "1111")["token"]
tb = call("s_login", k["code"], "Bea", "2222")["token"]
check(call("s_chat_send", ta, "Hallo, ich habe eine Frage")["ok"], "Schüler schreibt der Lehrperson")
check(call("s_chat", tb)["msgs"] == [], "(a) andere Schülerin sieht private Nachricht nicht")
check(denied("select * from messages"), "(a) anon liest Tabelle messages nicht direkt")
as_role("authenticated", A)
th = call("t_chat_threads", k["id"])
ara = [t for t in th if t["name"] == "Ara"][0]
check(ara["unread"] == 1, "Lehrperson sieht ungelesene Nachricht")
call("t_chat", k["id"], ara["id"])
check([t for t in call("t_chat_threads", k["id"]) if t["name"] == "Ara"][0]["unread"] == 0, "Lesen setzt Zähler zurück")
call("t_chat_send", k["id"], ara["id"], "Antwort an Ara")
call("t_chat_send", k["id"], None, "Morgen keine Lektion!")
as_role("anon", ip="10.1.1.1")
ma, mb = call("s_chat", ta), call("s_chat", tb)
check(len(ma["msgs"]) == 3 and ma["unread"] == 2, "Ara sieht ihre Nachrichten und die an alle")
check([m["body"] for m in mb["msgs"]] == ["Morgen keine Lektion!"], "Bea sieht nur die Nachricht an alle")
check(call("s_chat", tb, 0, True)["unread"] == 0, "Gelesen markieren")
as_role("authenticated", B)
check(call("t_chat_threads", k["id"]) == [] and call("t_chat", k["id"], None) == [], "(d) andere Lehrperson sieht keine Nachrichten")
check(denied("select public.t_chat_send(%s, null, 'x')", k["id"]), "(d) andere Lehrperson kann nicht in fremde Klasse schreiben")
as_role("authenticated", A)
call("t_update_class", k["id"], "chat_off", None)
as_role("anon", ip="10.1.1.1")
check(call("s_chat_send", ta, "geht das?").get("error") == "disabled" and call("s_chat", ta)["enabled"] is False, "Chat für Klasse ausgeschaltet")
as_role("authenticated", A)
call("t_update_class", k["id"], "chat_on", None)
check(call("t_update_class", k["id"], "k7_on", None)["k7_enabled"] is True, "Kapitel 7 für die Klasse freigeschaltet")
check([c for c in call("t_classes") if c["id"] == k["id"]][0]["k7_enabled"] is True, "Klassenliste zeigt Kapitel 7")
check(call("t_update_class", k["id"], "k7_off", None)["k7_enabled"] is False, "Kapitel 7 wieder gesperrt")
as_role("anon", ip="10.1.1.1")
for i in range(10): call("s_chat_send", ta, f"spam {i}")
check(call("s_chat_send", ta, "noch eine").get("error") == "too_many", "höchstens 10 Nachrichten pro 10 Minuten")
as_role("authenticated", A)
call("t_update_class", k["id"], "delete", None)
conn.execute("reset role")
check(conn.execute("select count(*) from messages").fetchone()[0] == 0, "Klasse löschen löscht auch alle Nachrichten")
# Name oder PIN vergessen: Hilfeanfrage, Lehrperson ordnet zu
as_role("authenticated", A)
h = call("t_create_class", "Hilfe Test")
as_role("anon", ip="10.2.2.1")
r = call("s_login", h["code"], "Seeteufel", "1111"); tok_h = r["token"]
r = call("s_help", h["code"], "Seetuefel", "2222", "Ich weiss meinen Namen nicht mehr genau")
check(r.get("error") == "pending" and len(r["msgs"]) == 1, "Hilfeanfrage wird gesendet")
check(call("s_help", h["code"], "Seetuefel", "9999", "").get("error") == "name_taken", "fremder PIN sieht die Hilfeanfrage nicht")
as_role("authenticated", B)
check(call("t_requests", h["id"]) == [], "(d) andere Lehrperson sieht die Hilfeanfrage nicht")
as_role("authenticated", A)
rq = call("t_requests", h["id"])[0]
check(rq["kind"] == "help", "Lehrperson sieht Hilfeanfrage")
check(denied("select public.t_request_action(%s, 'approve', null)", rq["id"]), "Hilfeanfrage kann nicht als Zugang zugelassen werden")
sid = [s for s in call("t_students", h["id"]) if s["name"] == "Seeteufel"][0]["id"]
call("t_request_action", rq["id"], "assign", sid)
as_role("anon", ip="10.2.2.2")
r = call("s_help", h["code"], "Seetuefel", "2222", "")
check("Seeteufel" in r["msgs"][-1]["b"], "Antwort nennt den richtigen Namen")
r = call("s_login", h["code"], "Seeteufel", "2222")
check("token" in r and not r["new"], "Anmeldung mit neuem PIN klappt, Fortschritt bleibt")
check(call("s_login", h["code"], "Seeteufel", "1111").get("error") == "bad_pin", "alter PIN gilt nicht mehr")
as_role("authenticated", A)
call("t_update_class", h["id"], "delete", None)
print(f"\nAlle {ok} Prüfungen bestanden.")
