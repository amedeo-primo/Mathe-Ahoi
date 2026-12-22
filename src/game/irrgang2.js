// Irrgang, Ebene 2: Katakomben unter der Kapelle. Länge, Mittelpunkt, Kollinearität, Teilpunkt, Punkt mit Bedingungen.
function igGen2(seed){const R=igRng(seed),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],nz=(lo,hi)=>{let v;do v=[ri(lo,hi),ri(lo,hi)];while(!v[0]||!v[1]);return v};
  const inB=p=>Math.abs(p[0])<=8&&Math.abs(p[1])<=8,add=(p,v,k)=>[p[0]+(k||1)*v[0],p[1]+(k||1)*v[1],0],sub=(p,q)=>[p[0]-q[0],p[1]-q[1]],lang=v=>v[0]!==0&&v[1]!==0&&Math.abs(v[0])+Math.abs(v[1])>=3&&Math.abs(v[0])<=6&&Math.abs(v[1])<=6,len=v=>Math.hypot(v[0],v[1]);
  const segD=(p,q,r,t)=>{let m=1e9;for(let k=0;k<=16;k++){const u=k/16,x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u;for(let j=0;j<=16;j++){const w=j/16;m=Math.min(m,Math.hypot(r[0]+(t[0]-r[0])*w-x,r[1]+(t[1]-r[1])*w-y))}}return m};
  for(let tries=0;tries<6000;tries++){const N={S:[ri(2,6)*pick([1,-1]),ri(2,6)*pick([1,-1]),0]};
    // 1: Länge, nur ein Gang ist kürzer als 6
    const v0=nz(-4,4);if(!lang(v0)||len(v0)>=5.6||(v0[0]<=0&&v0[1]<=0))continue;N.A=add(N.S,v0);if(!inB(N.A))continue;
    const lg=[];for(let k=0;k<40&&lg.length<2;k++){const d=nz(-7,7);if(d[0]<=0&&d[1]<=0)continue;const L=len(d);if(L<6.5||L>8.6)continue;const e=add(N.S,d);if(!inB(e))continue;lg.push(d)}if(lg.length<2)continue;N.L1=add(N.S,lg[0]);N.L2=add(N.S,lg[1]);
    // 2: Mittelpunkt zwischen zwei Fackeln
    const v1=nz(-6,6);if(!lang(v1))continue;N.B=add(N.A,v1);if(!inB(N.B))continue;const h=nz(-4,4);if(Math.abs(h[0])+Math.abs(h[1])<3)continue;const F1=add(N.B,h),F2=add(N.B,h,-1);
    // 3: Kollinear: Gerade durch K1 und K2, Tür T mit gegebenem x
    const v2=nz(-6,6);if(!lang(v2))continue;N.C=add(N.B,v2);if(!inB(N.C))continue;const d3=nz(-3,3),k3=ri(2,3),K1=add(N.C,d3,-k3),K2=add(K1,d3);if(![K1,K2].every(p=>Math.abs(p[0])<=12&&Math.abs(p[1])<=12))continue;
    // 4: Teilpunkt bei 2/3 von U nach W
    const v3=nz(-6,6);if(!lang(v3))continue;N.D=add(N.C,v3);if(!inB(N.D))continue;const e4=nz(-3,3),U=add(N.D,e4,-2),W=add(U,e4,3);
    // 5: Punkt mit Bedingungen (drei Arten)
    const v4=nz(-6,6);if(!lang(v4))continue;N.E=add(N.D,v4);if(!inB(N.E))continue;const art5=ri(0,2);let b5;
    if(art5===0){const p=nz(-4,4);if(Math.abs(p[0])===Math.abs(p[1]))continue;b5={F:add(N.E,p),G:[N.E[0]+p[1],N.E[1]+p[0],0],c:N.E[1]};if(b5.F[0]===b5.G[0])continue}
    else if(art5===1){const sx=pick([1,-1]),sy=pick([1,-1]),[a,b]=pick([[4,3],[3,4]]);b5={F:[N.E[0]-sx*a,N.E[1]-sy*b,0],c:N.E[1],r:5,rechts:sx>0}}
    else{const r=nz(-3,3);b5={F:add(N.E,r,2),G:add(N.E,r)}}
    const keys=Object.keys(N);let ok=true;for(let i=0;i<keys.length&&ok;i++)for(let j=i+1;j<keys.length;j++)if(len(sub(N[keys[i]],N[keys[j]]))<3){ok=false;break}if(!ok)continue;
    const route=[['S','A'],['A','B'],['B','C'],['C','D'],['D','E']];const SEG=route.slice();SEG.push(['S','L1'],['S','L2']);
    for(let i=0;i<SEG.length&&ok;i++)for(let j=i+1;j<SEG.length;j++){const [a,b]=SEG[i],[c,d]=SEG[j];if(a===c||a===d||b===c||b===d)continue;if(segD(N[a],N[b],N[c],N[d])<1.7){ok=false;break}}if(!ok)continue;
    let nd=0;for(const [von] of route.slice(1)){for(let k=0;k<2;k++){let got=false;for(let t2=0;t2<40&&!got;t2++){const d=nz(-5,5);if(!lang(d))continue;const e=add(N[von],d);if(!inB(e))continue;if(Object.values(N).some(pp=>len(sub(pp,e))<2.6))continue;
        let ok2=true;for(const sg of SEG){if(sg[0]===von||sg[1]===von){const o=sg[0]===von?N[sg[1]]:N[sg[0]],w=sub(o,N[von]);if(Math.abs(Math.atan2(d[1],d[0])-Math.atan2(w[1],w[0]))<.75){ok2=false;break}continue}if(segD(N[sg[0]],N[sg[1]],N[von],e)<1.7){ok2=false;break}}
        if(!ok2)continue;const nm='X'+(nd++);N[nm]=e;SEG.push([von,nm]);got=true}}}
    const show=von=>SEG.map((sg,i)=>[i,sg]).filter(([i,sg])=>sg[0]===von).map(([i])=>[i,'stumpf']);
    IG_N=N;IG_SEG=SEG;IG_SEE=null;
    IG_STEPS=[{at:'S',to:'A',art:'laenge',show:show('S'),dim:2,vs:[v0,lg[0],lg[1]].map(v=>v.slice()).sort(()=>R()-.5)},
      {at:'A',to:'B',art:'mitte',show:show('A'),dim:2,F1,F2},
      {at:'B',to:'C',art:'kollinear',show:show('B'),dim:2,K1,K2},
      {at:'C',to:'D',art:'teilung',show:show('C'),dim:2,U,W},
      {at:'D',to:'E',art:'bedingung',show:show('D'),dim:2,b5,art5}];
    return true}
  return false}
// Texte der Ebene 2
function igText2(st,pt){const P2=(n,p)=>`<b>${n}(${igN(p[0])}; ${igN(p[1])})</b>`;
  if(st.art==='laenge'){const nm=['u','v','w'];return _`Drei Gänge führen aus der Treppenkammer. Auf einer Steintafel stehen ihre Vektoren: ${st.vs.map((v,i)=>igVec(nm[i],v)).join(', ')}. Elias' Notiz: «Die Luft in der Laterne reicht nur für einen Gang, der kürzer als 6 ist.» Wie lang ist dieser Gang? (auf zwei Dezimalen)`}
  if(st.art==='mitte')return _`Zwei Fackeln hängen an den Wänden: ${P2('F',st.F1)} und ${P2('G',st.F2)}. Genau in der Mitte zwischen ihnen hängt ein alter Schlüssel. Mit welchem Vektor gelangst du von ${P2(st.at,IG_N[st.at])} zum Schlüssel?`;
  if(st.art==='kollinear')return _`Am Boden sind zwei Kreidekreuze ${P2('K',st.K1)} und ${P2('L',st.K2)}. Elias: «Der Gang durch K und L führt geradeaus weiter bis zur Tür T in der Wand x = ${igN(IG_N[st.to][0])}.» Mit welchem Vektor gelangst du von ${P2(st.at,IG_N[st.at])} zur Tür T?`;
  if(st.art==='teilung')return _`Der Gang von ${P2('U',st.U)} nach ${P2('W',st.W)} ist eingestürzt. Elias: «Nach zwei Dritteln des Weges von U nach W ist ein Loch in der Decke, dort komme ich hinauf.» Mit welchem Vektor gelangst du von ${P2(st.at,IG_N[st.at])} zu diesem Spalt?`;
  if(st.art==='bedingung'){const b=st.b5,von=P2(st.at,IG_N[st.at]);
    if(st.art5===0)return _`Die Ausgangstür T liegt in der Wand y = ${igN(b.c)}. Elias: «T ist von den Grabplatten ${P2('F',b.F)} und ${P2('G',b.G)} gleich weit entfernt.» Mit welchem Vektor gelangst du von ${von} zur Tür T?`;
    if(st.art5===1)return _`Die Ausgangstür T liegt in der Wand y = ${igN(b.c)}. Elias: «T ist genau ${b.r} Einheiten vom Grabstein ${P2('F',b.F)} entfernt, und zwar ${b.rechts?_`rechts davon (x > ${igN(b.F[0])})`:_`links davon (x < ${igN(b.F[0])})`}.» Mit welchem Vektor gelangst du von ${von} zur Tür T?`;
    return _`Elias: «Für die Ausgangstür T gilt ${igVn('TF')} = 2·${igVn('TG')}, mit ${P2('F',b.F)} und ${P2('G',b.G)}.» Mit welchem Vektor gelangst du von ${von} zur Tür T?`}
  return ''}
