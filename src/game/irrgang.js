// Kapitel 7 (vorerst nur im Testlauf): Der Irrgang der Vektoren.
// Isometrisches Stollennetz auf zwei Ebenen, der Weg hinaus führt über Vektoren (grafisch und in Komponenten).
const IG={W:26,H:18,Z:54,ox:160,oy:46,HZ:14};
const igP=(x,y,z)=>[IG.ox+(x-y)*IG.W,IG.oy+(x+y)*IG.H-z*IG.Z];
let IG_N={},IG_SEG=[];
const igV=(a,b)=>IG_N[b].map((v,i)=>v-IG_N[a][i]);
const igFmt=v=>'('+v.map(x=>String(x).replace('-','−')).join('; ')+')';
// Vektoren immer als Spalte mit Pfeil, Punkte in einer Zeile mit Grossbuchstaben
const igN=x=>String(x).replace('-','−');
const igCol=v=>`<span class="vcol">${v.map(x=>`<span>${igN(x)}</span>`).join('')}</span>`;
const igVn=n=>`<span class="vpf${/^[acemnorsuvwxz]$/.test(n)?' vx':''}">${n}</span>`;
const igVec=(n,v)=>`${igVn(n)} = ${igCol(v)}`;
// Schritte: wo man steht, was sichtbar ist, welche Art Aufgabe
let IG_STEPS=[];
// Zufälliges Stollennetz aus einem Startwert: gleiche Schrittfolge, andere Zahlen.
function igRng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function igGen(seed){const R=igRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
  const inB=p=>p[0]>=0&&p[0]<=7&&p[1]>=0&&p[1]<=6,add=(p,v)=>[p[0]+v[0],p[1]+v[1],p[2]+(v[2]||0)],vecR=(lo,hi)=>{let v;do v=[ri(lo,hi),ri(lo,hi)];while(!v[0]&&!v[1]);return v};
  const segD=(p,q,r,t)=>{let m=1e9;for(let k=0;k<=20;k++){const u=k/20,x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u;for(let j=0;j<=20;j++){const w=j/20,dx=r[0]+(t[0]-r[0])*w-x,dy=r[1]+(t[1]-r[1])*w-y;m=Math.min(m,Math.hypot(dx,dy))}}return m};
  for(let tries=0;tries<4000;tries++){
    const N={S:[0,0,0]};const v1=[ri(2,4),ri(0,2)];N.A=add(N.S,v1);if(!inB(N.A))continue;
    const v2=vecR(-3,3);if(Math.abs(v2[0])+Math.abs(v2[1])<3)continue;N.B=add(N.A,v2);if(!inB(N.B))continue;
    const d1=vecR(-3,3),d2=vecR(-3,3);N.X1=add(N.A,d1);N.X2=add(N.A,d2);if(!inB(N.X1)||!inB(N.X2))continue;
    const a=vecR(-2,2),b=vecR(-2,2);if(a[0]*b[1]-a[1]*b[0]===0)continue;const k=pick([2,3]),m=pick([1,-1]),w=[k*a[0]+m*b[0],k*a[1]+m*b[1]];if(Math.abs(w[0])+Math.abs(w[1])<2)continue;N.C=add(N.B,w);if(!inB(N.C))continue;
    const v4=vecR(-2,2);N.E=add(N.C,[...v4,1]);if(!inB(N.E))continue;
    const v5=vecR(-3,3);if(Math.abs(v5[0])+Math.abs(v5[1])<3)continue;N.F=add(N.E,v5);if(!inB(N.F))continue;
    const g=vecR(-3,3);if(Math.abs(g[0])+Math.abs(g[1])<2)continue;N.G=add(N.F,[-g[0],-g[1],0]);if(!inB(N.G))continue;
    // Kammern dürfen sich nicht zu nahe kommen (je Ebene), Gänge sich nicht kreuzen
    const keys=Object.keys(N);let ok=true;for(let i=0;i<keys.length&&ok;i++)for(let j=i+1;j<keys.length;j++){const P=N[keys[i]],Q=N[keys[j]];if(P[2]===Q[2]&&Math.hypot(P[0]-Q[0],P[1]-Q[1])<1.9){ok=false;break}}if(!ok)continue;
    const SEG=[['S','A'],['A','B'],['A','X1'],['A','X2'],['B','C'],['C','E'],['E','F'],['F','G']];
    for(let i=0;i<SEG.length&&ok;i++)for(let j=i+1;j<SEG.length;j++){const [p,q]=SEG[i].map(n=>N[n]),[r,t]=SEG[j].map(n=>N[n]);if(p[2]!==q[2]||r[2]!==t[2]||p[2]!==r[2])continue;if(SEG[i].some(n=>SEG[j].includes(n)))continue;if(segD(p,q,r,t)<1.1){ok=false;break}}if(!ok)continue;
    IG_N=N;IG_SEG=SEG;
    IG_STEPS=[{at:'S',to:'A',art:'lesen',show:[[0,'voll']],dim:2},{at:'A',to:'B',art:'zeichnen',show:[[1,'stumpf'],[2,'stumpf'],[3,'stumpf']].sort(()=>R()-.5),dim:2,v:v2},
      {at:'B',to:'C',art:'kombi',show:[[4,'stumpf']],dim:2,a,b,k,m},{at:'C',to:'E',art:'schacht',show:[[5,'voll']],dim:3},{at:'E',to:'F',art:'lesen',show:[[6,'voll']],dim:3},{at:'F',to:'G',art:'gegen',show:[[7,'stumpf']],dim:3,a:[...g,0]}];
    return true}
  return false}

// Ebene 1 (Stufe wie im Unterricht): Verbindungsvektor, Notiz in a/b/c, Vektorgleichung, Parallelogramm. Alles in der Ebene z = 0.
function igGen1(seed){const R=igRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],nz=(lo,hi)=>{let v;do v=[ri(lo,hi),ri(lo,hi)];while(!v[0]||!v[1]);return v};
  const inB=p=>Math.abs(p[0])<=8&&Math.abs(p[1])<=8,add=(p,v,k)=>[p[0]+(k||1)*v[0],p[1]+(k||1)*v[1],0],lang=v=>v[0]!==0&&v[1]!==0&&Math.abs(v[0])+Math.abs(v[1])>=3&&Math.abs(v[0])<=6&&Math.abs(v[1])<=6;
  const segD=(p,q,r,t)=>{let m=1e9;for(let k=0;k<=16;k++){const u=k/16,x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u;for(let j=0;j<=16;j++){const w=j/16;m=Math.min(m,Math.hypot(r[0]+(t[0]-r[0])*w-x,r[1]+(t[1]-r[1])*w-y))}}return m};
  for(let tries=0;tries<6000;tries++){const sx=ri(2,6)*pick([1,-1]),sy=ri(2,6)*pick([1,-1]);const N={S:[sx,sy,0]},steps=[];
    // 1: Kreidepfeil ablesen
    const v0=nz(-4,4);if(!lang(v0)||Math.abs(v0[0])+Math.abs(v0[1])>6||(v0[0]<=0&&v0[1]<=0))continue;N.A=add(N.S,v0);if(!inB(N.A))continue;
    // 2: grafische Linearkombination: drei Pfeile auf der Karte, drei Gänge zur Wahl
    const kr=(u,w)=>u[0]*w[1]-u[1]*w[0],win=(u,w)=>{let d=Math.abs(Math.atan2(u[1],u[0])-Math.atan2(w[1],w[0]));return d>Math.PI?2*Math.PI-d:d},back=[N.S[0]-N.A[0],N.S[1]-N.A[1]];
    let KV,KK,KR,KD1,KD2,kfound=false;
    const KL=[];for(let x=-3;x<=3;x++)for(let y=-3;y<=3;y++)if(x&&y&&Math.abs(x)+Math.abs(y)<=4)KL.push([x,y]);
    for(let t4=0;t4<2500&&!kfound;t4++){KV=[pick(KL),pick(KL),pick(KL)];if(kr(KV[0],KV[1])===0||kr(KV[0],KV[2])===0||kr(KV[1],KV[2])===0)continue;
      KK=[pick([2,-2,1,-1]),pick([1,-1,2,-2]),pick([1,-1,2,-2,3,-3])];if(!KK.some(k=>k<0)||!KK.some(k=>k>0)||!KK.some(k=>Math.abs(k)>1))continue;
      const komb=k=>[0,1].map(j=>k[0]*KV[0][j]+k[1]*KV[1][j]+k[2]*KV[2][j]),i1=ri(0,2),i2=(i1+ri(1,2))%3,K1=KK.slice(),K2=KK.slice();K1[i1]*=-1;K2[i2]*=-1;KR=komb(KK);KD1=komb(K1);KD2=komb(K2);
      if(![KR,KD1,KD2].every(v=>lang(v)&&inB(add(N.A,v))&&Math.hypot(...v)>=3))continue;const L=[KR,KD1,KD2,back];let ok3=true;for(let i=0;i<4&&ok3;i++)for(let j=i+1;j<4;j++)if(win(L[i],L[j])<.58){ok3=false;break}if(ok3)kfound=true}
    if(!kfound)continue;
    N.F=add(N.A,KR);N.XK0=add(N.A,KD1);N.XK1=add(N.A,KD2);
    const KP=[];for(let i=0;i<3;i++){let got=null;for(let t3=0;t3<300&&!got;t3++){const p=[ri(-8,8),ri(-8,8)],q=[p[0]+KV[i][0],p[1]+KV[i][1]];if(!inB(q))continue;
        if(segD(p,q,N.S,N.A)<1.6||segD(p,q,N.A,N.A)<3.6||segD(p,q,N.S,N.S)<2.4||KP.some(([a,b])=>segD(p,q,a,b)<1.6))continue;
        if([N.S,N.A].some(n=>segD(p,q,[n[0]+.5,n[1]+.9],[n[0]+5.8,n[1]+.9])<1.1))continue;
        if([KR,KD1,KD2].some(v=>{const L=Math.hypot(v[0],v[1]);return segD(p,q,N.A,[N.A[0]+v[0]/L*7,N.A[1]+v[1]/L*7])<1.3}))continue;got=[p,q]}if(!got)break;KP.push(got)}if(KP.length<3)continue;
    // 3: Verbindungsvektor zu einem Punkt aus Elias' Plan
    const far=q=>Object.values(N).every(pp=>Math.hypot(pp[0]-q[0],pp[1]-q[1])>=3);
    let v1=null;for(let r=0;r<120&&!v1;r++){const w=nz(-6,6);if(!lang(w))continue;const q=add(N.F,w);if(inB(q)&&far(q))v1=w}if(!v1)continue;N.B=add(N.F,v1);
    // 4: Notiz in a, b, c mit Brüchen
    let a,b,c,k1,k2,k3,v2=null;for(let r=0;r<300&&!v2;r++){a=nz(-3,3);b=[2*ri(-2,2),2*ri(-2,2)];c=nz(-2,2);if(!b[0]||!b[1])continue;k1=pick([2,3,-1,-2]);k2=pick([.5,-.5,1.5,-1.5]);k3=pick([1,-1,2,-3]);
      const w=[k1*a[0]+k2*b[0]+k3*c[0],k1*a[1]+k2*b[1]+k3*c[1]];if(!lang(w))continue;const q=add(N.B,w);if(inB(q)&&far(q))v2=w}if(!v2)continue;N.C=add(N.B,v2);
    // 5: Vektorgleichung, Lösung x ganzzahlig
    let x=null,ga,gb,typ,gc,tx;for(let r=0;r<300&&!x;r++){const w=nz(-5,5);if(!lang(w))continue;const q0=add(N.C,w);if(!inB(q0)||!far(q0))continue;ga=nz(-4,4);gb=nz(-4,4);typ=ri(0,2);const p=ri(2,3),q=ri(1,2);
      if(typ===0){gc=[(p+q)*w[0]-q*gb[0]-ga[0],(p+q)*w[1]-q*gb[1]-ga[1]];tx=[p,q]}
      else if(typ===1){gc=[(3*w[0]+ga[0])/2-gb[0],(3*w[1]+ga[1])/2-gb[1]];if(gc.some(v=>v%1))continue;tx=[]}
      else{gc=[(p+1)*w[0]-p*gb[0]-ga[0],(p+1)*w[1]-p*gb[1]-ga[1]];tx=[p]}
      if(gc.some(v=>Math.abs(v)>14||v===0))continue;x=w}if(!x)continue;N.D=add(N.C,x);
    // 6: Krypta in Form eines Parallelogramms PQRE; D liegt in der Mitte von PQ, E ist die vierte Ecke
    let P0,Q0,R0,D0=null;for(let r=0;r<300&&!D0;r++){const h=nz(-3,3),k4=nz(-5,5);if(Math.abs(h[0])+Math.abs(h[1])<2||Math.abs(k4[0])+Math.abs(k4[1])<3||Math.abs(h[0]*k4[1]-h[1]*k4[0])<6)continue;
      const P1=[N.D[0]+h[0],N.D[1]+h[1]],Q1=[N.D[0]-h[0],N.D[1]-h[1]],R1=[Q1[0]+k4[0],Q1[1]+k4[1]],E1=[P1[0]+k4[0],P1[1]+k4[1],0];
      if(![P1,Q1,R1,E1].every(inB))continue;if(!lang([E1[0]-N.D[0],E1[1]-N.D[1]])||!far(E1))continue;P0=P1;Q0=Q1;R0=R1;D0=E1}if(!D0)continue;
    N.E=D0;const SEE=[P0,Q0,R0,D0];
    {const C=N.C,Dd=N.D;let bad=false;for(let u=0;u<=.8;u+=.05)if(igInPoly([C[0]+(Dd[0]-C[0])*u,C[1]+(Dd[1]-C[1])*u],SEE,.6)){bad=true;break}if(bad)continue}
    // Kammern auseinander, Gänge kreuzungsfrei
    const keys=Object.keys(N);let ok=true;for(let i=0;i<keys.length&&ok;i++)for(let j=i+1;j<keys.length;j++)if(Math.hypot(N[keys[i]][0]-N[keys[j]][0],N[keys[i]][1]-N[keys[j]][1])<3){ok=false;break}if(!ok)continue;
    const route=[['S','A'],['A','F'],['F','B'],['B','C'],['C','D'],['D','E']];
    // Köder: zwei Gänge pro Kammer, die ins Dunkle führen
    const SEG=route.slice(),deko=[];SEG.push(['A','XK0'],['A','XK1']);deko.push(['A',SEG.length-2],['A',SEG.length-1]);let nd=0;for(const [von] of route){if(von==='D'||von==='A')continue;for(let k=0;k<2;k++){let got=false;for(let t2=0;t2<40&&!got;t2++){const d=nz(-5,5);if(!lang(d)||(von==='S'&&d[0]<=0&&d[1]<=0))continue;const e=add(N[von],d);if(!inB(e))continue;const nm='X'+(nd);
        if(Object.values(N).some(pp=>Math.hypot(pp[0]-e[0],pp[1]-e[1])<2.6))continue;{let hit=false;for(let u=0;u<=1;u+=.05)if(igInPoly([N[von][0]+d[0]*u,N[von][1]+d[1]*u],SEE,.9)){hit=true;break}if(hit)continue}const cand=[von,nm];N[nm]=e;let ok2=true;for(const sg of SEG){if(sg.includes(von))continue;if(segD(N[sg[0]],N[sg[1]],N[von],e)<1.7){ok2=false;break}}
        for(const sg of SEG)if(sg[0]===von&&sg!==cand){const u=igV0(N[sg[0]],N[sg[1]]),w=d;if(Math.abs(Math.atan2(u[1],u[0])-Math.atan2(w[1],w[0]))<.75){ok2=false;break}}
        if(!ok2){delete N[nm];continue}SEG.push(cand);deko.push([von,SEG.length-1]);nd++;got=true}}}
    for(const x of ['XK0','XK1'])for(const r2 of route){if(r2.includes('A'))continue;if(segD(N.A,N[x],N[r2[0]],N[r2[1]])<1.7){ok=false;break}}if(!ok)continue;
    for(let i=0;i<route.length&&ok;i++)for(let j=i+1;j<route.length;j++){if(route[i].some(n=>route[j].includes(n)))continue;if(segD(N[route[i][0]],N[route[i][1]],N[route[j][0]],N[route[j][1]])<1.7){ok=false;break}}if(!ok)continue;
    // See frei von anderen Gängen und Kammern
    for(const [a,b] of SEG){if(!ok)break;if(a==='D'||b==='D'||a==='E'||b==='E')continue;for(let u=0;u<=1;u+=.05){const q=[N[a][0]+(N[b][0]-N[a][0])*u,N[a][1]+(N[b][1]-N[a][1])*u];if(igInPoly(q,SEE,.9)){ok=false;break}}}if(!ok)continue;
    const show=von=>[[route.findIndex(r=>r[0]===von),'stumpf'],...deko.filter(d=>d[0]===von).map(d=>[d[1],'stumpf'])].sort(()=>R()-.5);
    IG_N=N;IG_SEG=SEG;IG_SEE=SEE;N.P=[P0[0],P0[1],0];N.Q=[Q0[0],Q0[1],0];N.R=[R0[0],R0[1],0];
    IG_STEPS=[{at:'S',to:'A',art:'ablesen',show:show('S').map(([i,m])=>[i,i===0?'voll':m]),dim:2},
      {at:'A',to:'F',art:'kombiG',show:show('A'),dim:2,V:KV,K:KK,KP,opt:[KR,KD1,KD2].sort(()=>R()-.5)},
      {at:'F',to:'B',art:'verbindung',show:show('F'),dim:2},
      {at:'B',to:'C',art:'notiz',show:show('B'),dim:2,a,b,c,k:[k1,k2,k3]},
      {at:'C',to:'D',art:'gleichung',show:show('C'),dim:2,a:ga,b:gb,c:gc,typ,tx},
      {at:'D',to:'E',art:'parallelogramm',show:show('D'),dim:2,P:P0,Q:Q0,R:R0}];
    return true}
  return false}
const igFr=v=>{if(typeof v!=='number'||Number.isInteger(v))return v;for(let d=2;d<=12;d++){const n=Math.round(v*d);if(Math.abs(n/d-v)<1e-9)return (n<0?'−':'')+Math.abs(n)+'/'+d}return +v.toFixed(2)};
let IG_SEE=null;
// Punkt in (um m vergrössertem) Polygon
function igInPoly(p,poly,m){let inn=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inn=!inn}if(inn||!m)return inn;
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));if(Math.hypot(a[0]+u*dx-p[0],a[1]+u*dy-p[1])<m)return true}return false}
function igFreiGrid(){const k=igS().irrSeed;if(igFreiGrid.k===k&&igFreiGrid.N===IG_N)return igFreiGrid.G;const N2=144,G=new Uint8Array(N2*N2),ends=new Set();for(const [a,b] of IG_SEG){ends.add(a);ends.add(b)}
  // Ebene 1: in Kammer F eine tiefe Wandnische für die zerbrochene Statue, auf der Seite, die am weitesten von den Gängen weg ist
  let NI=null;if((igS().irrEb||1)===1&&IG_N.F&&ends.has('F')){const c=IG_N.F,ws=IG_SEG.filter(([a,b])=>a==='F'||b==='F').map(([a,b])=>{const o=IG_N[a==='F'?b:a];return Math.atan2(o[1]-c[1],o[0]-c[0])});let ba=0,bd=-1;for(let i=0;i<48;i++){const a=i/48*6.283,d=Math.min(...ws.map(w=>{let q=Math.abs(a-w)%6.283;return q>Math.PI?6.283-q:q}));if(d>bd){bd=d;ba=a}}NI={c,a:ba,u:[Math.cos(ba),Math.sin(ba)]}}
  igFreiGrid.nische=NI;
  for(let j=0;j<N2;j++)for(let i=0;i<N2;i++){const x=(i+.5)/8-9,y=(j+.5)/8-9;let f=IG_SEE&&igInPoly([x,y],IG_SEE)?1:0;for(const n of ends){const p=IG_N[n];if((x-p[0])**2+(y-p[1])**2<.42){f=1;break}}
    if(!f&&NI){const dx=x-NI.c[0],dy=y-NI.c[1],al=dx*NI.u[0]+dy*NI.u[1],pe=-dx*NI.u[1]+dy*NI.u[0];if(al>.2&&al<1.3&&Math.abs(pe)<.36)f=1}
    if(!f)for(const [a,b] of IG_SEG){const A=IG_N[a],B=IG_N[b],dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy,u=Math.max(0,Math.min(1,((x-A[0])*dx+(y-A[1])*dy)/L)),qx=A[0]+u*dx-x,qy=A[1]+u*dy-y;if(qx*qx+qy*qy<.1){f=1;break}}
    G[j*N2+i]=f}
  igFreiGrid.k=k;igFreiGrid.N=IG_N;igFreiGrid.G=G;return G}
const igFrei=(G,x,y)=>{const i=Math.floor((x+9)*8),j=Math.floor((y+9)*8);return i>=0&&j>=0&&i<144&&j<144&&G[j*144+i]===1};
const igV0=(p,q)=>[q[0]-p[0],q[1]-p[1]];
function igBereit(){const s=igS();if(!s.irrSeed){s.irrSeed=1+Math.floor(Math.random()*1e9);save()}const gen=s.irrEb===3?igGen3:s.irrEb===2?igGen2:igGen1;if(igBereit.k!==s.irrSeed+'/'+(s.irrEb||1)){while(!gen(s.irrSeed))s.irrSeed++;save();igBereit.k=s.irrSeed+'/'+(s.irrEb||1)}}
const IG_OEL=6;
const GI={pos:[0,0,0],known:new Set(),anim:null,hover:null,arrow:null,wackel:0};
function igKBtn(st){const n=_`Gang`;return st.opt.map((v,i)=>{const b=document.createElement('button');b.type='button';b.className='main';b.dataset.i=i;b.textContent=n+' '+(i+1);return b.outerHTML}).join(' ')}
function igLbl(k){const eb=igS().irrEb||1;if(eb===3)return k==='S'?_`Start`:k;const M=eb===1?{S:_`Start`,A:'A',F:'B',B:'C',C:'D',D:'E',P:'F',Q:'G',R:'H',E:'K'}:{S:_`Start`,A:'A',H:'B',B:'C',C:'D',D:'E',E:'F',T:'T'};return M[k]||k}
function igKr(){const i=IG_STEPS.findIndex(q=>q.art==='parallelogramm');return i<0?99:i}
function igS(){const s=S();if(s.irr==null)s.irr=0;if(s.irrOel==null)s.irrOel=IG_OEL;return s}

// Kamera folgt der Figur; Projektion relativ zur Kamera
const igCam={x:0,y:0,z:0};
const igQ=(x,y,z)=>[160+((x-igCam.x)-(y-igCam.y))*IG.W,100+((x-igCam.x)+(y-igCam.y))*IG.H-(z-igCam.z)*IG.Z];
let IGI=null;
function igWand(M,sx,sy){if(!M)return[sx-12,sy-30];sx=Math.round(sx);sy=Math.round(sy);for(const dx of [-12,-6,-16,0,6]){const x=sx+dx;if(x<0||x>319)continue;let y=sy;while(y>1&&M[(y-1)*320+x])y--;if(y<sy-2)return[x,y-14]}return[sx-12,sy-30]}
// Gegenstände in den Kammern (je Kammer aus dem Startwert gewählt)
function igRequisit(k){const h=hsh(k.charCodeAt(0)*7,(igS().irrSeed||1)%997);return k==='S'?'bogen':k==='G'?'licht':h<.2?'kiste':h<.4?'fass':h<.6?'knochen':h<.8?'lore':'pickel'}
SCN.irrgang=function(t){igBereit();const first=t===undefined;t=t||0;const s=igS(),st=IG_STEPS[Math.min(s.irr,IG_STEPS.length-1)];
  const P=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a|0,b|0,w|0,h|0)};
  igSchrittTon();let pos=GI.pos;if(GI.anim){const u=Math.max(0,Math.min(1,(performance.now()-GI.anim.t0)/GI.anim.d));const e=u<.5?2*u*u:1-2*(1-u)*(1-u);pos=GI.anim.a.map((v,i)=>v+(GI.anim.b[i]-v)*e);if(u>=1){const cb=GI.anim.cb;GI.anim=null;cb&&cb()}}
  const cz=(st&&st.art==='ablesen'&&s.irr===0&&!GI.anim&&!(GI.arrow&&GI.arrow.zer))?IG_N[st.at].map((v,i)=>(v+IG_N[st.to][i])/2):(st&&st.art==='parallelogramm'&&s.irr===igKr()&&IG_SEE&&!GI.anim&&!(GI.arrow&&GI.arrow.zer))?[0,1].map(i=>(IG_SEE[0][i]+IG_SEE[1][i]+IG_SEE[2][i]+IG_SEE[3][i])/4).concat(0):pos;igCam.x+=(cz[0]-igCam.x)*.22;igCam.y+=(cz[1]-igCam.y)*.22;igCam.z+=(cz[2]-igCam.z)*.22;if(first){igCam.x=cz[0];igCam.y=cz[1];igCam.z=cz[2]}
  const [px,py]=igQ(...pos),ebene=Math.round(pos[2]);
  const vis=[];for(const i of GI.known)vis.push([i,1]);if(s.irr<IG_STEPS.length)for(const [i,m] of st.show)if(!GI.known.has(i))vis.push([i,m==='voll'?1:.4]);
  const rooms=new Set(['S']);for(const [i,f] of vis){rooms.add(IG_SEG[i][0]);if(f>=1)rooms.add(IG_SEG[i][1])}
  // Fackeln brennen in allen Kammern, die man schon erreicht hat
  const besucht=new Set(['S']);for(const i of GI.known){besucht.add(IG_SEG[i][0]);besucht.add(IG_SEG[i][1])}
  const fl=Math.sin(t*.9)*.06+Math.sin(t*2.3)*.04;
  if(s.irrEb===3){if(PL)PL.style.display='none';for(const id of ['igLbl','igHov','igVlb']){const e=document.getElementById(id);if(e)e.style.display='none'}if(GI.wackel>0)GI.wackel--;
    igEP3(t,s,st,pos,besucht);
    if(first&&!RM){clearInterval(SCN.irrgang.tm);let k=0;SCN.irrgang.tm=setInterval(()=>{if(scene!=='irrgang'){clearInterval(SCN.irrgang.tm);return}SCN.irrgang(++k)},70)}return}
  if(Math.round(pos[2])===0&&IG_STEPS.every(q=>q.dim===2)){if(PL)PL.style.display='none';for(const id of ['igLbl','igHov','igVlb']){const e=document.getElementById(id);if(e)e.style.display='none'}if(GI.wackel>0)GI.wackel--;
    igEP(t,s,st,pos,besucht,first);
    if(first&&!RM){clearInterval(SCN.irrgang.tm);let k=0;SCN.irrgang.tm=setInterval(()=>{if(scene!=='irrgang'){clearInterval(SCN.irrgang.tm);return}SCN.irrgang(++k)},70)}return}
  let torches=GI.torches||[];
  const lit=(sx,sy,z)=>{let l=Math.max(0,1-Math.hypot(sx-px,(sy-py)*1.3)/(118+fl*60));for(const [tx,ty,tz] of torches)if(tz===z)l=Math.max(l,.75*Math.max(0,1-Math.hypot(sx-tx,(sy-ty-14)*1.3)/70));return l};
  // Maske je Ebene: 1 = Boden, 2 = Boden am Ende eines Stummels
  const maske=z=>{const M=new Uint16Array(320*180),segs=vis.filter(([i])=>IG_N[IG_SEG[i][0]][2]===z&&IG_N[IG_SEG[i][1]][2]===z),rs=[...rooms].filter(k=>IG_N[k][2]===z).map(k=>IG_N[k]);
    for(let sy=0;sy<180;sy++)for(let sx=0;sx<320;sx++){const a=(sx-160)/IG.W,b=(sy-100+(z-igCam.z)*IG.Z)/IG.H,x=(a+b)/2+igCam.x,y=(b-a)/2+igCam.y;let c=0;
      for(const r of rs)if((x-r[0])**2+(y-r[1])**2<.72){c=1;break}
      if(!c)for(const [i,f] of segs){const A=IG_N[IG_SEG[i][0]],B=IG_N[IG_SEG[i][1]],dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy,u=Math.max(0,Math.min(f,((x-A[0])*dx+(y-A[1])*dy)/L)),qx=A[0]+u*dx-x,qy=A[1]+u*dy-y;if(qx*qx+qy*qy<.2){c=f<1&&u>f*.5?2+Math.min(250,Math.round((u-f*.5)/(f*.5)*250)):1;break}}
      M[sy*320+sx]=c}return M};
  const img=IGI||(IGI=g.createImageData(320,180)),D=img.data;for(let i=0;i<D.length;i+=4){D[i]=7;D[i+1]=6;D[i+2]=6;D[i+3]=255}
  const WH=22,cy0=Math.round(igCam.z*IG.Z),BOG=IG_N.S?igQ(IG_N.S[0]-.47,IG_N.S[1]-.47,IG_N.S[2]):[-999,-999],hinterBogen=(sx,sy)=>sy<BOG[1]-2&&Math.abs(sx-BOG[0])<50?Math.max(0,Math.min(1,(Math.abs(sx-BOG[0])-34)/16,(BOG[1]-2-sy)<0?1:1)):1;
  const MODELL=ebene===0&&IG_STEPS.every(q=>q.dim===2);
  const MASK={};for(const z of (MODELL?[]:ebene===1?[0,1]:[0])){const M=maske(z),dim=z<ebene?.16:1;MASK[z]=M;
    for(let sy=0;sy<180;sy++)for(let sx=0;sx<320;sx++){const o=sy*320+sx,m=M[o];let r=-1,gg,b;
      if(m){// Steinplatten: je Einheitsfeld eine Platte mit Fase, Rissen, Pfützen, Kies; Moos am Wandfuss
        const a=(sx-160)/IG.W,bb=(sy-100+(z-igCam.z)*IG.Z)/IG.H,x=(a+bb)/2+igCam.x,y=(bb-a)/2+igCam.y,cx=Math.floor(x),cyy=Math.floor(y),fx=x-cx,fy=y-cyy,hc=hsh(cx*13+z,cyy*7),n=hsh(sx+cy0,sy*3);
        let base=[132+hc*30,114+hc*24,96+hc*18],f=1;
        if(fx<.035||fy<.035||fx>.965||fy>.965)f=.42;else if(fx<.09||fy<.09)f=1.18;else if(fx>.91||fy>.91)f=.72;
        if(hc>.82&&Math.abs((fx-fy)-(hc-.9)*3)<.025)f*=.5;
        if(hc<.07&&Math.hypot(fx-.5,fy-.5)<.28){base=[70,92,110];if(Math.hypot(fx-.42,fy-.38)<.06)base=[190,210,220]}
        if(n>.97)f*=.65;else if(n<.03)f*=1.2;
        let wall=0;for(let d=1;d<=9;d++)if(sy-d>=0&&!M[(sy-d)*320+sx]){wall=(10-d)/9;break}
        if(wall>.75&&hsh(sx>>1,sy)>.45)base=[78,104,62];
        const L=(.16+.95*lit(sx,sy,z))*dim*(m>=2?1-(m-2)/250*.85:1)*(1-wall*wall*.32);r=base[0]*f*L;gg=base[1]*f*L;b=base[2]*f*L;
      }
      else{let k=0;for(let d=1;d<=WH&&sy+d<180;d++)if(M[(sy+d)*320+sx]){k=d;break}
        if(k){// Rückwand als rauer Fels: senkrechte Schattierung, keine Mauerfugen, oben eine klare Kante
          const wy=sy+cy0,u=k/WH,rau=hsh(sx>>1,wy>>2)*.5+hsh(sx>>2,(wy>>1)+3)*.5,riss=hsh(sx,7)>.93&&u>.2&&u<.85;
          let f=(.55+.45*(1-u))*(.82+rau*.3);if(riss)f*=.55;if(k>=WH-1)f=1.35;else if(k>=WH-2)f*=.7;
          let base=[86,74,68];if(k<3&&hsh(sx,wy)>.55)base=[64,86,52];
          const L=(.08+.7*lit(sx,sy+k,z))*dim;r=base[0]*f*L;gg=base[1]*f*L;b=base[2]*f*L}
        else if(ebene===0){// Felsblöcke von oben: Oberseite der Wände wie bei einem Modell, nur im Licht sichtbar
          const wy=sy+cy0,n1=hsh(sx>>2,wy>>2),n2=hsh(sx>>1,(wy>>1)+5),kante=sy+WH+1<180&&M[(sy+WH+1)*320+sx]?1:0;
          let f=.78+n1*.22+n2*.12;if(hsh(sx>>3,wy>>3)>.86)f*=.8;if(kante)f=1.28;
          let base=[112,100,88];if(n2>.9)base=[78,100,64];
          const L=(.05+.85*lit(sx,sy+WH,z))*dim*hinterBogen(sx,sy);r=base[0]*f*L;gg=base[1]*f*L;b=base[2]*f*L}}
      if(r<0&&z===1&&ebene===1){// Balkon: Felskante unter dem Rand des oberen Bodens, darunter Schlagschatten
        let d=0;for(let k=1;k<=26&&sy-k>=0;k++)if(M[(sy-k)*320+sx]){d=k;break}
        if(d&&d<=9){const L=(.1+.55*lit(sx,sy-d,1)),f=(d<2?1.25:1-d/14)*(.85+hsh(sx>>1,sy>>1)*.3);r=92*f*L;gg=80*f*L;b=72*f*L}
        else if(d){const i=o*4,k2=.35+.5*(d-9)/17;D[i]*=k2;D[i+1]*=k2;D[i+2]*=k2}}
      if(r>=0){const i=o*4;D[i]=r;D[i+1]=gg;D[i+2]=b}}}
  if(MODELL){// Modell im Schnitt, flach und glatt: Fels oben, Gänge eingetieft, Licht nur um die Laterne
    if(bg.width!==960){bg.width=960;bg.height=540}
    const HZ=IG.HZ,G=igFreiGrid(),weg=['S'];for(let i=0;i<Math.min(s.irr,IG_STEPS.length);i++)weg.push(IG_STEPS[i].to);if(st&&st.art==='ablesen'&&s.irr===0)weg.push(st.to);
    const ends=new Set();for(const [a,b] of IG_SEG){ends.add(a);ends.add(b)}
    const WT=(c,hz)=>{const k=c.canvas.width/320;c.setTransform(k*IG.W,k*IG.H,-k*IG.W,k*IG.H,k*(160-(igCam.x-igCam.y)*IG.W),k*(100-(igCam.x+igCam.y)*IG.H-hz))};
    const form=(c,hz,pad)=>{WT(c,hz);c.beginPath();for(const n of ends){const q=IG_N[n];c.moveTo(q[0]+.65+pad,q[1]);c.arc(q[0],q[1],.65+pad,0,Math.PI*2)}if(IG_SEE){c.moveTo(IG_SEE[0][0],IG_SEE[0][1]);for(const q of IG_SEE)c.lineTo(q[0],q[1]);c.closePath()}c.fill();if(IG_SEE&&pad){c.lineJoin='round';c.lineWidth=2*pad;c.beginPath();c.moveTo(IG_SEE[0][0],IG_SEE[0][1]);for(const q of IG_SEE)c.lineTo(q[0],q[1]);c.closePath();c.stroke()}c.lineCap='round';c.lineWidth=.64+2*pad;c.beginPath();for(const [a,b] of IG_SEG){c.moveTo(IG_N[a][0],IG_N[a][1]);c.lineTo(IG_N[b][0],IG_N[b][1])}c.stroke()};
    const off=k=>{const c=(SCN.irrgang.off||(SCN.irrgang.off={}))[k]||(SCN.irrgang.off[k]=document.createElement('canvas'));if(c.width!==640){c.width=640;c.height=360}const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,640,360);return [c,x]};
    // Fels (Schnittfläche) und Gangöffnung mit heller Kante
    g.setTransform(1,0,0,1,0,0);g.fillStyle='#3c332c';g.fillRect(0,0,960,540);
    g.fillStyle=g.strokeStyle='#8e7c68';form(g,HZ,.06);
    g.fillStyle=g.strokeStyle='#5e4d3f';form(g,HZ,0);
    // Boden: nur der Teil, der durch die Öffnung sichtbar ist
    {const [c,x]=off('boden');
     // Boden in Pixel-Art: 320×180 je Pixel berechnet, dann ohne Glättung vergrössert
     const pc=SCN.irrgang.pc||(SCN.irrgang.pc=document.createElement('canvas'));if(pc.width!==320){pc.width=320;pc.height=180}const px2=pc.getContext('2d'),pim=SCN.irrgang.pim||(SCN.irrgang.pim=px2.createImageData(320,180)),PD=pim.data;
     for(let sy=0;sy<180;sy++)for(let sx=0;sx<320;sx++){const a=(sx-160)/IG.W,b=(sy-100)/IG.H,wx=(a+b)/2+igCam.x,wy=(b-a)/2+igCam.y,i=(sy*320+sx)*4;
       const cx=Math.floor(wx+.5),cyy=Math.floor(wy+.5),fx=wx+.5-cx,fy=wy+.5-cyy,hc=hsh(cx*13,cyy*7),n=hsh(sx+cy0,sy*3);let base=[200+hc*26,178+hc*22,144+hc*18],f=1;
       if(fx<.04||fy<.04||fx>.96||fy>.96)f=.55;else if(fx<.1||fy<.1)f=1.1;else if(fx>.9||fy>.9)f=.8;
       if(hc>.8&&Math.abs((fx-fy)-(hc-.9)*3)<.03)f*=.6;
       if(hc<.08&&Math.hypot(fx-.5,fy-.5)<.26){base=[86,110,128];if(Math.hypot(fx-.42,fy-.38)<.06)base=[196,214,224]}
       if(n>.96)f*=.75;else if(n<.03)f*=1.12;
       if(IG_SEE&&igInPoly([wx,wy],IG_SEE)){const w2=hsh(sx>>1,(sy+Math.floor(t/3))>>1);base=w2>.93?[120,160,186]:[34+hc*8,66+hc*10,92+hc*12];f=1}
       PD[i]=base[0]*f;PD[i+1]=base[1]*f;PD[i+2]=base[2]*f;PD[i+3]=255}
     px2.putImageData(pim,0,0);x.fillStyle=x.strokeStyle='#000';form(x,0,0);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-in';x.imageSmoothingEnabled=false;x.drawImage(pc,0,0,640,360);x.globalCompositeOperation='source-over';
     for(const q of [.2,.4,.6,.8,1]){const [cm,xm]=off('maske');xm.fillStyle=xm.strokeStyle='#000';form(xm,HZ*q,0);x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';x.drawImage(cm,0,0)}g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=true;g.drawImage(c,0,0,960,540)}
    // Licht: Laterne, bisheriger Weg, Fackeln
    {const [c,x]=off('licht');x.fillStyle='#080808';x.fillRect(0,0,640,360);x.globalCompositeOperation='lighter';WT(x,0);
     const rad=(cx,cy,r,a)=>{const gr=x.createRadialGradient(cx,cy,0,cx,cy,r);gr.addColorStop(0,`rgba(255,244,228,${a})`);gr.addColorStop(.35,`rgba(255,244,228,${a*.95})`);gr.addColorStop(.7,`rgba(255,244,228,${a*.5})`);gr.addColorStop(1,'rgba(255,244,228,0)');x.fillStyle=gr;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill()};
     rad(pos[0],pos[1],4.2,1);if(IG_SEE&&s.irr>=igKr())for(const k of ['P','Q','R'])rad(IG_N[k][0],IG_N[k][1],1.6,.8);for(const k of besucht)if(IG_N[k])rad(IG_N[k][0],IG_N[k][1],1.4,.5);
     x.lineCap='round';for(const [lw,al] of [[1.6,.5]]){x.strokeStyle=`rgba(255,240,215,${al})`;x.lineWidth=lw;x.beginPath();for(let i=0;i<weg.length-1;i++){const A=IG_N[weg[i]],B=IG_N[weg[i+1]];if(A&&B){x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1])}}x.stroke()}
     g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='multiply';g.drawImage(c,0,0,960,540);g.globalCompositeOperation='source-over'}
    // hinter dem Eingangsbogen schwarz
    g.setTransform(3,0,0,3,0,0);if(BOG[1]>0){const gr=g.createLinearGradient(BOG[0]-50,0,BOG[0]+50,0);gr.addColorStop(0,'rgba(7,6,6,0)');gr.addColorStop(.3,'rgba(7,6,6,1)');gr.addColorStop(.7,'rgba(7,6,6,1)');gr.addColorStop(1,'rgba(7,6,6,0)');g.fillStyle=gr;g.fillRect(BOG[0]-50,0,100,BOG[1]-2)}
    // Bodenmaske (320×180) für Fackeln und Gitterpunkte
    const M=new Uint16Array(320*180);for(let sy=0;sy<180;sy++)for(let sx=0;sx<320;sx++){const a=(sx-160)/IG.W,b0=(sy-100)/IG.H,b1=(sy-100+HZ)/IG.H;if(igFrei(G,(a+b0)/2+igCam.x,(b0-a)/2+igCam.y)&&igFrei(G,(a+b1)/2+igCam.x,(b1-a)/2+igCam.y))M[sy*320+sx]=1}
    MASK[0]=M}
  else{if(bg.width!==320){bg.width=320;bg.height=180}g.setTransform(1,0,0,1,0,0);g.putImageData(img,0,0)}
  torches=GI.torches=[...besucht].filter(k=>k!=='G'&&IG_N[k]&&IG_N[k][2]===ebene).map(k=>{const [x,y]=igQ(...IG_N[k]);const w=igWand(MASK[IG_N[k][2]],x,y);return[w[0],w[1],IG_N[k][2]]});
  // Geländer am vorderen Rand des oberen Bodens
  if(ebene===1&&MASK[1]){const M=MASK[1];for(let sx=0;sx<320;sx++)for(let sy=1;sy<179;sy++){const o=sy*320+sx;if(M[o]&&!M[o+320]&&!(GI.leiterOben&&Math.abs(sx-GI.leiterOben[0])<11&&Math.abs(sy-GI.leiterOben[1])<8)){const L=.2+.8*lit(sx,sy,1),c=`rgb(${150*L|0},${100*L|0},${54*L|0})`;g.fillStyle=c;g.fillRect(sx,sy-8,1,1);if(sx%7===0){g.fillRect(sx,sy-8,1,8)}g.fillStyle=`rgb(${100*L|0},${66*L|0},${34*L|0})`;g.fillRect(sx,sy-7,1,1)}}}
  // Kammer-Requisiten und Fackeln
  for(const k of rooms){if(!IG_N[k])continue;const [x,y,z]=IG_N[k];if(z!==ebene)continue;const [sx,sy]=igQ(x,y,z),L=Math.min(1,.2+lit(sx,sy,z))*(z<ebene?.4:1),req=igRequisit(k),C=(r,g2,b2)=>`rgb(${r*L|0},${g2*L|0},${b2*L|0})`,ox=sx+IG.W*.35,oy=sy-IG.H*.2;
    if(req==='kiste'){P(ox-6,oy-8,12,9,C(120,80,40));P(ox-6,oy-8,12,2,C(160,110,60));P(ox-6,oy-4,12,1,C(80,50,24));P(ox-1,oy-8,1,9,C(80,50,24))}
    if(req==='fass'){P(ox-5,oy-11,10,12,C(110,70,36));P(ox-5,oy-9,10,1,C(60,60,70));P(ox-5,oy-3,10,1,C(60,60,70));P(ox-4,oy-11,8,2,C(140,96,52))}
    if(req==='knochen'){P(ox-4,oy-5,5,4,C(220,210,180));P(ox-3,oy-4,1,1,C(40,30,24));P(ox-1,oy-4,1,1,C(40,30,24));P(ox+2,oy-2,7,1,C(210,200,170));P(ox+8,oy-3,1,3,C(210,200,170))}
    if(req==='lore'){P(ox-7,oy-8,14,7,C(100,100,112));P(ox-7,oy-8,14,2,C(150,150,160));P(ox-6,oy-1,3,3,C(40,40,48));P(ox+3,oy-1,3,3,C(40,40,48));P(ox-5,oy-10,10,2,C(90,80,70))}
    if(req==='pickel'){for(let i=0;i<10;i++)P(ox-4+i,oy-2-i,1,1,C(120,80,40));P(ox+3,oy-12,7,2,C(150,150,160));P(ox+9,oy-11,1,2,C(150,150,160))}
    if(req==='bogen'){const [bx,by]=igQ(x-.47,y-.47,z),Lb=Math.min(1,.25+lit(bx,by+8,z)),Cb=(r,g2,b2)=>`rgb(${r*Lb|0},${g2*Lb|0},${b2*Lb|0})`,w=13,h=30;
      // Öffnung mit Leiter im Schacht
      for(let yy=0;yy<h;yy++){const hw=yy<w?Math.round(Math.sqrt(w*w-(w-yy)**2)):w;P(bx-hw,by-h+yy,hw*2,1,'#0a0706')}
      for(const dx of [-6,4])P(bx+dx,by-h+4,2,h-4,Cb(120,80,40));for(let i=0;i<4;i++)P(bx-6,by-h+8+i*6,12,2,Cb(150,100,52));
      // Bogensteine
      for(let a=0;a<=12;a++){const an=Math.PI*(1-a/12),cx=bx+Math.cos(an)*(w+2),cy=by-h+w-Math.sin(an)*(w+2);P(cx-2,cy-2,5,5,Cb(a%2?150:128,a%2?136:116,a%2?120:102));P(cx-2,cy-2,5,1,Cb(185,170,150))}
      for(let yy=0;yy<h-w;yy+=5){P(bx-w-4,by-h+w+yy,5,4,Cb(yy%10?134:148,yy%10?120:132,yy%10?106:116));P(bx+w,by-h+w+yy,5,4,Cb(yy%10?148:134,yy%10?132:120,yy%10?116:106))}
      P(bx-3,by-h-4,7,5,Cb(196,180,150));P(bx-1,by-h-3,3,3,Cb(120,96,60))}
    if(besucht.has(k)&&k!=='G'){const W2=igWand(MASK[z],sx,sy),tx=W2[0],ty=W2[1];P(tx-1,ty,3,9,'#3a2414');P(tx-3,ty+7,7,2,'#2a2a34');const fh=6+((t+k.charCodeAt(0))%3);for(let i=0;i<fh;i++){const w=Math.max(1,Math.round(4*(1-i/fh)));P(tx-w/2+.5,ty-1-i,w,1,i<2?'#fff3b0':i<fh*.6?'#ffb030':'#e0501c')}
      const gl=g.createRadialGradient(tx,ty-3,1,tx,ty-3,22);gl.addColorStop(0,'rgba(255,190,90,.35)');gl.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=gl;g.fillRect(tx-22,ty-25,44,44)}}
  // See: Pfähle mit Laternen an P, Q, R und das Floss
  if(IG_SEE&&s.irr>=igKr()){for(const k of ['P','Q','R']){const [qx,qy]=igQ(...IG_N[k]);P(qx-2,qy-20,4,21,'#6a4424');P(qx-2,qy-20,1,21,'#8a5e34');P(qx-3,qy-25,7,5,'#2a2018');const fl2=(t+k.charCodeAt(0))%4<2;P(qx-2,qy-24,5,3,fl2?'#ffe08a':'#ffc860');const gl=g.createRadialGradient(qx,qy-23,1,qx,qy-23,14);gl.addColorStop(0,'rgba(255,210,120,.45)');gl.addColorStop(1,'rgba(255,210,120,0)');g.fillStyle=gl;g.fillRect(qx-14,qy-37,28,28)}
    if(s.irr===igKr()){const E2=IG_N.E,D2=IG_N.D,L2=Math.hypot(E2[0]-D2[0],E2[1]-D2[1]),fp=GI.anim?pos:[D2[0]+(E2[0]-D2[0])/L2*.55,D2[1]+(E2[1]-D2[1])/L2*.55,0],[rx,ry]=igQ(...fp);P(rx-12,ry-4,24,7,'#7a5230');P(rx-12,ry-4,24,1,'#a07044');for(let i=-10;i<12;i+=4)P(rx+i,ry-4,1,7,'#4a2e18');P(rx-12,ry+3,24,1,'rgba(0,0,0,.4)')}}
  // Schacht: Holzleiter im schrägen Schacht
  // Schacht: von unten ein Stollen mit Leiter; von oben nur die Leiter, die am Balkonrand nach unten führt
  GI.leiterOben=null;
  for(const [i,f] of vis){const A=IG_N[IG_SEG[i][0]],B=IG_N[IG_SEG[i][1]];if(A[2]===B[2])continue;const lo=A[2]<B[2]?A:B,hi=A[2]<B[2]?B:A,[x0,y0]=igQ(...lo),[x1,y1]=igQ(...hi),n=24;
    let uMax=f;if(ebene===1&&MASK[1]){for(let k=n;k>=0;k--){const u=k/n,x=Math.round(x0+(x1-x0)*u),y=Math.round(y0+(y1-y0)*u);if(x<0||x>319||y<0||y>179||!MASK[1][y*320+x]){uMax=u;break}}const ux=x0+(x1-x0)*uMax,uy=y0+(y1-y0)*uMax;GI.leiterOben=[ux,uy];
      // Öffnung im Geländer und dunkles Loch an der Kante
      g.fillStyle='rgba(6,5,5,.9)';g.fillRect(ux-9,uy-3,18,5)}
    if(ebene===0)for(let k=0;k<=n*uMax;k++){const u=k/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u,L=.18+.8*lit(x,y,0);P(x-14,y-18,28,20,`rgb(${44*L|0},${36*L|0},${30*L|0})`);P(x-14,y-18,2,20,`rgb(${90*L|0},${76*L|0},${66*L|0})`)}
    for(let k=0;k<=n*uMax;k++){const u=k/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u,L=(.25+.75*lit(x,y,ebene))*(ebene===1?.9:1);P(x-7,y-5,2,6,`rgb(${130*L|0},${86*L|0},${44*L|0})`);P(x+6,y-5,2,6,`rgb(${110*L|0},${72*L|0},${36*L|0})`);if(k%2===0)P(x-7,y-2,15,2,`rgb(${160*L|0},${110*L|0},${58*L|0})`)}
    if(ebene===1&&GI.leiterOben){const [ux,uy]=GI.leiterOben,L=.3+.7*lit(ux,uy,1);P(ux-8,uy-9,2,10,`rgb(${140*L|0},${92*L|0},${46*L|0})`);P(ux+6,uy-9,2,10,`rgb(${120*L|0},${78*L|0},${40*L|0})`)}}
  // Ausgang: Tageslicht fällt schräg ein
  if(rooms.has('G')&&ebene===1){const [sx,sy]=igQ(...IG_N.G);g.save();g.globalCompositeOperation='lighter';for(let k=0;k<5;k++){g.fillStyle=`rgba(255,240,200,${.06+.03*Math.sin(t/6+k)})`;g.beginPath();g.moveTo(sx-20+k*7,sy-90);g.lineTo(sx-4+k*7,sy-90);g.lineTo(sx+8+k*5,sy+4);g.lineTo(sx-14+k*5,sy+4);g.fill()}g.restore();
    for(let k=0;k<6;k++)P(sx-12+k*4,sy-2-(k%2),1,3,'#6aa84a')}
  // Pfeile
  const pfeil=(a,b,col,w)=>{const [x0,y0]=igQ(...a),[x1,y1]=igQ(...b);if(Math.hypot(x1-x0,y1-y0)<2)return;g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=(w||2)+2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle=col;g.lineWidth=w||2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.lineWidth=1;const an=Math.atan2(y1-y0,x1-x0);g.fillStyle=col;g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-8*Math.cos(an-.45),y1-8*Math.sin(an-.45));g.lineTo(x1-8*Math.cos(an+.45),y1-8*Math.sin(an+.45));g.fill()};
  if(GI.arrow){const [a,b]=GI.arrow,el=(performance.now()-(GI.arrow.t0||0))/600,p1=[b[0],a[1],a[2]],p2=[b[0],b[1],a[2]];
    if(GI.arrow.zer){const lauf=GI.anim?Math.max(0,(performance.now()-GI.anim.t0)/500):0,al=Math.max(0,1-lauf),gl=(u,v,f)=>v.map((q,i)=>u[i]+(q-u[i])*f);
      if(al>0){g.save();g.globalAlpha=al;g.setLineDash([4,3]);if(el>0)pfeil(a,gl(a,p1,Math.min(1,el)),'#ff8a7a');if(el>1)pfeil(p1,gl(p1,p2,Math.min(1,el-1)),'#8ad88a');if(el>2&&b[2]!==a[2])pfeil(p2,gl(p2,b,Math.min(1,el-2)),'#8ab0ff');g.restore()}
      if(el>(b[2]!==a[2]?3:2))pfeil(GI.anim?GI.anim.a:a,GI.anim?GI.anim.b:b,'#ffd34d',3)}else pfeil(a,b,'#ff6a4a',3)}
  {let hv=document.getElementById('igHov');if(!hv){hv=document.createElement('span');hv.id='igHov';hv.className='igLb';hv.style.color='#ffd34d';hv.style.zIndex=4;layer.appendChild(hv)}
   if(GI.hover&&!GI.anim){pfeil(GI.pos,GI.hover,'rgba(255,211,77,.9)');const v=GI.hover.map((q,i)=>q-GI.pos[i]).slice(0,st.dim||2),[hx,hy]=igQ(...GI.hover);hv.innerHTML=igVec('v',v);hv.style.left=((hx+8)/3.2)+'%';hv.style.top=((hy-24)/1.8)+'%';hv.style.display=''}else hv.style.display='none'}
  // Lichtschein der Laterne und Staub im Licht
  if(!MODELL){const gl=g.createRadialGradient(px+6,py-26,2,px+6,py-26,48+fl*30);gl.addColorStop(0,'rgba(255,196,110,.28)');gl.addColorStop(1,'rgba(255,196,110,0)');g.fillStyle=gl;g.fillRect(px-50,py-80,110,110);
   for(let k=0;k<14;k++){const a=(t*.02+k*1.7)%6.28,r=10+((k*37+t)%40),x=px+Math.cos(a+k)*r,y=py-26+Math.sin(a*1.3+k)*r*.6;P(x,y,1,1,'rgba(255,230,180,.5)')}}
  // Figur: die echte Spielfigur, an die Position gesetzt
  if(PL&&PL.isConnected){PL.style.left=(px/3.2)+'%';PL.style.bottom=((180-py-2)/1.8)+'%';PL.classList.toggle('walk',!!GI.anim);if(GI.anim){const d=igQ(...GI.anim.b)[0]-igQ(...GI.anim.a)[0];if(Math.abs(d)>1)PL.style.transform=`translateX(-50%)${d<0?' scaleX(-1)':''}`}
    if(GI.wackel>0)PL.style.marginLeft=(Math.sin(t*2)*.6)+'%';else PL.style.marginLeft=''}
  if(!MODELL){const d=g.createRadialGradient(px,py-20,50,px,py-20,200);d.addColorStop(0,'rgba(6,5,5,0)');d.addColorStop(1,'rgba(6,5,5,.88)');g.fillStyle=d;g.fillRect(0,0,320,180)}
  // Gitterpunkte leuchten auf dem Boden (Axonometrie des Gitters)
  {const M=MASK[ebene];if(M){g.save();g.globalCompositeOperation='lighter';
    for(let gx=Math.floor(igCam.x)-9;gx<=Math.ceil(igCam.x)+9;gx++)for(let gy=Math.floor(igCam.y)-9;gy<=Math.ceil(igCam.y)+9;gy++){const [sx,sy]=igQ(gx,gy,ebene),ix=Math.round(sx),iy=Math.round(sy);if(ix<2||ix>317||iy<2||iy>177||(iy<BOG[1]+2&&Math.abs(ix-BOG[0])<50))continue;const m=M[iy*320+ix],dz=Math.hypot(gx-igCam.x,gy-igCam.y),fern=1;if(!fern)continue;
      const tw=.75+.25*Math.sin(t*.35+gx*1.7+gy*2.3),a=(m===1?Math.max(.45,Math.min(1,.3+lit(sx,sy,ebene))):.28)*tw*fern,gr=g.createRadialGradient(sx,sy,0,sx,sy,6);gr.addColorStop(0,`rgba(255,236,170,${(.55*a).toFixed(3)})`);gr.addColorStop(1,'rgba(255,236,170,0)');g.fillStyle=gr;g.fillRect(sx-6,sy-6,12,12);g.fillStyle=`rgba(255,250,225,${a.toFixed(3)})`;g.fillRect(ix-1,iy,3,1);g.fillRect(ix,iy-1,1,3)}
    g.restore()}}
  if(st&&st.art==='ablesen'&&s.irr===0&&!GI.arrow&&!GI.anim){const [x0,y0]=igQ(...IG_N[st.at]),[x1,y1]=igQ(...IG_N[st.to]),an=Math.atan2(y1-y0,x1-x0),e=[x1-5*Math.cos(an),y1-5*Math.sin(an)];g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=4;g.beginPath();g.moveTo(x0,y0);g.lineTo(e[0],e[1]);g.stroke();g.strokeStyle='#fff6dc';g.lineWidth=2;g.beginPath();g.moveTo(x0,y0);g.lineTo(e[0],e[1]);g.stroke();g.lineWidth=1;g.fillStyle='#fff6dc';g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-9*Math.cos(an-.45),y1-9*Math.sin(an-.45));g.lineTo(x1-9*Math.cos(an+.45),y1-9*Math.sin(an+.45));g.fill();
    let el=document.getElementById('igVlb');if(!el){el=document.createElement('span');el.id='igVlb';el.className='igLb';el.style.zIndex=4;layer.appendChild(el)}el.innerHTML=igVn('v');const mx=(x0+x1)/2,my=(y0+y1)/2;el.style.left=((mx+6)/3.2)+'%';el.style.top=((my-20)/1.8)+'%';el.style.display=''}
  else{const el=document.getElementById('igVlb');if(el)el.style.display='none'}
  // bisheriger Weg als leuchtende Kreidespur, auch im Dunkeln sichtbar
  {const weg=['S'];for(let i=0;i<Math.min(s.irr,IG_STEPS.length);i++)weg.push(IG_STEPS[i].to);
   g.save();g.setLineDash([3,3]);g.lineDashOffset=-t*.4;
   for(let i=0;i<weg.length-1;i++){const A=IG_N[weg[i]],B=IG_N[weg[i+1]];if(!A||!B)continue;const sh=A[2]!==B[2]?11:0,[x0a,y0]=igQ(...A),[x1a,y1]=igQ(...B),x0=x0a+sh,x1=x1a+sh,oben=Math.max(A[2],B[2])>ebene,unten=Math.min(A[2],B[2])<ebene&&Math.max(A[2],B[2])<=ebene&&A[2]===B[2];
     g.globalAlpha=oben?.25:unten?.45:.9;g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=3;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle='#ffe9a8';g.lineWidth=1.5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
     const an=Math.atan2(y1-y0,x1-x0),mx=(x0+x1)/2,my=(y0+y1)/2;g.setLineDash([]);g.fillStyle='#ffe9a8';g.beginPath();g.moveTo(mx+5*Math.cos(an),my+5*Math.sin(an));g.lineTo(mx-4*Math.cos(an-.6),my-4*Math.sin(an-.6));g.lineTo(mx-4*Math.cos(an+.6),my-4*Math.sin(an+.6));g.fill();g.setLineDash([3,3])}
   for(const k of weg){const p=IG_N[k];if(!p)continue;const [x,y]=igQ(...p);g.globalAlpha=p[2]>ebene?.25:p[2]<ebene?.45:.9;g.fillStyle='#ffe9a8';g.fillRect(x-2,y-2,4,4);g.fillStyle='#3a2a14';g.fillRect(x-1,y-1,2,2)}
   g.restore()}
  // Achsenkreuz zur Orientierung und Öl der Laterne
  g.font='8px "Pixelify Sans",sans-serif';
  {g.fillStyle='rgba(7,6,6,.8)';g.beginPath();g.ellipse(30,150,28,20,0,0,Math.PI*2);g.fill();const o=[30,146],ax=IG_STEPS.every(q=>q.dim===2)?[[[1,0,0],'#e05a4a','x'],[[0,1,0],'#5ab05a','y']]:[[[1,0,0],'#e05a4a','x'],[[0,1,0],'#5ab05a','y'],[[0,0,1],'#5a8ae0','z']];
   for(const [d,col,lb] of ax){const ex=o[0]+(d[0]-d[1])*IG.W*.7,ey=o[1]+(d[0]+d[1])*IG.H*.7-d[2]*IG.Z*.32,an=Math.atan2(ey-o[1],ex-o[0]);g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(ex-3*Math.cos(an),ey-3*Math.sin(an));g.stroke();g.lineWidth=1;g.fillStyle=col;g.beginPath();g.moveTo(ex+2*Math.cos(an),ey+2*Math.sin(an));g.lineTo(ex-5*Math.cos(an-.5),ey-5*Math.sin(an-.5));g.lineTo(ex-5*Math.cos(an+.5),ey-5*Math.sin(an+.5));g.fill();g.fillText(lb,ex+(lb==='y'?-9:4),ey+(lb==='z'?-2:7))}}
  if(0){const n=s.irrOel;for(let k=0;k<IG_OEL;k++){const x=300-k*10,on=k<n;P(x,7,7,9,on?'#ffd34d':'#3a3024');P(x+1,6,5,1,on?'#c8a050':'#2a2018');P(x+2,9,2,4,on?'#fff6c0':'#3a3024');P(x,16,7,1,'#2a2018')}}
  // Kammernamen
  {let box=document.getElementById('igLbl');if(!box){box=document.createElement('div');box.id='igLbl';box.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3';layer.appendChild(box)}
   const weg2=['S'];for(let i=0;i<Math.min(s.irr,IG_STEPS.length);i++)weg2.push(IG_STEPS[i].to);
   const want=[...rooms,...(IG_SEE&&s.irr>=igKr()?['P','Q','R']:[])].filter(k=>!/^X/.test(k)&&IG_N[k]&&IG_N[k][2]===ebene&&!(s.irr<IG_STEPS.length&&st.art==='ablesen'&&k===st.to));
   for(const el of [...box.children])if(!want.includes(el.dataset.k)||el.dataset.c!==String(IG_N[el.dataset.k]))el.remove();
   for(const k of want){const [x,y,z]=IG_N[k],[sx,sy]=igQ(x,y,z),L=Math.max(.5,lit(sx,sy,z))*(z<ebene?.55:1);let el=box.querySelector(`[data-k="${k}"]`);
     if(!el){el=document.createElement('span');el.dataset.k=k;el.dataset.c=String(IG_N[k]);el.className='igLb';el.textContent=IG_STEPS.every(q=>q.dim===2)?`${k}(${x}; ${y})`:`${k}(${x}; ${y}; ${z})`;box.appendChild(el)}
     const opts=[[18,-4],[18,10],[-18-el.offsetWidth/(PL&&PL.parentNode?PL.parentNode.clientWidth/320:3.5),-4],[-18-el.offsetWidth/(PL&&PL.parentNode?PL.parentNode.clientWidth/320:3.5),10]];let best=opts[0],bd=-1;
     for(const [ox,oy] of opts){const cxl=sx+ox+(ox>0?20:-0),cyl=sy+oy+4;let dmin=1e9;for(let i=0;i<weg2.length-1;i++){const A=IG_N[weg2[i]],B=IG_N[weg2[i+1]];if(!A||!B)continue;const [a0,b0]=igQ(...A),[a1,b1]=igQ(...B);for(let u=0;u<=1;u+=.1)dmin=Math.min(dmin,Math.hypot(a0+(a1-a0)*u-cxl,b0+(b1-b0)*u-cyl))}if(dmin>bd){bd=dmin;best=[ox,oy]}}
     el.style.left=((sx+best[0])/3.2)+'%';el.style.top=((sy+best[1]-4)/1.8)+'%';el.style.opacity=L.toFixed(2)}}
  if(GI.wackel>0)GI.wackel--;
  if(first&&!RM){clearInterval(SCN.irrgang.tm);let k=0;SCN.irrgang.tm=setInterval(()=>{if(scene!=='irrgang'){clearInterval(SCN.irrgang.tm);return}SCN.irrgang(++k)},70)}};

ENTER.irrgang=function(){GI.schwarz=false;GI.seil=false;hud();GI.seilT=0;GI.hoch=false;igBereit();const s=igS();PL=sprite(P()?P().eq:{},160,100,'iso');PL._eq=P()?P().eq:{};if(s.irrEb===3||(s.irrEb||1)===1)PL.style.display='none';layer.appendChild(PL);if(typeof zLatHand==='function'){const l=document.createElement('img');l.className='zLat';l.src=ICON.laterne;l.alt='';PL.appendChild(l)}igCss();layer.classList.add('night');try{quest()}catch(e){}GI.known=new Set();for(let i=0;i<Math.min(s.irr,IG_STEPS.length);i++){const st=IG_STEPS[i],ks=igSegVon(st);ks.forEach(k=>GI.known.add(k))}
  const cur=IG_STEPS[Math.min(s.irr,IG_STEPS.length-1)];GI.pos=s.irr>=IG_STEPS.length?IG_N[IG_STEPS[IG_STEPS.length-1].to].slice():IG_N[cur.at].slice();GI.anim=null;GI.arrow=null;GI.hover=null;
  GI.yaw=Math.PI/4;GI.blick=null;if(s.irr>0)GI.blickFuer=null;GI.oel=null;if(igOelSoll()===0)GI.oel=.45;igEPsteuer();if(typeof igDrehKnoepfe==='function')igDrehKnoepfe();{const c0=IG_STEPS[Math.min(s.irr,IG_STEPS.length-1)];if(s.irr===0&&c0)GI.blick=Math.atan2(IG_N[c0.to][1]-IG_N[c0.at][1],IG_N[c0.to][0]-IG_N[c0.at][0])}
  if(s.irr===0){const S0=IG_N.S,st0=IG_STEPS[0],dir=st0&&s.irrEb===3&&IGSTAUB?(()=>{const T=IG_N[st0.to],dx=T[0]-S0[0],dy=T[1]-S0[1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]})():null,a=dir?[S0[0]-dir[0]*1.1,S0[1]-dir[1]*1.1,S0[2]]:[S0[0]-.4,S0[1]-.4,S0[2]];GI.pos=a;
    // nach dem Staub: noch ein paar Schritte vorwärts, dann bleibt die Sicht stehen
    GI.anim=dir?{a,b:S0.slice(),ein:true,t0:performance.now()+1200,d:3400,cb:()=>{GI.pos=S0.slice()}}:{a,b:S0.slice(),ein:true,t0:performance.now()+500,d:1300,cb:()=>{GI.pos=S0.slice()}};if(dir){GI.blick=Math.atan2(dir[1],dir[0]);GI.yaw=GI.blick}}
  // Klickfläche fürs Zeigen eines Vektors
  const hz=document.createElement('div');hz.className='igKlick';hz.style.cssText='position:absolute;inset:0;z-index:2';layer.appendChild(hz);
  const toGrid=e=>{const r=$('stage').getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*320,sy=(e.clientY-r.top)/r.height*180,z=GI.pos[2],a=(sx-160)/IG.W,b=(sy-100+(z-igCam.z)*IG.Z)/IG.H;return[Math.round((a+b)/2+igCam.x),Math.round((b-a)/2+igCam.y),z]};
  hz.addEventListener('mousemove',e=>{const st=IG_STEPS[igS().irr];if(!st||st.art!=='zeichnen'||GI.anim){GI.hover=null;return}const q=toGrid(e);GI.hover=(q[0]===GI.pos[0]&&q[1]===GI.pos[1])?null:q});
  hz.addEventListener('mouseleave',()=>GI.hover=null);
  hz.addEventListener('click',e=>{const st=IG_STEPS[igS().irr];if(!st||st.art!=='zeichnen'||GI.anim)return;const q=toGrid(e);igPruefen(q.map((v,i)=>v-GI.pos[i]))});
  if(s.irr>=IG_STEPS.length){igEbeneFertig();return}
  if(s.irr===0&&s.irrEb===3&&s.irrSchacht){setTimeout(()=>{if(scene!=='irrgang')return;s.irrSchacht=false;save();say(_`Erzähler`,_`Der Staub legt sich. Unter den Trümmern hat sich ein enger Schacht geöffnet. So weit ist Elias nie gekommen. Ab hier musst du dich auf deine Augen und Ohren verlassen. Die Schächte führen auch nach oben und nach unten: Du brauchst Vektoren mit drei Komponenten.`,[[_`Los geht's`,igAufgabe]])},IGSTAUB?4500:0)}
  else if(s.irr===0&&(s.irrEb||1)===1&&!s.irrUeb)say(_`Erzähler`,_`Unten an der Leiter: ein Netz aus niedrigen Stollen. Hier war Elias schon. Auf der Rückseite seines Zettels hat er die Stollen gezeichnet und den Weg mit Vektoren beschrieben. Aber Vorsicht: Wer sich verrechnet, landet im Fels und muss zurück zum Eingang.`,[[_`Los geht's`,igAufgabe]]);
  else if(igOelSoll()===0)igLaterneAus();else igAufgabe()};

// Aufgaben, bei denen ein Punkt statt eines Vektors gesucht ist
const igPunktFrage=st=>st.art==='notiz'||st.art==='teilung3';
function igAufgabe(){const s=igS(),st=IG_STEPS[s.irr];if(!st)return;['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});
  const at=st.at,von=IG_N[at],t=$('task');t.classList.add('show');let txt='';
  if(st.art==='lesen')txt=st.dim===3?_`Du bist jetzt auf der oberen Ebene (z = 1). Ein Gang führt von <b>${at}</b> zur nächsten Kammer. Lies den Vektor mit drei Komponenten ab.`:_`Ein Gang führt von <b>${at}</b> zur nächsten Kammer. Lies den Vektor ab, der dorthin führt. Zähle die Kreidepunkte in x- und y-Richtung.`;
  if(st.art==='zeichnen')txt=_`Drei Gänge verschwinden im Dunkeln. An der Wand steht mit Kreide: ${igVec('v',st.v)}. Klicke auf den Punkt, zu dem dich ${igVn('v')} von <b>${at}</b> aus führt.`;
  if(st.art==='kombi')txt=_`In den Fels geritzt: ${igVec('a',st.a)} und ${igVec('b',st.b)}. Darunter: «Weiter mit ${st.k+'·'+igVn('a')+(st.m>0?' + ':' − ')+igVn('b')}». Welcher Vektor ist das?`;
  if(st.art==='schacht')txt=_`Eine Leiter führt durch einen schrägen Schacht hinauf zur Kammer <b>E(${IG_N.E.join('; ')})</b>. Du stehst in <b>C(${IG_N.C.join('; ')})</b>. Welcher Vektor ${igVn('CE')} führt von C nach E?`;
  if(st.art==='gegen')txt=_`Auf dem Boden steht: «Von hier aus führt der Vektor ${'−'+igVn('a')} zum Ausgang, mit ${igVec('a',st.a)}.» Welcher Vektor ist das?`;
  const pt=(n,p)=>`<b>${n}(${p.slice(0,st.dim).map(igN).join('; ')})</b>`,koef=(k,n,first)=>{const sg=k<0?' − ':(first?'':' + '),m=Math.abs(k);return (first&&k<0?'−':sg)+(m===1?'':(m===.5?'½':String(m))+'·')+igVn(n)};
  if(st.art==='ablesen')txt=_`Auf Elias' Karte ist ein Vektor ${igVn('v')} eingezeichnet. Er führt vom Start bis zur ersten Kammer ${igLbl(st.to)}. Lies die Komponenten von ${igVn('v')} ab.`;
  if(st.art==='verbindung')txt=_`Auf Elias' Plan ist die nächste Kammer bei ${pt(igLbl(st.to),IG_N[st.to])} eingezeichnet. Welcher Vektor ${igVn(igLbl(st.at)+igLbl(st.to))} führt dich von ${pt(igLbl(st.at),IG_N[st.at])} dorthin?`;
  if(st.art==='kombiG')txt=_`Auf Elias' Karte sind drei Vektoren ${igVn('a')}, ${igVn('b')} und ${igVn('c')} eingezeichnet. Daneben steht: «Der richtige Gang zeigt in Richtung ${koef(st.K[0],'a',true)+koef(st.K[1],'b')+koef(st.K[2],'c')}.» Drei Gänge führen von hier weiter. Ermittle den Vektor grafisch: Welcher Gang ist der richtige?`;
  if(st.art==='notiz')txt=_`Neben der Karte hat Elias notiert: «Der Gang von ${igLbl(st.at)} zur nächsten Kammer ${igLbl(st.to)} ist <b>${igVn(igLbl(st.at)+igLbl(st.to))} = ${koef(st.k[0],'a',true)+koef(st.k[1],'b')+koef(st.k[2],'c')}</b>, mit ${igVec('a',st.a)}, ${igVec('b',st.b)} und ${igVec('c',st.c)}.» Du stehst in ${pt(igLbl(st.at),IG_N[st.at])}. Berechne die Koordinaten der Kammer ${igLbl(st.to)}.`;
  if(st.art==='gleichung'){const eq=st.typ===0?`${st.tx[0]}·${igVn('x')} − ${igVn('a')} = ${st.tx[1]===1?'':st.tx[1]+'·'}(${igVn('b')} − ${igVn('x')}) + ${igVn('c')}`:st.typ===1?`½·(${igVn('x')} + ${igVn('a')}) = ${igVn('b')} − ${igVn('x')} + ${igVn('c')}`:`${st.tx[0]}·(${igVn('x')} − ${igVn('b')}) − ${igVn('a')} = ${igVn('c')} − ${igVn('x')}`;
    txt=_`Elias hat notiert: «Für den Vektor ${igVn('x')} von ${igLbl(st.at)} zur nächsten Kammer ${igLbl(st.to)} gilt: ${eq}, mit ${igVec('a',st.a)}, ${igVec('b',st.b)} und ${igVec('c',st.c)}.» Bestimme ${igVn('x')} und die Länge des Gangs (auf zwei Dezimalen).`}
  if(st.art==='parallelogramm'){const [p,q,r,z,e]=['P','Q','R',st.to,st.at].map(igLbl);txt=_`Am Rand des Zettels hat Elias gerechnet und fast alles wieder durchgestrichen. Lesbar ist nur noch: «Die Krypta ist ein Parallelogramm ${p+q+r+z} mit einer Säule an jeder Ecke. Ich kenne ${pt(p,st.P)}, ${pt(q,st.Q)} und ${igVec(q+r,[st.R[0]-st.Q[0],st.R[1]-st.Q[1]])}. Die vierte Säule ${z} liegt irgendwo unter den Trümmern. Genau dort, wo sie stand, muss der Weg weitergehen. Ich kann nicht überall graben, dafür liegen zu viele Trümmer. Wo genau muss ich graben?» Du stehst in ${pt(e,IG_N[st.at])}, genau in der Mitte zwischen ${p} und ${q}. Mit welchem Vektor gelangst du zur Säule ${z}?`}
  $('task').classList.add('igT');
  if(s.irrEb===2)txt=igText2(st,pt);
  if(s.irrEb===3)txt=igText3(st);
  if(st.art==='bedingung3'||st.art==='kolli3'){const v=igV(st.at,st.to);GI.blick=Math.atan2(v[1],v[0])}
  if(st.art==='seil3'){if(!igSeilFehlt())GI.seil=true;GI.blick=igHaken().blick}
  const inp=st.art==='seil3'&&igSeilFehlt()?'':st.art==='spat3'?`<form class="ans igAns" id="igC"><span class="unit">${igVn('AK')} =</span>${['a','b','c'].map((c,i)=>`${i?'<span class="unit">+</span>':''}<input id="igc${c}" autocomplete="off" aria-label="${c}" style="width:3.6em;text-align:center"><span class="unit">·${igVn(c)}</span>`).join('')}<button class="main">${_`Gehen`}</button></form>`:st.art==='kombiG'?`<form class="ans igAns" id="igK">${igKBtn(st)}</form>`:st.art==='zeichnen'?'':(st.art==='laenge'||st.art==='laenge3')?`<form class="ans igAns" id="igL"><span class="unit">${_`Länge`} =</span><input id="igl" inputmode="decimal" autocomplete="off" aria-label="Länge" style="width:5.5em"><button class="main">${_`Gehen`}</button></form>`:igPunktFrage(st)?`<form class="ans igAns igPt" id="igF"><span class="unit"><b>${igLbl(st.to)}</b>(</span>${['x','y','z'].slice(0,st.dim).map(c=>`<input id="ig${c}" inputmode="numeric" autocomplete="off" aria-label="${c}">`).join('<span class="unit">;</span>')}<span class="unit">)</span><button class="main">${_`Gehen`}</button></form>`:`<form class="ans igAns" id="igF"><span class="unit">${st.art==='notiz'?'<b>'+igLbl(st.to)+'</b>':igVn({verbindung:igLbl(st.at)+igLbl(st.to),gleichung:'x',parallelogramm:igLbl(st.at)+igLbl(st.to)}[st.art]||'v')}${st.art==='notiz'?'':''} =</span><span class="vcol vin">${['x','y','z'].slice(0,st.dim).map(c=>`<input id="ig${c}" inputmode="numeric" autocomplete="off" aria-label="${c}">`).join('')}</span>${st.art==='gleichung'?`<span class="unit" style="margin-left:.8em">${_`Länge`} =</span><input id="iglg" inputmode="decimal" autocomplete="off" aria-label="${_`Länge`}" style="width:5.5em">`:''}<button class="main">${_`Gehen`}</button></form>`;
  t.innerHTML=`<div class="panel order"><p class="goal">${_`KAPITEL 7 · IRRGANG`} · ${s.irrEb===2||s.irrEb===3?_`Ebene 2`+' · ':''}${_`Schritt ${s.irr+1} von ${IG_STEPS.length}`}</p><p>${txt}</p>${inp}<div id="igRes"></div></div>`;
  const fk=$('igK');if(fk)fk.querySelectorAll('button').forEach(b=>b.onclick=()=>{const o=st.opt[+b.dataset.i];igPruefen(o.length===3?o.slice():[...o,0])});
  const fc=$('igC');if(fc){fc.onsubmit=e=>{e.preventDefault();const r=['a','b','c'].map(c=>igBruch($('igc'+c).value));if(r.some(x=>!isFinite(x))){$('igRes').innerHTML=_`<p class="verdict no">Gib alle drei Zahlen ein. Brüche wie 1/2 sind erlaubt.</p>`;return}igPruefenC(r)};$('igca').focus({preventScroll:true})}
  const fl2=$('igL');if(fl2){fl2.onsubmit=e=>{e.preventDefault();const x=igBruch($('igl').value);if(!isFinite(x)){$('igRes').innerHTML=_`<p class="verdict no">Gib eine Zahl ein.</p>`;return}igPruefenL(x)};$('igl').focus({preventScroll:true})}
  const f=$('igF');if(f){f.onsubmit=e=>{e.preventDefault();const v=['x','y','z'].slice(0,st.dim).map(c=>igBruch($('ig'+c).value));if(v.some(x=>!isFinite(x))){$('igRes').innerHTML=_`<p class="verdict no">Gib alle Komponenten ein.</p>`;return}if(igPunktFrage(st)){const A=IG_N[st.at];for(let i=0;i<st.dim;i++)v[i]-=A[i]}if(st.art==='gleichung'&&$('iglg')){const L=igBruch($('iglg').value),soll=igV(st.at,st.to),okV=v.every((x,i)=>Math.abs(x-soll[i])<1e-9);if(!isFinite(L)){$('igRes').innerHTML=_`<p class="verdict no">Gib auch die Länge des Gangs ein.</p>`;return}if(okV&&Math.abs(L-Math.hypot(soll[0],soll[1]))>=.011){$('igRes').innerHTML=_`<p class="verdict no">Der Vektor stimmt, aber der Gang ist nicht so lang. Rechne die Länge noch einmal nach.</p>`;return}}if(st.art==='seil3'&&v[2]===-2&&v[1]-v[0]===st.v[1]-st.v[0]&&v[0]*v[0]+v[1]*v[1]===5&&v[0]!==st.v[0]){$('igRes').innerHTML=st.v[0]>0?_`<p class="verdict no">Die Länge stimmt, aber die x-Komponente muss positiv sein.</p>`:_`<p class="verdict no">Die Länge stimmt, aber die x-Komponente muss negativ sein.</p>`;return}igPruefen(st.dim===2?[...v,0]:v)};$('igx').focus({preventScroll:true})}
  t.scrollIntoView({behavior:'smooth',block:'nearest'})}

function igBruch(t){t=String(t).trim().replace('−','-');const m=t.match(/^(-?\d+(?:[.,]\d+)?)\s*\/\s*(-?\d+(?:[.,]\d+)?)$/);if(m)return parseNum(m[1])/parseNum(m[2]);return parseNum(t)}
function igPruefen(v,still){if(GI.anim&&GI.anim.ein){const c=GI.anim.cb;GI.anim=null;c()}const s=igS(),st=IG_STEPS[s.irr];if(!st||GI.anim)return;const soll=igV(st.at,st.to),ok=v.length===3&&v.every((x,i)=>Math.abs(x-soll[i])<1e-9);
  let ziel=GI.pos.map((p,i)=>p+(v[i]||0));
  if(ok&&(st.art==='parallelogramm'||st.art==='bedingung3')){const L=st.art==='bedingung3'?Math.hypot(v[0],v[1],v[2]):Math.hypot(v[0],v[1])||1,k=Math.max(0,(L-(st.art==='bedingung3'?1.6:2.1))/L);ziel=GI.pos.map((p,i)=>p+(v[i]||0)*k)}
  if(ok){$('igRes')&&($('igRes').innerHTML=_`<p class="verdict ok">Richtig! Der Gang führt dich weiter.</p>`);GI.arrow=[GI.pos.slice(),ziel];GI.arrow.zer=true;GI.arrow.t0=performance.now();
    {const p=P();if(p){p.score=(p.score||0)+1;stat('irr',true);hud()}}igSegVon(st).forEach(k=>GI.known.add(k));
    GI.anim={a:GI.pos.slice(),b:ziel,t0:performance.now()+500,d:900+Math.hypot(...soll)*260+Math.abs(soll[2]||0)*700,cb:()=>{GI.pos=ziel;GI.arrow=null;s.irr++;if(st.art==='parallelogramm'||st.art==='bedingung3'){const E=IG_N[st.to];GI.blick=Math.atan2(E[1]-ziel[1],E[0]-ziel[0]);GI.blickFuer=s.irr+'/'+s.irrSeed}save();quest&&quest();if(s.irr>=IG_STEPS.length){$('task').classList.remove('show');igEbeneFertig()}else if(igOelSoll()===0)igLaterneAus();else igAufgabe()}};
    GI.anim.t0=performance.now()+(st.art==='kombiG'?3300:soll[2]?2600:2000);
    // Seil: hinablassen, umdrehen, rückwärts absteigen, unten wieder nach vorne schauen
    if(st.art==='seil3'){const A=GI.anim,cb=A.cb,bl=Math.atan2(soll[1],soll[0]);A.seil=true;A.t0=performance.now()+3100;A.d=4600;A.cb=()=>{cb();GI.blick=bl;setTimeout(()=>{if(GI.blick===bl)GI.blick=null},1600)}}
    // Spat: die drei Gänge nacheinander gehen, auf der Karte zuerst a, b, c in der Reihenfolge des Wegs
    if(st.weg){const P=st.weg.map(k=>IG_N[k]),fertig=GI.anim.cb,nr=[1,2,3].map(i=>{const d=igV(st.weg[i-1],st.weg[i]);return st.e.findIndex(e=>Math.abs(Math.abs(d[0]*e[0]+d[1]*e[1]+d[2]*e[2])-Math.hypot(...d)*Math.hypot(...e))<1e-6)});GI.arrow.weg=st.weg;GI.arrow.nr=nr;
      const leg=(i,t0)=>{GI.anim={a:P[i],b:P[i+1],t0,d:500+Math.hypot(...igV(st.weg[i],st.weg[i+1]))*260,cb:i<2?()=>{GI.pos=P[i+1].slice();leg(i+1,performance.now()+350)}:fertig}};leg(0,performance.now()+2300)}}
  else{stat('irr',false);save();GI.arrow=[GI.pos.slice(),ziel];GI.arrow.t0=performance.now();{const a0=GI.pos.slice(),G0=igFreiGrid(),dx=ziel[0]-a0[0],dy=ziel[1]-a0[1],L0=Math.hypot(dx,dy)||1;const dz0=ziel[2]-a0[2],L3=Math.hypot(dx,dy,dz0)||1,frei=(q)=>s.irrEb===3?igFrei3(a0[0]+dx/L3*q,a0[1]+dy/L3*q,a0[2]+dz0/L3*q+.3):igFrei(G0,a0[0]+dx/L0*q,a0[1]+dy/L0*q);let tt=0;const LL=s.irrEb===3?L3:L0;while(tt<LL&&frei(tt+.35))tt+=.05;const e0=s.irrEb===3?[a0[0]+dx/L3*tt,a0[1]+dy/L3*tt,a0[2]+dz0/L3*tt]:[a0[0]+dx/L0*tt,a0[1]+dy/L0*tt,a0[2]];GI.anim={a:a0,b:e0,t0:performance.now()+700,d:300+tt*300,cb:()=>{GI.pos=e0;GI.wackel=8}}}setTimeout(()=>{GI.arrow=null},1900);
    const t=v.slice(0,st.dim||2);
    if(!still)$('igRes')&&($('igRes').innerHTML=st.art==='teilung3'?_`<p class="verdict no">Bei (${v.map((x,i)=>igN(igFr(x+IG_N[st.at][i]))).join('; ')}) ist kein Loch.</p>`:_`<p class="verdict no">${igCol(t.map(igFr))} führt in den Fels.</p>`);
    setTimeout(()=>{if(scene!=='irrgang')return;GI.anim=null;$('task').classList.remove('show');say(_`Erzähler`,s.irrEb===3?_`Sackgasse! Du tastest dich durch die Schächte zurück zum Start und suchst einen anderen Weg.`:_`Sackgasse! Du tastest dich durch die Stollen zurück zum Eingang. Auf dem Zettel findest du einen anderen Weg.`,[[_`Neu beginnen`,()=>{s.irr=0;s.irrSeed=0;save();GI.neu=true;go('irrgang')}]])},2300)}}

function igCss(){if(!document.getElementById('igCss')){const c=document.createElement('style');c.id='igCss';c.textContent='.spr.iso{width:12%}.task.show.igT{grid-template-columns:1fr}.igPt{display:flex;align-items:center;gap:.25em}.igPt input{width:4.2em;text-align:center}.vcol{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .15em;padding:0 .35em;border-left:2px solid currentColor;border-right:2px solid currentColor;border-radius:.7em;line-height:1.15;font-weight:600}.vcol>span{min-width:1.2em;text-align:center}.vpf{position:relative;display:inline-block;font-style:italic;font-weight:600;padding-top:.14em;line-height:1}.vpf.vx{padding-top:.05em}.vpf.vx:after{top:.02em}.vpf:after{content:"";position:absolute;left:.08em;right:-.12em;top:-.13em;min-width:.62em;height:.3em;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 8%22%3E%3Cpath d=%22M1 4H16%22 stroke=%22black%22 stroke-width=%221.3%22/%3E%3Cpath d=%22M19.5 4L13.5 .8V7.2Z%22/%3E%3C/svg%3E") center/100% 100% no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 8%22%3E%3Cpath d=%22M1 4H16%22 stroke=%22black%22 stroke-width=%221.3%22/%3E%3Cpath d=%22M19.5 4L13.5 .8V7.2Z%22/%3E%3C/svg%3E") center/100% 100% no-repeat}.igAns{align-items:center}.vin{padding:.2em .4em;gap:4px}.vin input{width:3.2em;text-align:center}#igHov .vcol{line-height:1.05}.igLb{position:absolute;font:400 clamp(10px,1.5vw,14px)/1 var(--px);color:#fff3d6;background:#140a04d9;border:1px solid #8a6a3a;border-radius:3px;padding:3px 5px;white-space:nowrap}';document.head.appendChild(c)}}
function igEbeneFertig(){const s=igS();$('task').classList.remove('show');
  if((s.irrEb||1)===1)say(me_(),_`Genau hier, wo die vierte Säule stand, spüre ich zwischen den Trümmern einen Hauch frischer Luft. Da unten muss der Durchgang sein. Mit der Spitzhacke könnte ich die Trümmer wegschlagen.`);
  else if(s.irrEb===2)say(_`Erzähler`,_`Durch die Tür gelangst du in einen engen Schacht. Er führt in drei Richtungen zugleich weiter: Hier brauchst du Vektoren mit drei Komponenten.`,[[_`Weiter`,()=>{s.irrEb=3;s.irr=0;s.irrSeed=0;save();go('irrgang')}]]);
  else{s.irrLicht=true;save();$('task').classList.remove('show');say(me_(),_`Die Decke sieht hier dünn aus. Vielleicht kann ich sie aufbrechen...`)}}
// Ebene 2, Schritt 1: Antwort ist eine Länge
function igPruefenL(x){const s=igS(),st=IG_STEPS[s.irr];if(!st||GI.anim)return;const soll=igV(st.at,st.to),L=Math.hypot(...soll);
  if(Math.abs(x-L)<.011){$('igRes').innerHTML=_`<p class="verdict ok">Richtig! Der Gang ist ${L.toFixed(2)} lang.</p>`;igPruefen(soll)}
  else{const v=st.vs.find(w=>Math.abs(Math.hypot(...w)-x)<.011);$('igRes').innerHTML=v?_`<p class="verdict no">Dieser Gang ist zu lang für die Laterne.</p>`:_`<p class="verdict no">Keiner der Gänge hat diese Länge.</p>`;igPruefen(v?[v[0],v[1],v[2]||0]:[soll[0]*.3+.7,soll[1]*.3-.7,0],true)}}
// Üben aus dem Logbuch (nach der Kirche): neuer Irrgang mit voller Ausrüstung, am Ende kommt man wieder in die Kirche
function irrUeben(eb){const s=S();Object.assign(s,{irrUeb:true,irrEb:eb,irr:0,irrSeed:0,irrLicht:false,irrSchacht:false,irrNachgef:true,seil:true,seilWeg:false,spitzhacke:true,laterneKaputt:false});save();GI.neu=true;GI.known=new Set();GI.anim=GI.arrow=null;go('irrgang')}
function igEnde(){if(typeof fluchtEnde==='function')fluchtEnde()}
if(typeof TRACKS!=='undefined'&&TRACKS.geheimgang)TRACKS.irrgang=TRACKS.geheimgang;
