// ---------- Kapitel 5: Barbier Figaro (Faktorisieren, Bruchterme kürzen, Bogenmass, Sinus/Cosinus, Bruchgleichungen) ----------
// Phase 1 Läuse (Rezept): ein, gleich · Phase 2 Preisliste/Barbierstange: add, gbr, sond · Phase 3 Wachen des Gouverneurs: t3 (Textaufgabe 3×3)
// Danach geht Figaro in den Keller, und der stählerne Läusekamm liegt auf der Theke.
NPC.fidelio={name:_`Barbier Figaro`,eq:{figur:'A',haut:'olive',frisur:'curly_long',haar:'blonde',bart:'none',kopf:'feder',hals:'tuch',shirt:'weste',farbe:'maroon',guertel:'leder',hose:'streifen',schuhe:'stiefel'}};
ICON.kamm=pix(16,16,R=>{R(2,4,12,3,'#8a8a96');R(2,4,12,1,'#d8d8e0');for(let k=0;k<6;k++)R(3+k*2,7,1,6,k%2?'#6a6a76':'#a8a8b4');R(2,4,1,9,'#6a6a76');R(13,4,1,9,'#6a6a76');R(5,9,1,1,'#2a1a0a');R(9,11,1,1,'#2a1a0a')});
const BARB_GLSCSS=(()=>{const st=document.createElement('style');st.textContent='.gls{display:inline-flex;flex-direction:column;gap:6px;border-left:2px solid currentColor;padding:2px 0 2px 12px;text-align:left}.gls .fr{vertical-align:middle}';document.head.appendChild(st)})();
const BARB_ZIEL=4,BARB_ORDER=['qreg','qspi','qfass','qlot']; // quadratische Gleichungen (Textaufgaben); Gleichungssysteme ein, gleich, add, gbr, sond, t3 vorerst ausgeschaltet // nur Gleichungssysteme; fak, kuerz, bog, sin, bgl, text vorerst ausgeschaltet
const BARB_GLS=['ein','gleich','add','gbr','sond','g3','t3'];
let barbBG=null,barbTimer=0,BQ=null;

// ---- kleiner Termparser: Zahlen, x, π, + − · / ^, Klammern, implizite Multiplikation ----
function bParse(src){
  let s=String(src).replace(/[−–]/g,'-').replace(/[·×∙*]/g,'*').replace(/:/g,'/').replace(/,/g,'.').replace(/²/g,'^2').replace(/³/g,'^3').replace(/pi/gi,'π').replace(/\s+/g,'');
  if(!s)return null;const tk=[];let i=0;
  while(i<s.length){const ch=s[i];if(/[0-9.]/.test(ch)){let j=i;while(j<s.length&&/[0-9.]/.test(s[j]))j++;tk.push({t:'n',v:parseFloat(s.slice(i,j))});i=j;continue}
    if(/[xyzXYZ]/.test(ch)){tk.push({t:'x',n:ch.toLowerCase()});i++;continue}if(ch==='π'){tk.push({t:'n',v:Math.PI,pi:1});i++;continue}if('+-*/^()'.includes(ch)){tk.push({t:ch});i++;continue}return null}
  const out=[];for(let k=0;k<tk.length;k++){const a=tk[k],b=tk[k+1];out.push(a);if(b&&(a.t==='n'||a.t==='x'||a.t===')')&&(b.t==='n'||b.t==='x'||b.t==='('))out.push({t:'*',imp:1})}
  let p=0;const peek=()=>out[p],eat=t=>{if(out[p]&&out[p].t===t){p++;return true}return false};
  function E(){let n=T();while(peek()&&(peek().t==='+'||peek().t==='-')){const o=out[p++].t;n={t:o,a:n,b:T()}}return n}
  function T(){let n=F();while(peek()&&(peek().t==='*'||peek().t==='/')){const o=out[p++].t;n={t:o,a:n,b:F()}}return n}
  function F(){const b=U_();if(eat('^'))return{t:'^',a:b,b:F()};return b}
  function U_(){if(eat('-'))return{t:'neg',a:U_()};if(eat('+'))return U_();return Pr()}
  function Pr(){const k=out[p];if(!k)throw 0;if(k.t==='n'){p++;return{t:'n',v:k.v,pi:k.pi}}if(k.t==='x'){p++;return{t:'x',n:k.n}}if(eat('(')){const n=E();if(!eat(')'))throw 0;return n}throw 0}
  try{const ast=E();if(p!==out.length)return null;return ast}catch(e){return null}}
function bEval(n,x){switch(n.t){case 'n':return n.v;case 'x':return typeof x==='object'?x[n.n]:x;case 'neg':return -bEval(n.a,x);case '+':return bEval(n.a,x)+bEval(n.b,x);case '-':return bEval(n.a,x)-bEval(n.b,x);case '*':return bEval(n.a,x)*bEval(n.b,x);case '/':return bEval(n.a,x)/bEval(n.b,x);case '^':return Math.pow(bEval(n.a,x),bEval(n.b,x))}return NaN}
const bHasX=n=>(n.t==='x'&&n.n==='x')||(n.a&&bHasX(n.a))||(n.b&&bHasX(n.b));
const bHasPi=n=>(n.t==='n'&&n.pi)||(n.a&&bHasPi(n.a))||(n.b&&bHasPi(n.b));
// Produkt aus mindestens zwei Faktoren mit x, oder Konstante mal Faktor, oder Potenz eines Faktors
const bIsProduct=n=>{if(n.t==='neg')return bIsProduct(n.a);if(n.t==='^')return bHasX(n.a);if(n.t==='*')return bHasX(n.a)||bHasX(n.b);return false};
const bSame=(ast,f,xs)=>xs.every(x=>{const a=bEval(ast,x),b=f(x);return isFinite(a)&&isFinite(b)&&Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b))});
const bNums=v=>String(v).replace(/[−–]/g,'-').replace(/[{}\s]/g,' ').split(/[;,\s]+/).filter(Boolean).map(parseNum);
const sgn=(v,first)=>v<0?(first?'−':' − ')+Math.abs(v):(first?''+v:' + '+v);
const lin=(c)=>c===0?'<i>x</i>':`(<i>x</i>${sgn(c)})`;
const poly2=(b,c)=>`<i>x</i><sup>2</sup>${b?(b<0?' − ':' + ')+(Math.abs(b)===1?'':Math.abs(b))+'<i>x</i>':''}${c?sgn(c):''}`;

// ---- Gleichungssysteme ----
const bHasV=(n,v)=>(n.t==='x'&&n.n===v)||(n.a&&bHasV(n.a,v))||(n.b&&bHasV(n.b,v));
// Gleichung "L = R" → AST von L − R
function bEq(src){const t=String(src).split('=');if(t.length!==2)return null;const a=bParse(t[0]),b=bParse(t[1]);return a&&b?{t:'-',a,b}:null}
// lineare Form [a,b,c,d] mit a·x + b·y + c·z + d, oder null wenn nicht linear
function bLin(ast){const f=(x,y,z)=>bEval(ast,{x,y,z}),d=f(0,0,0),a=f(1,0,0)-d,b=f(0,1,0)-d,c=f(0,0,1)-d;if(![a,b,c,d].every(isFinite))return null;
  for(const [x,y,z] of [[1.7,-2.3,.6],[-3.1,.9,2.2],[4.4,3.3,-1.8],[-.7,-4.1,3.9]]){const v=f(x,y,z);if(!isFinite(v)||Math.abs(v-(a*x+b*y+c*z+d))>1e-6*Math.max(1,Math.abs(v)))return null}return [a,b,c,d]}
// gleichwertige lineare Gleichungen: Vielfache voneinander
const bProp=(u,v)=>{let k=null;for(let i=0;i<4;i++){if(Math.abs(v[i])>1e-9){k=u[i]/v[i];break}}if(k===null||Math.abs(k)<1e-9)return false;return u.every((w,i)=>Math.abs(w-k*v[i])<1e-6*Math.max(1,Math.abs(w)))};
const bVal=src=>{const a=bParse(src);if(!a||bHasV(a,'x')||bHasV(a,'y')||bHasV(a,'z'))return NaN;return bEval(a,0)};
// Term a·x + b·y + c·z hübsch schreiben
function lt(cs,vs){let o='';cs.forEach((c,i)=>{if(!c)return;const a=Math.abs(c),co=a===1&&vs[i]?'':a;o+=(o?(c<0?' − ':' + '):(c<0?'−':''))+co+(vs[i]?`<i>${vs[i]}</i>`:'')});return o||'0'}
const leq=(a,b,c,k)=>`${lt([a,b],['x','y'])} = ${k<0?'−'+Math.abs(k):k}`;
const sys=rows=>`<span class="gls">${rows.map(r=>`<span>${r}</span>`).join('')}</span>`;
const nz=(lo,hi)=>{let v=0;while(!v)v=ri(lo,hi);return v};
const bnum=v=>v<0?'−'+Math.abs(v):''+v;

function genBarb(kind){
  for(let tries=0;tries<300;tries++){
    if(kind==='ein'){const x0=ri(1,8),y0=ri(1,9),m=nz(-3,3),q=y0-m*x0,a=nz(-4,5),b=nz(-4,5);if(Math.abs(q)>9||a+b*m===0)continue;const c=a*x0+b*y0;
      return{kind,t:sys([`<i>y</i> = ${lt([m,q],['x',''])}`,leq(a,b,0,c)]),sx:[x0,y0],mid:[a+b*m,0,0,b*q-c],
        sol:`${_`einsetzen:`} ${lt([a],['x'])} ${b<0?'−':'+'} ${Math.abs(b)===1?'':Math.abs(b)}(${lt([m,q],['x',''])}) = ${bnum(c)}<br>${a+b*m===1?'':`${lt([a+b*m],['x'])} = ${bnum(c-b*q)}<br>`}<i>x</i> = ${bnum(x0)}<br><i>y</i> = ${m===1?bnum(x0):(m===-1?'−':bnum(m)+'·')+'('+bnum(x0)+')'}${q?(q<0?' − ':' + ')+Math.abs(q):''} = ${bnum(y0)}`}}
    if(kind==='gleich'){const x0=ri(1,8),y0=ri(1,9),m1=nz(-3,3),m2=nz(-3,3);if(m1===m2)continue;const q1=y0-m1*x0,q2=y0-m2*x0;if(Math.abs(q1)>9||Math.abs(q2)>9)continue;
      return{kind,t:sys([`<i>y</i> = ${lt([m1,q1],['x',''])}`,`<i>y</i> = ${lt([m2,q2],['x',''])}`]),sx:[x0,y0],mid:[m1-m2,0,0,q1-q2],
        sol:`${_`gleichsetzen:`} ${lt([m1,q1],['x',''])} = ${lt([m2,q2],['x',''])}<br>${m1-m2===1?'':`${lt([m1-m2],['x'])} = ${bnum(q2-q1)}<br>`}<i>x</i> = ${bnum(x0)}<br><i>y</i> = ${bnum(y0)}`}}
    if(kind==='add'){const x0=ri(1,9),y0=ri(1,9),a1=nz(-5,5),b1=nz(-5,5),a2=nz(-5,5),b2=nz(-5,5);
      if(Math.abs(a1)===Math.abs(a2)||Math.abs(b1)===Math.abs(b2)||a1*b2-a2*b1===0||[a1,a2,b1,b2].filter(v=>Math.abs(v)===1).length>1)continue;
      const c1=a1*x0+b1*y0,c2=a2*x0+b2*y0,l=Math.abs(a1*a2)/gcd(Math.abs(a1),Math.abs(a2)),m1=l/Math.abs(a1),m2=-Math.sign(a1*a2)*l/Math.abs(a2);
      return{kind,t:sys([leq(a1,b1,0,c1),leq(a2,b2,0,c2)]),sx:[x0,y0],A:[[a1,b1],[a2,b2]],
        sol:`I · ${m1} + II · (${bnum(m2)}): ${lt([b1*m1+b2*m2],['y'])} = ${bnum(c1*m1+c2*m2)}<br><i>y</i> = ${bnum(y0)}<br>${_`in I einsetzen:`} <i>x</i> = ${bnum(x0)}`}}
    if(kind==='gbr'){const x0=ri(1,8),y0=ri(1,8);
      if(pick([0,1])){// Brüche als Koeffizienten
        const d1=pick([2,3,4]),d2=pick([2,3,5]),e1=pick([2,3,4]),e2=pick([2,3]);if(d1===d2||e1===e2)continue;
        const p=((-x0)%d1+d1)%d1+d1*ri(-1,1),r=((-y0)%d2+d2)%d2+d2*ri(-1,1),p2=((-x0)%e1+e1)%e1,r2=((-y0)%e2+e2)%e2;
        const s1=(x0+p)/d1+(y0+r)/d2,s2=(x0+p2)/e1-(y0+r2)/e2,bx=(v,c)=>c?`<i>${v}</i>${c<0?' − ':' + '}${Math.abs(c)}`:`<i>${v}</i>`;
        const L1=[1/d1,1/d2,0,p/d1+r/d2-s1],L2=[1/e1,-1/e2,0,p2/e1-r2/e2-s2];
        return{kind,typ:'koef',t:sys([`${fr(bx('x',p),d1)} + ${fr(bx('y',r),d2)} = ${bnum(s1)}`,`${fr(bx('x',p2),e1)} − ${fr(bx('y',r2),e2)} = ${bnum(s2)}`]),sx:[x0,y0],L:[L1,L2],
          sol:`I · ${d1*d2/gcd(d1,d2)}: ${leq(d1*d2/gcd(d1,d2)/d1,d1*d2/gcd(d1,d2)/d2,0,Math.round(d1*d2/gcd(d1,d2)*(s1-p/d1-r/d2)))}<br>II · ${e1*e2/gcd(e1,e2)}: ${leq(e1*e2/gcd(e1,e2)/e1,-e1*e2/gcd(e1,e2)/e2,0,Math.round(e1*e2/gcd(e1,e2)*(s2-p2/e1+r2/e2)))}<br><i>x</i> = ${bnum(x0)}, <i>y</i> = ${bnum(y0)}`}}
      // Variablen im Nenner: u/(x+p) = v/(y+r)
      const u1=ri(1,6),v1=ri(1,6),u2=ri(1,6),v2=ri(1,6);if(u1===v1||u2===v2||u1*v2===u2*v1)continue;
      const sg=()=>pick([1,-1]),U1=u1*sg(),V1=v1*Math.sign(U1),U2=u2*sg(),V2=v2*Math.sign(U2),p1=U1-x0,r1=V1-y0,p2=U2-x0,r2=V2-y0;
      if([p1,r1,p2,r2].some(v=>Math.abs(v)>7)||p1===p2&&r1===r2)continue;
      const den=(v,c)=>c?`<i>${v}</i>${c<0?' − ':' + '}${Math.abs(c)}`:`<i>${v}</i>`;
      // u·(y+r) − v·(x+p) = 0
      const L1=[-v1,u1,0,u1*r1-v1*p1],L2=[-v2,u2,0,u2*r2-v2*p2];
      return{kind,typ:'nenner',t:sys([`${fr(u1,den('x',p1))} = ${fr(v1,den('y',r1))}`,`${fr(u2,den('x',p2))} = ${fr(v2,den('y',r2))}`]),sx:[x0,y0],L:[L1,L2],exx:[-p1,-p2],exy:[-r1,-r2],
        sol:`${u1}(${den('y',r1)}) = ${v1}(${den('x',p1)})<br>${u2}(${den('y',r2)}) = ${v2}(${den('x',p2)})<br>${leq(-v1,u1,0,-(u1*r1-v1*p1))}<br>${leq(-v2,u2,0,-(u2*r2-v2*p2))}<br><i>x</i> = ${bnum(x0)}, <i>y</i> = ${bnum(y0)}`}}
    if(kind==='sond'){const m=nz(-3,3),q=ri(-5,5),k=pick([2,3,-2]),keine=pick([0,1]),c2=k*q+(keine?nz(-4,4):0);
      // y = m·x + q  und  −k·m·x + k·y = c2
      return{kind,t:sys([`<i>y</i> = ${lt([m,q],['x',''])}`,leq(-k*m,k,0,c2)]),art:keine?'keine':'unendlich',
        sol:`${_`II durch`} ${k}: <i>y</i> = ${lt([m],['x'])}${c2/k?(c2/k<0?' − ':' + ')+(Number.isInteger(c2/k)?Math.abs(c2/k):fr(Math.abs(c2),Math.abs(k))):''}<br>`+(keine?_`Gleiche Steigung, anderer y-Achsenabschnitt: parallele Geraden, 𝕃 = { }.`:_`Beide Gleichungen beschreiben dieselbe Gerade: unendlich viele Lösungen.`)}}
    // ---- quadratische Gleichungen als Textaufgaben ----
    const n1=v=>String(Math.round(v*100)/100).replace('-','−'),qf=(a,b,c,v)=>`${a===1?'':a===-1?'−':n1(a)}<i>${v}</i>²${b?(b<0?' − ':' + ')+(Math.abs(b)===1?'':n1(Math.abs(b)))+`<i>${v}</i>`:''}${c?(c<0?' − ':' + ')+n1(Math.abs(c)):''} = 0`;
    const formel=(a,b,c,v)=>{const D=b*b-4*a*c;return `${_`Lösungsformel:`}<br><i>${v}</i><sub>1,2</sub> = ${fr(`${n1(-b)} ± √${n1(D)}`,n1(2*a))}<br><i>${v}</i><sub>1,2</sub> = ${fr(`${n1(-b)} ± ${n1(Math.sqrt(D))}`,n1(2*a))}`};
    if(kind==='qlot'){const V=pick([40,60,80,100,120]),r=pick([.9,.8,.7,.6,.5]),p=Math.round(r*r*100),x=V*(1-r),x2=V*(1+r);
      return{kind,ctx:_`Im Fass sind jetzt ${V} Liter reine Lotion, aber die brennt auf der Haut. Figaro schöpft <i>x</i> Liter ab und füllt mit Wasser auf. Dann macht er dasselbe noch einmal: wieder <i>x</i> Liter weg, mit Wasser auffüllen. Jetzt besteht die Mischung nur noch zu ${p} % aus Lotion, genau richtig. Für sein Rezeptbuch will er wissen: Wie viele Liter <i>x</i> hat er jedes Mal abgeschöpft?`,
        ans:x,alt:x2,u:_`Liter`,altWhy:_`Die zweite Lösung ist grösser als der Inhalt des Fasses. Das geht nicht.`,
        sol:`${_`Anteil Lotion nach zweimal Abgiessen:`}<br>${fr(`(${V} − <i>x</i>)²`,`${V}²`)} = ${n1(p/100)}<br>(${V} − <i>x</i>)² = ${n1(p/100*V*V)}<br>${V} − <i>x</i> = ±${n1(r*V)}<br><i>x</i><sub>1</sub> = ${n1(x)}<br><i>x</i><sub>2</sub> = ${n1(x2)} (${_`grösser als ${V} Liter, unmöglich`})<br><b><i>x</i> = ${n1(x)} ${_`Liter`}</b>`}}
    if(kind==='qreg'){const a=pick([1,1.5,2,2.5]),b=pick([.5,1,1.5].filter(v=>v<a)),U=2*(a+b),A=a*b,h=U/2;
      return{kind,ctx:_`Die Zutaten für die Lotion liegen überall auf dem Boden. Figaro baut ein rechteckiges Regalbrett. Für den Rand hat er genau ${n1(U)} m Leiste, und das Brett soll eine Fläche von ${n1(A)} m² haben, damit alle Flaschen Platz finden. Wie lang und wie breit wird das Brett?`,
        two:[a,b],u:'m',
        sol:`${_`Länge x, Breite: halber Umfang minus x`}<br><i>x</i> · (${n1(h)} − <i>x</i>) = ${n1(A)}<br>${n1(h)}<i>x</i> − <i>x</i>² = ${n1(A)}<br>${qf(1,-h,A,'x')}<br>${formel(1,-h,A,'x')}<br><i>x</i><sub>1</sub> = ${n1(a)}, <i>x</i><sub>2</sub> = ${n1(b)}<br>${_`Beide Lösungen passen: Sie sind Länge und Breite.`}<br><b>${n1(a)} m × ${n1(b)} m</b>`}}
    if(kind==='qspi'){const P=[];for(let w=30;w<=100;w+=10)for(let h=20;h<w;h+=10){const D=(w+h)*(w+h)+4*w*h,r=Math.round(Math.sqrt(D));if(r*r===D&&(r-(w+h))%4===0)P.push([w,h,(r-(w+h))/4])}
      const [w,h,x]=pick(P),B=2*(w+h),C=-w*h,x2=(-(w+h)-Math.sqrt((w+h)*(w+h)+4*w*h))/4;
      return{kind,ctx:_`Jetzt der Spiegel: Ohne ihn sieht Figaro die Läuse nicht, und der alte Rahmen ist zerbrochen. Der Spiegel misst ${w} cm × ${h} cm. Figaro hat nur noch Blattgold für ${w*h} cm², also genau so viel, wie der Spiegel gross ist. Der neue Rahmen soll ringsum gleich breit sein. Wie breit <i>x</i> kann er werden?`,
        ans:x,alt:x2,u:'cm',altWhy:_`Die zweite Lösung ist negativ. Eine Breite kann nicht negativ sein.`,
        sol:`${_`Spiegel mit Rahmen hat die doppelte Fläche des Spiegels:`}<br>(${w} + 2<i>x</i>) · (${h} + 2<i>x</i>) = ${2*w*h}<br>4<i>x</i>² + ${B}<i>x</i> + ${w*h} = ${2*w*h}<br>${qf(4,B,C,'x')}<br>${formel(4,B,C,'x')}<br><i>x</i><sub>1</sub> = ${n1(x)}<br><i>x</i><sub>2</sub> = ${n1(x2)} (${_`negativ, unmöglich`})<br><b><i>x</i> = ${n1(x)} cm</b>`}}
    if(kind==='qfass'){const [T,d]=pick([[6,5],[4,6],[12,7],[6,16],[8,12],[10,15],[12,10],[15,16]]),c=Math.sqrt(4*T*T+d*d),x=(2*T-d+c)/2,x2=(2*T-d-c)/2;
      return{kind,ctx:_`Die Lotion wird im grossen Fass angerührt. Zwei Hähne füllen es mit Essig, zusammen brauchen sie ${T} Minuten. Der kleine Hahn allein bräuchte ${d} Minuten länger als der grosse. Leider tropft der kleine Hahn und muss zugedreht werden. Wie viele Minuten <i>x</i> braucht der grosse Hahn allein?`,
        ans:x,alt:x2,u:_`Minuten`,altWhy:_`Die zweite Lösung ist negativ. Eine Zeit kann hier nicht negativ sein.`,
        sol:`${_`In einer Minute füllen die Hähne diese Teile des Fasses:`}<br>${fr(1,'<i>x</i>')} + ${fr(1,`<i>x</i> + ${d}`)} = ${fr(1,T)}<br>${_`Beide Seiten mal`} ${T}<i>x</i>(<i>x</i> + ${d}):<br>${T}(<i>x</i> + ${d}) + ${T}<i>x</i> = <i>x</i>(<i>x</i> + ${d})<br>${2*T}<i>x</i> + ${T*d} = <i>x</i>² + ${d}<i>x</i><br>${qf(1,d-2*T,-T*d,'x')}<br>${formel(1,d-2*T,-T*d,'x')}<br><i>x</i><sub>1</sub> = ${n1(x)}<br><i>x</i><sub>2</sub> = ${n1(x2)} (${_`negativ, unmöglich`})<br><b><i>x</i> = ${n1(x)} ${_`Minuten`}</b>`}}
    if(kind==='t3'){const a=pick([2,3]),b=pick([4,5]),c=pick([6,7,8]),x0=ri(4,12),y0=ri(3,10),z0=ri(4,12),N=x0+y0+z0,K=a*x0+b*y0+c*z0;
      const rel=pick(['dop','mehr','wen']);let R3,txt3,L3;
      if(rel==='dop'){if(x0!==2*y0)continue;txt3=_`Es gibt doppelt so viele Rasuren wie Haarschnitte.`;L3=[1,-2,0,0];R3=`<i>x</i> = 2<i>y</i>`}
      else if(rel==='mehr'){const d=z0-x0;if(d<1)continue;txt3=_`Es gibt ${d} Lotionen mehr als Rasuren.`;L3=[-1,0,1,-d];R3=`<i>z</i> = <i>x</i> + ${d}`}
      else{const d=x0-y0;if(d<1)continue;txt3=_`Es gibt ${d} Haarschnitte weniger als Rasuren.`;L3=[-1,1,0,d];R3=`<i>y</i> = <i>x</i> − ${d}`}
      return{kind,ctx:_`Der Befehl des Gouverneurs: Alle ${N} Wachen werden behandelt, jede genau einmal. Eine Rasur (<i>x</i>) kostet ${a} Silberstücke, ein Haarschnitt (<i>y</i>) ${b}, eine Lotion (<i>z</i>) ${c}. Zusammen bezahlt der Gouverneur ${K} Silberstücke.`+' '+txt3,
        sx:[x0,y0,z0],L:[[1,1,1,-N],[a,b,c,-K],L3],
        sol:sys([`<i>x</i> + <i>y</i> + <i>z</i> = ${N}`,`${a}<i>x</i> + ${b}<i>y</i> + ${c}<i>z</i> = ${K}`,R3])+`<br><i>x</i> = ${x0} ${_`Rasuren`}<br><i>y</i> = ${y0} ${_`Haarschnitte`}<br><i>z</i> = ${z0} ${_`Lotionen`}`}}
    if(kind==='g3'){const x0=ri(-3,4),y0=ri(-3,4),z0=ri(-3,4),M=[[1,nz(-2,2),nz(-2,2)],[nz(-3,3),nz(-3,3),nz(-3,3)],[nz(-3,3),nz(-3,3),nz(-3,3)]];
      if(pick([0,1]))M[2][ri(0,2)]=0;const det=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);if(!det)continue;
      const c=M.map(r=>r[0]*x0+r[1]*y0+r[2]*z0),q=(r,k)=>`${lt(r,['x','y','z'])} = ${bnum(k)}`;
      return{kind,t:sys(M.map((r,i)=>q(r,c[i]))),sx:[x0,y0,z0],M,c,sol:`${_`z. B. mit I x eliminieren:`}<br>II − (${bnum(M[1][0])})·I: ${q([0,M[1][1]-M[1][0]*M[0][1],M[1][2]-M[1][0]*M[0][2]],c[1]-M[1][0]*c[0])}<br>III − (${bnum(M[2][0])})·I: ${q([0,M[2][1]-M[2][0]*M[0][1],M[2][2]-M[2][0]*M[0][2]],c[2]-M[2][0]*c[0])}<br><i>x</i> = ${bnum(x0)}, <i>y</i> = ${bnum(y0)}, <i>z</i> = ${bnum(z0)}`}}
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
      if(typ==='arbeit'){const [T1,Tt]=pick([[10,6],[12,4],[6,4],[20,12],[15,10],[12,8]]),x=T1*Tt/(T1-Tt);return{kind,ctx:_`Figaro allein entlaust die ganze Wache in ${T1} Stunden. Mit deiner Hilfe schafft ihr es zusammen in ${Tt} Stunden. Wie lange <i>x</i> bräuchtest du allein?`,ans:x,u:_`Stunden`,sol:`${fr(1,T1)} + ${fr(1,'<i>x</i>')} = ${fr(1,Tt)}<br><i>x</i> = ${x}`}}
      const [g,V,c]=pick([[30,120,15],[20,80,10],[40,160,16],[25,100,10],[30,90,12]]),x=g/(c/100)-g-V;if(x<=0)continue;
      return{kind,ctx:_`Das Wundermittel enthält ${g} g Kräuter in ${V} ml Rum. Damit es die Haut der Wachen nicht verbrennt, darf der Anteil der Kräuter nur noch ${c} % betragen. Wie viel Rum <i>x</i> (in ml) muss Figaro dazugiessen?`,ans:x,u:'ml',sol:`${fr(g,`${g} + ${V} + <i>x</i>`)} = ${c/100}<br><i>x</i> = ${x}`}}
  }}

const BI={qreg:_`Das Regal`,qspi:_`Der Spiegelrahmen`,qfass:_`Das Fass`,qlot:_`Verdünnte Lotion`,ein:_`Einsetzungsverfahren`,gleich:_`Gleichsetzungsverfahren`,add:_`Additionsverfahren`,gbr:_`Gleichungssystem mit Brüchen`,sond:_`Sonderfall`,g3:_`Drei Unbekannte`,t3:_`Textaufgabe mit drei Unbekannten`,fak:_`Faktorisieren`,kuerz:_`Bruchterm kürzen`,bog:_`Bogenmass`,sin:_`Sinus- und Cosinusfunktion`,bgl:_`Bruchgleichung`,text:_`Textaufgabe`};
function talkFigaro(){const s=S(),F=NPC.fidelio.name;
  if(!P()){openWho();return}
  if(!s.barbFertig&&(s.barb||0)>=BARB_ZIEL)s.barb=BARB_ZIEL-1;const n=s.barb||0;
  if(n===0&&!s.barbHi5){s.barbHi=s.barbHi2=s.barbHi3=s.barbHi4=s.barbHi5=true;save();say(F,_`Figaro qua, Figaro là! Figaro, der beste Barbier der Karibik... Mamma mia, schau dir meinen Laden an! Letzte Nacht hat ein betrunkener Pirat alles auf den Kopf gestellt. Und du hast <b>Läuse</b>! Meine <b>Lotion</b> hilft, aber zuerst muss hier Ordnung her. Hilf mir, dann helfe ich dir!`,[[_`Los geht's`,startBarb],[_`Später`,()=>say(F,_`Kratz dich nicht zu sehr!`)]]);return}
  if(n===0)say(F,_`Zuerst ein <b>Regal</b> für die Zutaten, sonst finde ich nichts!`,[[_`Weiter`,startBarb]]);
  else if(n===1)say(F,_`Bravissimo, die Flaschen stehen im Regal! Jetzt brauche ich meinen <b>Spiegel</b>, sonst sehe ich die Läuse nicht.`,[[_`Weiter`,startBarb]]);
  else if(n===2)say(F,_`Mamma mia, im Spiegel sehe ich es: Das ist ein ganzes Heer von Läusen! Schnell, das <b>Fass</b> für die Lotion muss voll werden.`,[[_`Weiter`,startBarb]]);
  else if(n<BARB_ZIEL)say(F,_`Das Fass ist voll. Jetzt noch die Lotion richtig <b>verdünnen</b>, sonst brennt sie auf der Haut.`,[[_`Weiter`,startBarb]]);
  else if(!s.kamm&&$('fidelio')&&$('fidelio').style.display!=='none'&&!busy)fidelioKeller();
  else say(F,_`Danke für deine Hilfe! Jede weitere Aufgabe bringt eine Dublone.`,[[_`Weiter üben`,startBarb],[_`Zurück ins Dorf`,()=>go('dorf')]]);
}
function startBarb(keep){keep=keep===true;const s=S(),n=s.barb||0,seed=newSeed(keep),done=n>=BARB_ZIEL;
  const kind=seeded(seed,()=>!done?BARB_ORDER[n]:pick(BARB_ORDER));BQ=seeded(seed+1,()=>genBarb(kind));CUR={f:startBarb,seed};
  const t=$('task');t.classList.add('show');const head=(done?_`FREIES ÜBEN`:_`AUFGABE ${n+1} VON ${BARB_ZIEL}`)+' · '+BI[kind];
  const prog=`<div class="prog">${Array.from({length:BARB_ZIEL},(_,i)=>`<i class="${i<Math.min(n,BARB_ZIEL)?'on':''}"></i>`).join('')}</div>`;
  const inp=(id,lab,ph)=>`<span class="unit">${lab}</span><input id="${id}" inputmode="text" autocomplete="off" aria-label="${lab.replace(/<[^>]+>/g,'')}" placeholder="${ph||''}">`;
  let body='';
  if(kind==='fak')body=`<p>${_`Schreibe den Term als Produkt:`}</p><div class="term">${BQ.t}</div><form class="ans" id="bF">${inp('b1','=',_`z. B. (x+3)(x−3)`)}<button class="main">${_`Prüfen`}</button></form><p class="hint" style="margin:0">${_`Klammern und x tippen, Potenzen mit ^ (z. B. (x−2)^2).`}</p>`;
  if(kind==='kuerz')body=`<p>${_`Gib die Definitionsmenge an und kürze den Bruchterm so weit wie möglich:`}</p><div class="term">${BQ.t}</div><form class="ans" id="bF" style="flex-wrap:wrap">${inp('b2','𝔻 = ℝ \\ {',_`z. B. −2; 3`)}<span class="unit">}</span>${inp('b1',_`gekürzt:`,_`z. B. (x−2)/(x+2)`)}<button class="main">${_`Prüfen`}</button></form>`;
  if(kind==='bog')body=BQ.dir==='d2r'?`<p>${_`Die Barbierstange soll sich um ${BQ.deg}° drehen. Wie viel ist das im Bogenmass?`}</p><form class="ans" id="bF">${inp('b1','=',_`z. B. 3π/4`)}<button class="main">${_`Prüfen`}</button></form><p class="hint" style="margin:0">${_`Mit π schreiben, z. B. 2π/3 oder π/6.`}</p>`
    :`<p>${_`Die Barbierstange hat sich um ${BQ.rad} gedreht. Wie viele Grad sind das?`}</p><form class="ans" id="bF">${inp('b1','=','')}<span class="unit">°</span><button class="main">${_`Prüfen`}</button></form>`;
  const xy=(z)=>`<div class="ans" style="flex-wrap:wrap;margin-top:6px">${inp('b1','<i>x</i> =','')}${inp('b2','<i>y</i> =','')}${z?inp('b3','<i>z</i> =',''):''}</div>`;
  const step=(lab,id,ph)=>`<div class="ans" style="flex-wrap:wrap">${inp(id,lab,ph).replace('<input','<input style="flex:1;min-width:240px"')}</div>`;
  const ctx={ein:_`Vom Rezept der Lotion ist noch lesbar (<i>x</i>: Löffel Essig, <i>y</i>: Löffel Lavendelöl):`,gleich:_`Eine zweite Zeile des Rezepts (<i>x</i>: Löffel Essig, <i>y</i>: Löffel Lavendelöl):`,add:_`Rezept für einen grossen Topf Lotion (<i>x</i>: Löffel Essig, <i>y</i>: Löffel Lavendelöl):`,
    gbr:_`Hier stehen die Mengen als Bruchteile. Bring zuerst beide Gleichungen in die Form <i>ax</i> + <i>by</i> = <i>c</i>:`,sond:_`Ein Lehrling hat das Rezept abgeschrieben. Passt es noch zusammen?`,g3:_`Rasur (<i>x</i>), Haarschnitt (<i>y</i>) und Zahnziehen (<i>z</i>):`}[kind];
  const btn=`<button class="main">${_`Prüfen`}</button>`;
  if(kind==='ein')body=`<p>${ctx}</p><div class="term">${BQ.t}</div><form id="bF"><p class="hint" style="margin:4px 0">${_`1. Setze ein. Welche Gleichung mit nur <i>x</i> entsteht?`}</p>${step(_`Gleichung:`,'b4',_`z. B. 3x + 2(2x − 1) = 12`)}<p class="hint" style="margin:4px 0">${_`2. Löse das System.`}</p>${xy()}${btn}</form>`;
  if(kind==='gleich')body=`<p>${ctx}</p><div class="term">${BQ.t}</div><form id="bF"><p class="hint" style="margin:4px 0">${_`1. Setze gleich. Welche Gleichung mit nur <i>x</i> entsteht?`}</p>${step(_`Gleichung:`,'b4',_`z. B. 2x + 1 = −x + 7`)}<p class="hint" style="margin:4px 0">${_`2. Löse das System.`}</p>${xy()}${btn}</form>`;
  if(kind==='add')body=`<p>${ctx}</p><div class="term">${BQ.t}</div><form id="bF"><p class="hint" style="margin:4px 0">${_`1. Womit multiplizierst du die Gleichungen, damit beim Addieren <i>x</i> oder <i>y</i> wegfällt?`}</p><div class="ans" style="flex-wrap:wrap">${inp('b4','I ·','')}${inp('b5','+ II ·','')}</div><p class="hint" style="margin:4px 0">${_`Negative Zahlen sind erlaubt. 2. Löse das System.`}</p>${xy()}${btn}</form>`;
  if(kind==='gbr')body=`<p>${ctx}</p><div class="term">${BQ.t}</div><form id="bF">${step('I:','b4',_`z. B. 3x + 2y = 18`)}${step('II:','b5','')}<p class="hint" style="margin:4px 0">${_`Löse das System.`}</p>${xy()}${btn}</form>`;
  if(kind==='g3')body=`<p>${ctx}</p><div class="term">${BQ.t}</div><form id="bF"><p class="hint" style="margin:4px 0">${_`1. Eliminiere eine Unbekannte. Welche zwei Gleichungen mit nur zwei Unbekannten erhältst du?`}</p>${step('A:','b4',_`z. B. 3y − z = 4`)}${step('B:','b5','')}<p class="hint" style="margin:4px 0">${_`2. Löse das System.`}</p>${xy(1)}${btn}</form>`;
  if(kind==='qreg')body=`<p>${BQ.ctx}</p><form class="ans" id="bF" style="flex-wrap:wrap">${inp('b1',_`Länge`,'')}<span class="unit">m</span>${inp('b2',_`Breite`,'')}<span class="unit">m</span><button class="main">${_`Prüfen`}</button></form><p class="hint" style="margin:0">${_`Stelle eine quadratische Gleichung auf und löse sie.`}</p>`;
  if(['qlot','qspi','qfass'].includes(kind))body=`<p>${BQ.ctx}</p><form class="ans" id="bF">${inp('b1','<i>x</i> =','')}<span class="unit">${BQ.u}</span><button class="main">${_`Prüfen`}</button></form><p class="hint" style="margin:0">${_`Stelle eine quadratische Gleichung auf und löse sie. Nur eine Lösung passt zur Geschichte.`}</p>`;
  if(kind==='t3')body=`<p>${BQ.ctx}</p><form id="bF"><p class="hint" style="margin:4px 0">${_`1. Stelle das Gleichungssystem auf.`}</p>${step('I:','b4',_`z. B. x + y + z = 30`)}${step('II:','b5','')}${step('III:','b6','')}<p class="hint" style="margin:4px 0">${_`2. Löse das System.`}</p>${xy(1)}${btn}</form>`;
  if(kind==='sond')body=`<p>${ctx}</p><div class="term">${BQ.t}</div><p>${_`Wie viele Lösungen hat das System?`}</p><div class="ans" style="flex-wrap:wrap;gap:8px"><button class="sb" data-a="eine">${_`genau eine`}</button><button class="sb" data-a="keine">${_`keine`}</button><button class="sb" data-a="unendlich">${_`unendlich viele`}</button></div>`;
  if(kind==='bgl')body=`<p>${_`Löse die Bruchgleichung. Gib zuerst die Definitionsmenge an.`}</p><div class="term">${BQ.t}</div><form class="ans" id="bF" style="flex-wrap:wrap">${inp('b2','𝔻 = ℝ \\ {',_`z. B. 1; −1`)}<span class="unit">}</span>${inp('b1','𝕃 = {',_`leer lassen, wenn keine`)}<span class="unit">}</span><button class="main">${_`Prüfen`}</button></form>`;
  if(kind==='text')body=`<p>${BQ.ctx}</p><form class="ans" id="bF">${inp('b1','<i>x</i> =','')}<span class="unit">${BQ.u}</span><button class="main">${_`Prüfen`}</button></form><p class="hint" style="margin:0">${_`Stelle eine Bruchgleichung auf.`}</p>`;
  if(kind==='sin'){H.cur=BQ;JQ=BQ;if(!keep){H.strokes=[];H.live=null}H.checked=false;H.show=false;
    t.innerHTML=`<div class="panel"><div class="figcan chart" id="fig"><canvas id="cg"></canvas><canvas id="cs"></canvas><canvas id="ci"></canvas></div><div class="tools" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button id="tPen" class="on">${_`Stift`}</button><button id="tEra">${_`Radierer`}</button><button id="tUndo">${_`Rückgängig`}</button><button id="tClr">${_`Löschen`}</button><button id="tPalm">${_`Nur Stift zeichnet: an`}</button></div></div>
     <div class="panel order"><p class="goal">${head}</p><p>${_`So wandert ein roter Streifen der Barbierstange auf und ab. Zeichne den Graphen:`}</p><div class="term">${BQ.t}</div><button class="main" id="bDraw">${_`Stange einstellen`}</button>${prog}<div id="bRes"></div></div>`;
    setupFig();$('bDraw').onclick=()=>{if(H.checked)return;const ink=inkPts();if(ink.length<5){$('bRes').innerHTML=_`<p class="verdict no">Zeichne zuerst den Graphen.</p>`;return}H.checked=true;sol();const g=grade(ink);
      barbDone(g.ok,`<div class="sol">${BQ.t}</div>`+(g.ok?'':(g.cov<NEED_COV?_`<p>Es fehlen Teile des Graphen.</p>`:'')+(g.prec<NEED_PREC?_`<p>Teile deiner Zeichnung liegen neben dem Graphen.</p>`:'')))};
  }else{t.innerHTML=`<div class="panel order" style="grid-column:1/-1"><p class="goal">${head}</p>${body}${prog}<div id="bRes"></div></div>`;
    if(kind==='sond')document.querySelectorAll('.sb').forEach(b=>b.onclick=()=>{if(BQ.done)return;BQ.done=true;const ok=b.dataset.a===BQ.art;if(!ok)BQ.why=b.dataset.a==='eine'?_`Schau genau hin: Forme beide Gleichungen nach <i>y</i> um.`:_`Fast: Vergleiche auch den <i>y</i>-Achsenabschnitt.`;barbDone(ok,`<div class="sol">${BQ.sol}</div>`)});
    else $('bF').onsubmit=e=>{e.preventDefault();if(BQ.done)return;const r=checkBarb();if(r===null)return;BQ.done=true;barbDone(r,`<div class="sol">${BQ.sol||(BQ.dir==='d2r'?`${BQ.deg}° = ${BQ.rad}`:`${BQ.rad} = ${BQ.deg}°`)}</div>`)};const f0=$('b4')||$('b1');if(f0)f0.focus({preventScroll:true})}
  t.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function checkBarb(){const q=BQ,v1=$('b1').value,msg=m=>{$('bRes').innerHTML=`<p class="verdict no">${m}</p>`;return null};
  const xs=[-3.7,-1.3,.4,1.9,2.6,4.3,5.9];
  if(BARB_GLS.includes(q.kind)){const n=(q.kind==='g3'||q.kind==='t3')?3:2,X=[$('b1').value,$('b2').value,n===3?$('b3').value:''].slice(0,n).map(bVal);
    const E=id=>{const v=$(id).value;if(!v.trim())return 'leer';const a=bEq(v);if(!a)return null;return bLin(a)};
    let stepOk=true,why='';
    if(q.kind==='ein'||q.kind==='gleich'){const L=E('b4');if(L===null)return msg(_`Die Gleichung kann ich nicht lesen. Sie braucht genau ein =.`);
      stepOk=L!=='leer'&&Math.abs(L[1])<1e-9&&Math.abs(L[2])<1e-9&&bProp(L,q.mid);if(!stepOk)why=L==='leer'?_`Schreib zuerst die Gleichung mit nur <i>x</i> auf.`:(Math.abs(L[1])>1e-9?_`In deiner Gleichung kommt noch <i>y</i> vor.`:_`Deine Gleichung mit <i>x</i> stimmt nicht.`)}
    if(q.kind==='add'){const m1=bVal($('b4').value),m2=bVal($('b5').value);if(!isFinite(m1)||!isFinite(m2))return msg(_`Gib bei I und II je eine Zahl ein.`);
      const [[a1,b1],[a2,b2]]=q.A;stepOk=!!m1&&!!m2&&(Math.abs(m1*a1+m2*a2)<1e-9||Math.abs(m1*b1+m2*b2)<1e-9);if(!stepOk)why=(Math.abs(m1*a1-m2*a2)<1e-9||Math.abs(m1*b1-m2*b2)<1e-9)?_`Fast: Beim Addieren musst du ein Vorzeichen umdrehen, sonst verdoppelt sich die Unbekannte.`:_`Mit diesen Faktoren fällt beim Addieren keine Unbekannte weg.`}
    if(q.kind==='gbr'){const A=E('b4'),B=E('b5');if(A===null||B===null)return msg(_`Eine Gleichung kann ich nicht lesen. Jede braucht genau ein =.`);
      if(A==='leer'||B==='leer')stepOk=false,why=_`Schreib zuerst beide Gleichungen ohne Brüche auf.`;
      else{const ok2=(u,v)=>bProp(u,v);stepOk=(ok2(A,q.L[0])&&ok2(B,q.L[1]))||(ok2(A,q.L[1])&&ok2(B,q.L[0]));if(!stepOk)why=_`Eine deiner Gleichungen ohne Brüche ist nicht gleichwertig.`}}
    if(q.kind==='g3'){const A=E('b4'),B=E('b5');if(A===null||B===null)return msg(_`Eine Gleichung kann ich nicht lesen. Jede braucht genau ein =.`);
      if(A==='leer'||B==='leer')stepOk=false,why=_`Schreib zuerst die zwei Gleichungen mit zwei Unbekannten auf.`;
      else{const [x0,y0,z0]=q.sx,true_=L=>Math.abs(L[0]*x0+L[1]*y0+L[2]*z0+L[3])<1e-6,miss=L=>[0,1,2].filter(i=>Math.abs(L[i])<1e-9),cm=miss(A).filter(i=>miss(B).includes(i));
        const indep=Math.abs(A[0]*B[1]-A[1]*B[0])+Math.abs(A[0]*B[2]-A[2]*B[0])+Math.abs(A[1]*B[2]-A[2]*B[1])>1e-9;
        stepOk=true_(A)&&true_(B)&&cm.length===1&&indep;if(!stepOk)why=!cm.length?_`In beiden Gleichungen muss dieselbe Unbekannte fehlen.`:!indep?_`Deine zwei Gleichungen sagen dasselbe aus.`:_`Beim Eliminieren ist ein Fehler passiert.`}}
    if(q.kind==='t3'){const A=[E('b4'),E('b5'),E('b6')];if(A.includes(null))return msg(_`Eine Gleichung kann ich nicht lesen. Jede braucht genau ein =.`);
      if(A.includes('leer'))stepOk=false,why=_`Stelle zuerst alle drei Gleichungen auf.`;
      else{const P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];stepOk=P.some(pp=>pp.every((j,i)=>bProp(A[i],q.L[j])));
        if(!stepOk){const hit=q.L.filter(L=>A.some(a=>bProp(a,L))).length;why=hit?_`${hit} von 3 Gleichungen stimmen. Lies den Text noch einmal genau.`:_`Deine Gleichungen passen nicht zum Text.`}}}
    if(X.some(v=>!isFinite(v)))return msg(n===3?_`Gib <i>x</i>, <i>y</i> und <i>z</i> als Zahlen ein.`:_`Gib <i>x</i> und <i>y</i> als Zahlen ein.`);
    const solOk=X.every((v,i)=>Math.abs(v-q.sx[i])<1e-6);
    if(!solOk&&q.typ==='nenner'&&(q.exx.some(v=>Math.abs(v-X[0])<1e-9)||q.exy.some(v=>Math.abs(v-X[1])<1e-9)))why=_`Diese Werte liegen nicht in 𝔻, dort wäre ein Nenner null!`;
    else if(!solOk&&!why)why=_`Die Lösung stimmt nicht. Setze zur Kontrolle in beide Gleichungen ein.`;
    else if(!solOk)why+=' '+_`Auch die Lösung stimmt nicht.`;
    q.why=why;return stepOk&&solOk}
  if(q.kind==='fak'){const a=bParse(v1);if(!a)return msg(_`Das kann ich nicht lesen. Prüfe Klammern und Zeichen.`);if(!bSame(a,q.f,xs)){q.why=_`Der Term ist nicht gleichwertig.`;return false}if(!bIsProduct(a)){q.why=_`Gleichwertig, aber noch kein Produkt.`;return false}return true}
  if(q.kind==='kuerz'){const D=bNums($('b2').value),a=bParse(v1);if(!a)return msg(_`Den gekürzten Term kann ich nicht lesen.`);
    const dOk=D.length===q.ex.length&&D.slice().sort((u,v)=>u-v).every((v,i)=>Math.abs(v-q.ex[i])<1e-9),eq=bSame(a,q.f,xs),red=isFinite(bEval(a,q.cut));
    q.why=!dOk?_`Die Definitionsmenge stimmt nicht.`:!eq?_`Der Term ist nicht gleichwertig.`:!red?_`Du kannst noch weiter kürzen.`:'';return dOk&&eq&&red}
  if(q.kind==='bog'){if(q.dir==='d2r'){const a=bParse(v1);if(!a||bHasX(a))return msg(_`Schreibe das Ergebnis mit π, z. B. 3π/4.`);if(!bHasPi(a))return msg(_`Bitte mit π schreiben, z. B. 3π/4.`);return Math.abs(bEval(a,0)-q.ans)<1e-6}
    const v=parseNum(v1);if(!isFinite(v))return msg(_`Gib eine Zahl ein.`);return Math.abs(v-q.ans)<.01}
  if(q.kind==='bgl'){const D=bNums($('b2').value),L=v1.trim()?bNums(v1):[];if(D.some(v=>!isFinite(v))||L.some(v=>!isFinite(v)))return msg(_`Gib Zahlen ein, getrennt mit Strichpunkt.`);
    const same=(A,B)=>A.length===B.length&&A.slice().sort((u,v)=>u-v).every((v,i)=>Math.abs(v-B.slice().sort((u,w)=>u-w)[i])<1e-6),dOk=same(D,q.ex),lOk=same(L,q.L);
    q.why=!dOk?_`Die Definitionsmenge stimmt nicht.`:!lOk?(L.some(v=>q.ex.includes(v))?_`Diese Zahl liegt nicht in 𝔻. Das ist eine Scheinlösung!`:_`Die Lösungsmenge stimmt nicht.`):'';return dOk&&lOk}
  if(q.kind==='qreg'){const v=[parseNum(v1),parseNum($('b2').value)];if(v.some(x=>!isFinite(x)))return msg(_`Gib Länge und Breite als Zahlen ein.`);const A=v.slice().sort((a,b)=>b-a),T=q.two;
    const ok=Math.abs(A[0]-T[0])<.011&&Math.abs(A[1]-T[1])<.011;if(!ok&&v.some(x=>Math.abs(x-T[0])<.011||Math.abs(x-T[1])<.011))q.why=_`Eine Zahl stimmt. Beide Lösungen der Gleichung sind Masse des Bretts.`;return ok}
  if(['qlot','qspi','qfass'].includes(q.kind)){const v=parseNum(v1);if(!isFinite(v))return msg(_`Gib eine Zahl ein.`);const tol=x=>Math.max(.011,.005*Math.abs(x));
    if(Math.abs(v-q.alt)<=tol(q.alt)){q.why=q.altWhy;return false}return Math.abs(v-q.ans)<=tol(q.ans)}
  if(q.kind==='text'){const v=parseNum(v1);if(!isFinite(v))return msg(_`Gib eine Zahl ein.`);return Math.abs(v-q.ans)<=Math.max(.06,.01*Math.abs(q.ans))}
}
// Figaro freut sich: zweimal Schere schnippen, dann Münzen
function figBravo(){if(typeof sfx==='function')sfx('snip')}
function barbDone(ok,solHtml){const s=S(),p=P(),F=NPC.fidelio.name;let extra='';stat('barb',ok);if(ok)figBravo();
  if(ok){p.t+=1;p.score=(p.score||0)+1;if((s.barb||0)<BARB_ZIEL){s.barb=(s.barb||0)+1;
      if(s.barb===4){s.laeuseWeg=true;setTimeout(plausSync,50);extra=_` Die <b>Läuse</b> sind weg!`;setTimeout(()=>toast(ICON.kamm,_`Endlich`,_`Keine Läuse mehr`),700);quest()}
      if(s.barb===2){s.stange=true;p.t+=3;extra=_` Die Stube ist wieder in Ordnung, +3 Dublonen!`}
      if(s.barb>=BARB_ZIEL){s.barbFertig=true;p.t+=5;extra+=_` Figaro ist gerettet, +5 Dublonen!`}}
    save();hud();document.querySelectorAll('.prog i').forEach((b,i)=>b.classList.toggle('on',i<Math.min(s.barb,BARB_ZIEL)));
    if(s.barbFertig&&!s.kamm&&extra)setTimeout(fidelioKeller,1200);
    else say(F,pick([_`Bravissimo!`,_`Perfetto!`,_`Magnifico!`,_`Bellissimo! Wie eine Rasur von Figaro persönlich!`,_`Haarscharf richtig!`,_`So glatt wie eine frische Rasur!`])+(s.barb<BARB_ZIEL?_` Noch ${BARB_ZIEL-s.barb}.`:''));
    figBow();}else{say(F,pick([_`Mamma mia, mein Herz!`,_`Ahimè!`,_`Santo cielo!`,_`Oh no, no, no!`])+' '+(BQ&&BQ.why?BQ.why:pick([_`Das stimmt noch nicht. Versuch es nochmals!`,_`Daneben, wie ein zitternder Rasierer.`])));figSob()}
  $('bRes').innerHTML=ok?`<p class="verdict ok">${_`Richtig! +1 Dublone.`+extra}</p>${solHtml}<p style="margin-top:12px"><button class="main" id="bNx">${_`Nächste Aufgabe`}</button> <button id="bDf">${_`Zurück ins Dorf`}</button></p>`
    :`<p class="verdict no">${_`Leider falsch.`+(BQ&&BQ.why?' '+BQ.why:'')}</p><p style="margin-top:12px"><button class="main" id="bRt">${_`Nochmals versuchen`}</button> <button id="bNx">${_`Neue Aufgabe`}</button></p>`;
  $('bNx').onclick=()=>startBarb();if($('bDf'))$('bDf').onclick=()=>go('dorf');if($('bRt'))$('bRt').onclick=()=>startBarb(true);
}
// ---- Figaro-Animationen: Schere wirbeln, Schnurrbart funkelt, Verbeugung ----
ICON.lotion=pix(12,12,R=>{R(4,0,4,2,'#c8a888');R(5,2,2,2,'#2a4ab8');R(3,4,6,8,'#2a4ab8');R(4,5,1,6,'#a8c0ff');R(4,7,4,3,'#f0e0b8');R(5,8,2,1,'#8a2a24')});
// ---- Wachen des Gouverneurs: rote Uniform, Stahlhelm, Hellebarde ----
const WACHE=[{figur:'B',haut:'bronze',frisur:'buzzcut',haar:'gray',bart:'walrus',kopf:'none',shirt:'jacke',farbe:'red',schultern:'epgold',guertel:'schagelb',hose:'leinen',schuhe:'stiefel',hals:'jabot',waffe:'degen'},
  {figur:'A',haut:'light',frisur:'buzzcut',haar:'dark_brown',bart:'stache',kopf:'none',shirt:'jacke',farbe:'red',schultern:'epgold',guertel:'doppel',hose:'leinen',schuhe:'stulpen',hals:'krawatte',waffe:'none'},
  {figur:'A',haut:'amber',frisur:'unkempt',haar:'ginger',bart:'stoppel',kopf:'none',shirt:'jacke',farbe:'red',schultern:'none',guertel:'doppel',hose:'leinen',schuhe:'stiefel',hals:'none',waffe:'none'}];
ICON.helm=pix(27,22,R=>{const O='#28283a',S1='#c8c8d4',S2='#8c8c9a',H='#f4f4fa',ell=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));R(cx-w,cy+y,2*w,1,col)}};
  ell(13,14,8,7,O);ell(13,14,7,6,S1);R(6,15,15,4,S2);for(let x=0;x<27;x++){const d=Math.abs(x-13),y=17+Math.round(d*d/60)-Math.round(d>10?(d-10)*1.2:0);R(x,y-1,1,1,O);R(x,y,1,1,d<12?S1:O);R(x,y+1,1,1,O)}
  for(let k=0;k<6;k++)R(9+k,8-k,1,1,O),R(17-k,8-k,1,1,O);R(10,8,7,1,S2);for(let k=1;k<6;k++)R(13-(5-k),8-k+1,1+2*(5-k),1,S2);R(13,3,1,6,H);R(9,10,1,2,H);R(10,9,1,1,H);R(3,17,4,1,H)});
ICON.feder2=pix(8,8,R=>{R(2,2,5,4,'#c81e1e');R(4,0,4,3,'#e83c32');R(1,4,2,3,'#a01414')});
ICON.hellebarde=pix(10,54,R=>{R(4,7,1,47,'#5a3a1e');R(5,7,1,47,'#7a5028');R(2,1,5,5,'#c8c8d4');R(3,0,2,1,'#f0f0f8');R(6,3,4,4,'#a8a8b4');R(1,6,6,2,'#8a8a96');R(3,2,1,3,'#f0f0f8')});
(()=>{const st=document.createElement('style');st.textContent=`
.wache .helm{position:absolute;left:22.9%;top:0;width:56.3%;aspect-ratio:27/22;background-size:100% 100%;image-rendering:pixelated}
.wache .fed{position:absolute;left:62%;top:-2%;width:16%;aspect-ratio:1;background-size:100% 100%;image-rendering:pixelated}
.wache .hel{position:absolute;left:66%;top:5%;width:20.8%;aspect-ratio:10/54;background-size:100% 100%;image-rendering:pixelated}
.wache .laus{position:absolute;width:4.4%;aspect-ratio:1.33;background:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 6' shape-rendering='crispEdges'%3E%3Cg fill='rgba(246,230,192,.45)'%3E%3Crect x='2' y='0' width='4' height='1'/%3E%3Crect x='1' y='1' width='6' height='1'/%3E%3Crect x='0' y='2' width='8' height='3'/%3E%3C/g%3E%3Crect x='3' y='1' width='2' height='1' fill='%232a1a0e'/%3E%3Crect x='2' y='2' width='4' height='2' fill='%233a2414'/%3E%3Crect x='3' y='2' width='1' height='1' fill='%238a6a4a'/%3E%3Crect x='1' y='3' width='1' height='1' fill='%233a2414'/%3E%3Crect x='6' y='3' width='1' height='1' fill='%233a2414'/%3E%3Crect x='1' y='4' width='1' height='1' fill='%232a1a0e'/%3E%3Crect x='6' y='4' width='1' height='1' fill='%232a1a0e'/%3E%3C/svg%3E\") center/100% 100% no-repeat;image-rendering:pixelated;left:46%;top:6%;opacity:0;animation:wLaus 3.4s infinite}
@keyframes wLaus{0%,70%{opacity:0;transform:translate(0,0)}74%{opacity:1}86%{opacity:1;transform:translate(var(--dx),-180%)}100%{opacity:0;transform:translate(calc(var(--dx)*2),40%)}}
.wache.kratz{animation:wKratz 4.2s infinite}
@keyframes wKratz{0%,80%,100%{transform:translateX(-50%)}84%{transform:translateX(-50%) rotate(-4deg)}88%{transform:translateX(-50%) rotate(3deg)}92%{transform:translateX(-50%) rotate(-3deg)}}
.wache.stampf{animation:wStampf 2.6s infinite}
@keyframes wStampf{0%,70%,100%{transform:translateX(-50%)}76%,88%{transform:translateX(-50%) translateY(-3%)}82%,94%{transform:translateX(-50%)}}`;document.head.appendChild(st)})();
function wachenZeigen(){if(!$('stage')||document.getElementById('wache0'))return;
  [[86,0],[60,1],[36,2]].forEach(([x,k],i)=>{const f=sprite(WACHE[k],x,166,'wache '+(k?'kratz':'stampf'));f.id='wache'+i;f.style.animationDelay=(i*1.3)+'s';
    const h=document.createElement('i');h.className='helm';h.style.backgroundImage=`url(${ICON.helm})`;f.appendChild(h);
    if(!k){const p=document.createElement('i');p.className='fed';p.style.backgroundImage=`url(${ICON.feder2})`;f.appendChild(p)}
    else{const w=document.createElement('i');w.className='hel';w.style.backgroundImage=`url(${ICON.hellebarde})`;f.appendChild(w);
      for(let j=0;j<2;j++){const l=document.createElement('i');l.className='laus';l.style.setProperty('--dx',(j?-1:1)*(120+i*40)+'%');l.style.animationDelay=(i*.9+j*1.6)+'s';f.appendChild(l)}}
    layer.appendChild(f)})}
function wachenGehen(cb){const ws=[0,1,2].map(i=>document.getElementById('wache'+i)).filter(Boolean);if(!ws.length){cb&&cb();return}
  ws.forEach((f,i)=>{f.classList.remove('kratz','stampf');setTimeout(()=>figWalk(f,-30,1400,()=>f.remove()),i*150)});setTimeout(()=>cb&&cb(),1700)}
// Der Läusekamm auf der Theke glitzert, und eine Laus hüpft darauf herum, solange man ihn einstecken kann
function kammFX(t){const st=$('stage'),s=S(),on=st&&scene==='barbier'&&s.barbFertig&&!s.kamm;let c=$('kammFX');
  if(!on){if(c)c.getContext('2d').clearRect(0,0,320,180);return}
  if(!c){c=document.createElement('canvas');c.id='kammFX';c.width=320;c.height=180;c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;z-index:5';st.appendChild(c)}
  const x=c.getContext('2d');x.clearRect(0,0,320,180);const P=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  // Glanzlicht wandert über den Rücken des Kamms, dazu ein Funkeln
  const g0=(t*1.6)%60;if(g0<20){const gx=144+Math.round(g0);P(gx,151,2,1,'#ffffff');P(gx-1,151,1,1,'rgba(255,255,255,.5)');P(gx+2,151,1,1,'rgba(255,255,255,.5)')}
  const sp=t%16;if(sp<6){const sx=160,sy=150,r=sp<3?sp:6-sp;P(sx,sy-r-1,1,2*r+3,'rgba(255,255,240,.9)');P(sx-r-1,sy,2*r+3,1,'rgba(255,255,240,.9)');P(sx,sy,1,1,'#fff')}
  // hüpfende Laus: kleine Bögen von Zahn zu Zahn
  const per=10,k=Math.floor(t/per),u=(t%per)/per,a=146+(k*5)%14,b=146+((k+1)*5)%14,hx=Math.round(a+(b-a)*u),hy=Math.round(150-Math.sin(Math.PI*u)*7);
  P(hx,hy-1,2,1,'#2a1a0e');P(hx-1,hy,4,2,'#3a2414');P(hx,hy,1,1,'#8a6a4a');if(u>.15&&u<.85){P(hx-1,hy+2,1,1,'#3a2414');P(hx+2,hy+2,1,1,'#3a2414')}else{P(hx-1,hy+1,1,1,'#3a2414');P(hx+2,hy+1,1,1,'#3a2414')}}
// Vordergrund: Theke vor den Stühlen, wir stehen dahinter. Eigene Leinwand über den Figuren.
function barbFG(){const st=$('stage');if(!st)return;let c=$('barbFG');if(!c){c=document.createElement('canvas');c.id='barbFG';c.width=320;c.height=180;c.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;z-index:4';layer.appendChild(c)}
  const x=c.getContext('2d');x.clearRect(0,0,320,180);const keep=G;G=x;const s=S(),weg=!!s.kamm;const ell=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));R(cx-w,cy+y,2*w,1,col)}};
  const tl=78,tr=246,nl=58,nr=266,ty=148,ny=158;
  for(let y=ty;y<ny;y++){const f=(y-ty)/(ny-ty),l=Math.round(tl+(nl-tl)*f),r=Math.round(tr+(nr-tr)*f);for(let xx=l;xx<r;xx++){const n=hsh(xx,y),vein=Math.abs(Math.sin(xx*.11+y*.7+Math.sin(xx*.03)*3))<.06;R(xx,y,1,1,vein?'#b8aca8':n<.5?'#ece4dc':'#e2d8d0')}}
  for(let xx=tl;xx<tr;xx++)R(xx,ty,1,1,'#a88a3a');R(nl,ny,nr-nl,2,'#c8a050');R(nl,ny+2,nr-nl,1,'#8a6a2a');
  R(nl,ny+3,nr-nl,180-ny-3,'#5e3a1a');for(let xx=nl+4;xx<nr-4;xx+=34){R(xx,ny+6,30,16,'#4a2c14');R(xx+1,ny+7,28,14,'#3a2210');R(xx+13,ny+12,4,2,'#c8a050')}
  for(let k=0;k<6;k++){R(nl+8+k*34,ny+8,3,2,'#f4f0e8');R(nl+18+k*34,ny+9,4,3,['#2a4ab8','#4a8a3a','#c0242c'][k%3])}
  R(nl,ny+3,2,180,'#3a2210');R(nr-2,ny+3,2,180,'#3a2210');
  // Gegenstände auf der Theke
  R(84,146,10,6,'#f4f0e8');R(86,144,6,2,'#ffffff');R(88,140,2,4,'#8a5a30');R(87,138,4,2,'#e8e0d0');
  R(100,149,14,2,'#d8d8e0');R(100,149,4,2,'#3a2414');R(106,148,8,1,'#ffffff');
  R(118,140,10,12,'#5aa8c8');R(118,140,10,2,'#8ad0e8');R(117,139,12,2,'#e8e8f0');for(let k=0;k<3;k++)R(120+k*3,134,1,10,'#2a1a10');R(118,151,10,1,'#3a6a8a');
  if(!weg){R(144,151,18,3,'#a8a8b4');R(144,151,18,1,'#e8e8f0');for(let k=0;k<9;k++)R(144+k*2,154,1,2,'#8a8a96');R(148,153,1,1,'#2a1a0a');R(155,153,1,1,'#2a1a0a');R(159,152,1,1,'#2a1a0a');
    R(168,140,7,12,'#2a4ab8');R(169,137,5,3,'#2a4ab8');R(169,135,5,2,'#c8a888');R(169,143,5,4,'#f0e0b8');R(170,144,3,1,'#8a2a24');R(169,141,1,10,'#a8c0ff')}
  R(186,148,18,5,'#f4f0e8');R(186,150,18,1,'#c83a3a');R(188,146,14,2,'#e8e0d0');
  R(212,142,8,10,'#c8a050');ell(216,140,5,3,'#e8c060');ell(216,140,3,1,'#3a6a8a');R(214,152,4,1,'#8a6a2a');
  R(228,148,12,1,'#c0c0cc');R(228,149,4,2,'#c0c0cc');R(232,150,8,1,'#a8a8b4');ell(229,150,2,1,'#3a2414');
  // warmes Licht und Schatten, gerastert
  const im=x.getImageData(0,0,320,180),D=im.data,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  for(let y=ty;y<180;y++)for(let xx=0;xx<320;xx++){const i=(y*320+xx)*4;if(!D[i+3])continue;let L=y<ny+2?1.05:.78-(y-ny)*.008;L-=Math.abs(xx-160)*.0012;const lv=Math.floor(L/.1+B4[(y&3)*4+(xx&3)]/16)*.1;D[i]=Math.min(255,D[i]*lv*1.04);D[i+1]=Math.min(255,D[i+1]*lv*.97);D[i+2]=Math.min(255,D[i+2]*lv*.86)}
  x.putImageData(im,0,0);G=keep}
ICON.schnauz=pix(12,4,R=>{const d='#4a2a06',m='#7a4a10',h='#b07a2a';R(0,0,1,2,d);R(11,0,1,2,d);R(1,1,1,2,m);R(10,1,1,2,m);R(2,2,3,1,m);R(7,2,3,1,m);R(3,3,6,1,d);R(4,2,4,1,h);R(5,1,2,1,m)});
ICON.schere=pix(10,10,R=>{R(1,1,2,2,'#c0c0cc');R(1,7,2,2,'#c0c0cc');R(2,2,1,1,'#2a1a0a');R(2,7,1,1,'#2a1a0a');R(3,3,1,1,'#8a8a96');R(3,6,1,1,'#8a8a96');R(4,4,2,2,'#d8d8e0');for(let k=0;k<4;k++){R(6+k,4-((k/2)|0),1,1,'#e8e8f0');R(6+k,5+((k/2)|0),1,1,'#a8a8b4')}});
(()=>{const st=document.createElement('style');st.textContent=`
#fidelio .schn{position:absolute;left:35%;top:45%;width:30%;aspect-ratio:3;image-rendering:pixelated;background-size:100% 100%}
#fidelio .sch{position:absolute;left:68%;top:56%;width:22%;aspect-ratio:1;image-rendering:pixelated;background-size:100% 100%;animation:figTw 5s infinite;transform-origin:30% 50%}
@keyframes figTw{0%,62%{transform:rotate(-20deg)}66%{transform:rotate(160deg)}70%{transform:rotate(340deg)}74%{transform:rotate(520deg)}78%{transform:rotate(700deg)}80%,100%{transform:rotate(700deg)}}
#fidelio .glanz{position:absolute;top:45%;width:5%;aspect-ratio:1;background:#fff8d0;opacity:0;animation:figGl 7s infinite}
#fidelio .glanz.l{left:33.5%}#fidelio .glanz.r{left:62%;animation-delay:.25s}
@keyframes figGl{0%,88%,100%{opacity:0;transform:scale(.5)}91%{opacity:1;transform:scale(1.4) rotate(45deg)}94%{opacity:0}}
#fidelio.bow{animation:figBow 1.1s ease-in-out}
@keyframes figBow{0%,100%{transform:translateX(-50%)}35%,65%{transform:translateX(-50%) translateY(4%) rotate(-9deg) scaleY(.94)}}
#fidelio.sob{animation:figSob 1.2s ease-in-out}
@keyframes figSob{0%,100%{transform:translateX(-50%)}20%{transform:translateX(-53%) rotate(5deg)}40%{transform:translateX(-47%) rotate(-5deg)}60%{transform:translateX(-52%) rotate(3deg)}80%{transform:translateX(-49%)}}`;document.head.appendChild(st)})();
function figDeko(f){const sn=document.createElement('i');sn.className='schn';sn.style.backgroundImage=`url(${ICON.schnauz})`;f.appendChild(sn);const sc=document.createElement('i');sc.className='sch';sc.style.backgroundImage=`url(${ICON.schere})`;f.appendChild(sc);
  for(const k of ['l','r']){const g=document.createElement('i');g.className='glanz '+k;f.appendChild(g)}}
const figAnim=c=>{const f=$('fidelio');if(!f)return;f.classList.remove('bow','sob');void f.offsetWidth;f.classList.add(c);setTimeout(()=>f.classList.remove(c),1300)};
const figBow=()=>figAnim('bow'),figSob=()=>figAnim('sob');
// Figaro geht in den Keller: Gelegenheit, den Läusekamm einzustecken
function barbKammHot(){const s=S();if(s.kamm||!$('stage'))return;const old=document.querySelector('[data-k="Läusekamm"]');if(old)old.remove();
  hot(140,132,40,26,'Läusekamm',()=>walkTo(150,()=>say(me_(),_`Da liegen Figaros stählerner <b>Läusekamm</b> und eine Flasche <b>Lotion</b>. Er hat gesagt, die Zähne des Kamms verbiegen sich nie... und darin zappeln noch ein paar lebende <b>Läuse</b>!`,[[_`Kamm und Lotion einstecken`,()=>{s.kamm=true;s.lotion=true;save();barbFG();const h=document.querySelector('[data-k="Läusekamm"]');if(h)h.remove();toast(ICON.kamm,_`Eingesteckt`,_`Läusekamm voller Läuse und Lotion`);hud();say(me_(),_`Psst... Wer weiss, wofür die noch gut sind.`);setTimeout(fidelioZurueck,2600)}],[_`Lieber liegen lassen`,()=>{say(me_(),_`Besser nicht.`);setTimeout(fidelioZurueck,1600)}]])));
}
// Figaro geht durch den Bogen die Kellertreppe hinunter und kommt wieder herauf
function figWalk(f,x1,dur,cb,y1){const x0=parseFloat(f.style.left)*3.2,left=x1<x0;f.dataset.noanim=1;const weq=f.id==='fidelio'?NPC.fidelio.eq:f._eq;if(weq&&LPC.ok){const e=Object.assign({},DEF,weq);let u;if(LPC.okR){for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];u=stripR(e)}else u=strip(e);f.style.backgroundImage=`url(${u})`;f.style.backgroundSize='900% 100%'}f.style.transform=left?'translateX(-50%) scaleX(-1)':'';f.classList.add('walk');f.style.transition=`left ${dur}ms linear, bottom ${dur}ms linear`;f.style.left=(x1/3.2)+'%';if(y1)f.style.bottom=((180-y1)/1.8)+'%';
  clearTimeout(f._fw);f._fw=setTimeout(()=>{f.classList.remove('walk');f.style.transition='';f.style.transform='';f.style.backgroundPosition='0 0';delete f.dataset.noanim;cb&&cb()},dur)}
function figTreppe(f,down,cb){f.style.transition='bottom .9s linear, clip-path .9s linear';requestAnimationFrame(()=>{f.style.bottom=(down?(180-130)/1.8:(180-122)/1.8)+'%';f.style.clipPath=down?'inset(0 0 100% 0)':'inset(0 0 0 0)'});setTimeout(()=>{f.style.transition='';cb&&cb()},950)}
function fidelioKeller(){const F=NPC.fidelio.name;$('task').classList.remove('show');
  const geh=()=>say(F,_`Und jetzt, mit deinem Permesso: Wenn sich das herumspricht, steht morgen das ganze Dorf vor meiner Tür. Dafür reicht dieses Fass nie. Ich hole Essig aus dem <b>Keller</b>. Und <b>nichts anfassen</b>, capito?`,[[_`Va bene!`,weg]]);
  say(F,_`Perfetto, die Läuse sind weg! Du hast meinen Laden gerettet.`,[[_`Kommst du mit in meine Crew?`,()=>say(F,_`Io? Auf ein Piratenschiff? No, no, no! Mein Platz ist hier, bei Schere und Rasiermesser. Aber versuch es in der <b>Taverne</b>: Jetzt, wo niemand mehr Läuse hat, sitzen dort sicher Seeleute, die auf ein Abenteuer warten.`,[[_`Grazie, Figaro!`,geh]])],[_`Grazie, Figaro!`,geh]]);
  const weg=()=>{const f=$('fidelio');if(!f){barbKammHot();return}busy=true;figWalk(f,74,1500,()=>figWalk(f,88,700,()=>{figTreppe(f,true,()=>{f.style.display='none';busy=false;barbKammHot()})},122),170)}}
function fidelioZurueck(){const f=$('fidelio');const fin=()=>say(NPC.fidelio.name,S().kamm?_`So, der Essig ist da! Hm, wo habe ich bloss meinen Kamm hingelegt? Egal, ich habe noch einen alten. Grazie mille, du hast meinen Laden gerettet! Hör zu: Geh nochmals in die <b>Taverne</b>. Jetzt, wo niemand mehr Läuse hat, sitzen dort sicher Seeleute, die sich deiner <b>Crew</b> anschliessen.`:_`So, der Essig ist da! Grazie mille, du hast meinen Laden gerettet! Hör zu: Geh nochmals in die <b>Taverne</b>. Jetzt, wo niemand mehr Läuse hat, sitzen dort sicher Seeleute, die sich deiner <b>Crew</b> anschliessen.`,[[_`Zur Taverne`,()=>go('taverne')],[_`Weiter üben`,startBarb]]);
  if(!f||f.style.display!=='none'){fin();return}busy=true;f.style.display='';f.style.left=(88/3.2)+'%';f.style.bottom=((180-130)/1.8)+'%';f.style.clipPath='inset(0 0 100% 0)';
  figTreppe(f,false,()=>{f.style.clipPath='';figWalk(f,74,700,()=>figWalk(f,236,1500,()=>{busy=false;fin()},160),170)})}
const me_=()=>P()?esc(db.cur):_`Du`;

// ---- Szene: Barbierstube bei Nacht, warmes Lampenlicht, Spiegel, Stuhl, Theke mit Kamm ----
SCN.barbier=function(t,force){const first=t===undefined;t=t||0;sd=61;const kamm=!!S().kamm;
  if(!barbBG||force||barbBG._k!==kamm){const c=document.createElement('canvas');c.width=320;c.height=180;barbBG=c;c._k=kamm;G=c.getContext('2d');
   const ell=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));R(cx-w,cy+y,2*w,1,col)}};
   // Wände: warmer Putz mit Flecken, nach oben dunkler
   for(let y=0;y<122;y++)for(let x=0;x<320;x++){const n=hsh(x,y),m=Math.sin(x*.07+Math.sin(y*.11)*2)+Math.sin(y*.09+x*.03)+(hsh(x>>2,y>>2)-.5)*.6;R(x,y,1,1,m<-1.2?(n<.5?'#c8aa86':'#c2a27e'):n<.08?'#c4a47c':n<.55?'#e2c8a2':'#d8bc96')}
   // abgebröckelter Putz: freiliegende Ziegel mit Schattenkante, feine Risse im Putz
   for(const [px,py,pw,ph] of [[98,14,16,7],[254,62,14,9]]){for(let y=py;y<py+ph;y++)for(let x=px;x<px+pw;x++){const u=(x-px)/pw-.5,v=(y-py)/ph-.5;if(u*u*1.1+v*v*1.6+(hsh(x,y)-.5)*.12>.27)continue;const row=Math.floor((y-py)/3),mort=(y-py)%3===2||((x-px)+(row%2)*3)%6===5;R(x,y,1,1,mort?'#a89078':hsh(x>>1,row)<.5?'#a8583a':'#9a4c32');if(v<-.3||u<-.4)R(x,y,1,1,'#7a4a30')}}
   for(const [x0,y0,n,dx] of [[140,22,12,1],[250,82,10,1]]){let x=x0;for(let k=0;k<n;k++){R(x,y0+k,1,1,'#a88a6a');if(hsh(k,x0)<.4)x+=dx}}
   // Deckenbalken in Perspektive
   R(0,0,320,10,'#4a2c16');for(let k=0;k<7;k++){const x0=-40+k*66,x1=x0+(x0-160)*.35;for(let y=0;y<18;y++){const xx=Math.round(x0+(x1-x0)*y/18);R(xx,y,10,1,y===17?'#2a180c':'#6a4024');R(xx,y,2,1,'#8a5a30')}}
   R(0,10,320,3,'#3a2414');R(0,13,320,2,'#7a4a28');for(let x=0;x<320;x+=3)R(x,15,1,1,'#00000033');
   // Steinbogen links: Durchgang ins Hinterzimmer
   {const cx=86,cy=52,r=22;for(let y=cy-r;y<120;y++)for(let x=cx-r;x<cx+r;x++){if(y<cy&&Math.hypot(x-cx,y-cy)>r)continue;const d=(y-(cy-r))/(120-(cy-r));const lw=Math.max(0,1-Math.hypot(x-(cx+11),(y-60)*1.2)/24),n=hsh(x>>1,y>>1),dk=1-d*.55,c=y>104?[60,40,26]:[[46,32,26],[52,36,28],[40,28,22]][Math.floor(n*3)],br=(.55+lw*1.6)*dk;R(x,y,1,1,`rgb(${Math.min(255,Math.round(c[0]*br*1.3))},${Math.min(255,Math.round(c[1]*br*1.1))},${Math.round(c[2]*br*.8)})`)}
     // Kellerabgang: Treppe nach unten, Laterne, Fass
     for(let y=34;y<104;y++)for(let x=cx-20;x<cx+21;x++){if(Math.hypot(x-cx,y-cy)>r-1&&y<cy)continue;const yy=y+(x>>3)%2*3;if(yy%6===0||(x+(Math.floor(yy/6)%2)*4)%8===0){const lw=Math.max(0,1-Math.hypot(x-(cx+11),(y-60)*1.2)/24);R(x,y,1,1,`rgba(14,8,6,${(.7-lw*.4).toFixed(2)})`)}}
     R(cx-12,104,28,16,'#4a3a3a');R(cx-10,105,24,15,'#120a06');for(let i=0;i<5;i++){const y=105+i*3;R(cx-10,y,24,2,['#6a4a30','#523822','#3a2818','#261a10','#160e08'][i]);R(cx-10,y+2,24,1,'#0a0604')}R(cx-12,104,28,1,'#9a8e94');
     R(cx+14,88,2,32,'#6a4024');R(cx+14,88,8,2,'#8a5a30');R(cx-12,88,2,16,'#6a4024');R(cx-12,88,26,1,'#8a5a30');
     R(cx+8,56,6,8,'#3a2a1a');R(cx+9,58,4,5,'#ffe080');R(cx+10,54,2,2,'#3a2a1a');
     ell(cx+15,78,5,2,'#6a4024');R(cx+10,78,10,12,'#8a5a30');R(cx+10,81,10,1,'#3a2a1a');R(cx+10,86,10,1,'#3a2a1a');ell(cx+15,90,5,2,'#5a3a1e');
     for(let y=32;y<104;y++){const w=Math.max(2,Math.round(9-Math.abs(y-78)*.12));for(let x=0;x<w;x++)R(cx-21+x,y,1,1,(x+((y>>2)&1))%3===0?'#e8dcc0':'#a82a24')}R(cx-21,76,10,2,'#c8a050');
     for(let i=0;i<9;i++){const a0=Math.PI+i*Math.PI/9,a1=a0+Math.PI/9;for(let rr=r;rr<r+8;rr++)for(let a=a0;a<a1;a+=.02){const x=Math.round(cx+Math.cos(a)*rr),y=Math.round(cy+Math.sin(a)*rr);R(x,y,1,1,(rr===r||rr===r+7||a-a0<.03)?'#4a4048':(hsh(i,rr)<.5?'#9a8e94':'#8a7e86'))}}
     for(const sx of [cx-r-8,cx+r])for(let y=cy,k=0;y<120;y+=10,k++){const w=8+(k%2?2:0),x=sx-(sx<cx&&k%2?2:0);R(x,y,w,10,'#4a4048');R(x+1,y+1,w-2,8,k%2?'#8a7e86':'#9a8e94');R(x+1,y+1,w-2,1,'#b0a6ac')}}
   // kleines Fenster mit Blick auf die Gasse und die Barbierstange
   {const x0=18,y0=38,w=30,h=34;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const cx=x0+w/2;if(y<y0+15&&Math.hypot(x-cx,y-(y0+15))>15)continue;R(x,y,1,1,y<y0+20?'#9ad0f0':'#e8d8b0')}
     R(x0+18,y0+12,12,22,'#c87a4a');R(x0+20,y0+16,4,5,'#3a2a2a');R(x0,y0+20,w,14,'#d8c8a0');R(x0+2,y0+24,8,10,'#a85a3a');
     R(x0+w/2-1,y0,2,h,'#3a2414');R(x0,y0+18,w,2,'#3a2414');R(x0-3,y0+h,w+6,4,'#7a5030');
     for(let a=Math.PI;a<2*Math.PI;a+=.01)for(let rr=15;rr<19;rr++)R(Math.round(x0+w/2+Math.cos(a)*rr),Math.round(y0+15+Math.sin(a)*rr),1,1,rr===18?'#4a4048':'#9a8e94');
     for(let y=y0+15;y<y0+h;y++){R(x0-4,y,4,1,'#9a8e94');R(x0+w,y,4,1,'#9a8e94')}}
   // Porträts der berühmten Kunden in Gold- und Holzrahmen, leicht schief
   const PORT=[[118,24,18,22,'#c8a050',0],[142,20,22,26,'#7a4a24',1],[228,24,20,24,'#c8a050',4],[122,56,14,16,'#a8703a',6],[234,58,16,20,'#c8a050',7]];
   for(const [x,y,w,h,fc,k] of PORT){const sk=k%3-1;for(let yy=0;yy<h;yy++){const off=Math.round(sk*yy/h*2);R(x+off,y+yy,w,1,fc);R(x+off+2,y+yy,w-4,1,yy<2||yy>h-3?fc:'#3a3040')}
     R(x,y+h,w,2,'#00000033');const bg=['#6a5a3a','#3a4a5a','#5a3a3a','#3a5a4a'][k%4];R(x+3,y+3,w-6,h-6,bg);
     const fx=x+w/2,fy=y+h*.45,skin=['#e8b890','#c88a5a','#f0c8a0','#a86a40'][k%4],hair=['#2a1a10','#8a3a1a','#e8c050','#5a5a5a','#1a1a1a'][k%5];
     ell(fx,fy+h*.38,w*.32,h*.18,['#7a1a1a','#2a3a6a','#3a3a2a','#6a5a2a'][k%4]);ell(fx,fy,w*.2,h*.2,skin);
     if(k%3===0)R(Math.round(fx-w*.26),Math.round(fy-h*.24),Math.round(w*.52),3,'#1a1a1a'),R(Math.round(fx-w*.14),Math.round(fy-h*.34),Math.round(w*.28),3,'#1a1a1a');else ell(fx,fy-h*.17,w*.22,h*.08,hair);
     R(Math.round(fx-3),Math.round(fy-1),2,1,'#1a1a1a');R(Math.round(fx+1),Math.round(fy-1),2,1,'#1a1a1a');
     if(k%2===0)R(Math.round(fx-3),Math.round(fy+2),6,1,hair==='#e8c050'?'#a87a20':hair);if(k===5)R(Math.round(fx+1),Math.round(fy-2),3,3,'#1a1a1a')}
   // Wappenschild mit Schere und gekreuzte Riesenschere unter der Decke

   for(let k=0;k<22;k++){R(96+k,14+Math.round(k*.3),1,1,'#c0c0cc');R(118-k,14+Math.round(k*.3),1,1,'#a8a8b4')}ell(94,13,2,2,'#4a4048');ell(120,13,2,2,'#4a4048');
   // Boden: grosse Steinfliesen in Perspektive
   for(let y=120;y<180;y++){const sc=(y-62)/118;for(let x=0;x<320;x++){const xb=160+(x-160)/sc,zb=(y-120)/sc,cx=Math.floor((xb+900)/30),cz=Math.floor(zb/14),n=hsh(x,y);
     R(x,y,1,1,(cx+cz)%2?(n<.5?'#ece4d4':'#e0d8c6'):(n<.5?'#2a2430':'#342c3a'))}}
   R(0,118,320,3,'#5a3a22');R(0,121,320,1,'#00000033');
   // rechte Seitenwand in Perspektive mit Bleiglasfenster aus Rauten
   {const X0=262,yT=x=>15-(x-X0)*15/58,yB=x=>118+(x-X0)*32/58;
    for(let x=X0;x<320;x++){const a=yT(x),b=yB(x);for(let y=Math.max(0,Math.floor(a));y<b;y++){const n=hsh(x,y);R(x,y,1,1,b-y<8?'#6a4024':n<.5?'#cdb08a':'#c4a682')}for(let y=0;y<a;y++)R(x,y,1,1,(y+x)%9<2?'#3a2414':'#5e3c22')}
    for(let y=15;y<118;y++)R(X0,y,1,1,'#00000044');
    // ovaler Spiegel an der Seitenwand: er spiegelt den Steinbogen mit dem warmen Hinterzimmer
    {const uc=.5,vc=.6,ru=.3,rv=.24;for(let x=X0;x<320;x++){const u=(x-X0)/58,a=yT(x),b=yB(x),h=b-a;for(let y=Math.floor(a);y<b;y++){const v=1-(y-a)/h,du=(u-uc)/ru,dv=(v-vc)/rv,d=du*du+dv*dv;
      if(d>1.3)continue;if(d>1){R(x,y,1,1,d>1.18?'#8a6a2a':'#e0b850');continue}
      const uu=(du+1)/2,vv=(dv+1)/2;let col=vv<.28?((Math.floor(uu*7)+Math.floor(vv*20))%2?'#e0d8c6':'#2c2630'):vv>.86?'#5e3c22':(hsh(x,y)<.5?'#d8c0a0':'#cfb696');
      const ax=uu-.45,top=.62;if(vv>.28&&vv<.84){const inA=Math.abs(ax)<.16&&(vv<top||Math.hypot(ax/.16,(vv-top)/.16)<1),inS=Math.abs(ax)<.22&&(vv<top||Math.hypot(ax/.22,(vv-top)/.22)<1);if(inA)col=vv<.34?'#8a5a34':'#f0b060';else if(inS)col=hsh(x,y)<.5?'#9a8e94':'#8a7e86'}
      if(Math.abs(uu-vv*.6-.12)<.025||Math.abs(uu-vv*.6-.2)<.012)col='#fff4e0';R(x,y,1,1,col)}}
     const xt=Math.round(X0+58*uc);R(xt-3,Math.round(yT(xt)+(yB(xt)-yT(xt))*(1-vc-rv))-6,7,4,'#e0b850')}}
   // grosses Bogenfenster mit Rauten-Bleiglas in der Rückwand
   {const x0=166,y0=24,w=44,h=66,cx=x0+w/2,ra=22;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if(y<y0+ra&&Math.hypot(x-cx,y-(y0+ra))>ra)continue;const p=(x-x0)/7+(y-y0)/7,q=(x-x0)/7-(y-y0)/7,fp=p-Math.floor(p),fq=q-Math.floor(q),lead=fp<.14||fq<.14;
      R(x,y,1,1,lead?'#4a3a28':(Math.floor(p)+Math.floor(q))%2?'#fff6d8':(y<y0+h*.55?'#d8ecf4':'#e8e4cc'))}
    R(cx-1,y0,2,h,'#5a3a1e');R(x0,y0+40,w,2,'#5a3a1e');
    for(let a=Math.PI;a<2*Math.PI;a+=.01)for(let rr=ra;rr<ra+5;rr++)R(Math.round(cx+Math.cos(a)*rr),Math.round(y0+ra+Math.sin(a)*rr),1,1,rr===ra+4?'#4a4048':(hsh(Math.round(a*9),rr)<.5?'#9a8e94':'#8a7e86'));
    for(let y=y0+ra,k=0;y<y0+h;y+=8,k++){for(const sx of [x0-5,x0+w]){R(sx,y,5,8,'#4a4048');R(sx+1,y+1,3,6,k%2?'#8a7e86':'#9a8e94')}}R(x0-6,y0+h,w+12,4,'#7a5030');R(x0-6,y0+h,w+12,1,'#a8703a')}
   // Teppich unter dem Stuhl

   // abgeschnittene Haare auf dem Boden
   for(let k=0;k<26;k++){const x=96+Math.round(hsh(k,3)*120),y=150+Math.round(hsh(k,7)*22);R(x,y,2,1,['#e8c050','#2a1a10','#8a3a1a','#5a5a5a'][k%4])}
   // Theke an der Rückwand: Marmorplatte, Becken, Flaschen
   R(150,102,112,18,'#6b4220');R(148,99,116,4,'#e8e0d8');R(148,99,116,1,'#ffffff');for(let k=0;k<12;k++)R(150+k*9,100+(k%2),3,1,'#b8b0b8');R(150,103,112,1,'#3a2414');for(let k=154;k<258;k+=21){R(k,106,17,12,'#5e3a1a');R(k+7,110,2,2,'#c8a050')}
   R(152,94,16,5,'#f4f0e8');R(154,94,12,1,'#c8d8e0');R(172,93,4,6,'#e8e0d0');R(172,90,4,3,'#c8a050');R(212,95,10,1,'#d8d8e0');R(212,96,4,1,'#5e3a1a');for(const [x,h,cl] of [[186,14,'#2a4ab8'],[191,11,'#4a8a3a'],[196,15,'#2a4ab8']]){R(x,99-h,4,h,cl);R(x+1,99-h-3,2,3,cl);R(x+1,99-h-5,2,2,'#c8a888');R(x+1,99-h+2,1,h-4,'#ffffff55')}R(256,92,5,7,'#c8a050');R(256,88,5,4,'#f8f8f8');

   // zwei vergoldete Thronstühle mit rotem Samt
   const chair=(cx,cy)=>{ell(cx,cy+15,16,3,'#00000055');R(cx-2,cy+2,4,12,'#c8a050');R(cx-1,cy+2,1,12,'#f0d080');R(cx-10,cy+12,20,3,'#a88a3a');R(cx-12,cy+14,4,2,'#c8a050');R(cx+8,cy+14,4,2,'#c8a050');
     // Rückenlehne mit Goldrahmen und Krone
     R(cx-14,cy-42,28,32,'#a88a3a');ell(cx,cy-42,14,6,'#a88a3a');R(cx-12,cy-40,24,28,'#a01e1a');ell(cx,cy-40,12,5,'#a01e1a');
     for(let yy=0;yy<3;yy++)for(let xx=0;xx<3;xx++){R(cx-8+xx*8,cy-36+yy*8,2,2,'#5a0a0a');R(cx-8+xx*8,cy-37+yy*8,1,1,'#e8c060')}R(cx-12,cy-40,3,26,'#c83a2a');
     R(cx-4,cy-53,8,6,'#c8a050');R(cx-6,cy-50,2,3,'#c8a050');R(cx+4,cy-50,2,3,'#c8a050');R(cx-1,cy-55,2,2,'#f0d080');ell(cx,cy-50,2,2,'#e8e8f0');
     R(cx-16,cy-44,3,34,'#c8a050');R(cx+13,cy-44,3,34,'#c8a050');R(cx-16,cy-46,4,3,'#f0d080');R(cx+12,cy-46,4,3,'#f0d080');
     // Sitz und Armlehnen mit Schnecken
     R(cx-18,cy-12,36,10,'#a88a3a');R(cx-16,cy-14,32,10,'#b8281e');R(cx-16,cy-14,32,2,'#d8483a');R(cx-14,cy-4,28,4,'#c8a050');
     for(const sx of [-22,16]){R(cx+sx,cy-22,6,4,'#c8a050');R(cx+sx,cy-18,6,3,'#a01e1a');R(cx+sx+1,cy-15,4,10,'#c8a050');ell(cx+sx+3,cy-4,3,2,'#f0d080');ell(cx+sx+3,cy-22,3,2,'#f0d080')}};chair(120,152);chair(184,152);
   // Wartebank unter dem kleinen Fenster, mit Zeitung und Hut
   R(6,104,48,4,'#8a5a30');R(6,104,48,1,'#b07840');R(8,108,3,12,'#5a3a1e');R(49,108,3,12,'#5a3a1e');R(6,92,48,3,'#7a4a24');R(8,95,2,9,'#5a3a1e');R(50,95,2,9,'#5a3a1e');
   R(14,101,12,3,'#ece4d0');R(15,102,9,1,'#7a7a7a');R(36,99,12,3,'#2a2a3a');R(38,96,8,3,'#2a2a3a');R(37,99,10,1,'#8a1e1a');
   // Garderobe mit Mantel zwischen Fenster und Bogen
   R(57,58,2,62,'#5a3a1e');R(52,58,12,2,'#5a3a1e');R(52,118,12,2,'#5a3a1e');R(52,60,10,22,'#2a3a6a');R(53,60,8,2,'#3a4a8a');R(54,82,6,10,'#2a3a6a');R(55,54,6,4,'#8a1e1a');R(54,57,8,1,'#8a1e1a');
   // Preisliste neben dem Bogen
   R(120,76,26,22,'#f0e0b8');R(120,76,26,1,'#c8b088');R(122,78,22,3,'#8a2a24');for(let k=0;k<3;k++){const y=83+k*5;R(123,y,4,3,['#c0c0cc','#a8a8b4','#f4f4f4'][k]);R(129,y+1,9,1,'#8a7a68');ell(141,y+1,1,1,'#e8c040')}R(132,74,2,2,'#5a5a5a');
   // Handtücher an Haken rechts vom Fenster
   R(214,80,44,2,'#7a5030');for(const [x,cl] of [[217,'#f4f0e8'],[229,'#e8e0d0'],[241,'#f4f0e8']]){R(x,82,9,14,cl);R(x,89,9,2,'#c83a3a');R(x+3,80,3,2,'#c8a050');R(x,95,9,1,'#00000022')}
   // Rasierschaum, Schere und Kamm auf dem Bänkchen vor dem Spiegel
   R(268,128,26,4,'#8a5a30');R(268,128,26,1,'#b07840');R(270,132,3,12,'#5a3a1e');R(289,132,3,10,'#5a3a1e');R(272,123,6,5,'#f4f0e8');R(273,121,4,2,'#ffffff');R(282,126,8,1,'#c0c0cc');R(282,127,3,1,'#c0c0cc');
   // Vordergrund links: Flaschen und Pinsel
   for(const [x,h,cl] of [[2,22,'#2a4ab8'],[9,16,'#3a5ac8'],[15,26,'#5a3a1e']]){R(x,180-h,6,h,cl);R(x+2,180-h-4,2,4,cl);R(x+1,180-h+2,1,h-4,'#ffffff44')}for(let k=0;k<5;k++)R(22+k,152,1,10,'#3a2a1a');R(21,162,8,18,'#7a5030');
   // Licht: Sonne durchs Bogenfenster, warmes Licht aus dem Hinterzimmer, gerastert
   {const im=G.getImageData(0,0,320,180),D=im.data,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],SRC=[[97,60,.16,22],[188,60,.6,100],[33,52,.25,40],[160,60,.35,140]];
    for(let y=0;y<180;y++)for(let x=0;x<320;x++){let L=.42;for(const [sx,sy,I,Rr] of SRC){const d=Math.hypot(x-sx,(y-sy)*1.1);if(d<Rr)L+=I*Math.pow(1-d/Rr,1.5)}
      if(y>120){const hw=24+(y-120)*.5;if(Math.abs(x-188+(y-120)*.2)<hw)L+=.2}
      L=Math.min(1.15,L);const q=.12,lv=Math.floor(L/q+B4[(y&3)*4+(x&3)]/16)*q,i=(y*320+x)*4,cool=x>250?.04:0;D[i]=Math.min(255,D[i]*lv*(1.04-cool));D[i+1]=Math.min(255,D[i+1]*lv*.97);D[i+2]=Math.min(255,D[i+2]*lv*(.86+cool*2))}
    G.putImageData(im,0,0)}
   G=g}
  g.drawImage(barbBG,0,0);
  // Barbierstange draussen in der Gasse, dreht sich schnell, sobald die Lotion fertig ist
  {const sp=S().stange?t*.6:t*.08;for(let y=46;y<66;y++)for(let x=0;x<2;x++){const k=((y+x*1.2+sp)%9+9)%9;R(25+x,y,1,1,k<3?'#a83a3a':k<4.5?'#d8d8e0':k<7.5?'#3a50a8':'#d8d8e0')}R(24,44,4,2,'#b89048');R(24,66,4,2,'#b89048');R(25,68,2,4,'#6a5a4a');R(25,46,2,20,'#ffffff22');R(32,38,2,34,'#3a2414');R(18,56,30,2,'#3a2414')}
  // Kanarienvogel im Käfig an der Decke
  {const cx=262,cy=44,ell=(a,b,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));R(a-w,b+y,2*w,1,col)}};
   R(cx,0,1,cy-12,'#3a3a44');for(let k=-8;k<=8;k+=4)R(cx+k,cy-9+Math.abs(k)/4,1,17-Math.abs(k)/4,'#c8a050');ell(cx,cy-9,9,3,'#c8a050');R(cx-9,cy+8,19,2,'#a88a3a');R(cx-6,cy+3,13,1,'#8a6a2a');
   const hop=(t>>3)%5===0?-2:0,fl=(t>>2)%9===0,turn=(t>>4)%2;R(cx-2,cy-1+hop,4,3,'#f0d020');R(cx+(turn?1:-3),cy-2+hop,2,2,'#f0d020');R(cx+(turn?3:-4),cy-1+hop,1,1,'#e87020');R(cx+(turn?1:-2),cy-2+hop,1,1,'#1a1a1a');R(cx+(turn?-3:2),cy+hop,1+(fl?1:0),fl?1:2,'#d0b010')}
  // Kellerlaterne im Durchgang: flackernde Flamme und schwacher Schein
  {const fl=.8+Math.sin(t/2.1)*.12+((t*7)%5)/30,gr=g.createRadialGradient(97,60,0,97,60,20*fl);gr.addColorStop(0,`rgba(255,190,100,${(.32*fl).toFixed(3)})`);gr.addColorStop(1,'rgba(255,190,100,0)');g.fillStyle=gr;g.fillRect(77,40,40,40);
   const f=t%4;R(95,58,4,5,'#e8a040');R(96,59-(f>>1),2,3+(f>>1),'#ffe080');R(96+(f%2),58-(f>>1),1,1,'#fff6c8')}
  // Sonnenstrahl als Lichtvolumen vom Bogenfenster auf den Boden
  {const gr=g.createLinearGradient(0,30,0,180);gr.addColorStop(0,'rgba(255,240,200,.14)');gr.addColorStop(1,'rgba(255,240,200,.04)');g.fillStyle=gr;g.beginPath();g.moveTo(168,34);g.lineTo(208,34);g.lineTo(228,180);g.lineTo(128,180);g.closePath();g.fill()}
  // Dampf aus dem heissen Becken auf der Theke
  for(let i=0;i<5;i++){const a=((t*.5+i*7)%35),al=Math.max(0,1-a/35)*.5,x=Math.round(160+Math.sin(a/5+i)*2+a*.15),y=Math.round(92-a*.9);if(al>.05){g.fillStyle=`rgba(255,255,255,${al.toFixed(2)})`;g.fillRect(x,y,2+(a/12|0),2)}}
  // Staub im Sonnenstrahl
  for(let k=0;k<16;k++){const ph=t*.04+k*1.9,y=Math.round(40+((k*37+t*.25)%130)),hw=y>120?24+(y-120)*.5:20,x=Math.round(188-(y>120?(y-120)*.2:0)+(((k*29)%40)/40*2-1)*hw*.8+Math.sin(ph)*3);R(x,y,1,1,k%3?'#fff6d866':'#ffffffaa')}
  kammFX(t);
  if(first&&!RM){clearInterval(barbTimer);let k=0;barbTimer=setInterval(()=>{if(scene!=='barbier'){clearInterval(barbTimer);return}SCN.barbier(++k)},120)}
};
ENTER.barbier=function(){layer.classList.add('warm');const s=S();boatAt='dorf';PL=player(90,170);PL._x=90;
  const f=sprite(NPC.fidelio.eq,236,160);f.id='fidelio';f.style.width='18%';figDeko(f);layer.appendChild(f);if(typeof npcAnim==='function')npcAnim(f,'figaro',{scene:'barbier'});barbFG();
  {const fh=hot(214,92,44,72,'Rede mit Barbier Figaro',()=>{if(f.style.display==='none')return;walkTo(206,()=>{if(typeof npcGeste==='function')npcGeste('figaro');talkFigaro()})});const sync=()=>{fh.style.display=f.style.display==='none'?'none':''};sync();new MutationObserver(sync).observe(f,{attributes:true,attributeFilter:['style']})}
  hot(0,130,40,50,'Zurück ins Dorf',()=>go('dorf'));tag(18,134,_`← Dorf`);
  if(s.barbFertig&&!s.kamm){say(NPC.fidelio.name,_`Ah, du schon wieder! Moment, ich hole nur schnell etwas aus dem Keller...`);setTimeout(()=>{if(scene!=='barbier')return;f.style.display='none';barbKammHot();setTimeout(()=>{if(scene==='barbier'&&f.style.display==='none'&&!S().kamm)fidelioZurueck()},9000)},1800)}
  else setTimeout(()=>{if(scene==='barbier')walkTo(206,talkFigaro)},1600);
};

// ---- Taverne nach dem Barbier: voll mit Gästen ----
ICON.krug=pix(6,7,R=>{R(0,1,5,6,'#a8a8b4');R(1,2,3,4,'#d8c890');R(0,0,5,2,'#f4f0e8');R(5,2,1,3,'#8a8a96')});
ICON.flasche=pix(4,10,R=>{R(1,0,2,3,'#3a8a3a');R(0,3,4,7,'#2a7a2a');R(1,4,1,4,'#8ae08a')});
(()=>{const st=document.createElement('style');st.textContent=`
.gast .krug{position:absolute;left:62%;top:46%;width:12%;aspect-ratio:6/7;background-size:100% 100%;image-rendering:pixelated;animation:gKrug 3.6s infinite;transform-origin:20% 80%}
@keyframes gKrug{0%,60%,100%{transform:none}70%,85%{transform:translate(-60%,-170%) rotate(-55deg)}}
.gast.lach{animation:gLach 2.8s infinite}@keyframes gLach{0%,70%,100%{transform:translateX(-50%)}75%,85%{transform:translateX(-50%) translateY(-2%)}80%,90%{transform:translateX(-50%) translateY(1%)}}
.gast.schaukel{transform-origin:50% 0;animation:gSchaukel 2.4s ease-in-out infinite alternate}
@keyframes gSchaukel{from{transform:translateX(-50%) rotate(-16deg)}to{transform:translateX(-50%) rotate(16deg)}}
.gast .seil{position:absolute;left:34%;top:-30%;width:2.5%;height:40%;z-index:-1;background:#2a1a10;box-shadow:14px 0 #2a1a10}
.gast .fl{position:absolute;left:70%;top:40%;width:8%;aspect-ratio:4/10;background-size:100% 100%;image-rendering:pixelated;transform:rotate(30deg)}
.gast.liegt{transform:translateX(-50%) rotate(-90deg);transform-origin:50% 85%}
.gast .zzz{position:absolute;left:30%;top:10%;font:400 8px var(--px);color:#fff3d6;animation:gZ 2.4s infinite;transform:rotate(90deg)}
.gast .zzz:nth-child(2){animation-delay:.8s}.gast .zzz:nth-child(3){animation-delay:1.6s}
@keyframes gZ{0%{opacity:0;translate:0 0}30%{opacity:1}100%{opacity:0;translate:-30px -10px}}`;document.head.appendChild(st)})();
const GAESTE=[
  {k:'g0',ja:()=>_`Ha! Darauf habe ich mein Leben lang gewartet. Ich bin dabei!`,side:1,x:26,y:177,eq:{figur:'A',haut:'light',frisur:'long',haar:'ginger',bart:'beard',kopf:'kapitaen',shirt:'jacke',farbe:'maroon',schultern:'epgold',guertel:'leder',hose:'dunkel',schuhe:'stiefel'},a:'lach',t:()=>_`Ich bin Kapitän Rotbart! Na ja, eigentlich nur Matrose Rotbart. Aber eine Crew? Da wäre ich dabei!`},
  {k:'g3',ja:()=>_`Eine Crew mit Rum an Bord? Zähl auf mich!`,x:112,y:177,eq:{figur:'A',haut:'bronze',frisur:'dreadlocks_long',haar:'black',bart:'medium',kopf:'totenkopftuch',shirt:'weste',farbe:'black',guertel:'doppel',hose:'dunkel',schuhe:'stiefel',ohr:'silber'},a:'lach',t:()=>_`Noch ein Rum, Wirt! Und einen für meinen Papagei. Der ist leider unsichtbar.`},
  {k:'g2',ja:()=>_`Ich bin alt, aber meine Fäuste nicht. Ich komme mit!`,x:212,y:177,eq:{figur:'A',haut:'taupe',frisur:'buzzcut',haar:'gray',bart:'walrus',kopf:'muetze',shirt:'hemd',farbe:'red',guertel:'leder',hose:'braun',schuhe:'stiefel'},a:'lach',t:()=>_`Pssst, komm näher! Man sagt, im Gefängnis des Gouverneurs sitzt einer, der den Weg zum Schatz kennt.`}];
function tavVoll(cover){
  GAESTE.forEach((g,i)=>{const f=sprite(g.eq,g.x,g.y,'gast');f.id='gast'+i;f.style.animationDelay=(i*.7)+'s';
    if(g.krug){const k=document.createElement('i');k.className='krug';k.style.backgroundImage=`url(${ICON.krug})`;k.style.animationDelay=(i*.9)+'s';f.appendChild(k)}
    if(g.fl){const sl=document.createElement('i');sl.className='seil';f.appendChild(sl);const k=document.createElement('i');k.className='fl';k.style.backgroundImage=`url(${ICON.flasche})`;f.appendChild(k)}
    if(g.zzz)for(let j=0;j<3;j++){const z=document.createElement('span');z.className='zzz';z.textContent='z';f.appendChild(z)}
    if(g.side&&LPC.ok&&LPC.okR){const e=Object.assign({},DEF,g.eq);for(const [cat,,items] of SHOP)if(!items.some(it=>it[0]===e[cat]))e[cat]=DEF[cat];f.style.backgroundImage=`url(${stripR(e)})`;f.style.backgroundPosition='0 0';f.dataset.noanim=1}
    if(g.bar)layer.insertBefore(f,cover);else layer.appendChild(f);if(!g.side&&typeof npcAnim==='function')npcAnim(f,g.k,{scene:'taverne',dance:g.tanz});if(g.tanz)f.classList.add(g.tanz===1?'tanzA':'tanzB');
    const hx=g.a==='liegt'?g.x-24:g.x-12,hy=g.a==='liegt'?g.y-16:g.y-50;
    hot(hx,hy,g.a==='liegt'?48:24,g.a==='liegt'?16:50,'Gast',()=>walkTo(g.x<60?62:165,()=>{if(typeof npcGeste==='function')npcGeste(g.k);if(!S().verhaftet&&typeof verhaftung==='function')say(_`Gast`,g.t(),[[_`Kommst du mit in meine Crew?`,()=>say(_`Gast`,g.ja(),[[_`Willkommen an Bord!`,()=>{say(me_(),_`Hört alle her! Wer noch mitkommen will: Wir stechen bald in See!`);setTimeout(verhaftung,1600)}]])]]);else say(_`Gast`,g.t())}))})}
