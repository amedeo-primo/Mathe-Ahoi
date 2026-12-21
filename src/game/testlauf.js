// ---- Testlauf für Lehrpersonen: lokales Profil ohne Server, Sprung zu Spielständen, Aufgaben automatisch lösen ----
if(TESTLAUF){(function(){
  const B={strand:true,jakob:true},F1={...B,jo:6,fernrohr:true},F2={...F1,hafen:6,mara:true,fackel:true},F3={...F2,licht:true,turm:6,laterne:true},F4={...F3,gal:5,sextant:true,taverne:true,dorf:true},
    F5={...F4,tavBesucht:true,laeuse:true},F6={...F5,barb:4,barbFertig:true,laeuseWeg:true,stange:true,kamm:true,lotion:true};
  const PRE=[['Anfang: Strand',{}, 'strand'],['K1 Jo: Anfang',B,'hafen'],['K1 Jo: letzte Aufgabe',{...B,jo:5},'hafen'],['K2 Zora: Anfang',F1,'hafen'],['K2 Zora: letzte Aufgabe',{...F1,hafen:5},'hafen'],
    ['K3 Leuchtturm: Fackel bringen',F2,'turm'],['K3 Leuchtturm: letzte Aufgabe',{...F2,licht:true,turm:5},'turm'],['K4 Galerie: Anfang',F3,'galerie'],['K4 Galerie: letzte Aufgabe',{...F3,gal:4},'galerie'],
    ['Taverne offen (vor Figaro)',F4,'dorf'],['K5 Figaro: Anfang',F5,'barbier'],['K5 Figaro: letzte Aufgabe',{...F5,barb:3},'barbier'],['Taverne voll (nach Figaro)',F6,'taverne'],['Kerker',{...F6,verhaftet:true},'gefaengnis'],['K6 Flucht: Anfang',{...F6,verhaftet:true,kerkerHi:true},'gefaengnis'],['K6 Flucht: letzter Stein',{...F6,verhaftet:true,kerkerHi:true,brutusWeg:true,kammLeer:true,zelleHi:true,flucht:3,fluchtSteine:[[2,3],[5,1],[1,5]]},'zelle'],['K6 Gang offen (dunkel)',{...F6,verhaftet:true,kerkerHi:true,brutusWeg:true,kammLeer:true,zelleHi:true,flucht:4,fluchtSteine:[[2,3],[5,1],[1,5],[4,4]],gangOffen:true},'zelle'],['K7 Irrgang (Test)',{...F6,spitzhacke:true,seil:true,verhaftet:true,kerkerHi:true,brutusWeg:true,kammLeer:true,zelleHi:true,flucht:4,fluchtSteine:[[2,3],[5,1],[1,5],[4,4]],gangOffen:true,gangLicht:true,gangDrin:true,zettel:true,zettelRueck:true,irr:0,irrOel:6,irrSeed:0,irrEb:1},'irrgang'],['K7 Irrgang Krypta (Test)',{...F6,spitzhacke:true,seil:true,verhaftet:true,kerkerHi:true,brutusWeg:true,kammLeer:true,zelleHi:true,flucht:4,fluchtSteine:[[2,3],[5,1],[1,5],[4,4]],gangOffen:true,gangLicht:true,gangDrin:true,zettel:true,zettelRueck:true,irr:4,irrOel:6,irrSeed:0,irrEb:1},'irrgang'],['K7 Irrgang Ebene 2 (3D)',{...F6,spitzhacke:true,seil:true,verhaftet:true,kerkerHi:true,brutusWeg:true,kammLeer:true,zelleHi:true,flucht:4,fluchtSteine:[[2,3],[5,1],[1,5],[4,4]],gangOffen:true,gangLicht:true,gangDrin:true,zettel:true,zettelRueck:true,irr:0,irrOel:6,irrSeed:0,irrEb:3,irrSchacht:true,irrNachgef:true,spitzhacke:true},'irrgang'],['K7 Finale: Kirche',{...F6,spitzhacke:true,seil:true,verhaftet:true,kerkerHi:true,brutusWeg:true,kammLeer:true,zelleHi:true,flucht:4,fluchtSteine:[[2,3],[5,1],[1,5],[4,4]],gangOffen:true,gangLicht:true,gangDrin:true,zettel:true,zettelRueck:true,irr:7,irrEb:3,irrNachgef:true,spitzhacke:true},'kirche'],['K7 Prototyp: Grubenbahn',{...F6,verhaftet:true,kerkerHi:true,brutusWeg:true,kammLeer:true,zelleHi:true,flucht:4,fluchtSteine:[[2,3],[5,1],[1,5],[4,4]],gangOffen:true,gangLicht:true,gangDrin:true,zettel:true,zettelRueck:true,irr:0,irrOel:6,irrSeed:0,bahn:null},'bahn'],['K7 Prototyp: Fluss',{...F6,verhaftet:true,kerkerHi:true,brutusWeg:true,kammLeer:true,zelleHi:true,flucht:4,fluchtSteine:[[2,3],[5,1],[1,5],[4,4]],gangOffen:true,gangLicht:true,gangDrin:true,zettel:true,zettelRueck:true,irr:0,irrOel:6,irrSeed:0,fluss:null},'fluss']];
  const st=document.createElement('style');st.textContent=`#tlPanel{opacity:.6;transition:opacity .2s;position:fixed;right:8px;bottom:8px;flex-wrap:nowrap!important;z-index:9999;background:#1d1208ee;color:#fff3d6;border:2px solid #ffd34d;border-radius:8px;padding:8px;font:400 14px var(--ui);display:flex;gap:6px;align-items:center;flex-wrap:wrap;max-width:96vw}@media(max-width:700px){#tlPanel{flex-wrap:wrap!important}}
#tlPanel:hover,#tlPanel:focus-within{opacity:1}#tlPanel b{font-family:var(--px);font-size:10px;color:#ffd34d;margin-right:4px}#tlPanel select,#tlPanel button{font:400 14px var(--ui);padding:4px 8px;border-radius:4px;border:1px solid #ffd34d;background:#3a2414;color:#fff3d6;cursor:pointer}#tlPanel button.main{background:#ffd34d;color:#2a1608}#tlPanel.min>:not(#tlMin):not(b){display:none}`;document.head.appendChild(st);
  const p=document.createElement('div');p.id='tlPanel';p.setAttribute('role','region');p.setAttribute('aria-label','Testlauf');
  p.innerHTML=`<b>TESTLAUF</b><select id="tlSel" aria-label="Spielstand">${PRE.map((x,i)=>`<option value="${i}">${x[0]}</option>`).join('')}</select><button id="tlGo">Los</button><button class="main" id="tlSolve" title="Löst die offene Aufgabe richtig">Lösen</button><button id="tlReset">Zurücksetzen</button><button id="tlMin" title="Ein-/ausklappen">–</button>`;
  try{if(sessionStorage.getItem('tlGo'))$('intro').classList.add('hide')}catch(e){}
  try{const v=sessionStorage.getItem('tlSel');if(v)p.querySelector('#tlSel').value=v}catch(e){}
  const put=()=>{if(!p.isConnected)document.body.appendChild(p)};if(document.body)put();else addEventListener('DOMContentLoaded',put);
  const setState=(isl,sc)=>{const eq=(P()&&P().eq)||{};const pr={t:20,eq,inv:{},score:0,isl:JSON.parse(JSON.stringify(isl))};if(Object.keys(isl).length)pr.tour=true;db={cur:'Testlauf',p:{Testlauf:pr}};save();try{sessionStorage.setItem('tlGo',sc);sessionStorage.setItem('tlSel',$('tlSel').value)}catch(e){}location.reload()};
  p.querySelector('#tlGo').onclick=()=>{const x=PRE[+$('tlSel').value];setState(x[1],x[2])};
  p.querySelector('#tlReset').onclick=()=>{$('tlSel').value='0';setState({},'strand')};
  p.querySelector('#tlMin').onclick=()=>{p.classList.toggle('min');$('tlMin').textContent=p.classList.contains('min')?'+':'–'};
  // offene Aufgabe richtig ausfüllen und abschicken
  const fill=(id,v)=>{const e=$(id);if(e&&!e.disabled){e.value=String(v);return true}return false},dec=v=>String(Math.round(v*1e4)/1e4);
  const draw=()=>{if(!H.cur||!H.cur.f||H.checked)return;const pts=[];for(let k=0;k<=300;k++){const x=-U*.97+U*1.94*k/300,y=H.cur.f(x);if(isFinite(y)&&Math.abs(y)<U*.97)pts.push([(x+U)/(2*U),(U-y)/(2*U)]);else if(pts.length){H.strokes.push({era:false,p:pts.splice(0)})}}if(pts.length)H.strokes.push({era:false,p:pts});redraw()};
  const click=id=>{const b=$(id);if(b&&!b.disabled){b.click();return true}return false},sub=id=>{const f=$(id);if(f){f.requestSubmit();return true}return false};
  p.querySelector('#tlSolve').onclick=()=>{
    if($('fWall')&&typeof fluchtSolve==='function'){fluchtSolve();return}
    if(!$('task').classList.contains('show')){toast(ICON.auftrag,'Testlauf','Keine Aufgabe offen.');return}
    if($('igK')&&scene==='irrgang'){const st=IG_STEPS[igS().irr],v=igV(st.at,st.to),i=st.opt.findIndex(o=>o.every((x,j)=>x===v[j]));$('igK').querySelectorAll('button')[i].click();return}
    if($('igB')&&scene==='irrgang'){const st=IG_STEPS[igS().irr];['r','s','t'].forEach((c,i)=>fill('igb'+c,String(st.rst[i])));sub('igB');return}
    if(scene==='irrgang'&&typeof igSeilFehlt==='function'&&igSeilFehlt()){USE_ON.seil('Eisenhaken');return}
    if($('igC')&&scene==='irrgang'){const st=IG_STEPS[igS().irr];['a','b','c'].forEach((c,i)=>fill('igc'+c,String(st.koef[i])));sub('igC');return}
    if($('igL')&&scene==='irrgang'){const st=IG_STEPS[igS().irr];const v=igV(st.at,st.to);fill('igl',Math.hypot(...v).toFixed(2));sub('igL');return}
    if($('igF')&&typeof IG_STEPS!=='undefined'&&scene==='irrgang'){const st=IG_STEPS[igS().irr];if(st){const v=igPunktFrage(st)?IG_N[st.to]:igV(st.at,st.to);['x','y','z'].slice(0,st.dim).forEach((c,i)=>fill('ig'+c,dec(v[i])));if($('iglg'))fill('iglg',Math.hypot(v[0],v[1]).toFixed(2));sub('igF');return}}
    if($('vpF')&&typeof vpLoesung==='function'){const v=vpLoesung();if(v){fill('vpx',dec(v[0]));fill('vpy',dec(v[1]));sub('vpF');return}}
    if($('aIn')&&TPQ){fill('aIn',dec(TPQ.ans));sub('aF');return}
    if($('bF')&&BQ){if(BQ.two){fill('b1',BQ.two[0]);fill('b2',BQ.two[1])}else fill('b1',dec(BQ.ans));sub('bF');return}
    if(JQ&&H.cur===JQ&&$('jm')){
      if(JQ.kind==='schnitt'){fill('jm',dec(JQ.sx));fill('jq',dec(JQ.sy));sub('jF');return}
      fill('jm',JQ.n+'/'+JQ.d);fill('jq',dec(JQ.q));
      if(JQ.kind==='senk'){fill('jsx',dec(JQ.S[0]));fill('jsy',dec(JQ.S[1]))}
      if($('fireJ')){draw();click('fireJ')}else sub($('jF')?'jF':'fF');return}
    if($('fireJ')){draw();click('fireJ');return}
    if($('fire')){draw();click('fire');return}
    if($('fireF')){draw();click('fireF');return}
    toast(ICON.auftrag,'Testlauf','Diese Aufgabe kann nicht automatisch gelöst werden.')};
})()}
