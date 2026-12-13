/* The map: one hand-drawn scene, not to scale.
   Airport at the bottom, downtown blown up in the middle, the convent "just north" at the top.
   Two compositions: 'wide' (landscape screens) and 'tall' (phones). Everything is drawn here, no map data. */
(()=>{
const CART_AR=0.8686,NS='http://www.w3.org/2000/svg',INK='#5F1D08',PAPER='#F8F2E6',SEA='#E6D6BC';
const $=s=>document.querySelector(s);
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const f=n=>Math.round(n*10)/10;
const pd=pts=>'M'+pts.map(p=>f(p[0])+' '+f(p[1])).join('L');
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};

/* ---------------- what the seals open ---------------- */
const INFO={
  welcome:{k:'September 1, 2027',n:'Welcome Party',p:'Cotton House Hotel, Gran Via de les Corts Catalanes 670. Time and details to come.',q:'Cotton House Hotel, Gran Via de les Corts Catalanes 670, Barcelona'},
  bonay:{k:'Our wedding-week hotel',n:'Casa Bonay',p:'Gran Via de les Corts Catalanes 700. Wedding-week transportation departs from and returns to this property.',q:'Casa Bonay, Gran Via de les Corts Catalanes 700, Barcelona'},
  church:{k:'September 3, 2027 · 1:30 pm',n:'The Wedding',p:'Basílica de la Puríssima Concepció, Carrer d\'Aragó 299. A short walk from Casa Bonay.',q:'Basílica de la Puríssima Concepció, Carrer d\'Aragó 299, Barcelona'},
  wedding:{k:'September 3, 2027 · after the wedding',n:'Reception',p:'El Convent de Blanes, Passeig de Carles Faust 4, Blanes. About 70 km up the coast from Barcelona. Times to come.',q:'El Convent de Blanes, Passeig de Carles Faust 4, Blanes'},
  airport:{k:'Getting here',n:'Barcelona Airport (BCN)',p:'Josep Tarradellas Barcelona-El Prat, about 25 minutes by car from the city. Plan to land by the morning of Wednesday, September 1, in time for the welcome party.',q:'Josep Tarradellas Barcelona-El Prat Airport'}
};

/* ---------------- the two compositions ---------------- */
const L={
  wide:{W:1600,H:1000,ui:1,art:1.15,ds:.95,dc:[720,500],fade:70,rough:2.2,
    coast:[[470,1090],[530,975],[592,905],[672,866],[740,850],[800,826],[862,790],[920,742],[975,690],[1030,630],[1092,556],[1160,472],[1222,398],[1262,338],[1290,292],[1308,262],[1340,248],[1380,262],[1412,252],[1430,222],[1468,190],[1530,158],[1610,118],[1720,70]],
    close:[[1800,70],[1800,1200],[470,1200]],
    airport:[330,915],airAng:-24,convent:[1366,228],palomera:[1352,318],town:[[1222,272],[1250,262],[1238,300],[1270,250],[1202,300],[1268,286],[1192,272]],
    blanesLab:[1250,300],cbLab:[1395,392],
    montjuic:[548,800],tibi:[330,272],hills:[[205,335,1],[470,215,1.05],[565,185,.9],[130,450,.85],[1010,215,1],[1090,180,1.1],[1170,250,.85],[1280,178,.95]],
    pines:[[1328,206],[1402,206],[1310,232],[1420,234],[515,790],[598,792],[1150,300],[1120,325],[262,360]],
    roadA:[[360,872],[400,820],[440,770],[480,735]],roadA_lab:.05,
    roadB:[[1000,520],[1070,470],[1140,410],[1206,352],[1255,302],[1298,264],[1338,242]],
    city:{c:[730,480],rx:360,ry:300,step:42,ang:45,name:[380,480],nameRot:-90,v:{church:[600,360,150],sagrada:[880,330,175],welcome:[580,650,150],bonay:[880,620,138]}},
    ship:[1150,820],serpent:[1410,585],compass:[1470,850],sea:[1240,700],maresme:[1085,292],bcn:[418,548],
    sides:{airport:-1,welcome:-1,church:-1,bonay:1,wedding:-1},
    sag:[255,-240],pgTop:-430,pgName:'Passeig de Gràcia',gvOff:'26%',
    title:[46,40,1],titleAt:[40,40],cart:[30,20,330],comp:[1440,830,240],
    mounts:[[200,300,6,1],[420,230,5,.9],[600,170,4,.85],[860,200,4,.85],[1050,230,3,.8],[150,470,4,.85],[260,760,3,.8]]},
  tall:{W:1000,H:1880,top:120,ui:1.6,art:1.3,ds:1,dc:[480,930],fade:46,rough:3,B:.75,
    coast:[[1120,150],[1000,190],[930,240],[890,280],[930,300],[975,330],[965,372],[915,392],[895,440],[908,505],[930,600],[942,700],[936,800],[906,905],[846,1005],[758,1105],[660,1195],[562,1262],[468,1310],[376,1372],[286,1460],[198,1568],[120,1696],[56,1880]],
    close:[[56,1980],[1220,1980],[1220,150]],
    airport:[100,1600],airAng:-52,convent:[872,330],palomera:[965,478],town:[[700,262],[742,250],[728,300],[780,282],[668,300],[762,322],[700,338]],
    blanesLab:[800,420],cbLab:null,
    montjuic:[300,1290],tibi:[205,410],hills:[[80,320,1],[330,300,1.05],[470,370,.85],[60,500,.85],[540,240,.8]],
    pines:[[850,300],[960,300],[840,352],[245,1280],[358,1282],[610,330]],
    roadA:[[112,1540],[118,1440],[160,1350],[225,1285]],roadA_lab:0,
    roadB:[[790,700],[840,620],[862,540],[866,470],[882,392]],
    city:{c:[470,960],rx:430,ry:410,step:50,ang:45,name:[62,1085],nameRot:-90,v:{church:[290,820,235],sagrada:[650,720,215],welcome:[280,1195,235],bonay:[630,1170,220]}},
    ship:[690,1490],serpent:[880,1230],compass:[840,1680],sea:[600,1790],maresme:null,bcn:null,
    sides:{airport:1,welcome:-1,church:-1,bonay:1,wedding:-1},
    sag:[300,-250],pgTop:-210,pgName:'Pg. de Gràcia',gvOff:'22%',gvDy:30,
    title:[30,40,1.2],titleAt:[40,150],cart:[30,125,380],comp:[800,1640,300],
    mounts:[[640,330,5,.9],[520,520,3,.8],[95,640,4,.85]]}
};

/* ---------------- glyphs, drawn upright around (0,0) with the base at y=0 ---------------- */
const G={
  hill:`<path d="M-26 0C-19 -18 -9 -26 0 -26C10 -26 19 -17 26 0" fill="${PAPER}"/><path d="M-3 -21L1 0M5 -20L10 0M12 -12L16 0M-10 -14L-8 0" fill="none"/>`,
  tibi:`<path d="M-30 0C-22 -20 -10 -28 0 -28C12 -28 22 -19 30 0" fill="${PAPER}"/><path d="M-4 -24L0 0M6 -22L11 0M14 -12L18 0M-12 -15L-9 0" fill="none"/><path d="M-5 -28V-36L0 -42L5 -36V-28M0 -42V-50M-3 -47H3" fill="${PAPER}"/>`,
  montjuic:`<path d="M-46 0C-34 -20 -16 -30 0 -30C18 -30 34 -19 46 0" fill="${PAPER}"/><path d="M-6 -26L-2 0M6 -25L11 0M18 -16L22 0M-18 -18L-15 0M30 -8L32 0" fill="none"/><path d="M-12 -30V-42H-8V-38H-4V-42H4V-38H8V-42H12V-30" fill="${PAPER}"/><path d="M-2 -30V-34H2V-30" fill="none"/>`,
  sagrada:`<path d="M-26 0H26M-21 0V-14L-18 -26L-15 -14V0M-12 0V-22L-9 -38L-6 -22V0M-3 0V-30L0 -50L3 -30V0M6 0V-22L9 -38L12 -22V0M15 0V-14L18 -26L21 -14V0" fill="${PAPER}"/><path d="M0 -50V-56M-2.4 -53H2.4M-9 -38V-42M9 -38V-42M-18 -26V-29M18 -26V-29" fill="none"/><path d="M-26 0V-8H26V0" fill="${PAPER}"/>`,
  cotton:`<path d="M-30 0V-34H30V0Z" fill="${PAPER}"/><path d="M-33 -34L-26 -44H26L33 -34Z" fill="${PAPER}"/><path d="M-8 -44V-51H8V-44" fill="${PAPER}"/><path d="M0 -51V-62L10 -58.5L0 -55" fill="none"/><path d="M-4 0V-7Q0 -12 4 -7V0" fill="none"/><path d="M-24 -28V-22M-14 -28V-22M14 -28V-22M24 -28V-22M-24 -16V-10M-14 -16V-10M14 -16V-10M24 -16V-10M-30 -34H30" fill="none"/>`,
  bonay:`<path d="M-20 0V-58H20V0Z" fill="${PAPER}"/><path d="M-20 -58q3.5 -7 7 0q3.5 -8 7 0q3 -6 6 0q3.5 -8 7 0q3.5 -7 7 0q3 -6 6 0" fill="${PAPER}"/><path d="M-22 -46H22M-22 -35H22M-22 -24H22M-22 -13H22" fill="none"/><path d="M-13 -52V-48M-4 -52V-48M5 -52V-48M14 -52V-48M-13 -41V-37M-4 -41V-37M5 -41V-37M14 -41V-37M-13 -30V-26M-4 -30V-26M5 -30V-26M14 -30V-26M-13 -19V-15M-4 -19V-15M5 -19V-15M14 -19V-15" fill="none"/><path d="M-10 0V-6Q-7 -9 -4 -6V0M4 0V-6Q7 -9 10 -6V0" fill="none"/>`,
  church:`<path d="M-34 0V-26L-16 -40L2 -26V0Z" fill="${PAPER}"/><circle cx="-16" cy="-27" r="5" fill="${PAPER}"/><path d="M-16 -32V-22M-21 -27H-11" fill="none"/><path d="M-27 0V-10Q-25 -14 -23 -10V0M-9 0V-10Q-7 -14 -5 -10V0" fill="none"/><path d="M5 0V-52H21V0Z" fill="${PAPER}"/><path d="M5 -52L13 -76L21 -52Z" fill="${PAPER}"/><path d="M13 -76V-84M10 -81H16M9 -44V-36Q13 -40 17 -36V-44Z" fill="none"/><path d="M9 0V-8Q13 -12 17 -8V0" fill="none"/>`,
  convent:`<path d="M-50 0V-20H26V0Z" fill="${PAPER}"/><path d="M-53 -20L-46 -28H22L29 -20Z" fill="${PAPER}"/><path d="M-44 0V-9Q-41 -14 -38 -9V0M-32 0V-9Q-29 -14 -26 -9V0M-20 0V-9Q-17 -14 -14 -9V0M-8 0V-9Q-5 -14 -2 -9V0M4 0V-9Q7 -14 10 -9V0M16 0V-9Q19 -14 22 -9V0" fill="none"/><path d="M26 0V-44H40V0Z" fill="${PAPER}"/><path d="M26 -44Q33 -56 40 -44Z" fill="${PAPER}"/><path d="M33 -53V-61M30 -58H36M30 -38V-31Q33 -34 36 -31V-38Z" fill="none"/>`,
  cypress:`<path d="M0 0Q-5 -14 0 -30Q5 -14 0 0Z" fill="${PAPER}"/>`,
  pine:`<path d="M0 0V-9" fill="none"/><path d="M-12 -9Q-12 -20 0 -21Q12 -20 12 -9Q6 -6 0 -8Q-6 -6 -12 -9Z" fill="${PAPER}"/>`,
  house:`<path d="M-7 0V-9L0 -15L7 -9V0Z" fill="${PAPER}"/><path d="M-2 0V-4H2V0" fill="none"/>`,
  rock:`<path d="M-26 4Q-22 -14 -6 -18Q10 -18 16 -8Q22 -2 26 4Z" fill="${PAPER}"/><path d="M-6 -14L-2 2M6 -14L9 2" fill="none"/><path d="M-36 10q4 -4 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0" fill="none" opacity=".7"/>`,
  ship:`<path d="M0 6V-30M-13 6V-21M13 6V-18" fill="none"/><path d="M-2 -28Q-20 -19 -16 -4L-2 -4Z" fill="${PAPER}"/><path d="M2 -28Q20 -19 16 -4L2 -4Z" fill="${PAPER}"/><path d="M-14 -19Q-26 -13 -23 -4L-14 -4Z" fill="${PAPER}"/><path d="M14 -16Q24 -11 22 -4L14 -4Z" fill="${PAPER}"/><path d="M0 -30L9 -27L0 -24" fill="${INK}"/><path d="M-28 3Q-22 16 0 16Q22 16 28 3Z" fill="${PAPER}"/><path d="M-36 21q4 -4.5 8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0t8 0" fill="none" opacity=".7"/>`,
  serpent:`<path d="M-46 9Q-40 -10 -34 9Q-28 -10 -22 9Q-16 -10 -10 9" fill="none"/><path d="M-10 9Q-3 9 2 0Q6 -10 13 -11Q22 -11 23 -4L16 -2L23 1Q18 7 11 5" fill="${PAPER}"/><circle cx="12" cy="-6" r="1.4" fill="${INK}"/><path d="M-48 17q4 -4.5 8 0t8 0t8 0t8 0t8 0t8 0t8 0" fill="none" opacity=".7"/>`,
  plane:`<path d="M0 -11L2.4 -2.4L11 2.4V5L2.4 2.4L1.2 8.5L5 11V12L0 11L-5 12V11L-1.2 8.5L-2.4 2.4L-11 5V2.4L-2.4 -2.4Z" fill="${PAPER}"/>`
};
const PINGLYPH={
  glass:`<path d="M-5 -7H5Q5 1 0 2Q-5 1 -5 -7ZM0 2V8M-4 8H4" fill="none"/>`,
  rings:`<circle cx="-4.5" cy="0" r="6.5" fill="none"/><circle cx="4.5" cy="0" r="6.5" fill="none"/>`,
  hotel:`<path d="M-7 7V-1L0 -8L7 -1V7ZM-2.5 7V1H2.5V7" fill="none"/>`,
  church:`<path d="M-6 8V-1L0 -6L6 -1V8ZM0 -6V-12M-2.4 -9.5H2.4M-2 8V3H2V8" fill="none"/>`,
  plane:`<path d="M0 -9L2 -2L9 2V4L2 2L1 7L4 9V10L0 9L-4 10V9L-1 7L-2 2L-9 4V2L-2 -2Z" fill="none"/>`
};
function sealPath(R){let d='',n=16;for(let i=0;i<=n*4;i++){const a=i/(n*4)*Math.PI*2,r=R+1.9*Math.cos(a*n)+.5*Math.sin(a*5+1);d+=(i?'L':'M')+(r*Math.cos(a)).toFixed(2)+' '+(r*Math.sin(a)).toFixed(2)}return d+'Z'}
const SEAL=sealPath(16);

/* ---------------- curve helpers ---------------- */
function catmull(pts,step=6){
  const out=[];
  for(let i=0;i<pts.length-1;i++){
    const p0=pts[Math.max(i-1,0)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(i+2,pts.length-1)];
    const n=Math.max(2,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/step));
    for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;
      out.push([0,1].map(j=>.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}
  }
  out.push(pts[pts.length-1]);return out;
}
function normals(pts){return pts.map((p,i)=>{const a=pts[Math.max(i-1,0)],b=pts[Math.min(i+1,pts.length-1)],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;return[-dy/m,dx/m]})}
function wobble(pts,amp){const N=normals(pts);let s=0;return pts.map((p,i)=>{if(i)s+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);
  const d=amp*(.55*Math.sin(s/23+1.3)+.3*Math.sin(s/9.7+.4)+.15*Math.sin(s/4.1+2.2));return[p[0]+N[i][0]*d,p[1]+N[i][1]*d]})}
function offset(pts,N,d){return pts.map((p,i)=>[p[0]+N[i][0]*d,p[1]+N[i][1]*d])}
function inside(pt,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function distTo(pt,pts){let m=1e9;for(let i=0;i<pts.length;i+=3){const d=Math.hypot(pt[0]-pts[i][0],pt[1]-pts[i][1]);if(d<m)m=d}return m}

/* ---------------- draw ---------------- */
let cur=null,sel=null;const host=$('#chart');
function draw(){
  const key=host.clientWidth<760?'tall':'wide';if(key===cur)return;cur=key;seed=7;
  const S=L[key],{W,H,ui,art}=S;host.innerHTML='';host.dataset.layout=key;
  const T0=S.top||0,svg=el('svg',{viewBox:`0 ${T0} ${W} ${H-T0}`,role:'img','aria-label':'Hand-drawn map: the airport, downtown Barcelona with the welcome party, hotel and church, and El Convent de Blanes up the coast'},host);
  const defs=el('defs',{},svg);
  defs.innerHTML=`
   <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${S.rough}" xChannelSelector="R" yChannelSelector="G"/></filter>
   <filter id="feather" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${S.fade*.55}"/></filter>
   <mask id="fadeM" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect x="${S.fade}" y="${S.fade+T0}" width="${W-2*S.fade}" height="${H-2*S.fade-T0}" fill="#fff" filter="url(#feather)"/></mask>
   <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V7" stroke="${INK}" stroke-width=".8" opacity=".22"/></pattern>`;

  const art_=el('g',{mask:'url(#fadeM)'},svg);
  // sea
  const coast=wobble(catmull(S.coast,5),3.2);
  const seaPoly=coast.concat(S.close);
  const clip=el('clipPath',{id:'seaClip'},defs);el('path',{d:pd(seaPoly)+'Z'},clip);
  el('path',{d:pd(seaPoly)+'Z',fill:SEA,opacity:.75},art_);
  // sea side of the coast, for the water-lines
  let N=normals(coast);const mid=Math.floor(coast.length/2),probe=[coast[mid][0]+N[mid][0]*25,coast[mid][1]+N[mid][1]*25];
  if(!inside(probe,seaPoly))N=N.map(n=>[-n[0],-n[1]]);
  const ink=el('g',{filter:'url(#rough)',stroke:INK,'stroke-linecap':'round','stroke-linejoin':'round',fill:'none'},art_);
  const water=el('g',{'clip-path':'url(#seaClip)'},ink);
  (()=>{let h='';const st=1;
    for(let i=0;i<coast.length;i+=st){const p=coast[i],n=N[i],L=(7+5*Math.sin(i*.29)+4*Math.sin(i*.07)+3*rnd())*ui;
      h+=`M${f(p[0]+n[0]*2)} ${f(p[1]+n[1]*2)}L${f(p[0]+n[0]*L)} ${f(p[1]+n[1]*L)}`}
    el('path',{d:h,'stroke-width':.8*ui,opacity:.7},water);
    el('path',{d:pd(offset(coast,N,30*ui)),'stroke-width':.7*ui,opacity:.22,'stroke-dasharray':'1 6'},water);})();
  // little waves
  let wv='';for(let y=60;y<H;y+=78*ui)for(let x=60+((y/78)%2)*60;x<W;x+=140*ui){
    const p=[x+(rnd()-.5)*40*ui,y+(rnd()-.5)*20*ui];if(!inside(p,seaPoly)||distTo(p,coast)<70*ui)continue;
    const w=(10+rnd()*5)*ui;wv+=`M${f(p[0]-w)} ${f(p[1])}q${f(w*.5)} ${f(-w*.55)} ${f(w)} 0t${f(w)} 0`;}
  el('path',{d:wv,'stroke-width':1.1*ui,opacity:.45},ink);
  // the coastline itself, a heavy and a light pass
  const shade=el('g',{opacity:.12},art_);el('path',{d:pd(offset(coast,N,-7*ui)),stroke:'#B98A5E','stroke-width':16*ui,fill:'none'},shade);
  el('path',{d:pd(coast),'stroke-width':3*ui},ink);
  el('path',{d:pd(offset(coast,N,-3.5*ui)),'stroke-width':.8*ui,opacity:.45},ink);

  const put=(g,x,y,s=1,p=ink,extra={})=>{const e=el('g',Object.assign({transform:`translate(${f(x)} ${f(y)}) scale(${f(s*100)/100})`,'stroke-width':1.75*ui/s},extra),p);e.innerHTML=G[g];return e};
  const text=(t,x,y,size,cls,p,a={})=>{const e=el('text',Object.assign({x:f(x),y:f(y),'font-size':f(size),class:'lab '+cls},a),p);e.textContent=t;return e};
  const words=el('g',{},art_);

  // hinterland: hills, Tibidabo, Montjuïc, pines

  // roads, drawn as dotted ink
  const roadA=catmull(S.roadA,6),roadB=catmull(S.roadB,6);
  el('path',{d:pd(roadA),'stroke-width':2.2*ui,'stroke-dasharray':`.1 ${8*ui}`},ink);
  el('path',{d:pd(roadB),'stroke-width':2.2*ui,'stroke-dasharray':`.1 ${8*ui}`},ink);
  const rp=el('path',{id:'rB',d:pd(roadB),fill:'none'},defs),ra=el('path',{id:'rA',d:pd(key==='tall'?roadA.slice().reverse():roadA),fill:'none'},defs);
  
  

  // the airport: one small runway under its seal
  (()=>{const [x,y]=S.airport,g=el('g',{transform:`translate(${x} ${y}) rotate(${S.airAng}) scale(${art*.55})`,'stroke-width':1.6*ui/(art*.55)},ink);
    g.innerHTML=`<path d="M-80 -6H80V6H-80Z" fill="${PAPER}"/><path d="M-70 0H70" stroke-dasharray="6 7" opacity=".7"/>`;})();

  // Blanes: the town, Sa Palomera, the convent with its cypresses
  const [cx,cy]=S.convent;
  // venues are inked from photographs, like the Sagrada drawing
  const pics=el('g',{},art_);
  if(!defs.querySelector('#halo'))defs.insertAdjacentHTML('beforeend','<filter id="halo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>');
  const halo=(x,cy,w,h)=>el('ellipse',{cx:f(x),cy:f(cy),rx:f(w*.55),ry:f(h*.55),fill:'#F4ECDD',opacity:.92,filter:'url(#halo)'},pics);
  const inkImg=(file,ar,x,base,h,id)=>{const w=h*ar;halo(x,base-h/2,w,h);el('image',{href:'/map/'+file+'.png',x:f(x-w/2),y:f(base-h),width:f(w),height:f(h),class:'bld','data-id':id},pics);return h};
  const convH=inkImg('convent',560/500,cx-20*art,cy+10*art,140*art,'wedding');
  text('Blanes',S.blanesLab[0],S.blanesLab[1],34*ui,'script',words,{'text-anchor':'middle'});

  // the sea's furniture
  if(S.bcn)text('Barcelona',S.bcn[0],S.bcn[1],60*ui,'script',words,{'text-anchor':'end'});

  /* ---------- engraved mountains (after C. Inselin's map of Catalonia, c. 1700) ---------- */
  (()=>{const mt=(x,y,s)=>{const w=11*s,h=15*s,gm=el('g',{transform:`translate(${f(x)} ${f(y)})`,'stroke-width':.9*ui},ink);
      // a rounded sugar-loaf peak, lit from the left, its right flank hatched across like the engraving
      let hatch='';for(let k=1;k<7;k++){const yy=-h+k*h/7.2,xx=w*Math.sqrt(k/7)*.92;hatch+=`M${f(xx*.15)} ${f(yy+1)}L${f(xx)} ${f(yy+1)}`}
      gm.innerHTML=`<path d="M${f(-w)} 0C${f(-w*.75)} ${f(-h*.45)} ${f(-w*.35)} ${f(-h)} 0 ${f(-h)}C${f(w*.35)} ${f(-h)} ${f(w*.75)} ${f(-h*.45)} ${f(w)} 0" fill="${PAPER}"/><path d="${hatch}" opacity=".85"/><path d="M${f(w*.6)} 1q${f(w*.6)} 1 ${f(w*1.1)} -1" opacity=".55"/>`};
    (S.mounts||[]).forEach(([x,y,n,sc])=>{for(let k=0;k<n;k++){const dx=(k%3-1)*20*sc*ui+(rnd()-.5)*8*ui,dy=Math.floor(k/3)*16*sc*ui+(k%2)*6*ui;mt(x+dx,y+dy,(.9+rnd()*.35)*sc*ui*.95)}});
  })();
  /* ---------- Barcelona: a faded Eixample grid under the three city venues ---------- */
  const C=S.city,B=1.35*ui*(S.B||1);
  (()=>{const [gx,gy]=C.c,step=C.step,blk=step*113.3/133.3,ch=blk*.14,ang=C.ang*Math.PI/180,co=Math.cos(ang),si=Math.sin(ang);
    // fade toward the edge of the district
    const gid='cityfade',rg=el('radialGradient',{id:gid,cx:'50%',cy:'50%',r:'50%'},defs);
    el('stop',{offset:'0','stop-color':'#fff','stop-opacity':1},rg);el('stop',{offset:'.7','stop-color':'#fff','stop-opacity':.85},rg);el('stop',{offset:'1','stop-color':'#fff','stop-opacity':.25},rg);
    const mk=el('mask',{id:'cityMask',maskUnits:'userSpaceOnUse',x:gx-C.rx*1.3,y:gy-C.ry*1.4,width:2.6*C.rx,height:2.8*C.ry},defs);
    const EIX=[[-0.5, 0.3041], [-0.3901, 0.413], [-0.1313, 0.4149], [-0.1987, 0.3415], [-0.1855, 0.2135], [-0.1737, 0.2038], [-0.1028, 0.2103], [-0.0518, 0.1468], [-0.0148, 0.1451], [0.0644, 0.0853], [0.1115, 0.1295], [0.1382, 0.1029], [0.1474, 0.1025], [0.2415, 0.1974], [0.2724, 0.171], [0.3304, 0.2216], [0.3456, 0.2133], [0.349, 0.2254], [0.318, 0.2472], [0.3314, 0.2531], [0.3868, 0.1747], [0.3835, 0.1604], [0.3722, 0.1657], [0.3578, 0.1521], [0.3645, 0.1288], [0.398, 0.1041], [0.4177, 0.1172], [0.425, 0.11], [0.4155, 0.0919], [0.4628, 0.0238], [0.4797, 0.0172], [0.5, 0.0314], [0.4706, 0.0002], [0.4909, -0.023], [0.437, -0.0757], [0.4792, -0.1255], [0.3895, -0.2166], [0.2396, -0.1702], [0.2145, -0.2032], [0.2922, -0.2814], [0.2059, -0.3684], [0.1728, -0.3363], [0.0938, -0.4149], [-0.1188, -0.2021], [-0.0731, -0.1519], [-0.1328, -0.0898], [-0.1541, -0.1013], [-0.2563, 0.0004], [-0.4611, 0.0696], [-0.4705, 0.0788], [-0.4935, 0.1903], [-0.5, 0.3041]];
    const shp=EIX.map(([a,b])=>[gx-C.rx*.05+a*C.rx*2.5,gy+b*C.ry*2.75]);
    el('path',{d:pd(shp)+'Z',fill:`url(#${gid})`},mk);
    // only on land: everything except the sea
    const lc=el('clipPath',{id:'landClip'},defs);el('path',{d:`M-5000 -5000H6000V6000H-5000Z`+pd(seaPoly)+'Z','clip-rule':'evenodd'},lc);
    // the Diagonal runs across the grid at about 25 degrees to the blocks
    const dA=(C.ang-25)*Math.PI/180,dn=[-Math.sin(dA),Math.cos(dA)];
    let d='';const N=Math.ceil(Math.max(C.rx,C.ry)*1.6/step);
    for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){
      const u=i*step,v=j*step,cx=gx+u*co-v*si,cy=gy+u*si+v*co;
      if(((cx-gx)/C.rx)**2+((cy-gy)/C.ry)**2>1.5)continue;
      if(Math.abs((cx-gx-C.rx*.12)*dn[0]+(cy-gy+C.ry*.18)*dn[1])<step*.62)continue;
      const h=blk/2,q=[[-h+ch,-h],[h-ch,-h],[h,-h+ch],[h,h-ch],[h-ch,h],[-h+ch,h],[-h,h-ch],[-h,-h+ch]].map(([x,y])=>[gx+(u+x)*co-(v+y)*si,gy+(u+x)*si+(v+y)*co]);
      d+=pd(q)+'Z';}
    const gg=el('g',{'clip-path':'url(#landClip)'},art_);art_.insertBefore(gg,ink);
    el('path',{d,fill:'none',stroke:INK,'stroke-width':1.1*ui,opacity:.36,mask:'url(#cityMask)'},gg);
    const nm=text('Barcelona',C.name[0],C.name[1],32*ui,'script',words,{'text-anchor':'middle',opacity:.9});
    if(C.nameRot)nm.setAttribute('transform',`rotate(${C.nameRot} ${C.name[0]} ${C.name[1]})`);
  })();
  // 5. the map's title
  // the title cartouche and the compass rose, inked from old engravings
  (()=>{const [x,y,w]=S.cart;el('image',{href:'/map/cartouche.png',x:f(x),y:f(y),width:f(w),height:f(w*CART_AR)},svg);
    const [cx2,cy2,cw]=S.comp;el('image',{href:'/map/compass.png',x:f(cx2-cw/2),y:f(cy2-cw/2),width:f(cw),height:f(cw),opacity:.92},pics);})();
  // the Sagrada Família and the three venues, inked from old drawings and photographs
  const [sx,sy,shh]=C.v.sagrada;
  halo(sx,sy-shh/2,shh*607/555,shh);
  el('image',{href:'/map/sagrada-oval.png',x:f(sx-shh*607/555/2),y:f(sy-shh),width:f(shh*607/555),height:f(shh)},pics);
  text('Sagrada Família',sx,sy+22*ui,15*ui,'serif it',words,{'text-anchor':'middle'});
  const FILES={welcome:['cotton',440/721],bonay:['bonay',480/483],church:['church',460/582]},V={};
  for(const id in FILES){const [x,y,h]=C.v[id];inkImg(FILES[id][0],FILES[id][1],x,y,h,id);V[id]={at:[x,y],h}}
  const wd=V.welcome.at,bd=V.bonay.at,cd=V.church.at;

  /* ---------- seals ---------- */
  const R0=16*ui*1.3,seals=el('g',{},svg);
  const PINS=[
    {id:'airport',g:'air',glyph:'plane',at:[S.airport[0],S.airport[1]-40*art],label:'The Airport',sub:''},
    {id:'welcome',g:'event',glyph:'glass',at:[wd[0],wd[1]-V.welcome.h-R0+2],label:'Welcome Party',sub:'Sept 1'},
    {id:'bonay',g:'hotel',glyph:'hotel',at:[bd[0],bd[1]-V.bonay.h-R0+2],label:'Casa Bonay',sub:''},
    {id:'church',g:'event',glyph:'church',at:[cd[0],cd[1]-V.church.h-R0+2],label:'The Wedding',sub:'Sept 3 · 1:30 pm'},
    {id:'wedding',g:'event',glyph:'rings',at:[cx,cy-convH-R0+2],label:'Reception',sub:'Sept 3'}
  ];
  PINS.forEach(o=>{
    const ev=o.g==='event',g=el('g',{class:'pin','data-id':o.id,tabindex:0,role:'button','aria-label':o.label,transform:`translate(${f(o.at[0])} ${f(o.at[1])})`},seals);
    const k=R0/16,inn=el('g',{transform:`scale(${f(k*100)/100})`},g);
    el('circle',{r:24,fill:'transparent'},inn);
    if(ev)el('circle',{class:'ring',r:17,fill:'none',stroke:INK,'stroke-width':1.3},inn);
    el('circle',{class:'halo',r:22,fill:'none',stroke:INK,'stroke-width':1,'stroke-dasharray':'3 3'},inn);
    const s=el('g',{class:'seal'},inn);
    if(ev){el('path',{d:SEAL,fill:INK,stroke:INK,'stroke-width':.6},s);el('circle',{r:12,fill:'none',stroke:PAPER,'stroke-width':.8,opacity:.7},s);
      el('g',{stroke:PAPER,'stroke-width':1.5,'stroke-linecap':'round','stroke-linejoin':'round'},s).innerHTML=PINGLYPH[o.glyph]}
    else{el('circle',{r:14,fill:PAPER,stroke:INK,'stroke-width':1.7},s);el('circle',{r:10.7,fill:'none',stroke:INK,'stroke-width':.7,opacity:.55},s);
      el('g',{stroke:INK,'stroke-width':1.4,'stroke-linecap':'round','stroke-linejoin':'round',transform:'scale(.8)'},s).innerHTML=PINGLYPH[o.glyph]}
    const sd=S.sides[o.id],tg=el('g',{class:'ptag'},g),box=el('rect',{rx:f(6*ui),ry:f(6*ui)},tg);
    const t1=text(o.label,0,0,24*ui,'tagtx',tg,{'text-anchor':'middle'}),t2=o.sub?text(o.sub,0,0,12.5*ui,'tagsub',tg,{'text-anchor':'middle','letter-spacing':f(.8*ui)}):null;
    const w1=t1.getComputedTextLength(),w2=t2?t2.getComputedTextLength():0,padX=12*ui,w=Math.max(w1,w2)+2*padX,h=(t2?54:38)*ui;
    const x0=sd<0?-(R0+8*ui)-w:R0+8*ui,y0=-h/2;
    box.setAttribute('x',f(x0));box.setAttribute('y',f(y0));box.setAttribute('width',f(w));box.setAttribute('height',f(h));
    t1.setAttribute('x',f(x0+w/2));t1.setAttribute('y',f(y0+(t2?27:26)*ui));
    if(t2){t2.setAttribute('x',f(x0+w/2));t2.setAttribute('y',f(y0+45*ui))}
    const open=()=>show(o.id);g.addEventListener('click',open);
    g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
  });
  svg.querySelectorAll('.bld').forEach(b=>{b.style.cursor='pointer';b.addEventListener('click',()=>show(b.dataset.id))});

  if(sel)mark(sel);
}

/* ---------------- the card ---------------- */
const card=$('#card');
function mark(id){host.querySelectorAll('.pin').forEach(p=>p.classList.toggle('sel',p.dataset.id===id))}
function show(id){
  const o=INFO[id];if(!o)return;sel=id;mark(id);
  card.innerHTML=`<button class="x" aria-label="Close">×</button><div class="k">${o.k}</div><div class="t">${o.n}</div><p>${o.p}</p><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.q)}" target="_blank" rel="noopener">Directions ↗</a>`;
  card.classList.add('on');card.querySelector('.x').onclick=()=>{card.classList.remove('on');sel=null;mark(null)};
  if(cur==='tall')card.scrollIntoView({behavior:'smooth',block:'nearest'});
}
draw();addEventListener('resize',draw);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{cur=null;draw()});
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{});
const deep=()=>{const h=location.hash.slice(1);if(INFO[h])show(h)};deep();addEventListener('hashchange',deep);
window.__map={show,draw};
})();
