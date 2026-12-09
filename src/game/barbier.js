// ---------- Kapitel 5: Barbier Figaro (Faktorisieren, Bruchterme kürzen, Bogenmass, Sinus/Kosinus, Bruchgleichungen) ----------
// Phase 1 Läuse (Rezept): ein, gleich · Phase 2 Preisliste/Barbierstange: add, gbr, sond · Phase 3 Wachen des Gouverneurs: t3 (Textaufgabe 3×3)
// Danach geht Figaro in den Keller, und der stählerne Läusekamm liegt auf der Theke.
NPC.fidelio={name:_`Barbier Figaro`,eq:{figur:'A',haut:'olive',frisur:'curly_long',haar:'blonde',bart:'none',kopf:'feder',hals:'tuch',shirt:'weste',farbe:'maroon',guertel:'leder',hose:'streifen',schuhe:'stiefel'}};
ICON.kamm=pix(16,16,R=>{R(2,4,12,3,'#8a8a96');R(2,4,12,1,'#d8d8e0');for(let k=0;k<6;k++)R(3+k*2,7,1,6,k%2?'#6a6a76':'#a8a8b4');R(2,4,1,9,'#6a6a76');R(13,4,1,9,'#6a6a76');R(5,9,1,1,'#2a1a0a');R(9,11,1,1,'#2a1a0a')});
const BARB_GLSCSS=(()=>{const st=document.createElement('style');st.textContent='.gls{display:inline-flex;flex-direction:column;gap:6px;border-left:2px solid currentColor;padding:2px 0 2px 12px;text-align:left}.gls .fr{vertical-align:middle}';document.head.appendChild(st)})();
const BARB_ZIEL=6,BARB_ORDER=['ein','gleich','add','gbr','sond','t3']; // nur Gleichungssysteme; fak, kuerz, bog, sin, bgl, text vorerst ausgeschaltet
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

const BI={ein:_`Einsetzungsverfahren`,gleich:_`Gleichsetzungsverfahren`,add:_`Additionsverfahren`,gbr:_`Gleichungssystem mit Brüchen`,sond:_`Sonderfall`,g3:_`Drei Unbekannte`,t3:_`Textaufgabe mit drei Unbekannten`,fak:_`Faktorisieren`,kuerz:_`Bruchterm kürzen`,bog:_`Bogenmass`,sin:_`Sinus- und Kosinusfunktion`,bgl:_`Bruchgleichung`,text:_`Textaufgabe`};
function talkFigaro(){const s=S(),F=NPC.fidelio.name;
  if(!P()){openWho();return}
  if(!s.barbFertig&&(s.barb||0)>=BARB_ZIEL)s.barb=BARB_ZIEL-1;const n=s.barb||0;
  if(n===0&&!s.barbHi3){s.barbHi=s.barbHi2=s.barbHi3=true;save();say(F,_`Figaro qua, Figaro là! Figaro, der beste Barbier der Karibik, zu Diensten. Mamma mia, du hast ja <b>Läuse</b>! Dagegen hilft nur meine <b>Lotion</b>. Aber das Rezept ist verschmiert, lesbar sind nur noch ein paar Gleichungen. Hilf mir, die Mengen zu finden!`,[[_`Los geht's`,startBarb],[_`Später`,()=>say(F,_`Kratz dich nicht zu sehr!`)]]);return}
  if(n<2)say(F,_`Noch ${2-n} Zeilen, dann ist die Lotion fertig.`,[[_`Weiter`,startBarb]]);
  else if(n<5)say(F,n===2?_`Perfetto, die Läuse sind weg! Aber morgen kommt die ganze <b>Wache des Gouverneurs</b>, und alle haben Läuse. Ich brauche viel mehr Lotion!`:_`Noch ${5-n} Rezepte für den Vorrat.`,[[_`Weiter`,startBarb]]);
  else if(n<BARB_ZIEL)say(F,_`Der Befehl des Gouverneurs ist da! Jede Wache bekommt eine Rasur, einen Haarschnitt oder eine Lotion. Aber wie viele von jedem? Stell das <b>Gleichungssystem</b> auf!`,[[_`Weiter`,startBarb]]);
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
  if(q.kind==='text'){const v=parseNum(v1);if(!isFinite(v))return msg(_`Gib eine Zahl ein.`);return Math.abs(v-q.ans)<=Math.max(.06,.01*Math.abs(q.ans))}
}
function barbDone(ok,solHtml){const s=S(),p=P(),F=NPC.fidelio.name;let extra='';stat('barb',ok);
  if(ok){p.t+=1;p.score=(p.score||0)+1;if((s.barb||0)<BARB_ZIEL){s.barb=(s.barb||0)+1;
      if(s.barb===2){s.laeuseWeg=true;extra=_` Die <b>Läuse</b> sind weg!`;setTimeout(()=>toast(ICON.kamm,_`Endlich`,_`Keine Läuse mehr`),700);quest()}
      if(s.barb===5){s.stange=true;p.t+=3;extra=_` Der Vorrat an Lotion ist fertig, +3 Dublonen!`}
      if(s.barb>=BARB_ZIEL){s.barbFertig=true;p.t+=5;extra=_` Figaro ist gerettet, +5 Dublonen!`}}
    save();hud();document.querySelectorAll('.prog i').forEach((b,i)=>b.classList.toggle('on',i<Math.min(s.barb,BARB_ZIEL)));
    if(s.barbFertig&&!s.kamm&&extra)setTimeout(fidelioKeller,1200);
    else say(F,pick([_`Bravissimo!`,_`Perfetto!`,_`Magnifico!`,_`Bellissimo! Wie eine Rasur von Figaro persönlich!`,_`Haarscharf richtig!`,_`So glatt wie eine frische Rasur!`])+(s.barb<BARB_ZIEL?_` Noch ${BARB_ZIEL-s.barb}.`:''));
    figBow();}else{say(F,pick([_`Mamma mia, mein Herz!`,_`Ahimè!`,_`Santo cielo!`,_`Oh no, no, no!`])+' '+(BQ&&BQ.why?BQ.why:pick([_`Das stimmt noch nicht. Schau dir die Lösung an.`,_`Daneben, wie ein zitternder Rasierer.`])));figSob()}
  $('bRes').innerHTML=`<p class="verdict ${ok?'ok':'no'}">${ok?_`Richtig! +1 Dublone.`+extra:_`Leider falsch.`+(BQ&&BQ.why?' '+BQ.why:'')}</p>${solHtml}<p style="margin-top:12px"><button class="main" id="bNx">${_`Nächste Aufgabe`}</button> <button id="bDf">${_`Zurück ins Dorf`}</button></p>`;
  $('bNx').onclick=()=>startBarb();$('bDf').onclick=()=>go('dorf');
}
// ---- Figaro-Animationen: Schere wirbeln, Schnurrbart funkelt, Verbeugung ----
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
function fidelioKeller(){const F=NPC.fidelio.name;$('task').classList.remove('show');
  say(F,_`Geschafft, die Rechnung geht auf! Aber der Essig reicht nie im Leben für die ganze Wache... Ich hole Nachschub aus dem Keller. Und <b>nichts anfassen</b>, hörst du?`);
  setTimeout(()=>{const f=$('fidelio');if(f)f.style.display='none';barbKammHot()},2200)}
function barbKammHot(){const s=S();if(s.kamm||!$('stage'))return;const old=document.querySelector('[data-k="Läusekamm"]');if(old)old.remove();
  hot(172,86,22,14,'Läusekamm',()=>walkTo(184,()=>say(me_(),_`Da liegt Figaros stählerner <b>Läusekamm</b>. Er hat gesagt, die Zähne verbiegen sich nie... und ein paar Läuse zappeln noch darin.`,[[_`Den Läusekamm einstecken`,()=>{s.kamm=true;save();SCN.barbier(0,true);const h=document.querySelector('[data-k="Läusekamm"]');if(h)h.remove();toast(ICON.kamm,_`Eingesteckt`,_`Läusekamm`);say(me_(),_`Psst... Wer weiss, wofür der noch gut ist.`);setTimeout(fidelioZurueck,2600)}],[_`Lieber liegen lassen`,()=>{say(me_(),_`Besser nicht.`);setTimeout(fidelioZurueck,1600)}]])));
}
function fidelioZurueck(){const f=$('fidelio');if(f)f.style.display='';say(NPC.fidelio.name,S().kamm?_`So, der Essig ist da! Hm, wo habe ich bloss meinen Kamm hingelegt? Egal, ich habe noch einen alten. Danke für alles, komm jederzeit wieder!`:_`So, der Essig ist da! Danke für alles, komm jederzeit wieder!`,[[_`Weiter üben`,startBarb],[_`Zurück ins Dorf`,()=>go('dorf')]])}
const me_=()=>P()?esc(db.cur):_`Du`;

// ---- Szene: Barbierstube bei Nacht, warmes Lampenlicht, Spiegel, Stuhl, Theke mit Kamm ----
SCN.barbier=function(t,force){const first=t===undefined;t=t||0;sd=61;const kamm=!!S().kamm;
  const ell=(cx,cy,rx,ry,col)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry))));R(cx-w,cy+y,2*w,1,col)}};
  if(!barbBG||force||barbBG._k!==kamm){const c=document.createElement('canvas');c.width=320;c.height=180;barbBG=c;c._k=kamm;G=c.getContext('2d');
   // Raum als Kasten mit Fluchtpunkt VP: Rückwand 70..250 × 22..112
   const VX=160,VY=70,BL=70,BR=250,BT=22,BB=112;
   const topY=x=>x<BL?VY-48*(VX-x)/90:x>BR?VY-48*(x-VX)/90:BT,botY=x=>x<BL?VY+42*(VX-x)/90:x>BR?VY+42*(x-VX)/90:BB;
   const plaster=(x,y)=>{const n=hsh(x,y),m=Math.sin(x*.09+Math.sin(y*.13)*2)+Math.sin(y*.07+x*.04);return m<-1.3?(n<.5?'#c6a682':'#bea07c'):n<.07?'#c4a47c':n<.55?'#e2c8a2':'#d8bc96'};
   for(let x=0;x<320;x++){const ty=topY(x),by=botY(x),side=x<BL||x>BR;
     for(let y=0;y<180;y++){if(y<ty){R(x,y,1,1,'#5a3820')}else if(y<by){let col=plaster(x,y);if(by-y<10)col=((x>>2)+(y>>1))%7===0?'#5a3820':'#7a4a28';R(x,y,1,1,col);if(side&&hsh(x,y)<.5)R(x,y,1,1,'#00000014')}}}
   // Decke: Bretter zum Fluchtpunkt und Querbalken
   for(let x=0;x<320;x++){const ty=topY(x);for(let y=0;y<ty;y++){const xb=(x-VX)/((VY-y)/48),lane=((xb+900)%22+22)%22;R(x,y,1,1,lane<1.5?'#3a2414':hsh(x,y)<.5?'#6a4426':'#5e3c22')}}
   for(const d of [.15,.45,.75]){const yl=Math.round(BT*d),xl=Math.round(BL*d),xr=Math.round(320-(320-BR)*d),th=Math.round(6-4*d);R(xl,yl,xr-xl,th,'#4a2c16');R(xl,yl+th,xr-xl,1,'#2a180c');R(xl,yl,xr-xl,1,'#7a4a28')}
   // Wandkanten
   for(let y=BT;y<BB;y++){R(BL,y,1,1,'#00000040');R(BR,y,1,1,'#00000030')}
   // Boden: schwarz-weisse Fliesen in Perspektive
   for(let y=BB;y<180;y++){const sc=(y-VY)/110;for(let x=0;x<320;x++){if(y<botY(x))continue;const xb=(x-VX)/sc,zb=110/sc,cx=Math.floor((xb+960)/40),cz=Math.floor(zb/26),n=hsh(x,y);R(x,y,1,1,(cx+cz)%2?(n<.5?'#e8e0d0':'#ddd4c2'):(n<.5?'#2c2630':'#36303a'))}}
   // Linke Wand: Fenster in Perspektive mit Gasse und Stange
   {const x0=14,x1=50,yT=x=>topY(x)+18+(x-x0)*.08,yB=x=>botY(x)-36-(x-x0)*.1;for(let x=x0;x<x1;x++){const a=yT(x),b=yB(x);for(let y=Math.round(a);y<b;y++){const f=(y-a)/(b-a);R(x,y,1,1,(x-x0)%18<2||Math.abs(f-.5)<.03?'#4a2c16':f<.55?'#9ad0f0':(x>36?'#c87a4a':'#e8d8b0'))}}
     for(let x=x0-3;x<x1+3;x++){R(x,Math.round(yT(x))-3,1,3,'#7a5030');R(x,Math.round(yB(x)),1,3,'#7a5030')}}
   // Wartestuhl mit Zeitung und Besen an der linken Wand
   {R(30,128,22,4,'#8a5a30');R(30,128,22,1,'#a8703a');R(30,104,4,24,'#6a4224');R(48,108,3,20,'#6a4224');R(30,104,3,1,'#a8703a');R(31,132,3,14,'#5a3a1e');R(48,132,3,12,'#5a3a1e');R(36,124,12,4,'#e8e0c8');R(37,125,9,1,'#8a8a8a');R(37,127,6,1,'#8a8a8a');
     for(let k=0;k<40;k++)R(60+Math.round(k*.18),96+k,1,1,'#8a5a30');for(let k=0;k<8;k++)R(64+k,134+Math.round(k*.3),1,10,'#c8a050')}
   // Rechte Wand: Porträts, Handtuchstange, Regal mit Flaschen
   const RWq=(u0,u1,v0,v1,col)=>{for(let x=Math.round(320-70*u1);x<320-70*u0;x++){const a=topY(x),b=botY(x),h=b-a;R(x,Math.round(b-h*v1),1,Math.max(1,Math.round(h*(v1-v0))),col)}};
   RWq(.35,.62,.62,.84,'#c8a050');RWq(.38,.59,.65,.81,'#3a4a5a');RWq(.44,.53,.68,.75,'#e8b890');RWq(.43,.54,.74,.78,'#1a1a1a');
   RWq(.68,.88,.6,.8,'#7a4a24');RWq(.7,.86,.63,.77,'#5a3a3a');RWq(.75,.81,.66,.72,'#c88a5a');RWq(.74,.82,.7,.73,'#8a3a1a');
   RWq(.05,.3,.62,.86,'#c8a050');RWq(.08,.27,.65,.83,'#3a5a4a');RWq(.14,.21,.68,.76,'#f0c8a0');RWq(.12,.23,.76,.79,'#e8c050');
   RWq(.12,.72,.42,.44,'#c8a050');for(const [u,cl] of [[.18,'#f4f0e8'],[.34,'#e8e0d0'],[.5,'#f4f0e8']]){RWq(u,u+.12,.24,.43,cl);RWq(u,u+.12,.3,.32,'#c83a3a')}
   RWq(.62,.98,.5,.52,'#6a4426');for(const [u,cl,h] of [[.64,'#2a4ab8',.07],[.7,'#4a8a3a',.05],[.77,'#c0242c',.06],[.84,'#3a6a9a',.08],[.91,'#c8a050',.04]])RWq(u,u+.04,.52,.52+h,cl);
   // Rückwand links: Preisliste mit Symbolen
   R(76,36,30,34,'#f0e0b8');R(76,36,30,1,'#c8b088');R(78,38,26,3,'#8a2a24');for(let k=0;k<3;k++){const y=45+k*8;R(79,y,5,4,['#c0c0cc','#a8a8b4','#f4f4f4'][k]);R(86,y+2,10,1,'#8a7a68');ell(100,y+2,2,2,'#e8c040')}R(90,34,2,2,'#5a5a5a');
   // Rückwand rechts: Meisterbrief und Porträt von Figaro
   R(212,32,30,20,'#e8d8b0');R(212,32,30,1,'#c8b088');for(let k=0;k<3;k++)R(216,37+k*4,22,1,'#8a7a68');ell(236,48,3,3,'#b02020');R(234,50,2,4,'#b02020');R(237,50,2,4,'#b02020');
   R(214,58,26,30,'#c8a050');R(216,60,22,26,'#4a2a3a');ell(227,72,5,6,'#c89070');for(let k=0;k<10;k++)R(219+((k*7)%17),66+((k*5)%14),3,3,'#e8c050');R(219,62,16,4,'#8a1e1a');R(222,60,10,3,'#8a1e1a');R(232,56,2,6,'#f4f4f4');R(224,74,7,1,'#5a3408');R(222,80,10,6,'#8a1e1a');
   // grosser Spiegel mit Barockrahmen, darin der Raum gespiegelt
   {const x0=118,y0=30,w=84,h=58;R(x0-4,y0-4,w+8,h+8,'#a88a3a');R(x0-2,y0-2,w+4,h+4,'#e0b850');R(x0-1,y0-1,w+2,h+2,'#8a6a2a');for(let k=0;k<5;k++){ell(x0-4+k*(w+8)/4,y0-4,3,2,'#e0b850')}ell(x0+w/2,y0-7,8,4,'#e0b850');ell(x0+w/2,y0-7,4,2,'#a88a3a');ell(x0-3,y0+h/2,2,5,'#e0b850');ell(x0+w+3,y0+h/2,2,5,'#e0b850');
     const mx=x0+w/2,my=y0+h*.48;for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const fy=(y-y0)/h;let col;
       if(fy<.18)col=((x-mx)/(fy+.3)%10+10)%10<1?'#3a2414':'#5e3c22';
       else if(fy<.72)col=hsh(x,y)<.5?'#d4b890':'#ccae86';
       else{const sc=(fy-.5)/.5,xb=(x-mx)/sc,zb=1/sc;col=(Math.floor((xb+400)/12)+Math.floor(zb*3))%2?'#d8d0c0':'#2c2630'}
       R(x,y,1,1,col)}
     // gespiegelt: offene Ladentür mit Tageslicht, Stuhl von vorn
     R(x0+8,y0+12,16,30,'#5a3820');R(x0+10,y0+14,12,28,'#bfe4f8');R(x0+10,y0+32,12,10,'#e8d8b0');R(x0+16,y0+14,1,18,'#e8e8f0');
     R(x0+60,y0+16,12,10,'#c8a050');R(x0+62,y0+18,8,6,'#4a2a3a');
     {const mc=mx-22;R(mc-9,y0+28,18,16,'#a88a3a');R(mc-7,y0+30,14,12,'#b8281e');R(mc-10,y0+42,20,5,'#b8281e');R(mc-12,y0+38,3,8,'#c8a050');R(mc+9,y0+38,3,8,'#c8a050');R(mc-1,y0+47,2,6,'#c8a050');R(mc-6,y0+53,12,2,'#a88a3a')}
     for(let k=0;k<h;k++){R(x0+6+Math.round(k*.6),y0+k,2,1,'#ffffff30');R(x0+14+Math.round(k*.6),y0+k,1,1,'#ffffff22')}R(x0+w-10,y0+h-8,8,1,'#00000044');R(x0+w-6,y0+h-12,1,8,'#00000044')}
   // Theke unter dem Spiegel mit Marmorplatte
   {R(104,96,112,16,'#6b4220');R(102,92,116,4,'#ece4dc');R(102,92,116,1,'#ffffff');for(let k=0;k<12;k++)R(104+k*9,93+(k%2),3,1,'#b8b0b8');R(104,96,112,1,'#3a2414');for(let k=108;k<214;k+=26){R(k,99,22,11,'#5e3a1a');R(k+10,103,2,2,'#c8a050')}
     ell(150,90,10,3,'#f4f0e8');ell(150,90,7,2,'#c8d8e0');R(156,82,4,8,'#f4f0e8');R(158,80,3,2,'#f4f0e8');
     R(126,86,6,6,'#e8e0d0');R(127,82,4,4,'#c8a050');R(127,80,4,2,'#f8f8f8');R(136,90,10,1,'#d8d8e0');R(136,91,4,1,'#5e3a1a');
     for(const [x,h,cl] of [[108,12,'#2a4ab8'],[113,9,'#4a8a3a'],[118,13,'#2a4ab8'],[200,11,'#c0242c'],[206,14,'#2a4ab8'],[211,8,'#c8a050']]){R(x,92-h,4,h,cl);R(x+1,92-h-3,2,3,cl);R(x+1,92-h+2,1,h-4,'#ffffff55')}
     if(!kamm){R(174,89,16,3,'#a8a8b4');R(174,89,16,1,'#e8e8f0');for(let k=0;k<8;k++)R(174+k*2,92,1,2,'#8a8a96');R(177,91,1,1,'#2a1a0a');R(184,91,1,1,'#2a1a0a')}}
   // abgeschnittene Haare
   for(let k=0;k<30;k++){const x=84+Math.round(hsh(k,3)*70),y=150+Math.round(hsh(k,7)*20);R(x,y,2,1,['#e8c050','#2a1a10','#8a3a1a','#7a7a7a'][k%4])}
   // Thronstuhl von hinten, nah an der Kamera
   {const cx=116,fy=166;ell(cx,fy,20,4,'#00000066');R(cx-3,fy-22,6,20,'#c8a050');R(cx-2,fy-22,1,20,'#f0d080');R(cx-16,fy-4,32,4,'#a88a3a');R(cx-16,fy-4,32,1,'#f0d080');
     R(cx-24,fy-40,48,16,'#a88a3a');R(cx-22,fy-42,44,14,'#9a1a16');R(cx-22,fy-42,44,2,'#c8382a');
     for(const sx of [-30,22]){R(cx+sx,fy-54,8,6,'#c8a050');R(cx+sx+1,fy-48,6,18,'#a88a3a');ell(cx+sx+4,fy-54,4,3,'#f0d080');ell(cx+sx+4,fy-30,3,2,'#f0d080')}
     R(cx-20,fy-96,40,58,'#a88a3a');ell(cx,fy-96,20,9,'#a88a3a');R(cx-17,fy-93,34,52,'#7a1412');ell(cx,fy-93,17,7,'#7a1412');
     for(let y=0;y<4;y++)for(let x=0;x<3;x++){const px=cx-10+x*10,py=fy-86+y*11;ell(px,py,2,2,'#5a0a0a');R(px,py-1,1,1,'#e8c060')}R(cx-17,fy-93,3,52,'#9a2a20');
     R(cx-6,fy-112,12,8,'#c8a050');R(cx-9,fy-108,3,4,'#c8a050');R(cx+6,fy-108,3,4,'#c8a050');R(cx-1,fy-115,2,3,'#f0d080');ell(cx,fy-108,3,3,'#e8e8f0');R(cx-23,fy-98,4,60,'#c8a050');R(cx+19,fy-98,4,60,'#c8a050');ell(cx-21,fy-99,3,3,'#f0d080');ell(cx+21,fy-99,3,3,'#f0d080')}
   // Licht: Fenster links, warmes Licht von der Decke, Rand dunkler
   {const im=G.getImageData(0,0,320,180),D=im.data,B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],SRC=[[34,60,.55,90],[160,30,.55,130],[160,90,.25,90]];
    for(let y=0;y<180;y++)for(let x=0;x<320;x++){let L=.4;for(const [sx,sy,I,Rr] of SRC){const d=Math.hypot(x-sx,(y-sy)*1.1);if(d<Rr)L+=I*Math.pow(1-d/Rr,1.5)}
      if(y>120){const bx=40+(y-120)*1.5;if(x>bx&&x<bx+34)L+=.16}
      L=Math.min(1.15,L);const q=.12,lv=Math.floor(L/q+B4[(y&3)*4+(x&3)]/16)*q,i=(y*320+x)*4;D[i]=Math.min(255,D[i]*lv*1.04);D[i+1]=Math.min(255,D[i+1]*lv*.97);D[i+2]=Math.min(255,D[i+2]*lv*.86)}
    G.putImageData(im,0,0)}
   G=g}
  g.drawImage(barbBG,0,0);
  // Barbierstange vor dem Fenster in der Gasse
  {const sp=S().stange?t*.6:t*.08;for(let y=34;y<56;y++)for(let x=0;x<3;x++){const k=((y+x*1.2+sp)%9+9)%9;R(26+x,y,1,1,k<3?'#b02a34':k<4.5?'#e8e8f0':k<7.5?'#2e4ab8':'#e8e8f0')}R(25,32,5,2,'#c8a050');R(25,56,5,2,'#c8a050')}
  // Kanarienvogel im Käfig an der Decke
  {const cx=286,cy=30;R(cx,0,1,cy-12,'#3a3a44');for(let k=-8;k<=8;k+=4)R(cx+k,cy-8+Math.abs(k)/4,1,16-Math.abs(k)/4,'#c8a050');ell(cx,cy-9,9,3,'#c8a050');R(cx-9,cy+8,19,2,'#a88a3a');R(cx-6,cy+3,13,1,'#8a6a2a');
   const hop=(t>>3)%5===0?-2:0,fl=(t>>2)%9===0;R(cx-2,cy-1+hop,4,3,'#f0d020');R(cx+1,cy-2+hop,2,2,'#f0d020');R(cx+3,cy-1+hop,1,1,'#e87020');R(cx+1,cy-2+hop,1,1,'#1a1a1a');R(cx-3,cy+hop,1+(fl?1:0),fl?1:2,'#d0b010')}
  // Dampf aus der Waschschüssel und Staub im Licht
  for(let k=0;k<3;k++){const ph=(t*.12+k*.33)%1;if(ph<.8)R(Math.round(150+Math.sin(ph*6+k)*3),Math.round(86-ph*16),2,2,'#ffffff'+(ph<.4?'66':'33'))}
  for(let k=0;k<10;k++){const x=Math.round(46+((k*23+t*.3)%70)+(k%3)*6),y=Math.round(124+((k*37)%40)+Math.sin(t*.05+k)*3);R(x,y,1,1,'#fff6d855')}
  if(first&&!RM){clearInterval(barbTimer);let k=0;barbTimer=setInterval(()=>{if(scene!=='barbier'){clearInterval(barbTimer);return}SCN.barbier(++k)},120)}
};
ENTER.barbier=function(){layer.classList.add('warm');const s=S();boatAt='dorf';PL=player(90,170);PL._x=90;
  const f=sprite(NPC.fidelio.eq,204,160);f.id='fidelio';figDeko(f);layer.appendChild(f);
  hot(186,100,36,64,'Rede mit Barbier Figaro',()=>walkTo(170,talkFigaro));
  hot(0,130,40,50,'Zurück ins Dorf',()=>go('dorf'));tag(18,134,_`← Dorf`);
  if(s.barbFertig&&!s.kamm){say(NPC.fidelio.name,_`Ah, du schon wieder! Moment, ich hole nur schnell etwas aus dem Keller...`);setTimeout(()=>{if(scene!=='barbier')return;f.style.display='none';barbKammHot();setTimeout(()=>{if(scene==='barbier'&&f.style.display==='none'&&!S().kamm)fidelioZurueck()},9000)},1800)}
  else setTimeout(()=>{if(scene==='barbier')walkTo(170,talkFigaro)},1600);
};
