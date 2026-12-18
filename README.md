# Mathe Ahoi!

Gioco di matematica per le classi (rette, parabole, trigonometria) con accesso tramite **codice classe**, profili con **pseudonimo e PIN** e un'**area insegnante**.

- Frontend: pagine statiche su **GitHub Pages** (gratis).
- Backend: **Supabase**, piano gratuito, regione **Central Europe (Zurich) `eu-central-2`**.
- Nessun dato personale: solo pseudonimo, hash del PIN e progressi di gioco. Nessun tracker, nessun font o script esterno.

```
src/game/template.html   gioco (HTML, CSS, logica)
src/game/online.js       accesso allievi, salvataggio sul server, modalità offline
src/game/style.html, avatar.js   stile e figure LPC
src/lehrer.html          area insegnante
src/datenschutz.html     informativa sulla privacy DE/EN/IT
src/net.js               chiamate al server (HTTP semplice, senza librerie)
src/i18n.json            traduzioni EN/IT (chiave = testo tedesco)
supabase/schema.sql      database, regole di sicurezza (RLS), funzioni
build.py                 genera dist/ (la pagina pubblicata)
tests/                   test del database e test end-to-end nel browser
.github/workflows/       deploy automatico e keep-alive
docs/                    manuale per l'insegnante e istruzioni per gli allievi
```

## 1. Supabase (una volta sola)

1. **Progetto.** Su supabase.com: *New project*. Alla voce *Region* scegli la regione **specifica** «Central Europe (Zurich)», non il gruppo generico «Europe». La regione non si può cambiare dopo.
   *Verifica:* nella dashboard del progetto, *Project Settings → General* (riquadro *Project / Infrastructure*): deve comparire **eu-central-2** / Zurich.
2. **Database.** *SQL Editor → New query*: incolla tutto `supabase/schema.sql` e premi *Run*. Lo script si può rieseguire senza perdere dati (aggiorna funzioni e regole).
3. **Account insegnante.**
   - *Authentication → Sign In / Providers → Email*: lascia attivo il login con email, ma **disattiva «Allow new users to sign up»**: così nessuno può crearsi un account da solo.
   - *Authentication → Users → Add user → Create new user*: la tua email e una password lunga, con *Auto Confirm User* attivo. Ripeti per ogni collega.
   - *Authentication → URL Configuration → Site URL*: `https://<tuo-utente>.github.io/pirateninsel/lehrer.html` (serve per il link «Passwort vergessen»).
4. **Chiave pubblica.** *Project Settings → API Keys*: copia la **publishable key** (`sb_publishable_…`) oppure, nella scheda *Legacy*, la chiave **anon**. Queste chiavi sono pubbliche per natura: le regole del database proteggono i dati.
   **Mai** usare la *secret key* o la *service_role key*: non vanno né nel codice né su GitHub. Il build si rifiuta di usare una chiave service_role.

## 2. GitHub (una volta sola)

1. Crea un account su github.com e un repository **pubblico** `pirateninsel`. GitHub Pages gratuito richiede un repository pubblico; il codice non contiene dati personali né chiavi segrete.
2. Carica i file di questo progetto (*Add file → Upload files*, trascinando anche la cartella `.github`), oppure lascia che lo faccia Claude se il tuo GitHub è collegato.
3. *Settings → Secrets and variables → Actions → scheda Variables → New repository variable*:
   - `SUPABASE_URL` = `https://qjwerfsoilratvnngbzi.supabase.co`
   - `SUPABASE_ANON_KEY` = la chiave pubblica del punto 1.4
4. *Settings → Pages → Build and deployment → Source*: **GitHub Actions**.
5. *Actions → Deploy → Run workflow*. Dopo circa un minuto il gioco è online:
   - allievi: `https://<tuo-utente>.github.io/pirateninsel/`
   - insegnante: `https://<tuo-utente>.github.io/pirateninsel/lehrer.html`
   - privacy: `…/datenschutz.html`
6. *Actions → Keep-alive → Run workflow* una volta per provarlo: deve diventare verde.

Ogni modifica al codice nel ramo `main` viene pubblicata automaticamente.

## 3. Keep-alive e pausa del progetto

Il piano gratuito di Supabase mette in pausa un progetto dopo 7 giorni con poca attività. Per evitarlo:

- il workflow **Keep-alive** chiama ogni 3 giorni la funzione `ping`, che fa anche pulizia: sessioni scadute e classi archiviate oltre il termine;
- GitHub disattiva i workflow programmati dopo 60 giorni senza modifiche al repository. Per questo il keep-alive aggiorna `.github/keepalive.txt` una volta al mese;
- se il keep-alive fallisce, GitHub ti manda un'email.

**Se il progetto è comunque in pausa:**
- *gli allievi* vedono un avviso. Possono continuare a giocare: i progressi restano sul dispositivo e vengono inviati appena il server torna;
- *tu* vedi un avviso rosso nell'area insegnante, con le istruzioni.

**Per riattivarlo:** supabase.com/dashboard → progetto → *Resume project* (oppure *Restore*). Ci vogliono alcuni minuti e i dati restano intatti.

## 4. Backup

Il piano gratuito **non fa backup**. Ti consiglio di:

- esportare ogni classe come **CSV** dall'area insegnante, per esempio alla fine di ogni trimestre o semestre;
- per un backup completo, se ti serve: *Project Settings → Database → Connection string*, poi dal tuo computer `pg_dump "<connection string>" > backup.sql` (serve PostgreSQL installato e la password del database).

## 5. Privacy (nDSG / GDPR)

- **Dati salvati:** pseudonimo, PIN come hash bcrypt, progressi di gioco, ultimo accesso. In caso di codice classe sbagliato, un hash salato dell'indirizzo IP viene tenuto per al massimo un'ora, per limitare i tentativi.
- **Cancellazione:** un singolo allievo o un'intera classe si cancellano con un clic. Le classi archiviate vengono cancellate automaticamente dopo X mesi (impostabile nell'area insegnante, predefinito 6).
- **Informativa:** `datenschutz.html` in DE/EN/IT, raggiungibile dalla schermata di accesso. Indica la regione Zurigo e il fatto che GitHub Pages, come ogni server web, vede l'indirizzo IP.
- **Accesso ai dati:** gli allievi non hanno accesso diretto alle tabelle. Possono solo chiamare funzioni che controllano il loro token di sessione. Gli insegnanti vedono solo le proprie classi (Row Level Security). Nemmeno l'insegnante può leggere l'hash del PIN.
- **Anti-forzatura:**
  - dopo 5 PIN sbagliati il profilo si blocca per 15 minuti, poi per 30, 60 e così via; l'insegnante può sbloccarlo;
  - dopo 10 codici classe sbagliati in 15 minuti, quella connessione viene fermata.

## 6. Portabilità

Il database usa solo PostgreSQL standard con `pgcrypto`. Gli allievi passano da PostgREST con semplici richieste HTTP, senza la libreria di Supabase. Per migrare, per esempio, a un provider svizzero:

- **Database e accesso allievi:** basta PostgreSQL con PostgREST, eseguendo `schema.sql`.
- **Login insegnante:** usa GoTrue (Supabase Auth), che è open source e si può ospitare da sé. In alternativa si sostituisce con un altro sistema che emetta JWT con `sub` = id dell'insegnante. In tutto il codice dipende da questo solo la funzione `app_uid()`.

## 7. Sviluppo e test

```bash
python3 build.py                               # versione solo locale (come prima, senza server)
SUPABASE_URL=https://… SUPABASE_ANON_KEY=… python3 build.py
python3 tools/i18n_check.py                    # testi senza traduzione
python3 tests/test_db.py "postgresql://…"      # 55 test di sicurezza sul database
python3 tests/devserver.py 8787 "postgresql://…"   # server di prova locale
python3 tests/test_e2e.py                      # 29 test nel browser (allievi, insegnanti, offline)
```

Per i test end-to-end costruisci prima `dist/` con `REST_URL=http://127.0.0.1:8787/rest/v1 AUTH_URL=http://127.0.0.1:8787/auth/v1 SUPABASE_ANON_KEY=test-anon-key python3 build.py`.

## Licenze

© 2026 Amedeo Primo. Tutti i diritti riservati (vedi `LICENSE`). Fanno eccezione i componenti di terzi elencati qui sotto, che restano sotto le loro licenze.

- Figure: Liberated Pixel Cup (LPC), CC-BY-SA / GPL (vedi i crediti nel gioco).
- Font: STIX Two Text (OFL, `STIX-OFL-LICENSE.txt`), Press Start 2P e Pixelify Sans (OFL).
