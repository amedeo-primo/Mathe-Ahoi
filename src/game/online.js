// =============== Online-Modus: Klassencode + Name + PIN, Fortschritt auf dem Server ===============
// Ohne CONFIG.url läuft das Spiel wie bisher nur lokal (mehrere Spieler pro Gerät).
const ONLINE=!TESTLAUF&&!!(CONFIG&&(CONFIG.url||CONFIG.rest));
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
  .linkbtn{background:none!important;border:none!important;box-shadow:none!important;color:#ffd34d;text-decoration:underline;font:400 15px var(--ui);padding:4px 2px;min-height:0;cursor:pointer}
  #loginOv .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px}
  #loginOv textarea{width:100%;box-sizing:border-box;padding:8px 10px;font:400 17px var(--ui);background:#fff8e6;color:#2a1608;border:3px solid var(--edge);border-radius:4px}
  #rqList{max-height:200px;overflow:auto;margin:8px 0;padding:6px;background:#00000033;border-radius:4px}.rqm{margin:4px 0;padding:6px 8px;border-radius:4px;font:400 15px/1.4 var(--ui);background:#fff8e61a}.rqm.t{background:#ffd34d33}.rqm b{font-family:var(--px);font-size:10px;color:var(--gold);display:block}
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
    class_full:_`Diese Klasse ist voll.`,name_taken:_`Diesen Namen gibt es schon, oder der PIN passt nicht.`,not_full:_`Die Klasse hat wieder Platz. Melde dich ganz normal an.`,
    too_many_requests:_`Es gibt schon zu viele offene Anfragen für diese Klasse. Versuche es später nochmals.`})[r.error]||_`Unbekannter Fehler.`;
  // ---- Klasse voll: Zugang bei der Lehrperson anfragen und mit ihr schreiben ----
  function requestView(code,name,pin,msgs){
    const list=msgs&&msgs.length?msgs.map(m=>`<div class="rqm ${m.t?'t':'s'}"><b>${m.t?_`Lehrperson`:esc(name)}</b> ${esc(m.b)}</div>`).join(''):'';
    $('lgBody').innerHTML=`<h2 id="lgT">${msgs?_`Anfrage gesendet`:_`Zugang anfragen`}</h2>
      <p style="font:400 16px/1.45 var(--ui)">${msgs?_`Deine Lehrperson sieht deine Anfrage. Sobald sie dich zulässt, gehst du mit Klassencode, Name <b>${esc(name)}</b> und deinem PIN an Bord. Hier siehst du ihre Antworten.`:_`Diese Klasse ist voll. Du kannst deine Lehrperson um Zugang bitten. Schreib dazu, warum du mitspielen möchtest, zum Beispiel aus welcher Klasse du bist. Bitte keine echten Namen.`}</p>
      ${list?`<div id="rqList">${list}</div>`:''}
      <label for="rqTxt">${_`Nachricht an die Lehrperson`}</label><textarea id="rqTxt" maxlength="500" rows="3"></textarea>
      <p id="lgErr" role="alert"></p>
      <div class="row"><button class="main" id="rqSend">${msgs?_`Senden`:_`Anfrage senden`}</button>${msgs?`<button id="rqRef">${_`Aktualisieren`}</button>`:''}<button id="rqBack">${_`Zurück`}</button></div>`;
    const send=async(txt)=>{$('rqSend').disabled=true;let r;try{r=await rpc('s_request',{p_code:code,p_name:name,p_pin:pin,p_msg:txt})}catch(e){$('rqSend').disabled=false;$('lgErr').textContent=e.offline?_`Der Server ist nicht erreichbar.`:e.message;return}
      $('rqSend').disabled=false;if(r.error==='pending')requestView(code,name,pin,r.msgs);else $('lgErr').textContent=errText(r)};
    $('rqSend').onclick=()=>send($('rqTxt').value.trim());
    if($('rqRef'))$('rqRef').onclick=()=>send('');
    $('rqBack').onclick=()=>openLogin('',true);
    const l=$('rqList');if(l)l.scrollTop=l.scrollHeight;
  }

  // ---- Name oder PIN vergessen: Nachricht an die Lehrperson, neuer PIN nach Zuordnung ----
  function helpView(code,name,pin,msgs){
    const list=msgs&&msgs.length?msgs.map(m=>`<div class="rqm ${m.t?'t':'s'}"><b>${m.t?_`Lehrperson`:esc(name)}</b> ${esc(m.b)}</div>`).join(''):'';
    $('lgBody').innerHTML=msgs?`<h2 id="lgT">${_`Hilfe angefragt`}</h2>
      <p style="font:400 16px/1.45 var(--ui)">${_`Deine Lehrperson sieht deine Nachricht. Sobald sie dir hilft, steht hier dein Piratenname. Dann meldest du dich mit diesem Namen und deinem neuen PIN an.`}</p>
      ${list?`<div id="rqList">${list}</div>`:''}
      <label for="rqTxt">${_`Nachricht an die Lehrperson`}</label><textarea id="rqTxt" maxlength="500" rows="2"></textarea>
      <p id="lgErr" role="alert"></p>
      <div class="row"><button class="main" id="rqSend">${_`Senden`}</button><button id="rqRef">${_`Aktualisieren`}</button><button id="rqBack">${_`Zur Anmeldung`}</button></div>`
     :`<h2 id="lgT">${_`Name oder PIN vergessen?`}</h2>
      <p style="font:400 16px/1.45 var(--ui)">${_`Kein Problem: Schreib deiner Lehrperson. Sie sucht dein Profil und gibt dir einen neuen PIN. Dein Fortschritt bleibt erhalten. Erstelle bitte kein neues Profil!`}</p>
      <label for="hlCode">${_`Klassencode`}</label><input id="hlCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="6" value="${esc(code||'')}">
      <label for="hlName">${_`Dein Piratenname, so gut du ihn noch weisst`}</label><input id="hlName" autocomplete="off" spellcheck="false" maxlength="20" value="${esc(name||'')}">
      <label for="hlPin">${_`Neuer PIN (4 Ziffern), den du dir merkst`}</label><input id="hlPin" type="password" inputmode="numeric" maxlength="4" autocomplete="off">
      <label for="rqTxt">${_`Nachricht an die Lehrperson`}</label><textarea id="rqTxt" maxlength="500" rows="2" placeholder="${_`z. B. Ich habe einen Papagei als Figur und bin schon beim Leuchtturm.`}"></textarea>
      <p class="warn">${_`Bitte keine echten Namen.`}</p>
      <p id="lgErr" role="alert"></p>
      <div class="row"><button class="main" id="rqSend">${_`Nachricht senden`}</button><button id="rqBack">${_`Zurück`}</button></div>`;
    const send=async(txt)=>{if(!msgs){code=$('hlCode').value.trim().toUpperCase();name=$('hlName').value.trim();pin=$('hlPin').value.trim();
        if(!code||name.length<2||!/^\d{4}$/.test(pin)){$('lgErr').textContent=_`Bitte Klassencode, Namen und einen 4-stelligen PIN eingeben.`;return}
        if(!txt){$('lgErr').textContent=_`Schreib kurz, wie deine Lehrperson dich erkennt.`;return}}
      $('rqSend').disabled=true;let r;try{r=await rpc('s_help',{p_code:code,p_name:name,p_pin:pin,p_msg:txt})}catch(e){$('rqSend').disabled=false;$('lgErr').textContent=e.offline?_`Der Server ist nicht erreichbar.`:e.message;return}
      $('rqSend').disabled=false;if(r.error==='pending'){try{localStorage.setItem(CACHE,code);localStorage.setItem(CACHE+'_help',JSON.stringify({code,name,pin}))}catch(e){}helpView(code,name,pin,r.msgs)}else $('lgErr').textContent=errText(r)};
    $('rqSend').onclick=()=>send($('rqTxt').value.trim());
    if($('rqRef'))$('rqRef').onclick=()=>send('');
    $('rqBack').onclick=()=>openLogin('',true);
    const l=$('rqList');if(l)l.scrollTop=l.scrollHeight;
  }
  const helpBtn=()=>`<button type="button" class="linkbtn hlOpen">${_`Name oder PIN vergessen?`}</button>`;
  const helpWire=()=>{document.querySelectorAll('.hlOpen').forEach(b=>b.onclick=()=>{let h=null;try{h=JSON.parse(localStorage.getItem(CACHE+'_help'))}catch(e){}
    if(h&&h.code&&h.name&&h.pin)rpc('s_help',{p_code:h.code,p_name:h.name,p_pin:h.pin,p_msg:''}).then(r=>r.error==='pending'?helpView(h.code,h.name,h.pin,r.msgs):helpView($('lgCode')&&$('lgCode').value,$('lgName')&&$('lgName').value,'',null)).catch(()=>helpView(h.code,h.name,'',null));
    else helpView(($('lgCode')&&$('lgCode').value.trim().toUpperCase())||'',($('lgName')&&$('lgName').value.trim())||'','',null)})};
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
        <div class="row"><button class="main" id="lgGo">${_`An Bord`}</button>${helpBtn()}<a href="datenschutz.html?lang=${LANG}" target="_blank" rel="noopener">${_`Datenschutz`}</a></div>
      </form>`;helpWire();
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
    if(r.error==='pending'){requestView(code,name,pin,r.msgs);return}
    if(r.error==='class_full'){$('lgErr').innerHTML=esc(errText(r))+` <button type="button" id="rqOpen">${_`Zugang anfragen`}</button>`;$('rqOpen').onclick=()=>requestView(code,name,pin,null);return}
    if(r.error){$('lgErr').innerHTML=esc(errText(r))+((r.error==='bad_pin'||r.error==='locked'||r.error==='name_taken')?' '+helpBtn():'');helpWire();$('lgPin').value='';return}
    try{localStorage.setItem(CACHE,code)}catch(e){}
    ses={token:r.token,name:r.name,cls:r.class,ver:r.ver,dirty:false,slot:!!r.slot,k7:!!r.k7,p:fixP(r.progress)};SLOT_ON=ses.slot;K7_ON=ses.k7;store();
    adopt();$('loginOv').classList.remove('show');banner('');chatReset();pollChat(false);
    const figur=()=>{shopTab='figur';openShop('figur');$('buyMsg').textContent=_`Gestalte zuerst deine Figur: Figur, Haut, Frisur, Haarfarbe und Bart sind gratis.`};
    if(!r.new)toast(ICON.kompass,_`Willkommen zurück`,esc(r.name)+' · '+esc(r.class));
    if(!offerImport(imported=>{if(r.new&&!imported)figur()})&&r.new)figur();
  }
  const fixP=p=>(p&&typeof p==='object'&&p.t!==undefined)?p:{t:START,eq:{},inv:{},score:0};
  function adopt(){db={cur:ses.name,p:{[ses.name]:ses.p}};hud();go(scene||'karte')}
  function store(){try{localStorage.setItem(KEY,JSON.stringify(ses))}catch(e){}}

  // ---- Speichern: lokal sofort, Server mit Verzögerung ----
  save=()=>{if(!ses)return;ses.p=db.p[db.cur]||ses.p;try{const p=ses.p,k=JSON.stringify(p.eq||{});if(p.avk!==k&&typeof avThumb==='function'){const u=avThumb(p.eq||{});if(u){p.av=u;p.avk=k}}}catch(e){}ses.dirty=true;store();clearTimeout(pushT);pushT=setTimeout(push,2500)};
  const chapters=()=>{let a=[];try{a=logChapters().map(c=>({id:c.k,open:!!c.open,done:!!c.done,n:c.n|0,z:c.z|0,r:c.rf[0]|0,f:c.rf[1]|0}))}catch(e){}
    try{const q=slotStats();if(q.n||q.r||q.f)a.push({id:'slot',open:true,done:false,n:q.n,z:50,r:q.r,f:q.f})}catch(e){}
    try{const s=S();if(s.gangDrin&&s.irr!==undefined&&!s.irrFrei){const q=(s.st||{}).irr||[0,0];a.push({id:'irr',open:true,done:false,n:(s.irrEb===3?6:0)+(s.irr|0),z:12,r:q[0]|0,f:q[1]|0})}}catch(e){}return a};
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
  function sessionLost(){chatReset();ses=null;try{localStorage.removeItem(KEY)}catch(e){}db={cur:null,p:{}};hud();openLogin(_`Deine Anmeldung ist abgelaufen oder wurde von der Lehrperson beendet. Bitte melde dich wieder an.`)}
  addEventListener('online',()=>{if(ses&&ses.dirty)push()});
  addEventListener('pagehide',()=>{if(ses&&ses.dirty){try{fetch(NET.rest+'/rpc/s_save',{method:'POST',keepalive:true,headers:authHeaders(),body:JSON.stringify({p_token:ses.token,p_progress:ses.p,p_chapters:chapters(),p_ver:ses.ver})})}catch(e){}}});

  // ---- Abmelden / Profil wechseln ----
  async function logout(){
    if(ses&&ses.dirty){try{await push()}catch(e){}}
    if(ses&&ses.dirty&&!confirm(_`Ein Teil deines Fortschritts ist noch nicht auf dem Server. Trotzdem abmelden? Dann geht er verloren.`))return;
    const t=ses&&ses.token;ses=null;try{localStorage.removeItem(KEY)}catch(e){}
    if(t)rpc('s_logout',{p_token:t}).catch(()=>{});
    chatReset();db={cur:null,p:{}};hud();go('karte');openLogin();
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

  // ---- Nachrichten an die Lehrperson ----
  document.head.insertAdjacentHTML('beforeend',`<style>
  #chatBtn{position:relative}#chatBtn i{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#c8343c;color:#fff;font:400 11px/20px var(--px);font-style:normal;display:none}#chatBtn.new i{display:block}
  #chatOv .dlg{max-width:520px;width:100%}#chatList{max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:6px;background:#00000022;border-radius:6px;margin:8px 0}
  .cm{max-width:82%;padding:8px 10px;border-radius:8px;font:400 16px/1.4 var(--ui);white-space:pre-wrap;word-wrap:break-word}.cm small{display:block;font-size:12px;opacity:.7;margin-top:3px}
  .cm.t{align-self:flex-start;background:#fff3cf;color:#2a1608}.cm.me{align-self:flex-end;background:#3f9a4a;color:#fff}.cm.all{border-left:4px solid #c8343c}
  #chatTxt{width:100%;box-sizing:border-box;min-height:70px;font:400 17px var(--ui);padding:8px;border:3px solid var(--edge);border-radius:4px;background:#fff8e6;color:#2a1608}
  </style>`);
  document.body.insertAdjacentHTML('beforeend',`<div class="ov" id="chatOv" role="dialog" aria-modal="true" aria-labelledby="chatT"><div class="dlg"><div id="chatBody"></div></div></div>`);
  const cb=document.createElement('button');cb.className='chip';cb.id='chatBtn';cb.style.display='none';cb.innerHTML=`<span></span><i aria-hidden="true"></i>`;
  const hr=document.querySelector('header .hudr');if(hr)hr.appendChild(cb);
  let chat={msgs:[],last:0,enabled:false,unread:0},chatT=0;
  const chatLbl=()=>{cb.querySelector('span').textContent=_`Nachrichten`;cb.querySelector('i').textContent=chat.unread>9?'9+':chat.unread;cb.classList.toggle('new',chat.unread>0);cb.setAttribute('aria-label',_`Nachrichten`+(chat.unread?' ('+chat.unread+')':''))};
  const fmtT=d=>new Date(d).toLocaleString(LANG==='de'?'de-CH':LANG,{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  function renderChat(force){if(!$('chatOv').classList.contains('show'))return;
    const listHtml=chat.msgs.length?chat.msgs.map(m=>`<div class="cm ${m.from_teacher?'t':'me'}${m.all_?' all':''}">${esc(m.body)}<small>${m.from_teacher?(m.all_?_`Lehrperson an alle`:_`Lehrperson`):_`Du`} · ${fmtT(m.at)}</small></div>`).join(''):`<p class="hint">${_`Noch keine Nachrichten.`}</p>`;
    if(!force&&$('chatList')&&$('chatBody').dataset.en===String(chat.enabled)){const L=$('chatList'),atEnd=L.scrollHeight-L.scrollTop-L.clientHeight<30;L.innerHTML=listHtml;if(atEnd)L.scrollTop=L.scrollHeight;return}
    $('chatBody').dataset.en=String(chat.enabled);const keep=$('chatTxt')?$('chatTxt').value:'';
    $('chatBody').innerHTML=`<h2 id="chatT">${_`Nachrichten an deine Lehrperson`}</h2>
      <p class="hint" style="margin:0">${_`Nur du und deine Lehrperson sehen diese Nachrichten.`}</p>
      <div id="chatList" aria-live="polite">${chat.msgs.length?chat.msgs.map(m=>`<div class="cm ${m.from_teacher?'t':'me'}${m.all_?' all':''}">${esc(m.body)}<small>${m.from_teacher?(m.all_?_`Lehrperson an alle`:_`Lehrperson`):_`Du`} · ${fmtT(m.at)}</small></div>`).join(''):`<p class="hint">${_`Noch keine Nachrichten.`}</p>`}</div>
      ${chat.enabled?`<form id="chatF"><label for="chatTxt" class="hint">${_`Deine Nachricht`}</label><textarea id="chatTxt" maxlength="500"></textarea><p id="chatErr" class="hint" style="color:#ffb38a;min-height:1.2em"></p><div class="row" style="display:flex;gap:10px"><button class="main">${_`Senden`}</button><button type="button" id="chatX">${_`Schliessen`}</button></div></form>`
        :`<p class="hint"><b>${_`Der Chat ist für deine Klasse gerade ausgeschaltet.`}</b></p><button id="chatX">${_`Schliessen`}</button>`}`;
    if($('chatTxt'))$('chatTxt').value=keep;const L=$('chatList');L.scrollTop=L.scrollHeight;$('chatX').onclick=()=>{$('chatOv').classList.remove('show');schedule()};
    if($('chatF'))$('chatF').onsubmit=async e=>{e.preventDefault();const v=$('chatTxt').value.trim();if(!v)return;
      try{const r=await rpc('s_chat_send',{p_token:ses.token,p_body:v});
        if(r.error){$('chatErr').textContent=r.error==='too_many'?_`Zu viele Nachrichten. Warte ein paar Minuten.`:r.error==='disabled'?_`Der Chat ist für deine Klasse gerade ausgeschaltet.`:_`Nachricht zu lang.`;return}
        $('chatTxt').value='';await pollChat(true)}catch(err){$('chatErr').textContent=err.offline?_`Der Server ist nicht erreichbar. Versuch es später nochmals.`:err.message}}}
  async function pollChat(mark){if(!ses)return;cb.style.display='';chatLbl();
    try{const r=await rpc('s_chat',{p_token:ses.token,p_since:chat.last,p_mark:!!mark});
      const fresh=r.msgs.filter(m=>m.from_teacher&&m.id>chat.last);
      chat.msgs=chat.msgs.concat(r.msgs.filter(m=>m.id>chat.last));if(chat.msgs.length)chat.last=chat.msgs[chat.msgs.length-1].id;
      chat.enabled=r.enabled;chat.unread=mark?0:r.unread;cb.style.display='';chatLbl();
      if(fresh.length&&!mark&&chat.loaded)toast(ICON.kompass,_`Neue Nachricht`,_`von deiner Lehrperson`);
      chat.loaded=true;renderChat()}catch(e){if(/session/.test(e.message))sessionLost()}
    schedule()}
  function schedule(){clearTimeout(chatT);if(!ses)return;chatT=setTimeout(()=>pollChat($('chatOv').classList.contains('show')),$('chatOv').classList.contains('show')?8000:30000)}
  cb.onclick=()=>{$('chatOv').classList.add('show');chat.unread=0;chatLbl();renderChat(true);pollChat(true);setTimeout(()=>$('chatTxt')&&$('chatTxt').focus(),60)};
  const chatReset=()=>{chat={msgs:[],last:0,enabled:false,unread:0};cb.style.display='none';clearTimeout(chatT)};

  // ---- in das Spiel einhängen ----
  openWho=()=>ses?null:openLogin();
  $('who').onclick=()=>ses?logout():openLogin();
  window.onLang=()=>{hud();chatLbl();renderChat(true);if($('loginOv').classList.contains('show')){const v=['lgCode','lgName','lgPin'].map(i=>$(i)&&$(i).value);openLogin($('lgErr').textContent,true);['lgCode','lgName','lgPin'].forEach((i,k)=>{if(v[k])$(i).value=v[k]})}if(netDown)banner(offlineMsg())};
  if(ses&&ses.token){
    ses.p=fixP(ses.p);db={cur:ses.name,p:{[ses.name]:ses.p}};
    setTimeout(()=>pollChat(false),1500);
    SLOT_ON=!!ses.slot;K7_ON=!!ses.k7;
    rpc('s_load',{p_token:ses.token}).then(r=>{ses.slot=!!r.slot;SLOT_ON=ses.slot;ses.k7=!!r.k7;K7_ON=ses.k7;store();
      if(ses.dirty)push();
      else if(r.ver!==ses.ver){ses.p=fixP(r.progress);ses.ver=r.ver;store();adopt()}
    }).catch(e=>{if(e.offline){netDown=true;banner(offlineMsg())}else if(/session/.test(e.message))sessionLost()});
  }else db={cur:null,p:{}};
  // Freischaltung des Spielautomaten nachladen: beim Betreten der Taverne und beim Zurückkehren zum Tab
  let slotT=0;const slotCheck=()=>{if(!ses||!ses.token||Date.now()-slotT<4000)return;slotT=Date.now();
    rpc('s_load',{p_token:ses.token}).then(r=>{{const k=!!r.k7;if(k!==!!ses.k7){ses.k7=K7_ON=k;store();try{quest()}catch(e){}if(k&&scene==='geheimgang'&&!busy)toast(ICON.karte,_`Neues Kapitel`,_`Kapitel 7 ist freigeschaltet: Der Weg in den Stollen ist offen.`)}}const neu=!!r.slot;if(neu===!!ses.slot)return;ses.slot=neu;SLOT_ON=neu;store();
      if(scene==='taverne'&&!busy)go('taverne');try{hud()}catch(e){}}).catch(()=>{})};
  const goAlt=go;go=function(sc){const r=goAlt.apply(this,arguments);if(sc==='taverne'||sc==='geheimgang')slotCheck();return r};
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')slotCheck()});
})()}
