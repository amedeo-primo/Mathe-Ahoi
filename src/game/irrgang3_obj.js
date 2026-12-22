// Irrgang, Ebene 3: wenige echte 3D-Gegenstände in den Kammern (Strahl gegen Grundkörper), damit man sich orientieren kann.
// A: erloschene Kerzen, K: Tonurne, L: Schädel mit Knochen, M: verfallene Statue eines Mönchs (Gang eingestürzt, kein Loch in der Decke), N: Beinhaus (Schädel an der Wand gestapelt, Holzkiste mit Schädeln)
const IG_OBJ_IN={A:'kerzen',K:'urne',L:'schaedel',M:'schutt',N:'beinhaus'};
function igObjWinkel(n,meide,min){const p=IG_N[n],D=(meide||[]).slice();for(const [a,b] of IG_SEG){if(a!==n&&b!==n)continue;const q=IG_N[a===n?b:a];D.push(Math.atan2(q[1]-p[1],q[0]-p[0]))}
  const c0=igObjWinkel.c||(igObjWinkel.c=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))));let best=null;for(let i=0;i<48;i++){const w=i*Math.PI/24,f=Math.min(...D.map(d=>c0(w,d)));if(!best||f>best[0]+1e-9)best=[f,w]}return best&&best[0]>=min?best[1]:null}
function igObjekte3(){if(igObjekte3.k===IG_N)return igObjekte3.o;const out=[];let sd=11;for(const k of 'AKLMN')sd=(sd*31+IG_N[k][0]*7+IG_N[k][1]*3+IG_N[k][2]+400)%99991;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const dreh=(w,kipp,roll)=>{const c=Math.cos(w),s=Math.sin(w),ck=Math.cos(kipp||0),sk=Math.sin(kipp||0),cr=Math.cos(roll||0),sr=Math.sin(roll||0),u=[c*ck,s*ck,sk],v=[-s,c,0],n=[-c*sk,-s*sk,ck];return[u,v.map((q,i)=>q*cr+n[i]*sr),n.map((q,i)=>q*cr-v[i]*sr)]};
  for(const n in IG_OBJ_IN){const art=IG_OBJ_IN[n],P=IG_N[n];if(!P)continue;const meide=[];
    if(n==='K')meide.push(igHaken().blick);if(n==='N'){const s5=IG_STEPS.find(q=>q.art==='kolli3');if(s5){const w=Math.atan2(s5.L[1]-s5.K[1],s5.L[0]-s5.K[0]);meide.push(w,w+Math.PI)}}
    const w=igObjWinkel(n,meide,n==='N'?.5:.62);if(w===null)continue;
    const r=art==='schutt'?.5:.49,C=[P[0]+Math.cos(w)*r,P[1]+Math.sin(w)*r,P[2]],aus=[Math.cos(w),Math.sin(w)],quer=[-aus[1],aus[0]],K=[],at=(q,a,z)=>[C[0]+quer[0]*q+aus[0]*a,C[1]+quer[1]*q+aus[1]*a,C[2]+z];
    const kiste=(c,ax,h,m)=>K.push({t:'box',c,ax,h,m,R:Math.hypot(...h)}),kap=(a,b,r1,m)=>K.push({t:'kap',a,b,r:r1,m,c:a.map((q,i)=>(q+b[i])/2),R:Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/2+r1}),keg=(c,z0,z1,r0,r1,m,innen)=>K.push({t:'keg',c:[c[0],c[1],(z0+z1)/2],z0,z1,r0,r1,m,innen,R:Math.hypot((z1-z0)/2,Math.max(r0,r1))}),ell=(c,ax,h,m)=>K.push({t:'ell',c,ax,h,m,R:Math.max(...h)});
    const B=dreh(w+Math.PI/2),bank=(z,q,a)=>{kiste(at(0,0,z/2-.02),B,[q-.03,a-.02,z/2-.02],'stein');kiste(at(0,0,z-.02),B,[q,a,.025],'platte')};
    if(art==='kerzen'){bank(.2,.23,.12);for(const [q,a,h,r1] of [[-.12,.02,.2,.036],[.01,-.035,.12,.04],[.12,.03,.075,.043]]){const c=at(q,a,0),z=C[2]+.205;keg(c,z,z+.012,r1*1.75,r1*1.5,'wachs');keg(c,z+.01,z+h,r1,r1*.93,'wachs');for(let i=0;i<3;i++){const f=w+Math.PI+(i-1)*1.05+rnd()*.5,x=c[0]+Math.cos(f)*r1*.95,y=c[1]+Math.sin(f)*r1*.95,l=h*(.25+.5*rnd());kap([x,y,z+h-.008],[x,y,z+h-l],.0085,'wachs')}kap([c[0],c[1],z+h],[c[0]+.006,c[1]+.004,z+h+.026],.0055,'docht')}}
    if(art==='urne'){bank(.16,.18,.14);const z=C[2]+.165,c=at(0,0,0),pr=[[0,.062],[.018,.056],[.03,.07],[.075,.104],[.12,.118],[.165,.108],[.205,.076],[.235,.05],[.262,.05],[.285,.072],[.298,.074]];for(let i=1;i<pr.length;i++)keg(c,z+pr[i-1][0],z+pr[i][0],pr[i-1][1],pr[i][1],'ton',i===pr.length-1);for(const sg of [1,-1]){const H=(q,h)=>[c[0]+quer[0]*q*sg,c[1]+quer[1]*q*sg,z+h];kap(H(.052,.25),H(.125,.24),.011,'ton');kap(H(.125,.24),H(.142,.2),.011,'ton');kap(H(.142,.2),H(.112,.145),.011,'ton')}
      kiste([at(.15,-.13,0)[0],at(.15,-.13,0)[1],C[2]+.012],dreh(w+.7,.12),[.045,.03,.008],'ton');kiste([at(-.17,-.14,0)[0],at(-.17,-.14,0)[1],C[2]+.012],dreh(w+2,-.1),[.03,.022,.008],'ton')}
    if(art==='schaedel'){bank(.2,.24,.13);const z=C[2]+.205,kn=(a,b)=>{kap(a,b,.0155,'knochen');const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d),e=[-d[1]/l*.017,d[0]/l*.017];for(const p of [a,b])for(const sg of [1,-1])kap([p[0]+e[0]*sg,p[1]+e[1]*sg,p[2]],[p[0]+e[0]*sg,p[1]+e[1]*sg,p[2]+.004],.021,'knochen')};
      kn(at(-.19,.055,.225),at(.18,-.065,.225));kn(at(-.18,-.07,.225+.03),at(.19,.05,.225+.03));
      const f=[-aus[0],-aus[1],0],q3=[quer[0],quer[1],0],m=at(0,0,.36);ell(m,[f,q3,[0,0,1]],[.092,.074,.08],'schaedel');ell([m[0]+f[0]*.05,m[1]+f[1]*.05,m[2]-.045],[f,q3,[0,0,1]],[.045,.05,.045],'kiefer');kiste([m[0]+f[0]*.058,m[1]+f[1]*.058,m[2]-.082],[f,q3,[0,0,1]],[.03,.034,.014],'zaehne')}
    if(art==='schutt'){const Z=[[132,120,102],[118,108,92],[142,130,110],[106,96,82],[124,112,94]];
      // verfallene Statue eines Mönchs: profilierter Sockel, Kutte mit Falten, Skapulier, Kordel mit Knoten, Kapuze mit verwittertem Gesicht, Hände mit Buch; Riss, abgeschlagene Stücke, Moos
      const Z0=C[2],F=-1,ax0=[[quer[0],quer[1],0],[aus[0],aus[1],0],[0,0,1]],Bs=dreh(w+Math.PI/2),S=(q,a,z)=>at(q,a,z),zz=z=>Z0+z;
      kiste(S(0,0,.02),Bs,[.17,.14,.02],'stein');kiste(S(0,0,.05),Bs,[.155,.125,.012],'platte');kiste(S(0,0,.12),Bs,[.135,.108,.06],'sockel');kiste(S(0,0,.19),Bs,[.148,.12,.012],'platte');kiste(S(0,0,.212),Bs,[.14,.112,.01],'stein');
      kiste(S(.12,F*.1,.2),dreh(w+.7,.3,.2),[.03,.025,.02],'bruch');  // abgeschlagene Ecke des Sockels
      // Kutte: unten weit, oben schmaler; Falten kommen aus dem Material
      const ring=[[.222,.108],[.25,.104],[.32,.096],[.4,.088],[.47,.082],[.5,.08],[.56,.078],[.63,.081],[.69,.086]];for(let i=1;i<ring.length;i++)keg(S(0,0,0),zz(ring[i-1][0]),zz(ring[i][0]),ring[i-1][1],ring[i][1],'kutte');
      for(let k=0;k<9;k++){const th=(k/9)*6.283,r0=.1,x=Math.cos(th),y=Math.sin(th);kap(S(x*r0*.98,y*r0*.98,.235),S(x*.083,y*.083,.45),.012,'kutte')}  // tiefe Falten am Saum
      // Skapulier vorne (Stoffbahn) und Kordel mit Knoten
      kiste(S(0,F*.084,.42),dreh(w+Math.PI/2,0,-.06),[.036,.005,.2],'kutte');kiste(S(0,F*.104,.235),dreh(w+Math.PI/2,0,-.05),[.036,.005,.012],'kutte');
      keg(S(0,0,0),zz(.5),zz(.516),.084,.083,'kordel');let kp=S(.045,F*.078,.5);for(let k=0;k<4;k++){const nq=S(.05+.004*k,F*(.083+.006*k),.5-.055*(k+1));kap(kp,nq,.0055,'kordel');K.push({t:'ell',c:nq,ax:ax0,h:[.011,.011,.012],m:'kordel',R:.012});kp=nq}
      // Schultern, Kapuzenkragen, Kapuze, Gesicht
      ell(S(0,0,.705),ax0,[.105,.078,.04],'kutte');keg(S(0,F*.005,0),zz(.7),zz(.75),.072,.052,'kutte');
      ell(S(0,.008,.815),ax0,[.064,.068,.082],'kutte');ell(S(0,F*.03,.8),ax0,[.042,.03,.056],'schatten');ell(S(0,F*.04,.788),ax0,[.03,.03,.04],'gesicht');for(let k=0;k<=28;k++){const t=(k/28-.5)*3.5,y=Math.sin(t)*.044,z=.79+Math.cos(t)*.054,vor=.064+.02*Math.max(0,Math.cos(t)),ca=Math.cos(t),sa=Math.sin(t);K.push({t:'ell',c:S(y,F*vor,z),ax:[[quer[0]*ca,quer[1]*ca,-sa],[aus[0],aus[1],0],[quer[0]*sa,quer[1]*sa,ca]],h:[.02,.036+.012*Math.max(0,ca),.009],m:'kutte',R:.048})}
      ell(S(.003,F*.072,.786),ax0,[.006,.006,.01],'schatten');  // abgeschlagene Nase
      ell(S(-.05,.0,.85),dreh(w,.4),[.03,.024,.028],'bruchkante');  // Stück der Kapuze fehlt
      // Arme in weiten Ärmeln, Hände halten ein Buch vor der Brust
      for(const sg of [1,-1]){kap(S(sg*.1,0,.69),S(sg*.1,F*.012,.56),.03,'kutte');kap(S(sg*.1,F*.012,.56),S(sg*.045,F*.088,.58),.032,'kutte');K.push({t:'keg',c:S(sg*.04,F*.098,0),z0:zz(.555),z1:zz(.61),r0:.04,r1:.034,m:'kutte',R:.05})}
      kiste(S(0,F*.128,.6),dreh(w+Math.PI/2,0,.25),[.05,.014,.066],'buch');kiste(S(0,F*.125,.6),dreh(w+Math.PI/2,0,.25),[.054,.011,.058],'seiten');
      // Hände halten das Buch an den Seiten: Handballen an der Kante, Finger kurz über den Deckelrand, Daumen am Rücken; die linke Hand ist abgebrochen
      for(const sg of [1,-1]){if(sg>0){ell(S(sg*.062,F*.122,.592),ax0,[.014,.02,.026],'statue');for(let k=0;k<4;k++){const z=.618-k*.013;kap(S(sg*.062,F*.144,z),S(sg*.04,F*.149,z-.003),.0055,'statue')}kap(S(sg*.064,F*.11,.58),S(sg*.05,F*.108,.6),.006,'statue')}
        else{ell(S(sg*.06,F*.12,.6),ax0,[.012,.016,.018],'bruchkante');kap(S(sg*.058,F*.145,.6),S(sg*.046,F*.149,.598),.005,'bruchkante')}}
      // Rosenkranz am Gürtel, Füsse in Sandalen unter dem Saum
      {let pr=S(-.06,F*.072,.5);for(let k=1;k<=16;k++){const t=k/16,q=-.06-.012*Math.sin(t*Math.PI),a=.078+.012*Math.sin(t*Math.PI),z=.5-.16*Math.sin(t*Math.PI*.9);const nq=S(q-.004*t,F*a,z);K.push({t:'ell',c:nq,ax:ax0,h:[.0065,.0065,.0065],m:'perle',R:.007});pr=nq}}
      for(const sg of [1,-1]){ell(S(sg*.035,F*.1,.232),dreh(w+Math.PI+sg*.15),[.034,.02,.011],'statue');kap(S(sg*.035,F*.09,.236),S(sg*.035,F*.115,.236),.004,'kordel')}
      // am Boden: abgebrochene Finger, Splitter der Kapuze
      {const g0=S(-.2,F*.22,0);kap([g0[0],g0[1],Z0+.008],[g0[0]+quer[0]*.03,g0[1]+quer[1]*.03,Z0+.008],.006,'statue');const g1=S(.24,F*.15,0);K.push({t:'box',c:[g1[0],g1[1],Z0+.015],ax:dreh(w+1.3,.3,.2),h:[.03,.022,.015],m:'bruch',col:[140,134,120],R:.04})}
      for(let i=0;i<9;i++){const a=rnd()*6.283,d=.18+rnd()*.17,x=C[0]+Math.cos(a)*d,y=C[1]+Math.sin(a)*d,g1=.014+.022*rnd();if(Math.hypot(x-P[0],y-P[1])>.68)continue;K.push({t:'box',c:[x,y,P[2]+g1*.5],ax:dreh(rnd()*3.1,rnd()-.5,rnd()-.5),h:[g1*1.3,g1,g1*.7],m:'bruch',col:Z[i%5],R:g1*2})}
      const M=IG_N.L;for(let i=0;i<9;i++){const u=.16+rnd()*.7,s0=(rnd()-.5)*.5,dx=M[0]-P[0],dy=M[1]-P[1],l=Math.hypot(dx,dy),g1=.02+.035*rnd(),tief=P[2]+(M[2]-P[2])*u;out.push({n:'M',K:[{t:'box',c:[P[0]+dx*u-dy/l*s0,P[1]+dy*u+dx/l*s0,tief+g1*.5],ax:dreh(rnd()*3,rnd()*.5,0),h:[g1*1.4,g1,g1*.8],m:'bruch',col:Z[i%5],R:g1*2}],c:[P[0]+dx*u-dy/l*s0,P[1]+dy*u+dx/l*s0,tief],R:.12,sr:g1*2.4})}}
    if(art==='beinhaus'){const f=[-aus[0],-aus[1],0],q3=[quer[0],quer[1],0],AX=[f,q3,[0,0,1]];
      const kopf=(m,dw,kz)=>{const c=Math.cos(dw),sn=Math.sin(dw),ff=[f[0]*c-f[1]*sn,f[0]*sn+f[1]*c,0],qq=[-ff[1],ff[0],0],ax=[ff,qq,[0,0,1]],v=rnd(),tint=v<.3?[1.02,.94,.8]:v<.6?[.92,.9,.86]:v<.8?[1,.97,.9]:[.86,.8,.7],n0=K.length,P=(a,b,z)=>[m[0]+ff[0]*a+qq[0]*b,m[1]+ff[1]*a+qq[1]*b,m[2]+z];
        ell(m,ax,[.092,.074,.08],'schaedel');ell(P(.06,0,.028),ax,[.036,.06,.018],'schaedel2');  // Stirnwulst
        for(const sg of [1,-1])ell(P(.058,sg*.05,-.032),ax,[.026,.018,.016],'schaedel2');  // Jochbeine
        ell(P(.062,0,-.058),ax,[.026,.034,.016],'schaedel2');kiste(P(.07,0,-.07),ax,[.016,.026,.008],'zaehne');  // Oberkiefer mit Zahnreihe
        if(kz){ell(P(.05,0,-.084),ax,[.042,.047,.022],'kiefer');kiste(P(.066,0,-.078),ax,[.012,.024,.006],'zaehne')}
        if(rnd()<.25)ell(P(-.01,(rnd()<.5?1:-1)*.066,.03),ax,[.026,.012,.022],'loch3');  // eingeschlagene Stelle
        for(let i=n0;i<K.length;i++)K[i].tint=tint};
      const lang=(q,z)=>{const a=at(q,.02,z),b=at(q,.26,z),n0=K.length;kap(a,b,.014,'knochen');for(const sg of [1,-1])kap([a[0]+q3[0]*.017*sg,a[1]+q3[1]*.017*sg,a[2]+(sg>0?.004:-.002)],[a[0]+q3[0]*.017*sg-f[0]*.006,a[1]+q3[1]*.017*sg-f[1]*.006,a[2]],.02,'knochen');const v=rnd(),t=v<.4?[1,.93,.8]:v<.7?[.9,.86,.8]:[.8,.74,.64];for(let i=n0;i<K.length;i++)K[i].tint=t};
      // Wand aus Schädeln, dazwischen Lagen von Langknochen mit den Gelenkenden nach vorn
      const reihen=[[.075,4,.0],[.24,3,.035],[.405,4,.06],[.57,3,.085]];for(const [z,n,a] of reihen){for(let i=0;i<n;i++){const q=(i-(n-1)/2)*.155;kopf(at(q,a,z),(rnd()-.5)*.35,z<.1)}}
      for(const [z,n] of [[.165,7],[.33,6],[.495,7]])for(let i=0;i<n;i++)lang((i-(n-1)/2)*.085+(rnd()-.5)*.01,z);
      // offene Holzkiste mit Schädeln davor, leicht schräg
      const kw=w+Math.PI/2+.18,KB=dreh(kw),ku=KB[0],kv=KB[1],k0=at(.2,-.24,0),bx=(a,b,z,h)=>kiste([k0[0]+ku[0]*a+kv[0]*b,k0[1]+ku[1]*a+kv[1]*b,C[2]+z],KB,h,'holz');
      bx(0,0,.008,[.15,.1,.008]);for(const sg of [1,-1]){bx(sg*.142,0,.08,[.008,.1,.072]);bx(0,sg*.092,.08,[.15,.008,.072])}bx(.02,-.1,.158,[.17,.012,.008]);for(const sg of [1,-1])for(const zz of [.04,.12])K.push({t:'ell',c:[k0[0]+ku[0]*sg*.15+kv[0]*-.1,k0[1]+ku[1]*sg*.15+kv[1]*-.1,C[2]+zz],ax:KB,h:[.006,.006,.006],m:'niete',R:.006});
      for(let i=0;i<3;i++){const m=[k0[0]+ku[0]*(i-1)*.095,k0[1]+ku[1]*(i-1)*.095,C[2]+.1];kopf(m,(rnd()-.5)*.6+(i-1)*.15,false)}
      kopf(at(-.27,-.16,.07),.9,true);lang(-.33,.016)}
    const mz=Math.max(...K.map(q=>q.c[2]+q.R))-P[2],c=[C[0],C[1],P[2]+mz/2],R=Math.max(...K.map(q=>Math.hypot(q.c[0]-c[0],q.c[1]-c[1],q.c[2]-c[2])+q.R));out.push({n,art,w,K,c,R,sr:.3,loch:null})}
  // Eisenhaken für das Seil (Schacht K–L): Wandplatte mit Nieten, J-förmiger Haken als Kapseln
  if(IG_N.K&&IG_N.L){const H=igHaken(),P=H.p,w=Math.atan2(IG_N.K[1]-P[1],IG_N.K[0]-P[0]),n=[Math.cos(w),Math.sin(w),0],q=[-n[1],n[0],0],at=(a,b,z)=>[P[0]+n[0]*a+q[0]*b,P[1]+n[1]*a+q[1]*b,P[2]+z],ax=[n,q,[0,0,1]],K=[];
    K.push({t:'box',c:at(-.012,0,0),ax,h:[.008,.048,.064],m:'eisen',R:.081});for(const [b,z] of [[-.032,.046],[.032,.046],[-.032,-.046],[.032,-.046]])K.push({t:'ell',c:at(-.003,b,z),ax,h:[.007,.009,.009],m:'niete',R:.009});
    const kp=(a,b)=>K.push({t:'kap',a,b,r:.013,m:'eisen',c:a.map((v,i)=>(v+b[i])/2),R:Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/2+.013});
    const pts=[at(-.006,0,.014),at(.054,0,.014),at(.065,0,-.04)];for(let i=0;i<=8;i++){const f=Math.PI*i/8;pts.push(at(.097-.032*Math.cos(f),0,-.04-.032*Math.sin(f)))}pts.push(at(.13,0,.004));for(let i=1;i<pts.length;i++)kp(pts[i-1],pts[i]);
    const c=at(.02,0,-.01);out.push({n:'K',art:'haken',K,c,R:.16,sr:0})}
  igObjekte3.k=IG_N;return igObjekte3.o=out}
// Strahl (Auge e, Richtung d mit Länge 1) gegen einen Körper: [t, Normale] oder null
function igObjTreff(q,e,d,max){const ox=e[0]-q.c[0],oy=e[1]-q.c[1],oz=e[2]-q.c[2],b=ox*d[0]+oy*d[1]+oz*d[2],cc=ox*ox+oy*oy+oz*oz-q.R*q.R;if(b*b<cc||b>0&&cc>0||-b-q.R>max)return null;
  if(q.t==='box'||q.t==='ell'){
    if(q.t==='ell'){const o=q.ax.map(a=>ox*a[0]+oy*a[1]+oz*a[2]),r=q.ax.map(a=>d[0]*a[0]+d[1]*a[1]+d[2]*a[2]);let A=0,H=0,C=-1;for(let i=0;i<3;i++){const h=q.h[i]*q.h[i];A+=r[i]*r[i]/h;H+=o[i]*r[i]/h;C+=o[i]*o[i]/h}const D=H*H-A*C;if(D<0)return null;const t=(-H-Math.sqrt(D))/A;if(t<.04||t>max)return null;const l=o.map((v,i)=>v+r[i]*t),n=[0,0,0];for(let i=0;i<3;i++)for(let j=0;j<3;j++)n[j]+=q.ax[i][j]*l[i]/q.h[i]/q.h[i];const L=Math.hypot(...n);return[t,n.map(v=>v/L),l]}
    let t1=-1e9,t2=1e9,f=0;for(let i=0;i<3;i++){const v=q.ax[i],h=q.h[i],o=ox*v[0]+oy*v[1]+oz*v[2],r=d[0]*v[0]+d[1]*v[1]+d[2]*v[2];if(r<1e-9&&r>-1e-9){if(o>h||o<-h)return null;continue}let a=(-h-o)/r,z=(h-o)/r;if(a>z){const w=a;a=z;z=w}if(a>t1){t1=a;f=i}if(z<t2)t2=z;if(t1>t2)return null}if(t1<.04||t1>max)return null;
    const o=q.ax.map(a=>ox*a[0]+oy*a[1]+oz*a[2]),r=q.ax.map(a=>d[0]*a[0]+d[1]*a[1]+d[2]*a[2]),sg=r[f]>0?-1:1;return[t1,q.ax[f].map(v=>v*sg),o.map((v,i)=>v+r[i]*t1),f]}
  if(q.t==='keg'){const k=(q.r1-q.r0)/(q.z1-q.z0),rz=q.r0+k*(e[2]-q.z0),A=d[0]*d[0]+d[1]*d[1]-k*k*d[2]*d[2],H=ox*d[0]+oy*d[1]-rz*k*d[2],C=ox*ox+oy*oy-rz*rz;let best=null;const D=H*H-A*C;
    if(D>=0&&Math.abs(A)>1e-9){const s=Math.sqrt(D);for(const t of [(-H-s)/A,(-H+s)/A]){const z=e[2]+d[2]*t;if(t>.04&&t<max&&z>=q.z0&&z<=q.z1&&(!best||t<best[0])){const x=ox+d[0]*t,y=oy+d[1]*t,l=Math.hypot(x,y)||1,N=[x/l,y/l,-k],L=Math.hypot(1,k);best=[t,N.map(v=>v/L),[x,y,z-q.z0]]}}}
    for(const [z,rr,s] of [[q.z1,q.r1,1],[q.z0,q.r0,-1]]){if(d[2]*s>=0)continue;const t=(z-e[2])/d[2],x=ox+d[0]*t,y=oy+d[1]*t;if(t>.04&&t<max&&x*x+y*y<=rr*rr&&(!best||t<best[0]))best=[t,[0,0,s],[x,y,z-q.z0],9]}return best}
  // Kapsel
  const ba=q.b.map((v,i)=>v-q.a[i]),oa=e.map((v,i)=>v-q.a[i]),dot=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],bb=dot(ba,ba),bd=dot(ba,d),bo=dot(ba,oa),do_=dot(d,oa),oo=dot(oa,oa),A=bb-bd*bd,H=bb*do_-bo*bd,C=bb*oo-bo*bo-q.r*q.r*bb,D=H*H-A*C;let t=null;
  if(D>=0){const t0=A>1e-9?(-H-Math.sqrt(D))/A:-1,y=bo+t0*bd;if(y>0&&y<bb)t=t0;else{const oc=y<=0?oa:e.map((v,i)=>v-q.b[i]),h=dot(d,oc),k=h*h-dot(oc,oc)+q.r*q.r;if(k>0)t=-h-Math.sqrt(k)}}if(t===null||t<.04||t>max)return null;
  const p=e.map((v,i)=>v+d[i]*t),u=Math.max(0,Math.min(1,dot(p.map((v,i)=>v-q.a[i]),ba)/bb)),n=p.map((v,i)=>(v-q.a[i]-ba[i]*u)/q.r);return[t,n,[u,0,0]]}
// Farbe des Körpers an der getroffenen Stelle
function igObjFarbe(q,T,p){const l=T[2],n=T[1],m=q.m;let c;
  if(m==='holz'){const f=T[3],l=T[2],k=igKorn(l[(f+1)%3]*3+q.c[0],l[(f+2)%3]*9);let c=[112*k,76*k,46*k];if(((l[(f+1)%3]+l[(f+2)%3])*55%1+1)%1<.15)c=c.map(x=>x*.78);const e=Math.min(...[0,1,2].filter(i=>i!==f).map(i=>q.h[i]-Math.abs(l[i])));if(e<.004)c=c.map(x=>x*.65);return c}
  if(m==='sockel'){const f=T[3],a=(f+1)%3,b=(f+2)%3,k=igKorn(l[a]*2.6+q.c[0],l[b]*2.6+q.c[1]);let c=[136*k,126*k,108*k];if(f!==2){const u=l[a],v=l[b],ua=Math.abs(u)/q.h[a],vb=Math.abs(v)/q.h[b],hz=q.h[a]>q.h[b];const U=hz?u:v,V=hz?v:u,HU=hz?q.h[a]:q.h[b],HV=hz?q.h[b]:q.h[a],n4=Math.max(1,Math.round(HU/HV)),cw=2*HU/n4,cu=((U+HU)%cw+cw)%cw-cw/2,X=cu/(HV*.8),Y=V/(HV*.8),r=Math.hypot(X,Y),lob=Math.min(...[[.36,0],[-.36,0],[0,.36],[0,-.36]].map(([x0,y0])=>Math.hypot(X-x0,Y-y0)));
      if(Math.abs(r-.86)<.07||Math.max(ua,vb)>.9)c=c.map(x=>x*1.15);else if(r<.78){if(lob<.34)c=lob>.27?c.map(x=>x*1.18):c.map(x=>x*.62);else c=c.map(x=>x*.82)}}if(hsh(Math.floor(l[a]*90)+Math.floor(l[b]*90)*7,f)>.93)c=c.map(x=>x*.75);return c}
  if(m==='stein'||m==='platte'||m==='bruch'||m==='kreuz'){const f=T[3],a=(f+1)%3,b=(f+2)%3,u=l[a]/q.h[a],v=l[b]/q.h[b],k=igKorn(l[a]*2.6+q.c[0],l[b]*2.6+q.c[1]);c=(q.col||(m==='platte'?[158,146,124]:m==='kreuz'?[150,142,126]:[126,115,98])).map(x=>x*k);
    const ra=(1-Math.abs(u))*q.h[a],rb=(1-Math.abs(v))*q.h[b],e=Math.min(ra,rb),hz=Math.floor(l[a]*70)*31+Math.floor(l[b]*70);if(e<.006)c=c.map(x=>x*1.22);else if(e<.011)c=c.map(x=>x*.72);if(hsh(hz,Math.floor(q.c[0]*37)+f)>.94)c=c.map(x=>x*.74);if(m==='kreuz'&&n[2]<.5&&p[2]-q.c[2]<-q.h[2]*.6&&hsh(hz,5)>.55)c=[c[0]*.7,c[1]*.88,c[2]*.6];return c}
  if(m==='saeule'||m==='saeulek'){const k=igKorn(p[0]*5+p[2]*3,p[1]*5-p[2]*4);let c=m==='saeulek'?[152*k,140*k,118*k]:[132*k,121*k,102*k];if(m==='saeule'&&((p[2]*11)%1+1)%1<.07)c=c.map(x=>x*.6);if(hsh(Math.floor(p[2]*80),Math.floor((p[0]+p[1])*60))>.95)c=c.map(x=>x*.78);return c}
  if(m==='wachs'){const k=igKorn(p[0]*5+p[2],p[2]*4);c=[218*k,204*k,168*k];if(T[3]===9){const r=Math.hypot(l[0],l[1])/q.r1;c=r>.78?[232,220,186]:[176,158,122]}return c}
  if(m==='docht')return[34,28,24];
  if(m==='statue'||m==='bruchkante'||m==='gesicht'||m==='kordel'||m==='kutte'||m==='schatten'||m==='buch'||m==='seiten'){const k=igKorn(p[0]*4+p[2]*5,p[1]*4-p[2]*3),zr=p[2]-igObjFarbe.z+.165,dreck=.8+.2*Math.min(1,Math.max(0,zr/.5));
    if(m==='kordel')return[104*k,96*k,82*k];if(m==='perle')return[82*k,74*k,64*k];if(m==='schatten')return[46*k,42*k,38*k];if(m==='bruchkante')return[182*k,174*k,156*k];if(m==='seiten'){return((p[2]*400)%1+1)%1<.4?[150,144,128]:[176,170,152]}if(m==='buch'){const l=T[2],e=Math.min(.05-Math.abs(l[0]),.066-Math.abs(l[2]));return e<.006||e>.012&&e<.016?[136*k,128*k,112*k]:[106*k,98*k,86*k]}
    let c=[142*k,136*k,122*k].map(x=>x*dreck);
    if(m==='kutte'){const th=Math.atan2(p[1]-q.c[1],p[0]-q.c[0]),f=Math.cos(th*8+Math.sin(p[2]*20)*.8);c=c.map(x=>x*(.84+.2*f*f*Math.sign(f)*.5+.08));if(q.t==='keg'&&q.r0>.035&&q.r0<.045&&p[2]>q.z0+.006&&p[2]<q.z0+.016)c=c.map(x=>x*.68)}
    if(m==='gesicht'){c=c.map(x=>x*.42);const l=T[2],y=l[1],z=l[2];if(l[0]>.005){for(const sg of [1,-1])if(((y-sg*.012)/.0095)**2+((z-.008)/.0075)**2<1)return[34*k,31*k,28*k];if(Math.abs(y)<.004&&z<.006&&z>-.012)c=c.map(x=>x*1.15);if(Math.abs(z+.019)<.0025&&Math.abs(y)<.011)return[70*k,64*k,56*k]}c=c.map(x=>x*1.04)}
    // Riss quer über die Figur und Moos auf den oberen Flächen
    const rs=(p[0]*.7+p[1]*.7)*0+((p[2]-igObjFarbe.z)*1)+Math.sin((p[0]+p[1])*40)*.006;if(Math.abs(rs-(.2+(p[0]-p[1])*.35))<.0035&&m!=='gesicht')c=c.map(x=>x*.45);
    if(n[2]>.55&&hsh(Math.floor(p[0]*120)+Math.floor(p[1]*120)*7,Math.floor(p[2]*120))>.45)c=[c[0]*.72,c[1]*.9,c[2]*.6];if(hsh(Math.floor(p[0]*90)+Math.floor(p[2]*90)*7,Math.floor(p[1]*90))>.92)c=c.map(x=>x*.8);return c}
  if(m==='eisen'||m==='niete'){const k=igKorn(p[0]*6+p[2]*4,p[1]*6-p[2]*3);let c=[86*k,84*k,90*k];if(hsh(Math.floor(p[0]*160)+Math.floor(p[2]*160)*13,Math.floor(p[1]*160))>.88)c=[104*k,66*k,42*k];return m==='niete'?c.map(x=>x*1.35):c}
  if(m==='ton'){const z=q.t==='keg'?p[2]-igObjFarbe.z:0,k=igKorn(Math.atan2(n[1],n[0])*.7,p[2]*3);c=[164*k,100*k,66*k];if(q.innen&&T[3]===9)return Math.hypot(l[0],l[1])>q.r1*.8?[176,112,76]:[26,17,13];if(q.t==='keg'){const th=Math.atan2(l[1],l[0]);if(z>.142&&z<.15||z>.098&&z<.106)c=[70*k,42*k,32*k];else if(z>=.106&&z<=.142){const zz=Math.abs(((th*2.6)%1+1)%1-.5)*2;if(Math.abs((z-.107)/.034-zz)<.24)c=[74*k,44*k,34*k]}const ri=Math.abs(((th+1.9+.5*Math.sin(z*42))%6.283+6.283)%6.283-3);if(ri<.035&&z<.2)c=c.map(x=>x*.4)}return c}
  if(m==='trommel'){const k=igKorn(p[0]*3+p[2],p[1]*3);c=[146*k,134*k,114*k];if(Math.abs(l[0]-.5)<.03||l[0]<.02||l[0]>.98)c=c.map(x=>x*.6);if(((Math.asin(Math.max(-1,Math.min(1,n[2])))*2.4)%1+1)%1<.14)c=c.map(x=>x*.74);return c}
  const k=igKorn(p[0]*4+p[2]*3,p[1]*4-p[2]*2);c=[212*k,198*k,164*k];
  if(m==='schaedel'){const y=l[1],z=l[2];if(l[0]>.02){for(const sg of [1,-1])if(((y-sg*.03)/.021)**2+((z+.012+sg*y*.18)/.02)**2<1)return((y-sg*.03)/.021)**2+((z+.012)/.02)**2<.45?[18,13,11]:[52,40,32];if(z<-.034&&z>-.058&&Math.abs(y)<.003+(-.034-z)*.33)return[34,25,20];if(((Math.abs(y)-.029)/.026)**2+((z+.012)/.026)**2<1)c=c.map(x=>x*.82)}const nt=Math.sin(l[1]*160)*.0025;if(Math.abs(l[0]+.02+nt)<.0022||l[2]>.045&&Math.abs(l[1]+Math.sin(l[0]*150)*.002)<.0018)c=c.map(x=>x*.66)}
  else if(m==='kiefer'){if(l[0]>0&&Math.abs(l[1])<.0095&&l[2]>-.004)return[30,22,18];c=c.map(x=>x*.94)}
  else if(m==='zaehne'){if(((l[1]*110)%1+1)%1<.28||Math.abs(l[2])<.0018)c=[60,48,36];else c=hsh(Math.floor(l[1]*110),5)>.8?[40,30,24]:[214,200,164]}
  else if(m==='knochen'&&hsh(Math.floor(p[0]*90)+Math.floor(p[1]*90)*7,Math.floor(p[2]*90))>.93)c=c.map(x=>x*.8);
  if(m==='schaedel'||m==='schaedel2'||m==='kiefer'||m==='knochen'){const zl=q.t==='ell'?l[2]/q.h[2]:0;c=c.map(x=>x*(.84+.16*(zl+1)/2));if(hsh(Math.floor(p[0]*130)+Math.floor(p[2]*130)*7,Math.floor(p[1]*130))>.86)c=[c[0]*.82,c[1]*.76,c[2]*.62]}
  if(m==='loch3')return[24,18,14];
  return q.tint?c.map((x,i)=>x*q.tint[i]):c}
// Einmal je Bild: nur Gegenstände in Sichtweite
function igObjNah(eye,fw){const O=igObjekte3().filter(o=>{const d=[o.c[0]-eye[0],o.c[1]-eye[1],o.c[2]-eye[2]],L=Math.hypot(...d);return L<6&&d[0]*fw[0]+d[1]*fw[1]+d[2]*fw[2]>-o.R-.1});for(const o of O)for(const q of o.K){const x=eye[0]-q.c[0],y=eye[1]-q.c[1],z=eye[2]-q.c[2];q.ex=x;q.ey=y;q.ez=z;q.cc=x*x+y*y+z*z-q.R*q.R}for(const o of O)o.K.sort((a,b)=>a.cc-b.cc);return O}
function igObjStrahl(O,e,d,max){let b=null,bq=null;for(const o of O){const x=e[0]-o.c[0],y=e[1]-o.c[1],z=e[2]-o.c[2],h=x*d[0]+y*d[1]+z*d[2],c=x*x+y*y+z*z-o.R*o.R;if(h*h<c||h>0&&c>0)continue;for(let i=0;i<o.K.length;i++){const q=o.K[i],h=q.ex*d[0]+q.ey*d[1]+q.ez*d[2];if(h*h<q.cc||h>0&&q.cc>0)continue;const T=igObjTreff(q,e,d,b?b[0]:max);if(T){b=T;bq=q;igObjFarbe.z=IG_N[o.n][2]+.165}}}return b?[b,bq]:null}
// Blick beim Ankommen: möglichst viele Gänge im Bild, nie nur eine leere Wand
function igBlickGaenge(st,vor,fov){const c0=IG_N[st.at],D=[];for(const [a,b] of IG_SEG){if(a!==st.at&&b!==st.at)continue;const o=a===st.at?b:a;if(o===vor)continue;D.push(Math.atan2(IG_N[o][1]-c0[1],IG_N[o][0]-c0[0]))}if(!D.length)return null;
  const ab=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))),K=D.slice();for(let i=0;i<D.length;i++)for(let j=i+1;j<D.length;j++)K.push(Math.atan2(Math.sin(D[i])+Math.sin(D[j]),Math.cos(D[i])+Math.cos(D[j])));let best=null;for(const k of K){const w=D.reduce((t,q)=>t+Math.max(0,1-(ab(k,q)/(fov*.55))**2),0);if(!best||w>best[0]+.02)best=[w,k]}return best[1]}
