// Irrgang in der Ich-Perspektive: links der Blick durch die Stollen (Raycaster in Pixel-Art), rechts Elias' Karte mit dem Koordinatensystem.
const EPV={W:200,H:180,fov:1.15};
function igEPyawZiel(){if(GI.anim){const a=GI.anim.a,b=GI.anim.b;if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01)return Math.atan2(b[1]-a[1],b[0]-a[0])}if(GI.arrow){const [a,b]=GI.arrow;if(Math.hypot(b[0]-a[0],b[1]-a[1])>.01)return Math.atan2(b[1]-a[1],b[0]-a[0])}return GI.blick!=null?GI.blick:null}
function igEPdreh(){const z=igEPyawZiel();if(z===null)return;let d=z-GI.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;GI.yaw+=d*.18}
// Felstextur und Licht
const igEPfels=(u,v,hx,hy)=>{const bu=Math.floor(u*6),bv=Math.floor(v*5+(bu%2)*.5),n=hsh(bu*7+Math.floor(hx*3),bv*5+Math.floor(hy*3)),n2=hsh(Math.floor(u*40),Math.floor(v*40));
  let c=[108+n*30,94+n*24,80+n*18];const fu=u*6-bu,fv=(v*5+(bu%2)*.5)%1;if(fu<.06||fv<.07)c=[c[0]*.55,c[1]*.55,c[2]*.55];if(n2>.92)c=[c[0]*.8,c[1]*.8,c[2]*.8];if(v>.86&&n2>.45)c=[64,88,52];return c};
// Katakomben: helles Mauerwerk mit Nischen und Schädeln
const igEPkata=(u,v,hx,hy)=>{const bu=Math.floor(u*4),bv=Math.floor(v*7+(bu%2)*.5),n=hsh(bu*5+Math.floor(hx*2),bv*3+Math.floor(hy*2)),fu=u*4-bu,fv=(v*7+(bu%2)*.5)%1;
  let c=[150+n*24,140+n*20,118+n*16];if(fu<.05||fv<.08)c=[96,88,74];
  const ni=hsh(Math.floor(hx*1.2+hy*.8)*7,3)>.55,nu=(u*2)%1;if(ni&&v>.32&&v<.62&&nu>.2&&nu<.8){c=[34,28,24];const su=(nu-.5)/.3,sv=(v-.5)/.1;if(su*su+sv*sv<.55)c=[206,196,170];if(Math.abs(su+.28)<.12&&Math.abs(sv+.15)<.25||Math.abs(su-.28)<.12&&Math.abs(sv+.15)<.25)c=[30,24,20]}
  return c};
function igEP(t,s,st,pos,besucht,first){
  if(bg.width!==960){bg.width=960;bg.height=540}
  const G=igFreiGrid(),VW=EPV.W,VH=EPV.H,hor=VH/2,tf=Math.tan(EPV.fov/2);if(GI.yaw===undefined)GI.yaw=Math.PI/4;igEPdreh();
  const yaw=GI.yaw,lam=[...besucht].filter(k=>IG_N[k]).map(k=>IG_N[k]);if(IG_SEE&&s.irr>=4)for(const k of ['P','Q','R'])lam.push(IG_N[k]);
  const fl=Math.sin(t*.9)*.05+Math.sin(t*2.3)*.03;
  const licht=(x,y,d)=>{let l=Math.max(0,1-d/(5.2+fl*2));l=l*l*(3-2*l);for(const q of lam){const e=Math.hypot(x-q[0],y-q[1]);if(e<2.4)l=Math.max(l,.7*(1-e/2.4))}return Math.max(.015,l)};
  const c=SCN.irrgang.epc||(SCN.irrgang.epc=document.createElement('canvas'));if(c.width!==VW){c.width=VW;c.height=VH}const x2=c.getContext('2d'),im=SCN.irrgang.epi||(SCN.irrgang.epi=x2.createImageData(VW,VH)),D=im.data;
  const zb=new Float32Array(VW),bob=GI.anim&&performance.now()>GI.anim.t0?Math.sin(performance.now()/110)*1.5:0,shk=GI.wackel>0?Math.sin(t*3)*2:0;
  const hz=hor+bob;
  for(let cx=0;cx<VW;cx++){const off=(cx/VW-.5)*2*tf,ra=yaw-Math.atan(off),dx=Math.cos(ra),dy=Math.sin(ra),cosr=Math.cos(ra-yaw);
    let tt=.05,hit=false;for(;tt<9;tt+=.03){if(!igFrei(G,pos[0]+dx*tt,pos[1]+dy*tt)){hit=true;break}}
    if(hit){let lo=tt-.03,hi=tt;for(let k=0;k<6;k++){const m=(lo+hi)/2;if(igFrei(G,pos[0]+dx*m,pos[1]+dy*m))lo=m;else hi=m}tt=hi}
    const hx=pos[0]+dx*tt,hy=pos[1]+dy*tt,perp=Math.max(.05,tt*cosr),lh=VH*.72/perp,top=hz-lh/2,bot=hz+lh/2;zb[cx]=perp;
    const u=((hx*1.31+hy*1.73)%1+1)%1,balk=((hx+hy)*.5%1+1)%1<.06,L=hit?licht(hx,hy,tt):0;
    for(let y=0;y<VH;y++){const i=(y*VW+cx)*4;let r=5,gg=4,b=4;
      if(y>=top&&y<bot&&hit){const v=(y-top)/lh;let col=(igS().irrEb===2)?igEPkata(u,v,hx,hy):balk?[92+20*hsh(cx,1),62,36]:igEPfels(u,v,hx,hy);if(balk&&(v<.05))col=[60,40,24];r=col[0]*L;gg=col[1]*L;b=col[2]*L}
      else if(y>=bot||(!hit&&y>hz)){const rd=VH*.36/(y-hz+.5),dd=rd/cosr,wx=pos[0]+dx*dd,wy=pos[1]+dy*dd,Lf=licht(wx,wy,dd);
        if(IG_SEE&&igInPoly([wx,wy],IG_SEE)){const qx=wx*1.5-Math.floor(wx*1.5),qy=wy*1.5-Math.floor(wy*1.5),hc2=hsh(Math.floor(wx*1.5)*3,Math.floor(wy*1.5)*5);let f2=(qx<.05||qy<.05)?.45:1;let c3=[132+hc2*20,124+hc2*18,116+hc2*16];if(hc2>.85&&Math.abs(qx-.5)<.3&&Math.abs(qy-.5)<.2)c3=[c3[0]*.82,c3[1]*.82,c3[2]*.82];const gx2=Math.round(wx),gy2=Math.round(wy);if(Math.hypot(wx-gx2,wy-gy2)<.06+dd*.012){c3=[255,240,190];f2=1/Math.max(.4,Lf)}r=c3[0]*f2*Lf;gg=c3[1]*f2*Lf;b=c3[2]*f2*Lf}
        else{const fx=wx+.5-Math.floor(wx+.5),fy=wy+.5-Math.floor(wy+.5),hc=hsh(Math.floor(wx+.5)*13,Math.floor(wy+.5)*7);let f=1;if(fx<.04||fy<.04||fx>.96||fy>.96)f=.5;else if(fx<.1||fy<.1)f=1.08;
          let col=[176+hc*22,156+hc*18,126+hc*14];const gx=Math.round(wx),gy=Math.round(wy);{const e=Math.hypot(wx-gx,wy-gy),rr=.06+dd*.012;if(e<rr){col=[255,240,190];f=1/Math.max(.4,Lf)}else if(e<rr*2.6){const k=1-(e-rr)/(rr*1.6);col=[col[0]+(255-col[0])*k*.5,col[1]+(236-col[1])*k*.5,col[2]+(170-col[2])*k*.5]}}r=col[0]*f*Lf;gg=col[1]*f*Lf;b=col[2]*f*Lf}}
      else if(y<top){const rd=VH*.36/(hz-y+.5),dd=rd/cosr,wx=pos[0]+dx*dd,wy=pos[1]+dy*dd,Lc=licht(wx,wy,dd)*.6,n=hsh(Math.floor(wx*4),Math.floor(wy*4));r=(52+n*14)*Lc;gg=(46+n*12)*Lc;b=(40+n*10)*Lc}
      D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}}
  x2.putImageData(im,0,0);
  // Billboards: Leiter am Eingang, Pfähle mit Laternen, Floss
  const bills=[];if(IG_N.S)bills.push({p:[IG_N.S[0]-.58,IG_N.S[1]-.58],h:1.05,w:.42,art:'leiter'});
  if(IG_SEE&&s.irr>=4){for(const k of ['P','Q','R','E'])bills.push({p:IG_N[k],h:1.38,w:.36,art:'pfeiler',k});if(s.irr===4){const E2=IG_N.E,D2=IG_N.D,L2=Math.hypot(E2[0]-D2[0],E2[1]-D2[1]);bills.push({p:[E2[0]+(D2[0]-E2[0])/L2*.45,E2[1]+(D2[1]-E2[1])/L2*.45],h:.42,w:.9,art:'truemmer'})}}
  const fx=Math.cos(yaw),fy=Math.sin(yaw);bills.sort((a,b)=>Math.hypot(b.p[0]-pos[0],b.p[1]-pos[1])-Math.hypot(a.p[0]-pos[0],a.p[1]-pos[1]));
  for(const bl of bills){const rx=bl.p[0]-pos[0],ry=bl.p[1]-pos[1],dep=rx*fx+ry*fy,lat=rx*fy-ry*fx;if(dep<.15)continue;const sx=VW/2+lat/dep*(VW/2)/tf,sc=VH*.72/dep,wpx=bl.w*sc*1.4,hpx=bl.h*sc,base=hz+sc/2,L=licht(bl.p[0],bl.p[1],dep);
    for(let cx=Math.max(0,Math.floor(sx-wpx/2));cx<Math.min(VW,sx+wpx/2);cx++){if(zb[cx]<dep-.05)continue;const u=(cx-(sx-wpx/2))/wpx;
      for(let y=Math.max(0,Math.floor(base-hpx));y<Math.min(VH,base);y++){const v=(y-(base-hpx))/hpx;let col=null;
        if(bl.art==='leiter'){if(u<.14||u>.86)col=[120,80,40];else if((v*8)%1<.16)col=[150,100,52]}
        else if(bl.art==='pfeiler'){const kap=v<.09||v>.94,br=kap?1:Math.abs(u-.5)<.38;if(br){const n3=hsh(Math.floor(u*8),Math.floor(v*18));col=kap?[150,140,128]:[120+n3*22,112+n3*20,102+n3*18];if(!kap&&(v*9)%1<.07)col=[col[0]*.6,col[1]*.6,col[2]*.6];if(u<.2||u>.8)col=[col[0]*.78,col[1]*.78,col[2]*.78]}
          if(bl.k!=='E'&&v>.3&&v<.42&&u>.62&&u<.86)col=v<.33?[40,30,22]:((t%4<2)?[255,224,138]:[255,200,96])}
        else if(bl.art==='truemmer'){const hgt=.25+.75*Math.abs(Math.sin(u*9.3))*Math.max(0,1-Math.abs(u-.5)*1.6);if(1-v<hgt){const n3=hsh(Math.floor(u*14),Math.floor(v*8));col=[96+n3*40,88+n3*36,80+n3*30]}}
        if(col){const i=(y*VW+cx)*4,LL=bl.art==='pfeiler'&&bl.k!=='E'&&v>.33&&v<.42&&u>.62&&u<.86?1:L;D[i]=col[0]*LL;D[i+1]=col[1]*LL;D[i+2]=col[2]*LL}}}}
  x2.putImageData(im,0,0);
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#120e0c';g.fillRect(0,0,960,540);g.drawImage(c,0,0,VW,VH,shk*3,0,600,540);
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
