// ---------- Funktionen-Schatz: Spielautomat in der Taverne (Graphen skizzieren, 𝔻 und 𝕎) ----------
// Übernommen aus dem eigenständigen «Funktionen-Schatz» und an Mathe Ahoi angepasst:
// gleiche Dublonen wie im Spiel, Fortschritt im Spielstand (P().slot), Freischaltung pro Klasse durch die Lehrperson.
var SLOT_ON=!(typeof CONFIG!=='undefined'&&CONFIG&&CONFIG.url); // ohne Server immer an; online entscheidet die Klasse
const SLOT_CAP=12,SLOT_COST=1;
(function(){
const R='ℝ',fr=(a,b)=>`<span class="fr"><span>${a}</span><span>${b}</span></span>`,rt=a=>`√<span class="rad">${a}</span>`;
const L=Math.log,E=Math.exp,S=Math.sin,C=Math.cos;
const F=[
['x','G',x=>x,[[-6,6]],[],[],R,R],
['x<sup>2</sup>','G',x=>x*x,[[-6,6]],[],[[0,0]],R,'[0; ∞)'],
['x<sup>3</sup>','G',x=>x**3,[[-6,6]],[],[],R,R],
[fr(1,'x'),'G',x=>1/x,[[0.01,6],[-6,-0.01]],[['v',0],['h',0]],[],R+' \\ {0}',R+' \\ {0}'],
[fr(1,'x<sup>2</sup>'),'G',x=>1/(x*x),[[0.05,6],[-6,-0.05]],[['v',0],['h',0]],[],R+' \\ {0}','(0; ∞)'],
[rt('x'),'G',x=>Math.sqrt(x),[[0,6]],[],[[0,0]],'[0; ∞)','[0; ∞)'],
['2<sup>x</sup>','G',x=>2**x,[[-6,6]],[['h',0]],[[0,1]],R,'(0; ∞)'],
['e<sup>x</sup>','G',x=>E(x),[[-6,6]],[['h',0]],[[0,1]],R,'(0; ∞)'],
['log<sub>2</sub>(x)','G',x=>L(x)/L(2),[[0.0005,6]],[['v',0]],[[1,0]],'(0; ∞)',R],
['ln(x)','G',x=>L(x),[[0.0005,6]],[['v',0]],[[1,0]],'(0; ∞)',R],
['sin(x)','G',x=>S(x),[[-6,6]],[],[],R,'[−1; 1]'],
['cos(x)','G',x=>C(x),[[-6,6]],[],[],R,'[−1; 1]'],
['−x<sup>2</sup>','G',x=>-(x*x),[[-6,6]],[],[[0,0]],R,'(−∞; 0]'],
['−'+fr(1,'x<sup>2</sup>'),'S',x=>-1/(x*x),[[0.05,6],[-6,-0.05]],[['v',0],['h',0]],[],R+' \\ {0}','(−∞; 0)'],
['−'+rt('x'),'S',x=>-Math.sqrt(x),[[0,6]],[],[[0,0]],'[0; ∞)','(−∞; 0]'],
['−'+fr(1,'x'),'S',x=>-1/x,[[0.01,6],[-6,-0.01]],[['v',0],['h',0]],[],R+' \\ {0}',R+' \\ {0}'],
['2<sup>−x</sup>','G',x=>2**-x,[[-6,6]],[['h',0]],[[0,1]],R,'(0; ∞)'],
['−e<sup>x</sup>','G',x=>-E(x),[[-6,6]],[['h',0]],[[0,-1]],R,'(−∞; 0)'],
['−2<sup>x</sup>','G',x=>-(2**x),[[-6,6]],[['h',0]],[[0,-1]],R,'(−∞; 0)'],
['−ln(x)','G',x=>-L(x),[[0.0005,6]],[['v',0]],[[1,0]],'(0; ∞)',R],
['2x − 1','P',x=>2*x-1,[[-6,6]],[],[],R,R],
['−'+fr(1,2)+'x + 2','P',x=>-x/2+2,[[-6,6]],[],[],R,R],
['−2x + 3','P',x=>-2*x+3,[[-6,6]],[],[],R,R],
[fr(1,3)+'x − 2','P',x=>x/3-2,[[-6,6]],[],[],R,R],
['x<sup>2</sup> − 3','P',x=>x*x-3,[[-6,6]],[],[[0,-3]],R,'[−3; ∞)'],
['(x − 2)<sup>2</sup>','P',x=>(x-2)**2,[[-6,6]],[],[[2,0]],R,'[0; ∞)'],
['(x + 2)<sup>2</sup>','P',x=>(x+2)**2,[[-6,6]],[],[[-2,0]],R,'[0; ∞)'],
['(x + 1)<sup>2</sup> − 2','P',x=>(x+1)**2-2,[[-6,6]],[],[[-1,-2]],R,'[−2; ∞)'],
['−(x − 1)<sup>2</sup> + 3','P',x=>-((x-1)**2)+3,[[-6,6]],[],[[1,3]],R,'(−∞; 3]'],
[fr(1,2)+'x<sup>2</sup> − 2','P',x=>x*x/2-2,[[-6,6]],[],[[0,-2]],R,'[−2; ∞)'],
['(x − 1)<sup>3</sup>','P',x=>(x-1)**3,[[-6,6]],[],[[1,0]],R,R],
['x<sup>3</sup> + 1','P',x=>x**3+1,[[-6,6]],[],[[0,1]],R,R],
[fr(1,'x − 2'),'P',x=>1/(x-2),[[2.01,6],[-6,1.99]],[['v',2],['h',0]],[],R+' \\ {2}',R+' \\ {0}'],
[fr(1,'x')+' + 1','P',x=>1/x+1,[[0.01,6],[-6,-0.01]],[['v',0],['h',1]],[],R+' \\ {0}',R+' \\ {1}'],
[fr(1,'x + 1')+' − 2','P',x=>1/(x+1)-2,[[-0.99,6],[-6,-1.01]],[['v',-1],['h',-2]],[],R+' \\ {−1}',R+' \\ {−2}'],
[fr(1,'(x − 1)<sup>2</sup>'),'P',x=>1/((x-1)**2),[[1.05,6],[-6,0.95]],[['v',1],['h',0]],[],R+' \\ {1}','(0; ∞)'],
[rt('x + 2'),'P',x=>Math.sqrt(x+2),[[-2,6]],[],[[-2,0]],'[−2; ∞)','[0; ∞)'],
[rt('x − 1')+' + 2','P',x=>Math.sqrt(x-1)+2,[[1,6]],[],[[1,2]],'[1; ∞)','[2; ∞)'],
['2'+rt('x'),'P',x=>2*Math.sqrt(x),[[0,6]],[],[[0,0]],'[0; ∞)','[0; ∞)'],
['2<sup>x</sup> − 3','P',x=>2**x-3,[[-6,6]],[['h',-3]],[[0,-2]],R,'(−3; ∞)'],
['2<sup>x−2</sup> + 1','P',x=>2**(x-2)+1,[[-6,6]],[['h',1]],[[2,2]],R,'(1; ∞)'],
['e<sup>x+1</sup>','P',x=>E(x+1),[[-6,6]],[['h',0]],[[-1,1]],R,'(0; ∞)'],
['e<sup>x</sup> − 2','P',x=>E(x)-2,[[-6,6]],[['h',-2]],[[0,-1]],R,'(−2; ∞)'],
['ln(x + 3)','P',x=>L(x+3),[[-2.9995,6]],[['v',-3]],[[-2,0]],'(−3; ∞)',R],
['ln(x − 1)','P',x=>L(x-1),[[1.0005,6]],[['v',1]],[[2,0]],'(1; ∞)',R],
['sin(x) + 1','P',x=>S(x)+1,[[-6,6]],[],[],R,'[0; 2]'],
['2·sin(x)','P',x=>2*S(x),[[-6,6]],[],[],R,'[−2; 2]'],
['cos(x) − 1','P',x=>C(x)-1,[[-6,6]],[],[],R,'[−2; 0]'],
['log<sub>2</sub>(x) + 1','P',x=>L(x)/L(2)+1,[[0.0005,6]],[['v',0]],[[1,1]],'(0; ∞)',R],
['−x<sup>3</sup> + 2','P',x=>-(x**3)+2,[[-6,6]],[],[[0,2]],R,R],
];
const N=F.length,U=5.5,TOL=0.45,NEED_COV=0.7,NEED_PREC=0.8;
const today=()=>new Date().toISOString().slice(0,10);
const st=()=>{const p=P();if(!p)return null;if(!p.slot)p.slot={a:{},day:'',earn:0,r:0,f:0};const s=p.slot;if(s.day!==today()){s.day=today();s.earn=0}return s};
window.slotStats=()=>{const p=P(),s=p&&p.slot;return s?{n:Object.keys(s.a||{}).length,r:s.r|0,f:s.f|0}:{n:0,r:0,f:0}};

// ---- Oberfläche ----
const css=`#slotOv .dlg{width:min(1100px,100%);max-height:94vh;overflow:auto;padding:14px 16px}
#slotOv .fs-top{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-bottom:10px}#slotOv .fs-top h2{margin:0;flex:1}
#slotOv .fs-chip{display:flex;align-items:center;gap:6px;padding:4px 10px;border:2px solid var(--gold,#f2c94c);border-radius:4px;background:#140a04;color:#fff3d6;font:400 11px var(--px)}#slotOv .fs-chip b{color:#f2c94c;font-size:14px}
#slotOv .fs-cab{position:relative;display:grid;grid-template:"t t t" 26px "l m r" auto "b b b" 26px/26px minmax(0,1fr) 26px;border:4px solid #454552;border-radius:12px 12px 6px 6px;padding:6px;background:repeating-linear-gradient(0deg,#7a4a24 0 18px,#5a3618 18px 20px);box-shadow:0 0 0 3px #140a04,inset 0 0 0 3px #f2c94c;margin-bottom:12px}
#slotOv .fs-row{display:flex;justify-content:space-around;align-items:center}#slotOv .fs-col{display:flex;flex-direction:column;justify-content:space-around;align-items:center}
#slotOv .fs-lt{grid-area:t}#slotOv .fs-lb{grid-area:b}#slotOv .fs-ll{grid-area:l}#slotOv .fs-lr{grid-area:r}#slotOv .fs-mid{grid-area:m;padding:6px 4px}
#slotOv .bl{width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 35% 32%,#6b5a2a 0 25%,#3a2e14 70%);box-shadow:0 0 0 2px #140a04;animation:fsbl 1.2s steps(1) infinite}
#slotOv .bl:nth-child(3n+1){animation-delay:-.4s}#slotOv .bl:nth-child(3n+2){animation-delay:-.8s}
#slotOv .bl:nth-child(even){--on:#ff5a5a;--glow:#ff3030}#slotOv .bl{--on:#ffe066;--glow:#ffc800}
@keyframes fsbl{0%{background:radial-gradient(circle at 35% 32%,#fff 0 22%,var(--on) 48%,var(--glow) 100%);box-shadow:0 0 0 2px #140a04,0 0 10px 3px var(--glow),0 0 22px 6px color-mix(in srgb,var(--glow) 45%,transparent)}33.4%{background:radial-gradient(circle at 35% 32%,#6b5a2a 0 25%,#3a2e14 70%);box-shadow:0 0 0 2px #140a04}}
#slotOv .fs-cab.spin .bl{animation-duration:.3s}#slotOv .fs-cab.win .bl{animation:fsall .3s steps(1) 8}
@keyframes fsall{0%{background:radial-gradient(circle at 35% 32%,#fff 0 40%,#fff6c0 70%,#ffe066 100%);box-shadow:0 0 0 2px #140a04,0 0 16px 6px #fff2a0,0 0 30px 10px #ffe06688}50%{background:radial-gradient(circle at 35% 32%,#6b5a2a 0 25%,#3a2e14 70%);box-shadow:0 0 0 2px #140a04}}
#slotOv .fs-marq{display:flex;align-items:center;justify-content:center;gap:16px;margin:2px auto 14px;width:fit-content;max-width:100%;padding:12px 24px;background:#8e1c22;border:4px solid #f2c94c;border-radius:8px;box-shadow:0 0 0 3px #140a04,inset 0 4px 0 #b8323a,0 0 24px #ff303066;font:400 clamp(18px,3.4vw,34px) var(--px);color:#ffe066;text-shadow:3px 3px 0 #140a04,0 0 12px #ffc80088;letter-spacing:2px;white-space:nowrap}#slotOv .fs-marq .st{font-size:1.1em}
#slotOv .fs-marq .st{animation:fsst 1.2s steps(1) infinite}#slotOv .fs-marq .st:nth-of-type(2n){animation-delay:-.6s}@keyframes fsst{50%{color:#fff;text-shadow:0 0 8px #ffe066,2px 2px 0 #140a04}}
#slotOv .fs-win{position:relative;flex:1;padding:6px;background:#454552;border-radius:6px;box-shadow:0 0 0 3px #140a04,inset 0 3px 0 #6a6a78}
#slotOv .fs-win:before,#slotOv .fs-win:after{content:'';position:absolute;top:50%;width:0;height:0;border:9px solid transparent;transform:translateY(-50%);z-index:2}#slotOv .fs-win:before{left:-2px;border-left-color:#e0343c}#slotOv .fs-win:after{right:-2px;border-right-color:#e0343c}
#slotOv .fs-mach{display:flex;gap:12px;align-items:center}
#slotOv .fs-buddy{width:96px;flex:none;border-radius:6px;box-shadow:0 0 0 3px #f2c94c,0 0 0 6px #140a04;background:#fff6dd;position:relative}#slotOv .fs-buddy svg{display:block;width:100%;height:auto}
#slotOv .fs-bub{position:absolute;left:50%;top:-8px;transform:translate(-50%,-100%);background:#fff;color:#141a17;font:400 10px var(--px);padding:6px 8px;border-radius:6px;white-space:nowrap;opacity:0;transition:.25s;pointer-events:none}#slotOv .fs-bub.show{opacity:1}
#slotOv .fs-slot{flex:1;height:84px;overflow:hidden;position:relative;border-radius:4px;background:#f6e8c4;box-shadow:0 0 0 3px #140a04,0 0 0 6px #f2c94c,inset 0 4px 0 #0002}
#slotOv .fs-reel{will-change:transform}#slotOv .fs-it{height:84px;display:flex;align-items:center;gap:14px;padding:0 14px;color:#2b1d0e}
#slotOv .fs-led{font:400 22px/1 var(--px);color:#f2c94c;background:#140a04;border-radius:2px;padding:7px 8px;min-width:3ch;text-align:center}
#slotOv .fs-t{font:400 clamp(24px,3.4vw,34px)/1.2 "STIX Two Text",serif;white-space:nowrap}#slotOv .fs-t i{font-style:italic}#slotOv .fs-msg{font:700 16px var(--ui);color:#4a3b25;white-space:normal}
#slotOv .fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.8em;line-height:1.1;margin:0 .1em}#slotOv .fr>span:first-child{border-bottom:1px solid currentColor;padding:0 .15em}#slotOv .rad{border-top:1px solid currentColor;padding:0 .1em}
#slotOv .fs-lever{width:72px;flex:none;border:0;background:none;box-shadow:none;padding:0;min-height:120px;cursor:pointer;align-self:stretch}#slotOv .fs-lever:hover,#slotOv .fs-lever:active{background:none;transform:none}#slotOv .fs-lever svg{width:72px;height:160px;display:block;margin:auto;filter:drop-shadow(3px 3px 0 #0007);overflow:visible}
#slotOv .fs-lever .fs-arm{transform-box:view-box;transform-origin:20px 84px}#slotOv .fs-lever .fs-ball{transform-box:view-box}
#slotOv .fs-lever.pull .fs-arm{animation:fsarm .9s ease-in-out}#slotOv .fs-lever.pull .fs-ball{animation:fsball .9s ease-in-out}
@keyframes fsarm{35%,50%{transform:scaleY(-.55)}}@keyframes fsball{35%,50%{transform:translateY(106px)}}
#slotOv .fs-cost{color:#fff3d6;font-size:17px;margin-top:10px;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center}
#slotOv .fs-cats label{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:4px;background:#0004;color:#fff3d6;margin-right:6px;cursor:pointer}
#slotOv .fs-grid{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}@media(min-width:860px){#slotOv .fs-grid{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)}}
#slotOv .fs-panel{background:#fbf1d6;color:#2b1d0e;border:3px solid #b8862a;border-radius:6px;box-shadow:0 0 0 3px #140a04;padding:12px}
#slotOv .fs-fig{position:relative;aspect-ratio:1/1;width:100%;border:2px solid #c7ad78;border-radius:2px;background:#fffdf6;touch-action:none;overflow:hidden}#slotOv .fs-fig canvas{position:absolute;inset:0;width:100%;height:100%}
#slotOv .fs-tools{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#slotOv .fs-tools button.on{background:#8a5a2b;color:#fff3d6}
#slotOv .fs-lbl{font:400 10px/1.6 var(--px);color:#6b5536;margin:0 0 6px}
#slotOv .fs-field{display:flex;align-items:center;gap:8px;margin-bottom:10px}#slotOv .fs-field>span{font:600 26px "STIX Two Text",serif;width:1.6em}
#slotOv .fs-box{flex:1;font:24px "STIX Two Text",serif;min-height:50px;padding:6px 10px;border:2px solid #c7ad78;border-radius:4px;background:#fffdf6;color:#1d4ed8;cursor:pointer;white-space:nowrap;overflow-x:auto}
#slotOv .fs-box.sel{border-color:#1d4ed8;box-shadow:0 0 0 3px #1d4ed833}#slotOv .fs-mark{width:1.4em;font:700 22px var(--ui);text-align:center}
#slotOv .fs-keys{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin-bottom:10px}#slotOv .fs-keys button{font:400 20px "STIX Two Text",serif;padding:0;min-height:40px}#slotOv .fs-keys .fn{font:700 13px var(--ui)}
#slotOv .fs-res{margin-top:10px;padding:10px;border-radius:4px;background:#f3e3bb;border:2px dashed #c7ad78;display:none}#slotOv .fs-res.show{display:block}#slotOv .fs-res p{margin:4px 0}#slotOv .fs-sol{font:21px "STIX Two Text",serif;color:#c0242c}
#slotOv .fs-bars{display:grid;gap:5px;margin-top:6px;font-size:14px}#slotOv .fs-bar{display:grid;grid-template-columns:9.5em minmax(0,1fr) 3em;align-items:center;gap:8px}
#slotOv .fs-bar .t{height:12px;background:#d9c493;box-shadow:inset 0 0 0 2px #140a04}#slotOv .fs-bar .t i{display:block;height:100%;background:#4caf50}#slotOv .fs-bar .t i.lo{background:#e0343c}#slotOv .fs-bar b{text-align:right}
#slotOv .fs-ok{color:#2e7d32}#slotOv .fs-no{color:#c0242c}#slotOv .fs-v{font:400 12px/1.6 var(--px)}#slotOv .fs-gain{margin-top:8px;font-weight:700}
#slotOv .fs-hint{font-size:15px;color:#6b5536;margin:6px 0 0}
#slotOv .fs-alb{margin-top:12px;background:radial-gradient(#d8c08a 1px,transparent 1.5px) 0 0/10px 10px,#e9d6a6}#slotOv .fs-alb h3{font:400 13px/1.5 var(--px);color:#5e3a1a;margin:0}
#slotOv .fs-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:6px;margin-top:8px}
#slotOv .fs-tile{aspect-ratio:3/4;border-radius:4px;border:2px dashed #8a6a44;background:#dcc38e;color:#8a6a44;display:flex;flex-direction:column;align-items:center;justify-content:center;font:400 11px var(--px);padding:3px}
#slotOv .fs-tile.got{background:#fbf1d6;border:3px solid #f2c94c;color:#2b1d0e;box-shadow:0 0 0 2px #140a04}#slotOv .fs-tile svg{width:100%;flex:1}#slotOv .fs-tile.new{animation:fspop .6s}@keyframes fspop{40%{transform:scale(1.15)}}
#slotOv .fs-cab.shake{animation:fsshk .4s}@keyframes fsshk{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}`;
const LEVER='<svg viewBox="0 0 40 130" aria-hidden="true"><rect x="10" y="74" width="20" height="40" rx="3" fill="#454552" stroke="#140a04" stroke-width="2"/><rect x="13" y="78" width="14" height="32" rx="2" fill="#2a2a34"/><rect x="0" y="94" width="12" height="10" fill="#5a5a66" stroke="#140a04" stroke-width="2"/><g class="fs-arm"><rect x="17" y="16" width="6" height="68" fill="#c9c9d4" stroke="#140a04" stroke-width="2"/><rect x="18" y="18" width="2" height="64" fill="#fff"/></g><circle cx="20" cy="84" r="5" fill="#f2c94c" stroke="#140a04" stroke-width="2"/><g class="fs-ball"><circle cx="20" cy="12" r="11" fill="#c0242c" stroke="#140a04" stroke-width="2"/><rect x="13" y="6" width="5" height="4" fill="#ff8a8a"/></g></svg>';
const bulbs=n=>'<span class="bl"></span>'.repeat(n);
let built=false,cur=-1,used=new Set(),tool='pen',palm=true,penSeen=false,strokes=[],live=null,checked=false,W=0,dpr=1,fld='iD';const tok={iD:[],iW:[]};
const $s=id=>document.getElementById(id);
function build(){if(built)return;built=true;
  const sty=document.createElement('style');sty.textContent=css;document.head.appendChild(sty);
  const ov=document.createElement('div');ov.className='ov';ov.id='slotOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','fsT');
  ov.innerHTML=`<div class="dlg"><div class="fs-top"><h2 id="fsT" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${_`Funktionen-Jackpot`}</h2><span style="flex:1"></span><span class="fs-chip"><span>${_`Dublonen`}</span><b id="fsTok">0</b></span><span class="fs-chip"><span>${_`Schatzkarte`}</span><b id="fsAlbN">0</b>/${N}</span><button class="main" id="fsClose">${_`Zurück in die Taverne`}</button></div>
   <section class="fs-cab" id="fsCab"><div class="fs-row fs-lt">${bulbs(26)}</div><div class="fs-row fs-lb">${bulbs(26)}</div><div class="fs-col fs-ll">${bulbs(8)}</div><div class="fs-col fs-lr">${bulbs(8)}</div>
    <div class="fs-mid"><div class="fs-marq"><span class="st">★</span><span>${_`FUNKTIONEN-JACKPOT`}</span><span class="st">★</span></div>
    <div class="fs-mach"><div class="fs-buddy" id="fsBuddy"><span id="fsAv"></span><span class="fs-bub" id="fsBub"></span></div>
     <div class="fs-win"><div class="fs-slot"><div class="fs-reel" id="fsReel"></div></div></div><button class="fs-lever" id="fsSpin" aria-label="${_`Hebel ziehen`}">${LEVER}</button></div>
    <div class="fs-cost"><span class="fs-cats" id="fsCats"><label><input type="checkbox" value="G" checked> ${_`Grundfunktionen`}</label><label><input type="checkbox" value="P" checked> ${_`mit Parametern`}</label></span><span id="fsInfo"></span></div></div></section>
   <div class="fs-grid"><section class="fs-panel"><div class="fs-fig" id="fsFig"><canvas id="fsG"></canvas><canvas id="fsS"></canvas><canvas id="fsI"></canvas></div>
     <div class="fs-tools"><button id="fsPen" class="on">${_`Stift`}</button><button id="fsEra">${_`Radierer`}</button><button id="fsUndo">${_`Rückgängig`}</button><button id="fsClr">${_`Löschen`}</button><button id="fsPalm">${_`Handballen ignorieren: an`}</button></div></section>
    <section class="fs-panel"><div class="fs-lbl">${_`Definitions- und Wertebereich`}</div>
     <div class="fs-field"><span>𝔻&nbsp;=</span><div class="fs-box sel" id="iD" tabindex="0" role="textbox" aria-label="${_`Definitionsbereich`}"></div><div class="fs-mark" id="mD"></div></div>
     <div class="fs-field"><span>𝕎&nbsp;=</span><div class="fs-box" id="iW" tabindex="0" role="textbox" aria-label="${_`Wertebereich`}"></div><div class="fs-mark" id="mW"></div></div>
     <div class="fs-keys" id="fsKeys"></div><button class="main" id="fsCheck" style="width:100%">${_`Kontrollieren`}</button>
     <div class="fs-res" id="fsRes"><p class="fs-sol" id="fsSol"></p><p id="fsDW"></p><p id="fsG2" style="margin-top:6px"></p><div class="fs-bars" id="fsBars"></div><div class="fs-gain" id="fsGain"></div></div>
     <p class="fs-hint">${_`Tippe auf 𝔻 oder 𝕎 und schreibe mit den Tasten. Offene Intervalle mit runden Klammern und Strichpunkt, z. B. (0; +∞).`}</p></section></div>
   <section class="fs-panel fs-alb"><h3>${_`Schatzkarte der Graphen`}</h3><p class="fs-hint" style="margin:2px 0 0">${_`Jeder ganz richtig gelöste Graph ist ein gefundener Schatz.`}</p><div class="fs-tiles" id="fsTiles"></div></section></div>`;
  document.body.appendChild(ov);
  $s('fsClose').onclick=closeSlot;
  $s('fsSpin').onclick=spin;
  const fig=$s('fsFig'),ci=$s('fsI');
  const pos=e=>{const r=ci.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]};
  ci.addEventListener('pointerdown',e=>{if(e.pointerType==='pen')penSeen=true;if(palm&&penSeen&&e.pointerType==='touch')return;if(checked||cur<0)return;e.preventDefault();ci.setPointerCapture(e.pointerId);live={era:tool==='era',p:[pos(e)],id:e.pointerId};redraw()});
  ci.addEventListener('pointermove',e=>{if(!live||e.pointerId!==live.id)return;for(const q of (e.getCoalescedEvents?e.getCoalescedEvents():[e]))live.p.push(pos(q));redraw()});
  const end=e=>{if(live&&e.pointerId===live.id){strokes.push(live);live=null;redraw()}};ci.addEventListener('pointerup',end);ci.addEventListener('pointercancel',end);
  new ResizeObserver(()=>{if(ov.classList.contains('show'))setup()}).observe(fig);
  const setTool=t=>{tool=t;$s('fsPen').classList.toggle('on',t==='pen');$s('fsEra').classList.toggle('on',t==='era')};
  $s('fsPen').onclick=()=>setTool('pen');$s('fsEra').onclick=()=>setTool('era');$s('fsUndo').onclick=()=>{if(!checked){strokes.pop();redraw()}};$s('fsClr').onclick=()=>{if(!checked){strokes=[];redraw()}};
  $s('fsPalm').onclick=()=>{palm=!palm;$s('fsPalm').textContent=palm?_`Handballen ignorieren: an`:_`Handballen ignorieren: aus`};
  for(const k of ['iD','iW']){$s(k).addEventListener('click',()=>{fld=k;show()});$s(k).addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fld=k;show()}})}
  const K=[['ℝ'],['\\'],['{'],['}'],[';'],['⌫','fn','del'],['('],[')'],['['],[']'],['−∞'],['+∞'],['−'],['1'],['2'],['3'],['4'],['5'],['6'],['7'],['8'],['9'],['0'],[_`Löschen`,'fn','clr']];
  $s('fsKeys').innerHTML=K.map(([k,c,a])=>`<button type="button" class="${c||''}" data-k="${k}" data-a="${a||''}" aria-label="${a==='del'?_`Zeichen löschen`:k}">${k}</button>`).join('');
  $s('fsKeys').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||checked)return;const t=tok[fld],k=b.dataset.k;
    if(b.dataset.a==='del')t.pop();else if(b.dataset.a==='clr')t.length=0;else if(/^\d$/.test(k)&&t.length&&/^−?\d*$/.test(t[t.length-1])&&t[t.length-1]!=='')t[t.length-1]+=k;else t.push(k);show()});
  $s('fsCheck').onclick=check;
}
const X=x=>(x+U)/(2*U)*W,Y=y=>(U-y)/(2*U)*W;
function setup(){const fig=$s('fsFig');dpr=window.devicePixelRatio||1;W=fig.clientWidth;if(!W)return;for(const c of [$s('fsG'),$s('fsS'),$s('fsI')]){c.width=W*dpr;c.height=W*dpr;c.getContext('2d').setTransform(dpr,0,0,dpr,0,0)}drawGrid();redraw();drawSol()}
function drawGrid(){const g=$s('fsG').getContext('2d');g.clearRect(0,0,W,W);g.strokeStyle='#c7ad78';g.lineWidth=1;
  for(let k=-5;k<=5;k++){g.beginPath();g.moveTo(X(k),0);g.lineTo(X(k),W);g.stroke();g.beginPath();g.moveTo(0,Y(k));g.lineTo(W,Y(k));g.stroke()}
  g.strokeStyle='#2b1d0e';g.fillStyle='#2b1d0e';g.lineWidth=1.6;const ln=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()};
  ln(0,Y(0),W,Y(0));ln(X(0),W,X(0),0);g.beginPath();g.moveTo(W,Y(0));g.lineTo(W-10,Y(0)-5);g.lineTo(W-10,Y(0)+5);g.fill();g.beginPath();g.moveTo(X(0),0);g.lineTo(X(0)-5,10);g.lineTo(X(0)+5,10);g.fill();
  g.font='italic 16px "STIX Two Text",serif';g.fillText('x',W-14,Y(0)+20);g.fillText('y',X(0)-16,14);g.font='15px "Pixelify Sans",sans-serif';
  ln(X(1),Y(0)-5,X(1),Y(0)+5);g.fillText('1',X(1)-4,Y(0)+18);ln(X(0)-5,Y(1),X(0)+5,Y(1));g.fillText('1',X(0)-16,Y(1)+5);
  if(cur>=0&&/sin|cos/.test(F[cur][0]))for(const p of [Math.PI,-Math.PI]){ln(X(p),Y(0)-5,X(p),Y(0)+5);g.fillText(p>0?'π':'−π',X(p)-(p>0?4:9),Y(0)+18)}}
function samples(i,n,lim){const [,,f,iv]=F[i],segs=[];for(const [a,b] of iv){let s=[];for(let k=0;k<=n;k++){const x=a+(b-a)*k/n,y=f(x);if(!isFinite(y)||Math.abs(y)>lim){if(s.length)segs.push(s);s=[];continue}s.push([x,y])}if(s.length)segs.push(s)}return segs}
function drawSol(){const s=$s('fsS').getContext('2d');s.clearRect(0,0,W,W);if(cur<0||!checked)return;const [,,,,asy,pts]=F[cur],red='#c0242c';
  s.strokeStyle=red;s.lineWidth=1.5;s.setLineDash([7,6]);for(const [k,v] of asy){s.beginPath();if(k==='v'){s.moveTo(X(v),0);s.lineTo(X(v),W)}else{s.moveTo(0,Y(v));s.lineTo(W,Y(v))}s.stroke()}
  s.setLineDash([]);s.lineWidth=3.5;s.lineCap='round';for(const seg of samples(cur,800,40)){s.beginPath();seg.forEach(([x,y],k)=>k?s.lineTo(X(x),Y(y)):s.moveTo(X(x),Y(y)));s.stroke()}
  s.fillStyle=red;for(const [a,b] of pts){s.beginPath();s.arc(X(a),Y(b),5,0,7);s.fill()}}
function redraw(){const c=$s('fsI').getContext('2d');c.clearRect(0,0,W,W);for(const q of strokes.concat(live?[live]:[])){c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation=q.era?'destination-out':'source-over';c.strokeStyle='#1d4ed8';c.lineWidth=q.era?26:3.2;c.beginPath();q.p.forEach((r,i)=>i?c.lineTo(r[0]*W,r[1]*W):c.moveTo(r[0]*W,r[1]*W));if(q.p.length===1)c.lineTo(q.p[0][0]*W+.1,q.p[0][1]*W);c.stroke();c.globalCompositeOperation='source-over'}}
const show=()=>{for(const k in tok){$s(k).textContent=tok[k].join('').replace(/;/g,'; ').replace(/\\/g,' \\ ');$s(k).classList.toggle('sel',k===fld)}};
// runde und umgekehrte eckige Klammern gelten beide für offene Grenzen
const norm=s=>s.replace(/\(/g,']').replace(/\)/g,'[').replace(/\s+/g,'').replace(/[–—-]/g,'−').replace(/∖/g,'\\').replace(/\+∞/g,'∞').replace(/−0(?=[;\]\[}])/g,'0');
const rv=x=>x.replace(/(^|[(\[;] ?)∞/g,'$1+∞');
const term=i=>`<i>f</i>(<i>x</i>) = ${F[i][0].replace(/x/g,'<i>x</i>')}`;
const item=i=>`<div class="fs-it"><span class="fs-led">${i+1}</span><span class="fs-t">${term(i)}</span></div>`;
const msg=t=>{const r=$s('fsReel');r.style.transition='none';r.style.transform='translateY(0)';r.innerHTML=`<div class="fs-it"><span class="fs-msg">${t}</span></div>`};
function info(){const s=st();if(!s)return;const p=P(),left=Math.max(0,SLOT_CAP-s.earn);$s('fsTok').textContent=p.t;$s('fsAlbN').textContent=Object.keys(s.a).length;
  $s('fsInfo').textContent=left>0?_`Einsatz: 1 Dublone pro Drehung. Gewinn: Graph +1, 𝔻 und 𝕎 je +1 (Grundfunktion: zusammen +1), neuer Schatz +1. Heute noch ${left} Dublonen zu gewinnen.`:_`Die Schatzkiste ist für heute leer: Du kannst gratis weiterüben, gewinnst aber bis morgen keine Dublonen mehr.`}
function bubble(t,mood){const b=$s('fsBub');b.textContent=t;b.classList.add('show');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('show'),1800);const p=P();if(p)$s('fsAv').innerHTML=avatar(p.eq,mood||null)}
function load(i){cur=i;checked=false;strokes=[];live=null;const r=$s('fsReel');r.style.transition='none';r.style.transform='translateY(0)';r.innerHTML=item(i);
  tok.iD=[];tok.iW=[];fld='iD';show();$s('mD').textContent='';$s('mW').textContent='';$s('fsRes').classList.remove('show');$s('fsCheck').disabled=false;drawGrid();drawSol();redraw()}
function spin(){const p=P(),s=st();if(!p||!s)return;
  const cats=[...document.querySelectorAll('#fsCats input:checked')].map(c=>c.value);let pool=F.map((f,i)=>i).filter(i=>cats.includes(F[i][1]==='S'?'G':F[i][1]));
  if(!pool.length){msg(_`Bitte mindestens eine Kategorie wählen.`);return}
  const free=s.earn>=SLOT_CAP;
  if(!free){if(p.t<SLOT_COST){msg(_`Keine Dublonen mehr. Verdiene neue mit den Aufgaben auf der Insel!`);return}p.t-=SLOT_COST;save();hud();info()}
  let left=pool.filter(i=>!used.has(i));if(!left.length){pool.forEach(i=>used.delete(i));left=pool}
  const target=left[Math.floor(Math.random()*left.length)];used.add(target);
  const lv=$s('fsSpin');lv.classList.remove('pull');void lv.offsetWidth;lv.classList.add('pull');setTimeout(()=>lv.classList.remove('pull'),950);if(typeof sfx==='function')sfx('lever');
  const seq=[cur>=0?cur:pool[0]];for(let k=0;k<26;k++)seq.push(pool[Math.floor(Math.random()*pool.length)]);seq.push(target);
  const r=$s('fsReel');r.style.transition='none';r.style.transform='translateY(0)';r.innerHTML=seq.map(item).join('');void r.offsetHeight;lv.disabled=true;$s('fsCab').classList.add('spin');
  const h=r.firstElementChild.offsetHeight;r.style.transition='transform 2.3s cubic-bezier(.12,.75,.18,1.02)';r.style.transform=`translateY(${-(seq.length-1)*h}px)`;if(typeof sfx==='function'){let last=0;const t0=performance.now(),tk=()=>{if(done)return;const y=-new DOMMatrix(getComputedStyle(r).transform).m42,k=Math.floor(y/h);if(k>last){last=k;sfx('tick')}if(performance.now()-t0<2400)requestAnimationFrame(tk)};requestAnimationFrame(tk)}
  let done=false;const fin=()=>{if(done)return;done=true;if(typeof sfx==='function')sfx('stop');lv.disabled=false;$s('fsCab').classList.remove('spin');load(target)};r.addEventListener('transitionend',fin,{once:true});setTimeout(fin,2600)}
const toU=q=>[q[0]*2*U-U,U-q[1]*2*U];
function inkPoints(){const er=13/W*2*U,pts=[];strokes.forEach((q,si)=>{if(q.era)return;const p=q.p.map(toU);for(let k=0;k<p.length;k++){const a=p[k],b=p[k+1]||a,d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(d/0.05));for(let m=0;m<n;m++)pts.push({x:a[0]+(b[0]-a[0])*m/n,y:a[1]+(b[1]-a[1])*m/n,s:si})}});
  const ers=strokes.map((q,si)=>q.era?{si,p:q.p.map(toU)}:null).filter(Boolean);return pts.filter(q=>!ers.some(e=>e.si>q.s&&e.p.some(r=>Math.hypot(r[0]-q.x,r[1]-q.y)<er)))}
function curvePoints(){const out=[],lim=U-0.15;for(const seg of samples(cur,4000,lim)){let last=null;for(const [x,y] of seg){if(Math.abs(x)>lim){last=null;continue}if(!last||Math.hypot(x-last[0],y-last[1])>=0.1){out.push([x,y]);last=[x,y]}}}return out}
function grade(ink){const cv=curvePoints(),near=(x,y,arr)=>{for(const q of arr){const dx=(q.x??q[0])-x,dy=(q.y??q[1])-y;if(dx*dx+dy*dy<TOL*TOL)return true}return false};
  const prec=ink.filter(q=>near(q.x,q.y,cv)).length/ink.length,cov=cv.filter(c=>near(c[0],c[1],ink)).length/Math.max(1,cv.length);return{prec,cov,ok:prec>=NEED_PREC&&cov>=NEED_COV}}
const bar=(l,v,n)=>`<div class="fs-bar"><span>${l}</span><span class="t"><i class="${v<n?'lo':''}" style="width:${Math.round(v*100)}%"></i></span><b>${Math.round(v*100)}%</b></div>`;
function check(){if(cur<0){msg(_`Zuerst den Hebel ziehen!`);return}if(checked)return;const ink=inkPoints();
  if(ink.length<5){$s('fsRes').classList.add('show');['fsSol','fsDW','fsBars','fsGain'].forEach(k=>$s(k).innerHTML='');$s('fsG2').innerHTML=`<span class="fs-v fs-no">${_`Zeichne zuerst den Graphen.`}</span>`;return}
  checked=true;drawSol();$s('fsCheck').disabled=true;const D=F[cur][6],Wb=F[cur][7];
  const okD=norm(tok.iD.join(''))===norm(D),okW=norm(tok.iW.join(''))===norm(Wb);
  $s('mD').innerHTML=okD?'<span class="fs-ok">✓</span>':'<span class="fs-no">✗</span>';$s('mW').innerHTML=okW?'<span class="fs-ok">✓</span>':'<span class="fs-no">✗</span>';
  $s('fsSol').innerHTML=`𝔻 = ${rv(D)} &nbsp;&nbsp; 𝕎 = ${rv(Wb)}`;$s('fsDW').textContent=(okD?_`𝔻 richtig.`:_`𝔻 falsch.`)+' '+(okW?_`𝕎 richtig.`:_`𝕎 falsch.`);
  const g=grade(ink);let m=g.ok?`<span class="fs-v fs-ok">${_`Verlauf stimmt.`}</span>`:`<span class="fs-v fs-no">${_`Verlauf stimmt noch nicht.`}</span>`;
  if(!g.ok&&g.cov<NEED_COV)m+=' '+_`Es fehlen Teile des Graphen.`;if(!g.ok&&g.prec<NEED_PREC)m+=' '+_`Teile deiner Zeichnung liegen neben dem Graphen.`;
  $s('fsG2').innerHTML=m;$s('fsBars').innerHTML=bar(_`Graph abgedeckt`,g.cov,NEED_COV)+bar(_`Zeichnung genau`,g.prec,NEED_PREC);
  const all=g.ok&&okD&&okW,none=!g.ok&&!okD&&!okW,grund=F[cur][1]!=='P',p=P(),s=st();
  let win=grund?(g.ok?1:0)+(okD&&okW?1:0):(g.ok?1:0)+(okD?1:0)+(okW?1:0),newA=false;
  if(all&&!s.a[cur]){s.a[cur]=1;newA=true;win++}
  const room=Math.max(0,SLOT_CAP-s.earn),got=Math.min(win,room);
  p.t+=got;s.earn+=got;if(all){s.r=(s.r|0)+1;p.score=(p.score|0)+1}else s.f=(s.f|0)+1;save();hud();info();
  $s('fsGain').innerHTML=(got>0?`+${got} ${got===1?_`Dublone`:_`Dublonen`}`:win>0?_`Heute gibt es keine Dublonen mehr, aber gut geübt!`:'')+(newA?' · '+_`Neuer Schatz auf der Karte!`:all?' · '+_`Schon auf der Karte`:'');
  const cab=$s('fsCab');if(all){cab.classList.add('win');setTimeout(()=>cab.classList.remove('win'),1300);bubble(_`Volltreffer!`,'happy');if(typeof sfx==='function')sfx('win')}else if(none){cab.classList.add('shake');setTimeout(()=>cab.classList.remove('shake'),450);bubble(_`Oje...`,'sad');if(typeof sfx==='function')sfx('lose')}else bubble(_`Fast!`);
  $s('fsRes').classList.add('show');album(newA?cur:-1)}
function album(nw){const s=st();if(!s)return;$s('fsTiles').innerHTML=F.map((f,i)=>{if(!s.a[i])return`<div class="fs-tile">${i+1}</div>`;
  let d='';for(const seg of samples(i,120,6)){d+=seg.map(([x,y],k)=>(k?'L':'M')+((x+6)*5).toFixed(1)+' '+((6-y)*5).toFixed(1)).join('')}
  return`<div class="fs-tile got${i===nw?' new':''}"><svg viewBox="0 0 60 60"><path d="M0 30H60M30 0V60" stroke="#c7ad78" stroke-width=".8"/><path d="${d}" fill="none" stroke="#c0242c" stroke-width="2"/></svg><small>${i+1}</small></div>`}).join('');$s('fsAlbN').textContent=Object.keys(s.a).length}
window.openSlot=()=>{if(!P())return;build();st();$s('slotOv').classList.add('show');info();album(-1);if(cur<0)msg(_`Zieh am Hebel und öffne die Schatzkiste.`);bubble(_`Ahoi!`);setTimeout(setup,30)};
function closeSlot(){$s('slotOv').classList.remove('show');save();hud()}
})();
