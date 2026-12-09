// ---------- Kapitel 5: Barbier Fidelio (Faktorisieren, Bruchterme kürzen, Bogenmass, Sinus/Kosinus, Bruchgleichungen) ----------
// Phase 1 Läuse loswerden: fak, kuerz · Phase 2 Barbierstange: bog, sin · Phase 3 Wachen des Gouverneurs: bgl, text
// Danach geht Fidelio in den Keller, und der stählerne Läusekamm liegt auf der Theke.
NPC.fidelio={name:_`Barbier Fidelio`,eq:{figur:'A',haut:'olive',frisur:'messy1',haar:'black',bart:'walrus',shirt:'weste',farbe:'maroon',guertel:'leder',hose:'streifen',schuhe:'stiefel'}};
ICON.kamm=pix(16,16,R=>{R(2,4,12,3,'#8a8a96');R(2,4,12,1,'#d8d8e0');for(let k=0;k<6;k++)R(3+k*2,7,1,6,k%2?'#6a6a76':'#a8a8b4');R(2,4,1,9,'#6a6a76');R(13,4,1,9,'#6a6a76');R(5,9,1,1,'#2a1a0a');R(9,11,1,1,'#2a1a0a')});
const BARB_ZIEL=6,BARB_ORDER=['fak','kuerz','bog','sin','bgl','text'];
TRACKS.barbier=TRACKS.taverne;
let barbBG=null,barbTimer=0,BQ=null;

// ---- kleiner Termparser: Zahlen, x, π, + − · / ^, Klammern, implizite Multiplikation ----
function bParse(src){
  let s=String(src).replace(/[−–]/g,'-').replace(/[·×∙*]/g,'*').replace(/:/g,'/').replace(/,/g,'.').replace(/²/g,'^2').replace(/³/g,'^3').replace(/pi/gi,'π').replace(/\s+/g,'');
  if(!s)return null;const tk=[];let i=0;
  while(i<s.length){const ch=s[i];if(/[0-9.]/.test(ch)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;tk.push({t:'n',v:parseFloat(s.slice(i,j))});i=j;continue}
    if(ch==='x'||ch==='X'){tk.push({t:'x'});i++;continue}if(ch==='π'){tk.push({t:'n',v:Math.PI,pi:1});i++;continue}if('+-*/^()'.includes(ch)){tk.push({t:ch});i++;continue}return null}
  const out=[];for(let k=0;k<tk.length;k++){const a=tk[k],b=tk[k+1];out.push(a);if(b&&(a.t==='n'||a.t==='x'||a.t===')')&&(b.t==='n'||b.t==='x'||b.t==='('))out.push({t:'*',imp:1})}
  let p=0;const peek=()=>out[p],eat=t=>{if(out[p]&&out[p].t===t){p++;return true}return false};
  function E(){let n=T();while(peek()&&(peek().t==='+'||peek().t==='-')){const o=out[p++].t;n={t:o,a:n,b:T()}}return n}
  function T(){let n=F();while(peek()&&(peek().t==='*'||peek().t==='/')){const o=out[p++].t;n={t:o,a:n,b:F()}}return n}
  function F(){const b=U_();if(eat('^'))return{t:'^',a:b,b:F()};return b}
  function U_(){if(eat('-'))return{t:'neg',a:U_()};if(eat('+'))return U_();return Pr()}
  function Pr(){const k=out[p];if(!k)throw 0;if(k.t==='n'){p++;return{t:'n',v:k.v,pi:k.pi}}if(k.t==='x'){p++;return{t:'x'}}if(eat('(')){const n=E();if(!eat(')'))throw 0;return n}throw 0}
  try{const ast=E();if(p!==out.length)return null;return ast}catch(e){return null}}
function bEval(n,x){switch(n.t){case 'n':return n.v;case 'x':return x;case 'neg':return -bEval(n.a,x);case '+':return bEval(n.a,x)+bEval(n.b,x);case '-':return bEval(n.a,x)-bEval(n.b,x);case '*':return bEval(n.a,x)*bEval(n.b,x);case '/':return bEval(n.a,x)/bEval(n.b,x);case '^':return Math.pow(bEval(n.a,x),bEval(n.b,x))}return NaN}
const bHasX=n=>n.t==='x'||(n.a&&bHasX(n.a))||(n.b&&bHasX(n.b));
const bHasPi=n=>(n.t==='n'&&n.pi)||(n.a&&bHasPi(n.a))||(n.b&&bHasPi(n.b));
// Produkt aus mindestens zwei Faktoren mit x, oder Konstante mal Faktor, oder Potenz eines Faktors
const bIsProduct=n=>{if(n.t==='neg')return bIsProduct(n.a);if(n.t==='^')return bHasX(n.a);if(n.t==='*')return bHasX(n.a)||bHasX(n.b);return false};
const bSame=(ast,f,xs)=>xs.every(x=>{const a=bEval(ast,x),b=f(x);return isFinite(a)&&isFinite(b)&&Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b))});
const bNums=v=>String(v).replace(/[−–]/g,'-').replace(/[{}\s]/g,' ').split(/[;,\s]+/).filter(Boolean).map(parseNum);
const sgn=(v,first)=>v<0?(first?'−':' − ')+Math.abs(v):(first?''+v:' + '+v);
const lin=(c)=>c===0?'<i>x</i>':`(<i>x</i>${sgn(c)})`;
const poly2=(b,c)=>`<i>x</i><sup>2</sup>${b?(b<0?' − ':' + ')+(Math.abs(b)===1?'':Math.abs(b))+'<i>x</i>':''}${c?sgn(c):''}`;

function genBarb(kind){
  for(let tries=0;tries<200;tries++){
    if(kind==='fak'){const typ=pick(['gem','bin','quad','tri']);
      if(typ==='gem'){const a=pick([2,3,4,5]),b=pick([1,2,3,-1,-2,-3]);const t=`${a}<i>x</i><sup>2</sup>${sgn(a*b)}<i>x</i>`;return{kind,t,f:x=>a*x*x+a*b*x,sol:`${a}<i>x</i>(<i>x</i>${sgn(b)})`}}
      if(typ==='bin'){const k=pick([2,3,4,5,6,7]);return{kind,t:`<i>x</i><sup>2</sup> − ${k*k}`,f:x=>x*x-k*k,sol:`(<i>x</i> + ${k})(<i>x</i> − ${k})`}}
      if(typ==='quad'){const k=pick([1,2,3,4,5,-1,-2,-3,-4,-5]);return{kind,t:poly2(2*k,k*k),f:x=>(x+k)**2,sol:`(<i>x</i>${sgn(k)})<sup>2</sup>`}}
      const p=ri(-6,6),q=ri(-6,6);if(!p||!q||p===q||p===-q)continue;return{kind,t:poly2(p+q,p*q),f:x=>(x+p)*(x+q),sol:`(<i>x</i>${sgn(p)})(<i>x</i>${sgn(q)})`}}
    if(kind==='kuerz'){const a=ri(-5,5),b=ri(-5,5),c=ri(-5,5);if(new Set([a,b,c]).size<3)continue;
      return{kind,t:`<span class="fr"><span>${poly2(a+b,a*b)}</span><span>${poly2(a+c,a*c)}</span></span>`,f:x=>(x+b)/(x+c),cut:-a,ex:[-a,-c].sort((u,v)=>u-v),sol:`<span class="fr"><span>${lin(b)}</span><span>${lin(c)}</span></span>`}}
    if(kind==='bog'){const deg=pick([30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360]),g=gcd(deg,180),num=deg/g,den=180/g,rad=`${num===1?'':num}π${den===1?'':'/'+den}`;
      return pick([0,1])?{kind,dir:'d2r',deg,rad,ans:deg*Math.PI/180}:{kind,dir:'r2d',deg,rad,ans:deg}}
    if(kind==='sin'){const A=pick([1,2,0.5,-1]),b=pick([1,1,2,0.5]),d=pick([0,0,1,-1]),co=pick([0,1]);if(b===0.5&&A===0.5)continue;
      const fn=co?Math.cos:Math.sin,As=A===1?'':A===-1?'−':A===0.5?fr(1,2)+'·':A+'·',bs=b===1?'':b===0.5?fr(1,2):b,arg=`${bs}<i>x</i>`;
      return{kind,trig:1,f:x=>A*fn(b*x)+d,t:`<i>y</i> = ${As}${co?'cos':'sin'}(${arg})${d?sgn(d):''}`,pts:[],A,b,d,co}}
    if(kind==='bgl'){const typ=pick(['lin','lin','falle']);
      if(typ==='lin'){const a=ri(1,6),b=ri(1,6),p=ri(-4,4),q=ri(-4,4);if(a===b||p===q)continue;const x=(a*q-b*p)/(a-b);if(!Number.isInteger(x)||x===p||x===q||Math.abs(x)>12)continue;
        return{kind,t:`<span class="fr"><span>${a}</span><span>${lin(-p)}</span></span> = <span class="fr"><span>${b}</span><span>${lin(-q)}</span></span>`,ex:[p,q].sort((u,v)=>u-v),L:[x],sol:`${a}·${lin(-q)} = ${b}·${lin(-p)}<br><i>x</i> = ${x}`}}
      const p=pick([2,3,4,5,-2,-3]);return{kind,t:`<span class="fr"><span><i>x</i><sup>2</sup></span><span>${lin(-p)}</span></span> = <span class="fr"><span>${p*p}</span><span>${lin(-p)}</span></span>`,ex:[p],L:[-p],sol:_`<i>x</i><sup>2</sup> = ${p*p}, also <i>x</i> = ${p} oder <i>x</i> = ${-p}.<br><i>x</i> = ${p} liegt nicht in 𝔻 (Scheinlösung).`}}
    if(kind==='text'){const typ=pick(['arbeit','misch']);
      if(typ==='arbeit'){const [T1,Tt]=pick([[10,6],[12,4],[6,4],[20,12],[15,10],[12,8]]),x=T1*Tt/(T1-Tt);return{kind,ctx:_`Fidelio allein entlaust die ganze Wache in ${T1} Stunden. Mit deiner Hilfe schafft ihr es zusammen in ${Tt} Stunden. Wie lange <i>x</i> bräuchtest du allein?`,ans:x,u:_`Stunden`,sol:`${fr(1,T1)} + ${fr(1,'<i>x</i>')} = ${fr(1,Tt)}<br><i>x</i> = ${x}`}}
      const [g,V,c]=pick([[30,120,15],[20,80,10],[40,160,16],[25,100,10],[30,90,12]]),x=g/(c/100)-g-V;if(x<=0)continue;
      return{kind,ctx:_`Das Wundermittel enthält ${g} g Kräuter in ${V} ml Rum. Damit es die Haut der Wachen nicht verbrennt, darf der Anteil der Kräuter nur noch ${c} % betragen. Wie viel Rum <i>x</i> (in ml) muss Fidelio dazugiessen?`,ans:x,u:'ml',sol:`${fr(g,`${g} + ${V} + <i>x</i>`)} = ${c/100}<br><i>x</i> = ${x}`}}
  }}

const BI={fak:_`Faktorisieren`,kuerz:_`Bruchterm kürzen`,bog:_`Bogenmass`,sin:_`Sinus- und Kosinusfunktion`,bgl:_`Bruchgleichung`,text:_`Textaufgabe`};
function talkFidelio(){const s=S(),n=s.barb||0,F=NPC.fidelio.name;
  if(!P()){openWho();return}
  if(n===0&&!s.barbHi){s.barbHi=true;save();say(F,_`Ah, ein Kunde! Fidelio, Barbier, Bader und Zahnzieher, zu Diensten. Lass sehen... Bei allen Seeschlangen, <b>Läuse</b>! Die kriegen wir weg. Aber mein <b>Wundermittel</b> wirkt nur, wenn die Rezeptur stimmt, und die ist leider in meiner krakeligen Schrift notiert. Hilf mir, sie zu entwirren: <b>Faktorisieren</b> und <b>Kürzen</b>!`,[[_`Los geht's`,startBarb],[_`Später`,()=>say(F,_`Kratz dich nicht zu sehr!`)]]);return}
  if(n<2)say(F,_`Noch ${2-n} Rezeptzeilen, dann sind die Läuse Geschichte.`,[[_`Weiter`,startBarb]]);
  else if(n<4)say(F,_`Meine <b>Barbierstange</b> dreht sich nicht mehr richtig. Wie weit sie sich dreht, misst man im <b>Bogenmass</b>, und wie die roten Streifen auf und ab wandern, zeigt eine <b>Sinuskurve</b>. Hilf mir, sie einzustellen!`,[[_`Weiter`,startBarb]]);
  else if(n<BARB_ZIEL)say(F,_`Morgen früh kommt die ganze <b>Wache des Gouverneurs</b> zum Entlausen, dreissig Mann! Hilf mir mit der Rechnung, das sind lauter <b>Bruchgleichungen</b>.`,[[_`Weiter`,startBarb]]);
  else say(F,_`Danke für deine Hilfe! Jede weitere Aufgabe bringt eine Dublone.`,[[_`Weiter üben`,startBarb],[_`Zurück ins Dorf`,()=>go('dorf')]]);
}
function startBarb(keep){keep=keep===true;const s=S(),n=s.barb||0,seed=newSeed(keep),done=n>=BARB_ZIEL;
  const kind=seeded(seed,()=>!done?BARB_ORDER[n]:pick(['fak','kuerz','bog','sin','bgl','text']));BQ=seeded(seed+1,()=>genBarb(kind));CUR={f:startBarb,seed};
  const t=$('task');t.classList.add('show');const head=(done?_`FREIES ÜBEN`:_`AUFGABE ${n+1} VON ${BARB_ZIEL}`)+' · '+BI[kind];
  const prog=`<div class="prog">${Array.from({length:BARB_ZIEL},(_,i)=>`<i class="${i<Math.min(n,BARB_ZIEL)?'on':''}"></i>`).join('')}</div>`;
  const inp=(id,lab,ph)=>`<span class="unit">${lab}</span><input id="${id}" inputmode="text" autocomplete="off" aria-label="${lab.replace(/<[^>]+>/g,'')}" placeholder="${ph||''}">`;
  let body='';
  if(kind==='fak')body=`<p>${_`Schreibe den Term als Produkt:`}</p><div class="term">${BQ.t}</div><form class="ans" id="bF">${inp('b1','=',_`z. B. (x+3)(x−3)`)}<button class="main">${_`Prüfen`}</button></form><p class="hint" style="margin:0">${_`Klammern und x tippen, Potenzen mit ^ (z. B. (x−2)^2).`}</p>`;
  if(kind==='kuerz')body=`<p>${_`Gib die Definitionsmenge an und kürze den Bruchterm so weit wie möglich:`}</p><div class="term">${BQ.t}</div><form class="ans" id="bF" style="flex-wrap:wrap">${inp('b2','𝔻 = ℝ \\ {',_`z. B. −2; 3`)}<span class="unit">}</span>${inp('b1',_`gekürzt:`,_`z. B. (x−2)/(x+2)`)}<button class="main">${_`Prüfen`}</button></form>`;
  if(kind==='bog')body=BQ.dir==='d2r'?`<p>${_`Die Barbierstange soll sich um ${BQ.deg}° drehen. Wie viel ist das im Bogenmass?`}</p><form class="ans" id="bF">${inp('b1','=',_`z. B. 3π/4`)}<button class="main">${_`Prüfen`}</button></form><p class="hint" style="margin:0">${_`Mit π schreiben, z. B. 2π/3 oder π/6.`}</p>`
    :`<p>${_`Die Barbierstange hat sich um ${BQ.rad} gedreht. Wie viele Grad sind das?`}</p><form class="ans" id="bF">${inp('b1','=','')}<span class="unit">°</span><button class="main">${_`Prüfen`}</button></form>`;
  if(kind==='bgl')body=`<p>${_`Löse die Bruchgleichung. Gib zuerst die Definitionsmenge an.`}</p><div class="term">${BQ.t}</div><form class="ans" id="bF" style="flex-wrap:wrap">${inp('b2','𝔻 = ℝ \\ {',_`z. B. 1; −1`)}<span class="unit">}</span>${inp('b1','𝕃 = {',_`leer lassen, wenn keine`)}<span class="unit">}</span><button class="main">${_`Prüfen`}</button></form>`;
  if(kind==='text')body=`<p>${BQ.ctx}</p><form class="ans" id="bF">${inp('b1','<i>x</i> =','')}<span class="unit">${BQ.u}</span><button class="main">${_`Prüfen`}</button></form><p class="hint" style="margin:0">${_`Stelle eine Bruchgleichung auf.`}</p>`;
  if(kind==='sin'){H.cur=BQ;JQ=BQ;if(!keep){H.strokes=[];H.live=null}H.checked=false;H.show=false;
    t.innerHTML=`<div class="panel"><div class="figcan chart" id="fig"><canvas id="cg"></canvas><canvas id="cs"></canvas><canvas id="ci"></canvas></div><div class="tools" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button id="tPen" class="on">${_`Stift`}</button><button id="tEra">${_`Radierer`}</button><button id="tUndo">${_`Rückgängig`}</button><button id="tClr">${_`Löschen`}</button><button id="tPalm">${_`Nur Stift zeichnet: an`}</button></div></div>
     <div class="panel order"><p class="goal">${head}</p><p>${_`So wandert ein roter Streifen der Barbierstange auf und ab. Zeichne den Graphen:`}</p><div class="term">${BQ.t}</div><button class="main" id="bDraw">${_`Stange einstellen`}</button>${prog}<div id="bRes"></div></div>`;
    setupFig();$('bDraw').onclick=()=>{if(H.checked)return;const ink=inkPts();if(ink.length<5){$('bRes').innerHTML=_`<p class="verdict no">Zeichne zuerst den Graphen.</p>`;return}H.checked=true;sol();const g=grade(ink);
      barbDone(g.ok,`<div class="sol">${BQ.t}</div>`+(g.ok?'':(g.cov<NEED_COV?_`<p>Es fehlen Teile des Graphen.</p>`:'')+(g.prec<NEED_PREC?_`<p>Teile deiner Zeichnung liegen neben dem Graphen.</p>`:'')))};
  }else{t.innerHTML=`<div class="panel order" style="grid-column:1/-1"><p class="goal">${head}</p>${body}${prog}<div id="bRes"></div></div>`;
    $('bF').onsubmit=e=>{e.preventDefault();if(BQ.done)return;const r=checkBarb();if(r===null)return;BQ.done=true;barbDone(r,`<div class="sol">${BQ.sol||(BQ.dir==='d2r'?`${BQ.deg}° = ${BQ.rad}`:`${BQ.rad} = ${BQ.deg}°`)}</div>`)};$('b1').focus({preventScroll:true})}
  t.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function checkBarb(){const q=BQ,v1=$('b1').value,msg=m=>{$('bRes').innerHTML=`<p class="verdict no">${m}</p>`;return null};
  const xs=[-3.7,-1.3,.4,1.9,2.6,4.3,5.9];
  if(q.kind==='fak'){const a=bParse(v1);if(!a)return msg(_`Das kann ich nicht lesen. Prüfe Klammern und Zeichen.`);if(!bSame(a,q.f,xs)){q.why=_`Der Term ist nicht gleichwertig.`;return false}if(!bIsProduct(a)){q.why=_`Gleichwertig, aber noch kein Produkt.`;return false}return true}
  if(q.kind==='kuerz'){const D=bNums($('b2').value),a=bParse(v1);if(!a)return msg(_`Den gekürzten Term kann ich nicht lesen.`);
    const dOk=D.length===q.ex.length&&D.slice().sort((u,v)=>u-v).every((v,i)=>Math.abs(v-q.ex[i])<1e-9),eq=bSame(a,q.f,xs),red=isFinite(bEval(a,q.cut));
    q.why=!dOk?_`Die Definitionsmenge stimmt nicht.`:!eq?_`Der Term ist nicht gleichwertig.`:!red?_`Du kannst noch weiter kürzen.`:'';return dOk&&eq&&red}
  if(q.kind==='bog'){if(q.dir==='d2r'){const a=bParse(v1);if(!a||bHasX(a))return msg(_`Schreibe das Ergebnis mit π, z. B. 3π/4.`);if(!bHasPi(a))return msg(_`Bitte mit π schreiben, z. B. 3π/4.`);return Math.abs(bEval(a,0)-q.ans)<1e-6}
    const v=parseNum(v1);if(!isFinite(v))return msg(_`Gib eine Zahl ein.`);return Math.abs(v-q.ans)<.01}
  if(q.kind==='bgl'){const D=bNums($('b2').value),L=v1.trim()?bNums(v1):[];if(D.some(v=>!isFinite(v))||L.some(v=>!isFinite(v)))return msg(_`Gib Zahlen ein, getrennt mit Strichpunkt.`);
    const same=(A,B)=>A.length===B.length&&A.slice().sort((u,v)=>u-v).every((v,i)=>Math.abs(v-B.slice().sort((u,w)=>u-w)[i])<1e-6),dOk=same(D,q.ex),lOk=same(L,q.L);
    q.why=!dOk?_`Die Definitionsmenge stimmt nicht.`:!lOk?(L.some(v=>q.ex.includes(v))?_`Diese Zahl liegt nicht in 𝔻. Das ist eine Scheinlösung!`:_`Die Lösungsmenge stimmt nicht.`):'';return dOk&&lOk}
  if(q.kind==='text'){const v=parseNum(v1);if(!isFinite(v))return msg(_`Gib eine Zahl ein.`);return Math.abs(v-q.ans)<=Math.max(.06,.01*Math.abs(q.ans))}
}
function barbDone(ok,solHtml){const s=S(),p=P(),F=NPC.fidelio.name;let extra='';stat('barb',ok);
  if(ok){p.t+=1;p.score=(p.score||0)+1;if((s.barb||0)<BARB_ZIEL){s.barb=(s.barb||0)+1;
      if(s.barb===2){s.laeuseWeg=true;extra=_` Die <b>Läuse</b> sind weg!`;setTimeout(()=>toast(ICON.kamm,_`Endlich`,_`Keine Läuse mehr`),700);quest()}
      if(s.barb===4){s.stange=true;p.t+=3;extra=_` Die <b>Barbierstange</b> dreht sich wieder, +3 Dublonen!`}
      if(s.barb>=BARB_ZIEL){s.barbFertig=true;p.t+=5;extra=_` Fidelio ist gerettet, +5 Dublonen!`}}
    save();hud();document.querySelectorAll('.prog i').forEach((b,i)=>b.classList.toggle('on',i<Math.min(s.barb,BARB_ZIEL)));
    if(s.barbFertig&&!s.kamm&&extra)setTimeout(fidelioKeller,1200);
    else say(F,pick([_`Bravissimo!`,_`Haarscharf richtig!`,_`So glatt wie eine frische Rasur!`])+(s.barb<BARB_ZIEL?_` Noch ${BARB_ZIEL-s.barb}.`:''));
  }else say(F,BQ&&BQ.why?BQ.why:pick([_`Hm, das stimmt noch nicht. Schau dir die Lösung an.`,_`Daneben, wie ein zitternder Rasierer.`]));
  $('bRes').innerHTML=`<p class="verdict ${ok?'ok':'no'}">${ok?_`Richtig! +1 Dublone.`+extra:_`Leider falsch.`+(BQ&&BQ.why?' '+BQ.why:'')}</p>${solHtml}<p style="margin-top:12px"><button class="main" id="bNx">${_`Nächste Aufgabe`}</button> <button id="bDf">${_`Zurück ins Dorf`}</button></p>`;
  $('bNx').onclick=()=>startBarb();$('bDf').onclick=()=>go('dorf');
}
// Fidelio geht in den Keller: Gelegenheit, den Läusekamm einzustecken
function fidelioKeller(){const F=NPC.fidelio.name;$('task').classList.remove('show');
  say(F,_`Geschafft, die Rechnung geht auf! Aber der Rum reicht nie im Leben für dreissig Wachen... Ich hole Nachschub aus dem Keller. Und <b>nichts anfassen</b>, hörst du?`);
  setTimeout(()=>{const f=$('fidelio');if(f)f.style.display='none';barbKammHot()},2200)}
function barbKammHot(){const s=S();if(s.kamm||!$('stage'))return;const old=document.querySelector('[data-k="Läusekamm"]');if(old)old.remove();
  hot(238,104,26,14,'Läusekamm',()=>walkTo(228,()=>say(me_(),_`Da liegt Fidelios stählerner <b>Läusekamm</b>. Er hat gesagt, die Zähne verbiegen sich nie... und ein paar Läuse zappeln noch darin.`,[[_`Den Läusekamm einstecken`,()=>{s.kamm=true;save();SCN.barbier(0,true);const h=document.querySelector('[data-k="Läusekamm"]');if(h)h.remove();toast(ICON.kamm,_`Eingesteckt`,_`Läusekamm`);say(me_(),_`Psst... Wer weiss, wofür der noch gut ist.`);setTimeout(fidelioZurueck,2600)}],[_`Lieber liegen lassen`,()=>{say(me_(),_`Besser nicht.`);setTimeout(fidelioZurueck,1600)}]])));
}
function fidelioZurueck(){const f=$('fidelio');if(f)f.style.display='';say(NPC.fidelio.name,S().kamm?_`So, der Rum ist da! Hm, wo habe ich bloss meinen Kamm hingelegt? Egal, ich habe noch einen alten. Danke für alles, komm jederzeit wieder!`:_`So, der Rum ist da! Danke für alles, komm jederzeit wieder!`,[[_`Weiter üben`,startBarb],[_`Zurück ins Dorf`,()=>go('dorf')]])}
const me_=()=>P()?esc(db.cur):_`Du`;

// ---- Szene: Barbierstube bei Nacht, warmes Lampenlicht, Spiegel, Stuhl, Theke mit Kamm ----
SCN.barbier=function(t,force){const first=t===undefined;t=t||0;sd=61;const kamm=!!S().kamm;
  if(!barbBG||force||barbBG._k!==kamm){const c=document.createElement('canvas');c.width=320;c.height=180;barbBG=c;c._k=kamm;G=c.getContext('2d');
   // Wand: Putz oben, Holztäfer unten, Fachwerkbalken
   for(let y=0;y<120;y++)for(let x=0;x<320;x++){const n=hsh(x,y);R(x,y,1,1,y<84?(n<.05?'#c8b890':n<.5?'#e0d2b0':'#d8caa8'):(x%16===0?'#3a2414':y===84||y===85?'#5e3a1a':n<.5?'#7a4a24':'#6e4220'))}
   for(const x of [0,96,224,318])R(x,0,6,84,'#4a2c16');R(0,0,320,8,'#3a2414');R(0,8,320,2,'#5e3a1a');
   // Boden: Schachbrettfliesen in Perspektive
   for(let y=120;y<180;y++){const sc=(y-40)/140;for(let x=0;x<320;x++){const xb=160+(x-160)/sc,zb=(y-120)/sc,cell=(Math.floor((xb+800)/22)+Math.floor(zb/14))%2;R(x,y,1,1,cell?(hsh(x,y)<.5?'#e8e0d0':'#ddd4c4'):(hsh(x,y)<.5?'#2a2430':'#342c3a'))}}
   R(0,118,320,3,'#3a2414');
   // Fenster links mit Nachthimmel und gegenüberliegendem Haus
   R(22,20,48,48,'#3a2414');R(25,23,42,42,'#16205a');for(let k=0;k<18;k++)R(26+(k*7)%40,24+(k*11)%40,1,1,'#a0b0e0');R(30,44,16,21,'#24306a');R(34,50,4,5,'#ffe9a8');R(46,23,2,42,'#3a2414');R(25,43,42,2,'#3a2414');R(20,68,52,4,'#5e3a1a');
   // grosser Spiegel mit Goldrahmen, darin der Raum gespiegelt
   R(116,18,68,62,'#8a6a2a');R(118,20,64,58,'#c8a050');R(121,23,58,52,'#9ab0b8');for(let y=23;y<75;y++)for(let x=121;x<179;x++){if(hsh(x,y)<.3)R(x,y,1,1,'#a8c0c8')}R(121,58,58,17,'#6a7a80');R(140,40,20,28,'#4a3a3a');R(124,26,6,40,'#d8e8ec88');R(132,26,2,30,'#d8e8ec66');for(let k=0;k<6;k++){R(114+k*14,15,6,4,'#c8a050')}
   // Theke rechts mit Becken, Messern, Flaschen, Handtüchern
   R(210,102,104,18,'#6b4220');R(208,100,108,4,'#a8703a');R(210,104,104,1,'#3a2414');for(let k=214;k<312;k+=24)R(k,106,20,12,'#5e3a1a');
   R(226,92,20,8,'#f4f0e8');R(228,92,16,2,'#c8d8e0');R(222,96,4,4,'#f4f0e8');
   for(const [x,c,h] of [[256,'#2f6a32',14],[262,'#8a2a24',11],[268,'#3a4a7a',16],[274,'#c8a050',9],[296,'#5aa060',12]]){R(x,100-h,5,h,c);R(x+1,100-h-3,3,3,c);R(x+1,100-h+1,1,h-3,'#ffffff55')}R(296,85,5,3,'#e8dcc0');
   R(282,92,12,8,'#f4f4f4');R(282,95,12,1,'#d8d8e0');R(282,90,12,2,'#e8e8f0');
   R(246,98,8,1,'#d8d8e0');R(246,99,3,1,'#5e3a1a');
   if(!kamm){R(240,97,14,3,'#a8a8b4');R(240,97,14,1,'#e8e8f0');for(let k=0;k<7;k++)R(240+k*2,100,1,2,'#8a8a96');R(243,99,1,1,'#2a1a0a');R(249,99,1,1,'#2a1a0a')}
   // Regal mit Wundermittel und Tiegeln
   R(214,44,98,3,'#5e3a1a');R(214,47,98,1,'#3a2414');for(const [x,c,w,h] of [[218,'#4a8a3a',10,14],[232,'#c0242c',6,10],[242,'#e8dcc0',8,8],[254,'#3a6a9a',6,12],[264,'#4a8a3a',12,16],[280,'#8a6a2a',8,10],[292,'#e8dcc0',10,8]]){R(x,44-h,w,h,c);R(x,44-h,w,2,'#ffffff44')}R(264,33,12,3,'#e8dcc0');R(266,34,8,1,'#2f6a32');
   // Barbierstuhl mit rotem Leder und Messingfuss
   {const cx=168,cy=150;R(cx-14,cy+12,28,4,'#00000055');R(cx-3,cy,6,12,'#c8a050');R(cx-10,cy+10,20,3,'#a88a3a');R(cx-16,cy-14,32,10,'#8a1e1a');R(cx-16,cy-14,32,2,'#b83a30');R(cx-14,cy-40,28,26,'#8a1e1a');R(cx-12,cy-38,24,22,'#a02824');for(let k=0;k<3;k++)R(cx-10+k*8,cy-36,4,18,'#7a1814');R(cx-8,cy-48,16,8,'#8a1e1a');R(cx-6,cy-46,12,4,'#a02824');
     R(cx-20,cy-20,6,4,'#c8a050');R(cx+14,cy-20,6,4,'#c8a050');R(cx-20,cy-18,6,2,'#8a1e1a');R(cx+14,cy-18,6,2,'#8a1e1a');R(cx-8,cy-4,16,3,'#c8a050')}
   // Plakat «Rasur 2 Dublonen»
   R(76,24,30,22,'#f0e0b8');R(78,27,26,2,'#8a2a24');for(let k=0;k<3;k++)R(79,32+k*4,22-k*4,1,'#8a7a68');R(76,24,30,1,'#c8b088');
   // Licht von der Lampe in der Mitte und vom Fenster, gerastert
   {const im=G.getImageData(0,0,320,180),D=im.data,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],SRC=[[160,24,1.1,150],[260,60,.45,70],[46,44,.2,40]];
    for(let y=0;y<180;y++)for(let x=0;x<320;x++){let L=.3;for(const [sx,sy,I,Rr] of SRC){const d=Math.hypot(x-sx,(y-sy)*1.1);if(d<Rr)L+=I*Math.pow(1-d/Rr,1.5)}L=Math.min(1.12,L);const q=.13,lv=Math.floor(L/q+B4[(y&3)*4+(x&3)]/16)*q,i=(y*320+x)*4;D[i]=Math.min(255,D[i]*lv*1.05);D[i+1]=Math.min(255,D[i+1]*lv*.96);D[i+2]=Math.min(255,D[i+2]*lv*.82)}
    G.putImageData(im,0,0)}
   G=g}
  g.drawImage(barbBG,0,0);
  // Hängelampe mit Flamme
  R(159,0,2,14,'#3a3a44');R(153,14,14,10,'#c8a050');R(155,16,10,6,'#ffe9a8');{const f=t%3;R(159,17-f%2,2,3,'#ffb040');R(159,16-(f>1?1:0),1,2,'#fff6c0')}
  // die Barbierstange draussen vor dem Fenster dreht sich (repariert erst nach der zweiten Phase)
  {const sp=S().stange?t*.6:t*.06;for(let y=26;y<62;y++)for(let x=0;x<4;x++){const k=((y+x*1.2+sp)%9+9)%9;R(60+x,y,1,1,k<3?'#b02a34':k<4.5?'#e8e8f0':k<7.5?'#2e4ab8':'#e8e8f0')}R(59,24,6,2,'#c8a050');R(59,62,6,2,'#c8a050')}
  if(first&&!RM){clearInterval(barbTimer);let k=0;barbTimer=setInterval(()=>{if(scene!=='barbier'){clearInterval(barbTimer);return}SCN.barbier(++k)},120)}
};
ENTER.barbier=function(){layer.classList.add('warm');const s=S();boatAt='dorf';PL=player(90,170);PL._x=90;
  const f=sprite(NPC.fidelio.eq,204,160);f.id='fidelio';layer.appendChild(f);
  hot(186,100,36,64,'Rede mit Barbier Fidelio',()=>walkTo(170,talkFidelio));
  hot(0,130,40,50,'Zurück ins Dorf',()=>go('dorf'));tag(18,134,_`← Dorf`);
  if(s.barbFertig&&!s.kamm){say(NPC.fidelio.name,_`Ah, du schon wieder! Moment, ich hole nur schnell etwas aus dem Keller...`);setTimeout(()=>{if(scene!=='barbier')return;f.style.display='none';barbKammHot();setTimeout(()=>{if(scene==='barbier'&&f.style.display==='none'&&!S().kamm)fidelioZurueck()},9000)},1800)}
  else setTimeout(()=>{if(scene==='barbier')walkTo(170,talkFidelio)},1600);
};
