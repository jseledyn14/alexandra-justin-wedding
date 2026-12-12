const C=Math.cos(41.5*Math.PI/180),K=1000,KM=0.1112;      // map units: 1 unit = 0.001° latitude ≈ 111 m
const P=(lo,la)=>[lo*C*K,-la*K];
const NS='http://www.w3.org/2000/svg';
const $=s=>document.querySelector(s);
const svg=$('#svg'),mapEl=$('#map'),itemsEl=$('#items');
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};

/* compass rose points */
(()=>{const g=$('#pts');
 const pt=(len,w,rot)=>{const r=el('g',{transform:`rotate(${rot})`},g);
  el('path',{d:`M0 ${-len}L${-w} ${-w}L0 0Z`,fill:'#F8F2E6'},r);el('path',{d:`M0 ${-len}L${w} ${-w}L0 0Z`,fill:'#5F1D08'},r)};
 for(let i=0;i<4;i++)pt(24,5.5,45+i*90);for(let i=0;i<4;i++)pt(41,8,i*90)})();

/* ---------- views ---------- */
const VIEWS={
  bcn:  {c:[2.1275,41.3450],cn:[2.1275,41.3565],w:188,h:128,wn:124},
  bla:  {c:[2.7985,41.6760],w:98, h:70, wn:80},
  coast:{c:[2.4150,41.4850],w:700,h:470,wn:680}
};
let view='bcn',cam=null,raf;
const aspect=()=>mapEl.clientHeight/mapEl.clientWidth;
const narrow=()=>mapEl.clientWidth<560;
const target=v=>{const V=VIEWS[v],[x,y]=P(...((narrow()&&V.cn)||V.c));return{x,y,w:Math.max(narrow()?V.wn:V.w,V.h/aspect())}};
function setCam(c){cam=c;const h=c.w*aspect();svg.setAttribute('viewBox',`${c.x-c.w/2} ${c.y-h/2} ${c.w} ${h}`);place()}
function fly(v){
  view=v;applyView();
  const a={...cam},b=target(v);cancelAnimationFrame(raf);
  if(reduce){setCam(b);return}
  const t0=performance.now(),D=1300;
  // glide on a log scale for width so the zoom feels even
  const step=t=>{const k=Math.min(1,(t-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
    setCam({x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,w:Math.exp(Math.log(a.w)+(Math.log(b.w)-Math.log(a.w))*e)});
    if(k<1)raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);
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
  plane:`<path d="M0 -9L2 -2L9 2V4L2 2L1 7L4 9V10L0 9L-4 10V9L-1 7L-2 2L-9 4V2L-2 -2Z" fill="none"/>`
};
function sealPath(R){let d='',n=16;for(let i=0;i<=n*4;i++){const a=i/(n*4)*Math.PI*2,r=R+1.9*Math.cos(a*n)+.5*Math.sin(a*5+1);d+=(i?'L':'M')+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2)}return d+'Z'}
const SEAL=sealPath(16);

/* ---------- the things on the chart ---------- */
const INFO={
  welcome:{k:'September 1, 2027',n:'Welcome Party',p:'Cotton House Hotel, Gran Via de les Corts Catalanes 670, Barcelona. Time and details to come.',q:'Cotton House Hotel, Gran Via de les Corts Catalanes 670, Barcelona'},
  wedding:{k:'September 3, 2027',n:'The Wedding',p:'El Convent de Blanes sits on the Punta de Santa Anna, where the Costa Brava begins, about 70 km up the coast from Barcelona. Time and details to come.',q:'El Convent de Blanes, Passeig de Carles Faust 4, Blanes'},
  bonay:{k:'Our wedding-week hotel',n:'Casa Bonay',p:'A boutique hotel on the Gran Via in central Barcelona. Wedding-week transportation departs from and returns to this property.',q:'Casa Bonay, Gran Via de les Corts Catalanes 700, Barcelona'},
  airport:{k:'Getting here',n:'Barcelona Airport (BCN)',p:'Josep Tarradellas Barcelona-El Prat. Plan to land by the morning of Wednesday, September 1, in time for the welcome party.',q:'Josep Tarradellas Barcelona-El Prat Airport'}
};
const ITEMS=[
  // decorative first so pins sit on top
  ...[[2.058,41.388],[2.074,41.399],[2.092,41.409],[2.112,41.419,1.1],[2.131,41.427,1,1],[2.148,41.436,1.1,1]].map(([lo,la,s,w])=>({t:'hill',lon:lo,lat:la,sc:s||1,views:['bcn'],wide:w})),
  {t:'montjuic',lon:2.1650,lat:41.3640,views:['bcn'],label:'Montjuïc',ls:'r',ls2:'it'},
  {t:'sagrada',lon:2.1744,lat:41.4036,views:['bcn'],label:'Sagrada Família',ls:'r',ls2:'it',sc:.9,wide:1},
  {t:'ship',lon:2.2400,lat:41.3300,views:['bcn'],sc:.95,wide:1},
  {t:'ship',lon:2.8530,lat:41.6680,views:['bla'],sc:1.25,wide:1},
  {t:'serpent',lon:2.6100,lat:41.4150,views:['coast'],sc:1},
  {t:'ship',lon:2.3150,lat:41.5200,views:['coast'],sc:.8},
  ...[[2.718,41.664],[2.745,41.693,1.15],[2.778,41.706],[2.812,41.719,1.1],[2.838,41.730],[2.700,41.695]].map(([lo,la,s])=>({t:'hill',lon:lo,lat:la,sc:s||1,views:['bla']})),
  // names
  {t:'name',lon:2.0800,lat:41.3920,n:[2.085,41.360],views:['bcn'],label:'Barcelona',size:36},
  {t:'name',lon:2.2240,lat:41.3650,views:['bcn'],label:'Mar Mediterrània',size:14,sea:1,sp:3,it:1,wide:1},
  {t:'name',lon:2.7790,lat:41.6680,n:[2.7770,41.6580],views:['bla'],label:'Blanes',size:32},
  {t:'name',lon:2.8440,lat:41.7040,views:['bla'],label:'Lloret de Mar',size:17,wide:1},
  {t:'name',lon:2.8300,lat:41.6500,views:['bla'],label:'where the Costa Brava begins',size:21,sea:1,wide:1},
  {t:'name',lon:2.7500,lat:41.6460,views:['bla'],label:'Malgrat de Mar',size:15,wide:1},
  {t:'name',lon:2.6900,lat:41.3500,n:[2.64,41.300],views:['coast'],label:'Mar Mediterrània',size:19,sea:1,sp:5,it:1},
  {t:'name',lon:2.0500,lat:41.4250,n:[2.105,41.450],views:['coast'],label:'Barcelona',size:32},
  {t:'name',lon:2.7000,lat:41.7500,views:['coast'],label:'Blanes',size:28},
  {t:'name',lon:2.3000,lat:41.6100,views:['coast'],label:'Maresme',size:16,it:1},
  {t:'route',lon:2.49466,lat:41.53430,views:['coast'],rot:-28.0,label:'about 70 km up the coast'},
  // pins
  {t:'pin',id:'welcome',g:'event',glyph:'glass',lon:2.17132,lat:41.39141,views:['bcn','coast'],off:{bcn:[-50,34],coast:[-48,30]},noff:{bcn:[-40,30],coast:[-30,26]},nls:{coast:'r'},ls:'l',label:'Welcome Party',sub:'September 1'},
  {t:'pin',id:'bonay',g:'hotel',glyph:'hotel',lon:2.1740,lat:41.3935,views:['bcn','coast'],off:{bcn:[52,-30],coast:[50,-26]},noff:{bcn:[-6,-46],coast:[34,-22]},nls:{bcn:'l'},ls:'r',label:'Casa Bonay'},
  {t:'pin',id:'airport',g:'air',glyph:'plane',lon:2.0783,lat:41.2969,views:['bcn','coast'],off:{},ls:'r',label:'Barcelona Airport'},
  {t:'pin',id:'wedding',g:'event',glyph:'rings',lon:2.802586,lat:41.674901,views:['bla','coast'],off:{},ls:'l',label:'The Wedding',sub:'September 3'}
];

const DOM=[];
function build(){
  ITEMS.forEach(o=>{
    const [x,y]=P(o.lon,o.lat);
    const g=el('g',{class:'it'+(o.t==='pin'?' pin':''),'data-x':x,'data-y':y},itemsEl);
    const inn=el('g',{class:'in'},g);
    const rec={o,g,inn};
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
      const side=o.ls==='l'?-1:1,tx=side*(rec.R+9);
      const t=el('text',{class:'lab script',x:tx,y:o.sub?-1:5,'text-anchor':side<0?'end':'start','font-size':21},inn);t.textContent=o.label;rec.t1=t;
      if(o.sub){const s=el('text',{class:'lab serif',x:tx,y:14,'text-anchor':side<0?'end':'start','font-size':11,'letter-spacing':'.08em'},inn);s.textContent=o.sub;s.style.strokeWidth='3px';rec.t2=s}
      const open=()=>show(o.id);
      g.addEventListener('click',open);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
    }else if(o.t==='name'||o.t==='route'){
      const t=el('text',{class:'lab '+(o.t==='route'?'serif':'script')+(o.sea?' sea':''),x:0,y:0,'text-anchor':'middle','font-size':o.size||14,'pointer-events':'none'},inn);
      t.textContent=o.label;
      if(o.sp)t.setAttribute('letter-spacing',o.sp);
      if(o.it||o.t==='route'){t.setAttribute('font-style','italic');t.style.fontFamily="'Konstytucyja',Georgia,serif"}
      if(o.t==='route'){t.setAttribute('font-size',13);t.setAttribute('letter-spacing','.04em');t.setAttribute('transform',`rotate(${o.rot}) translate(0 -9)`);t.style.stroke='var(--sea)'}
      if(o.t==='name'&&!o.it)t.style.opacity=.95;
    }else{
      const sc=o.sc||1;
      const gg=el('g',{stroke:INK,'stroke-width':1.25,'stroke-linecap':'round','stroke-linejoin':'round',transform:`scale(${sc})`,'pointer-events':'none'},inn);
      gg.innerHTML=G[o.t];
      if(o.label){const t=el('text',{class:'lab '+(o.ls2==='it'?'serif':'script'),x:o.ls==='l'?-24:24,y:o.t==='sagrada'?-4:12,'text-anchor':o.ls==='l'?'end':'start','font-size':13,'font-style':'italic','letter-spacing':'.03em','pointer-events':'none'},inn);t.textContent=o.label}
    }
    DOM.push(rec);
  });
}
build();

function applyView(){
  const nw=narrow();
  DOM.forEach(r=>{
    const on=r.o.views.includes(view)&&!(nw&&r.o.wide);r.g.classList.toggle('off',!on);
    const pos=(nw&&r.o.n)?r.o.n:[r.o.lon,r.o.lat],xy=P(...pos);r.g.dataset.x=xy[0];r.g.dataset.y=xy[1];
    if(r.o.t==='pin'){const off=(nw&&r.o.noff&&r.o.noff[view])||(r.o.off&&r.o.off[view])||[0,0];
      const sd=(nw&&r.o.nls&&r.o.nls[view])||r.o.ls,sg=sd==='l'?-1:1,tx=sg*(r.R+9),an=sg<0?'end':'start';
      [r.t1,r.t2].forEach(n=>{if(n){n.setAttribute('x',tx);n.setAttribute('text-anchor',an)}});
      r.inn.style.transform=`translate(${off[0]}px,${off[1]}px)`;
      r.lead.setAttribute('x2',off[0]);r.lead.setAttribute('y2',off[1]);
      const has=off[0]||off[1];r.lead.style.display=has?'':'none';r.dot.style.display=has?'':'none';}
  });
  document.querySelectorAll('.vgroup').forEach(g=>{g.style.transition='opacity .6s';g.style.opacity=g.dataset.views.split(' ').includes(view)?1:0});
  document.querySelectorAll('.wv').forEach(w=>w.classList.toggle('on',w.dataset.v===view));
}

/* constant-size drawing: re-scale every item, redraw the scale bar */
function place(){
  const W=mapEl.clientWidth,s=cam.w/W*(W<560?.78:1);
  DOM.forEach(r=>r.g.setAttribute('transform',`translate(${r.g.dataset.x} ${r.g.dataset.y}) scale(${s})`));
  scaleBar(W);
}
function scaleBar(W){
  const sb=$('#scale'),pxPerKm=W/cam.w/KM,opts=[.5,1,2,5,10,20,50];
  let km=opts[0];for(const o of opts){if(o*pxPerKm<=120)km=o}
  const L=km*pxPerKm,h=7;sb.setAttribute('width',L+30);
  sb.innerHTML=`<g stroke="#5F1D08" stroke-width="1.1"><rect x="2" y="12" width="${L/2}" height="${h}" fill="#5F1D08"/><rect x="${2+L/2}" y="12" width="${L/2}" height="${h}" fill="#F8F2E6"/></g>
  <text x="2" y="9">0</text><text x="${2+L}" y="9" text-anchor="middle">${km} km</text>`;
}

/* ---------- card ---------- */
function show(id){
  const o=INFO[id];if(!o)return;
  $('#card').innerHTML=`<div class="k">${o.k}</div><div class="t">${o.n}</div><p>${o.p}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q)}" target="_blank" rel="noopener">Directions ↗</a>`;
  DOM.forEach(r=>{if(r.o.t==='pin')r.g.classList.toggle('sel',r.o.id===id)});
  const v=ITEMS.find(i=>i.id===id).views;if(!v.includes(view))fly(v[0]),syncSeg();
}
function syncSeg(){[...$('#seg').children].forEach(c=>c.setAttribute('aria-pressed',c.dataset.v===view))}
$('#seg').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.v===view)return;fly(b.dataset.v);syncSeg()};
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);
  DOM.forEach(r=>{if(r.o.t==='pin'&&r.o.g===b.dataset.g)r.g.classList.toggle('hide',!on)})};

setCam(target('bcn'));applyView();
addEventListener('resize',()=>{applyView();setCam(target(view))});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>place());

/* deep links: /map/#welcome  /map/#wedding  /map/#bonay  /map/#airport */
(()=>{const h=location.hash.slice(1);if(INFO[h])show(h)})();
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(INFO[h])show(h)});
