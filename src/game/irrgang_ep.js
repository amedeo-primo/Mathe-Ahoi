// Irrgang in der Ich-Perspektive: links der Blick durch die Stollen (Raycaster in Pixel-Art), rechts Elias' Karte mit dem Koordinatensystem.
const EPV={W:200,H:180,fov:1.15};
function igEPyawZiel(){if(GI.anim){const a=GI.anim.a,b=GI.anim.b;if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01)return Math.atan2(b[1]-a[1],b[0]-a[0])}if(GI.arrow){const [a,b]=GI.arrow;if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01)return Math.atan2(b[1]-a[1],b[0]-a[0])}return GI.blick!=null?GI.blick:null}
function igEPdreh(){const z=igEPyawZiel();if(z===null)return;let d=z-GI.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;GI.yaw+=d*.18}
// Felstextur und Licht
const igEPfels=(u,v,hx,hy,t)=>{const rw=Math.floor(v*5),cel=Math.floor(hx*1.3)*31+Math.floor(hy*1.3)*17,off=hsh(rw*7+cel,3)*.8,bu2=Math.floor(u*5+off),n=hsh(bu2*7+cel,rw*5),fu=u*5+off-bu2,fv=v*5-rw,merge=hsh(bu2+cel,rw)>.62,n2=hsh(Math.floor(u*40),Math.floor(v*40)),nass=hsh(cel,9)>.55;
  let c=[100+n*36,90+n*28,78+n*22];if((!merge&&fu<.05)||fv<.07)c=[c[0]*.5,c[1]*.5,c[2]*.5];else if(fv<.16||(!merge&&fu<.12))c=[c[0]*1.12,c[1]*1.1,c[2]*1.08];if(n2>.93)c=[c[0]*.78,c[1]*.78,c[2]*.78];
  if(nass&&v>.8&&n2>.4)c=[62,86,50];if(nass&&n2>.985&&((t+Math.floor(u*40))%9)<2)c=[210,224,230];return c};
const igEPfelsAlt=(u,v,hx,hy)=>{const bu=Math.floor(u*6),bv=Math.floor(v*5+(bu%2)*.5),n=hsh(bu*7+Math.floor(hx*3),bv*5+Math.floor(hy*3)),n2=hsh(Math.floor(u*40),Math.floor(v*40));
  let c=[108+n*30,94+n*24,80+n*18];const fu=u*6-bu,fv=(v*5+(bu%2)*.5)%1;if(fu<.06||fv<.07)c=[c[0]*.55,c[1]*.55,c[2]*.55];if(n2>.92)c=[c[0]*.8,c[1]*.8,c[2]*.8];if(v>.86&&n2>.45)c=[64,88,52];return c};
// Krypta: Wände mit Blendbögen
const igEPgew=(u,v,hx,hy)=>{const a=(u*2)%1,n=hsh(Math.floor(u*10),Math.floor(v*12));let c=[128+n*18,120+n*16,108+n*14];const r=Math.hypot(a-.5,(v-.42)*1.2);
  if(v>.42&&Math.abs(a-.5)<.36)c=[c[0]*.62,c[1]*.62,c[2]*.62];else if(v<=.42&&r<.36)c=[c[0]*.62,c[1]*.62,c[2]*.62];if(Math.abs(r-.36)<.04&&v<.46||Math.abs(Math.abs(a-.5)-.36)<.04&&v>.42)c=[160,150,134];if(v<.06)c=[150,140,124];return c};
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
    L.push({k,p:wand(a1),h:.42,w:.13,z0:.42,art:'fackel'});
    L.push({k,p:wand(a2),h:.24,w:k==='S'?.42:.16,z0:.34,art:'kreide',txt:k==='S'?'E.R.':k});
    const typ=Math.floor(h*4.99);
    if(eb===2){if(typ%2)L.push({k,p:wand(a3),h:.3,w:.95,z0:.38,art:'tafel',txt:['MEMENTO MORI','REQUIESCAT','IN PACE','MORS VINCIT'][typ%4]});else L.push({k,p:wand(a3),h:.36,w:.3,art:'urne'})}
    else L.push(typ===0?{k,p:wand(a3),h:.62,w:.12,z0:.28,art:'kette'}:typ===1?{k,p:wand(a3),h:.3,w:.34,art:'eimer'}:typ===2?{k,p:wand(a3),h:.46,w:.36,art:'fass'}:{k,p:wand(a3),h:.36,w:.42,art:'kiste'})}
  igEPdeko.k=IG_N;igEPdeko.L=L;return L}
function igEP(t,s,st,pos,besucht,first){
  if(bg.width!==960){bg.width=960;bg.height=540}
  const G=igFreiGrid(),VW=EPV.W,VH=EPV.H,hor=VH/2,tf=Math.tan(EPV.fov/2);if(GI.yaw===undefined)GI.yaw=Math.PI/4;igEPdreh();
  const yaw=GI.yaw,deko=igEPdeko(G,s),lam=deko.filter(d=>d.art==='fackel'&&besucht.has(d.k)).map(d=>d.p);if(IG_SEE&&s.irr>=4)for(const k of ['P','Q','R'])lam.push(IG_N[k]);
  const fl=Math.sin(t*.9)*.05+Math.sin(t*2.3)*.03;
  const licht=(x,y,d)=>{let l=Math.max(0,1-d/(5.2+fl*2));l=l*l*(3-2*l);for(const q of lam){const e=Math.hypot(x-q[0],y-q[1]);if(e<2.4)l=Math.max(l,.7*(1-e/2.4))}return Math.max(.015,l)};
  const c=SCN.irrgang.epc||(SCN.irrgang.epc=document.createElement('canvas'));if(c.width!==VW){c.width=VW;c.height=VH}const x2=c.getContext('2d'),im=SCN.irrgang.epi||(SCN.irrgang.epi=x2.createImageData(VW,VH)),D=im.data;
  const zb=new Float32Array(VW),bob=GI.anim&&performance.now()>GI.anim.t0?Math.sin(performance.now()/110)*1.5:0,shk=GI.wackel>0?Math.sin(t*3)*2:0;
  const hz=hor+bob;
  for(let cx=0;cx<VW;cx++){const off=(cx/VW-.5)*2*tf,ra=yaw-Math.atan(off),dx=Math.cos(ra),dy=Math.sin(ra),cosr=Math.cos(ra-yaw);
    let tt=.05,hit=false;for(;tt<9;tt+=.03){if(!igFrei(G,pos[0]+dx*tt,pos[1]+dy*tt)){hit=true;break}}
    if(hit){let lo=tt-.03,hi=tt;for(let k=0;k<6;k++){const m=(lo+hi)/2;if(igFrei(G,pos[0]+dx*m,pos[1]+dy*m))lo=m;else hi=m}tt=hi}
    const hx=pos[0]+dx*tt,hy=pos[1]+dy*tt,perp=Math.max(.05,tt*cosr),lh=VH*.72/perp,top=hz-lh/2,bot=hz+lh/2;zb[cx]=perp;
    const u=((hx*1.31+hy*1.73)%1+1)%1,balk=((hx+hy)*.5%1+1)%1<.06&&hsh(Math.floor((hx+hy)*.5),7)>.62&&igS().irrEb!==2,L=hit?licht(hx,hy,tt):0;
    for(let y=0;y<VH;y++){const i=(y*VW+cx)*4;let r=5,gg=4,b=4;
      if(y>=top&&y<bot&&hit){const v=(y-top)/lh;const inKr=IG_SEE&&igInPoly([hx,hy],IG_SEE,.25);let col=(igS().irrEb===2)?igEPkata(u,v,hx,hy):inKr?igEPgew(u,v,hx,hy):balk?[92+20*hsh(cx,1),62,36]:igEPfels(u,v,hx,hy,t);if(balk&&(v<.05))col=[60,40,24];r=col[0]*L;gg=col[1]*L;b=col[2]*L}
      else if(y>=bot||(!hit&&y>hz)){const rd=VH*.36/(y-hz+.5),dd=rd/cosr,wx=pos[0]+dx*dd,wy=pos[1]+dy*dd,Lf=licht(wx,wy,dd);
        if(IG_SEE&&igInPoly([wx,wy],IG_SEE)){const qx=wx*1.5-Math.floor(wx*1.5),qy=wy*1.5-Math.floor(wy*1.5),hc2=hsh(Math.floor(wx*1.5)*3,Math.floor(wy*1.5)*5);let f2=(qx<.05||qy<.05)?.45:1;let c3=[132+hc2*20,124+hc2*18,116+hc2*16];if(hc2>.85&&Math.abs(qx-.5)<.3&&Math.abs(qy-.5)<.2)c3=[c3[0]*.82,c3[1]*.82,c3[2]*.82];{const cxk=(IG_SEE[0][0]+IG_SEE[2][0])/2,cyk=(IG_SEE[0][1]+IG_SEE[2][1])/2,lx=wx-cxk,ly=wy-cyk;if(Math.abs(lx)<.55&&Math.abs(ly)<.32){c3=[112,104,96];f2=1;if(Math.abs(lx)>.5||Math.abs(ly)>.27)c3=[150,140,126];else if(Math.abs(lx)<.04&&Math.abs(ly)<.22||Math.abs(ly+.08)<.035&&Math.abs(lx)<.16)c3=[70,64,58]}}const gx2=Math.round(wx),gy2=Math.round(wy);if(Math.hypot(wx-gx2,wy-gy2)<.06+dd*.012){c3=[255,240,190];f2=1/Math.max(.4,Lf)}r=c3[0]*f2*Lf;gg=c3[1]*f2*Lf;b=c3[2]*f2*Lf}
        else{const fx=wx+.5-Math.floor(wx+.5),fy=wy+.5-Math.floor(wy+.5),hc=hsh(Math.floor(wx+.5)*13,Math.floor(wy+.5)*7);let f=1;if(fx<.04||fy<.04||fx>.96||fy>.96)f=.5;else if(fx<.1||fy<.1)f=1.08;
          let col=[176+hc*22,156+hc*18,126+hc*14];const gx=Math.round(wx),gy=Math.round(wy);{const e=Math.hypot(wx-gx,wy-gy),rr=.06+dd*.012;if(e<rr){col=[255,240,190];f=1/Math.max(.4,Lf)}else if(e<rr*2.6){const k=1-(e-rr)/(rr*1.6);col=[col[0]+(255-col[0])*k*.5,col[1]+(236-col[1])*k*.5,col[2]+(170-col[2])*k*.5]}}r=col[0]*f*Lf;gg=col[1]*f*Lf;b=col[2]*f*Lf}}
      else if(y<top){const rd=VH*.36/(hz-y+.5),dd=rd/cosr,wx=pos[0]+dx*dd,wy=pos[1]+dy*dd,Lc=licht(wx,wy,dd)*.6,n=hsh(Math.floor(wx*4),Math.floor(wy*4));r=(52+n*14)*Lc;gg=(46+n*12)*Lc;b=(40+n*10)*Lc}
      D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}}
  x2.putImageData(im,0,0);
  // Billboards: Leiter am Eingang, Pfähle mit Laternen, Floss
  const bills=[];if(IG_N.S)bills.push({p:[IG_N.S[0]-.58,IG_N.S[1]-.58],h:1.05,w:.42,art:'leiter'});for(const d of deko){if(d.art==='fackel'&&!besucht.has(d.k))continue;if(d.art==='kreide'&&!besucht.has(d.k)&&d.k!==(st&&st.at))continue;bills.push(d)}
  if(IG_SEE&&s.irr>=4){for(const k of ['P','Q','R','E'])bills.push({p:IG_N[k],h:1.38,w:.36,art:'pfeiler',k});for(const k of ['Q','R'])bills.push({p:[IG_N[k][0]+.05,IG_N[k][1]+.05],h:.4,w:.4,z0:.98,art:'spinne'});if(s.irr===4){const E2=IG_N.E,D2=IG_N.D,L2=Math.hypot(E2[0]-D2[0],E2[1]-D2[1]);bills.push({p:[E2[0]+(D2[0]-E2[0])/L2*.45,E2[1]+(D2[1]-E2[1])/L2*.45],h:.42,w:.9,art:'truemmer'})}}
  const fx=Math.cos(yaw),fy=Math.sin(yaw);bills.sort((a,b)=>Math.hypot(b.p[0]-pos[0],b.p[1]-pos[1])-Math.hypot(a.p[0]-pos[0],a.p[1]-pos[1]));
  for(const bl of bills){const rx=bl.p[0]-pos[0],ry=bl.p[1]-pos[1],dep=rx*fx+ry*fy,lat=rx*fy-ry*fx;if(dep<.15)continue;const sx=VW/2+lat/dep*(VW/2)/tf,sc=VH*.72/dep,wpx=bl.w*sc*1.4,hpx=bl.h*sc,base=hz+sc/2,L=licht(bl.p[0],bl.p[1],dep);
    for(let cx=Math.max(0,Math.floor(sx-wpx/2));cx<Math.min(VW,sx+wpx/2);cx++){if(zb[cx]<dep-.05)continue;const u=(cx-(sx-wpx/2))/wpx;
      const b2=base-(bl.z0||0)*sc;for(let y=Math.max(0,Math.floor(b2-hpx));y<Math.min(VH,b2);y++){const v=(y-(b2-hpx))/hpx;let col=null,em=false;
        if(bl.art==='leiter'){if(u<.14||u>.86)col=[120,80,40];else if((v*8)%1<.16)col=[150,100,52];if(col){const k2=1+Math.max(0,.5-v)*1.4;col=[col[0]*k2,col[1]*k2,col[2]*k2]}else if(v<.5&&hsh(Math.floor(u*20),Math.floor(v*30+t*.3))>.985){col=[255,240,200];em=true}}
        else if(bl.art==='fackel'){if(v>.45&&Math.abs(u-.5)<.12)col=v>.85?[40,30,24]:[96,62,34];else if(v>.38&&v<=.45&&Math.abs(u-.5)<.22)col=[60,48,40];else if(v<=.38){const fw=.26*(1-v/.38)**.4*(1-(v<.1?(.1-v)*6:0)),wob=Math.sin(t*1.7+v*9)*.06;if(Math.abs(u-.5-wob)<fw){col=Math.abs(u-.5-wob)<fw*.45&&v>.15?[255,246,200]:[255,170+60*(v/.38),60];em=true}}}
        else if(bl.art==='kreide'){if(igGlyph(bl.txt,u,v)){col=[236,232,220];em=.55}}
        else if(bl.art==='tafel'){const fr=u<.04||u>.96||v<.08||v>.92;col=fr?[110,100,88]:[150,142,128];if(!fr&&igGlyph(bl.txt,(u-.06)/.88,(v-.22)/.56))col=[70,62,54]}
        else if(bl.art==='kiste'){if(v>.1){col=[124,84,46];if(u<.06||u>.94||v<.16||v>.94||Math.abs(u-v)<.05||Math.abs(u-(1-v))<.05)col=[86,56,30]}}
        else if(bl.art==='fass'){const r2=Math.abs(u-.5)*2;if(r2<.92-Math.abs(v-.55)*.3&&v>.08){col=[118,78,42];if(Math.abs(v-.25)<.04||Math.abs(v-.8)<.04)col=[70,70,74];col=[col[0]*(1-r2*.35),col[1]*(1-r2*.35),col[2]*(1-r2*.35)]}}
        else if(bl.art==='eimer'){const r2=Math.abs(u-.5)*2;if(v>.35&&r2<.6+v*.25){col=[92,90,92];if(v<.42)col=[60,60,64]}if(v<.36&&v>.05&&Math.abs(Math.hypot(u-.5,(v-.36)*1.3)-.3)<.04)col=[70,70,72]}
        else if(bl.art==='kette'){if(Math.abs(u-.5)<.12&&((v*10)%1<.7)&&Math.abs(((v*10)%1)-.35)>.15||Math.abs(u-.5)<.04)col=[78,78,82]}
        else if(bl.art==='urne'){const r2=Math.abs(u-.5)*2,pr=v<.2?.4:v<.35?.55:.95-(v-.35)*.5;if(r2<pr&&v>.05){col=[150,96,64];if(Math.abs(v-.45)<.03)col=[200,160,90];col=[col[0]*(1-r2*.3),col[1]*(1-r2*.3),col[2]*(1-r2*.3)]}}
        else if(bl.art==='spinne'){if((Math.abs(u-v)<.03||Math.abs(u-.5)<.02&&v<.6||Math.abs(Math.hypot(u,v)-.5)<.02||Math.abs(Math.hypot(u,v)-.3)<.02)&&u+v<1.1){col=[200,200,196];em=.35}}
        else if(bl.art==='pfeiler'){const kap=v<.09||v>.94,br=kap?1:Math.abs(u-.5)<.38;if(br){const n3=hsh(Math.floor(u*8),Math.floor(v*18));col=kap?[150,140,128]:[120+n3*22,112+n3*20,102+n3*18];if(!kap&&(v*9)%1<.07)col=[col[0]*.6,col[1]*.6,col[2]*.6];if(u<.2||u>.8)col=[col[0]*.78,col[1]*.78,col[2]*.78]}
          if(bl.k!=='E'&&v>.3&&v<.42&&u>.62&&u<.86)col=v<.33?[40,30,22]:((t%4<2)?[255,224,138]:[255,200,96])}
        else if(bl.art==='truemmer'){const hgt=.25+.75*Math.abs(Math.sin(u*9.3))*Math.max(0,1-Math.abs(u-.5)*1.6);if(1-v<hgt){const n3=hsh(Math.floor(u*14),Math.floor(v*8));col=[96+n3*40,88+n3*36,80+n3*30]}}
        if(col){const i=(y*VW+cx)*4,LL=em===true?1:em?Math.max(em,L):bl.art==='pfeiler'&&bl.k!=='E'&&v>.33&&v<.42&&u>.62&&u<.86?1:L;D[i]=col[0]*LL;D[i+1]=col[1]*LL;D[i+2]=col[2]*LL}}}}
  x2.putImageData(im,0,0);
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#120e0c';g.fillRect(0,0,960,540);g.drawImage(c,0,0,VW,VH,shk*3,0,600,540);
  {const eb2=(s.irrEb||1)===2;if(eb2){g.globalCompositeOperation='multiply';g.fillStyle='#d8e0ee';g.fillRect(0,0,600,540);g.globalCompositeOperation='source-over'}
   const tm=performance.now()/1000;for(let i=0;i<26;i++){const a=hsh(i,1),b=hsh(i,2),x=((a*600+tm*(8+b*14)+Math.sin(tm*.7+i)*14)%600+600)%600,y=((b*540+Math.sin(tm*.4+i*2)*30+tm*(3+a*5))%540+540)%540,d=Math.hypot(x-300,y-300)/300,al=Math.max(0,.55-d*.5)*(.6+.4*Math.sin(tm*2+i));if(al<=0)continue;g.fillStyle=`rgba(255,236,190,${al.toFixed(3)})`;g.fillRect(x|0,y|0,3,3)}}
  // Laterne in der Hand
  g.setTransform(3,0,0,3,0,0);{const lx=168,ly=150+(bob|0);const P=(a,b,w,h,cc)=>{g.fillStyle=cc;g.fillRect(a,b,w,h)};P(lx-2,ly-6,14,3,'#2a1f16');P(lx,ly-3,10,14,'#3a2a1c');P(lx+2,ly-1,6,9,(t%4<2)?'#ffe08a':'#ffc860');P(lx+3,ly,2,6,'#fff3c4');P(lx-1,ly+11,12,3,'#2a1f16');P(lx+3,ly+14,4,20,'#c8a27c')}
  // Bussola: vorne ist oben
  {const cx0=22,cy0=156;g.fillStyle='rgba(18,14,12,.85)';g.beginPath();g.arc(cx0,cy0,15,0,Math.PI*2);g.fill();g.strokeStyle='#c8a46e';g.lineWidth=1;g.stroke();
   for(const [th,col,lb] of [[0,'#e05a4a','x'],[Math.PI/2,'#5ab05a','y']]){const a=-Math.PI/2-(th-yaw),ex=cx0+Math.cos(a)*11,ey=cy0+Math.sin(a)*11;g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(cx0,cy0);g.lineTo(ex,ey);g.stroke();g.fillStyle=col;g.font='7px "Pixelify Sans",monospace';g.fillText(lb,ex+Math.cos(a)*3-2,ey+Math.sin(a)*3+2)}}
  igEPkarte(t,s,st,pos,besucht,yaw)}
// Elias' Karte: das Koordinatensystem mit allem, was man schon kennt
function igEPkarte(t,s,st,pos,besucht,yaw){g.setTransform(1,0,0,1,0,0);const X0=600,BW=360;
  g.fillStyle='#ead9b0';g.fillRect(X0,0,BW,540);g.fillStyle='#6a4424';g.fillRect(X0,0,6,540);
  g.fillStyle='#4a3018';g.font='26px "Pixelify Sans",monospace';g.fillText(_`Elias' Karte`+(s.irrEb===2?' · '+_`Ebene 2`:''),X0+24,40);
  const sc=18.4,cx=X0+186,cy=250,M=(x,y)=>[cx+x*sc,cy-y*sc];
  g.lineWidth=1;g.strokeStyle='rgba(150,120,80,.35)';g.beginPath();for(let k=-9;k<=9;k++){g.moveTo(...M(k,-9));g.lineTo(...M(k,9));g.moveTo(...M(-9,k));g.lineTo(...M(9,k))}g.stroke();
  const pfeil=(a,b,col,w,dash)=>{const [x0,y0]=M(...a),[x1,y1]=M(...b),an=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);if(L<2)return;g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1-Math.cos(an)*w*2.5,y1-Math.sin(an)*w*2.5);g.stroke();g.setLineDash([]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x1-Math.cos(an-.42)*w*4.5,y1-Math.sin(an-.42)*w*4.5);g.lineTo(x1-Math.cos(an+.42)*w*4.5,y1-Math.sin(an+.42)*w*4.5);g.fill()};
  pfeil([-9.3,0],[9.4,0],'#b0402e',2);pfeil([0,-9.3],[0,9.4],'#3d8a44',2);g.font='20px "Pixelify Sans",monospace';g.fillStyle='#b0402e';g.fillText('x',M(9.2,0)[0]-4,M(0,0)[1]+22);g.fillStyle='#3d8a44';g.fillText('y',M(0,9)[0]+8,M(0,9.2)[1]+6);
  g.fillStyle='#7a5a36';g.font='13px "Pixelify Sans",monospace';for(const k of [-8,-4,4,8]){g.fillText(igN(k),M(k,0)[0]-6,M(0,0)[1]+16);g.fillText(igN(k),M(0,0)[0]+5,M(0,k)[1]+5)}
  // See: Ufer PQ und QR mit den Pfählen
  // Wasserfleck: die Karte ist am See verwischt
  if(IG_SEE&&s.irr===4){const xs=IG_SEE.map(q=>q[0]),ys=IG_SEE.map(q=>q[1]),mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2,rx=(Math.max(...xs)-Math.min(...xs))/2+2.2,ry=(Math.max(...ys)-Math.min(...ys))/2+2.2,[ox,oy]=M(mx,my);
    g.save();g.translate(ox,oy);for(let k=0;k<26;k++){const a=k/26*Math.PI*2,r1=1+.18*Math.sin(k*2.7)+.1*Math.cos(k*5.3);g.fillStyle=k%2?'rgba(96,74,52,.16)':'rgba(70,58,46,.14)';g.beginPath();g.ellipse(Math.cos(a)*rx*sc*.35*r1,Math.sin(a)*ry*sc*.35*r1,rx*sc*.75,ry*sc*.75,a,0,Math.PI*2);g.fill()}
    g.fillStyle='rgba(120,96,66,.55)';g.beginPath();g.ellipse(0,0,rx*sc*.95,ry*sc*.95,0,0,Math.PI*2);g.fill();g.fillStyle='rgba(234,217,176,.35)';g.beginPath();g.ellipse(-rx*sc*.2,-ry*sc*.25,rx*sc*.45,ry*sc*.3,-.4,0,Math.PI*2);g.fill();g.restore()}
  if(IG_SEE&&s.irr>=5){g.fillStyle='rgba(122,104,84,.35)';g.strokeStyle='#5a4632';g.lineWidth=3;g.beginPath();g.moveTo(...M(...IG_N.P));for(const k of ['Q','R','E','P'])g.lineTo(...M(...IG_N[k]));g.fill();g.stroke();
    for(const k of ['P','Q','R']){const [qx,qy]=M(...IG_N[k]);g.fillStyle='#5a4632';g.beginPath();g.arc(qx,qy,6,0,Math.PI*2);g.fill();g.fillStyle='#3a2a18';g.font='15px "Pixelify Sans",monospace';g.fillText(`${k}(${igN(IG_N[k][0])}; ${igN(IG_N[k][1])})`,qx+8,qy-8)}}
  // bekannte Gänge und Stümpfe
  g.lineCap='round';g.strokeStyle='#7a5230';g.lineWidth=9;g.beginPath();for(const i of GI.known){const [a,b]=IG_SEG[i];g.moveTo(...M(...IG_N[a]));g.lineTo(...M(...IG_N[b]))}g.stroke();
  if(s.irr<IG_STEPS.length){g.strokeStyle='rgba(122,82,48,.45)';g.beginPath();for(const [i] of st.show){if(GI.known.has(i))continue;const [a,b]=IG_SEG[i],A=IG_N[a],B=IG_N[b],L=Math.hypot(B[0]-A[0],B[1]-A[1]),e=[A[0]+(B[0]-A[0])/L*1.1,A[1]+(B[1]-A[1])/L*1.1];g.moveTo(...M(...A));g.lineTo(...M(...e))}g.stroke()}
  g.lineCap='butt';
  for(const k of besucht){if(!IG_N[k])continue;const [qx,qy]=M(...IG_N[k]);g.fillStyle='#7a5230';g.beginPath();g.arc(qx,qy,8,0,Math.PI*2);g.fill()}
  // Kreidepfeil zum Ablesen
  if(st&&st.art==='ablesen'&&s.irr===0&&!GI.arrow&&!GI.anim)pfeil(IG_N[st.at],IG_N[st.to],'#2b2b2b',3);
  // Vektor beim Gehen: erst x, dann y gestrichelt, dann ganz
  if(GI.arrow){const [a,b]=GI.arrow,el=(performance.now()-(GI.arrow.t0||0))/600;if(GI.arrow.zer){const p1=[b[0],a[1]],gl=(u,v,f)=>[u[0]+(v[0]-u[0])*f,u[1]+(v[1]-u[1])*f];if(el>0)pfeil(a,gl(a,p1,Math.min(1,el)),'#d0503c',3,[7,6]);if(el>1)pfeil(p1,gl(p1,b,Math.min(1,el-1)),'#3d8a44',3,[7,6]);if(el>2)pfeil(a,b,'#c99a1e',4)}else pfeil(a,b,'#c0392b',4)}
  // Beschriftung der besuchten Kammern
  g.font='15px "Pixelify Sans",monospace';for(const k of besucht){if(!IG_N[k])continue;const [qx,qy]=M(...IG_N[k]),tx=`${k}(${igN(IG_N[k][0])}; ${igN(IG_N[k][1])})`,w=g.measureText(tx).width;g.fillStyle='rgba(234,217,176,.85)';g.fillRect(qx+9,qy-25,w+6,18);g.fillStyle='#3a2410';g.fillText(tx,qx+12,qy-11)}
  // eigene Position und Blickrichtung
  {const [qx,qy]=M(pos[0],pos[1]);g.fillStyle='rgba(200,60,40,.18)';g.beginPath();g.moveTo(qx,qy);g.arc(qx,qy,40,-yaw-EPV.fov/2,-yaw+EPV.fov/2);g.closePath();g.fill();g.fillStyle='#c0392b';g.beginPath();g.arc(qx,qy,6,0,Math.PI*2);g.fill();g.strokeStyle='#fff3dc';g.lineWidth=2;g.stroke()}
  g.fillStyle='#6a4a28';g.font='14px "Pixelify Sans",monospace';g.fillText(_`Ziehen oder ← → : umschauen`,X0+24,518)}
// Umschauen mit Maus, Finger oder Pfeiltasten
function igEPsteuer(){if(igEPsteuer.ok)return;igEPsteuer.ok=true;let ziehen=null;
  const an=()=>scene==='irrgang'&&!GI.anim&&!GI.arrow;
  document.addEventListener('pointerdown',e=>{if(!an()||e.target!==bg)return;ziehen=e.clientX});document.addEventListener('pointermove',e=>{if(ziehen===null||!an())return;GI.blick=null;GI.yaw+=(e.clientX-ziehen)*-.006;ziehen=e.clientX});document.addEventListener('pointerup',()=>{ziehen=null});
  document.addEventListener('keydown',e=>{if(!an()||/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))return;GI.blick=null;if(e.key==='ArrowLeft'){GI.yaw+=.12;e.preventDefault()}if(e.key==='ArrowRight'){GI.yaw-=.12;e.preventDefault()}})}
