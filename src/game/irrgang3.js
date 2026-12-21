// Irrgang, Ebene 3: Schächte in drei Dimensionen. Ich-Perspektive mit Höhe, Karte in Kavalierperspektive.
function igGen3(seed){const R=igRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)];
  const nz3=(lo,hi,zlo,zhi)=>{let v;do v=[ri(lo,hi),ri(lo,hi),ri(zlo,zhi)];while(!v[0]||!v[1]||!v[2]);return v};
  const inB=p=>Math.abs(p[0])<=6&&Math.abs(p[1])<=6&&p[2]>=0&&p[2]<=6,add=(p,v,k)=>[p[0]+(k||1)*v[0],p[1]+(k||1)*v[1],p[2]+(k||1)*v[2]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],len=v=>Math.hypot(v[0],v[1],v[2]),d2=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;
  const ok3=v=>v[0]&&v[1]&&v[2]&&Math.hypot(v[0],v[1])>=2.2&&Math.abs(v[2])<=3&&Math.abs(v[0])<=5&&Math.abs(v[1])<=5;
  const ang=(u,w)=>Math.acos(Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1]+u[2]*w[2])/len(u)/len(w))));
  const segD=(p,q,r,t)=>{let m=1e9;for(let k=0;k<=12;k++){const u=k/12,a=[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u];for(let j=0;j<=12;j++){const w=j/12;m=Math.min(m,Math.hypot(r[0]+(t[0]-r[0])*w-a[0],r[1]+(t[1]-r[1])*w-a[1],(r[2]+(t[2]-r[2])*w-a[2])*1.6))}}return m};
  const try_=(n,f)=>{for(let i=0;i<n;i++){const r=f();if(r)return r}return null};
  for(let tries=0;tries<3000;tries++){const N={S:[ri(-4,4),ri(-4,4),0]};if(!N.S[0]||!N.S[1])continue;
    const far=q=>Object.values(N).every(pp=>len(sub(pp,q))>=2.4&&Math.hypot(pp[0]-q[0],pp[1]-q[1])>=1.6);
    // 1: Pfeil auf der Karte ablesen
    // Pfeil darf in der Kavalierperspektive nicht parallel zu einer Achse aussehen (sonst wirkt er wie nur x, nur y oder nur z)
    const schraeg=v=>{const k=.5*Math.SQRT1_2,w=Math.atan2(v[2]-v[0]*k,v[1]-v[0]*k)*180/Math.PI;return[0,90,45].every(a=>{const d=(((w-a)%180)+180)%180;return Math.min(d,180-d)>=14})&&Math.hypot(v[1]-v[0]*k,v[2]-v[0]*k)>=1.4};
    const v0=try_(60,()=>{const v=nz3(-3,3,1,2);return ok3(v)&&schraeg(v)&&inB(add(N.S,v))?v:null});if(!v0)continue;N.A=add(N.S,v0);
    // 2: grafische Linearkombination in 3D, drei Schächte zur Wahl
    const KL=[];for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(const z of [-1,1])if(x&&y)KL.push([x,y,z]);
    const back=sub(N.S,N.A);const kg=try_(1500,()=>{const KV=[pick(KL),pick(KL),pick(KL)],cr=(u,w)=>[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if([[0,1],[0,2],[1,2]].some(([i,j])=>len(cr(KV[i],KV[j]))<.5))return null;
      const KK=[pick([2,-2,1,-1]),pick([1,-1,2,-2]),pick([1,-1,2,-2])];if(!KK.some(k=>k<0)||!KK.some(k=>k>0)||!KK.some(k=>Math.abs(k)>1))return null;
      const komb=k=>[0,1,2].map(j=>k[0]*KV[0][j]+k[1]*KV[1][j]+k[2]*KV[2][j]),i1=ri(0,2),i2=(i1+ri(1,2))%3,K1=KK.slice(),K2=KK.slice();K1[i1]*=-1;K2[i2]*=-1;const L=[komb(KK),komb(K1),komb(K2)];
      if(!L.every(v=>ok3(v)&&inB(add(N.A,v))&&far(add(N.A,v))))return null;const L4=[...L,back];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(ang(L4[i],L4[j])<.6)return null;
      if(len(sub(add(N.A,L[1]),add(N.A,L[2])))<2.4)return null;return{KV,KK,L}});if(!kg)continue;
    N.H=add(N.A,kg.L[0]);N.XK0=add(N.A,kg.L[1]);N.XK1=add(N.A,kg.L[2]);
    const KP=[];for(let i=0;i<3;i++){const q=try_(80,()=>{const p=[ri(-6,6),ri(-6,6),0],e=add(p,kg.KV[i]);if(!inB(add(p,[0,0,kg.KV[i][2]<0?1:0]))||!inB(e)&&!inB(add(e,[0,0,1])))return null;const P0=kg.KV[i][2]<0?[p[0],p[1],1]:p,E0=add(P0,kg.KV[i]);if(!inB(P0)||!inB(E0))return null;if(KP.some(([a,b])=>Math.hypot(a[0]-P0[0],a[1]-P0[1])<2.6)||Math.hypot(P0[0]-N.A[0],P0[1]-N.A[1])<2.5)return null;return[P0,E0]});if(!q)break;KP.push(q)}if(KP.length<3)continue;
    // 3: Länge, nur ein Schacht ist kurz genug
    const v1=try_(80,()=>{const v=nz3(-3,3,-1,2);return ok3(v)&&len(v)<4.6&&inB(add(N.H,v))&&far(add(N.H,v))?v:null});if(!v1)continue;N.B=add(N.H,v1);
    const lg=[];for(let k=0;k<120&&lg.length<2;k++){const d=nz3(-4,4,-2,2);if(!ok3(d))continue;const L=len(d);if(L<5.4||L>6.6)continue;const e=add(N.H,d);if(!inB(e)||!far(e))continue;if(lg.some(q=>ang(q,d)<.6)||ang(d,v1)<.6)continue;lg.push(d);N['L'+lg.length]=e}if(lg.length<2)continue;
    // 4: Teilung: Loch nach zwei Dritteln von U nach W
    const tl=try_(120,()=>{const v=nz3(-3,3,-1,2);if(!ok3(v))return null;const C=add(N.B,v);if(!inB(C)||!far(C))return null;const d=[3*pick([1,-1,2,-2]),3*pick([1,-1,2,-2]),3*pick([1,-1])],U=sub(C,[2*d[0]/3,2*d[1]/3,2*d[2]/3]),W=add(U,d);if(!inB(U)||!inB(W))return null;return{v,C,U,W}});if(!tl)continue;N.C=tl.C;
    // 5: Kollinear: Lichtstrahl durch K und L bis zur Wand x = c bzw. y = c
    const kl=try_(160,()=>{const v=nz3(-3,3,-1,2);if(!ok3(v))return null;const D=add(N.C,v);if(!inB(D)||!far(D))return null;const ax=ri(0,1),w=nz3(-2,2,-1,1),t1=pick([2,3]),K=sub(D,[w[0]*t1,w[1]*t1,w[2]*t1]),L=add(K,w);if(!inB(K)||!inB(L))return null;return{v,D,ax,K,L,c:D[ax]}});if(!kl)continue;N.D=kl.D;
    // 6: Zahlenschloss r, s, t
    const bs=try_(200,()=>{const ba=nz3(-2,2,-1,1),bb=nz3(-2,2,-1,1),bc=nz3(-2,2,-1,1),det=ba[0]*(bb[1]*bc[2]-bb[2]*bc[1])-ba[1]*(bb[0]*bc[2]-bb[2]*bc[0])+ba[2]*(bb[0]*bc[1]-bb[1]*bc[0]);if(Math.abs(det)<2)return null;
      const rst=[pick([1,-1,2,-2]),pick([1,-1,2,-2]),pick([1,-1,2])],v=[0,1,2].map(i=>rst[0]*ba[i]+rst[1]*bb[i]+rst[2]*bc[i]);if(!ok3(v)||!inB(add(N.D,v))||!far(add(N.D,v)))return null;return{ba,bb,bc,rst,v}});if(!bs)continue;N.E=add(N.D,bs.v);
    // 7: Ausgang T unter der Grabplatte, mit Bedingung
    const bd=try_(200,()=>{const v=nz3(-3,3,1,2);if(!ok3(v))return null;const T=add(N.E,v);if(!inB(T)||!far(T))return null;const art=ri(0,2);
      if(art===0){for(let k=0;k<40;k++){const F=[ri(-6,6),ri(-6,6),ri(0,6)];if(d2(F,T)<4)continue;const Gs=[];for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++)for(let z=0;z<=6;z++){const G=[x,y,z];if(x!==F[0]&&d2(G,T)===d2(F,T)&&d2(G,F)>=9)Gs.push(G)}if(Gs.length)return{v,T,art,F,G:pick(Gs)}}return null}
      if(art===1){for(let k=0;k<200;k++){const F=[ri(-6,6),ri(-6,6),ri(0,6)];const r=Math.sqrt(d2(F,T));if(F[0]===T[0]||Math.abs(r-Math.round(r))>1e-9||r<3||r>8)continue;return{v,T,art,F,r:Math.round(r),gross:T[0]>F[0]}}return null}
      const G=[ri(-6,6),ri(-6,6),ri(0,6)],F=[2*G[0]-T[0],2*G[1]-T[1],2*G[2]-T[2]];if(!inB(F)||d2(G,T)<4)return null;return{v,T,art,F,G}});if(!bd)continue;N.T=bd.T;
    const keys=Object.keys(N);let ok=true;for(let i=0;i<keys.length&&ok;i++)for(let j=i+1;j<keys.length;j++)if(len(sub(N[keys[i]],N[keys[j]]))<2.4||Math.hypot(N[keys[i]][0]-N[keys[j]][0],N[keys[i]][1]-N[keys[j]][1])<1.6){ok=false;break}if(!ok)continue;
    const route=[['S','A'],['A','H'],['H','B'],['B','C'],['C','D'],['D','E'],['E','T']],SEG=route.slice();SEG.push(['A','XK0'],['A','XK1'],['H','L1'],['H','L2']);
    for(let i=0;i<SEG.length&&ok;i++)for(let j=i+1;j<SEG.length;j++){const [p,q]=SEG[i],[r,t]=SEG[j];if(p===r||p===t||q===r||q===t)continue;if(segD(N[p],N[q],N[r],N[t])<1.5){ok=false;break}}if(!ok)continue;
    let nd=0;for(const von of ['S','B','C','D','E']){let got=false;for(let t2=0;t2<40&&!got;t2++){const d=nz3(-3,3,-1,1);if(!ok3(d))continue;const e=add(N[von],d);if(!inB(e))continue;if(Object.values(N).some(pp=>len(sub(pp,e))<2.4))continue;
        let ok2=true;for(const sg of SEG){if(sg[0]===von||sg[1]===von){const o=sg[0]===von?N[sg[1]]:N[sg[0]],w=sub(o,N[von]);if(ang(d,w)<.6){ok2=false;break}continue}if(segD(N[sg[0]],N[sg[1]],N[von],e)<1.5){ok2=false;break}}
        if(!ok2)continue;const nm='X'+(nd++);N[nm]=e;SEG.push([von,nm]);got=true}}
    const show=von=>SEG.map((sg,i)=>[i,sg]).filter(([i,sg])=>sg[0]===von).map(([i])=>[i,'stumpf']);
    IG_N=N;IG_SEG=SEG;IG_SEE=null;igFrei3.k=null;
    IG_STEPS=[{at:'S',to:'A',art:'ablesen3',show:show('S'),dim:3},
      {at:'A',to:'H',art:'kombiG3',show:show('A'),dim:3,V:kg.KV,K:kg.KK,KP,opt:kg.L.map(v=>v.slice()).sort(()=>R()-.5)},
      {at:'H',to:'B',art:'laenge3',show:show('H'),dim:3,vs:[v1,lg[0],lg[1]].map(v=>v.slice()).sort(()=>R()-.5)},
      {at:'B',to:'C',art:'teilung3',show:show('B'),dim:3,U:tl.U,W:tl.W},
      {at:'C',to:'D',art:'kolli3',show:show('C'),dim:3,K:kl.K,L:kl.L,ax:kl.ax,c:kl.c},
      {at:'D',to:'E',art:'basis',show:show('D'),dim:3,ba:bs.ba,bb:bs.bb,bc:bs.bc,rst:bs.rst,v:bs.v},
      {at:'E',to:'T',art:'bedingung3',show:show('E'),dim:3,bd}];
    return true}
  return false}
function igText3(st){const P3=(n,p)=>`<b>${n}(${igN(p[0])}; ${igN(p[1])}; ${igN(p[2])})</b>`,von=P3(igLbl(st.at),IG_N[st.at]);
  if(st.art==='ablesen3')return _`Du leuchtest den ersten Schacht aus und zeichnest ihn als Vektor ${igVn('v')} in deine Karte, vom Start bis zur Kammer ${igLbl(st.to)}. Die gestrichelten Linien zeigen, wie hoch er steigt. Lies die drei Komponenten von ${igVn('v')} ab.`;
  if(st.art==='kombiG3'){const kf=(k,n,f)=>{const sg=k<0?' − ':(f?'':' + '),m=Math.abs(k);return (f&&k<0?'−':sg)+(m===1?'':m+'·')+igVn(n)};return _`Die Flamme deiner Laterne flackert: Durch Ritzen im Fels zieht Luft. Du zeichnest die drei Luftzüge als Vektoren ${igVn('a')}, ${igVn('b')} und ${igVn('c')} in deine Karte, mit ihren Schatten am Boden. Daraus schliesst du: Ins Freie geht es in Richtung ${kf(st.K[0],'a',true)+kf(st.K[1],'b')+kf(st.K[2],'c')}. Drei Schächte führen von hier weiter. Welcher ist der richtige?`}
  if(st.art==='laenge3'){const nm=['u','v','w'];return _`Drei Schächte führen weiter: ${st.vs.map((v,i)=>igVec(nm[i],v)).join(', ')}. Die Lotion in deiner Laterne geht zur Neige: Das Licht reicht nur noch für einen Schacht, der kürzer als 5 ist. Wie lang ist dieser Schacht? (auf zwei Dezimalen)`}
  if(st.art==='teilung3')return _`Vor dir ist ein Gang eingestürzt. Du trägst seine beiden Enden in deine Karte ein: ${P3('U',st.U)} und ${P3('W',st.W)}. Nach zwei Dritteln des Weges von U nach W spürst du einen Luftzug: Dort ist ein Loch in der Decke. Mit welchem Vektor gelangst du von ${von} zu diesem Loch?`;
  if(st.art==='kolli3')return _`Ein dünner Lichtstrahl fällt durch eine Ritze. Du hältst auf deiner Karte zwei Punkte fest, durch die er geht: ${P3('K',st.K)} und ${P3('L',st.L)}. Er läuft geradeaus weiter, bis er die Wand ${st.ax===0?'x':'y'} = ${igN(st.c)} trifft. Dort entdeckst du den nächsten Durchgang. Mit welchem Vektor gelangst du von ${von} dorthin?`;
  if(st.art==='basis')return _`Eine alte Gittertür der Mönche versperrt dir den Weg. Ihr Zahlenschloss hat drei Räder r, s, t. Durch das Gitter siehst du die Kammer ${igLbl(st.to)} und trägst den Gang dorthin in deine Karte ein: ${igVec('v',st.v)}. In den Rahmen geritzt sind die Vektoren ${igVec('a',st.ba)}, ${igVec('b',st.bb)}, ${igVec('c',st.bc)} und der Satz: «Dein Weg ist r·${igVn('a')} + s·${igVn('b')} + t·${igVn('c')}.» Stelle das Schloss ein.`;
  if(st.art==='bedingung3'){const b=st.bd,T=b.T,kante=_`Du vergleichst deine Karte mit der Lage der Kirche: Ihr Boden liegt direkt über dir. Die Grabplatte T liegt auf der Kante zwischen der Wand y = ${igN(T[1])} und der Decke z = ${igN(T[2])}.`;
    if(b.art===0)return kante+' '+_`Durch zwei Ritzen ${P3('M',b.F)} und ${P3('N',b.G)} fällt Licht. T ist von M und N gleich weit entfernt. Mit welchem Vektor gelangst du von ${von} zur Grabplatte T?`;
    if(b.art===1)return kante+' '+_`T ist genau ${b.r} Einheiten von der Ritze ${P3('M',b.F)} entfernt, und zwar ${b.gross?_`auf der Seite mit dem grösseren x-Wert`:_`auf der Seite mit dem kleineren x-Wert`}. Mit welchem Vektor gelangst du von ${von} zur Grabplatte T?`;
    return _`Du vergleichst deine Karte mit der Lage der Kirche: Ihr Boden liegt direkt über dir. Du markierst zwei Ritzen, durch die Licht fällt: ${P3('M',b.F)} und ${P3('N',b.G)}. Für die Grabplatte T gilt ${igVn('TM')} = 2·${igVn('TN')}. Mit welchem Vektor gelangst du von ${von} zur Grabplatte T?`}
  return ''}
// Freiraum in 3D: Kammern und geneigte Gänge, als Gitter vorberechnet (6 je Einheit)
function igFrei3A(x,y,z){const ends=new Set();for(const [a,b] of IG_SEG){ends.add(a);ends.add(b)}
  for(const n of ends){const p=IG_N[n],dz=z-p[2];if(dz>=-.02&&dz<=1&&(x-p[0])**2+(y-p[1])**2<.5)return true}
  for(const [a,b] of IG_SEG){const A=IG_N[a],B=IG_N[b],dx=B[0]-A[0],dy=B[1]-A[1],L=dx*dx+dy*dy,u=((x-A[0])*dx+(y-A[1])*dy)/L;if(u<0||u>1)continue;const qx=A[0]+u*dx,qy=A[1]+u*dy,qz=A[2]+u*(B[2]-A[2]),dz=z-qz;if(dz>=-.02&&dz<=.9&&(x-qx)**2+(y-qy)**2<.17)return true}
  return false}
function igFrei3(x,y,z){if(igFrei3.k!==IG_N){const G=new Uint8Array(84*84*54);for(let k=0;k<54;k++)for(let j=0;j<84;j++)for(let i=0;i<84;i++)G[(k*84+j)*84+i]=igFrei3A((i+.5)/6-7,(j+.5)/6-7,(k+.5)/6-1)?1:0;igFrei3.G=G;igFrei3.k=IG_N}
  const i=Math.floor((x+7)*6),j=Math.floor((y+7)*6),k=Math.floor((z+1)*6);return i>=0&&j>=0&&k>=0&&i<84&&j<84&&k<54&&igFrei3.G[(k*84+j)*84+i]===1}
// Ich-Perspektive in 3D
function igEP3(t,s,st,pos,besucht){if(bg.width!==960){bg.width=960;bg.height=540}
  const VW=210,VH=189,tf=Math.tan(.6);igFrei3(0,0,0);if(GI.yaw===undefined)GI.yaw=0;igEPdreh();
  let pz=0;if(!GI.anim&&GI.blick!=null&&st){const v=igV(st.at,st.to),hl=Math.hypot(v[0],v[1]);pz=Math.atan2(v[2],hl)*.6}if(GI.anim){const a=GI.anim.a,b=GI.anim.b,hl=Math.hypot(b[0]-a[0],b[1]-a[1]);if(hl>.01)pz=Math.atan2(b[2]-a[2],hl)*.7}GI.pitch=(GI.pitch||0)+(pz-(GI.pitch||0))*.15;
  const yaw=GI.yaw,pit=GI.pitch,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),fw=[cy*cp,sy*cp,sp],rt=[sy,-cy,0],up=[-cy*sp,-sy*sp,cp];
  const eye=[pos[0],pos[1],pos[2]+.5],tm=performance.now()/1000,flk=.88+.08*Math.sin(tm*7.3)+.05*Math.sin(tm*13.1),LAV=!!s.irrNachgef,vio=LAV?.35:0;
  const LT=(s.irrLicht&&IG_N.T)?IG_N.T:null;
  const licht=(x,y,z,d)=>{let l=Math.max(0,1-d/(3.9*flk));l=l*l*(3-2*l)*flk*.82;if(LT){const e=Math.hypot(x-LT[0],y-LT[1]);if(e<1.6)l=Math.max(l,.9*(1-e/1.6)**2)}return Math.max(.012,l)};
  const c=SCN.irrgang.ep3||(SCN.irrgang.ep3=document.createElement('canvas'));if(c.width!==VW||c.height!==VH){c.width=VW;c.height=VH}const x2=c.getContext('2d'),im=SCN.irrgang.ep3i||(SCN.irrgang.ep3i=x2.createImageData(VW,VH)),D=im.data;
  for(let py=0;py<VH;py++)for(let px=0;px<VW;px++){const ox=(px/VW-.5)*2*tf,oy=(.5-py/VH)*2*tf*VH/VW;let dx=fw[0]+rt[0]*ox+up[0]*oy,dy=fw[1]+rt[1]*ox+up[1]*oy,dz=fw[2]+rt[2]*ox+up[2]*oy;const n=Math.hypot(dx,dy,dz);dx/=n;dy/=n;dz/=n;
    let tt=.05,hit=false;for(;tt<7.5;tt+=.045){if(!igFrei3(eye[0]+dx*tt,eye[1]+dy*tt,eye[2]+dz*tt)){hit=true;break}}
    const i=(py*VW+px)*4;if(!hit){D[i]=4;D[i+1]=3;D[i+2]=3;D[i+3]=255;continue}
    let lo=tt-.045,hi=tt;for(let k=0;k<5;k++){const m=(lo+hi)/2;if(igFrei3(eye[0]+dx*m,eye[1]+dy*m,eye[2]+dz*m))lo=m;else hi=m}
    const hx=eye[0]+dx*hi,hy=eye[1]+dy*hi,hz=eye[2]+dz*hi,fx0=eye[0]+dx*lo,fy0=eye[1]+dy*lo,horiz=!igFrei3(fx0,fy0,hz),L=licht(hx,hy,hz,hi);let col;
    if(horiz&&dz<0){col=igBoden(hx,hy,hi,1,false,t);const nose=[[.17,0],[-.17,0],[0,.17],[0,-.17]].some(([a,b])=>igFrei3(hx+a,hy+b,hz-.08));if(nose){const k=igKorn(hx,hy);col=[150*k,138*k,118*k];const ex=Math.min(((hx*6)%1+1)%1,1-((hx*6)%1+1)%1,((hy*6)%1+1)%1,1-((hy*6)%1+1)%1);if(ex<.12)col=[176,164,140]}}
    else if(horiz){const n=igTexAt(igTexBoden(),hi<1.6?1:hi<3?2:3,hx/4+.37,hy/4+.61);col=[n[0]*.6,n[1]*.58,n[2]*.56]}
    else{const lv=hi<1.4?0:hi<2.8?1:hi<4.5?2:3,stufe=igFrei3(hx+dx*.04,hy+dy*.04,hz+.17)&&!igFrei3(hx+dx*.04,hy+dy*.04,hz);
      if(stufe){const fv=((hz*6)%1+1)%1,k=igKorn((hx*1.31+hy*1.73)*.5,hz*.5);col=[128*k,116*k,98*k];if(fv>.82)col=[164,150,126];else if(fv<.14)col=[70,62,52]}
      else{col=igTexAt(igTexWand(),lv,(hx*1.31+hy*1.73)/2,((hz%1)+1)%1*.999);col=[col[0]*1.04+4,col[1]*1.0+1,col[2]*.92];if(lv<3)col=igLoculi((hx*1.31+hy*1.73)/1.1,((hz%1)+1)%1,col,hi)}}
    if(LT&&horiz&&dz>0&&Math.hypot(hx-LT[0],hy-LT[1])<.16)col=[255,244,214];
    let o=igTon(col,L,px,py);if(LT){const wx=LT[0]-eye[0],wy=LT[1]-eye[1],d2=dx*dx+dy*dy;if(d2>1e-6){const ts=(wx*dx+wy*dy)/d2;if(ts>0&&ts<hi){const ds=Math.hypot(wx-dx*ts,wy-dy*ts);if(ds<.2){const zz=eye[2]+dz*ts,kk=(1-ds/.2)*Math.min(1,Math.max(0,(zz-LT[2]+.6)/1.2))*.55;o=[o[0]+(255-o[0])*kk,o[1]+(240-o[1])*kk,o[2]+(205-o[2])*kk]}}}}if(vio){const w=vio*.55;o=[o[0]*(1-.1*w)+30*w*L,o[1]*(1-.16*w)+18*w*L,o[2]*(1+.2*w)+40*w*L]}D[i]=o[0];D[i+1]=o[1];D[i+2]=o[2];D[i+3]=255}
  x2.putImageData(im,0,0);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#120e0c';g.fillRect(0,0,960,540);const hk=GI.hack?Math.max(0,1-(performance.now()-GI.hack)/1800):0;g.drawImage(c,0,0,VW,VH,(GI.wackel>0?Math.sin(t*3)*6:0)+(hk?Math.sin(performance.now()/30)*6*hk:0),hk?Math.cos(performance.now()/27)*4*hk:0,600,540);
  {const gx=236*2.1,gy=200*2.1,gr=g.createRadialGradient(gx,gy,10,gx,gy,330),c1=LAV?'200,160,255':'255,190,100';gr.addColorStop(0,`rgba(${c1},${(.13*flk).toFixed(3)})`);gr.addColorStop(1,`rgba(${c1},0)`);g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,600,540);g.globalCompositeOperation='source-over'}
  igArmLaterne(t,GI.anim&&performance.now()>GI.anim.t0,flk,1);g.setTransform(3,0,0,3,0,0);
  // Höhenanzeige
  g.fillStyle='rgba(18,14,12,.85)';g.fillRect(6,148,36,13);g.strokeStyle='#c8a46e';g.lineWidth=.6;g.strokeRect(6,148,36,13);g.fillStyle='#c8d8ff';g.font='italic 8px "STIX Two Text",serif';g.fillText('z = '+igN(Math.round(pos[2]*10)/10),11,157.5);igDrehPfeile();
  // Staub löst sich langsam auf; die Uhr läuft erst ab dem ersten gezeichneten Bild und überspringt Ladepausen
  if(IGSTAUB){const n=performance.now();if(IGSTAUBL)IGSTAUBT+=Math.min(.1,(n-IGSTAUBL)/1000);IGSTAUBL=n;const u=Math.max(0,(IGSTAUBT-.4)/(IGSTAUBD-.4)),a=1-u*u*(3-2*u);if(u>=1)IGSTAUB=0;else igStaubDecke(a,4.3+IGSTAUBT);g.setTransform(3,0,0,3,0,0)}
  igEP3karte(t,s,st,pos,besucht,yaw);igKartenRahmen()}
// Karte in Kavalierperspektive: x schräg nach vorne, y nach rechts, z nach oben
function igEP3karte(t,s,st,pos,besucht,yaw){IGLB=[];g.setTransform(1,0,0,1,0,0);const X0=600,BW=360;g.fillStyle='#ead9b0';g.fillRect(X0,0,BW,540);g.fillStyle='#6a4424';g.fillRect(X0,0,6,540);
  g.fillStyle='#4a3018';g.font='bold 26px "STIX Two Text",serif';g.fillText(_`Deine Karte`+' · '+_`Ebene 2`,X0+24,40);
  const k=.5*Math.SQRT1_2,pr=(x,y,z)=>[y-x*k,-z+x*k],pts=[[0,0,0],pos];for(const kk of besucht)if(IG_N[kk])pts.push(IG_N[kk]);
  if(st){pts.push(IG_N[st.at]);if(st.KP)st.KP.forEach(([a,b])=>pts.push(a,b,[a[0],a[1],0],[b[0],b[1],0]));if(st.opt)st.opt.forEach(v=>pts.push(IG_N[st.at].map((q,j)=>q+v[j])));for(const q of [st.U,st.W,st.K,st.L,st.bd&&st.bd.F,st.bd&&st.bd.G])if(q)pts.push(q,[q[0],q[1],0]);if(st.art==='ablesen3')pts.push(IG_N[st.to])}
  const P2=pts.map(q=>pr(...q)),bx0=Math.min(...P2.map(q=>q[0]))-1.2,bx1=Math.max(...P2.map(q=>q[0]))+2.6,by0=Math.min(...P2.map(q=>q[1]))-1.4,by1=Math.max(...P2.map(q=>q[1]))+1,
    sc=Math.max(14,Math.min(36,300/(bx1-bx0),390/(by1-by0))),ox=X0+180-(bx0+bx1)/2*sc,oy=290-(by0+by1)/2*sc,M=(x,y,z)=>[ox+y*sc-x*sc*k,oy-z*sc+x*sc*k];
  g.save();g.beginPath();g.rect(X0+8,60,BW-14,440);g.clip();
  g.strokeStyle='rgba(150,120,80,.35)';g.lineWidth=1;g.beginPath();for(let v=-6;v<=6;v++){g.moveTo(...M(v,-6,0));g.lineTo(...M(v,6,0));g.moveTo(...M(-6,v,0));g.lineTo(...M(6,v,0))}g.stroke();
  const pfeil=(a,b,col,w,dash)=>{const [x0,y0]=M(...a),[x1,y1]=M(...b),an=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<2)return;g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1-Math.cos(an)*w*2.5,y1-Math.sin(an)*w*2.5);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-Math.cos(an-.42)*w*4.5,y1-Math.sin(an-.42)*w*4.5);g.lineTo(x1-Math.cos(an+.42)*w*4.5,y1-Math.sin(an+.42)*w*4.5);g.fill()};
  pfeil([0,0,0],[7.5,0,0],'#b0402e',2);pfeil([0,0,0],[0,7,0],'#3d8a44',2);pfeil([0,0,0],[0,0,7],'#2f5aa8',2);  // Achsen mit Strichen und Zahlen; Achsennamen bleiben auf der Karte, auch wenn die Achse über den Rand läuft
  {const cl=(p,lo,hi)=>Math.max(lo,Math.min(hi,p)),edge=(a,b)=>{const [x0,y0]=M(...a),[x1,y1]=M(...b);let f=1;for(let i=0;i<40;i++){const x=x0+(x1-x0)*f,y=y0+(y1-y0)*f;if(x>X0+24&&x<X0+334&&y>76&&y<486)break;f-=.025}return[x0+(x1-x0)*f,y0+(y1-y0)*f]};
   g.font='13px "STIX Two Text",serif';g.lineWidth=1.5;
   for(let v=-6;v<=6;v++){if(!v)continue;for(const [ax,col] of [[0,'#b0402e'],[1,'#3d8a44']]){const p=[0,0,0];p[ax]=v;const [qx,qy]=M(...p);g.strokeStyle=col;g.beginPath();g.moveTo(qx,qy-4);g.lineTo(qx,qy+4);g.stroke();if(v%2===0){g.fillStyle=col;const tx=igN(v),w=g.measureText(tx).width;ax===0?g.fillText(tx,qx+6,qy+14):g.fillText(tx,qx-w/2,qy+17)}}}
   for(let v=1;v<=6;v++){const [qx,qy]=M(0,0,v);g.strokeStyle='#2f5aa8';g.beginPath();g.moveTo(qx-4,qy);g.lineTo(qx+4,qy);g.stroke();g.fillStyle='#2f5aa8';g.fillText(igN(v),qx-16,qy+4)}
   g.font='italic 21px "STIX Two Text",serif';g.fillStyle='#b0402e';g.fillText('x',...edge([0,0,0],[8,0,0]));g.fillStyle='#3d8a44';{const [a,b]=edge([0,0,0],[0,7.6,0]);g.fillText('y',a-4,b-8)}g.fillStyle='#2f5aa8';{const [a,b]=edge([0,0,0],[0,0,7.4]);g.fillText('z',a+6,b+4)}}
  // Gänge, Lote, Kammern
  igPfad(M);g.lineCap='round';g.lineWidth=2.5;
  if(s.irr<IG_STEPS.length){g.setLineDash([3,4]);g.strokeStyle='rgba(122,82,48,.45)';g.beginPath();for(const [i] of st.show){if(GI.known.has(i))continue;const [a,b]=IG_SEG[i],A=IG_N[a],B=IG_N[b],L=Math.hypot(B[0]-A[0],B[1]-A[1],B[2]-A[2]),e=A.map((v,j)=>v+(B[j]-v)/L*1.1);g.moveTo(...M(...A));g.lineTo(...M(...e))}g.stroke()}g.setLineDash([]);g.lineCap='butt';
  for(const kk of besucht){const p=IG_N[kk];if(!p)continue;const [qx,qy]=M(...p),[bx,by]=M(p[0],p[1],0);g.strokeStyle='rgba(90,60,30,.6)';g.lineWidth=1.5;g.setLineDash([5,4]);g.beginPath();g.moveTo(qx,qy);g.lineTo(bx,by);g.stroke();g.setLineDash([]);g.beginPath();g.ellipse(bx,by,5,2.5,0,0,Math.PI*2);g.stroke();igKnoten(qx,qy)}
  // Hilfen je Aufgabe: Lote, Schatten, Punkte
  const lot=(p,col)=>{const [qx,qy]=M(...p),[bx,by]=M(p[0],p[1],0);g.strokeStyle=col||'rgba(90,60,30,.6)';g.lineWidth=1.3;g.setLineDash([4,4]);g.beginPath();g.moveTo(qx,qy);g.lineTo(bx,by);g.stroke();g.setLineDash([]);{const n=Math.round(Math.abs(p[2])),sg=Math.sign(p[2]);g.strokeStyle='rgba(47,90,168,.85)';g.lineWidth=1.6;g.beginPath();for(let k=1;k<=n;k++){const [tx,ty]=M(p[0],p[1],sg*k);g.moveTo(tx-5,ty);g.lineTo(tx+5,ty)}g.stroke();g.strokeStyle=col||'rgba(90,60,30,.6)';g.lineWidth=1.3}g.beginPath();g.ellipse(bx,by,4,2,0,0,Math.PI*2);g.stroke()};
  const pfeil3=(a,b,col)=>{pfeil([a[0],a[1],0],[b[0],b[1],0],'rgba(90,70,50,.35)',2);lot(a,col);lot(b,col);pfeil(a,b,col,3)};
  const punkt3=(n,p,col)=>{lot(p);const [qx,qy]=M(...p);g.fillStyle=col;g.beginPath();g.arc(qx,qy,5,0,Math.PI*2);g.fill();g.font='italic 15px "STIX Two Text",serif';igLabel(`${n}(${igN(p[0])}; ${igN(p[1])}; ${igN(p[2])})`,qx,qy,col,'italic 15px "STIX Two Text",serif')};
  const KF3=['#c0392b','#2e7d3a','#2a5aa8'],ruhig=st&&!GI.arrow&&!GI.anim;
  if(ruhig&&st.art==='ablesen3'&&s.irr===0)pfeil3(IG_N[st.at],IG_N[st.to],'#2b2b2b');
  if(ruhig&&st.art==='kombiG3'){st.KP.forEach(([p,q],i)=>{pfeil3(p,q,KF3[i]);const [mx,my]=M((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);g.fillStyle=KF3[i];g.font='bold italic 20px "STIX Two Text",serif';g.fillText('abc'[i],mx+8,my-6);g.fillRect(mx+8,my-23,10,1.5);g.beginPath();g.moveTo(mx+21,my-22.3);g.lineTo(mx+16,my-25.5);g.lineTo(mx+16,my-19);g.fill()});
    st.opt.forEach((v,i)=>{const A=IG_N[st.at],L=Math.hypot(...v),u=v.map(q=>q/L),lo=[-6.5,-6.5,-.3],hi=[6.5,6.5,7],tm=Math.min(6,...u.map((q,j)=>q>0?(hi[j]-A[j])/q:q<0?(lo[j]-A[j])/q:99)),[ax,ay]=M(A[0]+u[0]*1,A[1]+u[1]*1,A[2]+u[2]*1),[qx,qy]=M(A[0]+u[0]*tm,A[1]+u[1]*tm,A[2]+u[2]*tm);g.strokeStyle='#3a2410';g.lineWidth=2;g.setLineDash([4,4]);g.beginPath();g.moveTo(ax,ay);g.lineTo(qx,qy);g.stroke();g.setLineDash([]);g.fillStyle='#3a2410';g.beginPath();g.arc(qx,qy,11,0,Math.PI*2);g.fill();g.fillStyle='#ead9b0';g.font='bold 16px "STIX Two Text",serif';g.fillText(String(i+1),qx-4,qy+6)})}
  if(ruhig&&st.art==='teilung3'){const [a1,b1]=[M(...st.U),M(...st.W)];g.strokeStyle='rgba(120,80,40,.7)';g.lineWidth=5;g.setLineDash([3,5]);g.beginPath();g.moveTo(...a1);g.lineTo(...b1);g.stroke();g.setLineDash([]);punkt3('U',st.U,'#6a3a20');punkt3('W',st.W,'#6a3a20')}
  if(ruhig&&st.art==='kolli3'){const K=st.K,L=st.L,e=[L[0]+(L[0]-K[0])*.6,L[1]+(L[1]-K[1])*.6,L[2]+(L[2]-K[2])*.6];g.strokeStyle='rgba(200,150,40,.8)';g.lineWidth=2;g.setLineDash([6,4]);g.beginPath();g.moveTo(...M(...K));g.lineTo(...M(...e));g.stroke();g.setLineDash([]);punkt3('K',K,'#9a6a10');punkt3('L',L,'#9a6a10')}
  if(ruhig&&st.art==='bedingung3'){const b=st.bd;if(b.art<2){g.strokeStyle='rgba(60,60,120,.55)';g.lineWidth=2;g.setLineDash([8,5]);g.beginPath();g.moveTo(...M(-6,b.T[1],b.T[2]));g.lineTo(...M(6,b.T[1],b.T[2]));g.stroke();g.setLineDash([])}punkt3('M',b.F,'#7a3a8a');if(b.G)punkt3('N',b.G,'#7a3a8a')}
  if(GI.arrow){const [a,b]=GI.arrow,el=(performance.now()-(GI.arrow.t0||0))/600;if(GI.arrow.zer&&st&&st.art==='kombiG3'){let p=a.slice();for(let i=0;i<3;i++){const q=p.map((x,j)=>x+st.K[i]*st.V[i][j]),f=Math.min(1,el-i);if(f>0)pfeil(p,p.map((x,j)=>x+(q[j]-x)*f),KF3[i],3,[7,6]);p=q}if(el>3)pfeil(a,b,'#c99a1e',4)}else if(GI.arrow.zer){const p1=[b[0],a[1],a[2]],p2=[b[0],b[1],a[2]],gl=(u,v,f)=>u.map((q,j)=>q+(v[j]-q)*f);if(el>0)pfeil(a,gl(a,p1,Math.min(1,el)),'#d0503c',3,[7,6]);if(el>1)pfeil(p1,gl(p1,p2,Math.min(1,el-1)),'#3d8a44',3,[7,6]);if(el>2)pfeil(p2,gl(p2,b,Math.min(1,el-2)),'#2f5aa8',3,[7,6]);if(el>3)pfeil(a,b,'#c99a1e',4)}else pfeil(a,b,'#c0392b',4)}
  for(const kk of besucht){const p=IG_N[kk];if(!p)continue;const [qx,qy]=M(...p),nm=igLbl(kk),tx=st&&kk===st.at?`${nm}${kk==='S'?' ':''}(${igN(p[0])}; ${igN(p[1])}; ${igN(p[2])})`:nm;igLabel(tx,qx,qy,'#3a2410','italic 15px "STIX Two Text",serif')}igLabelsDraw(X0+18,X0+342,60,520,[M(...pos)]);
  {const [qx,qy]=M(...pos),[hx,hy]=M(pos[0]+Math.cos(yaw)*1.4,pos[1]+Math.sin(yaw)*1.4,pos[2]);g.strokeStyle='#c0392b';g.lineWidth=3;g.beginPath();g.moveTo(qx,qy);g.lineTo(hx,hy);g.stroke();g.fillStyle='#c0392b';g.beginPath();g.arc(qx,qy,6,0,Math.PI*2);g.fill();g.strokeStyle='#fff3dc';g.lineWidth=2;g.stroke()}
  g.restore();}
// Zahlenschloss prüfen
function igPruefenB(r){const s=igS(),st=IG_STEPS[s.irr];if(!st||GI.anim)return;const ok=r.every((x,i)=>Math.abs(x-st.rst[i])<1e-9);
  if(ok){$('igRes').innerHTML=_`<p class="verdict ok">Klick! Das Schloss springt auf.</p>`;igPruefen(st.v.slice())}
  else{$('igRes').innerHTML=_`<p class="verdict no">Das Schloss klemmt.</p>`;const w=[0,1,2].map(i=>r[0]*st.ba[i]+r[1]*st.bb[i]+r[2]*st.bc[i]);igPruefen(w.every(isFinite)?w:[1,1,0],true)}}

// Loculi wie in den Katakomben: zwei Reihen Grabnischen in der Tuffwand, manche offen mit Knochen, manche verschlossen
function igLoculi(u,v,base,d){const cell=Math.floor(u),fu=u-cell,row=v<.47?0:1,v0=row?.58:.2,v1=row?.76:.38;if(v<v0-.03||v>v1+.03)return base;const id=hsh(cell*3+row,Math.floor(u*.13)+17),w0=.22,w1=.78;
  if(fu<w0-.04||fu>w1+.04)return base;const inn=fu>w0&&fu<w1&&v>v0&&v<v1;
  if(!inn){const top=v>v1;return top?[base[0]*.55,base[1]*.55,base[2]*.55]:[base[0]*1.18,base[1]*1.16,base[2]*1.12]}
  const nu=(fu-w0)/(w1-w0),nv=(v-v0)/(v1-v0);
  if(id<.15){let c=[118,110,94];if(Math.abs(nv-.45)<.06&&nu>.3&&nu<.7)c=[96,66,54];if(nu<.05||nu>.95||nv<.08||nv>.92)c=[92,84,70];return c}
  const dep=Math.min(nu,1-nu,nv)*2.2;let c=[38+dep*30,30+dep*24,24+dep*18];if(nv>.92)c=[c[0]*.6,c[1]*.6,c[2]*.6];
  if(id>.72&&nv<.45){const sk=Math.hypot((nu-.3)*2.2,(nv-.25)*3)<.28;if(sk)c=nv>.2&&Math.abs(nu-.26)<.03?[40,32,26]:[200,188,160];else if(nv<.14&&nu>.4&&nu<.85)c=[184,172,146]}
  return c}
