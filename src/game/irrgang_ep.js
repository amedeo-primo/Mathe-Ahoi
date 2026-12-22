// Irrgang in der Ich-Perspektive: links der Blick durch die Stollen (Raycaster in Pixel-Art), rechts Elias' Karte mit dem Koordinatensystem.
const EPV={W:300,H:270,fov:1.15};
function igEPyawZiel(){if(GI.anim){const rw=GI.anim.seil&&performance.now()>GI.anim.t0-900,a=rw?GI.anim.b:GI.anim.a,b=rw?GI.anim.a:GI.anim.b;if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01)return Math.atan2(b[1]-a[1],b[0]-a[0])}if(GI.arrow){const [a,b]=GI.arrow.weg?GI.arrow.weg.slice(0,2).map(k=>IG_N[k]):GI.arrow;if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01)return Math.atan2(b[1]-a[1],b[0]-a[0])}return GI.blick!=null?GI.blick:null}
// Schritte im Takt der Bewegung: einzelne Tritte aus treppe.mp3, auf die Zeitpunkte gelegt, in denen der Fuss aufsetzt
const IGTRITT=[[.28,.036],[.855,.024],[1.385,.032],[1.935,.024],[2.505,.035],[3.705,.058],[4.265,.029],[4.815,.084],[5.405,.035],[5.965,.076],[6.53,.032],[7.14,.064]];
// Anzahl Schritte je Gang und Zeitpunkte (ms nach t0); der letzte Tritt fällt auf das Ende der Bewegung
function igTritte(A){if(!A.n)A.n=Math.max(2,Math.round(A.d/430));if(A.seil){const r=[];for(let t=250;t<A.d;t+=800)r.push(t);r.push(A.d);return r}
  return[...Array(A.n)].map((_,i)=>{const e=(i+.6)/(A.n-.4);return A.d*(e<.5?Math.sqrt(e/2):1-Math.sqrt(Math.max(0,1-e)/2))})}
// 1, wenn der Fuss aufsetzt, 0 in der Mitte des Schritts
function igTakt(){const A=GI.anim,x=performance.now();if(!A||A.seil||x<A.t0)return null;if(!A.n)igTritte(A);const u=Math.min(1,(x-A.t0)/A.d),e=u<.5?2*u*u:1-2*(1-u)*(1-u);return Math.abs(Math.cos(Math.PI*(e*(A.n-.4)+.4)))}
// Knarren des alten Hanfseils: seil.mp3 enthält sechs Ausschnitte, der erste (lang) ist das Anhängen, die übrigen gehören zu den Griffen
const IGSEIL=[[.05,2.05],[2.22,.88],[3.22,.92],[4.26,.86],[5.24,.85],[6.21,.8]];
function igSeilTon(k,ms,vol){const c=MUS.ctx,b=SBUF.seil;if(!c||!b)return;const [o,d]=IGSEIL[k],q=c.createBufferSource(),v=c.createGain();q.buffer=b;q.playbackRate.value=.9+Math.random()*.12;v.gain.value=vol;q.connect(v).connect(c.destination);q.start(c.currentTime+Math.max(0,ms)/1000,o,d)}
function igSchrittTon(){const A=GI.anim,x=performance.now();if(!A||A.ton||x<A.t0-160)return;A.ton=true;const c=MUS.ctx,b=SBUF.treppe;if(!c||!b||x>A.t0+A.d)return;let last=-1;
  if(A.seil){igSeilTon(0,A.t0-x,.6);for(let t=900,k=0;t<A.d-300;t+=800,k++)igSeilTon(1+k%5,A.t0+t-x,.42)}
  for(const t of igTritte(A)){const w=(A.t0+t-x)/1000;if(w<0)continue;let k;do k=Math.floor(Math.random()*IGTRITT.length);while(k===last);last=k;const [o,p]=IGTRITT[k],q=c.createBufferSource(),v=c.createGain(),z=c.currentTime+w;q.buffer=b;q.playbackRate.value=.94+Math.random()*.12;
    v.gain.setValueAtTime((A.seil?.18:.55)*.045/p,z);v.gain.setTargetAtTime(0,z+.26,.05);q.connect(v).connect(c.destination);q.start(z,o,.46)}}
function igEPdreh(){const z=igEPyawZiel();if(z===null)return;let d=z-GI.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;GI.yaw+=d*.18}
// Felstextur und Licht: vorberechnete, kachelbare Pixeltexturen (Fels, Felsboden, Steinkorn) mit Mip-Stufen
function igRausch(x,y,px,py,sd){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),H=(a,b)=>hsh(((a%px)+px)%px+sd*1013,((b%py)+py)%py+sd*7919);
  const a=H(xi,yi),b=H(xi+1,yi),c=H(xi,yi+1),d=H(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function igFbm(x,y,px,py,sd,o){let s=0,a=.5,n=0;for(let i=0;i<o;i++){s+=a*igRausch(x,y,px,py,sd+i);n+=a;x*=2;y*=2;px*=2;py*=2;a*=.5}return s/n}
function igMip(t){const L=[t];while(L[L.length-1].w>32){const q=L[L.length-1],w=q.w>>1,h=Math.max(1,q.h>>1),d=new Float32Array(w*h*3);for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let k=0;k<3;k++){let s=0;for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])s+=q.d[(((y*2+b)%q.h)*q.w+(x*2+a))*3+k];d[(y*w+x)*3+k]=s/4}L.push({w,h,d})}return L}
function igVor(x,y,px,py,sd){const cx=Math.floor(x),cy=Math.floor(y);let b=9,s2=9,id=0,bx=0,by=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const X=cx+i,Y=cy+j,mx=((X%px)+px)%px,my=((Y%py)+py)%py,qx=X+.1+.8*hsh(mx+sd,my*3+1),qy=Y+.1+.8*hsh(mx*5+sd+7,my+11),d=Math.hypot(x-qx,y-qy);
  if(d<b){s2=b;b=d;id=mx*131+my*17+sd;bx=x-qx;by=y-qy}else if(d<s2)s2=d}return{b,e:s2-b,id,bx,by}}
function igTexWand(){if(igTexWand.t)return igTexWand.t;const w=256,h=128,d=new Float32Array(w*h*3),lx=-.45,ly=-.55;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/w,Y=y/h,i=y*w+x,v1=igVor(X*12,Y*5.5,12,99,3),v2=igVor(X*30,Y*14,30,99,17),gr=igFbm(X*40,Y*20,40,20,23,2);
    const nx=(hsh(v1.id,1)-.5)*1.3+(hsh(v2.id,2)-.5)*.5,ny=(hsh(v1.id,3)-.5)*1.1+(hsh(v2.id,4)-.5)*.4;let k=.92+(nx*lx+ny*ly)*.75;
    const tone=hsh(v1.id,5),c0=tone<.45?[118,102,84]:tone<.8?[106,98,90]:[124,108,86];let c=c0;
    if(v1.e<.05)k*=.38;else if(v1.e<.11){const t=(v1.bx*lx+v1.by*ly)/(v1.b||1);k*=t>0?1.16:.8}
    if(v2.e<.04)k*=.78;k*=.86+gr*.28;
    if(Y<.05)k*=.5+Y*8;if(Y>.75){const n=igFbm(X*16,Y*8,16,8,41,3);k*=1-(Y-.75)*1.1;if(n>.58&&Y>.84)c=[60,82,48]}
    k=Math.round(Math.max(.3,Math.min(1.4,k))*8)/8;d[i*3]=c[0]*k;d[i*3+1]=c[1]*k;d[i*3+2]=c[2]*k}
  return igTexWand.t=igMip({w,h,d})}
function igTexBoden(){if(igTexBoden.t)return igTexBoden.t;const w=256,h=256,d=new Float32Array(w*h*3);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/w,Y=y/h,i=y*w+x,v1=igVor(X*9,Y*9,9,9,51),v2=igVor(X*26,Y*26,26,26,61),gr=igFbm(X*48,Y*48,48,48,71,2),pf=igFbm(X*4,Y*4,4,4,81,3);
    const nx=(hsh(v1.id,1)-.5)*.8+(hsh(v2.id,2)-.5)*.4,ny=(hsh(v1.id,3)-.5)*.8;let k=.9+(nx*-.4+ny*-.5)*.6;
    const tone=hsh(v1.id,5);let c=tone<.5?[98,88,76]:tone<.85?[90,86,82]:[104,92,76];
    if(v1.e<.06)k*=.42;else if(v1.e<.12)k*=.82;if(v2.e<.05)k*=.8;k*=.84+gr*.32;
    const pb=hsh(Math.floor(X*96),Math.floor(Y*96));if(pb>.975)k*=1.3;else if(pb>.96)k*=.65;
    if(pf<.32){c=[52,58,64];k=.85+(.32-pf)*2;if(hsh(Math.floor(X*128),Math.floor(Y*128))>.985)k=2.4}
    k=Math.round(Math.max(.3,Math.min(2.4,k))*8)/8;d[i*3]=c[0]*k;d[i*3+1]=c[1]*k;d[i*3+2]=c[2]*k}
  return igTexBoden.t=igMip({w,h,d})}
function igTexKorn(){if(igTexKorn.t)return igTexKorn.t;const w=128,h=128,d=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/w,Y=y/h;let k=.82+igFbm(X*8,Y*8,8,8,91,4)*.36;const p=hsh(x+500,y+300);if(p>.96)k*=.72;else if(p<.03)k*=1.12;d[y*w+x]=k}return igTexKorn.t={w,h,d}}
const igKorn=(a,b)=>{const T=igTexKorn();return T.d[((((Math.floor(b*T.h))%T.h)+T.h)%T.h)*T.w+((((Math.floor(a*T.w))%T.w)+T.w)%T.w)]};
const igTexAt=(L,lv,a,b)=>{const T=L[Math.min(L.length-1,lv)],x=((Math.floor(a*T.w)%T.w)+T.w)%T.w,y=((Math.floor(b*T.h)%T.h)+T.h)%T.h,i=(y*T.w+x)*3;return [T.d[i],T.d[i+1],T.d[i+2]]};
const igEPfels=(u,v,hx,hy,t,lv)=>{const wq=(hx*1.31+hy*1.73)/2;let c=igTexAt(igTexWand(),lv||0,wq,Math.min(.999,v));if(hsh(Math.floor(wq*256),Math.floor(v*128))>.995&&((t+Math.floor(wq*97))%11)<2&&v>.3)c=[200,214,222];return c};
const igEPfelsAlt0=(u,v,hx,hy,t)=>{const rw=Math.floor(v*5),cel=Math.floor(hx*1.3)*31+Math.floor(hy*1.3)*17,off=hsh(rw*7+cel,3)*.8,bu2=Math.floor(u*5+off),n=hsh(bu2*7+cel,rw*5),fu=u*5+off-bu2,fv=v*5-rw,merge=hsh(bu2+cel,rw)>.62,n2=hsh(Math.floor(u*40),Math.floor(v*40)),nass=hsh(cel,9)>.55;
  let c=[100+n*36,90+n*28,78+n*22];if((!merge&&fu<.05)||fv<.07)c=[c[0]*.5,c[1]*.5,c[2]*.5];else if(fv<.16||(!merge&&fu<.12))c=[c[0]*1.12,c[1]*1.1,c[2]*1.08];if(n2>.93)c=[c[0]*.78,c[1]*.78,c[2]*.78];
  if(nass&&v>.8&&n2>.4)c=[62,86,50];if(nass&&n2>.985&&((t+Math.floor(u*40))%9)<2)c=[210,224,230];return c};
const igEPfelsAlt=(u,v,hx,hy)=>{const bu=Math.floor(u*6),bv=Math.floor(v*5+(bu%2)*.5),n=hsh(bu*7+Math.floor(hx*3),bv*5+Math.floor(hy*3)),n2=hsh(Math.floor(u*40),Math.floor(v*40));
  let c=[108+n*30,94+n*24,80+n*18];const fu=u*6-bu,fv=(v*5+(bu%2)*.5)%1;if(fu<.06||fv<.07)c=[c[0]*.55,c[1]*.55,c[2]*.55];if(n2>.92)c=[c[0]*.8,c[1]*.8,c[2]*.8];if(v>.86&&n2>.45)c=[64,88,52];return c};
// Krypta: Wände mit Blendbögen
// Krypta: Quadermauerwerk mit Blendbögen (Spitzbogen), Sockel unten, Gesims oben
const igEPgew=(u,v,hx,hy)=>{const a=(u*2)%1,ai=Math.floor(u*2),row=Math.floor(v*9),off=(row%2)*.5,bq=Math.floor(u*7+off),fu=(u*7+off)%1,fv=(v*9)%1,n=hsh(bq*7+ai,row*13),kk=igKorn(u*3,v*1.5);
  let c=[(142+n*24)*kk,(118+n*18)*kk,(94+n*14)*kk];if(fu<.05||fv<.08)c=[c[0]*.55,c[1]*.55,c[2]*.55];else if(fv<.16)c=[c[0]*1.08,c[1]*1.08,c[2]*1.06];
  const ax=Math.abs(a-.5),spitz=v<.42&&(Math.hypot(ax+.22,(v-.42)*1.25)<.58);const innen=(v>=.42&&ax<.3)||(v<.42&&Math.hypot(ax+.22,(v-.42)*1.25)<.52&&ax<.3);
  if(innen){c=[c[0]*.58,c[1]*.58,c[2]*.6];if(v>.42&&ax>.24)c=[c[0]*.75,c[1]*.75,c[2]*.75];
    const nk=hsh(ai*13+Math.floor(hx*3.1),Math.floor(hy*2.7)*7);if(nk>.55){const sx=(a-.5)/.2,sy=(v-.6)/.11;if(v>.7&&v<.74&&ax<.26)c=[110,96,80];if(sx*sx+sy*sy<1&&v<.69){c=[196,184,160];const e1=Math.hypot(sx+.38,sy+.1)<.26,e2=Math.hypot(sx-.38,sy+.1)<.26;if(e1||e2)c=[30,24,20];else if(sy>.5&&Math.abs(sx)<.5&&((Math.floor((sx+1)*6))%2===0))c=[60,52,44];else if(sx<-.5)c=[160,148,128]}}
    }
  else if((v>=.42&&ax<.34)||(spitz&&ax<.34))c=[164*kk,140*kk,114*kk];
  if(v>.9)c=v>.97?[70,58,48]:[156*kk,134*kk,108*kk];if(v<.05)c=v<.02?[70,58,48]:[160*kk,138*kk,112*kk];
  {const wk=Math.floor(hx*1.7)*31+Math.floor(hy*1.9)*17+ai*7,k1=hsh(wk,77);if(k1>.3){const v0=.08+.35*hsh(wk,79),uc=.12+.76*hsh(wk,78)+.06*Math.sin(v*19+k1*9)+.03*Math.sin(v*47+k1*3)+(v-v0)*(k1-.65)*.5,d=Math.abs(a-uc);if(v>v0&&v<v0+.55&&d<.014)c=c.map(q=>q*.38);else if(v>v0&&v<v0+.55&&d<.024)c=c.map(q=>q*.82);
    if(k1>.66){const ub=uc+(v-v0-.2)*.9,d2=Math.abs(a-ub);if(v>v0+.2&&v<v0+.42&&d2<.012)c=c.map(q=>q*.45)}}}
  const st=hsh(Math.floor(u*23),Math.floor(hx*2+hy*3));if(st>.8&&v>.08){const k2=.62+.3*v;c=[c[0]*k2,c[1]*k2,c[2]*(k2+.04)]}
  if(v>.84&&hsh(Math.floor(u*40),Math.floor(v*30))<(v-.84)*2.2)c=[c[0]*.55,c[1]*.68,c[2]*.45];if(hsh(bq*3+ai,row*7+1)>.93&&fu>.6&&fv<.4)c=[c[0]*.45,c[1]*.45,c[2]*.45];
  const sl=igKorn(u*.7+hx*.05,v*.4);if(sl<.85)c=c.map(q=>q*.85);return c};
// Kleine Pixelschrift 3×5 für Kreide und Inschriften
const IGF={A:'010101111101101',B:'110101110101110',C:'011100100100011',D:'110101101101110',E:'111100110100111',F:'111100110100100',G:'011100101101011',I:'111010010010111',L:'100100100100111',M:'101111111101101',N:'101111111111101',O:'010101101101010',Q:'010101101111011',R:'110101110101101',S:'011100010001110',T:'111010010010010',U:'101101101101111',X:'101101010101101',V:'101101101101010','.':'000000000000010',' ':'000000000000000'};
const igGlyph=(txt,u,v)=>{const n=txt.length,cw=1/n,ci=Math.floor(u/cw),ch=txt[ci];if(!ch||!IGF[ch])return false;const gx=Math.floor((u-ci*cw)/cw*4),gy=Math.floor(v*5);if(gx>2||gy<0||gy>4)return false;return IGF[ch][gy*3+gx]==='1'};
// Katakomben: helles Mauerwerk mit Nischen und Schädeln
const igEPkata=(u,v,hx,hy)=>{const bu=Math.floor(u*4),bv=Math.floor(v*7+(bu%2)*.5),n=hsh(bu*5+Math.floor(hx*2),bv*3+Math.floor(hy*2)),fu=u*4-bu,fv=(v*7+(bu%2)*.5)%1;
  let c=[150+n*24,140+n*20,118+n*16];if(fu<.05||fv<.08)c=[96,88,74];
  const ni=hsh(Math.floor(hx*1.2+hy*.8)*7,3)>.35,nu=(u*2)%1,typ=hsh(Math.floor(hx*1.2+hy*.8)*3,11);if(ni&&v>.3&&v<.66&&nu>.16&&nu<.84){c=[30,24,20];const su=(nu-.5)/.26,sv=(v-.5)/.12;
    if(typ<.6){if(su*su+sv*sv<.7)c=[214,204,178];if((Math.abs(su+.3)<.14||Math.abs(su-.3)<.14)&&Math.abs(sv+.1)<.22)c=[26,20,18];if(Math.abs(su)<.08&&Math.abs(sv-.35)<.12)c=[40,32,26];if(v>.6&&Math.abs(nu-.5)<.3)c=[196,186,160]}
    else if(typ<.85){if(v>.55&&v<.62)c=[200,190,164];if(v>.5&&v<.55&&Math.abs(nu-.36)<.05)c=[200,190,164]}
    else{if(Math.abs(nu-.5)<.06&&v>.48)c=[226,214,180];if(Math.abs(nu-.5)<.03&&v>.42&&v<.48)c=[255,210,110]}}
  return c};
// Ausstattung der Kammern: Fackel, Kreidebuchstabe, Gegenstand (einmal je Stollennetz berechnet)
function igEPdeko(G,s){if(igEPdeko.k===IG_N)return igEPdeko.L;const L=[],eb=s.irrEb||1,knoten=[...new Set(IG_STEPS.flatMap(q=>[q.at,q.to]))];
  for(const k of knoten){const c=IG_N[k];if(!c)continue;const ws=IG_SEG.filter(([a,b])=>a===k||b===k).map(([a,b])=>{const o=IG_N[a===k?b:a];return Math.atan2(o[1]-c[1],o[0]-c[0])});
    if(k==='S')ws.push(Math.atan2(-1,-1));
    const frei=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;if(ws.every(w=>{let d=Math.abs(a-w)%(2*Math.PI);if(d>Math.PI)d=2*Math.PI-d;return d>.62}))frei.push(a)}
    if(!frei.length)continue;const h=hsh(k.charCodeAt(0)*13,(igS().irrSeed||1)%997),wand=a=>{let r=.1;while(r<1.2&&igFrei(G,c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r))r+=.02;return [c[0]+Math.cos(a)*(r-.06),c[1]+Math.sin(a)*(r-.06)]};
    const pickA=(i)=>frei[Math.floor((h*7.3+i*.37)%1*frei.length)],a1=pickA(0);let a2=frei.find(a=>{let d=Math.abs(a-a1);if(d>Math.PI)d=2*Math.PI-d;return d>.9&&d<2.2})??pickA(1),a3=frei.find(a=>{let d1=Math.abs(a-a1),d2=Math.abs(a-a2);if(d1>Math.PI)d1=2*Math.PI-d1;if(d2>Math.PI)d2=2*Math.PI-d2;return d1>.7&&d2>.7})??pickA(2);
    L.push({k,p:wand(a1),h:.52,w:.17,z0:.36,art:'fackel'});
    L.push(k==='S'?{k,p:wand(a2),h:.2,w:.46,z0:.4,art:'kreide',txt:'E.R.'}:{k,p:wand(a2),h:.34,w:.26,z0:.36,art:'kreide',txt:k,ring:true});
    // Ebene 1: je Ort ein eigener Gegenstand
    if(eb===1){const ein=(q,d)=>[q[0]+(c[0]-q[0])*d,q[1]+(c[1]-q[1])*d],w1=wand(a1);
      if(k==='S')L.push({k,p:w1,h:.56,w:.23,z0:.34,art:'fackel0',eins:true});
      if(k==='A'){  // Brunnen seitlich: weg von den Gängen, in die tiefste Nische, nie dort, wo die Figur steht
        const gw=[];for(const [u1,u2] of IG_SEG){if(u1!==k&&u2!==k)continue;const o=IG_N[u1===k?u2:u1];gw.push(Math.atan2(o[1]-c[1],o[0]-c[0]))}
        // Mittelpunkt so wählen, dass der ganze Brunnen (Radius ~0.21) frei steht und Abstand zur Figur hat
        const frei=(x,y,R)=>{for(let i=0;i<14;i++){const w=i/14*6.283;if(!igFrei(G,x+Math.cos(w)*R,y+Math.sin(w)*R))return false}return igFrei(G,x,y)};let best=null;
        for(const [R,gmin,dmin] of [[.3,.6,.5],[.27,.4,.42],[.25,.3,.36]]){if(best)break;for(let w=0;w<6.283;w+=.05){const gm=Math.min(...gw.map(g=>Math.abs(Math.atan2(Math.sin(w-g),Math.cos(w-g)))),9);if(gm<gmin)continue;for(let d0=dmin;d0<=1.2;d0+=.03){const x=c[0]+Math.cos(w)*d0,y=c[1]+Math.sin(w)*d0;if(!frei(x,y,R))continue;const sc=Math.min(gm,1.4)+Math.min(d0,.75);if(!best||sc>best[0])best=[sc,x,y];break}}}
        if(best)L.push({k,p:[best[1],best[2]],h:.26,w:.52,art:'brunnen',mitte:true,eins:true})}
      if(k==='F'){// Nische dort, wo die Wand am weitesten weg ist und links und rechts Platz bleibt
        const wr=a=>{let r=.1;while(r<2.2&&igFrei(G,c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r))r+=.02;return r};let bw=igFreiGrid.nische?igFreiGrid.nische.a:frei[0];const wp=[c[0]+Math.cos(bw)*(wr(bw)-.02),c[1]+Math.sin(bw)*(wr(bw)-.02)];L.push({k,p:wp,h:.6,w:.5,art:'moenchrest',eins:true})}
      if(k==='B')L.push({k,p:w1,h:.62,w:.34,art:'kandelaber',eins:true});
      if(k==='D'){const wr=a=>{let r=.1;while(r<1.3&&igFrei(G,c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r))r+=.02;return r},nah=[a1,a2,a3,...frei].filter(a=>wr(a)<1.2).sort((x,y)=>wr(x)-wr(y));if(nah.length<3)nah.push(...[a1,a2,a3]);const [b1]=nah,b2=nah.find(a=>{let d=Math.abs(a-b1)%6.283;if(d>Math.PI)d=6.283-d;return d>.5})??nah[1],b3=nah.find(a=>{let d1=Math.abs(a-b1)%6.283,d2=Math.abs(a-b2)%6.283;if(d1>Math.PI)d1=6.283-d1;if(d2>Math.PI)d2=6.283-d2;return d1>.5&&d2>.5})??nah[2];for(const a of [b1,b2])L.push({k,p:wand(a),h:.15,w:.11,z0:.4,art:'oellampe',eins:true})}}
    const typ=Math.floor(h*4.99);
    if(eb===2){L.push(typ%2?{k,p:wand(a3),h:.24,w:1.05,z0:.42,art:'tafel',txt:['MEMENTO MORI','REQUIESCAT','IN PACE','MORS VINCIT'][typ%4]}:{k,p:wand(a3),h:.42,w:.34,art:'urne'});L.push(typ<2?{k,p:wand((a3+a1)/2),h:.22,w:.5,art:'knochen'}:{k,p:wand((a3+a2)/2),h:.5,w:.2,art:'leuchter'})}
    else L.push(typ===0?{k,p:wand(a3),h:.66,w:.16,z0:.22,art:'kette'}:typ===1?{k,p:wand(a3),h:.32,w:.3,art:'eimer'}:typ===2?{k,p:wand(a3),h:.52,w:.36,art:'fass'}:{k,p:wand(a3),h:.42,w:.42,art:'kiste'})}
  igEPdeko.k=IG_N;igEPdeko.L=L;return L}
// Pixel-Sprites für die Ich-Perspektive (einmal erzeugt): Farbe je Pixel, 0 = durchsichtig, e = leuchtet selbst
const IGSP={};
function igSpr(name){if(IGSP[name])return IGSP[name];if(IGSPC[name]){const c=IGSPC[name](),w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,px=new Array(w*h).fill(null);for(let i=0;i<w*h;i++)if(d[i*4+3]>127)px[i]={c:[d[i*4],d[i*4+1],d[i*4+2]],e:false};return IGSP[name]={w,h,px,frames:1}}const def=IGSPDEF[name];const w=def.w,h=def.h,px=new Array(w*h).fill(null);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)px[y*w+x]=def.f(x,y,w,h);return IGSP[name]={w,h,px,frames:def.frames||1}}
const IGP={k:[24,16,12],w:[72,46,26],W:[112,72,40],L:[150,100,56],l:[184,132,78],i:[44,44,52],I:[84,84,96],J:[132,132,146],s:[58,52,46],S:[96,88,78],T:[132,122,108],U:[166,156,140],b:[170,160,136],B:[214,204,178],c:[96,52,30],C:[140,80,44],D:[182,112,62],g:[200,160,70],f:[255,140,40],F:[255,200,80],G:[255,246,200],h:[200,168,140],H:[226,196,166],r:[110,40,30]};
const sp=c=>c?{c:IGP[c],e:'fFG'.includes(c)}:null;
const IGSPDEF={
 kiste:{w:16,h:15,f:(x,y,w,h)=>{if(x===0||y===0||x===w-1||y===h-1)return sp('k');const fr=x<=2||x>=w-3||y<=2||y>=h-3;if(fr){if((x===1||y===1))return sp('l');if((x===2&&y>1)||(y===2&&x>1))return sp('L');return sp('W')}
   const d1=Math.abs((x-2)-(y-2)*(w-5)/(h-5)),d2=Math.abs((w-3-x)-(y-2)*(w-5)/(h-5));if(d1<1||d2<1)return sp('L');if(d1<1.8||d2<1.8)return sp('w');return sp((y%4===0)?'w':'W')}},
 fass:{w:14,h:18,f:(x,y,w,h)=>{const hw=4.6+2*Math.sin(Math.PI*(y+.5)/h),dx=x+.5-w/2;if(Math.abs(dx)>hw)return null;if(Math.abs(dx)>hw-1||y===0||y===h-1)return sp('k');if(y<=2)return sp(Math.abs(dx)<hw-2?'w':'W');
   if(y===4||y===5||y===h-5||y===h-4)return sp(y===4||y===h-5?'J':'I');const r=dx/hw;return sp(r<-.45?'l':r<0?'L':r<.5?'W':'w')}},
 eimer:{w:12,h:12,f:(x,y,w,h)=>{const dx=x+.5-w/2;if(y<4){const rr=Math.hypot(dx,(y-4)*1.3);return Math.abs(rr-4.6)<.7?sp('I'):null}const hw=3.4+(y-4)*.25;if(Math.abs(dx)>hw)return null;if(Math.abs(dx)>hw-1||y===h-1)return sp('k');if(y===4)return sp('J');return sp(dx<-1?'J':dx<1.5?'I':'i')}},
 kette:{w:7,h:26,f:(x,y,w,h)=>{const dx=x-3;if(y<20){const ph=y%4,ring=ph<2?Math.abs(dx)===1&&true:Math.abs(dx)<=0;if(ph===0&&Math.abs(dx)<=1)return sp('J');if(ph===1&&Math.abs(dx)===1)return sp('I');if(ph===2&&dx===0)return sp('I');if(ph===3&&dx===0)return sp('i');return null}
   const yy=y-20;if((x===0||x===6)&&yy<5)return sp('I');if(yy===5&&x>0&&x<6)return sp('I');if(yy===0&&(x===1||x===5))return sp('J');return null}},
 urne:{w:12,h:16,f:(x,y,w,h)=>{const dx=x+.5-w/2,prof=y<2?2.6:y<4?1.8:y<6?3.2:y<13?4.6+Math.sin((y-6)/7*Math.PI)*.8:3.6-(y-13)*.4;if(Math.abs(dx)>prof){if(y>=4&&y<=7&&Math.abs(dx)<prof+2&&Math.abs(Math.abs(dx)-prof-1.3)<.8)return sp('c');return null}
   if(Math.abs(dx)>prof-1||y===0||y===h-1)return sp('k');if(y===8||y===9)return sp('g');const r=dx/prof;return sp(r<-.3?'D':r<.4?'C':'c')}},
 knochen:{w:18,h:9,f:(x,y,w,h)=>{const sk=Math.hypot(x-12,(y-3.2)*1.15);if(sk<3.6){if(sk>3)return sp('k');if((Math.abs(x-11)<.6||Math.abs(x-13.4)<.6)&&Math.abs(y-3)<.8)return sp('k');if(y>=5&&(x===11||x===13))return sp('k');return sp(x<12?'B':'b')}
   const bones=[[1,7,9,5],[3,8,10,8],[0,4,6,7],[5,6,14,8]];for(const [x0,y0,x1,y1] of bones){const L=Math.hypot(x1-x0,y1-y0),u=Math.max(0,Math.min(1,((x-x0)*(x1-x0)+(y-y0)*(y1-y0))/(L*L))),d=Math.hypot(x0+u*(x1-x0)-x,y0+u*(y1-y0)-y);if(d<.7||((u===0||u===1)&&d<1.2))return sp(u<.5?'B':'b')}return null}},
 leuchter:{w:9,h:20,frames:3,f:(x,y,w,h)=>{if(y>=17)return (x>=1&&x<=7)?sp(y===17?'J':'I'):null;if(y>=7&&x===4)return sp('I');if(y===7&&x>=2&&x<=6)return sp('I');if(y>=3&&y<7&&x>=3&&x<=5)return sp(x===3?'B':'b');if(y<3&&x===4)return sp(y===0?'G':'F');return null}},
 fackel:{w:7,h:20,frames:3,f:(x,y,w,h)=>{if(y>=17&&y<19&&x>=1&&x<=5)return sp('i');if(y>=9&&y<17&&(x===3||x===4))return sp(x===3?'L':'w');if(y>=7&&y<9&&x>=2&&x<=5)return sp('i');return null}},
 pfeiler:{w:16,h:58,f:(x,y,w,h)=>{const c=x+.5-w/2;
   if(y<8){const hw=y<2?8:y<4?7.4:6-(y-4)*.6;if(Math.abs(c)>hw)return null;if(y===0||Math.abs(c)>hw-1)return sp('k');if(y<2)return sp(c<0?'U':'T');const lf=(Math.floor((x+y)/2)%2);return sp(lf?'T':'S')}
   if(y>h-7){const hw=y>h-3?8:y>h-5?7:5.6;if(Math.abs(c)>hw)return null;if(y===h-1||Math.abs(c)>hw-1)return sp('k');return sp(y===h-6||y===h-4?'U':c<0?'T':'S')}
   if(Math.abs(c)>5)return null;if(Math.abs(c)>4.2)return sp('k');const f=c/4.2,sh=[-.62,0,.62].map(m=>Math.abs(f-m));const m=Math.min(...sh);if(m>.25)return sp('s');return sp(f<-.3?'U':f<.2?'T':'S')}},
 leiter:{w:10,h:34,f:(x,y,w,h)=>{if(x===1||x===8)return sp(x===1?'L':'w');if(x===0||x===9)return sp('k');if(y%5===2&&x>1&&x<8)return sp('W');if(y%5===3&&x>1&&x<8)return sp('w');return null}},
 fackel0:{w:14,h:34,f:(x,y,w,h)=>{  // erloschene Fackel: Holzstiel (rund schattiert), Eisenkorb, verkohlter Lappen, Wandhalter mit Ring
   const sh=(xs,cols)=>cols[Math.max(0,Math.min(cols.length-1,Math.floor((x-xs[0])/(xs[1]-xs[0]+1)*cols.length)))];
   if(y>=24&&y<=29&&x>=2&&x<=11){if(y===24)return sp(x===2||x===11?'i':'J');if(y===29)return sp('k');if((x===3||x===10)&&(y===26||y===27))return sp(y===26?'U':'s');return sp(x<5?'I':x>9?'s':'i')}  // Wandplatte
   if(y>=19&&y<=21&&x>=3&&x<=10)return sp(y===19?'J':y===21?'k':sh([3,10],['I','J','J','I','i','i','s','k']));  // Ring
   if(y>=12&&y<=31&&x>=5&&x<=8)return sp(y===31?'k':sh([5,8],['l','L','W','w']));  // Stiel
   if(y>=6&&y<=11){const r=3.6-(y-6)*.32,dx=x+.5-7;if(Math.abs(dx)<=r){if(y===6)return sp(Math.abs(dx)>r-1?'i':'J');if(y===11)return sp('i');if(Math.abs(dx)>r-.8)return sp('k');if(Math.round(dx+.5)%2===0&&y>6&&y<10)return sp('k');return sp(dx<-1?'J':dx<1?'I':'i')}}  // Eisenkorb
   if(y>=1&&y<=5){const r=2.8-Math.max(0,1.5-y)*.8,dx=x+.5-7;if(Math.abs(dx)<=r){if((x+y*2)%5===0)return sp('S');if(y===1)return sp('s');return sp(dx<0?'s':'k')}}  // verkohlter Lappen
   return null}},
 brunnen:{w:24,h:16,f:(x,y,w,h)=>{const dx=x+.5-12,cy=4.6,ry=4.2,rx=11.4,ro=Math.hypot(dx/rx,(y+.5-cy)/ry),ri=Math.hypot(dx/8.8,(y+.5-cy)/2.9),bot=h-1-ry*(1-Math.sqrt(Math.max(0,1-(dx/rx)**2)))*.9;
   if(ri<1){if(ri>.84)return sp('k');return sp((x%3===1||y===Math.round(cy))?(y<cy?'I':'J'):'k')}  // Gitter über dem dunklen Schacht
   if(ro<1&&y<cy+1)return sp(ro>.93?'k':hsh(Math.floor(Math.atan2(y+.5-cy,dx)*4),3)>.5?'U':'T');
   if(Math.abs(dx)>rx||y>bot)return null;if(y>bot-1||Math.abs(dx)>rx-1)return sp('k');
   const row=Math.floor((y-cy)/2.5),ang=Math.asin(Math.max(-1,Math.min(1,dx/rx))),seg=Math.floor(ang*3.2+row*.5);if(Math.abs((ang*3.2+row*.5)-seg)<.12||Math.abs(((y-cy)/2.5)-row)<.2)return sp('s');return sp(dx<-6?'U':dx<4?'T':'S')}},
 krone0:{w:22,h:12,f:(x,y,w,h)=>{const dx=(x+.5-11)/10,dy=(y+.5-8)/3.2,r=Math.hypot(dx,dy);if(Math.abs(r-1)<.17)return sp(dy>0?'J':'i');for(const a of [.4,1.3,2.3,2.9,-.5]){const px=Math.round(11+10*Math.cos(a)),py=Math.round(8+3.2*Math.sin(a))-1;if(x===px&&y<=py&&y>=py-2)return sp(y===py-2?'B':'b')}if(y<6&&Math.abs(x-(2+y*1.6))<.8)return sp(y%2?'I':'J');if(Math.abs(x-11)<.6&&y>=5&&y<8)return sp('I');return null}},
 kandelaber:{w:15,h:24,f:(x,y,w,h)=>{if(y>=21&&y<23&&x>=4&&x<=10)return sp(y===21?'J':'I');if(y===23&&(x<=1||x>=13||x===6))return sp('B');if(y>=9&&y<21&&x===7)return sp('I');if(y===9&&x>=2&&x<=12)return sp('I');if(y>=7&&y<9&&(x===2||x===12||x===7))return sp('J');if(y>=3&&y<7&&(x===2||x===7||x===12))return sp(y===3?'B':'b');if(y===6&&(x===1||x===8))return sp('B');return null}},
 oellampe:{w:9,h:8,f:(x,y,w,h)=>{if(y<4)return null;const dx=x+.5-4;if(y===4)return (x>=5&&x<=6)?sp('k'):null;if(y===5)return x>=1&&x<=7?sp(x<3?'D':'C'):null;if(y===6)return x>=0&&x<=7?sp(x===0||x===7?'k':x<3?'C':'c'):null;if(y===7)return x>=2&&x<=6?sp('k'):null;return null}},
 grube:{w:22,h:8,f:(x,y,w,h)=>{const dx=(x+.5-11)/10.5,dy=(y+.5-4.6)/3.4,r=Math.hypot(dx,dy),ri=Math.hypot(dx/.62,(y+.5-4.4)/1.7);if(r>1&&y<5)return null;if(ri<1)return sp(ri>.8?'s':'k');if(r<1)return sp(hsh(x,y*3)>.8?'U':y<4?'T':'S');if(y>=5&&Math.abs(dx)<1-.08*(y-5))return sp(hsh(x*3,y)>.75?'s':'S');return null}},
 schaufel:{w:22,h:6,f:(x,y,w,h)=>{if(x<=12){const yy=4.6-x*.3;if(Math.abs(y-yy)<.6)return sp(y<yy?'L':'w');if(x===12&&Math.abs(y-yy+1)<.6)return sp('l');return null}if(x>=15&&x<=20){const t=(x-15)/5;if(y>=1+t&&y<=5-t*.6)return sp(y===1||x===20?'k':x<17?'J':'I')}return null}},
 truemmer:{w:48,h:26,f:(x,y,w,h)=>{const top=26-(19*Math.exp(-(((x-23)/11)**2))+7*Math.exp(-(((x-8)/5)**2))+8*Math.exp(-(((x-39)/5)**2)));if(y<top)return null;
   if(Math.abs((y-6)-(x-12)*.42)<1.3&&x>10&&x<40&&y>top+1)return sp(Math.abs((y-6)-(x-12)*.42)<.5?'L':'w');
   const row=Math.floor(y/4),ox=(row%2)*3,cx=Math.floor((x+ox)/6),id=hsh(cx*7+3,row*5+1),fx=(x+ox)%6,fy=y%4;if(y<top+1)return sp('k');
   if(fx===5||fy===3)return sp(id>.5?'k':'s');if(fx===0||fy===0)return sp(id>.7?'B':'U');return sp(id>.66?'T':id>.33?'S':'b')}},
 sarkophag:{w:34,h:16,f:(x,y,w,h)=>{if(y<6){if(y===0&&(x<2||x>w-3))return null;if(y===0||x===0||x===w-1)return sp('k');
     const body=y>=1&&y<=3&&x>8&&x<w-6,head=Math.hypot(x-6.5,y-2.2)<2.1;if(head)return sp(x<7?'B':'b');if(body){if(Math.abs(x-w/2)<1)return sp('T');return sp(y===1?'B':'b')}if(x>w-6&&x<w-2&&y>=1&&y<=3)return sp('U');return sp(y===5?'s':y===1?'U':'T')}
   if(x===0||x===w-1||y===h-1)return sp('k');if(y===6)return sp('s');const ax=(x-2)%8,ar=y-8;if(x>=2&&x<w-2&&ar>=0&&ar<6){const cx=ax-3.5;if(ax===0||ax===7)return sp('T');const top=Math.abs(cx)*.9;if(ar>top&&Math.abs(cx)<3)return sp(ar>4?'s':'S');if(Math.abs(ar-top)<.8&&Math.abs(cx)<3.5)return sp('U')}return sp(x<3?'U':x>w-4?'S':'T')}}};
// Flamme (eigene Animation) für Fackel und Leuchter
const igFlamme=(u,v,t)=>{const wob=Math.sin(t*1.9+v*7)*.08+Math.sin(t*3.7)*.04,fw=.42*Math.pow(1-v,.5)*(v>.85?(1-v)*6:1);const d=Math.abs(u-.5-wob*(1-v));if(d>fw)return null;return d<fw*.35&&v>.25?[255,246,200]:d<fw*.7?[255,200,80]:[255,140,40]};
// Bodenstruktur: Felsboden, Katakombenpflaster, Kryptaplatten; Details verschwinden mit der Entfernung
function igBoden(wx,wy,dd,eb,krypta,t){let base,det;
  if(krypta){const G=igKrGeo(),ux=G?G.U[0]/G.LU:1,uy=G?G.U[1]/G.LU:0,xr=wx*ux+wy*uy,yr=-wx*uy+wy*ux,rw=Math.floor(yr/.62),xs=xr/.86+(rw%2)*.5,cl=Math.floor(xs),qx=xs-cl,qy=yr/.62-rw,hc=hsh(cl*3+7,rw*5);
    base=[(104+hc*22),(96+hc*18),(86+hc*14)];const fl=igKorn(wx*.11+.3,wy*.11+.7),fl2=igKorn(wx*.31+.1,wy*.29+.4);base=base.map(q=>q*(.55+.5*fl)*(fl2<.8?.82:1));det=(qx<.035||qy<.05)?.45:(qx<.07||qy<.1)?1.1:1;
    if((qx<.05||qy<.07)&&hsh(Math.floor(wx*9),Math.floor(wy*9))>.7)base=[64,72,50];const ec=Math.min(qx,1-qx)+Math.min(qy,1-qy);if(ec<.12&&hsh(cl*5+1,rw*9+2)>.6)det*=.6;if(hsh(cl*7,rw*11)>.88&&Math.hypot(qx-.5,qy-.5)<.22){const r2=Math.hypot(qx-.5,qy-.5);det*=r2>.2?.6:.82}{const k1=hsh(cl*11,rw*3),k2=hsh(cl*5+3,rw*13);if(k1>.4){const y0=.15+.7*k2,c1=Math.abs(qy-(y0+(k1-.7)*.8*qx+.05*Math.sin(qx*17+k1*20)+.02*Math.sin(qx*43)));if(c1<.016)det*=.45;else if(c1<.03)det*=.85;
      if(k1>.72){const x0=.2+.6*hsh(cl,rw+5),c2=Math.abs(qx-(x0+.25*(qy-y0)+.04*Math.sin(qy*21+k2*9)));if(c2<.014&&qy>Math.min(y0,.5)-.05)det*=.5}}
      if(k2>.85){const c3=Math.abs(Math.hypot(qx-.1,qy-.9)-.35-.03*Math.sin(Math.atan2(qy-.9,qx-.1)*11));if(c3<.012)det*=.55}}if(hsh(Math.floor(wx*18),Math.floor(wy*18))>.95)det*=.8}
  else if(eb===2){const ox=hsh(Math.floor(wy*2.6),4)*.7,qx=wx*2.6+ox-Math.floor(wx*2.6+ox),qy=wy*2.6-Math.floor(wy*2.6),hc=hsh(Math.floor(wx*2.6+ox)*7,Math.floor(wy*2.6)*3);base=[98+hc*20,96+hc*18,92+hc*16];det=(qx<.09||qy<.09)?.5:(qx<.18||qy<.18)?1.08:1}
  else{const lv=dd<1.3?0:dd<2.4?1:dd<4.2?2:3;return igTexAt(igTexBoden(),lv,wx/4,wy/4)}
  if(krypta||eb===2){const kk=dd<2.5?igKorn(wx*.5,wy*.5):1;base=[base[0]*kk,base[1]*kk,base[2]*kk]}
  if(0){const sx=wx*2.2,sy=wy*2.2,cx=Math.floor(sx),cy=Math.floor(sy);let best=9,sec=9,id=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const px=cx+a+hsh(cx+a,cy+b),py=cy+b+hsh(cx+a+31,cy+b+17),d=Math.hypot(sx-px,sy-py);if(d<best){sec=best;best=d;id=(cx+a)*57+(cy+b)*13}else if(d<sec)sec=d}
    const hc=hsh(id,3);base=[86+hc*22,78+hc*18,68+hc*14];det=sec-best<.09?.5:1;if(hsh(Math.floor(wx*14),Math.floor(wy*14))>.92)det*=.8;if(hsh(id,11)>.93){base=[46,52,58];if(hsh(Math.floor(wx*20),Math.floor(wy*20))>.97)base=[150,170,180]}}
  const fade=Math.min(1,Math.max(0,(dd-1.5)/3));det=det+(1-det)*fade;return [base[0]*det,base[1]*det,base[2]*det]}
// warmes Licht nah, kühles Licht fern; geordnetes Dithering gegen Stufen
const IGBAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16);
const igTon=(col,L,x,y)=>{const q=Math.floor(L*14+IGBAY[(y&3)*4+(x&3)])/14;return [col[0]*q*(.82+.32*q),col[1]*q*(.84+.16*q),col[2]*q*(1.02-.2*q)]};
function igEP(t,s,st,pos,besucht,first){
  if(bg.width!==960){bg.width=960;bg.height=540}
  const G=igFreiGrid(),VW=EPV.W,VH=EPV.H,hor=VH/2,tf=Math.tan(EPV.fov/2),eb=s.irrEb||1;if(GI.yaw===undefined)GI.yaw=Math.PI/4;
  // beim Ankommen zu den Ausgängen drehen
  if(!GI.anim&&!GI.arrow&&st&&GI.blickFuer!==s.irr+'/'+s.irrSeed){GI.blickFuer=s.irr+'/'+s.irrSeed;const w=igBlickGaenge(st,s.irr>0?IG_STEPS[s.irr-1].at:null,EPV.fov);if(w!==null)GI.blick=w}
  igEPdreh();
  const yaw=GI.yaw,deko=igEPdeko(G,s),tm=performance.now()/1000,flk=k=>.86+.1*Math.sin(tm*7.3+k)+.06*Math.sin(tm*13.1+k*2.1)+.05*(hsh(Math.floor(tm*9)+k,5)-.5);
  const O=igOelIst();
  const lam=[],rinne=[];for(const [a,b,f] of rinne){const L=Math.hypot(b[0]-a[0],b[1]-a[1])*f;for(let q=.3;q<L;q+=.7)lam.push([a[0]+(b[0]-a[0])*q/Math.hypot(b[0]-a[0],b[1]-a[1]),a[1]+(b[1]-a[1])*q/Math.hypot(b[0]-a[0],b[1]-a[1]),flk(q*7)*.85])}
  const RS=rinne.map(([a,b,f])=>{const dx=b[0]-a[0],dy=b[1]-a[1];return[a[0],a[1],dx,dy,dx*dx+dy*dy,f]}),KRV=!!(IG_SEE&&s.irr>=igKr()&&eb===1);
  const rvz=GI.rev?(performance.now()-GI.rev)/1000:99,boost=rvz<.25?rvz/.25:Math.max(0,1-(rvz-.25)/3.2),vio=Math.max(rvz<4?boost*boost:0,s.irrNachgef?.35:0);
  const fl=flk(0)*(1-(1-O)*.35*Math.abs(Math.sin(tm*17)+Math.sin(tm*5.3)*.6));
  const lqx=pos[0]+Math.cos(yaw)*.25+Math.sin(yaw)*.22,lqy=pos[1]+Math.sin(yaw)*.25-Math.cos(yaw)*.22;
  const KRD=IG_SEE&&s.irr>=igKr()&&eb===1&&boost<.05?.78:1,licht=(x,y,d0)=>{const d=Math.hypot(x-lqx,y-lqy)*.85+d0*.15;let l=Math.max(0,1-d/(4.6*fl*(.4+.6*O)*(1+5*boost)*(KRD<1?.82:1)));l=l*l*(3-2*l)*fl*O*(1+.4*boost)*KRD;for(const q of lam){const e=Math.hypot(x-q[0],y-q[1]);if(e<3.4){const k=1-e/3.4;l=Math.max(l,.95*q[2]*k*k*(3-2*k))}}return Math.min(1.15,Math.max(lam.length?.05:.006+.006*O,l))};
  const c=SCN.irrgang.epc||(SCN.irrgang.epc=document.createElement('canvas'));if(c.width!==VW||c.height!==VH){c.width=VW;c.height=VH}const x2=c.getContext('2d'),im=(SCN.irrgang.epi&&SCN.irrgang.epi.width===VW)?SCN.irrgang.epi:(SCN.irrgang.epi=x2.createImageData(VW,VH)),D=im.data;
  const zb=new Float32Array(VW),geh=GI.anim&&performance.now()>GI.anim.t0,bob=geh?(igTakt()||0)*2.2-1.1:0,shk=GI.wackel>0?Math.sin(t*3)*2:IGDIG.t0?(()=>{const el=(performance.now()-IGDIG.t0)/1000;return IGDIG.hits.some(h=>el>h&&el<h+.3)?Math.sin(performance.now()/22)*3:0})():0,hz=hor+bob-(()=>{let tg=0;if(eb===1){igObj1(s);for(const o of igObj1.boden||[]){const dx=o.c[0]-pos[0],dy=o.c[1]-pos[1],dd=Math.hypot(dx,dy),da=Math.abs(Math.atan2(Math.sin(Math.atan2(dy,dx)-yaw),Math.cos(Math.atan2(dy,dx)-yaw)));if(dd<1.4&&da<.8)tg=Math.max(tg,VH*.2*Math.min(1,(1.4-dd)/.7)*(1-da/.8))}}GI.nick=(GI.nick||0)+(tg-(GI.nick||0))*.08;return GI.nick})();
  for(let cx=0;cx<VW;cx++){const off=(cx/VW-.5)*2*tf,ra=yaw-Math.atan(off),dx=Math.cos(ra),dy=Math.sin(ra),cosr=Math.cos(ra-yaw);
    let tt=.05,hit=false;for(;tt<9;tt+=.03){if(!igFrei(G,pos[0]+dx*tt,pos[1]+dy*tt)){hit=true;break}}
    if(hit){let lo=tt-.03,hi=tt;for(let k=0;k<6;k++){const m=(lo+hi)/2;if(igFrei(G,pos[0]+dx*m,pos[1]+dy*m))lo=m;else hi=m}tt=hi}
    const hx=pos[0]+dx*tt,hy=pos[1]+dy*tt,perp=Math.max(.05,tt*cosr),lh=VH*.72/perp,top=hz-lh/2,bot=hz+lh/2;zb[cx]=perp;
    const u=((hx*1.31+hy*1.73)%1+1)%1,balk=((hx+hy)*.5%1+1)%1<.06&&hsh(Math.floor((hx+hy)*.5),7)>.62&&eb!==2,L=hit?licht(hx,hy,tt):0,inKr=hit&&IG_SEE&&igInPoly([hx,hy],IG_SEE,.25);
    for(let y=0;y<VH;y++){const i=(y*VW+cx)*4;let col=[4,3,3];
      if(y>=top&&y<bot&&hit){const v=(y-top)/lh;const lv=lh>110?0:lh>55?1:lh>27?2:3;let w0=eb===2?igEPkata(u,v,hx,hy):inKr?igEPgew(u,v,hx,hy):balk?[92+20*hsh(cx,1),62,36]:igEPfels(u,v,hx,hy,t,lv);if(eb===2||inKr||balk){const kk=lv<2?igKorn((hx*1.31+hy*1.73)*.5,v*.5):1;w0=[w0[0]*kk,w0[1]*kk,w0[2]*kk]}if(balk&&v<.05)w0=[60,40,24];col=igTon(w0,L,cx,y)}
      else if(y>=bot||(!hit&&y>hz)){const rd=VH*.36/(y-hz+.5),dd=rd/cosr,wx=pos[0]+dx*dd,wy=pos[1]+dy*dd;col=igTon(igBoden(wx,wy,dd,eb,IG_SEE&&igInPoly([wx,wy],IG_SEE),t),licht(wx,wy,dd),cx,y);
        for(const r of RS){const ex=wx-r[0],ey=wy-r[1],tq=(ex*r[2]+ey*r[3])/r[4];if(tq<0||tq>1)continue;const dq=Math.abs(ex*r[3]-ey*r[2])/Math.sqrt(r[4]);if(dq<.1){if(tq<=r[5]){const fz=hsh(Math.floor(wx*24)+(t>>1),Math.floor(wy*24));col=fz>.78?[255,236,160]:fz>.45?[255,170,60]:fz>.18?[214,86,28]:[96,32,14]}else col=[col[0]*.4,col[1]*.4,col[2]*.4]}else if(dq<.2&&tq<=r[5])col=[Math.min(255,col[0]*1.5+40),Math.min(255,col[1]*1.3+18),col[2]]}}
      else if(y<top){const rd=VH*.36/(hz-y+.5),dd=rd/cosr,wx=pos[0]+dx*dd,wy=pos[1]+dy*dd;let vd=null;
        if(KRV&&igInPoly([wx,wy],IG_SEE,.3)){const sl=1/rd,rmax=Math.min(hit?perp:9,2.7/sl);let r0=rd,r1=null;for(let r=rd;r<rmax;r+=.07){const q=r/cosr;if(r*sl>=igGewZ(pos[0]+dx*q,pos[1]+dy*q)){r1=r;break}r0=r}
          if(r1!==null){for(let k=0;k<4;k++){const m=(r0+r1)/2,q=m/cosr;if(m*sl>=igGewZ(pos[0]+dx*q,pos[1]+dy*q))r1=m;else r0=m}const q=r1/cosr,px=pos[0]+dx*q,py=pos[1]+dy*q;vd=igTon(igGewF(px,py),licht(px,py,q)*.92,cx,y)}
          else if(hit){const hh=(1/sl>0?(perp*sl-1):0),w=igEPgew(u,.03,hx,hy),k2=Math.max(.35,1-hh*.5);vd=igTon([w[0]*k2,w[1]*k2,w[2]*k2],L*.9,cx,y)}}
        if(vd)col=vd;else{const n=igTexAt(igTexBoden(),dd<1.6?1:dd<3?2:3,wx/4+.37,wy/4+.61);col=igTon([n[0]*.6,n[1]*.58,n[2]*.56],licht(wx,wy,dd)*.6,cx,y)}}
      D[i]=col[0];D[i+1]=col[1];D[i+2]=col[2];D[i+3]=255}}
  // Billboards: Leiter, Ausstattung, Pfeiler, Trümmer
  const bills=[],SARG=[];if(IG_N.S)bills.push({p:[IG_N.S[0]-.58,IG_N.S[1]-.58],h:1.05,w:.34,art:'leiter'});for(const d of deko){/* Gegenstände je Ort: als 3D-Körper in igObj1 */}
  if(IG_SEE&&s.irr>=igKr()){const KM=[(IG_N.P[0]+IG_N.R[0])/2,(IG_N.P[1]+IG_N.R[1])/2],ein=(q,d)=>{const L=Math.hypot(KM[0]-q[0],KM[1]-q[1])||1;return[q[0]+(KM[0]-q[0])/L*d,q[1]+(KM[1]-q[1])/L*d]};
    {const P=IG_N.P,Q=IG_N.Q,Rr=IG_N.R,E=IG_N.E,D=IG_N.D,mx=(P[0]+Rr[0])/2,my=(P[1]+Rr[1])/2,ux=Q[0]-P[0],uy=Q[1]-P[1],L=Math.hypot(ux,uy),vx=Rr[0]-Q[0],vy=Rr[1]-Q[1],L2=Math.hypot(vx,vy);
      for(const [a,b] of [[-.22,0],[.22,0],[0,-.22],[0,.22]]){const sx=mx+ux*a+vx*b,sy=my+uy*a+vy*b,t2=Math.max(0,Math.min(1,((sx-D[0])*(E[0]-D[0])+(sy-D[1])*(E[1]-D[1]))/((E[0]-D[0])**2+(E[1]-D[1])**2))),dd2=Math.hypot(D[0]+(E[0]-D[0])*t2-sx,D[1]+(E[1]-D[1])*t2-sy);if(dd2>.9&&igInPoly([sx,sy],IG_SEE,-0))SARG.push({c:[sx,sy],u:[ux/L,uy/L],w:[-uy/L,ux/L],hl:.58,hw:.27,H:.6})}
      for(const k of ['P','R','Q'])bills.push({p:ein(IG_N[k],.3),h:.42,w:.42,z0:.58,art:'spinne'});
      {const G=igKrGeo();if(G){const cc=[G.Pc[0]+G.U[0]*.5+G.V[0]*.5,G.Pc[1]+G.U[1]*.5+G.V[1]*.5];bills.push({p:cc,h:.95,w:.62,z0:.95,art:'krone'})}}}if(s.irr===igKr()){for(const [a,b,f] of rinne){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let q=.15;q<L*f;q+=.32)bills.push({p:[a[0]+(b[0]-a[0])*q/L,a[1]+(b[1]-a[1])*q/L],h:.16+.08*hsh(Math.floor(q*10),3),w:.09,art:'flamm',ph:q*5})}}
    const cxk=(IG_SEE[0][0]+IG_SEE[2][0])/2,cyk=(IG_SEE[0][1]+IG_SEE[2][1])/2;0}
  const fx=Math.cos(yaw),fy=Math.sin(yaw);let ZP=igSargZeichnen(SARG,D,pos,fx,fy,VW,VH,tf,hz,zb,licht,cx=>0,igTon);if(IG_SEE&&s.irr>=igKr()&&eb===1){const KO=igKrObjekte(s);if(KO){if(!ZP)ZP=new Float32Array(VW*VH).fill(1e9);igKr3D(KO,D,ZP,pos,fx,fy,VW,VH,tf,hz,zb,licht,[lqx,lqy])}}if(eb===1){const OB=igObj1(s);if(igObj1.bog&&igObj1.bog.length){if(!ZP)ZP=new Float32Array(VW*VH).fill(1e9);igZwickel(igObj1.bog,D,ZP,pos,fx,fy,VW,VH,tf,hz,zb,licht)}if(OB.length){if(!ZP)ZP=new Float32Array(VW*VH).fill(1e9);igObj1Zeichnen(OB,D,ZP,pos,fx,fy,VW,VH,tf,hz,zb,licht,[lqx,lqy])}}bills.sort((a,b)=>Math.hypot(b.p[0]-pos[0],b.p[1]-pos[1])-Math.hypot(a.p[0]-pos[0],a.p[1]-pos[1]));
  for(const bl of bills){const rx=bl.p[0]-pos[0],ry=bl.p[1]-pos[1],dep=rx*fx+ry*fy,lat=rx*fy-ry*fx;if(dep<.15)continue;const sx=VW/2+lat/dep*(VW/2)/tf,sc=VH*.72/dep,wpx=bl.w*sc*1.4,hpx=bl.h*sc,base=hz+sc/2,b2=base-(bl.z0||0)*sc,L=licht(bl.p[0],bl.p[1],dep);
    const spr=(IGSPDEF[bl.art]||IGSPC[bl.art])?igSpr(bl.art):null,x0=Math.floor(sx-wpx/2),x1=Math.ceil(sx+wpx/2);
    // Schatten am Boden unter stehenden Dingen
    if(spr&&!bl.z0&&bl.art!=='leiter'){for(let cx=Math.max(0,x0);cx<Math.min(VW,x1);cx++){if(zb[cx]<dep-.05)continue;const uu=(cx-x0)/(x1-x0);const sh=1-Math.pow(Math.abs(uu-.5)*2,2);for(let y=Math.floor(b2-1);y<Math.min(VH,b2+Math.max(1,sc*.05));y++){if(y<0)continue;const i=(y*VW+cx)*4,k=1-.55*sh;D[i]*=k;D[i+1]*=k;D[i+2]*=k}}}
    for(let cx=Math.max(0,x0);cx<Math.min(VW,x1);cx++){if(zb[cx]<dep-.05)continue;const u=(cx-(sx-wpx/2))/wpx;
      for(let y=Math.max(0,Math.floor(b2-hpx));y<Math.min(VH,b2);y++){if(ZP&&ZP[y*VW+cx]<dep)continue;const v=(y-(b2-hpx))/hpx;let col=null,em=false;
        if(spr){const px=spr.px[Math.min(spr.h-1,Math.floor(v*spr.h))*spr.w+Math.min(spr.w-1,Math.floor(u*spr.w))];if(px){col=px.c;em=px.e}
          if(bl.art==='flamm'){const f=igFlamme(u,v,tm*7+bl.ph);if(f){col=f;em=true}}
          if(bl.art==='fackel'&&v<.36){const f=igFlamme(u,v/.36,tm*6+bl.p[0]);if(f){col=f;em=true}}
          if(bl.art==='leuchter'&&v<.16){const f=igFlamme(u,v/.16,tm*6+bl.p[1]);if(f){col=f;em=true}}
          }
        else if(bl.art==='kreide'){if(igGlyph7(bl.txt,u,v,bl.ring)){if(hsh(cx*7+y,Math.floor(u*31))>.08){col=[222,218,206];em=.5*O}}}
        else if(bl.art==='rechnung'){const l1=igGlyph7('X+3=7',u,v/.42),l2=igGlyph7('X=4?',u*1.25,(v-.56)/.42),st1=Math.abs(v-(.21+.06*(u-.5)))<.035&&u>.02&&u<.98;if(l1||l2||st1){if(hsh(cx*7+y,Math.floor(u*41))>.03){col=[214,210,198];em=.45}}}
        else if(bl.art==='tafel'){const fr=u<.03||u>.97||v<.08||v>.92;col=fr?[104,96,84]:[146,138,124];if(!fr){const g1=igGlyph7(bl.txt,(u-.05)/.9,(v-.18)/.64),g2=igGlyph7(bl.txt,(u-.05)/.9,(v-.18-.06)/.64);if(g1)col=[64,58,50];else if(g2)col=[176,168,152]}}
        else if(bl.art==='krone'){const ry=(v-.86)/.06,rx=(u-.5)/.46,ring=Math.abs(Math.hypot(rx,ry)-1)<.16;
          if(Math.abs(u-.5)<.012&&v<.7&&Math.floor(v*60)%2===0)col=[70,64,60];else if(v>=.7&&v<.84&&Math.abs(Math.abs(u-.5)-(v-.7)*3.2)<.02)col=[60,54,50];
          else if(ring&&v>.8)col=ry>0?[84,76,70]:[120,110,100];else{for(let k=0;k<7;k++){const a=k/7*6.283+.3,px=.5+.46*Math.cos(a),py=.86+.06*Math.sin(a);if(Math.sin(a)<-.2)continue;if(Math.abs(u-px)<.018&&v<py&&v>py-.07){col=[206,196,172];break}if(Math.abs(u-px)<.03&&Math.abs(v-py)<.01){col=[70,64,58];break}}}}
        else if(bl.art==='spinne'){if((Math.abs(u-v)<.03||Math.abs(u-.5)<.02&&v<.6||Math.abs(Math.hypot(u,v)-.5)<.02||Math.abs(Math.hypot(u,v)-.3)<.02)&&u+v<1.1){col=[200,200,196];em=.35}}
        if(col){const i=(y*VW+cx)*4,LL=em===true?1:em?Math.max(em,L):L,o=em===true?col:igTon(col,LL,cx,y);D[i]=o[0];D[i+1]=o[1];D[i+2]=o[2]}}}}
  if(vio>.01){const w=vio*.55;for(let i=0;i<D.length;i+=4){const lu=Math.min(1,(D[i]+D[i+1]+D[i+2])/360);D[i]=D[i]*(1-.1*w)+30*w*lu;D[i+1]=D[i+1]*(1-.16*w)+18*w*lu;D[i+2]=Math.min(255,D[i+2]*(1+.2*w)+40*w*lu)}}
  x2.putImageData(im,0,0);
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#120e0c';g.fillRect(0,0,960,540);g.drawImage(c,0,0,VW,VH,shk*3,0,600,540);
  {if(eb===2){g.globalCompositeOperation='multiply';g.fillStyle='#d8e0ee';g.fillRect(0,0,600,540);g.globalCompositeOperation='source-over'}
   for(let i=0;i<26;i++){const a=hsh(i,1),b=hsh(i,2),x=((a*600+tm*(8+b*14)+Math.sin(tm*.7+i)*14)%600+600)%600,y=((b*540+Math.sin(tm*.4+i*2)*30+tm*(3+a*5))%540+540)%540,d=Math.hypot(x-300,y-300)/300,al=Math.max(0,.55-d*.5)*(.6+.4*Math.sin(tm*2+i));if(al<=0)continue;g.fillStyle=`rgba(255,236,190,${al.toFixed(3)})`;g.fillRect(x|0,y|0,3,3)}}
  {const gx=236*2.1,gy=200*2.1,gr=g.createRadialGradient(gx,gy,10,gx,gy,330);const LV=!!s.irrNachgef,c1=LV?'200,160,255':'255,190,100',c2=LV?'180,140,250':'255,170,80';gr.addColorStop(0,`rgba(${c1},${(.2*fl*O).toFixed(3)})`);gr.addColorStop(.5,`rgba(${c2},${(.07*fl*O).toFixed(3)})`);gr.addColorStop(1,`rgba(${c2},0)`);g.globalCompositeOperation='lighter';g.fillStyle=gr;g.fillRect(0,0,600,540);g.globalCompositeOperation='source-over'}
  if(rvz<9){g.setTransform(2.1,0,0,2.1,0,0);const fa=Math.max(0,Math.min(1,(9-rvz)/3));for(let i=0;i<16;i++){const ag=((rvz*.35+i/16)%1),x=234+Math.sin(ag*5+i*2.3)*16*ag+Math.sin(rvz*1.1+i)*3,y=146-ag*110,a=(1-ag)*ag*.5*fa*Math.min(1,rvz*2),r=1+ag*3;g.fillStyle=`rgba(${190+i%3*15},${160+i%2*20},255,${a.toFixed(3)})`;g.fillRect(Math.round(x-r),Math.round(y-r*.7),Math.round(r*2),Math.round(r*1.4))}g.setTransform(1,0,0,1,0,0)}
  igArmLaterne(t,geh,fl,O);igArmHacke(O,fl);
  // Bussola: vorne ist oben, Achsen mit Pfeilspitzen
  g.setTransform(3,0,0,3,0,0);g.setLineDash([]);{const cx0=22,cy0=146;g.fillStyle='rgba(18,14,12,.88)';g.beginPath();g.arc(cx0,cy0,16,0,Math.PI*2);g.fill();g.strokeStyle='#c8a46e';g.lineWidth=1;g.stroke();
   g.fillStyle='#f2d48a';g.beginPath();g.moveTo(cx0,cy0-17.5);g.lineTo(cx0-3,cy0-21.5);g.lineTo(cx0+3,cy0-21.5);g.closePath();g.fill();
   for(const [th,col,lb] of [[0,'#e05a4a','x'],[Math.PI/2,'#5ab05a','y']]){const a=-Math.PI/2-(th-yaw),ex=cx0+Math.cos(a)*10,ey=cy0+Math.sin(a)*10;g.strokeStyle=col;g.lineWidth=1.6;g.beginPath();g.moveTo(cx0,cy0);g.lineTo(ex,ey);g.stroke();g.fillStyle=col;g.beginPath();g.moveTo(cx0+Math.cos(a)*13,cy0+Math.sin(a)*13);g.lineTo(ex+Math.cos(a+2.2)*2.6,ey+Math.sin(a+2.2)*2.6);g.lineTo(ex+Math.cos(a-2.2)*2.6,ey+Math.sin(a-2.2)*2.6);g.closePath();g.fill();g.font='6px "Pixelify Sans",monospace';g.fillText(lb,cx0+Math.cos(a)*14.5-1.6,cy0+Math.sin(a)*14.5+2.2)}}
  if(IGDIG.t0){const el=(performance.now()-IGDIG.t0)/1000;g.setTransform(1,0,0,1,0,0);
    for(const h0 of IGDIG.hits){const a=el-h0;if(a<0)continue;if(a<.7)for(let i=0;i<22;i++){const an=hsh(i,h0*7)*3.14+3.14,v0=120+hsh(i,h0*9)*220,x=300+Math.cos(an)*v0*a,y=380+Math.sin(an)*v0*a*.8+260*a*a,sz=2+Math.floor(hsh(i,h0*3)*4);g.fillStyle=i%3?'#8a7c68':'#b0a088';g.fillRect(x|0,y|0,sz,sz)}
      if(a>3.2)continue;for(let i=0;i<24;i++){const ang=i*2.4+h0,rr=30+a*150*(.6+.4*hsh(i,h0*10)),x=300+Math.cos(ang)*rr*1.5,y=390-a*70+Math.sin(ang)*rr*.45,R0=34+a*80,al=Math.max(0,.4*(1-a/3.2));const gr=g.createRadialGradient(x,y,0,x,y,R0);gr.addColorStop(0,`rgba(176,164,146,${al.toFixed(3)})`);gr.addColorStop(1,'rgba(176,164,146,0)');g.fillStyle=gr;g.fillRect(x-R0,y-R0,2*R0,2*R0)}}
    if(el>IGDIG.hits[2]+.2)igStaubDecke(Math.min(1,(el-IGDIG.hits[2]-.2)/1.1),el)}
  igDrehPfeile();igEPkarte(t,s,st,pos,besucht,yaw);igKartenRahmen()}
// Arm mit Ärmel, die Hand hält die Laterne am Bügel; sie pendelt beim Gehen
function igArmLaterne(t,geh,fl,O){if(O==null)O=1;const LAV=!!igS().irrNachgef;const Z=2.1;g.setTransform(Z,0,0,Z,0,0);g.imageSmoothingEnabled=false;const P=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(a,b,w,h)},tm=performance.now()/1000,sw=Math.sin(tm*(geh?5.6:1.3))*(geh?.16:.04),
    bobY=geh&&igTakt()!==null?igTakt()*4:Math.sin(tm*1.1)*1,hx=236,hy=Math.round(140+bobY),k=Math.max(.75,Math.min(1.12,fl)),an=Math.atan2(200-hy,330-hx);
  // Laterne am Bügel: Glas und Flamme jedes Bild neu, Gehäuse als schattiertes Pixelbild wie Hand und Ärmel
  g.save();g.translate(hx-2,hy+6);g.rotate(sw);
  P(-11,17,22,33,'#1a1614');g.globalAlpha=Math.min(1,.04+O*.96);
  {const gl0=g.createLinearGradient(0,17,0,50);gl0.addColorStop(0,LAV?'#f6ecff':k>.95?'#fff0b0':'#ffe29a');gl0.addColorStop(.55,LAV?'#cfaef5':'#ffc860');gl0.addColorStop(1,LAV?'#8a5cc8':'#d8802a');g.fillStyle=gl0;g.fillRect(-11,17,22,33);
    for(let y=17;y<50;y++)for(let x=-11;x<11;x++){const r=Math.hypot(x*.9,(y-40)*.7)/22,b=IGBAY[((y&3)*4)+(x&3)];if(r+b*.12>.62){P(x,y,1,1,LAV?'rgba(80,40,140,.35)':'rgba(150,70,20,.35)')}}}
  g.globalAlpha=1;
  P(-3,41,6,8,'#d8ccb4');P(-3,41,2,8,'#f4ecdc');P(2,41,1,8,'#a89a80');P(-3,48,6,1,'#8a7c64');P(-1,40,2,1,'#3a2a1a');
  if(O>.03){const fh=(11+Math.sin(tm*9)*1.5+Math.sin(tm*14)*1)*(.22+.78*Math.min(1,O));g.fillStyle=LAV?'#a868f0':'#ff9a30';g.beginPath();g.ellipse(0,40-fh/2,1.4+2.2*Math.min(1,O),fh/2,0,0,Math.PI*2);g.fill();g.fillStyle=LAV?'#dcc4ff':'#ffd870';g.beginPath();g.ellipse(0,40.5-fh/2.6,2.3,fh/2.8,0,0,Math.PI*2);g.fill();g.fillStyle='#fffbe6';g.beginPath();g.ellipse(0,41-fh/4,1.1,fh/5,0,0,Math.PI*2);g.fill()}
  P(-9,19,1,13,'rgba(255,255,255,.28)');P(-8,19,1,6,'rgba(255,255,255,.18)');P(6,34,1,10,'rgba(255,255,255,.16)');
  {const L=igLatSpr(),q=igLatSpr.tmp||(igLatSpr.tmp=document.createElement('canvas'));q.width=L.width;q.height=L.height;const qx=q.getContext('2d');qx.drawImage(L,0,0);
    const hell=Math.max(.07,Math.min(1,.15+.85*O*Math.min(1.05,fl)));qx.globalCompositeOperation='source-atop';qx.fillStyle=`rgba(8,5,4,${(1-hell).toFixed(3)})`;qx.fillRect(0,0,q.width,q.height);g.drawImage(q,-IGL.ox,-IGL.oy)}
  const gl=g.createRadialGradient(0,34,2,0,34,60);gl.addColorStop(0,LAV?`rgba(200,160,255,${(.2*k*O).toFixed(3)})`:`rgba(255,200,110,${(.2*k*O).toFixed(3)})`);gl.addColorStop(1,LAV?'rgba(200,160,255,0)':'rgba(255,200,110,0)');g.fillStyle=gl;g.fillRect(-60,-26,120,120);g.restore();
  // Hand und Ärmel (einmal als Pixelbild gerechnet), mit dem Laternenlicht abgedunkelt
  {const H=igHandSpr(),q=igHandSpr.tmp||(igHandSpr.tmp=document.createElement('canvas'));q.width=H.width;q.height=H.height;const qx=q.getContext('2d');qx.drawImage(H,0,0);
    const hell=Math.max(.06,Math.min(1,.12+.88*O*Math.min(1.05,fl)));qx.globalCompositeOperation='source-atop';qx.fillStyle=`rgba(8,5,4,${(1-hell).toFixed(3)})`;qx.fillRect(0,0,q.width,q.height);
    g.drawImage(q,Math.round(hx-2-IGH.ox),Math.round(hy+5-IGH.oy))}
g.setTransform(3,0,0,3,0,0)}
// Linke Hand mit Spitzhacke: Stiel durch die Faust, Kopf oben; schwingt um die Schulter unten links
function igHackeSpr(){if(igHackeSpr.c)return igHackeSpr.c;const W=300,H=330,FX=190,FY=130,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),P=(a,b,w,h,col)=>{q.fillStyle=col;q.fillRect(a,b,w,h)};
  const ax=FX-4,ay=FY+22,hx=FX+16,hy=FY-92,n=Math.ceil(Math.hypot(hx-ax,hy-ay)),dx=(hx-ax)/n,dy=(hy-ay)/n;
  for(let k=-2;k<=n+4;k++){const x=Math.round(ax+dx*k),y=Math.round(ay+dy*k);P(x-4,y,9,1,'#1e120a')}
  for(let k=-2;k<=n+4;k++){const x=Math.round(ax+dx*k),y=Math.round(ay+dy*k),gr=hsh(k>>2,5)>.7;P(x-3,y,2,1,'#c48a52');P(x-1,y,3,1,gr?'#6e4626':'#94602f');P(x+2,y,2,1,'#5a3a1c')}
  const T=k=>{const t=k/26;return[hx+k,hy+Math.round(7*t*t)-1]},th=k=>Math.abs(k)>22?2:Math.abs(k)>14?3:Math.abs(k)>6?5:6;
  for(let k=-27;k<=27;k++){const [x,y]=T(k),h=th(k);P(x,y-2,1,h+4,'#141418')}
  for(let k=-26;k<=26;k++){const [x,y]=T(k),h=th(k);for(let r=0;r<h;r++)P(x,y+r,1,1,r===0?(Math.abs(k)<16?'#f2f6fc':'#c8ced8'):r>=h-1&&h>2?'#4e525c':r>=h-2&&h>3?'#7a808c':'#a2aab6')}
  P(hx-4,hy-7,9,16,'#141418');P(hx-3,hy-6,7,14,'#4a4e58');P(hx-3,hy-6,2,14,'#8a909a');P(hx-1,hy-7,3,2,'#94602f');
  q.drawImage(igArmLangSpr(),FX-330,FY-40);igHackeSpr.c=c;igHackeSpr.f=[FX,FY];return c}
function igArmHacke(O,fl){const el=IGDIG.t0?(performance.now()-IGDIG.t0)/1000:-1;if(el<0)return;const S=igHackeSpr(),[FX,FY]=igHackeSpr.f,q=igHackeSpr.tmp||(igHackeSpr.tmp=document.createElement('canvas'));q.width=S.width;q.height=S.height;const qx=q.getContext('2d');qx.drawImage(S,0,0);
  const hell=Math.max(.08,Math.min(1,.14+.86*O*Math.min(1.05,fl)));qx.globalCompositeOperation='source-atop';qx.fillStyle=`rgba(8,5,4,${(1-hell).toFixed(3)})`;qx.fillRect(0,0,q.width,q.height);
  let an=0;for(const h of IGDIG.hits){const a=el-h;if(a>-.5&&a<=-.12)an=-.55*Math.sin((a+.5)/.38*Math.PI/2);else if(a>-.12&&a<=0)an=-.55+1.15*((a+.12)/.12);else if(a>0&&a<.55)an=.6*(1-a/.55)}
  const rise=Math.max(0,1-el/.45),py=rise*rise*90;g.setTransform(2.1,0,0,2.1,0,0);g.imageSmoothingEnabled=false;const px0=-30,py0=230;g.save();g.translate(px0,py0+py);g.rotate(an);g.drawImage(q,(70-px0)-FX,(140-py0)-FY);g.restore();g.setTransform(3,0,0,3,0,0)}
// Staub, der die Sicht verschluckt (Ende Krypta) und sich auf der nächsten Ebene wieder auflöst
let IGSTAUB=0,IGSTAUBT=0,IGSTAUBL=0;const IGSTAUBD=6.5;// Dauer des Auflösens in Sekunden
function igStaubDecke(a,tm){if(a<=0)return;g.setTransform(1,0,0,1,0,0);g.fillStyle=`rgba(150,140,124,${Math.min(1,Math.pow(a,1.7)*1.08).toFixed(3)})`;g.fillRect(0,0,600,540);
  for(let i=0;i<26;i++){const ai=Math.max(0,Math.min(1,a*1.5-hsh(i,11)*.5)),al=.55*Math.sqrt(ai);if(al<.004)continue;const x=(i*.618034+.11)%1*600+Math.sin(tm*.6+i)*40,y=(i+.5)/26*540+Math.cos(tm*.5+i*1.7)*30-tm*6+30,R=(70+hsh(i,9)*90)*(1.25-.25*ai);const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,`rgba(${i%2?196:122},${i%2?184:112},${i%2?166:98},${al.toFixed(3)})`);gr.addColorStop(1,'rgba(150,140,124,0)');g.fillStyle=gr;g.fillRect(x-R,y-R,2*R,2*R)}}
// Schrift 5×7 für Kreide (mit Kreis) und Inschriften
const IGF7={A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','11110','10001','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','11110','10000','10000','10000','11111'],F:['11111','10000','11110','10000','10000','10000','10000'],G:['01111','10000','10000','10011','10001','10001','01111'],I:['11111','00100','00100','00100','00100','00100','11111'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10001','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','01010','01010','00100'],X:['10001','01010','00100','00100','00100','01010','10001'],'.':['00000','00000','00000','00000','00000','01100','01100'],' ':['00000','00000','00000','00000','00000','00000','00000']};
Object.assign(IGF7,{'2':['01110','10001','00001','00110','01000','10000','11111'],'3':['11110','00001','00001','01110','00001','00001','11110'],'4':['00010','00110','01010','10010','11111','00010','00010'],'7':['11111','00001','00010','00100','01000','01000','01000'],'=':['00000','00000','11111','00000','11111','00000','00000'],'+':['00000','00100','00100','11111','00100','00100','00000'],'?':['01110','10001','00001','00110','00100','00000','00100']});
const igGlyph7=(txt,u,v,ring)=>{if(ring){const r=Math.hypot(u-.5,(v-.5)*1.05);if(Math.abs(r-.44)<.045)return true;const s=.62;u=(u-.5)/s+.5;v=(v-.5)/s+.5}if(u<0||u>=1||v<0||v>=1)return false;const n=txt.length,cw=1/n,ci=Math.floor(u/cw),ch=IGF7[txt[ci]];if(!ch)return false;const gx=Math.floor((u-ci*cw)/cw*6),gy=Math.floor(v*7);if(gx>4||gy>6)return false;return ch[gy][gx]==='1'};
// Elias' Karte: das Koordinatensystem mit allem, was man schon kennt
// Weg auf der Karte wie mit Feder gezogen: fein gestrichelt, Richtungsspitze in der Mitte, der letzte Gang kräftiger
function igPfad(M){const ks=[...GI.known];g.lineCap='round';ks.forEach((i,n)=>{const [a,b]=IG_SEG[i],[ax,ay]=M(...IG_N[a]),[bx,by]=M(...IG_N[b]),neu=n===ks.length-1,col=neu?'rgba(70,40,18,.95)':'rgba(90,58,30,.6)';
  g.strokeStyle=col;g.lineWidth=neu?3.2:2.2;g.setLineDash(neu?[9,5]:[6,5]);g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.setLineDash([]);
  const L=Math.hypot(bx-ax,by-ay);if(L>30){const ux=(bx-ax)/L,uy=(by-ay)/L,mx=(ax+bx)/2+ux*5,my=(ay+by)/2+uy*5,s2=neu?8:6.5;g.fillStyle=col;g.beginPath();g.moveTo(mx,my);g.lineTo(mx-ux*s2-uy*s2*.55,my-uy*s2+ux*s2*.55);g.lineTo(mx-ux*s2+uy*s2*.55,my-uy*s2-ux*s2*.55);g.closePath();g.fill()}});g.lineCap='butt'}
function igKnoten(qx,qy){g.fillStyle='#ead9b0';g.strokeStyle='rgba(70,40,18,.9)';g.lineWidth=2;g.beginPath();g.arc(qx,qy,4.5,0,Math.PI*2);g.fill();g.stroke()}
function igHalo(tx,x,y,col){g.lineJoin='round';g.strokeStyle='rgba(234,217,176,.95)';g.lineWidth=5;g.strokeText(tx,x,y);g.fillStyle=col;g.fillText(tx,x,y)}
// Beschriftungen auf der Karte: jede bekommt die erste freie Lage um ihren Punkt (rechts oben, rechts unten, links oben, ...), damit sich nichts überdeckt
let IGLB=[],IGLBX=[];const igLabel=(tx,qx,qy,col,font)=>IGLB.push({tx,qx,qy,col,font});
function igLabelsDraw(x0,x1,y0,y1,extra){const boxes=[],dots=[...IGLB.map(l=>[l.qx,l.qy]),...(extra||[]),...IGLBX];const hit=(b,c)=>b[0]<c[0]+c[2]&&c[0]<b[0]+b[2]&&b[1]<c[1]+c[3]&&c[1]<b[1]+b[3];
  for(const l of IGLB){g.font=l.font;const w=g.measureText(l.tx).width,h=17,C=[[10,-24],[10,4],[-w-10,-24],[-w-10,4],[-w/2,-30],[-w/2,10],[14,-10],[-w-14,-10],[10,-40],[-w-10,-40],[10,20],[-w-10,20]];let best=null,bs=1e9;
    for(const [dx,dy] of C){const b=[l.qx+dx-2,l.qy+dy,w+4,h];let sc=0;if(b[0]<x0||b[0]+b[2]>x1||b[1]<y0||b[1]+b[3]>y1)sc+=1000;for(const c of boxes)if(hit(b,c))sc+=100;for(const [px,py] of dots)if(hit(b,[px-6,py-6,12,12]))sc+=10;if(sc<bs){bs=sc;best=b}if(sc===0)break}
    boxes.push(best);igHalo(l.tx,best[0]+2,best[1]+13,l.col)}IGLB=[];IGLBX=[]}
function igEPkarte(t,s,st,pos,besucht,yaw){IGLB=[];IGLBX=[];g.setTransform(1,0,0,1,0,0);const X0=600,BW=360;
  g.fillStyle='#ead9b0';g.fillRect(X0,0,BW,540);g.fillStyle='#6a4424';g.fillRect(X0,0,6,540);
  g.fillStyle='#4a3018';g.font='bold 26px "STIX Two Text",serif';g.fillText(_`Elias' Karte`,X0+24,40);
  const sc=17.2,cx=X0+180,cy=250,M=(x,y)=>[cx+x*sc,cy-y*sc];
  g.lineWidth=1;g.strokeStyle='rgba(150,120,80,.35)';g.beginPath();for(let k=-9;k<=9;k++){g.moveTo(...M(k,-9));g.lineTo(...M(k,9));g.moveTo(...M(-9,k));g.lineTo(...M(9,k))}g.stroke();
  const pfeil=(a,b,col,w,dash)=>{const [x0,y0]=M(...a),[x1,y1]=M(...b),an=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<2)return;if(w>=3)for(let f=0;f<=1;f+=Math.min(1,8/L))IGLBX.push([x0+(x1-x0)*f,y0+(y1-y0)*f]);g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1-Math.cos(an)*w*2.5,y1-Math.sin(an)*w*2.5);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-Math.cos(an-.42)*w*4.5,y1-Math.sin(an-.42)*w*4.5);g.lineTo(x1-Math.cos(an+.42)*w*4.5,y1-Math.sin(an+.42)*w*4.5);g.fill()};
  pfeil([-9.3,0],[9.4,0],'#b0402e',2);pfeil([0,-9.3],[0,9.4],'#3d8a44',2);g.font='italic 21px "STIX Two Text",serif';g.fillStyle='#b0402e';g.fillText('x',M(8.7,0)[0]-4,M(0,0)[1]+24);g.fillStyle='#3d8a44';g.fillText('y',M(0,9)[0]+8,M(0,9.2)[1]+6);
  g.fillStyle='#7a5a36';g.font='15px "STIX Two Text",serif';for(const k of [-8,-4,4,8]){g.fillText(igN(k),M(k,0)[0]-6,M(0,0)[1]+16);g.fillText(igN(k),M(0,0)[0]+5,M(0,k)[1]+5)}
  // See: Ufer PQ und QR mit den Pfählen
  // Wasserfleck: die Karte ist am See verwischt
  const krFertig=IG_SEE&&(s.irr>igKr()||(s.irr===igKr()&&GI.arrow&&GI.arrow.zer));
  if(krFertig){g.fillStyle='rgba(122,104,84,.35)';g.strokeStyle='#5a4632';g.lineWidth=3;g.beginPath();g.moveTo(...M(...IG_N.P));for(const k of ['Q','R','E','P'])g.lineTo(...M(...IG_N[k]));g.fill();g.stroke();
    for(const k of ['P','Q','R','E']){const [qx,qy]=M(...IG_N[k]);g.fillStyle='#5a4632';g.beginPath();g.arc(qx,qy,6,0,Math.PI*2);g.fill();g.fillStyle='#3a2a18';g.font='16px "STIX Two Text",serif';if(k!=='E')igLabel(`${igLbl(k)}(${igN(IG_N[k][0])}; ${igN(IG_N[k][1])})`,qx,qy,'#3a2a18','16px "STIX Two Text",serif')}}
  // bekannte Gänge und Stümpfe
  igPfad(M);g.lineWidth=2.5;
  if(s.irr<IG_STEPS.length){g.setLineDash([3,4]);g.strokeStyle='rgba(122,82,48,.45)';g.beginPath();for(const [i] of st.show){if(GI.known.has(i))continue;const [a,b]=IG_SEG[i],A=IG_N[a],B=IG_N[b],L=Math.hypot(B[0]-A[0],B[1]-A[1]),e=[A[0]+(B[0]-A[0])/L*1.1,A[1]+(B[1]-A[1])/L*1.1];g.moveTo(...M(...A));g.lineTo(...M(...e))}g.stroke();g.setLineDash([])}
  g.lineCap='butt';
  if(IG_SEE&&s.irr===igKr()&&!krFertig){const xs=IG_SEE.map(q=>q[0]),ys=IG_SEE.map(q=>q[1]),x0=Math.min(...xs)-.9,x1=Math.max(...xs)+.9,y0=Math.min(...ys)-.9,y1=Math.max(...ys)+.9,pts=[],sd=(s.irrSeed||1)%991;
    const kante=(ax,ay,bx,by,n,o)=>{for(let k=0;k<n;k++){const u=k/n,j=(hsh(k*17+o,sd)-.5)*.7;pts.push(M(ax+(bx-ax)*u+(ay===by?0:j),ay+(by-ay)*u+(ay===by?j:0)))}};
    kante(x0,y0,x1,y0,14,1);kante(x1,y0,x1,y1,14,2);kante(x1,y1,x0,y1,14,3);kante(x0,y1,x0,y0,14,4);
    g.fillStyle='#e6d4a6';g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill();
    const [ax,ay]=M(x0,y1),[bx,by]=M(x1,y0);g.save();g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.clip();
    g.font='italic 15px "STIX Two Text",serif';const zl=['P + QR = ?','E = Q + ?','x = 3 ... 4?','PE = QR ?','D → E ?','2·PQ ...','E = ( ? ; ? )'];
    for(let r=0;r*20<by-ay+20;r++){const y=ay+14+r*20,x=ax+6+(r%3)*14+hsh(r,sd)*20;g.fillStyle='rgba(58,40,24,.75)';g.fillText(zl[(r+sd)%zl.length],x,y);g.strokeStyle='rgba(58,40,24,.8)';g.lineWidth=1.6;g.beginPath();g.moveTo(x-4,y-5+hsh(r,3)*3);g.lineTo(x+g.measureText(zl[(r+sd)%zl.length]).width+4,y-4-hsh(r,4)*3);g.stroke();if(r%2){g.beginPath();g.moveTo(x-2,y-1);g.lineTo(x+60,y-9);g.stroke()}}
    g.restore();g.strokeStyle='rgba(110,80,50,.55)';g.lineWidth=1.5;g.setLineDash([4,3]);g.beginPath();pts.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.stroke();g.setLineDash([])}
  for(const k of besucht){if(!IG_N[k])continue;const [qx,qy]=M(...IG_N[k]);igKnoten(qx,qy)}
  // Linearkombination: Pfeile a, b, c auf der Karte, Nummern an den Gängen
  const KF=['#c0392b','#2e7d3a','#2a5aa8'];
  if(st&&st.art==='kombiG'&&!GI.arrow&&!GI.anim){g.font='bold italic 20px "STIX Two Text",serif';st.KP.forEach(([p,q],i)=>{pfeil([...p,0],[...q,0],KF[i],3);const [mx,my]=M((p[0]+q[0])/2,(p[1]+q[1])/2),an=Math.atan2(q[1]-p[1],q[0]-p[0]),ox=-Math.sin(an)*14,oy=-Math.cos(an)*14;g.fillStyle=KF[i];g.fillText('abc'[i],mx+ox-5,my+oy+6);g.fillRect(mx+ox-5,my+oy-11,10,1.5);g.beginPath();g.moveTo(mx+ox+8,my+oy-10.3);g.lineTo(mx+ox+3,my+oy-13.5);g.lineTo(mx+ox+3,my+oy-7);g.fill()});
}
  // Kreidepfeil zum Ablesen
  if(st&&st.art==='ablesen'&&s.irr===0&&!GI.arrow&&!GI.anim)pfeil(IG_N[st.at],IG_N[st.to],'#2b2b2b',3);
  // Vektor beim Gehen: erst x, dann y gestrichelt, dann ganz
  if(GI.arrow){const [a,b]=GI.arrow,el=(performance.now()-(GI.arrow.t0||0))/600;if(GI.arrow.zer&&st&&st.art==='kombiG'){let p=a.slice();for(let i=0;i<3;i++){const q=[p[0]+st.K[i]*st.V[i][0],p[1]+st.K[i]*st.V[i][1],0],f=Math.min(1,el-i);if(f>0)pfeil(p,[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,0],KF[i],3,[7,6]);p=q}if(el>3)pfeil(a,b,'#c99a1e',4)}else if(GI.arrow.zer){const p1=[b[0],a[1]],gl=(u,v,f)=>[u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f];if(el>0)pfeil(a,gl(a,p1,Math.min(1,el)),'#d0503c',3,[7,6]);if(el>1)pfeil(p1,gl(p1,b,Math.min(1,el-1)),'#3d8a44',3,[7,6]);if(el>2)pfeil(a,b,'#c99a1e',4)}else pfeil(a,b,'#c0392b',4)}
  // Beschriftung der besuchten Kammern
  for(const k of besucht){if(!IG_N[k])continue;const [qx,qy]=M(...IG_N[k]);igLabel(`${igLbl(k)}${k==='S'?' ':''}(${igN(IG_N[k][0])}; ${igN(IG_N[k][1])})`,qx,qy,'#3a2410','16px "STIX Two Text",serif')}igLabelsDraw(X0+18,X0+338,60,520,[M(pos[0],pos[1])]);
  if(st&&st.art==='kombiG'&&!GI.arrow&&!GI.anim)st.opt.forEach((v,i)=>{const A=IG_N[st.at],L=Math.hypot(v[0],v[1]),ux=v[0]/L,uy=v[1]/L,lim=8.6,tm=Math.min(7,...[[ux,A[0]],[uy,A[1]]].map(([u,p])=>u>0?(lim-p)/u:u<0?(-lim-p)/u:99)),[ax,ay]=M(A[0]+ux*1.1,A[1]+uy*1.1),[qx,qy]=M(A[0]+ux*tm,A[1]+uy*tm);g.strokeStyle='#3a2410';g.lineWidth=2;g.setLineDash([3,3]);g.beginPath();g.moveTo(ax,ay);g.lineTo(qx,qy);g.stroke();g.setLineDash([]);g.fillStyle='#3a2410';g.beginPath();g.arc(qx,qy,11,0,Math.PI*2);g.fill();g.fillStyle='#ead9b0';g.font='bold 17px "STIX Two Text",serif';g.fillText(String(i+1),qx-4,qy+6)});
  // eigene Position und Blickrichtung
  {const [qx,qy]=M(pos[0],pos[1]);g.fillStyle='rgba(200,60,40,.18)';g.beginPath();g.moveTo(qx,qy);g.arc(qx,qy,40,-yaw-EPV.fov/2,-yaw+EPV.fov/2);g.closePath();g.fill();g.fillStyle='#c0392b';g.beginPath();g.arc(qx,qy,6,0,Math.PI*2);g.fill();g.strokeStyle='#fff3dc';g.lineWidth=2;g.stroke()}
  }
// Umschauen mit den Pfeilen unter der Bussola (gedrückt halten dreht weiter) oder mit den Pfeiltasten
const IGDP=[[8,165,-1],[24,165,1]];
function igDrehPfeile(){g.setTransform(3,0,0,3,0,0);g.setLineDash([]);for(const [x,y,d] of IGDP){const on=GI.dreh===d;g.fillStyle=on?'rgba(70,52,30,.95)':'rgba(18,14,12,.88)';g.beginPath();g.roundRect?g.roundRect(x,y,14,12,2.5):g.rect(x,y,14,12);g.fill();g.strokeStyle='#c8a46e';g.lineWidth=.7;g.stroke();
  const cx=x+7,cy=y+6;g.fillStyle=on?'#fff0c0':'#f2d48a';g.beginPath();g.moveTo(cx+d*4.5,cy);g.lineTo(cx-d*.5,cy-3.6);g.lineTo(cx-d*.5,cy+3.6);g.closePath();g.fill();g.fillRect(d<0?cx:cx-4,cy-1,4,2)}g.setTransform(1,0,0,1,0,0)}
function igDrehKnoepfe(){layer.querySelectorAll('.igDreh').forEach(b=>b.remove());for(const [x,y,d] of IGDP){const b=document.createElement('button');b.className='hs igDreh';b.dataset.k=d<0?'Nach links schauen':'Nach rechts schauen';b.setAttribute('aria-label',d<0?_`Nach links schauen`:_`Nach rechts schauen`);b.style.cssText=`left:${(x-1)/3.2}%;top:${(y-1)/1.8}%;width:${16/3.2}%;height:${14/1.8}%;z-index:7;touch-action:none`;
  let tm=null;const stop=()=>{clearInterval(tm);tm=null;if(GI.dreh===d)GI.dreh=0};const ok=()=>scene==='irrgang'&&!GI.anim&&!GI.arrow;
  b.onpointerdown=e=>{e.preventDefault();if(!ok())return;try{b.setPointerCapture(e.pointerId)}catch(_e){}GI.blick=null;GI.dreh=d;GI.yaw-=d*.08;clearInterval(tm);tm=setInterval(()=>{if(!ok()){stop();return}GI.yaw-=d*.045},30)};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=stop;b.onclick=e=>e.preventDefault();b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(ok()){GI.blick=null;GI.yaw-=d*.2}}};layer.appendChild(b)}}
function igEPsteuer(){if(igEPsteuer.ok)return;igEPsteuer.ok=true;
  const an=()=>scene==='irrgang'&&!GI.anim&&!GI.arrow;
  document.addEventListener('keydown',e=>{if(!an()||/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))return;GI.blick=null;if(e.key==='ArrowLeft'){GI.yaw+=.12;e.preventDefault()}if(e.key==='ArrowRight'){GI.yaw-=.12;e.preventDefault()}})}

// Ölstand der Laterne: auf Ebene 1 wird sie schwächer und erlischt in der Krypta, bis sie mit Lotion nachgefüllt ist
function igOelSoll(){const s=igS();if((s.irrEb||1)!==1||s.irrNachgef)return 1;const k=igKr();return s.irr>=k?0:Math.max(.22,Math.pow(1-s.irr/k,1.25))}
function igOelIst(){const z=igOelSoll();if(GI.oel==null)GI.oel=z;GI.oel+=(z-GI.oel)*(z>GI.oel?.12:.045);if(Math.abs(z-GI.oel)<.004)GI.oel=z;return GI.oel}
function igLaterneAus(){const s=igS();$('task').classList.remove('show');
  setTimeout(()=>{if(scene!=='irrgang'||igS().irrNachgef)return;
    const opt=s.lotion?[]:[[_`Im Dunkeln tasten`,()=>say(_`Erzähler`,_`Du tastest dich an der Wand entlang. In einer Nische ertastest du ein Tongefäss mit altem Lampenöl.`,[[_`Nachfüllen und anzünden`,igKryptaLicht]])]];
    say(_`Erzähler`,_`Die Flamme deiner Laterne wird immer kleiner. Dann erlischt sie. Stockdunkel. Ohne Licht kommst du nicht weiter.`,opt)},2600)}
// Lotion in die Laterne: Lavendelblitz, dann läuft das Feuer durch die Rinne im Boden
if(typeof USE_ON!=='undefined')USE_ON.lotion=()=>{if(scene!=='irrgang'||igOelSoll()!==0)return false;const s=igS();s.lotion=false;s.lotionWeg=true;save();typeof hud==='function'&&hud();say(me_(),_`Essig und Lavendelöl... Öl brennt!`);igKryptaLicht();return true};
function igKryptaLicht(){const s=igS();s.irrNachgef=true;save();quest&&quest();GI.rev=performance.now();GI.oel=1;try{typeof splay==='function'&&splay('flamme',.8)}catch(e){}
  const Qn=IG_N.Q,Rn=IG_N.R,mx=Qn[0]*.7+Rn[0]*.3,my=Qn[1]*.7+Rn[1]*.3;GI.blick=Math.atan2(my-GI.pos[1],mx-GI.pos[0]);GI.blickFuer=s.irr+'/'+s.irrSeed;
  if(typeof splay==='function')try{splay('feuer',.5)}catch(e){}
  setTimeout(()=>{if(scene!=='irrgang')return;say(_`Erzähler`,_`Die Flamme brennt heller als je zuvor und riecht nach Lavendel. Jetzt siehst du eine Krypta mit Spitzbögen und steinernen Särgen. Drei Säulen stehen noch. Ein Teil des Gewölbes ist eingestürzt, und Trümmer bedecken einen grossen Teil der Krypta. Von der vierten Säule ist nichts mehr zu sehen. Bis hierher ist Elias gekommen.`,[[_`Weiter`,igAufgabe]])},4200)}
// Feuerrinne: von D nach P und Q, dann von Q nach R; Fortschritt je nach Zeit seit dem Anzünden
function igRinne(){const D=IG_N.D,P=IG_N.P,Q=IG_N.Q,Rr=IG_N.R;if(!P||!Q||!Rr)return[];const rv=GI.rev?(performance.now()-GI.rev)/1000:99,tf=rv-2,f1=Math.max(0,Math.min(1,tf/1.3)),f2=Math.max(0,Math.min(1,(tf-1.3)/1.6));
  return[[D,P,f1],[D,Q,f1],[Q,Rr,f2]]}

// Hand, die den Laternenbügel von oben greift, mit einem Stück Ärmel; Pixelbild mit runder Schattierung
const IGH={w:112,h:96,ox:26,oy:28};
function igHandSpr(){if(igHandSpr.c)return igHandSpr.c;const {w,h,ox,oy}=IGH,c=document.createElement('canvas');c.width=w;c.height=h;const x2=c.getContext('2d'),im=x2.createImageData(w,h),D=im.data;
  const ad=[.84,.54],Lv=[-.25,.62,.74],Ln=Math.hypot(...Lv);Lv.forEach((v,i)=>Lv[i]=v/Ln);
  const haut=[[70,40,30],[104,62,44],[140,88,62],[176,120,88],[206,152,114],[230,184,146]],stoff=[[70,58,46],[104,90,72],[140,124,100],[176,160,132],[206,192,164],[228,218,194]];
  // Teile: Kapseln (a,b,r1,r2), in Zeichenreihenfolge (hinten nach vorne)
  const A=(x,y)=>[x,y],caps=[];
  const arm0=[8,-5];caps.push({id:1,t:'stoff',a:[arm0[0]+ad[0]*27,arm0[1]+ad[1]*27],b:[arm0[0]+ad[0]*120,arm0[1]+ad[1]*120],r1:13.5,r2:19});
  caps.push({id:2,t:'haut',a:[arm0[0]-ad[0]*2,arm0[1]-ad[1]*2],b:[arm0[0]+ad[0]*28,arm0[1]+ad[1]*28],r1:8.6,r2:10.5});
  caps.push({id:3,t:'haut',a:[-2,-9],b:[6,-6],r1:11,r2:10.5});
  const fx=[[-9.2,3.3,8],[-3.2,3.4,9],[2.9,3.3,8.5],[8.6,2.9,6.5]];fx.forEach(([x,r,l],i)=>caps.push({id:4+i,t:'haut',a:[x+.6,-7.5],b:[x-.2,l],r1:r,r2:r*.92,fing:true}));
  caps.push({id:8,t:'haut',a:[-10,-11],b:[-14.5,-1],r1:3.9,r2:3.2});
  caps.push({id:9,t:'stoff',cuff:true,a:[arm0[0]+ad[0]*25,arm0[1]+ad[1]*25],b:[arm0[0]+ad[0]*31,arm0[1]+ad[1]*31],r1:14.5,r2:15.5});
  const id=new Int8Array(w*h),col=new Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=x-ox+.5,py=y-oy+.5;let best=null;
    for(const k of caps){const abx=k.b[0]-k.a[0],aby=k.b[1]-k.a[1],L2=abx*abx+aby*aby,tt=Math.max(0,Math.min(1,((px-k.a[0])*abx+(py-k.a[1])*aby)/L2)),cx=k.a[0]+abx*tt,cy=k.a[1]+aby*tt,r=k.r1+(k.r2-k.r1)*tt,dx=px-cx,dy=py-cy,d=Math.hypot(dx,dy);
      if(d<r&&!(k.t==='stoff'&&((px-k.a[0])*abx+(py-k.a[1])*aby)<0)){best={k,tt,nx:dx/r,ny:dy/r,d,r,rand:k.t==='stoff'&&((px-k.a[0])*abx+(py-k.a[1])*aby)/Math.sqrt(L2)<1.6}}}
    if(!best)continue;const {k,tt}=best;let nz=Math.sqrt(Math.max(0,1-best.nx*best.nx-best.ny*best.ny));let nx=best.nx,ny=best.ny;
    let s0,sa=0;
    if(k.t==='stoff'){const along=tt*Math.hypot(k.b[0]-k.a[0],k.b[1]-k.a[1]),acr=nx*ad[1]-ny*ad[0];
      if(!k.cuff){const f=Math.sin(along*.3+2.2*Math.sin(along*.09+acr*1.6)+acr*1.2);ny+=f*.28;nx-=f*.18;nz=Math.max(.05,nz-Math.abs(f)*.1);if(f>.9)sa=-.18;
        if(hsh(Math.floor(px*3)+400,Math.floor(py*3)+400)>.9)sa-=.05}
      else{if(tt>.85)sa=-.12}
      if(best.rand&&k.cuff)sa-=.35}
    if(k.fing){const yy=py;if(Math.abs(yy+1.2)<.55&&Math.abs(nx)<.75)sa=-.22;if(Math.abs(yy-3.4)<.45&&Math.abs(nx)<.6&&k.id!==7)sa=-.12}
    if(k.id===3){const kn=[-9.5,-3.4,2.7,8.4].some(x=>Math.hypot(px-x,py+6.8)<2.2);if(kn)sa+=.1;if(Math.hypot(px+1,py+14)<4)sa+=.06}
    const nl=Math.hypot(nx,ny,nz)||1,dif=Math.max(0,(nx*Lv[0]+ny*Lv[1]+nz*Lv[2])/nl),rim=Math.pow(1-nz/nl,3)*.15;
    let v=.3+.7*dif+rim+sa;const dith=IGBAY[(y&3)*4+(x&3)]-.5;v=Math.max(0,Math.min(.999,v+dith*.12));
    const pal=k.t==='stoff'?stoff:haut;s0=pal[Math.floor(v*pal.length)];id[y*w+x]=k.id;col[y*w+x]=s0}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!id[i])continue;let c=col[i];const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>{const X=x+a,Y=y+b;return X<0||Y<0||X>=w||Y>=h?-1:id[Y*w+X]});
    if(nb.some(n=>n===0))c=c===col[i]&&caps.find(k=>k.id===id[i]).t==='stoff'?[38,32,28]:[64,34,24];
    else if(nb.some((n,j)=>n>0&&n!==id[i]&&j%2===1&&!(id[i]===9&&n===1)&&!(id[i]===1&&n===9)))c=c.map(v=>v*.72);
    const o=i*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}
  x2.putImageData(im,0,0);return igHandSpr.c=c}

// Laternengehäuse: Bügel, Haube, Rahmen, Sockel; runde Schattierung, Licht von innen auf die Kanten am Glas
const IGL={w:36,h:66,ox:18,oy:4};
function igLatSpr(){if(igLatSpr.c)return igLatSpr.c;const {w,h,ox,oy}=IGL,c=document.createElement('canvas');c.width=w;c.height=h;const x2=c.getContext('2d'),im=x2.createImageData(w,h),D=im.data;
  const pal=[[22,16,12],[40,30,22],[60,46,32],[86,66,44],[118,92,60],[154,122,80],[190,156,104]],id=new Int8Array(w*h),col=new Array(w*h);
  const glas=(x,y)=>x>=-11&&x<11&&y>=17&&y<50;
  const teil=(x,y)=>{const r=Math.hypot(x,y-8);if(y<8.5&&r>=8&&r<10.3)return{n:1,nx:x/9,ny:(y-8)/9,rund:true};
    if(y>=4&&y<8&&Math.abs(x)<3+(y-4)*.3)return{n:2,hw:3+(y-4)*.3};
    if(y>=8&&y<15){const hw=5+(y-8)*1.25;if(Math.abs(x)<hw)return{n:2,hw}}
    if(y>=15&&y<17.5&&Math.abs(x)<14)return{n:3,hw:14};
    if(y>=17.5&&y<49.5){if(Math.abs(x)>=10.5&&Math.abs(x)<13)return{n:4,hw:13,post:true};if(Math.abs(Math.abs(x)-4)<.6||(y>=32&&y<33.2&&Math.abs(x)<10.5))return{n:5,hw:11,bar:true};return null}
    if(y>=49.5&&y<53.5&&Math.abs(x)<14)return{n:3,hw:14};if(y>=53.5&&y<57.5&&Math.abs(x)<11.5)return{n:6,hw:11.5};if(y>=57.5&&y<60&&Math.abs(x)<6.5)return{n:7,hw:6.5};return null};
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const x=X-ox+.5,yy=y-oy+.5,t=teil(x,yy);if(!t)continue;let nx,ny=0;
    if(t.rund){nx=t.nx;ny=t.ny}else{nx=x/t.hw;if(t.n===2)ny=-.55;if(t.n===6||t.n===7)ny=.35}
    const nz=Math.sqrt(Math.max(.05,1-nx*nx*.85)),dif=Math.max(0,-nx*.5-ny*.35+nz*.75);let v=.18+.62*dif;
    if(t.n===3&&(Math.abs(yy-15.5)<.6||Math.abs(yy-50)<.6))v+=.12;if(t.n===3&&(Math.abs(yy-17)<.7||Math.abs(yy-49.8)<.7))v+=.2;
    if((t.post||t.bar)&&[-1,1].some(d=>glas(x+d,yy)||glas(x,yy+d)))v+=.22;if(t.n===2&&yy>12&&hsh(X,y)>.8)v-=.08;
    v=Math.max(0,Math.min(.999,v+(IGBAY[(y&3)*4+(X&3)]-.5)*.1));id[y*w+X]=t.n;col[y*w+X]=pal[Math.floor(v*pal.length)]}
  for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;if(!id[i])continue;let c=col[i];const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>{const A=X+a,B=y+b;return A<0||B<0||A>=w||B>=h?0:id[B*w+A]});
    const inGlas=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>glas(X+a-ox+.5,y+b-oy+.5));
    if(nb.some(n=>n===0)&&!inGlas)c=[16,11,8];else if(nb.some((n,j)=>n>0&&n!==id[i]&&j%2===1))c=c.map(v=>v*.7);
    const o=i*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}
  x2.putImageData(im,0,0);return igLatSpr.c=c}

// Gegenstände im Irrgang ausprobieren: jede Antwort passt zur Lage (dunkel oder hell)
(function(){if(typeof USE_ON==='undefined')return;const dunkel=()=>igOelSoll()===0&&!igS().irrNachgef;
  const IGU={
    laterne:()=>dunkel()?_`Die Laterne ist leer. Ohne Brennstoff nützt sie mir nichts.`:_`Die Laterne brennt doch schon.`,
    fernrohr:()=>dunkel()?_`Ein Fernrohr im Stockdunkeln? Was soll das bringen.`:_`Hier unten sehe ich keine fünf Schritte weit. Das Fernrohr hilft mir nicht.`,
    karte:()=>_`Die Schatzkarte hat nichts mit diesen Stollen zu tun.`,
    kompass:()=>dunkel()?_`Ich sehe nicht einmal die Nadel.`:_`Die Nadel zittert. Unter so viel Fels hilft mir der Kompass nicht.`,
    zirkel:()=>dunkel()?_`Im Dunkeln steche ich mich höchstens damit.`:_`Mit dem Zirkel kann ich Kreise ziehen, aber hier hilft er mir nicht weiter.`,
    lineal:()=>dunkel()?_`Im Dunkeln nützt mir das Lineal nichts.`:_`Ein Lineal hilft mir hier nicht. Rechnen muss ich selbst.`,
    fackel:()=>_`Die Fackel ist längst ausgebrannt.`,
    kamm:()=>_`Ein Läusekamm hilft mir hier unten nicht weiter.`,
    seil:()=>(igS().irrEb||1)===1&&igS().irr>=IG_STEPS.length?_`Mit dem Seil räume ich keine Steine weg.`:dunkel()?_`Im Dunkeln weiss ich nicht einmal, wo ich das Seil festmachen soll.`:_`Hier gibt es nichts, wo ich das Seil festmachen könnte.`};
  for(const k in IGU){const alt=USE_ON[k];const f=(t,e)=>{if(scene==='irrgang'&&k==='seil'&&igSeilFehlt()&&!GI.anim&&!busy){if(t==='Eisenhaken')igSeilFest();else say(me_(),_`Hier hält das Seil nicht. Ich brauche etwas, woran ich es festmachen kann.`);return true}if(scene==='irrgang'){say(me_(),IGU[k]());return true}return alt?alt(t,e):false};if(!alt)f.nur='irrgang';USE_ON[k]=f}
  const lo=USE_ON.lotion;USE_ON.lotion=(t,e)=>{if(scene==='irrgang'&&!(igOelSoll()===0&&!igS().irrNachgef)){say(me_(),igS().irrNachgef?_`Die Flasche ist leer. Die Lotion brennt jetzt in meiner Laterne.`:_`Die Laterne brennt noch. Die Lotion spare ich mir auf.`);return true}return lo(t,e)}})();

// Gotisches Kreuzrippengewölbe über der Krypta: Höhe (Wand = 1) und Farbe mit Rippen und Schlusssteinen
// Geometrie der Krypta: vier Bündelpfeiler (je 0.55 von der Ecke nach innen), das Gewölbe spannt sich genau zwischen ihnen
function igKrGeo(){const N=IG_N;if(!N||!N.P||!N.Q||!N.R||!N.E)return null;if(igKrGeo.n===N&&igKrGeo.p===N.P&&igKrGeo.e===N.E)return igKrGeo.g;igKrGeo.n=N;igKrGeo.p=N.P;igKrGeo.e=N.E;const key=[N.P,N.Q,N.R,N.E].join('|');
  const KM=[(N.P[0]+N.R[0])/2,(N.P[1]+N.R[1])/2],ein=(q,d)=>{const L=Math.hypot(KM[0]-q[0],KM[1]-q[1])||1;return[q[0]+(KM[0]-q[0])/L*d,q[1]+(KM[1]-q[1])/L*d]};
  const Pc=ein(N.P,.55),Qc=ein(N.Q,.55),Rc=ein(N.R,.55),Ec=ein(N.E,.55),U=[Qc[0]-Pc[0],Qc[1]-Pc[1]],V=[Rc[0]-Qc[0],Rc[1]-Qc[1]],det=U[0]*V[1]-U[1]*V[0],LU=Math.hypot(...U),LV=Math.hypot(...V);
  const uv=q=>{const dx=q[0]-Pc[0],dy=q[1]-Pc[1];return[(dx*V[1]-dy*V[0])/det,(U[0]*dy-U[1]*dx)/det]},cs=[N.P,N.Q,N.R,N.E].map(uv);
  igKrGeo.k=key;return igKrGeo.g={Pc,Qc,Rc,Ec,U,V,det,LU,LV,KM,ein,sc:Math.max(.45,Math.min(1.4,2.6/((LU+LV)/2))),umin:Math.min(...cs.map(c=>c[0]),-.05),umax:Math.max(...cs.map(c=>c[0]),1.05),vmin:Math.min(...cs.map(c=>c[1]),-.05),vmax:Math.max(...cs.map(c=>c[1]),1.05)}}
function igGewUV(x,y){const G=igKrGeo();if(!G)return[.5,.5];const dx=x-G.Pc[0],dy=y-G.Pc[1];return[(dx*G.V[1]-dy*G.V[0])/G.det,(G.U[0]*dy-G.U[1]*dx)/G.det]}
const igGewG=t=>1-Math.pow(Math.abs(2*t-1),1.55);
// Gewölbehöhe: Gurtbögen zwischen den Pfeilern steigen an, Scheitel in der Mitte, zu den Wänden hin Halbjoche, die auf Wandhöhe enden
function igGewHF(u,v){const G=igKrGeo(),c=t=>Math.max(0,Math.min(1,t)),f=(t,a,b)=>t<0?Math.max(0,1-t/a):t>1?Math.max(0,1-(t-1)/(b-1)):1,fu=G?f(u,G.umin,G.umax):1,fv=G?f(v,G.vmin,G.vmax):1;return[igGewG(c(u)),igGewG(c(v)),fu,fv]}
function igGewZ(x,y){const [u,v]=igGewUV(x,y),[gu,gv,fu,fv]=igGewHF(u,v);return 1+.78*(gu*fv*Math.pow(fu,.6)+gv*fu*Math.pow(fv,.6))}
function igGewF(x,y){const G=igKrGeo(),[u,v]=igGewUV(x,y),kk=igKorn(x*.5,y*.5),s=G?G.sc:1;
  const z=igGewZ(x,y),cur=.3+.7*Math.min(1,(z-1)/1.5);
  if(u<0||u>1||v<0||v>1){const m=Math.min(Math.abs(u<0?u:u>1?u-1:9),Math.abs(v<0?v:v>1?v-1:9));if(m<.05*s)return[170*kk,156*kk,128*kk];if(m<.08*s)return[56,50,42];const fu2=u<0?u/G.umin:u>1?(u-1)/(G.umax-1):0,fv2=v<0?v/G.vmin:v>1?(v-1)/(G.vmax-1):0;if(Math.max(fu2,fv2)>.9)return[150*kk,138*kk,114*kk];return[108*cur*kk,98*cur*kk,86*cur*kk]}
  const gu=igGewG(u),gv=igGewG(v),dom=gu<gv?u:v,gd=Math.min(gu,gv);
  if(gu>.9&&gv>.9){const r=Math.hypot(u-.5,v-.5);return r<.04*s?[196,166,104]:r<.065*s?[74,62,46]:[156,138,110]}
  if(Math.abs(gu-gv)<.06*s)return[178*kk,164*kk,136*kk];if(Math.abs(gu-gv)<.095*s)return[52,46,40];
  if(gd<.08*s)return[170*kk,156*kk,128*kk];if(gd<.12*s)return[56,50,42];
  const sh=cur*(.85+(dom<.5?.15:-.1)),cr=Math.min(Math.abs(v-(.3+.15*u+.03*Math.sin(u*31))),Math.abs(u-(.65-.2*v+.025*Math.sin(v*37))));if(cr<.008*s&&gd>.15)return[40,36,32];return[112*sh*kk,102*sh*kk,90*sh*kk]}

// Bündelpfeiler und Trümmer als echte Körper: pro Bildspalte Strahl gegen Kreise (Pfeiler) und Quader (Steine), Tiefe pro Pixel in ZP
let IGDIG={t0:0,lv:0,hits:[.6,1.7,2.8]};
function igKrObjekte(s){const G=igKrGeo();if(!G)return null;const key=igKrGeo.k+'|'+(s.irrSeed||0);if(igKrObjekte.k===key)return igKrObjekte.o;
  const nu=[G.U[0]/G.LU,G.U[1]/G.LU],nv=[G.V[0]/G.LV,G.V[1]/G.LV],dg=(a,b,sg)=>{const x=a[0]+sg*b[0],y=a[1]+sg*b[1],L=Math.hypot(x,y)||1;return[x/L,y/L]};
  const fasc=c=>{const k=[[c,.1,0]];for(const d of [nu,nv,[-nu[0],-nu[1]],[-nv[0],-nv[1]]])k.push([[c[0]+d[0]*.14,c[1]+d[1]*.14],.072,1]);for(const d of [dg(nu,nv,1),dg(nu,nv,-1)])for(const sg of [1,-1])k.push([[c[0]+d[0]*sg*.15,c[1]+d[1]*sg*.15],.05,2]);return k};
  const piers=[G.Pc,G.Qc,G.Rc].map(c=>({c,k:fasc(c),top:1})),E=G.Ec;  // die vierte Säule liegt ganz unter den Trümmern
  let sd=(s.irrSeed||7)*7+13;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  // Trümmerfeld über einen grossen Teil der Krypta: Mitte zwischen der vierten Säule und der Kryptamitte, damit man den Standort der Säule nicht sieht
  const KMx=G.Pc[0]+(G.U[0]+G.V[0])/2,KMy=G.Pc[1]+(G.U[1]+G.V[1])/2,dKM=Math.hypot(KMx-E[0],KMy-E[1])||1,RH0=Math.min(1.9,.6*Math.min(G.LU,G.LV)+.35),sh=Math.min(.45,.55*RH0/dKM),hcx=E[0]+(KMx-E[0])*sh,hcy=E[1]+(KMy-E[1])*sh,dS=Math.hypot(IG_N.D[0]-hcx,IG_N.D[1]-hcy),RH=Math.max(.3,Math.min(RH0,(dS-.7)/1.3)),ph=rnd()*6.28;
  // hoher Berg in der Ecke der vierten Säule bis unter das Gewölbe, dazu flacher Schutt über einen grossen Teil der Krypta
  const tcx=E[0]+(IG_N.E[0]-E[0])*.25,tcy=E[1]+(IG_N.E[1]-E[1])*.25,dT=Math.hypot(IG_N.D[0]-tcx,IG_N.D[1]-tcy),RT=Math.max(.3,Math.min(1.05,.32*Math.min(G.LU,G.LV)+.35,(dT-.6)/1.35)),
    hT=(x,y)=>{const ddx=x-tcx,ddy=y-tcy,d=Math.hypot(ddx,ddy);if(d>RT*1.3)return 0;const th=Math.atan2(ddy,ddx),R=RT*(1+.16*Math.sin(3*th+ph)+.09*Math.sin(7*th+2*ph)),q=1-d/R;return q<=0?0:(.62+.32*RT)*Math.pow(q,1.15)+.035*Math.sin(x*23+y*17)*q},
    hF=(x,y)=>{const ddx=x-hcx,ddy=y-hcy,d=Math.hypot(ddx,ddy);if(d>RH*1.3)return 0;const th=Math.atan2(ddy,ddx),R=RH*(1+.16*Math.sin(3*th+ph)+.09*Math.sin(7*th+2*ph)),q=1-d/R;return q<=0?0:.16*Math.pow(q,.9)+.02*Math.sin(x*23+y*17)*q},
    hm=(x,y)=>Math.max(hT(x,y),hF(x,y));
  const box=[],cols=[[132,120,102],[118,108,92],[142,130,110],[106,96,82],[124,112,94]];
  for(let i=0;i<46;i++){const r=Math.pow(rnd(),.7)*RT,a=rnd()*6.283,x=tcx+Math.cos(a)*r,y=tcy+Math.sin(a)*r;if(!igInPoly([x,y],IG_SEE,.15))continue;
    const sz=(.07+.2*rnd()*(1.2-r*.5))*Math.min(1,RT+.15),hp=hm(x,y),z1=Math.min(1.05,hp+sz*(.15+.35*rnd())),z0=Math.max(0,z1-sz*(.7+.5*rnd())),ro=rnd()*3.14,u=[Math.cos(ro),Math.sin(ro)];
    box.push({c:[x,y],u,w:[-u[1],u[0]],hl:sz*(.7+.6*rnd()),hw:sz*(.45+.4*rnd()),z0,z1,col:cols[i%5]})}
  for(let i=0,nS=Math.min(150,Math.round(60*Math.max(1,(RH/.8)**2)));i<nS;i++){const r=Math.pow(rnd(),.6)*RH,a=rnd()*6.283,x=hcx+Math.cos(a)*r,y=hcy+Math.sin(a)*r;if(!igInPoly([x,y],IG_SEE,.15)||hT(x,y)>.2)continue;
    const sz=(.035+.07*rnd())*(rnd()<.1?1.8:1),hp=hm(x,y),z1=Math.min(1.05,hp+sz*(.15+.35*rnd())),z0=Math.max(0,z1-sz*(.7+.5*rnd())),ro=rnd()*3.14,u=[Math.cos(ro),Math.sin(ro)];
    box.push({c:[x,y],u,w:[-u[1],u[0]],hl:sz*(.7+.6*rnd()),hw:sz*(.45+.4*rnd()),z0,z1,col:cols[i%5]})}
  {const a=rnd()*6.283,r=RH*.7,x=hcx+Math.cos(a)*r,y=hcy+Math.sin(a)*r,u=[Math.cos(a+1.2),Math.sin(a+1.2)];if(igInPoly([x,y],IG_SEE,.3))box.push({c:[x,y],u,w:[-u[1],u[0]],hl:.36,hw:.11,z0:0,z1:.22,col:[164,152,130],trommel:true})}
  for(let i=0;i<16;i++){const r=RH+rnd()*.8,a=rnd()*6.283,x=hcx+Math.cos(a)*r,y=hcy+Math.sin(a)*r;if(!igInPoly([x,y],IG_SEE,.1))continue;const sz=.035+.05*rnd(),ro=rnd()*3,u=[Math.cos(ro),Math.sin(ro)];box.push({c:[x,y],u,w:[-u[1],u[0]],hl:sz,hw:sz*.7,z0:0,z1:sz*.8,col:cols[i%4]})}
  igKrObjekte.k=key;return igKrObjekte.o={piers,box,hm,hc:[hcx,hcy],rh:RH,dig:[E[0],E[1]]}}
function igKr3D(O,D,ZP,pos,fx,fy,VW,VH,tf,hz,zb,licht,lq){const K=VH*.72,yOf=(h,t)=>hz+(.5-h)*K/t;
  const lam=(nx,ny,px,py)=>{const lx=lq[0]-px,ly=lq[1]-py,L=Math.hypot(lx,ly)||1;return .32+.68*Math.max(0,(nx*lx+ny*ly)/L)};
  const put=(i,c,L,cx,y)=>{const o=igTon(c,L,cx,y),k=i*4;D[k]=o[0];D[k+1]=o[1];D[k+2]=o[2]};
  for(let cx=0;cx<VW;cx++){const sg=(cx+.5-VW/2)*tf/(VW/2),dx=fx+sg*fy,dy=fy-sg*fx,aa=dx*dx+dy*dy;
    const kreis=(c,r)=>{const ox=pos[0]-c[0],oy=pos[1]-c[1],b=ox*dx+oy*dy,cc=ox*ox+oy*oy-r*r,di=b*b-aa*cc;if(di<0)return -1;return(-b-Math.sqrt(di))/aa};
    // Pfeiler
    for(const P of O.piers){if(kreis(P.c,.3)<.15)continue;
      const spans=[];let best=1e9,bi=-1;for(let k=0;k<P.k.length;k++){const t=kreis(P.k[k][0],P.k[k][1]);if(t>.15&&t<best){best=t;bi=k}}
      if(bi>=0)spans.push([best,P.k[bi][0],.11,P.bruch?P.top:.87,'s',P.k[bi][2]]);
      const tb=kreis(P.c,.25);if(tb>.15)spans.push([tb,P.c,0,.05,'b']);const tb2=kreis(P.c,.215);if(tb2>.15)spans.push([tb2,P.c,.05,.11,'b2']);
      if(!P.bruch){const tc=kreis(P.c,.25);if(tc>.15)spans.push([tc,P.c,.87,1.0,'k'])}
      for(const [t,c,h0,h1,art,typ] of spans){if(t>=zb[cx])continue;const px=pos[0]+dx*t,py=pos[1]+dy*t,nx=(px-c[0]),ny=(py-c[1]),nl=Math.hypot(nx,ny)||1,rim=Math.abs((nx*dx+ny*dy)/nl/Math.sqrt(aa)),L=licht(px,py,t)*lam(nx/nl,ny/nl,px,py)*(art==='s'?.35+.65*Math.pow(rim,.6):1),th=Math.atan2(ny,nx);
        let yT=Math.ceil(yOf(h1,t)),yB=Math.floor(yOf(h0,t));if(P.bruch&&art==='s')yT=Math.ceil(yOf(h1+.07*Math.sin(th*5+1.3)+.05*Math.sin(th*11),t));
        for(let y=Math.max(0,yT);y<=Math.min(VH-1,yB);y++){const i=y*VW+cx;if(ZP[i]<t)continue;const h=.5+(hz-y-.5)*t/K,kk=igKorn(th*.6+c[0],h*2.2);let col;
          if(art==='s'){const tone=typ===0?.62:typ===1?1.06:.94,dr=Math.floor((h-.11)/.155),fh=((h-.11)/.155)%1,dt=.9+.2*hsh(dr,Math.floor(P.c[0]*13)+typ);col=[150*tone*kk*dt,138*tone*kk*dt,118*tone*kk*dt];if(fh<.07&&h>.12)col=col.map(q=>q*.5);else if(fh<.12&&h>.12)col=col.map(q=>q*1.12);
            if(hsh(Math.floor(th*9)+dr*31,Math.floor(h*60))>.94)col=col.map(q=>q*.72);{const ck=hsh(dr*7+typ,Math.floor(P.c[1]*11));if(ck>.6){const tc=(ck-.6)*15+.25*Math.sin(fh*9+ck*30);if(Math.abs(((th-tc)%6.283+6.283)%6.283-.0)<.07||Math.abs(((th-tc)%6.283+6.283)%6.283-6.283)<.07)col=col.map(q=>q*.45)}}if(h<.3&&hsh(Math.floor(th*14),Math.floor(h*40))>.8)col=[col[0]*.7,col[1]*.85,col[2]*.6];if(P.bruch&&h>h1-.06)col=[col[0]*.75,col[1]*.75,col[2]*.75];}
          else if(art==='k'){const f=(h-.87)/.13;if(f>.82)col=[172,160,136];else if(f>.72)col=[92,82,70];else if(f<.12)col=[84,74,62];else{const lf=Math.sin(th*10)*.5+.5,bt=Math.sin((f-.12)/.6*Math.PI);col=lf*bt>.42?[166,152,124]:lf>.25?[128,116,96]:[96,86,72]}col=col.map(v=>v*kk)}
          else{const f=art==='b'?(h)/.05:(h-.05)/.06;col=art==='b'?(f>.75?[150,138,116]:[118,108,92]):(f>.7?[164,152,128]:f<.25?[92,84,72]:[136,124,104]);col=col.map(v=>v*kk)}
          put(i,col,L,cx,y);ZP[i]=t}}}
    // Schutthaufen als Höhenfeld: von vorne nach hinten, jede Zeile nur einmal
    const DM=IGDIG.t0?Math.max(0,1-Math.max(0,(performance.now()-IGDIG.t0)/1000-IGDIG.hits[2])/.6):1,DL=IGDIG.lv||0;
    if(O.hm&&DM>.02){const ox=pos[0]-O.hc[0],oy=pos[1]-O.hc[1],b=ox*dx+oy*dy,cc=ox*ox+oy*oy-(O.rh*1.35+.1)**2,di=b*b-aa*cc;if(di>0){const sq=Math.sqrt(di);let ta=Math.max(.2,(-b-sq)/aa),te=Math.min(zb[cx],(-b+sq)/aa);let ylow=Math.min(VH,Math.floor(yOf(0,ta))+1);
      for(let t=ta;t<te&&ylow>0;t+=.012+t*.006){const px=pos[0]+dx*t,py=pos[1]+dy*t,h=O.hm(px,py)*DM;if(h<.004)continue;const yt=Math.max(0,Math.ceil(yOf(h,t))),yf=Math.min(VH,Math.floor(yOf(0,t))+1);if(yf<ylow)ylow=Math.max(yt,yf);if(yt>=ylow)continue;
        const e=.03,gx=DM*(O.hm(px+e,py)-O.hm(px-e,py))/(2*e),gy=DM*(O.hm(px,py+e)-O.hm(px,py-e))/(2*e),nl=Math.hypot(gx,gy,1),lx=lq[0]-px,ly=lq[1]-py,ll=Math.hypot(lx,ly)||1,sh=Math.max(.25,Math.min(1.15,.55/nl+.6*(-gx*lx-gy*ly)/ll/nl+.25)),L=licht(px,py,t)*sh;
        for(let y=yt;y<ylow;y++){const i=y*VW+cx;if(ZP[i]<t)continue;const hh=.5+(hz-y-.5)*t/K,n=hsh(Math.floor(px*55+hh*13),Math.floor(py*55-hh*19)),kk=igKorn(px*1.7,py*1.7+hh);let c=n>.82?[146,134,114]:n>.55?[112,102,88]:n>.2?[92,84,72]:[66,60,52];c=c.map(v=>v*kk);put(i,c,L,cx,y);ZP[i]=t}ylow=yt}}}
    // Steine und Trommel
    for(const B of O.box){if(DL&&(DL>=3||B.z1>[1,.62,.36][DL-1]))continue;const ox=pos[0]-B.c[0],oy=pos[1]-B.c[1],a0=ox*B.u[0]+oy*B.u[1],ad=dx*B.u[0]+dy*B.u[1],b0=ox*B.w[0]+oy*B.w[1],bd=dx*B.w[0]+dy*B.w[1];
      let t1=-1e9,t2=1e9,fa=0;for(const [o,d,h,ax] of [[a0,ad,B.hl,1],[b0,bd,B.hw,2]]){if(Math.abs(d)<1e-9){if(Math.abs(o)>h){t1=1e9;break}continue}let ta=(-h-o)/d,tb=(h-o)/d;if(ta>tb)[ta,tb]=[tb,ta];if(ta>t1){t1=ta;fa=ax}if(tb<t2)t2=tb}
      if(!(t1<t2)||t1<.15||t1>=zb[cx])continue;
      if(B.z1<.5){const yA=Math.max(0,Math.ceil(yOf(B.z1,Math.min(t2,zb[cx])))),yE=Math.min(VH-1,Math.floor(yOf(B.z1,t1)));
        for(let y=yA;y<=yE;y++){const t=(.5-B.z1)*K/(y+.5-hz);if(t<t1||t>t2)continue;const i=y*VW+cx;if(ZP[i]<t)continue;const px=pos[0]+dx*t,py=pos[1]+dy*t,a=(px-B.c[0])*B.u[0]+(py-B.c[1])*B.u[1],b=(px-B.c[0])*B.w[0]+(py-B.c[1])*B.w[1],rand=Math.max(Math.abs(a)/B.hl,Math.abs(b)/B.hw);
          let c=B.col.map(v=>v*1.12*igKorn(a*2+B.c[0],b*2));if(rand>.84)c=c.map(v=>v*.62);else if(hsh(Math.floor(a*40),Math.floor(b*40))>.93)c=c.map(v=>v*.82);if(B.trommel&&Math.abs(Math.abs(b)/B.hw-.5)<.08)c=c.map(v=>v*.8);put(i,c,licht(px,py,t)*1.05,cx,y);ZP[i]=t}}
      const px=pos[0]+dx*t1,py=pos[1]+dy*t1,a=(px-B.c[0])*B.u[0]+(py-B.c[1])*B.u[1],b=(px-B.c[0])*B.w[0]+(py-B.c[1])*B.w[1],nrm=fa===1?(ad>0?[-B.u[0],-B.u[1]]:B.u):(bd>0?[-B.w[0],-B.w[1]]:B.w),along=fa===1?(b+B.hw)/(2*B.hw):(a+B.hl)/(2*B.hl),L=licht(px,py,t1)*lam(nrm[0],nrm[1],px,py);
      const yT=Math.ceil(yOf(B.z1,t1)),yB=Math.floor(yOf(B.z0,t1));
      for(let y=Math.max(0,yT);y<=Math.min(VH-1,yB);y++){const i=y*VW+cx;if(ZP[i]<t1)continue;const v=(y-yT)/Math.max(1,yB-yT);let c=B.col.map(q=>q*igKorn(along*2+B.c[1],v*1.5+B.c[0]));
        if(along<.07||along>.93||v>.88)c=c.map(q=>q*.5);else if(v<.1)c=c.map(q=>q*1.22);if(hsh(Math.floor(along*9)+Math.floor(B.c[0]*50),Math.floor(v*7))>.9)c=c.map(q=>q*.8);if(B.trommel&&fa===1){const r=Math.hypot(along-.5,v-.5);c=r<.42?[150,138,118].map(q=>q*(r<.2?1.05:.9)):c.map(q=>q*.6)}
        put(i,c,L,cx,y);ZP[i]=t1}}}
  return ZP}

// Sarkophag mit Liegefigur, als Pixelbild gezeichnet (Stein, Blendarkaden, Profil)
const IGSPC={schutt(){const w=132,h=70,c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const prof=x=>h-(52*Math.exp(-(((x-62)/30)**2))+18*Math.exp(-(((x-20)/12)**2))+22*Math.exp(-(((x-108)/14)**2))+3);
  q.fillStyle='#2e2822';q.beginPath();q.moveTo(0,h);for(let x=0;x<=w;x+=2)q.lineTo(x,prof(x));q.lineTo(w,h);q.closePath();q.fill();
  const steine=[];for(let i=0;i<120;i++){const x=rnd()*w,top=prof(x);if(top>h-3)continue;const y=top+rnd()*(h-top),r=3+rnd()*9*(1-(y-top)/(h-top+1)*.4);steine.push([x,y,r,rnd()])}steine.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,r,k] of steine){const n=5+Math.floor(k*3),pts=[];for(let j=0;j<n;j++){const a=j/n*Math.PI*2+k,rr=r*(.7+.5*((j*7919+Math.floor(k*97))%13)/13);pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr*.75])}
    const base=k<.33?[118,108,96]:k<.66?[104,96,88]:[128,116,98];q.fillStyle=`rgb(${base.join(',')})`;q.beginPath();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill();
    q.fillStyle='rgba(255,240,220,.22)';q.beginPath();q.moveTo(pts[0][0],pts[0][1]);for(let j=0;j<Math.ceil(n/2);j++)q.lineTo(...pts[(n-j+Math.floor(n*.6))%n]);q.lineTo(x,y);q.closePath();q.fill();
    q.strokeStyle='rgba(30,24,20,.85)';q.lineWidth=1;q.stroke()}
  // gebrochene Säulentrommel und Balken
  q.fillStyle='#9a8c78';q.fillRect(30,40,26,14);q.fillStyle='#b4a690';q.fillRect(30,40,26,3);q.fillStyle='#6e6252';q.beginPath();q.ellipse(56,47,3,7,0,0,Math.PI*2);q.fill();q.strokeStyle='#2a221c';q.strokeRect(30.5,40.5,26,14);
  q.save();q.translate(80,30);q.rotate(.35);q.fillStyle='#5a3a24';q.fillRect(-4,-3,40,6);q.fillStyle='#7a5234';q.fillRect(-4,-3,40,2);q.strokeStyle='#22160e';q.strokeRect(-4,-3,40,6);q.restore();
  for(let i=0;i<60;i++){const x=rnd()*w,y=prof(x)+rnd()*4;q.fillStyle='rgba(160,150,136,.6)';q.fillRect(x,y,1,1)}
  return c},sarg2(){const w=120,h=66,c=document.createElement('canvas');c.width=w;c.height=h;const g2=c.getContext('2d');
  const L=(x,y,ww,hh,a,b)=>{const gr=g2.createLinearGradient(0,y,0,y+hh);gr.addColorStop(0,a);gr.addColorStop(1,b);g2.fillStyle=gr;g2.fillRect(x,y,ww,hh)};
  // Sockel und Truhe
  L(2,58,116,8,'#6e6252','#4a4034');L(6,30,108,29,'#a89a80','#7a6e5a');L(4,27,112,4,'#c4b698','#9a8c72');L(4,56,112,3,'#8a7c64','#5e5444');
  for(let i=0;i<5;i++){const x0=11+i*20.5,ww=16;g2.fillStyle='#5a5042';g2.beginPath();g2.moveTo(x0,55);g2.lineTo(x0,42);g2.quadraticCurveTo(x0+1,35,x0+ww/2,33);g2.quadraticCurveTo(x0+ww-1,35,x0+ww,42);g2.lineTo(x0+ww,55);g2.closePath();g2.fill();
    g2.strokeStyle='#c8bb9c';g2.lineWidth=1;g2.beginPath();g2.moveTo(x0-.5,55);g2.lineTo(x0-.5,42);g2.quadraticCurveTo(x0+.5,34.5,x0+ww/2,32.5);g2.stroke();g2.fillStyle='#463e34';g2.fillRect(x0+ww-2,42,2,13);
    g2.fillStyle='#8e826c';g2.fillRect(x0+5,46,ww-10,1);g2.fillRect(x0+ww/2-.5,40,1,15)}
  // Deckel
  L(0,22,120,6,'#bcae90','#8e8068');g2.fillStyle='#d6c8a8';g2.fillRect(0,22,120,1);g2.fillStyle='#5e5444';g2.fillRect(0,27,120,1);
  // Liegefigur: Kissen, Kopf, Körper mit gefalteten Händen, Füsse
  g2.fillStyle='#a89878';g2.fillRect(8,14,16,8);g2.fillStyle='#c4b494';g2.fillRect(8,14,16,2);
  g2.fillStyle='#cabc9c';g2.beginPath();g2.ellipse(18,13,6,6.5,0,0,Math.PI*2);g2.fill();g2.fillStyle='#9a8a6c';g2.beginPath();g2.ellipse(19.5,14,4.5,5.5,0,0,Math.PI*2);g2.fill();g2.fillStyle='#d8caa8';g2.beginPath();g2.ellipse(16.5,11.5,3,3.5,0,0,Math.PI*2);g2.fill();
  const bg=g2.createLinearGradient(0,8,0,22);bg.addColorStop(0,'#d4c6a6');bg.addColorStop(1,'#8e8068');g2.fillStyle=bg;g2.beginPath();g2.moveTo(24,22);g2.quadraticCurveTo(30,10,50,11);g2.quadraticCurveTo(70,9,88,13);g2.quadraticCurveTo(100,15,106,12);g2.lineTo(110,22);g2.closePath();g2.fill();
  g2.fillStyle='#e0d2b2';g2.beginPath();g2.ellipse(52,9,6,4,-.3,0,Math.PI*2);g2.fill();g2.fillStyle='#8a7c62';g2.fillRect(50,9,5,1);
  g2.strokeStyle='#7a6c56';g2.lineWidth=1;for(let x=62;x<100;x+=7){g2.beginPath();g2.moveTo(x,14);g2.quadraticCurveTo(x+3,18,x+1,22);g2.stroke()}
  g2.fillStyle='#c0b292';g2.fillRect(104,8,5,8);g2.fillRect(109,10,4,6);g2.fillStyle='#8a7c62';g2.fillRect(108,8,1,8);
  // Umriss
  const d=g2.getImageData(0,0,w,h),D=d.data,A=i=>D[i*4+3]>127;const o=new Uint8ClampedArray(D);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!A(i))continue;if(x===0||y===0||x===w-1||y===h-1||!A(i-1)||!A(i+1)||!A(i-w)||!A(i+w)){o[i*4]=36;o[i*4+1]=28;o[i*4+2]=22}}
  d.data.set(o);g2.putImageData(d,0,0);return c}};

// Rand der Karte wie ein altes Pergament: unregelmässig, nach aussen dunkler, ohne Linien
function igKartenRahmen(){g.setTransform(1,0,0,1,0,0);const X0=600,BW=360,H=540;
  if(!igKartenRahmen.c){const c=document.createElement('canvas');c.width=BW;c.height=H;const q=c.getContext('2d'),pts=[],N=120,cx=BW/2,cy=H/2,ins=11;
    const rnd=i=>{const a=Math.sin(i*12.9898)*43758.5453;return a-Math.floor(a)},jit=i=>(rnd(i)-.5)*7+Math.sin(i*.37)*3+Math.sin(i*1.31)*2;
    for(let i=0;i<N;i++){const u=i/N,per=2*(BW+H)-8*ins;let d=u*per,x,y;const w=BW-2*ins,h=H-2*ins;
      if(d<w){x=ins+d;y=ins+jit(i)}else if((d-=w)<h){x=BW-ins+jit(i);y=ins+d}else if((d-=h)<w){x=BW-ins-d;y=H-ins+jit(i)}else{d-=w;x=ins+jit(i);y=H-ins-d}pts.push([x,y])}
    q.fillStyle='#2a1a10';q.fillRect(0,0,BW,H);q.globalCompositeOperation='destination-out';q.beginPath();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.fill();q.globalCompositeOperation='source-over';
    q.save();q.beginPath();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.clip();
    for(let k=0;k<16;k++){q.strokeStyle=`rgba(110,70,30,${(.22*(1-k/16)).toFixed(3)})`;q.lineWidth=3;q.beginPath();pts.forEach((p,i)=>{const x=p[0]+(cx-p[0])*k*.012,y=p[1]+(cy-p[1])*k*.006;i?q.lineTo(x,y):q.moveTo(x,y)});q.closePath();q.stroke()}
    q.strokeStyle='rgba(70,40,15,.55)';q.lineWidth=2;q.beginPath();pts.forEach((p,i)=>i?q.lineTo(...p):q.moveTo(...p));q.closePath();q.stroke();
    for(let i=0;i<70;i++){const x=rnd(i+300)*BW,y=rnd(i+500)*H;q.fillStyle=`rgba(120,80,40,${(.05+.08*rnd(i+700)).toFixed(3)})`;q.beginPath();q.ellipse(x,y,2+rnd(i+900)*9,1+rnd(i+950)*5,rnd(i)*3,0,Math.PI*2);q.fill()}
    q.restore();igKartenRahmen.c=c}
  g.drawImage(igKartenRahmen.c,X0,0)}

// Sarkophage als echte Kästen: Seitenwand mit Blendarkaden, Deckel mit Liegefigur; gibt eine Tiefe pro Pixel zurück
function igSargZeichnen(SARG,D,pos,fx,fy,VW,VH,tf,hz,zb,licht,_x,ton){if(!SARG.length)return null;const ZP=new Float32Array(VW*VH).fill(1e9);
  for(let cx=0;cx<VW;cx++){const sg=(cx+.5-VW/2)*tf/(VW/2),dx=fx+sg*fy,dy=fy-sg*fx;
    for(const B of SARG){const ox=pos[0]-B.c[0],oy=pos[1]-B.c[1],a0=ox*B.u[0]+oy*B.u[1],ad=dx*B.u[0]+dy*B.u[1],b0=ox*B.w[0]+oy*B.w[1],bd=dx*B.w[0]+dy*B.w[1];
      let t1=-1e9,t2=1e9,fa=0;for(const [o,d,h,ax] of [[a0,ad,B.hl,1],[b0,bd,B.hw,2]]){if(Math.abs(d)<1e-9){if(Math.abs(o)>h){t1=1e9;break}continue}let ta=(-h-o)/d,tb=(h-o)/d;if(ta>tb)[ta,tb]=[tb,ta];if(ta>t1){t1=ta;fa=ax}if(tb<t2)t2=tb}
      if(!(t1<t2)||t1<.2||t1>=zb[cx])continue;const yF=hz+VH*.36/t1,yT1=hz+VH*(.36-.72*B.H)/t1,yT2=hz+VH*(.36-.72*B.H)/Math.min(t2,zb[cx]);
      // Deckel
      for(let y=Math.max(0,Math.ceil(yT2));y<Math.min(VH,yT1);y++){const t=VH*(.36-.72*B.H)/(y+.5-hz);if(t<t1||t>t2)continue;const i=y*VW+cx;if(ZP[i]<t)continue;const px=pos[0]+dx*t,py=pos[1]+dy*t,a=(px-B.c[0])*B.u[0]+(py-B.c[1])*B.u[1],b=(px-B.c[0])*B.w[0]+(py-B.c[1])*B.w[1],ua=a/B.hl,ub=b/B.hw;
        let c=[150,138,118];if(Math.abs(ua)>.9||Math.abs(ub)>.8)c=[118,108,94];else{const kopf=Math.hypot((ua-.72)*2.2,ub*1.4)<.32,koer=ua<.6&&ua>-.82&&Math.abs(ub)<.42*(1-Math.max(0,-ua-.5)*1.2);if(kopf)c=[188,174,148];else if(koer){const r=1-Math.abs(ub)/.42;c=[150+40*r,138+36*r,116+30*r];if(Math.abs(ua-.2)<.05&&Math.abs(ub)<.2)c=[110,100,86]}}
        const L=licht(px,py,t)*1.0,o=ton(c,L,cx,y),k=i*4;D[k]=o[0];D[k+1]=o[1];D[k+2]=o[2];ZP[i]=t}
      // Seitenwand
      const px=pos[0]+dx*t1,py=pos[1]+dy*t1,a=(px-B.c[0])*B.u[0]+(py-B.c[1])*B.u[1],b=(px-B.c[0])*B.w[0]+(py-B.c[1])*B.w[1],along=fa===2?(a+B.hl)/(2*B.hl):(b+B.hw)/(2*B.hw),L=licht(px,py,t1)*(fa===2?.85:.7);
      for(let y=Math.max(0,Math.floor(yT1));y<Math.min(VH,yF);y++){const i=y*VW+cx;if(ZP[i]<t1)continue;const v=(y-yT1)/(yF-yT1);let c=[132,120,102];
        if(v<.13)c=v<.04?[176,164,140]:v<.1?[150,138,116]:[84,76,64];else if(v>.9)c=v>.95?[70,64,56]:[112,102,88];else if(fa===2&&v>.72){c=[132,120,102];if(v<.74)c=[100,92,80];else if(v>.885)c=[100,92,80];else{  // gotisches Blattfries: Vierpässe mit Rankenwerk dazwischen
          const n=9,q=along*n,f=q-Math.floor(q),X=(f-.5)*2,Y=(v-.81)/.065,lob=Math.min(...[[.42,0],[-.42,0],[0,.42],[0,-.42]].map(([a2,b2])=>Math.hypot(X-a2,(Y-b2)*.55))),rr=Math.hypot(X,Y*.55);
          if(rr<.95&&f>.22&&f<.78){if(lob<.34)c=lob>.25?[168,156,132]:[96,88,74];else c=[112,102,88];if(rr<.12)c=[176,164,138]}else{const vy=.55*Math.sin(q*Math.PI*2);if(Math.abs(Y-vy)<.22)c=[160,148,126];else if(Math.abs(Y+vy*.4-.1)<.5&&Math.abs(Y)<.8&&(f<.14||f>.86))c=[150,138,116]}}}else if(fa===2){const n=5,q=along*n,f=q-Math.floor(q),cxa=f-.5,vv=(v-.2)/.52,top=Math.abs(cxa)*1.2;if(f<.08||f>.92)c=[150,138,118];else if(vv>top&&vv<1){c=vv>.85?[84,76,64]:[100,90,78];const tY=(vv-.42)*1.25,tl=Math.min(...[[0,-.16],[-.15,.08],[.15,.08]].map(([a2,b2])=>Math.hypot(cxa*1.6-a2,tY-b2)));if(tl<.13)c=tl>.09?[164,152,128]:[92,84,70];else if(Math.abs(cxa)<.03&&tY>.2&&tY<.55)c=[150,138,116]}  // Dreipass mit Stängel im Bogen
else if(Math.abs(vv-top)<.06)c=[160,148,126]}
        else{const X=(along-.5)*2.3,Y=(v-.48)*2.5,r=Math.hypot(X,Y),lob=Math.min(...[[.3,0],[-.3,0],[0,.3],[0,-.3]].map(([a,b])=>Math.hypot(X-a,Y-b)));
          if(Math.abs(r-.82)<.08)c=[164,152,128];else if(r<.74){if(lob<.3)c=lob>.24?[168,156,132]:[86,78,66];else c=[118,108,92];if(Math.hypot(X,Y)<.08)c=[176,164,138]}
          else if(r>.95&&Math.abs(Math.abs(X)-Math.abs(Y))<.07&&r<1.2)c=[104,96,82]}
        const o=ton(c,L,cx,y),k=i*4;D[k]=o[0];D[k+1]=o[1];D[k+2]=o[2];ZP[i]=t1}}}
  return ZP}

// Spitzhacke: am Ende des 3D-Labyrinths gegen die Decke, dann Finale in der Kirche
if(typeof pix==='function')ICON.spitzhacke=pix(12,12,R=>{R(5,3,2,9,'#7a5234');R(6,3,1,9,'#9a6c44');R(1,1,10,2,'#8a8f98');R(1,1,10,1,'#c0c6d0');R(0,2,2,2,'#6a6e76');R(10,2,2,2,'#6a6e76');R(5,0,2,4,'#5a5e66')});
// Drei Schläge mit Ton (Krypta und Decke unter der Kirche), am Ende ist alles im Staub verschwunden und fn läuft
function igSchlagen(fn,nur1){busy=true;IGDIG={t0:performance.now(),lv:0,hits:[.6,1.7,2.8]};
  if(nur1){setTimeout(()=>{if(scene!=='irrgang')return;IGDIG.lv=1;if(typeof splay==='function')try{splay('steine',.45,1.3)}catch(e){}},600);setTimeout(()=>{busy=false;IGDIG={t0:0,lv:0,hits:[.6,1.7,2.8]};if(scene==='irrgang')fn()},950);return}
  IGDIG.hits.forEach((h,k)=>setTimeout(()=>{if(scene!=='irrgang')return;IGDIG.lv=k+1;if(typeof splay==='function')try{splay('steine',.45+.2*k,[1.3,1.1,.85][k])}catch(e){}},h*1000));
  setTimeout(()=>{busy=false;IGDIG={t0:0,lv:0,hits:[.6,1.7,2.8]};if(scene==='irrgang')fn()},4300)}
if(typeof USE_ON!=='undefined')USE_ON.spitzhacke=Object.assign(()=>{if(scene!=='irrgang')return false;const s=igS();
  // Decke über T: herangehen, hinaufschauen, drei Schläge wie in der Krypta, dann durch den Staub in die Kirche
  if(s.irrEb===3&&s.irr>=IG_STEPS.length){if(IGDIG.t0||busy||GI.anim)return true;busy=true;['dWho','dTxt','dOpts'].forEach(i=>{const el=$(i);if(el)el.innerHTML=''});
    const T=IG_N.T,N=IG_N[IG_STEPS[IG_STEPS.length-1].at],a=GI.pos.slice(),D=Math.hypot(N[0]-T[0],N[1]-T[1])||1,b=[T[0]+(N[0]-T[0])/D*.66,T[1]+(N[1]-T[1])/D*.66,T[2]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const los=()=>{GI.blick=Math.atan2(T[1]-GI.pos[1],T[0]-GI.pos[0]);GI.hoch=true;setTimeout(()=>{if(scene==='irrgang')igSchlagen(()=>{KIRCHE_NEU=true;KIRCHE_SOFORT=true;go('kirche')},true);else busy=false},1100)};
    if(L>.15){GI.anim={a,b,t0:performance.now(),d:700+L*700,cb:()=>{GI.pos=b;los()}}}else{GI.pos=b;los()}return true}
  if((s.irrEb||1)===1&&s.irr>=IG_STEPS.length&&IG_SEE){if(IGDIG.t0||busy)return true;const O=igKrObjekte(s);busy=true;['dWho','dTxt','dOpts'].forEach(i=>{const el=$(i);if(el)el.innerHTML=''});
    const a=GI.pos.slice(),hc=O?O.dig:IG_N.E,L=Math.hypot(hc[0]-a[0],hc[1]-a[1])||1;let d0=Math.min(L,.8);if(O){const ux=(hc[0]-a[0])/L,uy=(hc[1]-a[1])/L,ox=a[0]-O.hc[0],oy=a[1]-O.hc[1],Rr=O.rh*1.15+.2,bb=ox*ux+oy*uy,cc=ox*ox+oy*oy-Rr*Rr,di=bb*bb-cc;let t=0;if(cc>0&&di>0)t=Math.max(0,-bb-Math.sqrt(di));d0=Math.max(.8,L-t)}const b=[hc[0]-(hc[0]-a[0])/L*d0,hc[1]-(hc[1]-a[1])/L*d0,a[2]||0];  // nur bis an den Rand des Trümmerfelds, dann Blick zur Grabstelle
    const los=()=>{GI.blick=Math.atan2(hc[1]-GI.pos[1],hc[0]-GI.pos[0]);igSchlagen(()=>{IGSTAUB=1;IGSTAUBT=0;IGSTAUBL=0;s.irrEb=3;s.irr=0;s.irrSeed=0;s.irrSchacht=true;save();go('irrgang')})};
    if(L-d0>.15){GI.anim={a,b,t0:performance.now(),d:Math.min(2200,(L-d0)*650),cb:()=>{GI.pos=b;GI.anim=null;los()}}}else los();return true}
  say(me_(),s.irrEb===3?_`Hier ist überall fester Fels. Ich weiss nicht, wo ich hacken soll.`:_`Mit der Spitzhacke komme ich hier nicht weiter.`);return true},{nur:'irrgang'});
// Ebene 1: echte 3D-Gegenstände (je Ort einer), gleiche Körper wie in der 3D-Ebene (Kiste, Kapsel, Kegel, Ellipsoid)
function igObj1(s){const L=(igEPdeko.L||[]).filter(d=>d.eins),key=IG_N&&(L.map(d=>d.art+d.p).join()+'|'+(IG_SEE&&s.irr>=igKr()?1:0));if(igObj1.k===key)return igObj1.o;const BOG=[];
  let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},out=[];
  const grp=(C,aus,fn)=>{const quer=[-aus[1],aus[0]],K=[],at=(q,a,z)=>[C[0]+quer[0]*q+aus[0]*a,C[1]+quer[1]*q+aus[1]*a,z],A=[[aus[0],aus[1],0],[quer[0],quer[1],0],[0,0,1]],
      kiste=(c,ax,h,m,col)=>K.push({t:'box',c,ax,h,m,col,R:Math.hypot(...h)}),kap=(a,b,r,m)=>K.push({t:'kap',a,b,r,m,c:a.map((q,i)=>(q+b[i])/2),R:Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/2+r}),
      keg=(c,z0,z1,r0,r1,m,innen)=>K.push({t:'keg',c:[c[0],c[1],(z0+z1)/2],z0,z1,r0,r1,m,innen,R:Math.hypot((z1-z0)/2,Math.max(r0,r1))}),ell=(c,ax,h,m)=>K.push({t:'ell',c,ax,h,m,R:Math.max(...h)});
    fn({at,A,quer,kiste,kap,keg,ell});if(!K.length)return null;const c=[0,1,2].map(i=>K.reduce((t,q)=>t+q.c[i],0)/K.length),R=Math.max(...K.map(q=>Math.hypot(q.c[0]-c[0],q.c[1]-c[1],q.c[2]-c[2])+q.R)),o={K,c,R,boden:['brunnen','grube'].includes(grp.art)};out.push(o);return o};
  const rot=(a,b)=>[[Math.cos(a),Math.sin(a),0],[-Math.sin(a),Math.cos(a),0],[0,0,1]];
  for(const d of L){const c0=IG_N[d.k];if(!c0)continue;grp.art=d.art;const vx=c0[0]-d.p[0],vy=c0[1]-d.p[1],vl=Math.hypot(vx,vy)||1,aus=[vx/vl,vy/vl],P=d.p;
    if(d.art==='fackel0')grp(P,aus,({at,A,kiste,kap,keg,ell})=>{  // erloschene Fackel im Wandhalter
      kiste(at(0,-.03,.62),A,[.012,.05,.07],'eisen');for(const z of [.57,.67])kiste(at(0,-.016,z),A,[.004,.012,.012],'niete');
      kap(at(0,-.02,.6),at(0,.075,.6),.009,'eisen');keg(at(0,.09,0),.585,.615,.03,.03,'eisen');
      kap(at(0,.085,.46),at(0,.11,.8),.016,'holz');keg(at(0,.112,0),.77,.84,.022,.04,'eisen',true);for(let i=0;i<6;i++){const w=i*1.047,q=Math.cos(w)*.036,a=.112+Math.sin(w)*.036;kap(at(q*.6,.112+Math.sin(w)*.022,.775),at(q,a,.84),.004,'eisen')}
      ell(at(0,.112,.85),A,[.032,.032,.04],'kohle')});
    if(d.art==='brunnen')grp(d.mitte?P:[P[0]+aus[0]*.36,P[1]+aus[1]*.36],aus,({at,A,quer,kiste,keg})=>{  // Brunnen mit Eisengitter
      const C=at(0,0,0),n=18;keg(C,-.02,.26,.09,.09,'schacht',true);
      for(let i=0;i<n;i++){const w=i/n*6.283+.2,cx=C[0]+Math.cos(w)*.115,cy=C[1]+Math.sin(w)*.115,ax=rot(w),j=(rnd()-.5)*.014;kiste([cx,cy,.13],ax,[.026,.021,.13+j],'stein',[126+18*rnd(),115+16*rnd(),98+12*rnd()]);kiste([C[0]+Math.cos(w)*.12,C[1]+Math.sin(w)*.12,.275+j*.3],ax,[.036,.023,.016],'platte')}
      for(let j=-2;j<=2;j++){const o=j*.032,l=Math.sqrt(Math.max(0,.1*.1-o*o));kiste([C[0]+aus[0]*o,C[1]+aus[1]*o,.28],[[quer[0],quer[1],0],[aus[0],aus[1],0],[0,0,1]],[l,.006,.007],'eisen')}
      for(const o of [-.045,.045]){const l=Math.sqrt(.1*.1-o*o);kiste([C[0]+quer[0]*o,C[1]+quer[1]*o,.287],A,[l,.008,.006],'eisen')}});
    if(d.art==='moenchrest')grp([P[0]+aus[0]*.2,P[1]+aus[1]*.2],aus,({at,A,quer,kiste,kap,keg,ell})=>{  // Unterteil einer zerbrochenen Mönchsstatue in einer Wandnische
      const Q=[quer[0],quer[1],0],U=[aus[0],aus[1],0],Z=[0,0,1],B=[Q,U,Z],nc=[108,98,84],S=at,zz=z=>z;
      // Nische: dunkle Rückwand, Laibungen mit Säulchen, Spitzbogen und Mauer darüber
      kiste(at(0,-.2,.5),B,[.22,.012,.5],'stein',[62,56,48]);for(const sg of [1,-1]){kiste(at(sg*.25,-.12,.5),B,[.035,.09,.5],'stein',nc);const pc=at(sg*.205,-.05,0);keg(pc,0,.04,.04,.04,'saeulek');keg(pc,.04,.6,.026,.026,'saeule');keg(pc,.6,.63,.027,.04,'saeulek')}
      {const a=.22,Rr=a*1.25,zs=.64;for(const sg of [1,-1]){const th1=Math.acos((Rr-a)/Rr),N=7;let p0=null;for(let k=0;k<=N;k++){const th=th1*k/N,q=sg*(a-Rr+Rr*Math.cos(th)),z=zs+Rr*Math.sin(th);if(p0){const dq=q-p0[0],dz=z-p0[1],ln=Math.hypot(dq,dz),ux=[Q[0]*dq/ln,Q[1]*dq/ln,dz/ln],wz=[-Q[0]*dz/ln,-Q[1]*dz/ln,dq/ln];kiste(at((q+p0[0])/2,-.07,(z+p0[1])/2),[ux,U,wz],[ln/2+.005,.07,.022],'stein',[138,126,106])}p0=[q,z]}}
       kiste(at(0,-.12,.97),B,[.29,.09,.04],'stein',nc);for(const sg of [1,-1])kiste(at(sg*.2,-.12,.86),B,[.09,.09,.08],'stein',nc)}
      // Sockel
      kiste(S(0,0,.02),B,[.15,.12,.02],'stein');kiste(S(0,0,.05),B,[.138,.108,.012],'platte');kiste(S(0,0,.12),B,[.12,.094,.06],'sockel');kiste(S(0,0,.19),B,[.132,.104,.012],'platte');kiste(S(0,0,.212),B,[.124,.098,.01],'stein');
      // Kutte nur bis zur Hüfte, oben abgebrochen
      const ring=[[.222,.098],[.25,.094],[.32,.087],[.4,.08],[.44,.077]];for(let i=1;i<ring.length;i++)keg(S(0,0,0),ring[i-1][0],ring[i][0],ring[i-1][1],ring[i][1],'kutte');
      for(let k=0;k<9;k++){const th=(k/9)*6.283,x=Math.cos(th),y=Math.sin(th);kap(S(x*.09,y*.09,.235),S(x*.076,y*.076,.42),.011,'kutte')}
      kiste(S(0,.077,.33),[Q,U,Z],[.033,.005,.1],'kutte');
      for(let k=0;k<9;k++){const th=k/9*6.283,hh=.035*Math.abs(Math.sin(th*2.3+1))+.015*Math.abs(Math.sin(th*5)),r=.058;kiste(S(Math.cos(th)*r,Math.sin(th)*r,.44+hh/2),rot(th+.4),[.026,.022,hh/2+.004],k%2?'bruchkante':'statue')}
      kiste(S(0,0,.446),rot(.3),[.05,.05,.008],'bruchkante');
      for(const sg of [1,-1]){ell(S(sg*.032,.09,.232),rot(Math.atan2(aus[1],aus[0])+sg*.15),[.03,.018,.011],'statue');kap(S(sg*.032,.08,.236),S(sg*.032,.105,.236),.004,'kordel')}
      // Trümmer des Oberkörpers am Boden: Kapuze, Arm, Buch, Splitter
      ell(S(.2,.18,.06),rot(1.1),[.07,.06,.06],'kutte');ell(S(.19,.235,.07),rot(1.1),[.035,.02,.035],'schatten');kap(S(-.18,.16,.03),S(-.05,.26,.035),.03,'kutte');kiste(S(-.02,.33,.012),rot(.6),[.05,.064,.012],'buch');
      for(let i=0;i<10;i++){const a2=rnd()*6.283,r=.15+rnd()*.2,g1=.012+.02*rnd();kiste(S(Math.cos(a2)*r,.12+Math.abs(Math.sin(a2))*r,g1*.5),rot(rnd()*3),[g1*1.3,g1,g1*.6],'bruch',[140,134,120])}});
    if(d.art==='krone0')grp([P[0]+aus[0]*.42,P[1]+aus[1]*.42],aus,({at,A,kap,keg,ell})=>{  // gestürzter Radleuchter
      const C=at(0,0,0),z=w=>.015+.04*Math.max(0,Math.cos(w-.6)),pt=w=>[C[0]+Math.cos(w)*.2,C[1]+Math.sin(w)*.2,z(w)];
      for(let i=0;i<16;i++){const w0=i/16*6.283,w1=(i+1)/16*6.283;kap(pt(w0),pt(w1),.011,'eisen')}
      for(let i=0;i<4;i++){const w=i*1.571+.3;kap(pt(w),[C[0],C[1],.045],.007,'eisen')}ell([C[0],C[1],.05],A,[.025,.025,.02],'eisen');
      for(let i=0;i<5;i++){const w=i*1.257+.5,p=pt(w);keg(p,p[2]+.008,p[2]+.02,.016,.016,'eisen');keg(p,p[2]+.02,p[2]+.02+.02+.03*rnd(),.012,.011,'wachs')}
      let q=pt(3.6);for(let i=0;i<7;i++){const nq=[q[0]-aus[0]*.035+(rnd()-.5)*.02,q[1]-aus[1]*.035+(rnd()-.5)*.02,.008];kap(q,nq,.006,'eisen');q=nq}});
    if(d.art==='kandelaber')grp([P[0]+aus[0]*.16,P[1]+aus[1]*.16],aus,({at,A,kap,keg,ell})=>{  // erloschener Kandelaber
      const C=at(0,0,0);keg(C,0,.025,.085,.065,'eisen');keg(C,.025,.06,.03,.018,'eisen');kap([C[0],C[1],.06],[C[0],C[1],.5],.011,'eisen');ell([C[0],C[1],.26],A,[.024,.024,.03],'eisen');ell([C[0],C[1],.4],A,[.02,.02,.018],'eisen');
      for(const sg of [-1,1]){const p1=at(sg*.06,0,.41),p2=at(sg*.115,0,.45),p3=at(sg*.13,0,.5);kap([C[0],C[1],.4],p1,.008,'eisen');kap(p1,p2,.008,'eisen');kap(p2,p3,.008,'eisen')}
      for(const [q,h] of [[-.13,.07],[0,.1],[.13,.05]]){const c=at(q,0,0),zb=q?.5:.5;keg(c,zb,zb+.018,.014,.03,'eisen');keg(c,zb+.016,zb+.016+h,.015,.014,'wachs');kap([c[0],c[1],zb+.016+h],[c[0],c[1],zb+.03+h],.003,'docht');kap([c[0]+.012,c[1],zb+.016+h],[c[0]+.013,c[1],zb+.016+h*.4],.004,'wachs')}
      for(const q of [-.05,.07])keg(at(q,.04,0),0,.004,.018,.012,'wachs')});
    if(d.art==='oellampe')grp(P,aus,({at,A,kiste,ell,kap})=>{  // erloschene Öllampe auf einer Steinkonsole
      kiste(at(0,.0,.37),A,[.06,.065,.018],'stein');kiste(at(0,-.02,.335),A,[.035,.045,.02],'stein');
      ell(at(0,.035,.405),A,[.045,.032,.018],'ton');kap(at(0,.07,.41),at(0,.1,.418),.009,'ton');kap(at(0,-.01,.41),at(0,-.022,.425),.006,'ton');kap(at(0,.1,.418),at(0,.104,.428),.003,'docht')})}
  grp.art='grube';if(IG_SEE&&s.irr>=igKr()){const KO=igKrObjekte(s);if(KO){let n=0;for(let i=0;i<16&&n<2;i++){const a=i*2.4+.7,r=KO.rh*(.55+.25*(i%3)/2),q=[KO.hc[0]+Math.cos(a)*r,KO.hc[1]+Math.sin(a)*r];if(!igInPoly(q,IG_SEE,.35)||Math.hypot(q[0]-KO.dig[0],q[1]-KO.dig[1])<1.1)continue;
      grp(q,[Math.cos(a),Math.sin(a)],({at,A,keg,ell,kap,kiste})=>{const C=at(0,0,0),hm=KO.hm(C[0],C[1]);keg(C,hm-.03,hm+.012,.13,.15,'loch');
        for(let j=0;j<11;j++){const w=j/11*6.283+rnd()*.3,r2=.17+rnd()*.04;ell([C[0]+Math.cos(w)*r2,C[1]+Math.sin(w)*r2,hm+.012],rot(w),[.05,.035,.03+.02*rnd()],'erde')}
        if(!n){const s0=at(-.32,.05,hm+.015),s1=at(-.08,.22,hm+.03);kap(s0,s1,.012,'holz');kiste(at(.12,.28,hm+.012),rot(Math.atan2(aus2(s0,s1)[1],aus2(s0,s1)[0])+.4),[.055,.04,.006],'eisen');kap(s1,at(-.06,.24,hm+.045),.008,'holz')}});n++}}}
  grp.art='';
  // Gänge: ab und zu ein Spitzbogen über dem Gang, dazu kleiner Schutt am Rand
  IG_SEG.forEach(([na,nb],si)=>{const A=IG_N[na],B=IG_N[nb];if(!A||!B)return;const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<1)return;const d=[(B[0]-A[0])/L,(B[1]-A[1])/L],h0=hsh(si*13+Math.round(A[0]*7),Math.round(B[1]*11)+5);
    const M=[(A[0]+B[0])/2,(A[1]+B[1])/2];if(IG_SEE&&igInPoly(M,IG_SEE,.2))return;
    if(h0<.55&&L>1.5)for(const uu of L>3.2?[.33,.67]:[.5]){const C=[A[0]+(B[0]-A[0])*uu,A[1]+(B[1]-A[1])*uu];(grp(C,d,({at,quer,kiste,keg})=>{const Q=[quer[0],quer[1],0],U=[d[0],d[1],0],Z=[0,0,1],a=.31,Rr=a*1.3,zs=.56,col=[128+10*h0,116+8*h0,98+6*h0];
      BOG.push({C,Q:[Q[0],Q[1]],a,Rr,zs,col});
      for(const sg of [1,-1]){const pc=at(sg*(a+.03),0,0);keg(pc,0,.05,.078,.078,'saeulek');keg(pc,.05,.085,.066,.06,'saeulek');keg(pc,.085,zs-.055,.05,.05,'saeule');keg(pc,zs-.055,zs-.03,.052,.07,'saeulek');kiste(at(sg*(a+.005),0,zs-.016),[Q,U,Z],[.05,.075,.016],'platte');
        const th1=Math.acos((Rr-a)/Rr),N=9;let p0=null;for(let k=0;k<=N;k++){const th=th1*k/N,q=sg*(a-Rr+Rr*Math.cos(th)),z=zs+Rr*Math.sin(th);if(p0){const dq=q-p0[0],dz=z-p0[1],ln=Math.hypot(dq,dz),ux=[Q[0]*dq/ln,Q[1]*dq/ln,dz/ln],wz=[-Q[0]*dz/ln,-Q[1]*dz/ln,dq/ln];kiste(at((q+p0[0])/2,0,(z+p0[1])/2),[ux,U,wz],[ln/2+.006,.045,.03],'stein',col)}p0=[q,z]}}})||{}).klein=true;}
    if(!(h0<.55&&L>1.5)&&L>1.6)(grp(M,d,({at,keg,kiste,quer})=>{const Q=[quer[0],quer[1],0],U=[d[0],d[1],0],Z=[0,0,1];for(const sg of [1,-1]){const pc=at(sg*.34,0,0);keg(pc,0,.05,.078,.078,'saeulek');keg(pc,.05,.085,.066,.06,'saeulek');keg(pc,.085,.72,.05,.05,'saeule');keg(pc,.72,.76,.052,.072,'saeulek');kiste(at(sg*.315,0,.77),[Q,U,Z],[.05,.08,.012],'platte')}})||{}).klein=true;
    const n=Math.floor(L*2.2);if(n)(grp(M,d,({at,kiste})=>{for(let k=0;k<n;k++){const r1=hsh(si*31+k*7,3),r2=hsh(si*17+k*5,9),r3=hsh(si*7+k*11,1),u=(.18+.64*r1-.5)*L,sg=r2<.5?1:-1,off=.17+.11*r3,sz=.016+.03*hsh(k*3+si,7),w2=hsh(k,si)*3;
      kiste(at(sg*off,u,sz*.55),rot(w2),[sz*1.2,sz,sz*.55],'bruch',[118+20*r3,108+16*r1,92+12*r2])}})||{}).klein=true});
  // Bögen und Schutt in einzelne kleine Gruppen teilen, damit jeder Körper nur seinen eigenen Bildausschnitt kostet
  // schief hängender Radleuchter im längsten Gang ausserhalb der Krypta: zwei Ketten halten, eine ist gerissen
  {let best=null,bl=0;IG_SEG.forEach(([na,nb],si)=>{const A2=IG_N[na],B2=IG_N[nb];if(!A2||!B2)return;const L=Math.hypot(B2[0]-A2[0],B2[1]-A2[1]),M=[(A2[0]+B2[0])/2,(A2[1]+B2[1])/2];if(IG_SEE&&igInPoly(M,IG_SEE,.2))return;if(L>bl){bl=L;best=[A2,B2,si]}});
   if(best&&bl>2){const [A2,B2]=best,d=[(B2[0]-A2[0])/bl,(B2[1]-A2[1])/bl],uu=bl>3.2?.5:.72,C=[A2[0]+(B2[0]-A2[0])*uu,A2[1]+(B2[1]-A2[1])*uu];(grp(C,d,({at,A,kap,keg,ell})=>{
     const zc=.66,ti=.09,ph=.8,R0=.17,pt=w=>{const p=at(Math.cos(w)*R0,Math.sin(w)*R0,0);return[p[0],p[1],zc+ti*Math.cos(w-ph)]};
     for(let i=0;i<18;i++)kap(pt(i/18*6.283),pt((i+1)/18*6.283),.009,'eisen');const hub=at(0,0,0);hub[2]=zc+.01;ell(hub,A,[.022,.022,.03],'eisen');for(let i=0;i<4;i++)kap(pt(i*1.571+.4),hub,.006,'eisen');
     const top=at(0,0,0);top[2]=.995;ell(top,A,[.02,.02,.012],'eisen');for(const w of [ph+Math.PI,ph+Math.PI*.4])kap(pt(w),top,.004,'eisen');
     {let q=pt(ph+Math.PI*1.6);for(let i=0;i<6;i++){const nq=[q[0]+(i%2?.006:-.006),q[1],q[2]-.035];kap(q,nq,.004,'eisen');q=nq}}
     for(let i=0;i<6;i++){const w=i*1.047+.2,p=pt(w);keg(p,p[2]+.004,p[2]+.016,.012,.012,'eisen');keg(p,p[2]+.016,p[2]+.016+.015+.03*hsh(i,3),.009,.008,'wachs')}})||{}).klein=true}}
  igObj1.bog=BOG;const fein=[];for(const o of out)for(const q of o.K)fein.push({K:[q],c:q.c,R:q.R});igObj1.boden=out.filter(o=>o.boden);
  igObj1.k=key;return igObj1.o=fein}
const aus2=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[x/l,y/l]};
function igObjFarbe1(q,T,p){const m=q.m,n=T[1];
  if(m==='holz'){const l=T[2],k=igKorn(p[2]*7,Math.atan2(n[1],n[0])*.5);let c=[122*k,82*k,48*k];if(((p[2]*40+Math.sin(Math.atan2(n[1],n[0])*3)*.6)%1+1)%1<.18)c=c.map(x=>x*.78);return c}
  if(m==='eisen'||m==='niete'){const k=igKorn(p[0]*6+p[2]*4,p[1]*6-p[2]*3);let c=[72*k,72*k,80*k];if(hsh(Math.floor(p[0]*140)+Math.floor(p[2]*140)*13,Math.floor(p[1]*140))>.9)c=[96*k,62*k,40*k];if(m==='niete')c=c.map(x=>x*1.3);if(q.innen&&T[3]===9)return[30,24,20];return c}
  if(m==='kohle'){const k=igKorn(p[0]*9+p[2]*7,p[1]*9);return hsh(Math.floor(p[2]*200),Math.floor(p[0]*200))>.86?[70*k,62*k,56*k]:[28*k,24*k,22*k]}
  if(m==='schacht')return T[3]===9&&n[2]>0?[10,8,7]:[40,36,32];
  if(m==='loch'){if(T[3]===9&&n[2]>0){const l=T[2],r=Math.hypot(l[0],l[1])/q.r1;return r>.75?[58,46,34]:[14,11,9]}return[70,56,42]}
  if(m==='erde'){const k=igKorn(p[0]*5+p[2],p[1]*5);return[98*k,80*k,60*k]}
  if(m==='ton'&&q.t!=='keg'){const k=igKorn(p[0]*5+p[2]*3,p[1]*5);return[160*k,98*k,64*k]}
  return igObjFarbe(q,T,p)}
// Zwickel über den Bögen: senkrechte Mauerfläche quer zum Gang, von der Bogenoberkante bis zur Decke (pro Spalte ein Schnitt, billig)
function igZwickel(BOG,D,ZP,pos,fx,fy,VW,VH,tf,hz,zb,licht){const K=VH*.72;for(const b of BOG){const W=b.a+.06,P0=[b.C[0]-b.Q[0]*W,b.C[1]-b.Q[1]*W],ex=[2*W*b.Q[0],2*W*b.Q[1]],c0=b.a-b.Rr,top=q=>{const t=Math.abs(q),v=b.Rr*b.Rr-(t-c0)*(t-c0);return b.zs+(v>0?Math.sqrt(v):0)+.03};
  const dep=(b.C[0]-pos[0])*fx+(b.C[1]-pos[1])*fy;if(dep<.08||dep>6)continue;
  for(let cx=0;cx<VW;cx++){const sg=(cx+.5-VW/2)*tf/(VW/2),dx=fx+sg*fy,dy=fy-sg*fx,den=dx*ex[1]-dy*ex[0];if(Math.abs(den)<1e-9)continue;const rx=P0[0]-pos[0],ry=P0[1]-pos[1],t=(rx*ex[1]-ry*ex[0])/den,u=(rx*dy-ry*dx)/den;if(u<0||u>1||t<.08||t>=zb[cx])continue;
    const q=(u-.5)*2*W,z0=top(q),yT=Math.max(0,Math.ceil(hz+(.5-1.0)*K/t)),yB=Math.min(VH-1,Math.floor(hz+(.5-z0)*K/t)),px=pos[0]+dx*t,py=pos[1]+dy*t,L=licht(px,py,t)*.9;
    for(let y=yT;y<=yB;y++){const i=y*VW+cx;if(ZP[i]<t)continue;const z=.5+(hz-y-.5)*t/K,row=Math.floor((z-z0)/.07),fq=((q+(row%2)*.05)/.1%1+1)%1,fz=((z-z0)/.07)%1,n=hsh(Math.floor((q+(row%2)*.05)/.1)+7,row+3),kk=igKorn(q*3+b.C[0],z*3);
      let c=[(b.col[0]*.9+n*14)*kk,(b.col[1]*.9+n*12)*kk,(b.col[2]*.9+n*10)*kk];if(fq<.07||fz<.1)c=c.map(v=>v*.55);if(z-z0<.02)c=c.map(v=>v*.7);const o=igTon(c,L,cx,y),k=i*4;D[k]=o[0];D[k+1]=o[1];D[k+2]=o[2];ZP[i]=t}}}}
function igObj1Zeichnen(OB,D,ZP,pos,fx,fy,VW,VH,tf,hz,zb,licht,lq){const K=VH*.72,e=[pos[0],pos[1],.5],lz=.42;
  // Teilkörper nach Bildspalten einsortieren: pro Pixel ein Sehstrahl, geprüft nur gegen die Teile, deren Bildrechteck ihn enthält
  const box=(c,R)=>{const vx=c[0]-pos[0],vy=c[1]-pos[1],dep=vx*fx+vy*fy,lat=vx*fy-vy*fx;if(dep<=R+.05)return[0,VW-1,0,VH-1];const d0=dep-R,d1=dep+R,mn=(v,f)=>Math.min(f(v,d0),f(v,d1)),mx=(v,f)=>Math.max(f(v,d0),f(v,d1)),sx=(v,d)=>v/d,sy=(v,d)=>v*K/d;return[Math.max(0,Math.floor(mn(lat-R,sx)*(VW/2)/tf+VW/2-1)),Math.min(VW-1,Math.ceil(mx(lat+R,sx)*(VW/2)/tf+VW/2+1)),Math.max(0,Math.floor(hz+mn(.5-c[2]-R,sy)-1)),Math.min(VH-1,Math.ceil(hz+mx(.5-c[2]+R,sy)+1))]};
  const COL=igObj1Zeichnen.COL&&igObj1Zeichnen.COL.length===VW?igObj1Zeichnen.COL:(igObj1Zeichnen.COL=Array.from({length:VW},()=>[]));for(const c of COL)c.length=0;let any=false;
  for(const o of OB){const vx=o.c[0]-pos[0],vy=o.c[1]-pos[1],dep=vx*fx+vy*fy;if(dep<-o.R||dep-o.R>5.2)continue;
    for(const q of o.K){const qd=(q.c[0]-pos[0])*fx+(q.c[1]-pos[1])*fy;if(qd<-q.R||qd-q.R>5.2)continue;const r=box(q.c,q.R);if(r[0]>r[1]||r[2]>r[3])continue;const E=[q,r[2],r[3],qd-q.R];for(let cx=r[0];cx<=r[1];cx++)if(E[3]<=zb[cx])COL[cx].push(E);any=true}}
  if(!any)return;
  for(let cx=0;cx<VW;cx++){const A=COL[cx];if(!A.length)continue;if(A.length>1)A.sort((u,v)=>u[3]-v[3]);let ya=VH,yb=-1;for(const E of A){if(E[1]<ya)ya=E[1];if(E[2]>yb)yb=E[2]}const sg=(cx+.5-VW/2)*tf/(VW/2),dx=fx+sg*fy,dy=fy-sg*fx;
    for(let y=ya;y<=yb;y++){const i=y*VW+cx,lim=Math.min(zb[cx],ZP[i]);if(lim<=.05)continue;const dz=-(y+.5-hz)/K,nn=Math.hypot(dx,dy,dz);let d=null,b=null,bq=null;
      for(const E of A){if(E[3]>lim||b&&E[3]*nn>b[0])break;if(y<E[1]||y>E[2])continue;if(!d)d=[dx/nn,dy/nn,dz/nn];const T=igObjTreff(E[0],e,d,b?b[0]:lim*nn);if(T){b=T;bq=E[0]}}if(!b)continue;
      const t=b[0]/nn,p=[e[0]+d[0]*b[0],e[1]+d[1]*b[0],e[2]+d[2]*b[0]],N=b[1],lx=lq[0]-p[0],ly=lq[1]-p[1],lzz=lz-p[2],ll=Math.hypot(lx,ly,lzz)||1,dif=Math.max(0,(N[0]*lx+N[1]*ly+N[2]*lzz)/ll);
      igObjFarbe.z=bq.c[2];const c=igObjFarbe1(bq,b,p),L=licht(p[0],p[1],t)*(.3+.7*dif),out=igTon(c,L,cx,y),k=i*4;D[k]=out[0];D[k+1]=out[1];D[k+2]=out[2];ZP[i]=t}}}
