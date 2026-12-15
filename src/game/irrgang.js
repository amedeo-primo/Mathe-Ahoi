// Kapitel 7 (vorerst nur im Testlauf): Der Irrgang der Vektoren.
// Isometrisches Stollennetz auf zwei Ebenen, der Weg hinaus führt über Vektoren (grafisch und in Komponenten).
const IG={W:22,H:11,Z:44,ox:160,oy:46};
const igP=(x,y,z)=>[IG.ox+(x-y)*IG.W,IG.oy+(x+y)*IG.H-z*IG.Z];
let IG_N={},IG_SEG=[];
const igV=(a,b)=>IG_N[b].map((v,i)=>v-IG_N[a][i]);
const igFmt=v=>'('+v.map(x=>String(x).replace('-','−')).join('; ')+')';
// Vektoren immer als Spalte mit Pfeil, Punkte in einer Zeile mit Grossbuchstaben
const igN=x=>String(x).replace('-','−');
const igCol=v=>`<span class="vcol">${v.map(x=>`<span>${igN(x)}</span>`).join('')}</span>`;
const igVn=n=>`<span class="vpf">${n}</span>`;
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
function igBereit(){const s=igS();if(!s.irrSeed){s.irrSeed=1+Math.floor(Math.random()*1e9);save()}if(igBereit.k!==s.irrSeed){while(!igGen(s.irrSeed))s.irrSeed++;save();igBereit.k=s.irrSeed}}
const IG_OEL=6;
const GI={pos:[0,0,0],known:new Set(),anim:null,hover:null,arrow:null,wackel:0};
function igS(){const s=S();if(s.irr==null)s.irr=0;if(s.irrOel==null)s.irrOel=IG_OEL;return s}

// Kamera folgt der Figur; Projektion relativ zur Kamera
const igCam={x:0,y:0,z:0};
const igQ=(x,y,z)=>[160+((x-igCam.x)-(y-igCam.y))*IG.W,104+((x-igCam.x)+(y-igCam.y))*IG.H-(z-igCam.z)*IG.Z];
let IGI=null;
SCN.irrgang=function(t){igBereit();const first=t===undefined;t=t||0;const s=igS(),st=IG_STEPS[Math.min(s.irr,IG_STEPS.length-1)];
  const P=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a|0,b|0,w|0,h|0)};
  // Figur (während der Bewegung interpoliert)
  let pos=GI.pos;if(GI.anim){const u=Math.max(0,Math.min(1,(performance.now()-GI.anim.t0)/GI.anim.d));const e=u<.5?2*u*u:1-2*(1-u)*(1-u);pos=GI.anim.a.map((v,i)=>v+(GI.anim.b[i]-v)*e);if(u>=1){const cb=GI.anim.cb;GI.anim=null;cb&&cb()}}
  igCam.x+=(pos[0]-igCam.x)*.25;igCam.y+=(pos[1]-igCam.y)*.25;igCam.z+=(pos[2]-igCam.z)*.25;if(first){igCam.x=pos[0];igCam.y=pos[1];igCam.z=pos[2]}
  const [px,py]=igQ(...pos),ebene=Math.round(pos[2]);
  // sichtbare Räume und Gänge
  const vis=[];for(const i of GI.known)vis.push([i,1]);if(s.irr<IG_STEPS.length)for(const [i,m] of st.show)if(!GI.known.has(i))vis.push([i,m==='voll'?1:.4]);
  const rooms=new Set(['S']);for(const [i,f] of vis){rooms.add(IG_SEG[i][0]);if(f>=1)rooms.add(IG_SEG[i][1])}
  // Maske je Ebene: 1 = ausgehöhlter Boden
  const maske=z=>{const M=new Uint8Array(320*180),segs=vis.filter(([i])=>IG_N[IG_SEG[i][0]][2]===z&&IG_N[IG_SEG[i][1]][2]===z),rs=[...rooms].filter(k=>IG_N[k][2]===z).map(k=>IG_N[k]);
    for(let sy=0;sy<180;sy++)for(let sx=0;sx<320;sx++){const a=(sx-160)/IG.W,b=(sy-104+(z-igCam.z)*IG.Z)/IG.H,x=(a+b)/2+igCam.x,y=(b-a)/2+igCam.y;let c=0;
      for(const r of rs)if((x-r[0])**2+(y-r[1])**2<.62){c=1;break}
      if(!c)for(const [i,f] of segs){const A=IG_N[IG_SEG[i][0]],B=IG_N[IG_SEG[i][1]],dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy,u=Math.max(0,Math.min(f,((x-A[0])*dx+(y-A[1])*dy)/L)),qx=A[0]+u*dx-x,qy=A[1]+u*dy-y;if(qx*qx+qy*qy<.17){c=f<1&&u>f*.8?2:1;break}}
      M[sy*320+sx]=c}return M};
  const img=IGI||(IGI=g.createImageData(320,180)),D=img.data;
  const lit=(sx,sy)=>Math.max(0,1-Math.hypot(sx-px,(sy-py)*1.3)/120);
  const ebenen=ebene===1?[0,1]:[0];
  for(let i=0;i<D.length;i+=4){D[i]=10;D[i+1]=8;D[i+2]=8;D[i+3]=255}
  for(const z of ebenen){const M=maske(z),dim=z<ebene?.35:1,WH=14;
    for(let sy=0;sy<180;sy++)for(let sx=0;sx<320;sx++){const o=sy*320+sx,m=M[o];let r=-1,gg,b;
      if(m){const a=(sx-160)/IG.W,bb=(sy-104+(z-igCam.z)*IG.Z)/IG.H,x=(a+bb)/2+igCam.x,y=(bb-a)/2+igCam.y,fx=x-Math.floor(x),fy=y-Math.floor(y),fuge=fx<.05||fx>.95||fy<.05||fy>.95,n=hsh(Math.floor(x*7),Math.floor(y*7));
        const L=(.2+.85*lit(sx,sy))*dim*(m===2?.5:1)*(fuge?.55:(.9+n*.2));r=150*L;gg=128*L;b=104*L;
        if(Math.abs(x-Math.round(x))<.07&&Math.abs(y-Math.round(y))<.07){r=236*L*1.2;gg=226*L*1.2;b=200*L*1.2}}
      else{let k=0;for(let d=1;d<=WH&&sy+d<180;d++)if(M[(sy+d)*320+sx]){k=d;break}
        if(k){const L=(.12+.6*lit(sx,sy+k))*dim*(1-k/WH*.35),row=((sy+Math.round(igCam.z*IG.Z))>>2)%2,fuge=(sy%4===0)||((sx+row*3)%7===0);r=96*L*(fuge?.6:1);gg=82*L*(fuge?.6:1);b=74*L*(fuge?.6:1)}}
      if(r>=0){const i=o*4;D[i]=r;D[i+1]=gg;D[i+2]=b}}}
  g.putImageData(img,0,0);
  // Schacht mit Leiter zwischen den Ebenen
  for(const [i,f] of vis){const A=IG_N[IG_SEG[i][0]],B=IG_N[IG_SEG[i][1]];if(A[2]===B[2])continue;const [x0,y0]=igQ(...A),[x1,y1]=igQ(...B),n=12;
    for(let k=0;k<=n*f;k++){const u=k/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u,L=.25+.75*lit(x,y);g.fillStyle=`rgba(${60*L|0},${48*L|0},${40*L|0},1)`;g.fillRect(x-12,y-14,24,16)}
    for(let k=0;k<=n*f;k++){const u=k/n,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u,L=.3+.7*lit(x,y);g.fillStyle=`rgb(${140*L|0},${96*L|0},${50*L|0})`;g.fillRect(x-7,y-3,1,4);g.fillRect(x+6,y-3,1,4);if(k%2===0)g.fillRect(x-7,y-1,14,1)}}
  // Kammernamen mit Koordinaten an der Wand
  g.font='8px "Pixelify Sans",sans-serif';
  {let box=document.getElementById('igLbl');if(!box){box=document.createElement('div');box.id='igLbl';box.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3';layer.appendChild(box)}
   const want=[...rooms].filter(k=>k!=='X1'&&k!=='X2'&&IG_N[k][2]<=ebene);
   for(const el of [...box.children])if(!want.includes(el.dataset.k))el.remove();
   for(const k of want){const [x,y,z]=IG_N[k],[sx,sy]=igQ(x,y,z),L=Math.max(.45,lit(sx,sy))*(z<ebene?.55:1);let el=box.querySelector(`[data-k="${k}"]`);
     if(!el){el=document.createElement('span');el.dataset.k=k;el.className='igLb';el.textContent=`${k}(${x}; ${y}; ${z})`;box.appendChild(el)}
     el.style.left=((sx+16)/3.2)+'%';el.style.top=((sy-6)/1.8)+'%';el.style.opacity=L.toFixed(2)}}
  // Ausgang: Tageslicht
  if(rooms.has('G')&&ebene===1){const [sx,sy]=igQ(...IG_N.G);const gl=g.createRadialGradient(sx,sy-8,2,sx,sy-8,30);gl.addColorStop(0,'rgba(255,246,210,.85)');gl.addColorStop(1,'rgba(255,246,210,0)');g.fillStyle=gl;g.fillRect(sx-30,sy-38,60,60)}
  // Achsenkreuz am Startpunkt S auf dem Boden
  if(ebene===0){const [ox,oy]=igQ(0,0,0);g.lineWidth=2;for(const [d,col,lb] of [[[1.6,0],'#e05a4a','x'],[[0,1.6],'#5ab05a','y']]){const [ex,ey]=igQ(d[0],d[1],0);g.strokeStyle=col;g.beginPath();g.moveTo(ox,oy);g.lineTo(ex,ey);g.stroke();g.fillStyle=col;g.fillText(lb,ex+(lb==='x'?3:-8),ey+6)}g.lineWidth=1}
  // Pfeile: Vorschau beim Zeigen, zerlegte Darstellung bei richtiger Antwort
  const pfeil=(a,b,col,w)=>{const [x0,y0]=igQ(...a),[x1,y1]=igQ(...b);if(Math.hypot(x1-x0,y1-y0)<2)return;g.strokeStyle=col;g.lineWidth=w||2;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.lineWidth=1;const an=Math.atan2(y1-y0,x1-x0);g.fillStyle=col;g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-7*Math.cos(an-.45),y1-7*Math.sin(an-.45));g.lineTo(x1-7*Math.cos(an+.45),y1-7*Math.sin(an+.45));g.fill()};
  if(GI.arrow){const [a,b]=GI.arrow,el=(performance.now()-(GI.arrow.t0||0))/600,p1=[b[0],a[1],a[2]],p2=[b[0],b[1],a[2]];
    if(GI.arrow.zer){if(el>0)pfeil(a,p1,'#e05a4a');if(el>1)pfeil(p1,p2,'#5ab05a');if(el>2&&b[2]!==a[2])pfeil(p2,b,'#5a8ae0');if(el>(b[2]!==a[2]?3:2))pfeil(a,b,'#ffd34d',3)}else pfeil(a,b,'#ff6a4a',3)}
  {let hv=document.getElementById('igHov');if(!hv){hv=document.createElement('span');hv.id='igHov';hv.className='igLb';hv.style.color='#ffd34d';hv.style.zIndex=4;layer.appendChild(hv)}
   if(GI.hover&&!GI.anim){pfeil(GI.pos,GI.hover,'rgba(255,211,77,.85)');const v=GI.hover.map((q,i)=>q-GI.pos[i]).slice(0,st.dim||2),[hx,hy]=igQ(...GI.hover);hv.innerHTML=igVec('v',v);hv.style.left=((hx+8)/3.2)+'%';hv.style.top=((hy-20)/1.8)+'%';hv.style.display=''}else hv.style.display='none'}
  // Figur mit Laterne (doppelt so gross wie zuvor)
  {const wob=GI.wackel>0?Math.round(Math.sin(t*2)*2):0,bx=Math.round(px)+wob,by=Math.round(py),stp=GI.anim?(t>>1)%2:0,Q=(a,b,w,h,c)=>P(bx+a*2,by+b*2,w*2,h*2,c);
   const gl=g.createRadialGradient(bx+8,by-18,2,bx+8,by-18,40);gl.addColorStop(0,'rgba(255,200,110,.35)');gl.addColorStop(1,'rgba(255,200,110,0)');g.fillStyle=gl;g.fillRect(bx-40,by-60,90,90);
   P(bx-6,by-1,14,3,'rgba(0,0,0,.35)');Q(-2,-1,2,1,'#2a1a10');Q(1,-1,2,1,'#2a1a10');if(stp)Q(-2,-2,2,1,'#2a1a10');Q(-2,-3,5,2,'#5e3a1a');Q(-2,-7,5,4,'#e8e2d0');Q(-2,-7,1,4,'#b8b0a0');Q(-2,-11,5,4,'#e8b890');Q(-2,-12,5,2,'#6b3a1a');Q(-1,-10,1,1,'#2a1a10');Q(1,-10,1,1,'#2a1a10');
   Q(3,-6,1,2,'#e8b890');Q(3,-6,2,1,'#3a3a44');Q(3,-5,2,3,'#ffd34d');Q(3,-5,1,1,'#fff6c0')}
  // Dunkel am Rand
  {const d=g.createRadialGradient(px,py-10,40,px,py-10,190);d.addColorStop(0,'rgba(8,6,6,0)');d.addColorStop(1,'rgba(8,6,6,.85)');g.fillStyle=d;g.fillRect(0,0,320,180)}
  // Achsenkreuz zur Orientierung und Öl der Laterne
  {const o=[34,140];for(const [d,col,lb] of [[[1,0,0],'#e05a4a','x'],[[0,1,0],'#5ab05a','y'],[[0,0,1],'#5a8ae0','z']]){const ex=o[0]+(d[0]-d[1])*IG.W*.8,ey=o[1]+(d[0]+d[1])*IG.H*.8-d[2]*IG.Z*.45;g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(o[0],o[1]);g.lineTo(ex,ey);g.stroke();g.lineWidth=1;g.fillStyle=col;g.fillText(lb,ex+(lb==='y'?-8:3),ey+(lb==='z'?-2:6))}}
  {const n=s.irrOel;for(let k=0;k<IG_OEL;k++){const x=300-k*9,on=k<n;P(x,8,6,8,on?'#ffd34d':'#3a3024');P(x+1,7,4,1,on?'#c8a050':'#2a2018');P(x+1,10,2,3,on?'#fff6c0':'#3a3024')}}
  if(GI.wackel>0)GI.wackel--;
  if(first&&!RM){clearInterval(SCN.irrgang.tm);let k=0;SCN.irrgang.tm=setInterval(()=>{if(scene!=='irrgang'){clearInterval(SCN.irrgang.tm);return}SCN.irrgang(++k)},70)}};

ENTER.irrgang=function(){igBereit();const s=igS();igCss();layer.classList.add('night');try{quest()}catch(e){}GI.known=new Set();for(let i=0;i<Math.min(s.irr,IG_STEPS.length);i++){const st=IG_STEPS[i],k=IG_SEG.findIndex(([a,b])=>a===st.at&&b===st.to);GI.known.add(k)}
  const cur=IG_STEPS[Math.min(s.irr,IG_STEPS.length-1)];GI.pos=s.irr>=IG_STEPS.length?IG_N.G.slice():IG_N[cur.at].slice();GI.anim=null;GI.arrow=null;GI.hover=null;
  // Klickfläche fürs Zeigen eines Vektors
  const hz=document.createElement('div');hz.className='igKlick';hz.style.cssText='position:absolute;inset:0;z-index:2';layer.appendChild(hz);
  const toGrid=e=>{const r=$('stage').getBoundingClientRect(),sx=(e.clientX-r.left)/r.width*320,sy=(e.clientY-r.top)/r.height*180,z=GI.pos[2],a=(sx-160)/IG.W,b=(sy-104+(z-igCam.z)*IG.Z)/IG.H;return[Math.round((a+b)/2+igCam.x),Math.round((b-a)/2+igCam.y),z]};
  hz.addEventListener('mousemove',e=>{const st=IG_STEPS[igS().irr];if(!st||st.art!=='zeichnen'||GI.anim){GI.hover=null;return}const q=toGrid(e);GI.hover=(q[0]===GI.pos[0]&&q[1]===GI.pos[1])?null:q});
  hz.addEventListener('mouseleave',()=>GI.hover=null);
  hz.addEventListener('click',e=>{const st=IG_STEPS[igS().irr];if(!st||st.art!=='zeichnen'||GI.anim)return;const q=toGrid(e);igPruefen(q.map((v,i)=>v-GI.pos[i]))});
  if(s.irr>=IG_STEPS.length){say(_`Erzähler`,_`Hier fällt Tageslicht in den Stollen. Der Ausgang!`,[[_`Hinaus`,igEnde]]);return}
  if(s.irr===0)say(_`Erzähler`,_`Unten an der Leiter: ein Netz aus niedrigen Stollen, auf zwei Ebenen übereinander. An den Wänden stehen Kreidezeichen. Elias Rook hat hier Vektoren notiert. Mit ihnen findest du den Weg hinaus. Aber das Öl der Laterne reicht nur für wenige Fehler.`,[[_`Los geht's`,igAufgabe]]);
  else igAufgabe()};

function igAufgabe(){const s=igS(),st=IG_STEPS[s.irr];if(!st)return;['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});
  const at=st.at,von=IG_N[at],t=$('task');t.classList.add('show');let txt='';
  if(st.art==='lesen')txt=st.dim===3?_`Du bist jetzt auf der oberen Ebene (z = 1). Ein Gang führt von <b>${at}</b> zur nächsten Kammer. Lies den Vektor mit drei Komponenten ab.`:_`Ein Gang führt von <b>${at}</b> zur nächsten Kammer. Lies den Vektor ab, der dorthin führt. Zähle die Kreidepunkte in x- und y-Richtung.`;
  if(st.art==='zeichnen')txt=_`Drei Gänge verschwinden im Dunkeln. An der Wand steht mit Kreide: ${igVec('v',st.v)}. Klicke auf den Punkt, zu dem dich ${igVn('v')} von <b>${at}</b> aus führt.`;
  if(st.art==='kombi')txt=_`In den Fels geritzt: ${igVec('a',st.a)} und ${igVec('b',st.b)}. Darunter: «Weiter mit ${st.k+'·'+igVn('a')+(st.m>0?' + ':' − ')+igVn('b')}». Welcher Vektor ist das?`;
  if(st.art==='schacht')txt=_`Eine Leiter führt durch einen schrägen Schacht hinauf zur Kammer <b>E(${IG_N.E.join('; ')})</b>. Du stehst in <b>C(${IG_N.C.join('; ')})</b>. Welcher Vektor ${igVn('CE')} führt von C nach E?`;
  if(st.art==='gegen')txt=_`Auf dem Boden steht: «Von hier aus führt der Vektor ${'−'+igVn('a')} zum Ausgang, mit ${igVec('a',st.a)}.» Welcher Vektor ist das?`;
  const inp=st.art==='zeichnen'?'':`<form class="ans igAns" id="igF"><span class="unit">${igVn('v')} =</span><span class="vcol vin">${['x','y','z'].slice(0,st.dim).map(c=>`<input id="ig${c}" inputmode="numeric" autocomplete="off" aria-label="${c}">`).join('')}</span><button class="main">${_`Gehen`}</button></form>`;
  t.innerHTML=`<div class="panel order"><p class="goal">${_`KAPITEL 7 · IRRGANG`} · ${_`Schritt ${s.irr+1} von ${IG_STEPS.length}`}</p><p>${txt}</p>${inp}<div id="igRes"></div></div>`;
  const f=$('igF');if(f){f.onsubmit=e=>{e.preventDefault();const v=['x','y','z'].slice(0,st.dim).map(c=>parseNum($('ig'+c).value));if(v.some(x=>!isFinite(x))){$('igRes').innerHTML=_`<p class="verdict no">Gib alle Komponenten ein.</p>`;return}igPruefen(st.dim===2?[...v,0]:v)};$('igx').focus({preventScroll:true})}
  t.scrollIntoView({behavior:'smooth',block:'nearest'})}

function igPruefen(v){const s=igS(),st=IG_STEPS[s.irr];if(!st||GI.anim)return;const soll=igV(st.at,st.to),ok=v.length===3&&v.every((x,i)=>Math.abs(x-soll[i])<1e-9);
  const ziel=GI.pos.map((p,i)=>p+(v[i]||0));
  if(ok){$('igRes')&&($('igRes').innerHTML=_`<p class="verdict ok">Richtig! Der Gang führt dich weiter.</p>`);GI.arrow=[GI.pos.slice(),ziel];GI.arrow.zer=true;GI.arrow.t0=performance.now();
    const k=IG_SEG.findIndex(([a,b])=>a===st.at&&b===st.to);GI.known.add(k);if(soll[2]&&typeof splay==='function')splay('leiter',.3);
    GI.anim={a:GI.pos.slice(),b:ziel,t0:performance.now()+500,d:900+Math.hypot(...soll)*260,cb:()=>{GI.pos=ziel;GI.arrow=null;s.irr++;save();quest&&quest();if(s.irr>=IG_STEPS.length){$('task').classList.remove('show');say(_`Erzähler`,_`Ein kühler Luftzug... und dort vorne: Tageslicht! Du hast den Weg durch den Irrgang gefunden.`,[[_`Hinaus`,igEnde]])}else igAufgabe()}};
    GI.anim.t0=performance.now()+(soll[2]?2600:2000)}
  else{s.irrOel=Math.max(0,s.irrOel-1);save();GI.wackel=8;GI.arrow=[GI.pos.slice(),ziel];GI.arrow.t0=performance.now();setTimeout(()=>{GI.arrow=null},1200);
    const t=v.slice(0,st.dim||2);
    if(s.irrOel>0)$('igRes')&&($('igRes').innerHTML=_`<p class="verdict no">${igCol(t)} führt in den Fels. Die Laterne flackert, das Öl wird knapp. Versuch es nochmals.</p>`);
    else{$('task').classList.remove('show');say(_`Erzähler`,_`Die Laterne geht aus. Im Dunkeln tastest du dich zurück zur Leiter und füllst Öl nach. Noch einmal von vorn.`,[[_`Neu beginnen`,()=>{s.irr=0;s.irrOel=IG_OEL;s.irrSeed=0;save();go('irrgang')}]])}}}

function igCss(){if(!document.getElementById('igCss')){const c=document.createElement('style');c.id='igCss';c.textContent='.vcol{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .15em;padding:0 .35em;border-left:2px solid currentColor;border-right:2px solid currentColor;border-radius:.7em;line-height:1.15;font-weight:600}.vcol>span{min-width:1.2em;text-align:center}.vpf{position:relative;display:inline-block;font-style:italic;font-weight:600;padding-top:.25em}.vpf:after{content:"→";position:absolute;left:58%;top:-.4em;transform:translateX(-50%);font-size:.7em;font-style:normal;line-height:1}.igAns{align-items:center}.vin{padding:.2em .4em;gap:4px}.vin input{width:3.2em;text-align:center}#igHov .vcol{line-height:1.05}.igLb{position:absolute;font:400 clamp(10px,1.5vw,14px)/1 var(--px);color:#fff3d6;background:#140a04d9;border:1px solid #8a6a3a;border-radius:3px;padding:3px 5px;white-space:nowrap}';document.head.appendChild(c)}}
function igEnde(){if(typeof fluchtEnde==='function')fluchtEnde()}
if(typeof TRACKS!=='undefined'&&TRACKS.geheimgang)TRACKS.irrgang=TRACKS.geheimgang;
