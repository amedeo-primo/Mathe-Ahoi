// =============== Online-Modus: Klassencode + Name + PIN, Fortschritt auf dem Server ===============
// Ohne CONFIG.url läuft das Spiel wie bisher nur lokal (mehrere Spieler pro Gerät).
const ONLINE=!!(CONFIG&&(CONFIG.url||CONFIG.rest));
if(ONLINE){(function(){
  const KEY='pinsel_online',LEGACY='pinsel',CACHE='pinsel_class';
  let ses=null,pushT=0,pushing=false,retryT=0,netDown=false;
  try{ses=JSON.parse(localStorage.getItem(KEY))}catch(e){}

  // ---- Oberfläche ----
  document.head.insertAdjacentHTML('beforeend',`<style>
  #netBan{position:sticky;top:0;z-index:40;display:none;margin:0 0 10px;padding:10px 14px;background:#6a1e1a;color:#ffe8c8;border:3px solid #ffb38a;border-radius:6px;font:400 15px/1.45 var(--ui)}
  #netBan.show{display:block}#netBan b{font-family:var(--px);font-size:11px}
  #loginOv .dlg{max-width:440px}#loginOv label{display:block;margin:10px 0 4px;font:400 11px var(--px);color:var(--gold)}
  #loginOv input{width:100%;box-sizing:border-box;min-height:46px;padding:8px 10px;font:400 20px var(--ui);background:#fff8e6;color:#2a1608;border:3px solid var(--edge);border-radius:4px}
  #loginOv input#lgCode{text-transform:uppercase;letter-spacing:.2em}#loginOv input#lgPin{letter-spacing:.5em;width:9em}
  #loginOv .warn{margin:12px 0 4px;padding:8px 10px;background:#ffd34d22;border-left:4px solid #ffd34d;font:400 15px/1.4 var(--ui)}
  #lgErr{min-height:1.4em;color:#ffb38a;font:400 15px var(--ui);margin:8px 0 0}
  #loginOv .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px}
  #loginOv a{color:#ffe08a}#impList button{display:flex;justify-content:space-between;width:100%;margin:6px 0}
  </style>`);
  document.body.insertAdjacentHTML('afterbegin','<div id="netBan" role="status" aria-live="polite"></div>');
  document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="loginOv" role="dialog" aria-modal="true" aria-labelledby="lgT"><div class="dlg"><div id="lgBody"></div></div></div>
  <div class="ov" id="impOv" role="dialog" aria-modal="true" aria-labelledby="impT"><div class="dlg"><div id="impBody"></div></div></div>`);

  const banner=(html)=>{const b=$('netBan');if(html){b.innerHTML=html;b.classList.add('show')}else b.classList.remove('show')};
  const offlineMsg=()=>_`<b>Der Server antwortet gerade nicht.</b> Du kannst weiterspielen: Dein Fortschritt bleibt auf diesem Gerät und wird übertragen, sobald der Server wieder da ist. Dauert es länger, sag deiner Lehrperson Bescheid.`;
  const errText=r=>({bad_code:_`Diesen Klassencode gibt es nicht. Prüfe ihn bei deiner Lehrperson.`,
    bad_name:_`Der Name braucht 2 bis 20 Zeichen: Buchstaben, Zahlen, Leerzeichen, Punkt, Binde- oder Unterstrich.`,
    bad_pin_format:_`Der PIN besteht aus genau 4 Ziffern.`,
    bad_pin:_`Falscher PIN. Ist der Name schon vergeben? Noch ${r.left} Versuch(e), dann wird das Profil kurz gesperrt.`,
    locked:_`Zu viele falsche PINs: Dieses Profil ist für ${Math.ceil((r.seconds||0)/60)} Minuten gesperrt. Deine Lehrperson kann es entsperren.`,
    too_many:_`Zu viele falsche Klassencodes. Warte 15 Minuten.`,
    class_full:_`Diese Klasse ist voll.`})[r.error]||_`Unbekannter Fehler.`;

  function openLogin(msg,force){
    if(!force&&msg===undefined&&$('loginOv').classList.contains('show'))return;
    const cc=(localStorage.getItem(CACHE)||'');
    $('lgBody').innerHTML=`<h2 id="lgT">${_`An Bord gehen`}</h2>
      <div class="lang" role="group" aria-label="Sprache / Language / Lingua"><button data-l="de">DE</button><button data-l="en">EN</button><button data-l="it">IT</button></div>
      <form id="lgForm" novalidate>
        <label for="lgCode">${_`Klassencode`}</label><input id="lgCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="6" value="${esc(cc)}" required>
        <label for="lgName">${_`Piratenname`}</label><input id="lgName" autocomplete="off" spellcheck="false" maxlength="20" required>
        <label for="lgPin">${_`PIN (4 Ziffern)`}</label><input id="lgPin" type="password" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required>
        <p class="warn">${_`Verwende einen erfundenen Namen, nicht deinen echten Namen.`}</p>
        <p class="hint" style="margin:6px 0 0">${_`Beim ersten Mal wird dein Profil erstellt. Merke dir Name und PIN: Damit spielst du auf jedem Gerät weiter.`}</p>
        <p id="lgErr" role="alert">${msg||''}</p>
        <div class="row"><button class="main" id="lgGo">${_`An Bord`}</button><a href="datenschutz.html?lang=${LANG}" target="_blank" rel="noopener">${_`Datenschutz`}</a></div>
      </form>`;
    $('lgBody').querySelectorAll('.lang button').forEach(b=>{b.classList.toggle('on',b.dataset.l===LANG);b.onclick=()=>setLang(b.dataset.l)});
    $('lgForm').onsubmit=e=>{e.preventDefault();doLogin()};
    $('loginOv').classList.add('show');setTimeout(()=>($('lgCode').value?$('lgName'):$('lgCode')).focus(),50);
  }
  async function doLogin(){
    const code=$('lgCode').value.trim().toUpperCase(),name=$('lgName').value.trim(),pin=$('lgPin').value.trim();
    if(!code||!name||!/^\d{4}$/.test(pin)){$('lgErr').textContent=_`Bitte Klassencode, Namen und einen 4-stelligen PIN eingeben.`;return}
    $('lgGo').disabled=true;$('lgErr').textContent=_`Verbinde…`;
    let r;try{r=await rpc('s_login',{p_code:code,p_name:name,p_pin:pin})}
    catch(e){$('lgGo').disabled=false;$('lgErr').innerHTML=e.offline?_`Der Server ist nicht erreichbar. Vielleicht schläft er (nach einer Woche ohne Nutzung). Bitte deine Lehrperson, ihn zu wecken, und versuche es dann nochmals.`:esc(e.message);return}
    $('lgGo').disabled=false;
    if(r.error){$('lgErr').textContent=errText(r);$('lgPin').value='';return}
    try{localStorage.setItem(CACHE,code)}catch(e){}
    ses={token:r.token,name:r.name,cls:r.class,ver:r.ver,dirty:false,p:fixP(r.progress)};store();
    adopt();$('loginOv').classList.remove('show');banner('');
    const figur=()=>{shopTab='figur';openShop('figur');$('buyMsg').textContent=_`Gestalte zuerst deine Figur: Figur, Haut, Frisur, Haarfarbe und Bart sind gratis.`};
    if(!r.new)toast(ICON.kompass,_`Willkommen zurück`,esc(r.name)+' · '+esc(r.class));
    if(!offerImport(imported=>{if(r.new&&!imported)figur()})&&r.new)figur();
  }
  const fixP=p=>(p&&typeof p==='object'&&p.t!==undefined)?p:{t:START,eq:{},inv:{},score:0};
  function adopt(){db={cur:ses.name,p:{[ses.name]:ses.p}};hud();go(scene||'karte')}
  function store(){try{localStorage.setItem(KEY,JSON.stringify(ses))}catch(e){}}

  // ---- Speichern: lokal sofort, Server mit Verzögerung ----
  save=()=>{if(!ses)return;ses.p=db.p[db.cur]||ses.p;ses.dirty=true;store();clearTimeout(pushT);pushT=setTimeout(push,2500)};
  const chapters=()=>{try{return logChapters().map(c=>({id:c.k,open:!!c.open,done:!!c.done,n:c.n|0,z:c.z|0,r:c.rf[0]|0,f:c.rf[1]|0}))}catch(e){return[]}};
  async function push(){
    if(!ses||!ses.dirty||pushing)return;pushing=true;clearTimeout(retryT);
    const sent=JSON.stringify(ses.p);
    try{const r=await rpc('s_save',{p_token:ses.token,p_progress:ses.p,p_chapters:chapters(),p_ver:ses.ver});
      if(r.conflict){ses.p=fixP(r.progress);ses.ver=r.ver;ses.dirty=false;store();adopt();toast(ICON.kompass,_`Spielstand geladen`,_`Auf einem anderen Gerät warst du schon weiter. Dieser Stand gilt jetzt.`)}
      else if(r.ver!==undefined){ses.ver=r.ver;if(JSON.stringify(ses.p)===sent)ses.dirty=false;store()}
      if(netDown){netDown=false;banner('')}
    }catch(e){
      if(e.offline){netDown=true;banner(offlineMsg());retryT=setTimeout(push,30000)}
      else if(/session/.test(e.message)){sessionLost()}
    }finally{pushing=false;if(ses&&ses.dirty&&!netDown){clearTimeout(pushT);pushT=setTimeout(push,2500)}}
  }
  function sessionLost(){ses=null;try{localStorage.removeItem(KEY)}catch(e){}db={cur:null,p:{}};hud();openLogin(_`Deine Anmeldung ist abgelaufen oder wurde von der Lehrperson beendet. Bitte melde dich wieder an.`)}
  addEventListener('online',()=>{if(ses&&ses.dirty)push()});
  addEventListener('pagehide',()=>{if(ses&&ses.dirty){try{fetch(NET.rest+'/rpc/s_save',{method:'POST',keepalive:true,headers:authHeaders(),body:JSON.stringify({p_token:ses.token,p_progress:ses.p,p_chapters:chapters(),p_ver:ses.ver})})}catch(e){}}});

  // ---- Abmelden / Profil wechseln ----
  async function logout(){
    if(ses&&ses.dirty){try{await push()}catch(e){}}
    if(ses&&ses.dirty&&!confirm(_`Ein Teil deines Fortschritts ist noch nicht auf dem Server. Trotzdem abmelden? Dann geht er verloren.`))return;
    const t=ses&&ses.token;ses=null;try{localStorage.removeItem(KEY)}catch(e){}
    if(t)rpc('s_logout',{p_token:t}).catch(()=>{});
    db={cur:null,p:{}};hud();go('karte');openLogin();
  }

  // ---- Alte lokale Spielstände übernehmen (einmalig anbieten) ----
  function offerImport(done){
    let old=null;try{old=JSON.parse(localStorage.getItem(LEGACY))}catch(e){}
    const names=old&&old.p?Object.keys(old.p).filter(n=>old.p[n]&&old.p[n].t!==undefined):[];
    if(!names.length)return false;
    const sc=(ses.p.score||0);
    $('impBody').innerHTML=`<h2 id="impT">${_`Alter Spielstand gefunden`}</h2>
      <p class="hint">${_`Auf diesem Gerät gibt es noch Spielstände aus der Zeit vor der Anmeldung. Willst du einen davon in dein Profil übernehmen?`}</p>
      ${sc?`<p class="hint"><b>${_`Achtung: Dein jetziger Fortschritt wird dabei ersetzt.`}</b></p>`:''}
      <div id="impList">${names.map(n=>`<button data-n="${esc(n)}"><span>${esc(n)}</span><span>${_`${old.p[n].t} Dublonen`} · ${_`Rang `}${lvlOf(old.p[n])}</span></button>`).join('')}</div>
      <div class="row" style="margin-top:12px"><button id="impNo">${_`Nein, danke`}</button></div>`;
    const close=()=>$('impOv').classList.remove('show');
    $('impNo').onclick=()=>{close();done(false)};
    $('impList').onclick=e=>{const b=e.target.closest('button[data-n]');if(!b)return;const n=b.dataset.n;
      db.p[db.cur]=JSON.parse(JSON.stringify(old.p[n]));delete old.p[n];if(old.cur===n)old.cur=null;
      try{Object.keys(old.p).length?localStorage.setItem(LEGACY,JSON.stringify(old)):localStorage.removeItem(LEGACY)}catch(e){}
      save();hud();go('karte');close();toast(ICON.kompass,_`Übernommen`,esc(n)+' → '+esc(ses.name));done(true)};
    $('impOv').classList.add('show');return true;
  }

  // ---- in das Spiel einhängen ----
  openWho=()=>ses?null:openLogin();
  $('who').onclick=()=>ses?logout():openLogin();
  window.onLang=()=>{hud();if($('loginOv').classList.contains('show')){const v=['lgCode','lgName','lgPin'].map(i=>$(i)&&$(i).value);openLogin($('lgErr').textContent,true);['lgCode','lgName','lgPin'].forEach((i,k)=>{if(v[k])$(i).value=v[k]})}if(netDown)banner(offlineMsg())};
  if(ses&&ses.token){
    ses.p=fixP(ses.p);db={cur:ses.name,p:{[ses.name]:ses.p}};
    rpc('s_load',{p_token:ses.token}).then(r=>{
      if(ses.dirty)push();
      else if(r.ver!==ses.ver){ses.p=fixP(r.progress);ses.ver=r.ver;store();adopt()}
    }).catch(e=>{if(e.offline){netDown=true;banner(offlineMsg())}else if(/session/.test(e.message))sessionLost()});
  }else db={cur:null,p:{}};
})()}
