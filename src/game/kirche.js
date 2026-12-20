// Finale von Kapitel 7: Die Grabplatte im Boden der Kirche bricht auf, die Spielfigur steigt heraus.
let KIRCHE_BG=null,KI={t0:0,parts:[],pl:false,done:false};
// Perspektive der Kirche: Kamera in Raumhöhe 2.2, Fluchtpunkt (160|78), Raum x ±4, Gewölbe 8, Rückwand z = 6
const KP_={f:65,vy:78,h:2.2},KPj=(X,Y,Z)=>[160+KP_.f*X/Z,KP_.vy+KP_.f*(KP_.h-Y)/Z];
const KFENSTER=[[-4,2.9],[-4,4.1],[-4,5.3],[4,2.9],[4,4.1],[4,5.3]],KZC=[2.3,3.5,4.7,5.9],KCEIL=8;
// Pixel-Rasterung ohne Kantenglättung, Paletten mit wenigen Tönen und Bayer-Raster
const KIB4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],kdth=(x,y)=>KIB4[(y&3)*4+(x&3)]/16;
const khex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const KPAL={stein:['#1e161a','#33272a','#4a3a38','#625046','#7c6854','#988266','#b49c7c'].map(khex),holz:['#1c0e08','#361c0e','#542c16','#723e1e','#8e5428','#aa6c36'].map(khex),
  gold:['#3a2408','#6a4816','#a07424','#d0a43c','#f0d070','#fff2b8'].map(khex),rot:['#2a080a','#4e1014','#761c1e','#9e2c28','#c0463a'].map(khex),tuch:['#5a5048','#8e8274','#c0b4a0','#e8dcc6','#fff6e4'].map(khex),
  himmel:['#0e0e22','#16183a','#202652','#2c3468','#3a4480'].map(khex),fels:['#16121a','#262028','#38303a','#4c424a','#62565c','#7a6c70'].map(khex)};
function kTon(pal,L,x,y){const n=pal.length,v=Math.max(0,Math.min(n-1,L*(n-1)+(kdth(x,y)-.5)*.55));return pal[Math.round(v)]}
function kRaster(W,H){const im=new ImageData(W,H),D=im.data,set=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255},get=(x,y)=>{const i=(y*W+x)*4;return[D[i],D[i+1],D[i+2]]};
  const poly=(pts,fn)=>{const ys=pts.map(p=>p[1]),y0=Math.max(0,Math.ceil(Math.min(...ys)-.5)),y1=Math.min(H-1,Math.floor(Math.max(...ys)-.5));for(let y=y0;y<=y1;y++){const yc=y+.5,xs=[];for(let i=0;i<pts.length;i++){const [ax,ay]=pts[i],[bx,by]=pts[(i+1)%pts.length];if((ay<=yc&&by>yc)||(by<=yc&&ay>yc))xs.push(ax+(yc-ay)/(by-ay)*(bx-ax))}xs.sort((p,q)=>p-q);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.ceil(xs[k]-.5);x<=Math.floor(xs[k+1]-.5);x++){const c=fn(x,y);if(c)set(x,y,c)}}};
  const line=(x0,y0,x1,y1,w,fn)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*2)+1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<w;a++)for(let b=0;b<w;b++){const X=Math.round(x-w/2+a),Y=Math.round(y-w/2+b),c=fn(X,Y);if(c)set(X,Y,c)}}};
  const rand=(x,y,w,h,fn)=>{for(let yy=Math.round(y);yy<Math.round(y+h);yy++)for(let xx=Math.round(x);xx<Math.round(x+w);xx++){const c=fn(xx,yy);if(c)set(xx,yy,c)}};
  const umriss=(pts,c)=>{for(let i=0;i<pts.length;i++){const [a,b]=pts[i],[e,f]=pts[(i+1)%pts.length];line(a,b,e,f,1,()=>c)}};
  return{im,D,set,get,poly,line,rand,umriss}}
const khs=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
function kLicht(X,Y,Z){let L=.3;const al=Math.max(0,1-Math.hypot(X,Z-5.6,(Y-1.4)*.8)/3.4);L+=al*al*.7;for(const z of KZC)for(const sx of [-1,1]){const d=Math.hypot(X-sx*3.35,Y-2.3,Z-z);if(d<1.8)L+=.42*(1-d/1.8)**2}
  for(const sx of [-1,1])for(const az of [2.9,4.1,5.3]){const d=Math.hypot(X-sx*4.4,Y-1,Z-az);if(d<1.3)L+=.3*(1-d/1.3)**2}return Math.min(1,L*(1-Math.min(.4,(Z-1.4)*.07)))}
function kircheMalen(){const W=320,H=180,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d'),K=kRaster(W,H),P=KPAL;
  const glasF=['#5a8ae0','#e05a4a','#f0c048','#5ab070','#a070e0','#f09040'].map(khex),glas=(u,v,k)=>{const gu=Math.floor(u*4),gv=Math.floor(v*6);if((u*4%1)<.14||(v*6%1)<.12)return[20,14,22];const b=glasF[(gu+gv*2+k)%6],h=((u*4%1)>.5&&(v*6%1)<.4)?1.2:1;return b.map(x=>Math.min(255,x*h))};
  // Grundflächen
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(x+.5-160)/KP_.f,dy=(KP_.vy-y-.5)/KP_.f;let Z=6,surf='back',X=dx*6,Y=KP_.h+dy*6;
    if(dy<0){const t=KP_.h/-dy;if(t<Z){Z=t;surf='floor';X=dx*t;Y=0}}if(dy>0){const t=(KCEIL-KP_.h)/dy;if(t<Z){Z=t;surf='ceil';X=dx*t;Y=KCEIL}}if(Math.abs(dx)>1e-6){const t=4/Math.abs(dx);if(t<Z){Z=t;surf=dx<0?'left':'right';X=Math.sign(dx)*4;Y=KP_.h+dy*t}}
    let L=kLicht(X,Y,Z),col=null,v0=0;
    if(surf==='floor'){const tx=Math.floor(X*.9+20),tz=Math.floor(Z*.9),fx=(X*.9%1+1)%1,fz=(Z*.9%1+1)%1,id=khs(tx,tz);v0=(id-.5)*.25;
      if(Math.abs(X)<.72&&Z>2.15){const rand=Math.abs(X)>.6;col=kTon(rand?P.gold:P.rot,L*.9+(rand?0:-.05),x,y);if(!rand&&((X*14%1+1)%1)<.12&&((Z*7%1+1)%1)<.5)col=kTon(P.rot,L*.6,x,y)}
      else if(fx<.05||fz<.07)col=kTon(P.stein,L*.45,x,y);
      else{col=kTon(P.stein,L*.85+v0,x,y);if(id>.82){if(Math.abs(fx-.5)<.04&&fz>.25&&fz<.8||Math.abs(fz-.4)<.035&&Math.abs(fx-.5)<.18)col=kTon(P.stein,L*.5,x,y);else if(fz>.62&&fz<.85&&((fx*9%1))<.6&&Math.abs(fx-.5)<.3&&((fz*12%1))<.4)col=kTon(P.stein,L*.6,x,y)}if(khs(Math.floor(X*20),Math.floor(Z*20))>.96)col=kTon(P.stein,L*.55,x,y)}}
    else if(surf==='ceil'){const fa=((X+Z)*.62%1+1)%1,fb=((Z-X)*.62%1+1)%1,ra=Math.min(fa,1-fa),rb=Math.min(fb,1-fb),tz=(Z*.62%1+1)%1;col=kTon(P.himmel,.55+.3*Math.min(ra,rb),x,y);if(khs(Math.floor(X*9),Math.floor(Z*9))>.97)col=kTon(P.gold,.8,x,y);if(ra<.035||rb<.035||Math.min(tz,1-tz)<.025)col=kTon(P.stein,L*1.1+.15,x,y)}
    else{const side=surf==='left'?0:surf==='right'?1:2,u=side===2?X+4:Z,v=Y,row=Math.floor(v*3.2),off=khs(row,side*7)*.8,bx=Math.floor(u*2.1+off),fu=((u*2.1+off)%1+1)%1,fv=((v*3.2)%1+1)%1,id=khs(bx+side*91,row);v0=(id-.5)*.3;
      col=kTon(P.stein,L*.8+v0,x,y);if(fu<.07||fv<.09)col=kTon(P.stein,L*.42,x,y);else if(fv>.86)col=kTon(P.stein,L*.62+v0,x,y);if(id>.93&&fu>.3&&fu<.5)col=kTon(P.stein,L*.45,x,y);if(v<.8&&khs(Math.floor(u*12),Math.floor(v*10))>.6)col=kTon(P.stein,L*.55,x,y);
      if(side<2){for(const az of [2.9,4.1,5.3]){const du=(u-az)/.6,ar=3.6+1.4*(1-Math.pow(Math.abs(du),1.5));if(Math.abs(du)<1&&v<ar){col=kTon(P.fels,L*.6,x,y);if(v<1.1)col=kTon(P.fels,L*.75,x,y);break}}
        if(v>5.15&&v<5.45){col=kTon(P.stein,L*.95+.1,x,y);if(((u*6)%1)<.18)col=kTon(P.stein,L*.55,x,y)}
        for(const [wx,wz] of KFENSTER){if((wx<0)!==(side===0))continue;const du=(u-wz)/.36;if(Math.abs(du)<1.12&&v>5.5&&v<7.45-.4*Math.pow(Math.abs(du),1.5)){col=Math.abs(du)<1&&v>5.6&&v<7.3-.4*Math.pow(Math.abs(du),1.5)?glas((du+1)/2,(v-5.6)/1.7,Math.round(wz)):kTon(P.stein,.85,x,y)}}}
      else{const AW=2.3,ab=X=>3.4+2.9*(1-Math.pow(Math.abs(X)/AW,1.6));if(Math.abs(X)<AW&&Y<ab(X)){col=kTon(P.fels,L*.7+.1,x,y);for(const lx of [-1,0,1]){const du=(X-lx)/.32;if(Math.abs(du)<1&&Y>3.0&&Y<5.6-.4*Math.pow(Math.abs(du),1.4))col=glas((du+1)/2,(Y-3)/2.6,lx+3)}}
        else if(Math.abs(X)<AW+.25&&Y<ab(Math.min(Math.abs(X),AW))+.25)col=kTon(P.stein,L*.9+.25,x,y);
        const rr=Math.hypot(X,Y-7.0);if(rr<.75){const a=Math.atan2(Y-7,X),sg=Math.floor((a+Math.PI)/(Math.PI/6));col=rr>.66||Math.abs(rr-.32)<.05||(((a+Math.PI)%(Math.PI/6))<.09&&rr>.32)?[22,16,24]:rr<.32?glasF[2]:glasF[sg%6]}}}
    K.set(x,y,col)}
  // Lichtstrahlen der Seitenfenster: gerasterte, farbige Bänder
  KFENSTER.forEach(([wx,wz],i)=>{const w0=KPj(wx,7.1,wz-.3),w1=KPj(wx,7.1,wz+.3),w2=KPj(wx,5.7,wz+.3),f1=KPj(wx*.2,0,wz-.6),f0=KPj(wx*.2,0,wz-1.6),w3=KPj(wx,5.7,wz-.3),gc=glasF[(i*2+1)%6];
    K.poly([w0,w1,w2,f1,f0,w3],(x,y)=>{const yy=(y-w0[1])/Math.max(1,f0[1]-w0[1]),dens=.32-.2*yy;if(kdth(x,y)>dens)return null;const c=K.get(x,y);return c.map((v,j)=>Math.min(255,v*.6+gc[j]*.3+60))})});
  // Spitzbögen und Gesims
  for(const sx of [-1,1]){for(let i=0;i<KZC.length-1;i++){let pr=null;for(let k=0;k<=30;k++){const u=k/30,Zz=KZC[i]+(KZC[i+1]-KZC[i])*u,Yy=3.95+1.3*(1-Math.pow(Math.abs(2*u-1),1.5)),p=KPj(sx*3.7,Yy,Zz),w=Math.max(2,Math.round(8/Zz));if(pr){K.line(pr[0],pr[1],p[0],p[1],w+2,(x,y)=>kTon(P.stein,.12,x,y));K.line(pr[0],pr[1],p[0],p[1],w,(x,y)=>kTon(P.stein,.62+kLicht(sx*3.6,Yy,Zz)*.35,x,y));K.line(pr[0],pr[1]-Math.floor(w/2),p[0],p[1]-Math.floor(w/2),1,(x,y)=>kTon(P.stein,.95,x,y))}pr=p}}}
  // Säulen: Bündelpfeiler mit Sockel und Kapitell
  const saeule=(X,z)=>{const w=.34,a=KPj(X-w,0,z),b=KPj(X+w,0,z),t=KPj(X,3.6,z),x0=Math.round(Math.min(a[0],b[0])),x1=Math.round(Math.max(a[0],b[0])),Wd=x1-x0,yb=Math.round(a[1]),yt=Math.round(t[1]),Lc=kLicht(X-Math.sign(X)*.4,2,z-.4);
    for(let x=x0;x<x1;x++){const u=(x-x0)/Math.max(1,Wd),rund=Math.sin(u*Math.PI),fl=Math.abs(((u*3)%1)-.5)<.08;for(let y=yt;y<yb;y++)K.set(x,y,kTon(P.stein,Lc*.45+rund*.45+(X<0?(u-.5)*.25:(.5-u)*.25)-(fl?.25:0),x,y))}
    K.rand(x0,yt,1,yb-yt,()=>kTon(P.stein,.05,0,0));K.rand(x1-1,yt,1,yb-yt,()=>kTon(P.stein,.05,0,0));
    const p0=KPj(X-w*1.4,0,z),p1=KPj(X+w*1.4,0,z),ph=KPj(X,.5,z),px0=Math.round(Math.min(p0[0],p1[0])),px1=Math.round(Math.max(p0[0],p1[0]));K.rand(px0,ph[1],px1-px0,yb-ph[1],(x,y)=>kTon(P.stein,Lc*.5+.15+(y===Math.round(ph[1])?.4:0),x,y));K.umriss([[px0,ph[1]],[px1,ph[1]],[px1,yb],[px0,yb]],P.stein[0]);
    const c1=KPj(X,3.98,z),cw=Wd*1.5,cy0=Math.round(c1[1]),cy1=yt;for(let y=cy0;y<=cy1;y++){const k=(y-cy0)/Math.max(1,cy1-cy0),ww=cw*(1-.32*k);K.rand((x0+x1)/2-ww/2,y,ww,1,(x,yy)=>kTon(P.stein,k<.25?.95:.55+Lc*.3,x,yy))}K.rand((x0+x1)/2-cw/2,cy0-1,cw,1,()=>P.stein[1]);
    if(Wd>14){for(let k=0;k<5;k++){const lx=x0+Wd*(.15+.18*k);K.rand(lx,cy0+2,Math.max(1,Wd*.06),Math.max(2,(cy1-cy0)*.6),(x,y)=>kTon(P.stein,.4,x,y))}}};
  for(const sx of [-1,1])for(const z of KZC.slice().reverse())saeule(sx*3.7,z);
  // Stendardi an den vorderen Säulen
  for(const sx of [-1,1]){const z=KZC[1],a=KPj(sx*3.3,4.8,z-.36),b=KPj(sx*3.3,2.9,z-.36),w=Math.round(22/z);K.poly([[a[0]-w/2,a[1]],[a[0]+w/2,a[1]],[b[0]+w/2,b[1]],[b[0],b[1]+w*.6],[b[0]-w/2,b[1]]],(x,y)=>kTon(P.rot,.55+.3*Math.sin((x-a[0])/w*3.1),x,y));K.rand(a[0]-w/2-1,a[1]-1,w+2,2,(x,y)=>kTon(P.gold,.7,x,y));K.rand(a[0]-1,a[1]+w*.6,3,w*.8,(x,y)=>kTon(P.gold,.85,x,y));K.rand(a[0]-w*.35,a[1]+w*.95,w*.7,2,(x,y)=>kTon(P.gold,.85,x,y))}
  // Chor: Stufen, Retabel, Altar, Leuchter
  {const quad=(X0,X1,Y0,Y1,Z,pal,Lv,out)=>{const a=KPj(X0,Y1,Z),b=KPj(X1,Y0,Z);K.rand(a[0],a[1],b[0]-a[0],b[1]-a[1],(x,y)=>kTon(pal,Lv,x,y));if(out)K.umriss([[a[0],a[1]],[b[0]-1,a[1]],[b[0]-1,b[1]-1],[a[0],b[1]-1]],pal[0])};
    for(const [Y0,Y1,xw,z] of [[0,.13,2.6,5.0],[.13,.26,2.0,5.3]]){const t0=KPj(-xw,Y1,z),t1=KPj(xw,Y1,z),t2=KPj(xw,Y1,6),t3=KPj(-xw,Y1,6);K.poly([t0,t1,t2,t3],(x,y)=>kTon(P.stein,.6,x,y));quad(-xw,xw,Y0,Y1,z,P.stein,.38,false);K.line(t0[0],t0[1],t1[0],t1[1],1,()=>P.stein[5])}
    quad(-1.2,1.2,1.0,3.0,5.92,P.gold,.45,true);for(let k=0;k<3;k++){const xa=-1.1+k*.75,xb=xa+.65;quad(xa,xb,1.15,2.85,5.9,k===1?[[22,30,60],[34,48,96],[48,72,140],[70,100,180]]:P.rot,.55,true);const m=KPj((xa+xb)/2,2.2,5.9),hh=Math.round(48/5.9);K.rand(m[0]-1,m[1]-hh*.6,3,hh*1.1,(x,y)=>kTon(P.tuch,.85,x,y));K.rand(m[0]-2,m[1]-hh*.75,5,3,(x,y)=>kTon(P.gold,.95,x,y))}
    quad(-1.05,1.05,.26,1.05,5.45,P.stein,.45,true);quad(-1.05,1.05,.7,1.05,5.44,P.tuch,.8,false);{const a=KPj(-1.05,.7,5.44),b=KPj(1.05,.7,5.44);for(let x=Math.round(a[0])+2;x<b[0]-2;x+=3)K.rand(x,a[1],1,4,(xx,y)=>kTon(P.gold,.8,xx,y))}
    const c0=KPj(0,1.9,5.5),cb=KPj(0,1.05,5.5);K.rand(c0[0]-1,c0[1],3,cb[1]-c0[1],(x,y)=>kTon(P.gold,x===Math.round(c0[0])?1:.6,x,y));K.rand(c0[0]-4,c0[1]+3,9,2,(x,y)=>kTon(P.gold,.8,x,y));
    for(const cx of [-1.6,1.6]){const f=KPj(cx,.26,5.3),k=KPj(cx,1.7,5.3);K.rand(k[0]-1,k[1],2,f[1]-k[1],(x,y)=>kTon(P.gold,.6,x,y));K.rand(k[0]-3,f[1]-2,6,2,(x,y)=>kTon(P.gold,.5,x,y));K.rand(k[0]-1,k[1]-6,2,6,(x,y)=>kTon(P.tuch,.85,x,y))}
    for(const cx of [-.7,.7]){const k=KPj(cx,1.3,5.45),b=KPj(cx,1.05,5.45);K.rand(k[0]-1,k[1],2,b[1]-k[1],(x,y)=>kTon(P.tuch,.85,x,y))}}
  // Bänke: Sitz, dann Rückenlehne zum Betrachter, mit Umriss und Holzmaserung
  for(let z=5.0;z>=2.35;z-=.55)for(const [xa,xb] of [[-3.25,-1],[1,3.25]]){const Lb=kLicht((xa+xb)/2,.8,z);K.poly([KPj(xa,.45,z),KPj(xb,.45,z),KPj(xb,.45,z-.32),KPj(xa,.45,z-.32)],(x,y)=>kTon(P.holz,Lb*.6+.25,x,y));
    const r=[KPj(xa,.38,z-.32),KPj(xb,.38,z-.32),KPj(xb,1.1,z-.32),KPj(xa,1.1,z-.32)];K.poly(r,(x,y)=>kTon(P.holz,Lb*.5+.1+(((y-r[2][1])/(r[0][1]-r[2][1]))<.12?.35:0)+(khs(Math.floor(x/3),y)>.85?-.12:0),x,y));K.umriss(r,P.holz[0]);
    for(const xx of [xa,xb]){const l0=KPj(xx,0,z-.32),l1=KPj(xx,1.18,z-.32);K.rand(l0[0]-1,l1[1],3,l0[1]-l1[1],(x,y)=>kTon(P.holz,Lb*.4+.1,x,y));K.rand(l0[0]-1,l1[1]-1,3,2,()=>P.holz[4])}}
  // Kanzel links vorne, Weihwasserbecken rechts vorne
  {const a=KPj(-3.0,1.6,2.0),b=KPj(-2.2,.9,2.0),s0=KPj(-2.6,0,2.0),s1=KPj(-2.6,.9,2.0);K.rand(s0[0]-3,s1[1],6,s0[1]-s1[1],(x,y)=>kTon(P.holz,.45,x,y));K.poly([[a[0],a[1]],[b[0],a[1]],[b[0]-4,b[1]],[a[0]+4,b[1]]],(x,y)=>kTon(P.holz,.6+((x-a[0])%9<1?-.3:0),x,y));K.umriss([[a[0],a[1]],[b[0],a[1]],[b[0]-4,b[1]],[a[0]+4,b[1]]],P.holz[0]);K.rand(a[0]-1,a[1]-2,b[0]-a[0]+2,2,(x,y)=>kTon(P.gold,.7,x,y));
    const s2=KPj(2.7,0,2.15),s3=KPj(2.7,.95,2.15);K.rand(s2[0]-3,s3[1],6,s2[1]-s3[1],(x,y)=>kTon(P.stein,.55+(x-s2[0])*.04,x,y));K.poly([[s3[0]-12,s3[1]-6],[s3[0]+12,s3[1]-6],[s3[0]+7,s3[1]+2],[s3[0]-7,s3[1]+2]],(x,y)=>kTon(P.stein,.7,x,y));K.rand(s3[0]-10,s3[1]-6,20,2,(x,y)=>kTon([[30,50,70],[60,100,130],[110,160,190]],.6,x,y));K.umriss([[s3[0]-12,s3[1]-6],[s3[0]+12,s3[1]-6],[s3[0]+7,s3[1]+2],[s3[0]-7,s3[1]+2]],P.stein[0])}
  // Wandleuchter und Kerzenbänke (Licht ist bereits im Boden und an den Wänden)
  for(const sx of [-1,1])for(const z of KZC){const k=KPj(sx*3.35,2.3,z-.05),s2=Math.max(1,Math.round(5/z));K.rand(k[0]-s2*1.5,k[1],s2*3,Math.max(1,s2*.6),()=>P.gold[2]);K.rand(k[0]-s2/2,k[1]-2*s2,Math.max(1,s2),2*s2,(x,y)=>kTon(P.tuch,.9,x,y))}
  for(const sx of [-1,1])for(const az of [2.9,4.1,5.3]){const a=KPj(sx*4.3,.7,az-.3),b=KPj(sx*4.3,.7,az+.3),f=KPj(sx*4.3,0,az);K.line(a[0],a[1],b[0],b[1],2,()=>P.holz[2]);for(const d of [-.2,0,.2]){const k=KPj(sx*4.3,.7,az+d);K.rand(k[0],k[1]-2,1,2,()=>P.tuch[3])}}
  kirchePlatteR(K,0,0,0);
  // Vignette als gerasterte Abdunklung
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=Math.hypot((x-160)/180,(y-100)/120);if(r>.75&&kdth(x,y)<(r-.75)*1.6){const c=K.get(x,y);K.set(x,y,c.map(v=>v*.7))}}
  q.putImageData(K.im,0,0);return c}
function kircheSlab(){const a=KPj(-.8,0,2.0),b=KPj(.8,0,2.0),c=KPj(.85,0,1.6),d=KPj(-.85,0,1.6);return[a,b,c,d]}
function kirchePlatteR(K,ox,oy,crack){const P=kircheSlab().map(([x,y])=>[x+ox,y+oy]),top=P[0][1],bot=P[3][1];
  K.poly(P.map(([x,y],i)=>[x+(i===0||i===3?-2:2),y+(i<2?-1:2)]),()=>KPAL.stein[0]);K.poly(P,(x,y)=>kTon(KPAL.stein,.82+((y-top)/(bot-top))*.1,x,y));
  const ins=P.map(([x,y])=>[x+((P[0][0]+P[1][0])/2-x)*.14,y+((top+bot)/2-y)*.22]);K.umriss(ins,KPAL.stein[3]);const cx=(P[0][0]+P[1][0])/2;K.rand(cx-1,top+3,2,bot-top-6,()=>KPAL.stein[2]);K.rand(cx-7,top+(bot-top)*.35,14,2,()=>KPAL.stein[2]);
  for(let k=0;k<4;k++)K.rand(P[3][0]+6+k*3,bot-4,2,1,()=>KPAL.stein[3]);K.umriss(P,KPAL.stein[1]);
  if(crack>0){const w=P[1][0]-P[0][0],h=bot-top,x0=P[0][0],L=[[[.2,0],[.28,.4],[.22,.7],[.3,1]],[[.78,0],[.7,.35],[.8,.6],[.72,1]],[[0,.5],[.16,.45],[.3,.55]],[[1,.4],[.86,.5],[.72,.45]],[[.5,0],[.56,.35],[.48,.7],[.55,1]]];
    L.slice(0,Math.ceil(crack*L.length)).forEach(p=>{for(let i=1;i<p.length;i++)K.line(x0+p[i-1][0]*w,top+p[i-1][1]*h,x0+p[i][0]*w,top+p[i][1]*h,1,()=>[24,16,20])})}}
const KPLC={};function kirchePlatte(g2,ox,oy,crack){const key=ox+','+oy+','+crack;if(!KPLC[key]){const c=document.createElement('canvas');c.width=320;c.height=180;const K=kRaster(320,180);kirchePlatteR(K,ox,oy,crack);c.getContext('2d').putImageData(K.im,0,0);KPLC[key]=c}g2.drawImage(KPLC[key],0,0)}
SCN.kirche=function(t){const first=t===undefined;t=t||0;if(bg.width!==320){bg.width=320;bg.height=180}if(!KIRCHE_BG)KIRCHE_BG=kircheMalen();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.drawImage(KIRCHE_BG,0,0);
  const el=(performance.now()-KI.t0)/1000,tm=performance.now()/1000;
  // Flammen: Wandleuchter, Kerzenbänke, Altar
  const flamme=(k,s2,ph)=>{const f=Math.sin(tm*5+ph)>.15;g.fillStyle=f?'#ffd27a':'#ffb84a';g.fillRect(Math.round(k[0]-s2/2),Math.round(k[1]-s2),Math.max(1,s2),Math.max(1,s2));g.fillStyle='#fff6d0';g.fillRect(Math.round(k[0]-s2/2),Math.round(k[1]-s2/2),1,1)};
  for(const sx of [-1,1])for(const z of KZC){const k=KPj(sx*3.35,2.3,z-.05),s2=Math.max(1,Math.round(5/z));flamme([k[0],k[1]-2*s2],s2,z*3+sx)}
  for(const sx of [-1,1])for(const az of [2.9,4.1,5.3])for(const d of [-.2,0,.2]){const k=KPj(sx*4.3,.7,az+d);flamme([k[0],k[1]-2],1,az+d*9)}
  for(const [cx,cy,cz] of [[-.7,1.3,5.45],[.7,1.3,5.45],[-1.6,1.7,5.3],[1.6,1.7,5.3]]){const k=KPj(cx,cy,cz);flamme([k[0],k[1]-(cy>1.5?6:0)],2,cx*9)}
  // Staub im Licht
  for(let i=0;i<26;i++){const x=(i*47+tm*3*(i%3+1))%320,y=(i*29+tm*2*(i%4+1))%140+10;if(Math.sin(tm+i)>-.2){g.fillStyle='#e8e0f0';g.fillRect(Math.round(x),Math.round(y),1,1)}}
  // Grabplatte: Stösse, Risse, Bruch
  const stoss=[1.6,2.8,3.8].some(s=>el>s&&el<s+.28);[1.6,2.8,3.8].forEach((s0,i)=>{if(el>s0&&!KI['t'+i]){KI['t'+i]=1;if(typeof splay==='function')try{splay('kerkertuer',.55+.1*i,.45)}catch(e){};if(i===2&&typeof splay==='function')setTimeout(()=>{try{splay('steine',.5,.7)}catch(e){}},200)}});const ox=stoss?(Math.sin(el*90)>0?1:-1):0,oy=stoss?-1:0;
  if(el<4.8){kirchePlatte(g,ox,oy,el<2.8?0:el<3.8?.4:1);const SP=kircheSlab();if(stoss&&Math.random()<.9)for(let i=0;i<3;i++)KI.parts.push({x:SP[0][0]+Math.random()*(SP[1][0]-SP[0][0]),y:SP[0][1],vx:(Math.random()-.5)*.4,vy:-Math.random()*.8,l:30,c:'#8a7c70',s:1})}
  else{const SP=kircheSlab();g.fillStyle='#0c080c';g.beginPath();SP.forEach((p,i)=>i?g.lineTo(Math.round(p[0]),Math.round(p[1])):g.moveTo(Math.round(p[0]),Math.round(p[1])));g.closePath();g.fill();
    const gl=Math.min(1,(el-4.8)/1.2),fade=el>9?Math.max(0,1-(el-9)/3):1,amt=gl*fade;if(amt>.02){for(let y=136;y<170;y++)for(let x=118;x<202;x++){const r=Math.hypot((x-160)/42,(y-157)/16);if(r<1&&kdth(x,y)<(1-r)*amt*.8){g.fillStyle=r<.45?'#d8c4ff':'#a888e8';g.fillRect(x,y,1,1)}}}
    if(!KI.bruch){KI.bruch=true;if(typeof splay==='function'){try{splay('steine',.9,.85)}catch(e){}setTimeout(()=>{try{splay('steine',.6,.7)}catch(e){}},900)}for(let i=0;i<42;i++)KI.parts.push({x:SP[0][0]+Math.random()*(SP[1][0]-SP[0][0]),y:SP[0][1]+Math.random()*(SP[3][1]-SP[0][1]),vx:(Math.random()-.5)*2.2,vy:-1.5-Math.random()*2.5,l:50+Math.random()*30,c:['#988266','#7c6854','#b49c7c','#625046'][i%4],s:1+(i%3===0)})}}
  for(const p of KI.parts){p.vy+=.12;p.x+=p.vx;p.y+=p.vy;if(p.y>170&&p.vy>0){p.vy*=-.25;p.vx*=.5;p.y=170}p.l--;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}KI.parts=KI.parts.filter(p=>p.l>0);
  if(el>6&&!KI.pl)kircheAufstieg();
  if(first&&!RM){clearInterval(SCN.kirche.tm);let k=0;SCN.kirche.tm=setInterval(()=>{if(scene!=='kirche'){clearInterval(SCN.kirche.tm);return}SCN.kirche(++k)},60)}};
function kircheAufstieg(){KI.pl=true;layer.querySelectorAll('.spr').forEach(e=>e.remove());PL=sprite(P()?P().eq:{},160,186,'big');PL.dataset.noanim=1;PL.style.clipPath='inset(0 0 100% 0)';layer.appendChild(PL);
  const l=document.createElement('img');l.className='zLat';l.src=ICON.laterne;l.alt='';l.style.filter='hue-rotate(225deg) saturate(1.3) drop-shadow(0 0 4px #b48cff)';PL.appendChild(l);
  const T0=performance.now(),D=2600,y0=186,y1=160;
  const st=()=>{const u=Math.min(1,(performance.now()-T0)/D),e=u*u*(3-2*u),y=y0+(y1-y0)*e;PL.style.bottom=((180-y)/1.8)+'%';const r=PL.getBoundingClientRect(),stg=$('stage').getBoundingClientRect(),boden=stg.top+stg.height*(164/180),hid=Math.max(0,Math.min(1,(r.bottom-boden)/Math.max(1,r.height)));PL.style.clipPath=`inset(0 0 ${(hid*100).toFixed(1)}% 0)`;PL.style.filter=`brightness(${.5+.5*e})`;
    if(u<1)requestAnimationFrame(st);else{PL.style.clipPath='';PL.style.filter='';delete PL.dataset.noanim;setTimeout(()=>{if(typeof figWalk==='function'&&scene==='kirche')figWalk(PL,196,1100,()=>{PL.style.transform='';setTimeout(kircheEnde,400)});else kircheEnde()},700)}};requestAnimationFrame(st)}
function kircheEnde(){if(scene!=='kirche'||KI.done)return;KI.done=true;const s=S();s.irrFrei=true;save();try{quest()}catch(e){}
  say(_`Erzähler`,_`Staub rieselt durch das bunte Licht der Fenster. Du stehst mitten in der Kirche über dem Gefängnis. Hinter dir liegt das Grab, durch das du gekommen bist. Niemand hat dich gesehen.`,[[_`Weiter`,()=>{if(typeof igEnde==='function')igEnde()}]])}
ENTER.kirche=function(){layer.querySelectorAll('.spr').forEach(e=>e.style.display='none');layer.classList.remove('night');KI={t0:performance.now(),parts:[],pl:false,done:false,bruch:false};['dWho','dTxt','dOpts'].forEach(i=>{const e=$(i);if(e)e.innerHTML=''});try{quest()}catch(e){}
  hot(120,60,80,60,'Altar',()=>say(me_(),_`Ein Altar mit einem goldenen Kreuz. Die Kerzen brennen, also war vor kurzem jemand hier.`));
  hot(40,20,40,70,'Fenster',()=>say(me_(),_`Bunte Glasfenster. Draussen scheint die Sonne.`))};
