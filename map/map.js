const C=Math.cos(41.5*Math.PI/180),K=1000,KM=0.1112;      // map units: 1 unit = 0.001° latitude ≈ 111 m
const P=(lo,la)=>[lo*C*K,-la*K];
const NS='http://www.w3.org/2000/svg';
const $=s=>document.querySelector(s);
const svg=$('#svg'),mapEl=$('#map'),itemsEl=$('#items');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* compass rose points */
(()=>{const g=$('#pts');
 const pt=(len,w,rot)=>{const r=el('g',{transform:`rotate(${rot})`},g);
  el('path',{d:`M0 ${-len}L${-w} ${-w}L0 0Z`,fill:'#F8F2E6'},r);el('path',{d:`M0 ${-len}L${w} ${-w}L0 0Z`,fill:'#5F1D08'},r)};
 for(let i=0;i<4;i++)pt(24,5.5,45+i*90);for(let i=0;i<4;i++)pt(41,8,i*90)})();

/* ---------- camera: free pan and zoom, plus three presets ---------- */
const PRESETS={
  bcn:  {c:[2.1625,41.3960],cn:[2.1650,41.3960],w:140,wn:118},
  bla:  {c:[2.7985,41.6760],w:98, wn:80},
  coast:{c:[2.4150,41.4850],w:700,wn:690}
};
const MINW=22,MAXW=780,BLA=P(2.7985,41.6760);
const WB={x0:P(1.95,0)[0],x1:P(3.10,0)[0],y0:-41.85*K,y1:-41.20*K};
let cam=null,raf=0;
const mapW=()=>mapEl.clientWidth,mapH=()=>mapEl.clientHeight;
const aspect=()=>mapH()/mapW();
const narrow=()=>mapW()<560;
const target=v=>{const V=PRESETS[v],[x,y]=P(...((narrow()&&V.cn)||V.c));return{x,y,w:Math.max(narrow()?V.wn:V.w,0)}};
function fit(c){const w=clamp(c.w,MINW,MAXW);return{x:clamp(c.x,WB.x0,WB.x1),y:clamp(c.y,WB.y0,WB.y1),w}}
function setCam(c){cam=fit(c);const h=cam.w*aspect();svg.setAttribute('viewBox',`${cam.x-cam.w/2} ${cam.y-h/2} ${cam.w} ${h}`);place()}
function flyTo(b){
  b=fit(b);cancelAnimationFrame(raf);const a={...cam};
  if(reduce){setCam(b);return}
  const t0=performance.now(),D=1200;
  const step=t=>{const k=Math.min(1,(t-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    setCam({x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,w:Math.exp(Math.log(a.w)+(Math.log(b.w)-Math.log(a.w))*e)});
    if(k<1)raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);
}
const fly=v=>flyTo(target(v));
function zoomAt(px,py,f){ // keep the point under (px,py) fixed
  const W=mapW(),H=mapH(),w2=clamp(cam.w*f,MINW,MAXW),u=px-W/2,v=py-H/2;
  setCam({x:cam.x+u*(cam.w-w2)/W,y:cam.y+v*(cam.w-w2)/W,w:w2});
}

/* ---------- glyphs (drawn in screen px, centred on 0,0) ---------- */
const INK='#5F1D08',PAPER='#F8F2E6';
const G={
  hill:`<path d="M-18 8C-13 -5 -6 -12 0 -12C7 -12 13 -4 18 8" fill="${PAPER}"/><path d="M-2 -9L1 8M3 -9L7 8M8 -4L12 8M-7 -5L-5 8" fill="none"/>`,
  tibi:`<path d="M-18 8C-13 -5 -6 -12 0 -12C7 -12 13 -4 18 8" fill="${PAPER}"/><path d="M-2 -9L1 8M3 -9L7 8M8 -4L12 8M-7 -5L-5 8" fill="none"/><path d="M-3 -12V-17L0 -21L3 -17V-12M0 -21V-26M-1.8 -24H1.8" fill="${PAPER}"/>`,
  montjuic:`<path d="M-20 8C-14 -3 -7 -9 0 -9C8 -9 15 -2 20 8" fill="${PAPER}"/><path d="M0 -6L2 8M5 -4L9 8M-6 -4L-5 8" fill="none"/><path d="M-6 -9V-15H-3.5V-13H-1.5V-15H1.5V-13H3.5V-15H6V-9" fill="${PAPER}"/>`,
  sagrada:`<path d="M-18 9H18M-14 9V-6L-12 -14L-10 -6V9M-8 9V-12L-6 -22L-4 -12V9M-2 9V-18L0 -30L2 -18V9M4 9V-12L6 -22L8 -12V9M10 9V-6L12 -14L14 -6V9" fill="${PAPER}"/><path d="M0 -30V-34M-1.6 -32H1.6M-6 -22V-25M6 -22V-25" fill="none"/>`,
  ship:`<path d="M0 6V-26M-11 6V-18M11 6V-15" fill="none"/><path d="M-2 -24Q-17 -16 -14 -3L-2 -3Z" fill="${PAPER}"/><path d="M2 -24Q17 -16 14 -3L2 -3Z" fill="${PAPER}"/><path d="M-12 -16Q-22 -11 -20 -3L-12 -3Z" fill="${PAPER}"/><path d="M12 -13Q21 -9 19 -3L12 -3Z" fill="${PAPER}"/><path d="M0 -26L8 -23L0 -20" fill="${INK}"/><path d="M-24 3Q-19 14 0 14Q19 14 24 3Z" fill="${PAPER}"/><path d="M-30 18q3.5 -4 7 0t7 0t7 0t7 0t7 0t7 0t7 0t7 0" fill="none" opacity=".7"/>`,
  serpent:`<path d="M-38 8Q-33 -8 -28 8Q-23 -8 -18 8Q-13 -8 -8 8" fill="none"/><path d="M-8 8Q-2 8 2 0Q5 -8 11 -9Q18 -9 19 -3L13 -2L19 1Q15 6 9 4" fill="${PAPER}"/><circle cx="10" cy="-5" r="1.2" fill="${INK}"/><path d="M-40 14q3.5 -4 7 0t7 0t7 0t7 0t7 0t7 0" fill="none" opacity=".7"/>`
};
const glyphPin={
  glass:`<path d="M-5 -7H5Q5 1 0 2Q-5 1 -5 -7ZM0 2V8M-4 8H4" fill="none"/>`,
  rings:`<circle cx="-4.5" cy="0" r="6.5" fill="none"/><circle cx="4.5" cy="0" r="6.5" fill="none"/>`,
  hotel:`<path d="M-7 7V-1L0 -8L7 -1V7ZM-2.5 7V1H2.5V7" fill="none"/>`,
  church:`<path d="M-7 8V-1L0 -6L7 -1V8ZM-2.5 8V2H2.5V8M0 -6V-12M-2.4 -9.5H2.4" fill="none"/>`,
  plane:`<path d="M0 -9L2 -2L9 2V4L2 2L1 7L4 9V10L0 9L-4 10V9L-1 7L-2 2L-9 4V2L-2 -2Z" fill="none"/>`
};
function sealPath(R){let d='',n=16;for(let i=0;i<=n*4;i++){const a=i/(n*4)*Math.PI*2,r=R+1.9*Math.cos(a*n)+.5*Math.sin(a*5+1);d+=(i?'L':'M')+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2)}return d+'Z'}
const SEAL=sealPath(16);

/* ---------- the things on the chart ---------- */
const INFO={
  welcome:{k:'September 1, 2027',n:'Welcome Party',p:'Cotton House Hotel, Gran Via de les Corts Catalanes 670, Barcelona. Time and details to come.',q:'Cotton House Hotel, Gran Via de les Corts Catalanes 670, Barcelona'},
  wedding:{k:'September 3, 2027',n:'The Wedding',p:'El Convent de Blanes sits on the Punta de Santa Anna, where the Costa Brava begins, about 70 km up the coast from Barcelona. Time and details to come.',q:'El Convent de Blanes, Passeig de Carles Faust 4, Blanes'},
  bonay:{k:'Our wedding-week hotel',n:'Casa Bonay',p:'A boutique hotel on the Gran Via in central Barcelona. Wedding-week transportation departs from and returns to this property.',q:'Casa Bonay, Gran Via de les Corts Catalanes 700, Barcelona'},
  church:{k:'Our church',n:'Basílica de la Puríssima Concepció',p:'Carrer d\'Aragó 299, Barcelona. Time and details to come.',q:'Basílica de la Puríssima Concepció, Carrer d\'Aragó 299, Barcelona'},
  airport:{k:'Getting here',n:'Barcelona Airport (BCN)',p:'Josep Tarradellas Barcelona-El Prat, about 13 km south-west of the city centre. Plan to land by the morning of Wednesday, September 1, in time for the welcome party.',q:'Josep Tarradellas Barcelona-El Prat Airport'}
};
const REGIONS=[];       // districts + neighbourhoods, from the city's open data
const FAR=330;                  // above this width the chart shows the whole coast
const ITEMS=[
  // hills first so everything sits on top of them
  ...[[2.092,41.4060],[2.103,41.4130,1.1],[2.113,41.4180],[2.1330,41.4215,1.1],[2.1465,41.4250],[2.1585,41.4190,.9]].map(([lo,la,s])=>({t:'hill',lon:lo,lat:la,sc:s||1,lod:[0,FAR]})),
  {t:'tibi',lon:2.1186,lat:41.4219,label:'Tibidabo',ls:'l',ls2:'it',lod:[0,FAR]},
  {t:'montjuic',lon:2.1625,lat:41.3640,label:'Montjuïc',ls:'l',ls2:'it',lod:[0,FAR]},
  {t:'sagrada',lon:2.1744,lat:41.4036,label:'Sagrada Família',ls:'r',ls2:'it',sc:1.15,lod:[0,FAR]},
  {t:'ship',lon:2.2440,lat:41.3500,sc:.95,lod:[0,FAR],wide:1},
  {t:'ship',lon:2.8530,lat:41.6680,sc:1.25,lod:[0,170],wide:1},
  {t:'serpent',lon:2.6100,lat:41.4150,lod:[FAR,9999]},
  {t:'ship',lon:2.3150,lat:41.5200,sc:.8,lod:[FAR,9999]},
  ...[[2.718,41.664],[2.745,41.693,1.15],[2.778,41.706],[2.812,41.719,1.1],[2.838,41.730],[2.700,41.695]].map(([lo,la,s])=>({t:'hill',lon:lo,lat:la,sc:s||1,lod:[0,170]})),
  // names
  {t:'name',lon:2.2330,lat:41.3860,label:'Mar Mediterrània',size:15,sea:1,sp:3,it:1,lod:[45,FAR],wide:1},
  {t:'name',lon:2.7790,lat:41.6680,n:[2.7770,41.6580],label:'Blanes',size:32,lod:[0,170]},
  {t:'name',lon:2.8440,lat:41.7040,label:'Lloret de Mar',size:17,wide:1,lod:[0,170]},
  {t:'name',lon:2.8300,lat:41.6500,label:'where the Costa Brava begins',size:21,sea:1,wide:1,lod:[0,170]},
  {t:'name',lon:2.7500,lat:41.6460,label:'Malgrat de Mar',size:15,wide:1,lod:[0,170]},
  {t:'name',lon:2.6900,lat:41.3500,n:[2.64,41.300],label:'Mar Mediterrània',size:19,sea:1,sp:5,it:1,lod:[FAR,9999]},
  {t:'name',lon:2.0500,lat:41.4250,n:[2.105,41.450],label:'Barcelona',size:32,lod:[FAR,9999]},
  {t:'name',lon:2.7000,lat:41.7500,label:'Blanes',size:28,lod:[FAR,9999]},
  {t:'name',lon:2.3000,lat:41.6100,label:'Maresme',size:16,it:1,lod:[FAR,9999]},
  {t:'route',lon:2.49466,lat:41.53430,rot:-28.0,label:'about 70 km up the coast',lod:[FAR,9999]},
  // street names
  {t:'av',a:[2.1490,41.3750],b:[2.1875,41.4035],f:.2,label:'Gran Via',lod:[0,330]},
  {t:'av',a:[2.1700,41.3870],b:[2.1618,41.3975],f:.55,label:'Passeig de Gràcia',lod:[0,330]},
  {t:'av',a:[2.1700,41.3870],b:[2.1775,41.3758],f:.55,label:'La Rambla',lod:[0,330]},
  // pins
  {t:'pin',id:'welcome',g:'event',glyph:'glass',lon:2.17132,lat:41.39141,off:{bcn:[-50,34],coast:[-48,30]},noff:{bcn:[-40,30],coast:[-30,26]},nls:{coast:'r'},ls:'l',label:'Welcome Party',sub:'September 1',short:'Welcome Party'},
  {t:'pin',id:'bonay',g:'hotel',glyph:'hotel',lon:2.1740,lat:41.3935,off:{bcn:[52,-30],coast:[50,-26]},noff:{bcn:[28,28],coast:[34,-22]},ls:'r',label:'Casa Bonay',short:'Casa Bonay'},
  {t:'pin',id:'church',g:'event',glyph:'church',lon:2.1645,lat:41.3946,off:{bcn:[-48,-38],coast:[-60,-6]},noff:{bcn:[-30,-44],coast:[-40,-24]},ls:'l',label:'Our Church',short:'Our Church'},
  {t:'pin',id:'airport',g:'air',glyph:'plane',lon:2.0783,lat:41.2969,off:{},ls:'r',label:'Barcelona Airport',short:'Airport'},
  {t:'pin',id:'wedding',g:'event',glyph:'rings',lon:2.802586,lat:41.674901,off:{},ls:'l',label:'The Wedding',sub:'September 3',short:'The Wedding'}
];
REGIONS.sort((a,b)=>b.a-a.a).forEach(r=>ITEMS.push({t:'reg',k:r.k,x:r.x,y:r.y,label:r.n,lod:r.k==='d'?[96,FAR]:[0,96],size:r.k==='d'?21:11.5}));

const DOM=[],LABS=[],PINS=[],OBST=[];
function build(){
  ITEMS.forEach(o=>{
    const [x,y]=o.t==='reg'?[o.x,o.y]:o.t==='av'?(()=>{const a=P(...o.a),b=P(...o.b);return[a[0]+(b[0]-a[0])*o.f,a[1]+(b[1]-a[1])*o.f]})():P(o.lon,o.lat);
    const g=el('g',{class:'it'+(o.t==='pin'?' pin':''),'data-x':x,'data-y':y},itemsEl);
    const inn=el('g',{class:'in'},g);
    const rec={o,g,inn,x,y};
    if(o.t==='pin'){
      g.dataset.g=o.g;g.setAttribute('tabindex',0);g.setAttribute('role','button');g.setAttribute('aria-label',o.label);
      const ev=o.g==='event';rec.R=ev?16:13;
      rec.lead=el('line',{x1:0,y1:0,x2:0,y2:0,stroke:INK,'stroke-width':1,'stroke-dasharray':'2 3'},g);g.insertBefore(rec.lead,inn);
      rec.dot=el('circle',{r:2.8,fill:INK},g);g.insertBefore(rec.dot,inn);
      el('circle',{r:rec.R+7,fill:'transparent'},inn);
      if(ev)el('circle',{class:'ring',r:rec.R+1,fill:'none',stroke:INK,'stroke-width':1.3},inn);
      el('circle',{class:'halo',r:rec.R+6,fill:'none',stroke:INK,'stroke-width':1,'stroke-dasharray':'3 3'},inn);
      const seal=el('g',{class:'seal'},inn);
      if(ev){el('path',{d:SEAL,fill:INK,stroke:INK,'stroke-width':.6,'stroke-linejoin':'round'},seal);
        el('circle',{r:12,fill:'none',stroke:PAPER,'stroke-width':.8,opacity:.7},seal);
        const gg=el('g',{stroke:PAPER,'stroke-width':1.5,'stroke-linecap':'round','stroke-linejoin':'round'},seal);gg.innerHTML=glyphPin[o.glyph]}
      else{el('circle',{r:rec.R,fill:PAPER,stroke:INK,'stroke-width':1.7},seal);
        el('circle',{r:rec.R-3.3,fill:'none',stroke:INK,'stroke-width':.7,opacity:.55},seal);
        const gg=el('g',{stroke:INK,'stroke-width':1.4,'stroke-linecap':'round','stroke-linejoin':'round',transform:'scale(.78)'},seal);gg.innerHTML=glyphPin[o.glyph]}
      const t=el('text',{class:'lab script',x:0,y:o.sub?-1:5,'font-size':21},inn);t.textContent=o.label;rec.t1=t;
      if(o.sub){const s=el('text',{class:'lab serif',x:0,y:14,'font-size':11,'letter-spacing':'.08em'},inn);s.textContent=o.sub;s.style.strokeWidth='3px';rec.t2=s}
      const open=()=>{if(moved)return;show(o.id)};
      g.addEventListener('click',open);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(o.id)}});
      PINS.push(rec);
    }else if(o.t==='name'||o.t==='route'){
      const t=el('text',{class:'lab '+(o.t==='route'?'serif':'script')+(o.sea?' sea':''),x:0,y:0,'text-anchor':'middle','font-size':o.size||14,'pointer-events':'none'},inn);
      t.textContent=o.label;
      if(o.sp)t.setAttribute('letter-spacing',o.sp);
      if(o.it||o.t==='route'){t.setAttribute('font-style','italic');t.style.fontFamily="'Konstytucyja',Georgia,serif"}
      if(o.t==='route'){t.setAttribute('font-size',13);t.setAttribute('letter-spacing','.04em');t.setAttribute('transform',`rotate(${o.rot}) translate(0 -9)`);t.style.stroke='var(--sea)'}
      if(o.t==='name'&&!o.it)t.style.opacity=.95;
    }else if(o.t==='reg'){
      const d=o.k==='d';
      const t=el('text',{class:'lab '+(d?'script':'serif'),x:0,y:d?6:4,'text-anchor':'middle','font-size':o.size,'pointer-events':'none'},inn);
      t.textContent=o.label;t.style.opacity=d?.78:.8;t.style.strokeWidth=d?'4px':'3px';
      if(d)t.setAttribute('letter-spacing','.5');else{t.setAttribute('font-style','italic');t.setAttribute('letter-spacing','.03em')}
      rec.w=o.label.length*o.size*(d?.46:.5)+8;rec.h=o.size*1.2;LABS.push(rec);
    }else if(o.t==='av'){
      const a=P(...o.a),b=P(...o.b);let rot=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;if(rot>90||rot<-90)rot+=180;
      const t=el('text',{class:'lab serif','text-anchor':'middle','font-size':12,'font-style':'italic','letter-spacing':'.05em','pointer-events':'none',transform:`rotate(${rot}) translate(0 -7)`},inn);t.textContent=o.label;t.style.strokeWidth='3px';
      rec.w=o.label.length*6.6+8;rec.h=14;LABS.push(rec);
    }else{
      const sc=o.sc||1;
      const gg=el('g',{stroke:INK,'stroke-width':1.25,'stroke-linecap':'round','stroke-linejoin':'round',transform:`scale(${sc})`,'pointer-events':'none'},inn);
      gg.innerHTML=G[o.t];
      if(o.label){const t=el('text',{class:'lab '+(o.ls2==='it'?'serif':'script'),x:o.ls==='l'?-24:24,y:o.t==='sagrada'?-4:12,'text-anchor':o.ls==='l'?'end':'start','font-size':13,'font-style':'italic','letter-spacing':'.03em','pointer-events':'none'},inn);t.textContent=o.label;
        rec.lw=o.label.length*7+8}
      if(o.t!=='hill'&&o.t!=='serpent')OBST.push(rec);
    }
    DOM.push(rec);
  });
}
build();

/* ---------- layers that fade in and out with zoom ---------- */
const LAYERS=[...document.querySelectorAll('#layers .lay')].map(e=>{const[a,b]=e.dataset.lod.split(' ').map(Number);return{e,a,b,on:true}});
const lodNow=(o)=>{const l=o.lod||(o.t==='pin'?[0,9999]:[0,FAR]);return cam.w>=l[0]&&cam.w<=l[1]};

/* ---------- constant-size drawing: position, scale, thin out colliding labels ---------- */
let moved=false;
function place(){
  const W=mapW(),H=mapH(),s=cam.w/W,sc=s*(W<560?.78:1),nw=W<560;
  const x0=cam.x-cam.w/2,y0=cam.y-s*H/2;
  const far=cam.w>FAR,key=far?'coast':'bcn',kb=far?1:clamp((cam.w-26)/30,0,1);
  LAYERS.forEach(l=>{const on=cam.w>=l.a&&cam.w<=l.b;if(l.on!==on){l.on=on;l.e.classList.toggle('off',!on)}});
  const rects=[],hit=r=>{for(const q of rects)if(r.x<q.x+q.w&&r.x+r.w>q.x&&r.y<q.y+q.h&&r.y+r.h>q.y)return true;return false};
  const sx=r=>(r.x-x0)/s,sy=r=>(r.y-y0)/s;
  DOM.forEach(r=>{
    const o=r.o;let on=lodNow(o)&&!(nw&&o.wide);
    if(o.t==='name'&&nw&&o.n){const p=P(...o.n);r.x=p[0];r.y=p[1]}else if(o.t==='name'&&o.n){r.x=P(o.lon,o.lat)[0];r.y=P(o.lon,o.lat)[1]}
    if(o.t==='pin'){
      const off0=(nw&&o.noff&&o.noff[key])||(o.off&&o.off[key])||[0,0],ox=off0[0]*kb,oy=off0[1]*kb;
      const sd=(nw&&o.nls&&o.nls[key])||o.ls,sg=sd==='l'?-1:1,tx=sg*(r.R+9),an=sg<0?'end':'start';
      if(r.sd!==sd){r.sd=sd;[r.t1,r.t2].forEach(n=>{if(n){n.setAttribute('x',tx);n.setAttribute('text-anchor',an)}})}
      r.inn.style.transform=`translate(${ox}px,${oy}px)`;
      r.lead.setAttribute('x2',ox);r.lead.setAttribute('y2',oy);const has=Math.hypot(ox,oy)>6;r.lead.style.display=has?'':'none';r.dot.style.display=has?'':'none';
      r.px=sx(r)+ox*(W<560?.78:1);r.py=sy(r)+oy*(W<560?.78:1);r.sg=sg;
    }
    r.g.setAttribute('transform',`translate(${r.x} ${r.y}) scale(${sc})`);
    r.on=on;
  });
  // obstacles first: pins, then landmarks
  const k=nw?.78:1;
  PINS.forEach(r=>{if(!r.on||r.g.classList.contains('hide'))return;
    rects.push({x:r.px-26*k,y:r.py-26*k,w:52*k,h:52*k});
    const lw=(r.o.label.length*10+14)*k;rects.push({x:r.sg<0?r.px-(r.R+9)*k-lw:r.px+(r.R+9)*k,y:r.py-14*k,w:lw,h:34*k})});
  OBST.forEach(r=>{if(!r.on)return;const px=sx(r),py=sy(r);rects.push({x:px-22*k,y:py-30*k,w:44*k,h:42*k});
    if(r.lw)rects.push({x:r.o.ls==='l'?px-24*k-r.lw*k:px+24*k,y:py-4*k,w:r.lw*k,h:20*k})});
  // labels in priority order (streets, districts, neighbourhoods; big first)
  const order=LABS.slice().sort((a,b)=>(a.o.t==='av'?0:1)-(b.o.t==='av'?0:1));
  order.forEach(r=>{
    let vis=r.on;
    if(vis){const px=sx(r),py=sy(r);
      if(px<-80||px>W+80||py<-30||py>H+30)vis=false;
      else{const q={x:px-r.w*k/2,y:py-r.h*k*.6,w:r.w*k,h:r.h*k};if(hit(q))vis=false;else rects.push(q)}}
    if(r.vis!==vis){r.vis=vis;r.g.classList.toggle('off',!vis)}
  });
  DOM.forEach(r=>{if(r.o.t==='reg'||r.o.t==='av')return;if(r.off!==!r.on){r.off=!r.on;r.g.classList.toggle('off',!r.on)}});
  scaleBar(W);edges(W,H,s);insetState();segState();
}
function scaleBar(W){
  const sb=$('#scale'),pxPerKm=W/cam.w/KM,opts=[.1,.2,.5,1,2,5,10,20,50];
  let km=opts[0];for(const o of opts){if(o*pxPerKm<=120)km=o}
  const L=km*pxPerKm,h=7;if(sb.dataset.k===String(km+'|'+Math.round(L)))return;sb.dataset.k=km+'|'+Math.round(L);sb.setAttribute('width',L+34);
  sb.innerHTML=`<g stroke="#5F1D08" stroke-width="1.1"><rect x="2" y="12" width="${L/2}" height="${h}" fill="#5F1D08"/><rect x="${2+L/2}" y="12" width="${L/2}" height="${h}" fill="#F8F2E6"/></g>
  <text x="2" y="9">0</text><text x="${2+L}" y="9" text-anchor="middle">${km} km</text>`;
}

/* ---------- arrows for pins that are off the page ---------- */
const edgeEl=$('#edges'),ARR=['→','↘','↓','↙','←','↖','↑','↗'];
PINS.forEach(r=>{
  const b=document.createElement('button');b.className='edge gone';b.type='button';r.chip=b;
  b.innerHTML=`<i></i><span class="serif"></span>`;
  b.onclick=e=>{e.stopPropagation();if(r.merged)fly('bcn');else show(r.o.id,true)};
  ['pointerdown','pointerup'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));
  edgeEl.appendChild(b);
});
let insetOn=true;
function edges(W,H,s){
  const x0=cam.x-cam.w/2,y0=cam.y-s*H/2,st={};
  PINS.forEach(r=>{
    const x=(r.x-x0)/s,y=(r.y-y0)/s,m=10;
    st[r.o.id]={x,y,out:x<m||x>W-m||y<m||y>H-m,hidden:r.g.classList.contains('hide')||(r.o.id==='wedding'&&insetOn)};
  });
  // both Barcelona seals off the page: one "Barcelona" arrow instead of two
  const both=st.welcome.out&&st.bonay.out&&st.church.out&&!st.welcome.hidden&&!st.bonay.hidden&&!st.church.hidden;
  const shown=[];
  PINS.forEach(r=>{
    const q=st[r.o.id];let vis=q.out&&!q.hidden,merged=false;
    if(both&&(r.o.id==='welcome'||r.o.id==='church'))vis=false;
    if(both&&r.o.id==='bonay')merged=true;
    r.chip.classList.toggle('gone',!vis);r.merged=merged;
    if(!vis)return;
    const dx=q.x-W/2,dy=q.y-H/2,t=Math.min((W/2-92)/Math.abs(dx||1e-6),(H/2-30)/Math.abs(dy||1e-6));
    const ang=Math.atan2(dy,dx),idx=(Math.round(ang/(Math.PI/4))+8)%8,km=Math.hypot(r.x-cam.x,r.y-cam.y)*KM;
    r.chip.firstChild.textContent=ARR[idx];
    r.chip.lastChild.textContent=`${merged?'Barcelona':r.o.short} · ${km>=10?Math.round(km):km.toFixed(1)} km`;
    shown.push({r,cx:W/2+dx*t,cy:H/2+dy*t,w:r.chip.offsetWidth||130});
  });
  const ib=$('#inset'),iw=insetOn?ib.offsetWidth+34:0,ih=insetOn?ib.offsetHeight+34:0;
  shown.forEach(c=>{if(insetOn&&c.cy>H-ih-14&&c.cx-c.w/2<iw)c.cx=iw+c.w/2+6});
  shown.sort((a,b)=>a.cy-b.cy);
  shown.forEach((c,i)=>{for(let j=0;j<i;j++){const d=shown[j];if(Math.abs(c.cx-d.cx)<(c.w+d.w)/2&&Math.abs(c.cy-d.cy)<30)c.cy=d.cy+(c.cy>H/2?-32:32)}});
  shown.forEach(c=>{c.r.chip.style.left=c.cx+'px';c.r.chip.style.top=c.cy+'px'});
}

/* ---------- the Blanes inset ---------- */
(()=>{
  const ig=$('#iitems'),u=.34;
  [[2.718,41.664],[2.745,41.693,1.15],[2.778,41.706],[2.812,41.719,1.1],[2.700,41.695]].forEach(([lo,la,s])=>{
    const [x,y]=P(lo,la),g=el('g',{transform:`translate(${x} ${y}) scale(${u*(s||1)*.8})`,stroke:INK,'stroke-width':1.3,'stroke-linecap':'round','stroke-linejoin':'round'},ig);g.innerHTML=G.hill});
  const [x,y]=P(2.802586,41.674901),g=el('g',{transform:`translate(${x} ${y}) scale(${u})`},ig);
  el('path',{d:SEAL,fill:INK,stroke:INK,'stroke-width':.6,'stroke-linejoin':'round'},g);
  const gg=el('g',{stroke:PAPER,'stroke-width':1.6,'stroke-linecap':'round'},g);gg.innerHTML=glyphPin.rings;
  const t=el('text',{class:'lab script',x:x-7.5,y:y+1.8,'text-anchor':'end','font-size':7.6},ig);t.textContent='The Wedding';t.style.strokeWidth='2px';
  const iv=$('#isvg'),[bx,by]=BLA;iv.setAttribute('viewBox',`${P(2.7930,41.6745)[0]-50} ${by-37.5} 100 75`);
})();
function insetState(){
  const d=Math.hypot(cam.x-BLA[0],cam.y-BLA[1]);
  const on=cam.w<=FAR&&d>cam.w*.9;
  if(on!==insetOn){insetOn=on;$('#inset').classList.toggle('gone',!on)}
}
$('#inset').onclick=()=>{show('wedding')};
['pointerdown'].forEach(ev=>$('#inset').addEventListener(ev,e=>e.stopPropagation()));

/* ---------- card ---------- */
function show(id,go){
  const o=INFO[id];if(!o)return;
  $('#card').innerHTML=`<div class="k">${o.k}</div><div class="t">${o.n}</div><p>${o.p}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q)}" target="_blank" rel="noopener">Directions ↗</a>`;
  PINS.forEach(r=>r.g.classList.toggle('sel',r.o.id===id));
  const r=PINS.find(r=>r.o.id===id),W=mapW(),H=mapH(),s=cam.w/W;
  const px=(r.x-(cam.x-cam.w/2))/s,py=(r.y-(cam.y-s*H/2))/s,vis=px>60&&px<W-60&&py>60&&py<H-60;
  if(!vis||go){
    if(id==='wedding')fly('bla');
    else flyTo({x:r.x,y:r.y,w:clamp(cam.w>FAR?100:cam.w,40,110)});
  }
}
let segCur='';
function segState(){
  const d=Math.hypot(cam.x-BLA[0],cam.y-BLA[1]);
  const v=cam.w>FAR*1.3?'coast':(d<cam.w*.8&&cam.w<=200)?'bla':cam.w<=FAR?'bcn':'';
  if(v!==segCur){segCur=v;[...$('#seg').children].forEach(c=>c.setAttribute('aria-pressed',c.dataset.v===v))}
}
$('#seg').onclick=e=>{const b=e.target.closest('button');if(!b)return;fly(b.dataset.v)};
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);
  PINS.forEach(r=>{if(r.o.g===b.dataset.g)r.g.classList.toggle('hide',!on)});place()};

/* ---------- drag, pinch, wheel ---------- */
const ptr=new Map();let d0=null;
mapEl.addEventListener('pointerdown',e=>{
  if(e.target.closest('.zoom,.inset,.edge'))return;
  ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;cancelAnimationFrame(raf);
  const r=mapEl.getBoundingClientRect();
  if(ptr.size===1)d0={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};
  else if(ptr.size===2){const[a,b]=[...ptr.values()];d0={dist:Math.hypot(a.x-b.x,a.y-b.y),w:cam.w,mx:(a.x+b.x)/2-r.left,my:(a.y+b.y)/2-r.top}}
});
mapEl.addEventListener('pointermove',e=>{
  if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const W=mapW(),r=mapEl.getBoundingClientRect();
  if(ptr.size===1&&d0&&d0.cx!==undefined){
    const dx=e.clientX-d0.x,dy=e.clientY-d0.y;
    if(!moved&&Math.hypot(dx,dy)>5){moved=true;mapEl.classList.add('drag');try{mapEl.setPointerCapture(e.pointerId)}catch(_){}}
    if(moved){const s=cam.w/W;setCam({x:d0.cx-dx*s,y:d0.cy-dy*s,w:cam.w})}
  }else if(ptr.size===2&&d0&&d0.dist){
    moved=true;const[a,b]=[...ptr.values()],dist=Math.hypot(a.x-b.x,a.y-b.y),f=d0.dist/dist;
    const w2=clamp(d0.w*f,MINW,MAXW),mx=(a.x+b.x)/2-r.left,my=(a.y+b.y)/2-r.top,H=mapH();
    // zoom about the pinch centre, and follow it as the fingers drift
    const s0=cam.w/W,wx=cam.x+(d0.mx-W/2)*s0,wy=cam.y+(d0.my-H/2)*s0;
    setCam({x:wx-(mx-W/2)*w2/W,y:wy-(my-H/2)*w2/W,w:w2});
  }
});
const up=e=>{ptr.delete(e.pointerId);mapEl.classList.remove('drag');
  if(ptr.size===1){const v=[...ptr.values()][0];d0={x:v.x,y:v.y,cx:cam.x,cy:cam.y}}else if(ptr.size===0){d0=null;setTimeout(()=>moved=false,0)}};
mapEl.addEventListener('pointerup',up);mapEl.addEventListener('pointercancel',up);
mapEl.addEventListener('wheel',e=>{e.preventDefault();const r=mapEl.getBoundingClientRect();cancelAnimationFrame(raf);
  zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(e.deltaY*(e.ctrlKey?.01:.0016)))},{passive:false});
$('#zin').onclick=()=>flyTo({x:cam.x,y:cam.y,w:cam.w/1.8});
$('#zout').onclick=()=>flyTo({x:cam.x,y:cam.y,w:cam.w*1.8});
['pointerdown'].forEach(ev=>$('.zoom').addEventListener(ev,e=>e.stopPropagation()));

setCam(target('bcn'));
addEventListener('resize',()=>setCam({x:cam.x,y:cam.y,w:cam.w}));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>place());
/* deep links: /map/#welcome  /map/#wedding  /map/#bonay  /map/#airport */
const deep=()=>{const h=location.hash.slice(1);if(INFO[h])show(h)};
setTimeout(deep,50);addEventListener('hashchange',deep);
