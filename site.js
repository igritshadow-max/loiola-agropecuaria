"use strict";
const one = (selector, root = document) => root.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const mediaRoot = "assets/";
const assets = {"veic-carga":["Picape carregando embalagens da marca",1600,900],"veic-cabine":["Picape de cabine dupla com comunicação lateral",1600,900],"p002":["Horizontal · monocromática creme",800,240],"p010":["Símbolo · versão em cores",800,563],"p029":["Vista ampla de currais e construções rurais",1600,900],"p034":["Proximidade entre o criador e o animal",1600,900],"p039":["Rebanho reunido ao entardecer",1600,900],"p043":["Retrato no campo · aplicação do uniforme",1344,756],"p047":["Veículo institucional em estrada de terra",1344,756],"p048":["Assinatura bordada na polo · detalhe",1344,756],"p064":["Fachada contemporânea · estudo de aplicação",1600,900],"p086":["Nutri Cães · vista frontal",1424,1086],"p090":["Nutri Equinos · vista frontal",1024,1499],"p094":["Nutri Caprinos · vista frontal",1092,1397],"p097":["Banho & Cuidado · vista frontal",1005,1041],"p098":["Boné laranja · vista frontal",1235,1199],"p101":["Polo marrom · frente",1243,1265],"p102":["Polo marrom · costas",1163,1309],"p103":["Picape · vista dianteira",1600,908],"p104":["Picape · vista traseira",1600,887],"rot-cerca":["Trabalhador apoiado na cerca",1600,893],"rot-carrinho":["Ração chegando ao cocho ao amanhecer",1600,900],"rot-pimentas":["Colheita de pimentas ao entardecer",1600,900],"rot-curral":["Alimentação de cabras e ovelhas no curral",1600,900],"rot-cabra":["Cabra sertaneja junto à cerca",1600,900],"rot-plantio":["Plantio de mudas no fim da tarde",1600,900],"rot-mural":["Mural do sertão na entrada",1600,900],"rot-feira":["Ecobag na feira",1600,900],"rot-ecobag":["Ecobag de lona com alças azuis",1600,900],"rot-vet":["Cuidado veterinário",1600,900]};
const settings = {
  // Preencha apenas com dados oficiais. Campos vazios não aparecem no site.
  contact: { whatsapp: "", email: "", instagram: "", endereco: "" },
  scenes: [
    {id:"p043", label:"Retrato junto ao curral", focus:"65% 25%"},
    {id:"p030", label:"A última luz na cerca", focus:"55% 50%"},
    {id:"p039", label:"O rebanho ao entardecer", focus:"68% 50%"}
  ]
};
function assignPhoto(img,id) {
  const [title,width,height] = assets[id];
  const max = Number(id.slice(1)) <= 10 ? 300 : 480;
  const smallWidth = Math.round(width * Math.min(1, max / Math.max(width,height)));
  img.width = width; img.height = height; img.alt = title;
  img.srcset = mediaRoot + id + "-sm.webp " + smallWidth + "w, " + mediaRoot + id + ".webp " + width + "w";
  img.src = mediaRoot + id + ".webp";
}
const menu = one(".mobile-menu"), nav = one("#menu-nav");
function setMenu(open) {
  nav.classList.toggle("open",open);
  menu.setAttribute("aria-expanded",String(open));
}
menu.addEventListener("click",()=>setMenu(!nav.classList.contains("open")));
nav.addEventListener("click",()=>setMenu(false));
document.addEventListener("keydown",e=>{
  if(e.key==="Escape" && nav.classList.contains("open")) {setMenu(false);menu.focus();}
});
document.addEventListener("click",e=>{if(!e.target.closest(".mast")) setMenu(false)});
if(one(".hero")) {
  const hero=one(".hero"),stage=one(".hero-stage"),cv=one(".seq"),ctx=cv.getContext("2d");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  // ---- sequência de frames guiada pelo scroll ----
  const SEQ={d:{n:76,p:"d_"},m:{n:76,p:"m_"}};
  let mode=null,frames=[],cur=0,target=0,raf=0,drawnKey="";
  const pad=n=>String(n).padStart(3,"0");
  function loadSet(key) {
    mode=key;frames=new Array(SEQ[key].n).fill(null);
    const order=[];for(let step=16;step>=1;step/=2)for(let i=0;i<SEQ[key].n;i+=step)if(!order.includes(i))order.push(i);
    order.push(SEQ[key].n-1);
    let k=0;
    const next=()=>{
      if(mode!==key||k>=order.length)return;const i=order[k++];
      if(frames[i]){next();return;}
      const im=new Image();im.decoding="async";
      im.onload=()=>{frames[i]=im;if(i===Math.round(cur))paintFrame(true);next();};
      im.onerror=next;im.src=mediaRoot+"seq/"+SEQ[key].p+pad(i+1)+".webp";
    };
    next();next();next();
  }
  function sizeCanvas() {
    const dpr=Math.min(devicePixelRatio||1,2),w=stage.clientWidth,h=stage.clientHeight;
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);drawnKey="";
  }
  function nearest(i) {
    for(let d=0;d<frames.length;d++){if(frames[i-d])return i-d;if(frames[i+d])return i+d;}
    return -1;
  }
  function paintFrame(force) {
    const f=Math.max(0,Math.min(frames.length-1,cur)),i0=nearest(Math.floor(f)),i1=nearest(Math.ceil(f));
    if(i0<0)return;
    const raw=Math.max(0,Math.min(1,(f-Math.floor(f)-.1)/.8)),fr=i0===i1?0:raw*raw*(3-2*raw),key=i0+"|"+i1+"|"+fr.toFixed(2);
    if(key===drawnKey&&!force)return;
    const cw=cv.width,ch=cv.height;
    const draw=(i,alpha)=>{
      const im=frames[i],sc=Math.max(cw/im.naturalWidth,ch/im.naturalHeight),sw=cw/sc,sh=ch/sc,t=i/(frames.length-1);
      const fx=mode==="d"?(t<.78?.34:.34+.12*Math.min(1,(t-.78)/.2)):.5;
      const sx=Math.max(0,Math.min(im.naturalWidth-sw,fx*im.naturalWidth-sw/2)),sy=(im.naturalHeight-sh)/2;
      ctx.globalAlpha=alpha;ctx.drawImage(im,sx,sy,sw,sh,0,0,cw,ch);
    };
    draw(i0,1);if(i1!==i0&&fr>.02)draw(i1,fr);
    ctx.globalAlpha=1;drawnKey=key;
    document.documentElement.classList.add("seq-on");
  }
  let lastT=0,wasReached=false;
  function heroVars(q) {
    hero.style.setProperty("--ov",1-ramp(q,.04,.2));
    hero.style.setProperty("--o1",1-ramp(q,.24,.4));
    hero.style.setProperty("--o2",ramp(q,.74,.92));
  }
  function loop(t) {
    const n=frames.length-1,dt=Math.min(.05,(t-(lastT||t))/1000);lastT=t;
    // inércia: aproxima do alvo de forma suave e limita a velocidade máxima
    let step=(target-cur)*(1-Math.exp(-dt/.2));const max=n/2.6*dt;
    step=Math.max(-max,Math.min(max,step));cur+=step;
    if(Math.abs(target-cur)<.01)cur=target;
    paintFrame();heroVars(cur/n);
    const reached=n-cur<=1.5;if(reached!==wasReached){wasReached=reached;schedule();}
    if(cur!==target)raf=requestAnimationFrame(loop);else{raf=0;lastT=0;schedule();}
  }
  function chooseSet() {
    if(motion.matches){document.documentElement.classList.remove("seq-on");mode=null;return;}
    const key=innerWidth<=700?"m":"d";
    if(key!==mode){loadSet(key);}
    sizeCanvas();target=cur=Math.round(target/(SEQ[key].n-1)*(SEQ[key].n-1));paintFrame(true);
  }
  const ramp=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
  const pinned=()=>!motion.matches;
  const rail=one("[data-rail]"),track=one(".rail");
  let cards=[],bgs=[],ticks=[],posT=0,posC=0,blur=0,railRaf=0,lastR=0;
  const smooth=x=>x*x*(3-2*x),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),isPinned=()=>rail.classList.contains("pinned");
  function layoutRail() {
    const on=pinned() && innerWidth>1024;
    rail.classList.toggle("pinned",on);
    cards=Array.from(track.querySelectorAll("figure"));
    rail._step=cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:1;
    if(on)rail.style.setProperty("--rh",(innerHeight*(1+(cards.length-1)*.5))+"px");else rail.style.removeProperty("--rh");
    buildExtras();
    if(motion.matches){clearCards();return;}
    posT=posC=on?railPos():geoPos();blur=0;applyCards(posC,0);
  }
  function clearCards(){cards.forEach(f=>{f.style.transform="";f.style.opacity="";f.style.zIndex="";f.style.filter="";f.style.visibility="";f.style.removeProperty("--act");const im=f.querySelector("img");im.style.removeProperty("--ix");im.style.removeProperty("--iz");});bgs.forEach(b=>{b.style.opacity="0";});}
  function railPos() {
    const r=rail.getBoundingClientRect(),q=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1),t=q*(cards.length-1),i=Math.floor(t),f=t-i;
    // o cartão "assenta" no centro antes de passar ao próximo
    return Math.min(cards.length-1,i+(f<.2?0:f>.8?1:smooth((f-.2)/.6)));
  }
  function geoPos() {
    const c=cards[0];if(!c)return 0;
    return clamp((track.scrollLeft+track.clientWidth/2-(c.offsetLeft+c.offsetWidth/2))/Math.max(1,rail._step),0,cards.length-1);
  }
  function setTarget(p){posT=p;if(!railRaf)railRaf=requestAnimationFrame(railLoop);}
  function railLoop(t) {
    const dt=Math.min(.1,(t-(lastR||t))/1000);lastR=t;
    const prev=posC;posC+=(posT-posC)*(1-Math.exp(-dt/(isPinned()?.13:.06)));
    if(Math.abs(posT-posC)<.002)posC=posT;
    const v=dt>0?Math.abs(posC-prev)/dt:0;                 // cartões por segundo
    const bt=Math.min(4.5,v*3.2);blur+=(bt-blur)*(1-Math.exp(-dt/.1));if(bt===0&&blur<.05)blur=0;
    applyCards(posC,blur);
    if(posC!==posT||blur>0)railRaf=requestAnimationFrame(railLoop);else{railRaf=0;lastR=0;}
  }
  function buildExtras() {
    if(bgs.length||!cards.length)return;
    const bg=document.createElement("div");bg.className="rail-bg";bg.setAttribute("aria-hidden","true");
    cards.forEach(f=>{const id=f.querySelector("a[data-photo]").dataset.photo,i=new Image();i.src=mediaRoot+id+"-bg.webp";i.alt="";bg.append(i);bgs.push(i);});
    one(".rail-pin",rail).prepend(bg);
    const box=document.createElement("div");box.className="rail-ticks";box.setAttribute("role","group");box.setAttribute("aria-label","Escolher foto");
    cards.forEach((f,k)=>{const b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Ir para a foto "+(k+1));b.append(document.createElement("i"));
      b.addEventListener("click",()=>goTo(k));box.append(b);ticks.push(b);});
    one(".rail-meta").prepend(box);
  }
  function goTo(k) {
    const sb=motion.matches?"auto":"smooth";
    if(isPinned()){const top=rail.getBoundingClientRect().top+scrollY;scrollTo({top:top+k/Math.max(1,cards.length-1)*(rail.offsetHeight-innerHeight),behavior:sb});}
    else track.scrollTo({left:cards[k].offsetLeft+cards[k].offsetWidth/2-track.clientWidth/2,behavior:sb});
  }
  function applyCards(pos,bl) {
    const pin=isPinned(),W=cards[0]?cards[0].offsetWidth:0,g=Math.max(18,W*.05),S1=W*.86+g,S2=W*.61+g;
    cards.forEach((f,i)=>{
      const r=i-pos,a=Math.abs(r),k=Math.min(1,a),k2=clamp(a-1,0,1),sg=r<0?-1:1;
      const sc=1-.28*k-.2*k2,op=a>2.4?0:clamp(1-.4*k-.35*k2,0,1),x=sg*(S1*k+S2*k2+(a>2?(a-2)*S2*.8:0));
      f.style.opacity=op.toFixed(3);f.style.visibility=op>.01?"visible":"hidden";f.style.zIndex=String(20-Math.round(a*3));
      f.style.setProperty("--act",clamp(1-a*1.7,0,1).toFixed(3));
      const px=Math.round((bl*(.45+.55*k)+k*1.4+k2*1.2)*2)/2;f.style.filter=px>=.5?`blur(${px}px)`:"none";
      f.style.transform=pin?`translate3d(calc(-50% + ${x.toFixed(1)}px),0,0) perspective(1600px) rotateY(${(-sg*Math.min(a,1.2)*16).toFixed(1)}deg) scale(${sc.toFixed(3)})`:`scale(${sc.toFixed(3)})`;
      const im=f.querySelector("img");im.style.setProperty("--ix",(clamp(r,-1.2,1.2)*-5).toFixed(2)+"%");im.style.setProperty("--iz",(1.14-.08*(1-k)).toFixed(3));
      if(bgs[i]){const o=Math.max(0,1-a*1.1)*.9;bgs[i].style.opacity=o.toFixed(3);bgs[i].style.visibility=o>.01?"visible":"hidden";}
    });
    const n=Math.round(pos);ticks.forEach((t,k)=>t.setAttribute("aria-current",String(k===n)));
    const c=one(".rail-count");if(c)c.textContent=String(n+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
  }
  track.addEventListener("scroll",()=>{if(!isPinned()&&!motion.matches)setTarget(geoPos());},{passive:true});
  let queued=false;
  function paint() {
    queued=false;
    const y=scrollY,H=innerHeight,doc=document.documentElement;
    one(".progress i").style.setProperty("--p",y/Math.max(1,doc.scrollHeight-H));
    // cabeçalho: some ao descer, volta ao subir
    const mast=one(".mast");
    mast.classList.toggle("solid-bg",true);
    const end=hero.offsetHeight-H;
    mast.classList.toggle("pre",!motion.matches && (y<end-4 || (mode && frames.length-1-cur>1.5)));
    mast.classList.toggle("hide",!motion.matches && y>paint.last && y>end+H*.6 && !nav.classList.contains("open"));
    paint.last=y;
    if(pinned()){
      const span=hero.offsetHeight-H,p=Math.max(0,Math.min(1,y/Math.max(1,span)));
      if(mode){target=p*(frames.length-1);if(!raf)raf=requestAnimationFrame(loop);}
      heroVars(mode?cur/(frames.length-1):p);
      if(rail.classList.contains("pinned")){
        setTarget(railPos());
      }
    }
  }
  paint.last=0;
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(paint);}};
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",()=>{layoutRail();chooseSet();schedule();});motion.addEventListener("change",()=>{layoutRail();chooseSet();schedule();});
  layoutRail();chooseSet();schedule();
  // foco por teclado dentro da galeria fixa: leva a página até a foto
  track.addEventListener("focusin",e=>{
    if(!rail.classList.contains("pinned"))return;
    const f=e.target.closest("figure");if(!f)return;
    const q=cards.indexOf(f)/Math.max(1,cards.length-1),top=rail.getBoundingClientRect().top+scrollY;
    scrollTo({top:top+q*(rail.offsetHeight-innerHeight),behavior:"auto"});
  });
  // revelações (uma vez só, sem esconder nada se não houver suporte)
  if("IntersectionObserver" in window && !motion.matches){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:.15});
    all("[data-rv]").forEach(el=>io.observe(el));
  } else all("[data-rv]").forEach(el=>el.classList.add("in"));
  all("[data-product]").forEach(b=>b.addEventListener("click",()=>{
    const id="p"+b.dataset.product.padStart(3,"0"),link=one(".product-view");
    all("[data-product]").forEach(item=>item.setAttribute("aria-pressed",String(item===b)));
    const pi=one("img",link);pi.classList.add("swap");setTimeout(()=>{assignPhoto(pi,id);pi.classList.remove("swap");},180);
    link.dataset.photo=id;
    one(".product-name").textContent=b.textContent;
  }));
}
/* ===== v6: títulos, cursor, botões magnéticos, indicador, transição, faixas de cor e visualizador ===== */
(()=>{
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),fine=matchMedia("(hover:hover) and (pointer:fine)");
const ramp=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
// transição entre páginas
document.addEventListener("click",e=>{
  const a=e.target.closest("a[href]");
  if(!a||reduce.matches||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||a.target)return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||u.pathname===location.pathname||!/\.html?$/.test(u.pathname))return;
  e.preventDefault();document.documentElement.classList.add("leaving");setTimeout(()=>{location.href=a.href;},280);
});
addEventListener("pageshow",()=>document.documentElement.classList.remove("leaving"));
// visualizador
const dlg=one("#viewer");if(!dlg||typeof assets==="undefined")return;
const img=one("#viewer-img"),thumbs=one("#viewer-thumbs"),count=one("#viewer-count"),nameEl=one("#viewer-name"),live=one("#viewer-live"),stage=one(".v-stage");
const PAPER=new Set(["p001","p003","p004","p006","p008","p010","p101","p102"]);
let seq=[],i=0,z=1,px=0,py=0,busy=false,drag=null;
const meta=id=>(assets[id]||[id])[0],url=id=>mediaRoot+id+".webp";
function collect(){const seen=new Set(),list=[];all("a[data-photo]").forEach(a=>{if(a.closest("[hidden]")||seen.has(a.dataset.photo))return;seen.add(a.dataset.photo);list.push({id:a.dataset.photo,el:a});});return list;}
function apply(){img.style.setProperty("--z",z);img.style.setProperty("--px",px+"px");img.style.setProperty("--py",py+"px");dlg.classList.toggle("zoomed",z>1);}
function setZoom(n){z=n;if(n===1)px=py=0;apply();}
async function show(n,dir=0){
  i=(n+seq.length)%seq.length;const id=seq[i].id,im=new Image();im.src=url(id);
  try{await im.decode();}catch(e){}
  if(!dlg.open)return;
  setZoom(1);img.src=im.src;img.alt=meta(id);img.classList.toggle("paper",PAPER.has(id));
  nameEl.textContent=meta(id);count.textContent=String(i+1).padStart(2,"0")+" / "+String(seq.length).padStart(2,"0");
  live.textContent="Imagem "+(i+1)+" de "+seq.length+": "+meta(id);
  Array.from(thumbs.children).forEach((b,k)=>b.setAttribute("aria-current",String(k===i)));
  thumbs.children[i]?.scrollIntoView({inline:"center",block:"nearest",behavior:reduce.matches?"auto":"smooth"});
  if(dir&&!reduce.matches)img.animate([{opacity:0,transform:`translateX(${dir*28}px)`},{opacity:1,transform:"none"}],{duration:320,easing:"cubic-bezier(.2,.7,.1,1)"});
  [1,-1].forEach(d=>{new Image().src=url(seq[(i+d+seq.length)%seq.length].id);});
}
async function open(el){
  seq=collect();i=Math.max(0,seq.findIndex(s=>s.id===el.dataset.photo));
  thumbs.replaceChildren(...seq.map((s,k)=>{
    const b=document.createElement("button"),t=new Image();b.type="button";b.setAttribute("aria-label","Ir para: "+meta(s.id));
    t.src=mediaRoot+s.id+"-sm.webp";t.alt="";t.loading="lazy";t.decoding="async";if(PAPER.has(s.id))b.classList.add("paper");b.append(t);b.addEventListener("click",()=>show(k,k>i?1:-1));return b;
  }));
  const src=el.querySelector("img"),r=src&&src.getBoundingClientRect();
  img.removeAttribute("src");dlg.showModal();await show(i,0);
  if(r&&!reduce.matches){
    const f=img.getBoundingClientRect(),s=r.width/f.width;
    img.animate([{transform:`translate(${r.left+r.width/2-f.left-f.width/2}px,${r.top+r.height/2-f.top-f.height/2}px) scale(${s})`},{transform:"none"}],{duration:560,easing:"cubic-bezier(.2,.7,.1,1)"});
  }
  one(".viewer-close").focus();
}
function close(){
  if(!dlg.open||busy)return;busy=true;setZoom(1);
  const el=seq[i].el,src=el.querySelector("img"),r=src&&src.getBoundingClientRect();
  const inView=r&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;
  const fin=(anim)=>{anim&&anim.cancel();dlg.classList.remove("out");dlg.close();el.focus({preventScroll:true});busy=false;};
  dlg.classList.add("out");
  if(reduce.matches||!inView){setTimeout(()=>fin(),reduce.matches?0:300);return;}
  const f=img.getBoundingClientRect(),s=r.width/f.width;
  const a=img.animate([{transform:"none"},{transform:`translate(${r.left+r.width/2-f.left-f.width/2}px,${r.top+r.height/2-f.top-f.height/2}px) scale(${s})`}],{duration:460,easing:"cubic-bezier(.5,0,.2,1)",fill:"forwards"});
  a.finished.then(()=>fin(a),()=>fin(a));
}
all("a[data-photo]").forEach(a=>a.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||!dlg.showModal)return;e.preventDefault();open(a);}));
all("[data-step]").forEach(b=>b.addEventListener("click",()=>show(i+Number(b.dataset.step),Number(b.dataset.step))));
one("[data-zoom]").addEventListener("click",()=>setZoom(z>1?1:2.2));
one(".viewer-close").addEventListener("click",close);
dlg.addEventListener("cancel",e=>{e.preventDefault();close();});
dlg.addEventListener("keydown",e=>{
  if(e.key==="ArrowRight"){e.preventDefault();show(i+1,1);}
  else if(e.key==="ArrowLeft"){e.preventDefault();show(i-1,-1);}
  else if(e.key==="+"||e.key==="="||e.key==="-"){setZoom(e.key==="-"?1:2.2);}
});
dlg.addEventListener("click",e=>{if(e.target===dlg||e.target===stage)close();});
img.addEventListener("dblclick",()=>setZoom(z>1?1:2.2));
img.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,px,py};img.setPointerCapture(e.pointerId);});
img.addEventListener("pointermove",e=>{
  if(!drag||z===1)return;
  const lx=img.offsetWidth*(z-1)/2,ly=img.offsetHeight*(z-1)/2;
  px=Math.max(-lx,Math.min(lx,drag.px+e.clientX-drag.x));py=Math.max(-ly,Math.min(ly,drag.py+e.clientY-drag.y));apply();
});
img.addEventListener("pointerup",e=>{
  if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(z===1&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))show(i+(dx<0?1:-1),dx<0?1:-1);
  drag=null;
});
})();
/* ===== Frota: sequência de frames guiada pelo scroll ===== */
(()=>{
const root=one(".fleet-seq");if(!root)return;
const reduce=matchMedia("(prefers-reduced-motion: reduce)"),stage=one(".fleet-stage",root),cv=one(".fleet-cv",root),ctx=cv.getContext("2d");
const N=40,pad=n=>String(n).padStart(3,"0"),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ramp=(p,a,b)=>clamp((p-a)/(b-a),0,1);
let frames=[],mode=null,cur=0,target=0,raf=0,lastT=0,drawnKey="",queued=false;
function load(){
  const key=innerWidth<=700?"m":"d";if(key===mode)return;mode=key;frames=new Array(N).fill(null);drawnKey="";
  const order=[];for(let s=8;s>=1;s/=2)for(let i=0;i<N;i+=s)if(!order.includes(i))order.push(i);order.push(N-1);
  let k=0;const next=()=>{
    if(mode!==key||k>=order.length)return;const i=order[k++],im=new Image();
    im.onload=()=>{frames[i]=im;paint(true);next();};im.onerror=next;im.src="assets/seqc/"+key+"_"+pad(i+1)+".webp";
  };next();next();next();
}
function size(){const d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(stage.clientWidth*d);cv.height=Math.round(stage.clientHeight*d);drawnKey="";}
const near=i=>{for(let d=0;d<N;d++){if(frames[i-d])return i-d;if(frames[i+d])return i+d;}return -1;};
function paint(force){
  const f=clamp(cur,0,N-1),i0=near(Math.floor(f)),i1=near(Math.ceil(f));if(i0<0)return;
  const raw=clamp((f-Math.floor(f)-.1)/.8,0,1),fr=i0===i1?0:raw*raw*(3-2*raw),key=i0+"|"+i1+"|"+fr.toFixed(2);
  if(key===drawnKey&&!force)return;
  const cw=cv.width,ch=cv.height;
  const draw=(i,a)=>{const im=frames[i],sc=Math.max(cw/im.naturalWidth,ch/im.naturalHeight),sw=cw/sc,sh=ch/sc,fx=.4+.13*(i/(N-1));
    ctx.globalAlpha=a;ctx.drawImage(im,clamp(fx*im.naturalWidth-sw/2,0,im.naturalWidth-sw),(im.naturalHeight-sh)/2,sw,sh,0,0,cw,ch);};
  draw(i0,1);if(i1!==i0&&fr>.02)draw(i1,fr);ctx.globalAlpha=1;drawnKey=key;root.classList.add("fleet-on");
}
function vars(q){root.style.setProperty("--fo",1-ramp(q,.3,.5));}
function loop(t){
  const dt=Math.min(.05,(t-(lastT||t))/1000);lastT=t;
  let step=(target-cur)*(1-Math.exp(-dt/.2));const max=(N-1)/2.2*dt;step=clamp(step,-max,max);cur+=step;
  if(Math.abs(target-cur)<.01)cur=target;
  paint();vars(cur/(N-1));
  if(cur!==target)raf=requestAnimationFrame(loop);else{raf=0;lastT=0;}
}
function update(){
  queued=false;if(reduce.matches)return;
  const r=root.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;
  const p=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1);target=p*(N-1);if(!raf)raf=requestAnimationFrame(loop);
}
if(reduce.matches)return;
if("IntersectionObserver" in window){
  const io=new IntersectionObserver(es=>{if(es[0].isIntersecting){load();size();io.disconnect();}},{rootMargin:"1400px 0px"});io.observe(root);
}else{load();size();}
addEventListener("scroll",()=>{if(!queued){queued=true;requestAnimationFrame(update);}},{passive:true});
addEventListener("resize",()=>{size();if(mode)load();paint(true);});
vars(0);
})();

/* ===== Contato: só aparece o que estiver preenchido em settings.contact ===== */
(()=>{
  const c=settings.contact||{},box=one("[data-contact]"),foot=one("footer");
  const items=[];
  if(c.whatsapp)items.push({t:"Falar no WhatsApp",h:"https://wa.me/"+c.whatsapp.replace(/\D/g,"")});
  if(c.email)items.push({t:"Enviar e-mail",h:"mailto:"+c.email});
  if(c.instagram)items.push({t:"Instagram",h:c.instagram.startsWith("http")?c.instagram:"https://instagram.com/"+c.instagram.replace(/^@/,"")});
  if(box&&items.length){
    const main=items[0],first=document.createElement("a");first.className="solid";first.href=main.h;first.textContent=main.t;first.rel="noopener";
    box.prepend(first);const sec=box.querySelector(".solid:not(:first-child)");if(sec){sec.classList.remove("solid");sec.classList.add("ghost");}
  }
  if(foot){items.forEach(i=>{const a=document.createElement("a");a.href=i.h;a.textContent=i.t;a.rel="noopener";foot.append(a);});
    if(c.endereco){const s=document.createElement("small");s.textContent=c.endereco;foot.append(s);}}
})();

/* ===== Apresentação dos veículos ===== */
(()=>{
  const box=one("[data-vshow]");if(!box)return;
  const slides=all(".vs",box),btns=all("[data-v]",box);
  function show(n){
    slides.forEach((f,i)=>{const on=i===n;f.classList.toggle("is-on",on);f.toggleAttribute("inert",!on);f.setAttribute("aria-hidden",String(!on));one("a",f)&&all("a",f).forEach(a=>a.tabIndex=on?0:-1);});
    btns.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===n)));
  }
  btns.forEach((b,i)=>{
    b.addEventListener("click",()=>show(i));
    b.addEventListener("keydown",e=>{
      const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;
      e.preventDefault();const n=(i+d+btns.length)%btns.length;show(n);btns[n].focus();
    });
  });
})();
/* ===== Proteção das imagens contra cópia casual ===== */
(()=>{
  const guarded="img,canvas,.view,figure,.hero-stage,.fleet-stage,.closing,#viewer,.product-stage,.rail,.veic-stage";
  document.addEventListener("contextmenu",e=>{if(e.target.closest&&e.target.closest(guarded))e.preventDefault();});
  document.addEventListener("dragstart",e=>{if(e.target.closest&&e.target.closest("img,a,canvas"))e.preventDefault();});
  const lock=()=>all("img").forEach(i=>{i.draggable=false;});
  lock();new MutationObserver(lock).observe(document.body,{childList:true,subtree:true});
})();
