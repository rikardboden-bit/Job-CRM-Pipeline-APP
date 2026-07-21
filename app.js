/* ============================================================
   Brand Studio — app.js  (Vanilla JS)
   Ett visuellt beslutsverktyg för varumärkesutveckling.
   All data sparas i webbläsarens LocalStorage.
   ------------------------------------------------------------
   Innehåll:
     1.  Konstanter (kategorier, status, kriterier, typsnitt ...)
     2.  State + lagring + seed-data
     3.  Hjälpfunktioner
     4.  Logotyprendering (SVG)
     5.  Merchandise-rendering (SVG)
     6.  Router / navigation
     7.  Vyer (dashboard, namn, slogans, logostudio, merch, jämför, boards, inställningar)
     8.  Modaler (namn, detaljbetyg, slogan, logoeditor)
     9.  Import / export
     10. Init
   ============================================================ */
'use strict';

/* ============================================================
   1. KONSTANTER
   ============================================================ */
const CATEGORIES = ['Beskrivande','Abstrakt','Lekfullt','Premium','Svenskt','Internationellt','Förkortning','Annat'];
const STATUSES   = ['Nytt','Under utvärdering','Finalist','Bortvalt','Vinnare'];
const STATUS_CLASS = {
  'Nytt':'status-nytt','Under utvärdering':'status-utvardering','Finalist':'status-finalist',
  'Bortvalt':'status-bortvalt','Vinnare':'status-vinnare'
};
const TONES     = ['Professionell','Modern','Lekfull','Premium','Pålitlig','Innovativ','Enkel','Djärv'];
const LANGUAGES = ['Svenska','Engelska','Övrigt'];

// Detaljbetygskriterier (1–10)
const CRITERIA = [
  ['memorability','Minnesvärdhet'],
  ['pronunciation','Uttal'],
  ['spelling','Stavning'],
  ['clarity','Tydlighet'],
  ['uniqueness','Unikhet'],
  ['international','Internationell användbarhet'],
  ['visual','Visuell potential'],
  ['domain','Domänpotential'],
  ['relevance','Relevans för verksamheten'],
  ['gut','Personlig magkänsla'],
];

// Typografiska riktningar (Google Fonts med systemreserver)
const FONTS = [
  { id:'Inter',            label:'Inter — Modern sans serif',      stack:"'Inter', system-ui, sans-serif" },
  { id:'Poppins',          label:'Poppins — Geometrisk sans',      stack:"'Poppins', system-ui, sans-serif" },
  { id:'Montserrat',       label:'Montserrat — Geometrisk bold',   stack:"'Montserrat', system-ui, sans-serif" },
  { id:'Playfair Display', label:'Playfair — Klassisk serif',      stack:"'Playfair Display', Georgia, serif" },
  { id:'Manrope',          label:'Manrope — Elegant premium',      stack:"'Manrope', system-ui, sans-serif" },
  { id:'Oswald',           label:'Oswald — Kraftig industriell',   stack:"'Oswald', 'Arial Narrow', sans-serif" },
  { id:'Fredoka',          label:'Fredoka — Lekfull & rundad',     stack:"'Fredoka', 'Comic Sans MS', sans-serif" },
  { id:'Space Mono',       label:'Space Mono — Monospace / tech',  stack:"'Space Mono', ui-monospace, monospace" },
];
const fontStack = id => (FONTS.find(f => f.id === id) || FONTS[0]).stack;

// Logotypvarianter (presets)
const LOGO_VARIANTS = [
  ['wordmark','Endast ordmärke'],
  ['monogram','Monogram / initialer'],
  ['symbol','Symbol + företagsnamn'],
  ['badge','Badge / emblem'],
  ['minimal','Minimalistisk'],
  ['tech','Modern tech'],
  ['premium','Premium'],
  ['playful','Lekfull'],
];
const SYMBOL_SHAPES = [
  ['none','Ingen'],['circle','Cirkel'],['ring','Ring'],['square','Kvadrat'],['rounded','Rundad kvadrat'],
  ['triangle','Triangel'],['hexagon','Hexagon'],['diamond','Diamant'],['bars','Staplar'],['spark','Gnista'],['dot','Prick-grid']
];

// Merchandise-produkter
const PRODUCTS = [
  ['tshirt-front','T-shirt, fram'],['tshirt-back','T-shirt, rygg'],
  ['hoodie-front','Hoodie, fram'],['hoodie-back','Hoodie, rygg'],
  ['cap','Keps'],['tote','Tygkasse'],['mug','Mugg'],
  ['jacket','Jacka / arbetskläder'],['sticker','Klistermärke'],
  ['sign','Skylt'],['card','Visitkort'],
];
const PLACEMENTS = [
  ['center-chest','Centrerat på bröstet'],['left-chest','Litet på vänster bröst'],
  ['back-large','Stort ryggtryck'],['sleeve','På ärmen'],
  ['cap-front','Centrerat på kepsen'],['badge-small','Litet diskret märke'],
  ['monogram','Endast monogram'],['name-slogan','Namn + slogan'],
];

const LOGO_VB = '0 0 400 220';           // viewBox för alla logotyper
const STORAGE_KEY = 'brandStudio.v1';

/* ============================================================
   2. STATE + LAGRING + SEED
   ============================================================ */
let state = null;

// Grundmall för ett namnobjekt
function blankName() {
  return {
    id: uid('n'), name:'', abbreviation:'', background:'', category:'Annat',
    rating:0, useAuto:false,
    detail: Object.fromEntries(CRITERIA.map(([k]) => [k,0])),
    comment:'', status:'Nytt', favorite:false, createdAt: nowISO(),
    pros:[], cons:[], selectedLogoId:null, selectedSloganId:null,
  };
}

// Seed-data från den bifogade listan (uthyrnings-/kapitalallokeringsbolag)
function seedData() {
  const biz = 'Uthyrning och kapitalallokering — hyr ut prylar/förråd och allokerar kapital.';
  const mk = (o) => Object.assign(blankName(), o);
  const names = [
    mk({ name:'Hyresbolaget AB', abbreviation:'HB AB', category:'Beskrivande', status:'Under utvärdering',
         background:'Beskrivande och tydligt. Kort form "bolaget".', favorite:true,
         detail:d(8,7,8,9,4,6,6,5,9,7) }),
    mk({ name:'Källarbolaget AB', abbreviation:'KB AB', category:'Beskrivande', status:'Under utvärdering',
         background:'Anspelar på källarförråd. Kort form KB AB.', detail:d(7,7,7,7,5,5,6,5,7,6) }),
    mk({ name:'Hyrverket', abbreviation:'HV', category:'Svenskt', status:'Finalist',
         background:'Uthyrning och kapitalallokering. "Verket" ger tyngd och trygghet.', favorite:true,
         detail:d(8,9,8,7,7,5,8,7,8,8) }),
    mk({ name:'Hyrpryl AB', abbreviation:'HP', category:'Lekfullt', status:'Under utvärdering',
         background:'Lekfullt och konkret — hyr en pryl.', detail:d(8,8,7,8,6,4,6,6,8,7) }),
    mk({ name:'Källarförrådet AB', abbreviation:'KF', category:'Beskrivande', status:'Nytt',
         background:'Mycket beskrivande, kopplat till förvaring.', detail:d(6,6,6,8,4,3,5,5,7,5) }),
    mk({ name:'Källarinvesteringar AB', abbreviation:'KI', category:'Beskrivande', status:'Nytt',
         background:'Betonar kapitalallokering/investering.', detail:d(5,6,6,7,5,4,5,5,8,5) }),
    mk({ name:'Sällanköpsprylar AB', abbreviation:'SKP', category:'Beskrivande', status:'Bortvalt',
         background:'Långt och svårt att uttala, men mycket beskrivande.', detail:d(3,3,4,6,6,2,4,4,7,3) }),
    mk({ name:'Epirent AB', abbreviation:'EPI', category:'Internationellt', status:'Finalist',
         background:'Abstrakt och internationellt gångbart. "rent" = hyra.', favorite:true,
         detail:d(8,8,6,6,8,9,8,8,7,8) }),
    mk({ name:'Rent & Return AB', abbreviation:'R&R', category:'Internationellt', status:'Finalist',
         background:'Engelskt, beskriver hela flödet: hyr och lämna tillbaka.', favorite:true,
         detail:d(8,8,7,8,7,9,8,7,8,8) }),
    mk({ name:'Hyrboden AB', abbreviation:'HB', category:'Svenskt', status:'Under utvärdering',
         background:'"Boden" — den lilla butiken/förrådet man hyr av.', detail:d(8,8,8,7,6,4,7,6,8,7) }),
    mk({ name:'Prylboden AB', abbreviation:'PB', category:'Lekfullt', status:'Nytt',
         background:'Lekfullt, folkligt — prylarnas bod.', detail:d(7,8,8,7,6,4,6,6,7,7) }),
  ];
  // Sätt sammanvägt betyg = avrundat snitt som utgångspunkt
  names.forEach(n => { n.rating = Math.round(avgDetail(n.detail)) || 0; n.useAuto = true; });

  // Några exempel-slogans
  const slogans = [
    slg('Hyr smart. Äg mindre.',           [names[2].id, names[8].id], 'Svenska', 'Modern',        8, true),
    slg('Rent it. Return it. Repeat.',      [names[8].id],             'Engelska','Innovativ',     7, false),
    slg('Kapital som jobbar — prylar som rullar.', [names[0].id],      'Svenska', 'Professionell', 6, false),
    slg('Allt du behöver, bara när du behöver det.', [names[3].id],    'Svenska', 'Enkel',         7, true),
  ];

  // Ett par logotyper för finalister
  const logos = [
    mkLogo(names[2].id, 'symbol',  { name:'Hyrverket',    abbreviation:'HV', slogan:'Hyr smart. Äg mindre.', font:'Oswald', primary:'#0f766e', secondary:'#f59e0b', symbolShape:'hexagon', textTransform:'uppercase' }, 8, true, true),
    mkLogo(names[8].id, 'wordmark',{ name:'Rent & Return',abbreviation:'R&R',slogan:'Rent it. Return it.', font:'Montserrat', primary:'#4338ca', secondary:'#22d3ee', symbolShape:'none', textTransform:'none' }, 8, true, true),
    mkLogo(names[7].id, 'monogram',{ name:'Epirent',      abbreviation:'EPI',slogan:'', font:'Poppins', primary:'#5b5bf6', secondary:'#a78bfa', symbolShape:'rounded', textTransform:'uppercase' }, 7, false, true),
  ];
  // Koppla vald logotyp/slogan till namn
  names[2].selectedLogoId = logos[0].id; names[2].selectedSloganId = slogans[0].id;
  names[8].selectedLogoId = logos[1].id; names[8].selectedSloganId = slogans[1].id;
  names[7].selectedLogoId = logos[2].id;

  return { names, slogans, logos, merch:[], settings:{ theme:'light', primaryMetric:'auto' }, meta:{ business: biz } };

  // lokala hjälpare för seed
  function d(...vals){ return Object.fromEntries(CRITERIA.map(([k],i)=>[k,vals[i]])); }
  function slg(text, nameIds, language, tone, rating, fav){
    return { id:uid('s'), text, nameIds, language, tone, rating, comment:'', favorite:!!fav, status:'Under utvärdering', createdAt:nowISO() };
  }
}

function mkLogo(nameId, variant, cfgOverride, rating=0, favorite=false, selected=false){
  return {
    id: uid('l'), nameId, variant, rating, favorite, selected, createdAt: nowISO(),
    config: Object.assign(defaultLogoConfig(variant), cfgOverride),
  };
}

function defaultLogoConfig(variant='symbol') {
  const base = {
    name:'', abbreviation:'', slogan:'', font:'Inter',
    fontSize:44, fontWeight:800, letterSpacing:0, textTransform:'none',
    primary:'#5b5bf6', secondary:'#a78bfa', bg:'#ffffff',
    layout:'horizontal', symbolPosition:'left', symbolShape:'circle',
    border:false, borderRadius:18,
  };
  const presets = {
    wordmark: { symbolShape:'none', fontWeight:800 },
    monogram: { symbolShape:'rounded', fontWeight:800, textTransform:'uppercase' },
    symbol:   { symbolShape:'circle' },
    badge:    { symbolShape:'ring', border:true, textTransform:'uppercase', letterSpacing:2, fontSize:34, layout:'vertical', symbolPosition:'top' },
    minimal:  { symbolShape:'none', font:'Manrope', fontWeight:600, letterSpacing:1 },
    tech:     { symbolShape:'bars', font:'Space Mono', primary:'#0ea5e9', secondary:'#22d3ee', fontWeight:700 },
    premium:  { symbolShape:'diamond', font:'Playfair Display', primary:'#1f2937', secondary:'#b08d57', fontWeight:600, letterSpacing:1 },
    playful:  { symbolShape:'spark', font:'Fredoka', primary:'#f97316', secondary:'#facc15', fontWeight:600 },
  };
  return Object.assign(base, presets[variant] || {});
}

/* ---- persistens ---- */
function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch(e){ toast('Kunde inte spara (lagring full?)','bad'); } }
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) { state = JSON.parse(raw); migrate(); return; }
  } catch(e){ console.warn('Kunde inte läsa lagring', e); }
  state = seedData(); save();
}
function migrate(){
  // Säkerställ att alla fält finns (framtidssäkring)
  state.names   = state.names   || [];
  state.slogans = state.slogans || [];
  state.logos   = state.logos   || [];
  state.merch   = state.merch   || [];
  state.settings= state.settings|| { theme:'light', primaryMetric:'auto' };
  state.names.forEach(n => {
    const b = blankName();
    for (const k in b) if (!(k in n)) n[k] = b[k];
    if (!n.detail) n.detail = b.detail;
    CRITERIA.forEach(([k]) => { if (n.detail[k] == null) n.detail[k] = 0; });
  });
}

/* ============================================================
   3. HJÄLPFUNKTIONER
   ============================================================ */
let _idc = 0;
function uid(p='id'){ _idc++; return p + '_' + _idc.toString(36) + Math.abs(hashStr(p + _idc + JSON.stringify(state?.names?.length||0))).toString(36).slice(0,4); }
function hashStr(s){ let h=0; for (let i=0;i<s.length;i++){ h=(h<<5)-h+s.charCodeAt(i); h|=0; } return h; }
function nowISO(){ return new Date().toISOString(); }
function fmtDate(iso){ if(!iso) return '—'; const d=new Date(iso); return d.toLocaleDateString('sv-SE',{year:'numeric',month:'short',day:'numeric'}); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function $(sel, root=document){ return root.querySelector(sel); }
function $all(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }
function clamp(n,min,max){ return Math.max(min, Math.min(max, n)); }

function avgDetail(detail){
  const vals = CRITERIA.map(([k]) => Number(detail[k])||0).filter(v => v>0);
  if (!vals.length) return 0;
  return vals.reduce((a,b)=>a+b,0)/vals.length;
}
// Huvudbetyg enligt användarens val (manuellt helhetsbetyg vs auto-snitt)
function mainRating(n){
  const auto = avgDetail(n.detail);
  if (n.useAuto) return auto ? Math.round(auto*10)/10 : (n.rating||0);
  return n.rating || 0;
}
function ratingClass(v){ return v>=8 ? 'hi' : v>=5 ? 'mid' : v>0 ? 'lo' : ''; }

function nameById(id){ return state.names.find(n=>n.id===id); }
function logoById(id){ return state.logos.find(l=>l.id===id); }
function sloganById(id){ return state.slogans.find(s=>s.id===id); }
function logosFor(nameId){ return state.logos.filter(l=>l.nameId===nameId); }
function slogansFor(nameId){ return state.slogans.filter(s=>(s.nameIds||[]).includes(nameId)); }
function selectedLogo(n){ return n.selectedLogoId ? logoById(n.selectedLogoId) : (logosFor(n.id)[0]||null); }

/* ---- Toaster ---- */
function toast(msg, kind='') {
  const host = $('#toastHost');
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(()=>{ el.style.opacity='0'; el.style.transform='translateX(20px)'; setTimeout(()=>el.remove(),250); }, 2600);
}

/* ---- Betygsstjärnor ---- */
// Interaktiv 1–10 stjärnrad (utan halva) — kompakt
function starInput(value, dataAttr='data-rate'){
  let h = `<div class="stars" ${dataAttr}="">`;
  for (let i=1;i<=10;i++){
    h += `<span class="s ${i<=value?'fill':''}" data-val="${i}" title="${i}/10">★</span>`;
  }
  h += `</div>`;
  return h;
}
// Läsvy: numerisk pill + 5 proportionella stjärnor
function starDisplay(value){
  const v = Math.round(value*10)/10;
  const five = value/2; // 0..5
  let stars='';
  for (let i=1;i<=5;i++){ stars += `<span class="s ${five>=i-0.25?'fill':''}">★</span>`; }
  return `<span class="rating-num ${ratingClass(v)}">${v||'–'}</span> <span class="stars readonly" style="font-size:13px">${stars}</span>`;
}
// Kompakt betygsprofil (10 staplar)
function profileBars(detail){
  const bars = CRITERIA.map(([k]) => {
    const v = Number(detail[k])||0;
    return `<div class="bar" style="height:${Math.max(2,v/10*22)}px" title="${v}"></div>`;
  }).join('');
  return `<div class="profile">${bars}</div>`;
}

/* ============================================================
   4. LOGOTYPRENDERING (SVG)
   ============================================================ */
// Grovt uppskattad textbredd (för centrering utan mätning). Generös för att undvika klippning.
function estWidth(text, size, font, spacing){
  // Oswald är smalt; Playfair/Space Mono bredare. Övriga ~0.62 (versaler är breda).
  const factor = /Oswald/.test(font) ? 0.56 : /Playfair|Space/.test(font) ? 0.66 : 0.62;
  return text.length * size * factor + Math.max(0,(text.length-1))*spacing;
}
// Krymper fontstorleken så texten får plats inom maxW
function fitFontSize(text, maxW, size, font, spacing){
  const w = estWidth(text, size, font, spacing);
  if (w <= maxW) return size;
  return Math.max(12, size * (maxW / w));
}
function applyCase(text, mode){
  if (mode==='uppercase') return text.toUpperCase();
  if (mode==='lowercase') return text.toLowerCase();
  return text;
}

// Ritar en geometrisk symbol centrerad i (cx,cy) med "radie" r
function drawSymbol(shape, cx, cy, r, primary, secondary){
  const p = primary, s = secondary;
  switch(shape){
    case 'none': return '';
    case 'circle': return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${p}"/><circle cx="${cx}" cy="${cy}" r="${r*0.42}" fill="${s}"/>`;
    case 'ring':   return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p}" stroke-width="${r*0.22}"/><circle cx="${cx}" cy="${cy}" r="${r*0.4}" fill="${s}"/>`;
    case 'square': return `<rect x="${cx-r}" y="${cy-r}" width="${r*2}" height="${r*2}" fill="${p}"/><rect x="${cx-r*0.4}" y="${cy-r*0.4}" width="${r*0.8}" height="${r*0.8}" fill="${s}"/>`;
    case 'rounded':return `<rect x="${cx-r}" y="${cy-r}" width="${r*2}" height="${r*2}" rx="${r*0.32}" fill="${p}"/><rect x="${cx-r*0.42}" y="${cy-r*0.42}" width="${r*0.84}" height="${r*0.84}" rx="${r*0.18}" fill="${s}"/>`;
    case 'triangle':{ const h=r*1.7; return `<polygon points="${cx},${cy-h*0.6} ${cx+r},${cy+h*0.4} ${cx-r},${cy+h*0.4}" fill="${p}"/><polygon points="${cx},${cy-h*0.18} ${cx+r*0.42},${cy+h*0.4} ${cx-r*0.42},${cy+h*0.4}" fill="${s}"/>`; }
    case 'hexagon':{ let pts=[]; for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);pts.push(`${(cx+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)}`);} let pts2=[]; for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);pts2.push(`${(cx+r*0.45*Math.cos(a)).toFixed(1)},${(cy+r*0.45*Math.sin(a)).toFixed(1)}`);} return `<polygon points="${pts.join(' ')}" fill="${p}"/><polygon points="${pts2.join(' ')}" fill="${s}"/>`; }
    case 'diamond':return `<polygon points="${cx},${cy-r} ${cx+r},${cy} ${cx},${cy+r} ${cx-r},${cy}" fill="${p}"/><polygon points="${cx},${cy-r*0.42} ${cx+r*0.42},${cy} ${cx},${cy+r*0.42} ${cx-r*0.42},${cy}" fill="${s}"/>`;
    case 'bars':   return `<rect x="${cx-r}" y="${cy-r*0.2}" width="${r*0.5}" height="${r*1.2}" rx="2" fill="${p}"/><rect x="${cx-r*0.28}" y="${cy-r*0.8}" width="${r*0.5}" height="${r*1.8}" rx="2" fill="${s}"/><rect x="${cx+r*0.44}" y="${cy-r*0.5}" width="${r*0.5}" height="${r*1.5}" rx="2" fill="${p}"/>`;
    case 'spark':  { const a=[]; for(let i=0;i<4;i++){const ang=Math.PI/2*i; a.push(`M ${cx} ${cy} L ${(cx+Math.cos(ang-0.35)*r).toFixed(1)} ${(cy+Math.sin(ang-0.35)*r).toFixed(1)} L ${(cx+Math.cos(ang)*r*1.35).toFixed(1)} ${(cy+Math.sin(ang)*r*1.35).toFixed(1)} L ${(cx+Math.cos(ang+0.35)*r).toFixed(1)} ${(cy+Math.sin(ang+0.35)*r).toFixed(1)} Z`);} return `<path d="${a.join(' ')}" fill="${p}"/><circle cx="${cx}" cy="${cy}" r="${r*0.3}" fill="${s}"/>`; }
    case 'dot':    { let g=''; for(let i=0;i<3;i++)for(let j=0;j<3;j++){ const on=(i+j)%2===0; g+=`<circle cx="${cx-r*0.7+i*r*0.7}" cy="${cy-r*0.7+j*r*0.7}" r="${r*0.2}" fill="${on?p:s}"/>`; } return g; }
    default: return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${p}"/>`;
  }
}

// Kärnan: returnerar inre SVG-markup (utan <svg>-tagg) för viewBox LOGO_VB (400x220)
function logoInner(cfg, { transparentBg=false } = {}) {
  const W=400, H=220;
  const name = applyCase(cfg.name || 'Namn', cfg.textTransform);
  const slogan = cfg.slogan ? applyCase(cfg.slogan, cfg.textTransform==='uppercase'?'none':cfg.textTransform) : '';
  const abbr = (cfg.abbreviation || (cfg.name||'AB').replace(/[^A-Za-zÅÄÖåäö]/g,'').slice(0,3) || 'AB');
  const fs = clamp(Number(cfg.fontSize)||44, 14, 90);
  const fw = cfg.fontWeight || 800;
  const ls = Number(cfg.letterSpacing)||0;
  const font = fontStack(cfg.font);
  const p = cfg.primary, s = cfg.secondary;
  const hasSymbol = cfg.symbolShape && cfg.symbolShape !== 'none';
  let out = '';

  // Bakgrund + ev. kant/rundning
  if (!transparentBg) {
    const rx = cfg.border ? clamp(cfg.borderRadius,0,60) : 0;
    out += `<rect x="1" y="1" width="${W-2}" height="${H-2}" rx="${rx}" fill="${cfg.bg}"${cfg.border?` stroke="${p}" stroke-width="2"`:''}/>`;
  } else if (cfg.border) {
    out += `<rect x="2" y="2" width="${W-4}" height="${H-4}" rx="${clamp(cfg.borderRadius,0,60)}" fill="none" stroke="${p}" stroke-width="2"/>`;
  }

  const textEl = (x,y,str,size,weight,anchor,fill,letter) =>
    `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" letter-spacing="${letter}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="middle">${esc(str)}</text>`;

  // ---- MONOGRAM: stor symbol med initialer ----
  if (cfg.variant === 'monogram') {
    const r = 60, cx = W/2, cy = 88;
    out += drawSymbolForMonogram(cfg.symbolShape==='none'?'rounded':cfg.symbolShape, cx, cy, r, p, s);
    const abbrFs = fitFontSize(abbr, r*1.5, r*0.9, cfg.font, ls);
    out += textEl(cx, cy+2, abbr, abbrFs, fw, 'middle', pickInk(p), ls);
    const nameFs = fitFontSize(name, W-40, clamp(fs*0.5,14,30), cfg.font, ls);
    out += textEl(cx, 178, name, nameFs, 700, 'middle', pickInk(cfg.bg), ls);
    if (slogan) out += textEl(cx, 202, slogan, fitFontSize(slogan, W-40, 12, cfg.font, 0), 500, 'middle', pickInk(cfg.bg,0.6), ls*0.5);
    return out;
  }

  // ---- BADGE: vertikal, symbol topp, text under ----
  if (cfg.layout === 'vertical' || cfg.variant === 'badge') {
    const cx = W/2;
    let cy = 74;
    if (hasSymbol) { out += drawSymbol(cfg.symbolShape, cx, cy, 42, p, s); }
    const nameY = hasSymbol ? 150 : 100;
    const nameFs = fitFontSize(name, W-44, clamp(fs,14,54), cfg.font, ls);
    out += textEl(cx, nameY, name, nameFs, fw, 'middle', p, ls);
    if (slogan) out += textEl(cx, nameY+30, slogan, fitFontSize(slogan, W-44, clamp(fs*0.32,11,16), cfg.font, ls*0.6), 500, 'middle', pickInk(cfg.bg,0.65), ls*0.6);
    return out;
  }

  // ---- HORISONTELL: symbol vänster/höger + textblock ----
  const gap = 22;
  const symR = 40;
  const margin = 24;
  const availW = W - margin*2 - (hasSymbol ? symR*2 + gap : 0);
  // Krymp namnet (och ev. slogan) så det får plats
  const fsFit = fitFontSize(name, availW, fs, cfg.font, ls);
  const sloFs = slogan ? fitFontSize(slogan, availW, clamp(fsFit*0.34,11,17), cfg.font, ls*0.5) : 0;
  const textW = Math.max(estWidth(name, fsFit, cfg.font, ls), slogan?estWidth(slogan, sloFs, cfg.font, ls*0.5):0);
  const symW = hasSymbol ? symR*2 : 0;
  const total = symW + (hasSymbol?gap:0) + textW;
  let startX = clamp((W-total)/2, 20, W-20);
  const cy = H/2;
  const symLeft = cfg.symbolPosition !== 'right';

  let textX;
  if (hasSymbol && symLeft) {
    out += drawSymbol(cfg.symbolShape, startX+symR, cy, symR, p, s);
    textX = startX + symW + gap;
  } else if (hasSymbol && !symLeft) {
    out += drawSymbol(cfg.symbolShape, startX+textW+gap+symR, cy, symR, p, s);
    textX = startX;
  } else {
    textX = (W - textW)/2;
  }
  const nameY = slogan ? cy-9 : cy;
  out += textEl(textX, nameY, name, fsFit, fw, 'start', p, ls);
  if (slogan) out += textEl(textX, cy + fsFit*0.42, slogan, sloFs, 500, 'start', pickInk(cfg.bg,0.6), ls*0.5);
  return out;
}

function drawSymbolForMonogram(shape, cx, cy, r, p, s){
  // Fylld form som bakgrund för initialer
  switch(shape){
    case 'circle': return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${p}"/>`;
    case 'ring':   return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p}" stroke-width="6"/>`;
    case 'square': return `<rect x="${cx-r}" y="${cy-r}" width="${r*2}" height="${r*2}" fill="${p}"/>`;
    case 'diamond':return `<polygon points="${cx},${cy-r*1.25} ${cx+r*1.25},${cy} ${cx},${cy+r*1.25} ${cx-r*1.25},${cy}" fill="${p}"/>`;
    case 'hexagon':{ let pts=[]; for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);pts.push(`${(cx+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)}`);} return `<polygon points="${pts.join(' ')}" fill="${p}"/>`; }
    default:       return `<rect x="${cx-r}" y="${cy-r}" width="${r*2}" height="${r*2}" rx="${r*0.32}" fill="${p}"/>`;
  }
}

// Väljer läsbar textfärg mot en bakgrund
function pickInk(bg, alpha=1){
  const c = hexToRgb(bg);
  if (!c) return alpha<1?'#5b6478':'#111827';
  const lum = (0.299*c.r + 0.587*c.g + 0.114*c.b)/255;
  const dark = lum < 0.55;
  return dark ? (alpha<1?'rgba(255,255,255,'+alpha+')':'#ffffff') : (alpha<1?'rgba(20,24,35,'+alpha+')':'#141823');
}
function hexToRgb(hex){
  if (!hex) return null; hex = hex.replace('#','');
  if (hex.length===3) hex = hex.split('').map(c=>c+c).join('');
  if (hex.length!==6) return null;
  return { r:parseInt(hex.slice(0,2),16), g:parseInt(hex.slice(2,4),16), b:parseInt(hex.slice(4,6),16) };
}

// Full <svg> för en logotyp
function logoSVG(cfg, opts={}){
  return `<svg viewBox="${LOGO_VB}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(cfg.name||'Logotyp')}">${logoInner(cfg,opts)}</svg>`;
}
// Från ett logo-objekt
function renderLogo(logo, opts={}){ return logoSVG(logo.config, opts); }

/* ============================================================
   5. MERCHANDISE-RENDERING (SVG)
   ============================================================ */
// Returnerar placeringsruta {x,y,w,h,dark} på produkten
function placementBox(product, placement, garmentDark){
  // standardvärden i produktens koordinatsystem (0..300 bred, 0..320 hög ungefär)
  const boxes = {
    'center-chest': {x:98,y:110,w:104,h:60},
    'left-chest':   {x:176,y:104,w:48,h:30},
    'back-large':   {x:80,y:110,w:140,h:90},
    'sleeve':       {x:30,y:120,w:40,h:26},
    'cap-front':    {x:95,y:120,w:110,h:60},
    'badge-small':  {x:130,y:150,w:44,h:28},
    'monogram':     {x:128,y:120,w:44,h:44},
    'name-slogan':  {x:80,y:120,w:140,h:70},
  };
  return Object.assign({dark:garmentDark}, boxes[placement] || boxes['center-chest']);
}

// Bäddar in en logotyp i en placeringsruta (transparent bakgrund).
// Skalar 400x220-logotypen in i rutan med egen "meet"-beräkning (deterministiskt,
// oberoende av webbläsarens hantering av nästlade <svg>-element).
function embedLogo(cfg, box){
  const inner = logoInner(cfg, { transparentBg:true });
  const s = Math.min(box.w/400, box.h/220);
  const cw = 400*s, ch = 220*s;
  const tx = box.x + (box.w - cw)/2;
  const ty = box.y + (box.h - ch)/2;
  return `<g transform="translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${s.toFixed(4)})"><g clip-path="none">${inner}</g></g>`;
}

// Produkt-silhuetter (enkel, snygg CSS/SVG-mockup)
function productShape(product, color){
  const stroke = 'rgba(0,0,0,.14)';
  const sw = 2;
  switch(product){
    case 'tshirt-front':
    case 'tshirt-back':
      return `<path d="M95 40 L60 60 L40 100 L62 118 L78 100 L78 280 L222 280 L222 100 L238 118 L260 100 L240 60 L205 40 C195 62 105 62 95 40 Z" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
    case 'hoodie-front':
      return `<path d="M95 42 L58 62 L36 104 L60 124 L78 104 L78 285 L222 285 L222 104 L240 124 L264 104 L242 62 L205 42 C196 66 104 66 95 42 Z" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>
              <path d="M110 42 C120 78 180 78 190 42 C185 70 170 88 150 88 C130 88 115 70 110 42Z" fill="rgba(0,0,0,.10)"/>
              <line x1="130" y1="150" x2="130" y2="230" stroke="rgba(0,0,0,.14)" stroke-width="3"/>
              <line x1="170" y1="150" x2="170" y2="230" stroke="rgba(0,0,0,.14)" stroke-width="3"/>`;
    case 'hoodie-back':
      return `<path d="M95 42 L58 62 L36 104 L60 124 L78 104 L78 285 L222 285 L222 104 L240 124 L264 104 L242 62 L205 42 C196 66 104 66 95 42 Z" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>
              <path d="M108 40 C120 66 180 66 192 40 L200 52 C185 76 115 76 100 52 Z" fill="rgba(0,0,0,.12)"/>`;
    case 'jacket':
      return `<path d="M95 42 L58 64 L40 108 L62 126 L80 108 L80 288 L220 288 L220 108 L238 126 L260 108 L242 64 L205 42 L150 60 Z" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>
              <line x1="150" y1="60" x2="150" y2="288" stroke="rgba(0,0,0,.22)" stroke-width="2"/>
              <rect x="120" y="180" width="26" height="14" rx="3" fill="rgba(0,0,0,.10)"/>`;
    case 'cap':
      return `<path d="M55 165 C55 95 245 95 245 165 Z" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>
              <path d="M50 168 C120 150 180 150 250 168 C258 182 250 196 150 196 C90 196 46 184 50 168 Z" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>
              <path d="M150 96 C150 96 205 100 235 150 L150 150 Z" fill="rgba(255,255,255,.06)"/>`;
    case 'tote':
      return `<rect x="80" y="90" width="140" height="180" rx="6" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>
              <path d="M110 92 C110 55 145 55 145 92" fill="none" stroke="${color}" stroke-width="9"/>
              <path d="M155 92 C155 55 190 55 190 92" fill="none" stroke="${color}" stroke-width="9"/>`;
    case 'mug':
      return `<rect x="80" y="110" width="120" height="130" rx="12" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>
              <path d="M200 135 C245 135 245 210 200 210" fill="none" stroke="${color}" stroke-width="14"/>
              <ellipse cx="140" cy="110" rx="60" ry="12" fill="rgba(255,255,255,.15)" stroke="${stroke}"/>`;
    case 'sticker':
      return `<rect x="70" y="80" width="160" height="160" rx="26" fill="${color}" stroke="rgba(0,0,0,.12)" stroke-width="3"/>
              <rect x="70" y="80" width="160" height="160" rx="26" fill="none" stroke="#fff" stroke-width="6" stroke-opacity=".6"/>`;
    case 'sign':
      return `<rect x="50" y="90" width="200" height="130" rx="10" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>
              <circle cx="66" cy="106" r="4" fill="rgba(0,0,0,.2)"/><circle cx="234" cy="106" r="4" fill="rgba(0,0,0,.2)"/>`;
    case 'card':
      return `<rect x="55" y="115" width="190" height="110" rx="10" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
    default:
      return `<rect x="70" y="90" width="160" height="160" rx="10" fill="${color}" stroke="${stroke}" stroke-width="${sw}"/>`;
  }
}

// Full merch-mockup SVG
function renderMerch(product, garmentColor, logoCfg, placement, logoScale=1){
  const c = hexToRgb(garmentColor) || {r:255,g:255,b:255};
  const dark = (0.299*c.r+0.587*c.g+0.114*c.b)/255 < 0.5;
  let box = placementBox(product, placement, dark);
  // skala loggan
  const cx = box.x + box.w/2, cy = box.y + box.h/2;
  box = { ...box, w: box.w*logoScale, h: box.h*logoScale, x: cx - (box.w*logoScale)/2, y: cy - (box.h*logoScale)/2 };
  // för merch: transparent bakgrund men lägg vit/mörk platta bara om border finns? Nej — visa direkt mot tyg.
  const emb = embedLogo(logoCfg, box);
  return `<svg viewBox="0 0 300 320" xmlns="http://www.w3.org/2000/svg">
    <rect width="300" height="320" fill="var(--merch-bg,transparent)"/>
    ${productShape(product, garmentColor)}
    ${emb}
  </svg>`;
}

/* ============================================================
   6. ROUTER / NAVIGATION
   ============================================================ */
const VIEWS = {
  dashboard: renderDashboard, names: renderNames, slogans: renderSlogans,
  logos: renderLogos, merch: renderMerch_view, compare: renderCompare,
  boards: renderBoards, settings: renderSettings,
};
const VIEW_TITLES = {
  dashboard:'Dashboard', names:'Namn', slogans:'Slogans', logos:'Logotypstudio',
  merch:'Merch Studio', compare:'Jämför', boards:'Brand boards', settings:'Inställningar'
};
let currentView = 'dashboard';

function navigate(view){
  if (!VIEWS[view]) view = 'dashboard';
  currentView = view;
  $all('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view===view));
  $('#mbTitle').textContent = VIEW_TITLES[view];
  document.body.classList.remove('nav-open');
  const root = $('#view-root');
  root.innerHTML = VIEWS[view]();
  window.scrollTo(0,0);
  // post-render hooks (per vy)
  if (view==='logos') afterLogos();
  if (view==='merch') afterMerch();
  location.hash = view;
}

/* ============================================================
   7A. VY: DASHBOARD
   ============================================================ */
function renderDashboard(){
  const names = state.names;
  const rated = names.filter(n => mainRating(n)>0);
  const finalists = names.filter(n => n.status==='Finalist' || n.status==='Vinnare');
  const favs = names.filter(n => n.favorite);
  const winner = names.find(n => n.status==='Vinnare');
  const avg = rated.length ? (rated.reduce((a,n)=>a+mainRating(n),0)/rated.length) : 0;
  const noRating = names.filter(n => mainRating(n)===0);
  const top5 = [...names].sort((a,b)=>mainRating(b)-mainRating(a)).slice(0,5);
  const latest = [...names].sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')).slice(0,5);
  const highest = top5[0];

  const stat = (k,v,sub,ic) => `<div class="stat"><div class="ic">${ic}</div><div class="k">${k}</div><div class="v">${v}</div>${sub?`<div class="sub">${sub}</div>`:''}</div>`;

  return `
  <div class="page-head">
    <div><h1>Dashboard</h1><p>${esc(state.meta?.business||'Översikt över ditt varumärkesarbete.')}</p></div>
    <div class="page-actions">
      <button class="btn primary" onclick="openNameModal()">＋ Nytt namn</button>
    </div>
  </div>

  ${winner ? `<div class="winner-banner"><span style="font-size:30px">🏆</span><div><div class="k" style="font-size:12px;font-weight:700;opacity:.8">Aktuell vinnare</div><div class="big">${esc(winner.name)}</div></div></div>` : ''}

  <div class="stat-grid">
    ${stat('Totalt antal namn', names.length, '', '✱')}
    ${stat('Finalister', finalists.length, '', '★')}
    ${stat('Favoriter', favs.length, '', '❤')}
    ${stat('Snittbetyg', avg?avg.toFixed(1):'–', rated.length+' betygsatta', '📊')}
    ${stat('Slogans', state.slogans.length, '', '❝')}
    ${stat('Logotypkoncept', state.logos.length, '', '◆')}
    ${stat('Saknar betyg', noRating.length, '', '⚠')}
    ${stat('Högst betyg', highest&&mainRating(highest)?mainRating(highest).toFixed(1):'–', highest?esc(highest.name):'', '⬆')}
  </div>

  <div class="dash-cols">
    <div class="card pad">
      <div class="section-title">🏅 Topp 5 — högst betygsatta</div>
      ${top5.filter(n=>mainRating(n)>0).length ? top5.filter(n=>mainRating(n)>0).map((n,i)=>`
        <div class="rank-row">
          <div class="rank-num">${i+1}</div>
          <div class="rank-name">${esc(n.name)}<small>${esc(n.abbreviation||'')} · ${esc(n.category)}</small></div>
          <div>${starDisplay(mainRating(n))}</div>
          <button class="btn small ghost" onclick="openNameModal('${n.id}')">Öppna</button>
        </div>`).join('') : `<p class="muted">Inga betygsatta namn ännu.</p>`}
    </div>
    <div class="card pad">
      <div class="section-title">🕑 Senast tillagda</div>
      ${latest.map(n=>`
        <div class="rank-row">
          <div class="rank-name">${esc(n.name)}<small>${fmtDate(n.createdAt)}</small></div>
          <span class="badge ${STATUS_CLASS[n.status]}">${esc(n.status)}</span>
        </div>`).join('')}
      ${noRating.length?`<div class="divider"></div><div class="section-title">⚠ Saknar betyg (${noRating.length})</div>
        ${noRating.slice(0,5).map(n=>`<div class="rank-row"><div class="rank-name">${esc(n.name)}</div><button class="btn small ghost" onclick="openDetailModal('${n.id}')">Betygsätt</button></div>`).join('')}`:''}
    </div>
  </div>`;
}

/* ============================================================
   7B. VY: NAMN  (tabell + kort, filter, sortering)
   ============================================================ */
const nameFilters = { q:'', sort:'rating-desc', cat:'', status:'', minRating:0, favOnly:false, finalOnly:false, view:'table', selected:new Set() };

function filteredNames(){
  let list = [...state.names];
  const f = nameFilters;
  if (f.q){ const q=f.q.toLowerCase(); list = list.filter(n =>
    (n.name||'').toLowerCase().includes(q) || (n.abbreviation||'').toLowerCase().includes(q) || (n.comment||'').toLowerCase().includes(q)); }
  if (f.cat) list = list.filter(n => n.category===f.cat);
  if (f.status) list = list.filter(n => n.status===f.status);
  if (f.favOnly) list = list.filter(n => n.favorite);
  if (f.finalOnly) list = list.filter(n => n.status==='Finalist'||n.status==='Vinnare');
  if (f.minRating>0) list = list.filter(n => mainRating(n) >= f.minRating);
  const sorters = {
    'rating-desc':(a,b)=>mainRating(b)-mainRating(a),
    'rating-asc': (a,b)=>mainRating(a)-mainRating(b),
    'alpha':      (a,b)=>(a.name||'').localeCompare(b.name||'','sv'),
    'newest':     (a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''),
    'status':     (a,b)=>STATUSES.indexOf(a.status)-STATUSES.indexOf(b.status),
  };
  list.sort(sorters[f.sort]||sorters['rating-desc']);
  return list;
}

function renderNames(){
  const f = nameFilters;
  const list = filteredNames();
  return `
  <div class="page-head">
    <div><h1>Namn</h1><p>Samla, betygsätt och jämför alla namnförslag.</p></div>
    <div class="page-actions">
      <button class="btn" onclick="startCompareFromSelection()">⇄ Jämför valda (<span id="selCount">${f.selected.size}</span>)</button>
      <button class="btn primary" onclick="openNameModal()">＋ Nytt namn</button>
    </div>
  </div>

  <!-- Snabbregistrering -->
  <div class="card pad" style="margin-bottom:16px">
    <div class="row" style="gap:10px">
      <input class="input" id="qName" placeholder="Företagsnamn…" style="flex:2;min-width:160px">
      <input class="input" id="qAbbr" placeholder="Förkortning" style="flex:1;min-width:110px">
      <div style="display:flex;flex-direction:column;gap:4px">
        <span class="hint">Betyg</span>${starInput(0,'data-quickrate')}
      </div>
      <button class="btn primary" onclick="quickAddName()">Lägg till</button>
    </div>
  </div>

  <!-- Filterrad -->
  <div class="toolbar">
    <input class="input search" id="fq" placeholder="🔍 Sök namn, förkortning, kommentar…" value="${esc(f.q)}" oninput="setFilter('q',this.value)">
    <select class="input" onchange="setFilter('sort',this.value)">
      ${opt('rating-desc','Betyg: högst först',f.sort)}
      ${opt('rating-asc','Betyg: lägst först',f.sort)}
      ${opt('alpha','Alfabetiskt',f.sort)}
      ${opt('newest','Senast tillagt',f.sort)}
      ${opt('status','Status',f.sort)}
    </select>
    <select class="input" onchange="setFilter('cat',this.value)"><option value="">Alla kategorier</option>${CATEGORIES.map(c=>opt(c,c,f.cat)).join('')}</select>
    <select class="input" onchange="setFilter('status',this.value)"><option value="">Alla statusar</option>${STATUSES.map(s=>opt(s,s,f.status)).join('')}</select>
    <select class="input" onchange="setFilter('minRating',+this.value)"><option value="0">Min. betyg</option>${[5,6,7,8,9].map(v=>opt(v,'≥ '+v,f.minRating)).join('')}</select>
    <span class="chip-toggle ${f.favOnly?'on':''}" onclick="setFilter('favOnly',${!f.favOnly})">❤ Favoriter</span>
    <span class="chip-toggle ${f.finalOnly?'on':''}" onclick="setFilter('finalOnly',${!f.finalOnly})">★ Finalister</span>
    <button class="btn small ghost" onclick="resetFilters()">↺ Återställ</button>
    <span class="spacer"></span>
    <span class="count-pill">${list.length} av ${state.names.length}</span>
    <div class="viewswitch">
      <button class="${f.view==='table'?'on':''}" onclick="setFilter('view','table')">☰ Tabell</button>
      <button class="${f.view==='cards'?'on':''}" onclick="setFilter('view','cards')">▦ Kort</button>
    </div>
  </div>

  ${list.length===0 ? emptyState('Inga namn matchar filtret','Justera filtren eller lägg till ett nytt namn.') :
    (f.view==='table' ? namesTable(list) : namesCards(list))}
  `;
}

function namesTable(list){
  return `<div class="table-wrap"><table class="grid">
    <thead><tr>
      <th style="width:34px"></th><th>Namn</th><th>Kategori</th><th>Betyg</th><th>Profil</th><th>Status</th><th style="width:40px"></th><th style="width:150px">Åtgärder</th>
    </tr></thead><tbody>
    ${list.map(n=>{
      const r = mainRating(n);
      return `<tr>
        <td><input type="checkbox" ${nameFilters.selected.has(n.id)?'checked':''} onchange="toggleSelect('${n.id}',this.checked)"></td>
        <td class="cell-name">${esc(n.name)}<small>${esc(n.abbreviation||'')}</small></td>
        <td><span class="badge cat">${esc(n.category)}</span></td>
        <td>${starDisplay(r)}</td>
        <td>${profileBars(n.detail)}</td>
        <td><span class="badge ${STATUS_CLASS[n.status]}">${esc(n.status)}</span></td>
        <td><button class="fav-btn ${n.favorite?'on':''}" onclick="toggleFav('${n.id}')" title="Favorit">${n.favorite?'★':'☆'}</button></td>
        <td class="row" style="gap:4px">
          <button class="btn small ghost" onclick="openNameModal('${n.id}')">Redigera</button>
          <button class="btn small ghost" onclick="openDetailModal('${n.id}')">Betyg</button>
        </td>
      </tr>`;}).join('')}
    </tbody></table></div>`;
}

function namesCards(list){
  return `<div class="card-grid">${list.map(n=>{
    const logo = selectedLogo(n);
    const slg = n.selectedSloganId ? sloganById(n.selectedSloganId) : slogansFor(n.id)[0];
    return `<div class="name-card">
      <div class="nc-logo">${logo ? renderLogo(logo) : `<span class="muted" style="font-size:13px">Ingen logotyp</span>`}</div>
      <div class="nc-body">
        <div class="nc-top">
          <div class="nc-name">${esc(n.name)}<small>${esc(n.abbreviation||'')}</small></div>
          <button class="fav-btn ${n.favorite?'on':''}" onclick="toggleFav('${n.id}')">${n.favorite?'★':'☆'}</button>
        </div>
        <div class="nc-meta">${starDisplay(mainRating(n))} <span class="badge ${STATUS_CLASS[n.status]}">${esc(n.status)}</span></div>
        ${slg?`<div class="nc-slogan">“${esc(slg.text)}”</div>`:''}
        <div class="nc-foot">
          <button class="btn small ghost" onclick="openNameModal('${n.id}')">Redigera</button>
          <button class="btn small ghost" onclick="openDetailModal('${n.id}')">Betyg</button>
          <label class="chip-toggle" style="padding:5px 9px;cursor:pointer"><input type="checkbox" ${nameFilters.selected.has(n.id)?'checked':''} onchange="toggleSelect('${n.id}',this.checked)" style="margin-right:4px">Jämför</label>
        </div>
      </div>
    </div>`;}).join('')}</div>`;
}

/* ---- namn-filter actions ---- */
function setFilter(key, val){ nameFilters[key]=val; if(key==='q'){ // behåll fokus
    const list=filteredNames(); const wrap=$('#view-root'); // re-render men fokus på sök
    navigate('names'); const el=$('#fq'); if(el){ el.focus(); el.setSelectionRange(el.value.length,el.value.length);} return;
  } navigate('names'); }
function resetFilters(){ Object.assign(nameFilters,{q:'',sort:'rating-desc',cat:'',status:'',minRating:0,favOnly:false,finalOnly:false}); navigate('names'); }
function toggleFav(id){ const n=nameById(id); if(n){ n.favorite=!n.favorite; save(); navigate(currentView);} }
function toggleSelect(id,on){ if(on) nameFilters.selected.add(id); else nameFilters.selected.delete(id); const c=$('#selCount'); if(c)c.textContent=nameFilters.selected.size; }
function startCompareFromSelection(){ if(nameFilters.selected.size<2){ toast('Välj minst 2 namn att jämföra','bad'); return;} navigate('compare'); }

function quickAddName(){
  const name=$('#qName').value.trim(); if(!name){ toast('Ange ett namn','bad'); return; }
  const n=blankName(); n.name=name; n.abbreviation=$('#qAbbr').value.trim();
  const rateEl=$('[data-quickrate]'); const r=rateEl?+(rateEl.dataset.value||0):0; n.rating=r; n.useAuto=false;
  state.names.unshift(n); save(); toast('Namn tillagt: '+name,'good'); navigate('names');
}

/* ============================================================
   7C. VY: SLOGANS
   ============================================================ */
const sloganFilters = { q:'', sort:'rating-desc', tone:'', nameId:'', favOnly:false };
function renderSlogans(){
  const f=sloganFilters;
  let list=[...state.slogans];
  if(f.q){const q=f.q.toLowerCase(); list=list.filter(s=>s.text.toLowerCase().includes(q)||(s.comment||'').toLowerCase().includes(q));}
  if(f.tone) list=list.filter(s=>s.tone===f.tone);
  if(f.nameId) list=list.filter(s=>(s.nameIds||[]).includes(f.nameId));
  if(f.favOnly) list=list.filter(s=>s.favorite);
  const sorters={'rating-desc':(a,b)=>b.rating-a.rating,'rating-asc':(a,b)=>a.rating-b.rating,'alpha':(a,b)=>a.text.localeCompare(b.text,'sv'),'newest':(a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')};
  list.sort(sorters[f.sort]);

  return `
  <div class="page-head">
    <div><h1>Slogans</h1><p>Skapa, betygsätt och koppla slogans till dina namn.</p></div>
    <div class="page-actions">
      <button class="btn" onclick="openGeneratorModal()">✨ Generera idéer</button>
      <button class="btn primary" onclick="openSloganModal()">＋ Ny slogan</button>
    </div>
  </div>
  <div class="toolbar">
    <input class="input search" placeholder="🔍 Sök slogan…" value="${esc(f.q)}" oninput="sloganFilters.q=this.value;navigate('slogans');setTimeout(()=>{const e=document.querySelector('.toolbar .search');if(e){e.focus();e.setSelectionRange(e.value.length,e.value.length)}})">
    <select class="input" onchange="sloganFilters.sort=this.value;navigate('slogans')">
      ${opt('rating-desc','Betyg: högst',f.sort)}${opt('rating-asc','Betyg: lägst',f.sort)}${opt('alpha','A–Ö',f.sort)}${opt('newest','Senaste',f.sort)}
    </select>
    <select class="input" onchange="sloganFilters.tone=this.value;navigate('slogans')"><option value="">Alla tonaliteter</option>${TONES.map(t=>opt(t,t,f.tone)).join('')}</select>
    <select class="input" onchange="sloganFilters.nameId=this.value;navigate('slogans')"><option value="">Alla namn</option>${state.names.map(n=>opt(n.id,n.name,f.nameId)).join('')}</select>
    <span class="chip-toggle ${f.favOnly?'on':''}" onclick="sloganFilters.favOnly=${!f.favOnly};navigate('slogans')">❤ Favoriter</span>
    <span class="spacer"></span><span class="count-pill">${list.length} slogans</span>
  </div>
  ${list.length===0?emptyState('Inga slogans ännu','Skapa en slogan eller generera idéer.'):`
  <div class="card-grid">
    ${list.map(s=>{
      const linked=(s.nameIds||[]).map(id=>nameById(id)).filter(Boolean);
      const n=linked[0]; const logo=n?selectedLogo(n):null;
      return `<div class="name-card"><div class="nc-body">
        <div class="nc-top"><div style="font-size:16px;font-weight:700;font-style:italic">“${esc(s.text)}”</div>
          <button class="fav-btn ${s.favorite?'on':''}" onclick="toggleSloganFav('${s.id}')">${s.favorite?'★':'☆'}</button></div>
        <div class="nc-meta">${starDisplay(s.rating)}<span class="badge cat">${esc(s.tone)}</span><span class="badge cat">${esc(s.language)}</span></div>
        <div class="tag-inline">Koppling: ${linked.length?linked.map(n=>esc(n.name)).join(', '):'<span class="muted">ingen</span>'}</div>
        ${logo?`<div class="nc-logo" style="height:90px;border-radius:10px;margin-top:6px">${renderLogo(Object.assign({},logo,{config:Object.assign({},logo.config,{slogan:s.text})}))}</div>`:''}
        <div class="nc-foot"><button class="btn small ghost" onclick="openSloganModal('${s.id}')">Redigera</button>
          <button class="btn small danger" onclick="deleteSlogan('${s.id}')">Radera</button></div>
      </div></div>`;}).join('')}
  </div>`}`;
}
function toggleSloganFav(id){ const s=sloganById(id); if(s){s.favorite=!s.favorite;save();navigate('slogans');} }
function deleteSlogan(id){ if(!confirm('Radera denna slogan?'))return; state.slogans=state.slogans.filter(s=>s.id!==id); state.names.forEach(n=>{if(n.selectedSloganId===id)n.selectedSloganId=null;}); save(); toast('Slogan raderad'); navigate('slogans'); }

/* ============================================================
   7D. VY: LOGOTYPSTUDIO
   ============================================================ */
let logoEditor = null; // { nameId, logoId|null, config, variant }

function renderLogos(){
  const names = state.names;
  const sel = logoEditor?.nameId || (names[0]?.id);
  return `
  <div class="page-head">
    <div><h1>Logotypstudio</h1><p>Bygg logotypvarianter i HTML/SVG — redigera, betygsätt och välj.</p></div>
    <div class="page-actions">
      <select class="input" id="logoNameSel" onchange="pickLogoName(this.value)">${names.map(n=>opt(n.id,n.name,sel)).join('')}</select>
      <button class="btn primary" onclick="newLogo()">＋ Ny variant</button>
    </div>
  </div>
  ${!names.length?emptyState('Lägg till ett namn först','Logotyper kopplas till namn.'):`
  <div class="studio-split">
    <div class="controls" id="logoControls">${logoEditor?logoControls():'<div class="card pad muted">Välj en variant nedan eller skapa en ny.</div>'}</div>
    <div>
      <div class="preview-stage" id="logoPreview">${logoEditor?logoSVG(logoEditor.config):'<span class="muted">Ingen variant vald</span>'}</div>
      ${logoEditor?`<div class="row" style="margin-top:12px">
        <button class="btn" onclick="saveLogo()">💾 Spara</button>
        <button class="btn" onclick="duplicateCurrentLogo()">⧉ Duplicera</button>
        <button class="btn" onclick="exportLogoPNG()">⬇ PNG</button>
        <button class="btn" onclick="exportLogoSVG()">⬇ SVG</button>
        ${logoEditor.logoId?`<button class="btn danger" onclick="deleteLogo('${logoEditor.logoId}')">Radera</button>`:''}
        <span class="spacer"></span>
        <button class="btn primary" onclick="setSelectedLogo()">★ Använd som vald logotyp</button>
      </div>`:''}
      <div class="section-title" style="margin-top:22px">Varianter för ${esc(nameById(sel)?.name||'')}</div>
      <div class="logo-thumbs" id="logoThumbs">${logoThumbs(sel)}</div>
    </div>
  </div>`}`;
}

function logoThumbs(nameId){
  const list = logosFor(nameId);
  if(!list.length) return `<div class="muted" style="grid-column:1/-1">Inga varianter ännu — klicka “Ny variant”.</div>`;
  const n = nameById(nameId);
  return list.map(l=>`
    <div class="logo-thumb ${logoEditor?.logoId===l.id?'sel':''}" onclick="editLogo('${l.id}')">
      ${n?.selectedLogoId===l.id?'<span class="chosen-flag">VALD</span>':''}
      <div class="lt-canvas">${renderLogo(l)}</div>
      <div class="lt-foot"><span>${esc(LOGO_VARIANTS.find(v=>v[0]===l.variant)?.[1]||l.variant)}</span>
        <span>${l.favorite?'★':''} ${l.rating?l.rating:''}</span></div>
    </div>`).join('');
}

function logoControls(){
  const c = logoEditor.config;
  const row=(label,inner)=>`<div class="cg-row"><label>${label}</label>${inner}</div>`;
  const num=(k,min,max,step=1)=>`<input type="range" min="${min}" max="${max}" step="${step}" value="${c[k]}" oninput="updLogo('${k}',+this.value)">`;
  const col=(k)=>`<input type="color" value="${c[k]}" oninput="updLogo('${k}',this.value)">`;
  const txt=(k,ph='')=>`<input class="input" style="max-width:160px" value="${esc(c[k]||'')}" placeholder="${ph}" oninput="updLogo('${k}',this.value)">`;
  return `
  <div class="control-group"><h4>Innehåll</h4>
    ${row('Namn',txt('name'))}
    ${row('Förkortning',txt('abbreviation'))}
    ${row('Slogan',txt('slogan'))}
    ${row('Variant',`<select class="input" style="max-width:160px" onchange="updLogoVariant(this.value)">${LOGO_VARIANTS.map(v=>opt(v[0],v[1],logoEditor.variant)).join('')}</select>`)}
  </div>
  <div class="control-group"><h4>Typografi</h4>
    ${row('Typsnitt',`<select class="input" style="max-width:160px" onchange="updLogo('font',this.value)">${FONTS.map(fo=>opt(fo.id,fo.label,c.font)).join('')}</select>`)}
    ${row('Storlek',num('fontSize',14,90))}
    ${row('Vikt',`<select class="input" style="max-width:110px" onchange="updLogo('fontWeight',+this.value)">${[400,500,600,700,800].map(w=>opt(w,w,c.fontWeight)).join('')}</select>`)}
    ${row('Bokstavsavstånd',num('letterSpacing',-2,12,0.5))}
    ${row('Versaler',`<select class="input" style="max-width:130px" onchange="updLogo('textTransform',this.value)">${opt('none','Normal',c.textTransform)}${opt('uppercase','VERSALER',c.textTransform)}${opt('lowercase','gemener',c.textTransform)}</select>`)}
  </div>
  <div class="control-group"><h4>Färg</h4>
    ${row('Primär',col('primary'))}${row('Sekundär',col('secondary'))}${row('Bakgrund',col('bg'))}
  </div>
  <div class="control-group"><h4>Symbol & layout</h4>
    ${row('Symbol',`<select class="input" style="max-width:150px" onchange="updLogo('symbolShape',this.value)">${SYMBOL_SHAPES.map(s=>opt(s[0],s[1],c.symbolShape)).join('')}</select>`)}
    ${row('Layout',`<select class="input" style="max-width:150px" onchange="updLogo('layout',this.value)">${opt('horizontal','Horisontell',c.layout)}${opt('vertical','Vertikal',c.layout)}</select>`)}
    ${row('Symbolplacering',`<select class="input" style="max-width:150px" onchange="updLogo('symbolPosition',this.value)">${opt('left','Vänster',c.symbolPosition)}${opt('right','Höger',c.symbolPosition)}${opt('top','Topp',c.symbolPosition)}</select>`)}
    ${row('Kantlinje',`<input type="checkbox" ${c.border?'checked':''} onchange="updLogo('border',this.checked)">`)}
    ${row('Rundning',num('borderRadius',0,60))}
  </div>`;
}

function pickLogoName(id){ logoEditor=null; navigate('logos'); $('#logoNameSel')&&($('#logoNameSel').value=id); const list=logosFor(id); if(list[0])editLogo(list[0].id); else { logoEditor={nameId:id,logoId:null,variant:'symbol',config:seedConfigFor(id,'symbol')}; navigate('logos'); } }
function seedConfigFor(nameId, variant){ const n=nameById(nameId); const cfg=defaultLogoConfig(variant); cfg.name=n?.name||''; cfg.abbreviation=n?.abbreviation||''; const sl=n?slogansFor(n.id)[0]:null; cfg.slogan=sl?sl.text:''; cfg.variant=variant; return cfg; }
function newLogo(){ const id=$('#logoNameSel')?.value||state.names[0]?.id; if(!id){toast('Lägg till ett namn först','bad');return;} logoEditor={nameId:id,logoId:null,variant:'symbol',config:seedConfigFor(id,'symbol')}; navigate('logos'); }
function editLogo(id){ const l=logoById(id); if(!l)return; logoEditor={nameId:l.nameId,logoId:l.id,variant:l.variant,config:Object.assign(defaultLogoConfig(l.variant),JSON.parse(JSON.stringify(l.config)),{variant:l.variant})}; navigate('logos'); }
function updLogo(k,v){ logoEditor.config[k]=v; refreshLogoPreview(); }
function updLogoVariant(v){ logoEditor.variant=v; logoEditor.config=Object.assign(defaultLogoConfig(v),{name:logoEditor.config.name,abbreviation:logoEditor.config.abbreviation,slogan:logoEditor.config.slogan,variant:v}); navigate('logos'); }
function refreshLogoPreview(){ const p=$('#logoPreview'); if(p){ logoEditor.config.variant=logoEditor.variant; p.innerHTML=logoSVG(logoEditor.config);} }
function afterLogos(){ /* säkerställ selektor-värde */ const s=$('#logoNameSel'); if(s&&logoEditor)s.value=logoEditor.nameId; }

function saveLogo(){
  const e=logoEditor; e.config.variant=e.variant;
  if(e.logoId){ const l=logoById(e.logoId); l.config=JSON.parse(JSON.stringify(e.config)); l.variant=e.variant; }
  else { const l=mkLogo(e.nameId,e.variant,{}); l.config=JSON.parse(JSON.stringify(e.config)); state.logos.push(l); e.logoId=l.id; }
  save(); toast('Logotyp sparad','good'); navigate('logos');
}
function duplicateCurrentLogo(){ const e=logoEditor; const l=mkLogo(e.nameId,e.variant,{}); l.config=JSON.parse(JSON.stringify(e.config)); state.logos.push(l); e.logoId=l.id; save(); toast('Logotyp duplicerad','good'); navigate('logos'); }
function deleteLogo(id){ if(!confirm('Radera denna logotyp?'))return; state.logos=state.logos.filter(l=>l.id!==id); state.names.forEach(n=>{if(n.selectedLogoId===id)n.selectedLogoId=null;}); if(logoEditor?.logoId===id)logoEditor=null; save(); toast('Logotyp raderad'); navigate('logos'); }
function setSelectedLogo(){ const e=logoEditor; if(!e.logoId){ saveLogo(); } const n=nameById(e.nameId); n.selectedLogoId=e.logoId; save(); toast('Vald logotyp uppdaterad','good'); navigate('logos'); }
function setLogoRating(id,v){ const l=logoById(id); if(l){l.rating=v;save();} }

/* export */
function currentLogoName(){ return (logoEditor?.config?.name||'logotyp').replace(/\s+/g,'-').toLowerCase(); }
function exportLogoSVG(){ const svg=logoSVG(logoEditor.config); downloadBlob(new Blob([svg],{type:'image/svg+xml'}), currentLogoName()+'.svg'); toast('SVG exporterad','good'); }
function exportLogoPNG(){
  const svg=logoSVG(logoEditor.config); const scale=3;
  const img=new Image(); const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  img.onload=()=>{ const cv=document.createElement('canvas'); cv.width=400*scale; cv.height=220*scale; const ctx=cv.getContext('2d'); ctx.scale(scale,scale); ctx.drawImage(img,0,0,400,220); cv.toBlob(b=>{ downloadBlob(b,currentLogoName()+'.png'); toast('PNG exporterad','good'); }); };
  img.onerror=()=>toast('Kunde inte exportera PNG','bad'); img.src=url;
}

/* ============================================================
   7E. VY: MERCH STUDIO
   ============================================================ */
const merchState = { nameId:null, logoId:null, sloganId:null, product:'tshirt-front', placement:'center-chest', color:'#1e293b', scale:1, board:false };
function renderMerch_view(){
  const names=state.names;
  if(!merchState.nameId) merchState.nameId=names[0]?.id;
  const n=nameById(merchState.nameId);
  const logos=n?logosFor(n.id):[];
  if(!merchState.logoId||!logos.find(l=>l.id===merchState.logoId)) merchState.logoId=(n&&selectedLogo(n)?.id)||logos[0]?.id;
  const logo=logoById(merchState.logoId);
  const slgs=n?slogansFor(n.id):[];

  return `
  <div class="page-head">
    <div><h1>Merch Studio</h1><p>Testa identiteten på produkter — ljusa och mörka bakgrunder.</p></div>
    <div class="page-actions"><button class="btn" onclick="merchState.board=!merchState.board;navigate('merch')">${merchState.board?'▦ Enskild vy':'▦ Brand board (alla)'}</button></div>
  </div>
  ${!names.length?emptyState('Lägg till ett namn först',''):`
  <div class="toolbar">
    <div class="field"><label>Namn</label><select class="input" onchange="merchSet('nameId',this.value)">${names.map(x=>opt(x.id,x.name,merchState.nameId)).join('')}</select></div>
    <div class="field"><label>Logotyp</label><select class="input" onchange="merchSet('logoId',this.value)">${logos.length?logos.map(l=>opt(l.id,LOGO_VARIANTS.find(v=>v[0]===l.variant)?.[1]||l.variant,merchState.logoId)).join(''):'<option>Ingen</option>'}</select></div>
    <div class="field"><label>Placering</label><select class="input" onchange="merchSet('placement',this.value)">${PLACEMENTS.map(p=>opt(p[0],p[1],merchState.placement)).join('')}</select></div>
    <div class="field"><label>Produktfärg</label><input type="color" class="input" style="padding:2px;height:36px" value="${merchState.color}" oninput="merchSet('color',this.value)"></div>
    <div class="field"><label>Snabbfärg</label><div class="row">${['#0f172a','#334155','#ffffff','#f59e0b','#dc2626','#16a34a','#4338ca'].map(c=>`<span onclick="merchSet('color','${c}')" style="width:24px;height:24px;border-radius:6px;background:${c};border:1px solid var(--border-2);cursor:pointer"></span>`).join('')}</div></div>
    <div class="field"><label>Storlek på tryck: ${Math.round(merchState.scale*100)}%</label><input type="range" min="0.5" max="1.8" step="0.05" value="${merchState.scale}" oninput="merchSet('scale',+this.value)"></div>
  </div>
  ${!logo?emptyState('Skapa en logotyp först','Gå till Logotypstudio.'):
    (merchState.board?merchBoardAll(logo):merchSingle(logo))}
  `}`;
}
function merchSingle(logo){
  return `<div class="merch-board">
    <div class="merch-item" style="grid-column:span 1"><div class="mock" style="background:${previewBg()}">${renderMerch(merchState.product,merchState.color,logo.config,merchState.placement,merchState.scale)}</div>
      <div class="row" style="justify-content:center;margin-top:10px"><select class="input" style="max-width:180px" onchange="merchSet('product',this.value)">${PRODUCTS.map(p=>opt(p[0],p[1],merchState.product)).join('')}</select></div></div>
    ${PRODUCTS.filter(p=>p[0]!==merchState.product).slice(0,7).map(p=>`<div class="merch-item"><div class="mock" style="background:${previewBg()}">${renderMerch(p[0],merchState.color,logo.config,merchState.placement,merchState.scale)}</div><div class="mlabel">${p[1]}</div></div>`).join('')}
  </div>`;
}
function merchBoardAll(logo){
  return `<div class="merch-board">${PRODUCTS.map(p=>`<div class="merch-item"><div class="mock" style="background:${previewBg()}">${renderMerch(p[0],merchState.color,logo.config,merchState.placement,merchState.scale)}</div><div class="mlabel">${p[1]}</div></div>`).join('')}</div>`;
}
function previewBg(){ const c=hexToRgb(merchState.color); const dark=c&&(0.299*c.r+0.587*c.g+0.114*c.b)/255<0.5; return dark?'#f1f5f9':'#e2e8f0'; }
function merchSet(k,v){ merchState[k]=v; navigate('merch'); }
function afterMerch(){}

/* ============================================================
   7F. VY: JÄMFÖR
   ============================================================ */
function renderCompare(){
  let ids=[...nameFilters.selected];
  if(ids.length<2){ // fallback: topp-finalister
    ids=state.names.filter(n=>n.status==='Finalist'||n.status==='Vinnare').slice(0,4).map(n=>n.id);
  }
  ids=ids.slice(0,4);
  const cols=ids.map(nameById).filter(Boolean);
  const picker=`<div class="card pad" style="margin-bottom:16px"><div class="section-title">Välj namn att jämföra (2–4)</div>
    <div class="row">${state.names.map(n=>`<label class="chip-toggle ${nameFilters.selected.has(n.id)?'on':''}" style="cursor:pointer"><input type="checkbox" ${nameFilters.selected.has(n.id)?'checked':''} onchange="cmpToggle('${n.id}',this.checked)" style="margin-right:5px">${esc(n.name)}</label>`).join('')}</div></div>`;

  if(cols.length<2) return `<div class="page-head"><div><h1>Jämför</h1><p>Ställ 2–4 namn sida vid sida.</p></div></div>${picker}${emptyState('Välj minst två namn','Markera namn ovan eller på Namn-sidan.')}`;

  // beräkna bäst per kriterium
  const bestMain=Math.max(...cols.map(mainRating));
  const bestCrit={}; CRITERIA.forEach(([k])=>{ bestCrit[k]=Math.max(...cols.map(n=>Number(n.detail[k])||0)); });

  const gridCols=`grid-template-columns:170px repeat(${cols.length},1fr)`;
  const rowLabel=t=>`<div class="cmp-label">${t}</div>`;
  const line=(label,cells)=>`<div class="cmp-cell cmp-label" style="background:var(--surface-2)">${label}</div>${cells}`;

  return `
  <div class="page-head"><div><h1>Jämför</h1><p>${cols.length} namn sida vid sida. Grönt = bäst inom kriteriet.</p></div>
  <div class="page-actions"><button class="btn" onclick="window.print()">🖨 Skriv ut</button></div></div>
  ${picker}
  <div class="table-wrap"><div style="display:grid;${gridCols};min-width:${170+cols.length*200}px">
    ${rowLabel('')}${cols.map(n=>`<div class="cmp-cell cmp-head">${esc(n.name)}<div class="tag-inline">${esc(n.abbreviation||'')}</div></div>`).join('')}
    ${rowLabel('Sammanvägt betyg')}${cols.map(n=>`<div class="cmp-cell ${mainRating(n)===bestMain&&bestMain>0?'best':''}">${starDisplay(mainRating(n))}</div>`).join('')}
    ${rowLabel('Status')}${cols.map(n=>`<div class="cmp-cell"><span class="badge ${STATUS_CLASS[n.status]}">${esc(n.status)}</span></div>`).join('')}
    ${rowLabel('Vald logotyp')}${cols.map(n=>{const l=selectedLogo(n);return `<div class="cmp-cell" style="height:90px">${l?renderLogo(l):'<span class="muted">—</span>'}</div>`;}).join('')}
    ${rowLabel('Vald slogan')}${cols.map(n=>{const s=n.selectedSloganId?sloganById(n.selectedSloganId):slogansFor(n.id)[0];return `<div class="cmp-cell">${s?'“'+esc(s.text)+'”':'<span class="muted">—</span>'}</div>`;}).join('')}
    ${CRITERIA.map(([k,label])=>`${rowLabel(label)}${cols.map(n=>{const v=Number(n.detail[k])||0;return `<div class="cmp-cell ${v===bestCrit[k]&&v>0?'best':''}"><span class="rating-num ${ratingClass(v)}">${v||'–'}</span></div>`;}).join('')}`).join('')}
    ${rowLabel('Kommentar')}${cols.map(n=>`<div class="cmp-cell">${esc(n.comment||'—')}</div>`).join('')}
    ${rowLabel('Fördelar')}${cols.map(n=>`<div class="cmp-cell">${(n.pros||[]).length?'<ul style="margin:0;padding-left:16px">'+n.pros.map(p=>`<li>${esc(p)}</li>`).join('')+'</ul>':'<span class="muted">—</span>'}</div>`).join('')}
    ${rowLabel('Nackdelar')}${cols.map(n=>`<div class="cmp-cell">${(n.cons||[]).length?'<ul style="margin:0;padding-left:16px">'+n.cons.map(p=>`<li>${esc(p)}</li>`).join('')+'</ul>':'<span class="muted">—</span>'}</div>`).join('')}
    ${rowLabel('')}${cols.map(n=>`<div class="cmp-cell"><button class="btn small primary" onclick="makeWinner('${n.id}')">👑 Utse vinnare</button></div>`).join('')}
  </div></div>`;
}
function cmpToggle(id,on){ if(on)nameFilters.selected.add(id); else nameFilters.selected.delete(id); navigate('compare'); }
function makeWinner(id){ state.names.forEach(n=>{ if(n.status==='Vinnare')n.status='Finalist'; }); const n=nameById(id); n.status='Vinnare'; save(); toast('👑 '+n.name+' är nu vinnare!','good'); navigate('compare'); }

/* ============================================================
   7G. VY: BRAND BOARDS
   ============================================================ */
function renderBoards(){
  const finalists=state.names.filter(n=>n.status==='Finalist'||n.status==='Vinnare');
  return `
  <div class="page-head"><div><h1>Brand boards</h1><p>Sammanställning per finalist — redo att presentera eller skriva ut.</p></div>
  <div class="page-actions"><button class="btn" onclick="window.print()">🖨 Skriv ut / PDF</button></div></div>
  ${!finalists.length?emptyState('Inga finalister ännu','Sätt status “Finalist” eller “Vinnare” på dina bästa namn.'):finalists.map(brandBoard).join('')}`;
}
function brandBoard(n){
  const logo=selectedLogo(n); const others=logosFor(n.id).filter(l=>l.id!==logo?.id).slice(0,1);
  const slg=n.selectedSloganId?sloganById(n.selectedSloganId):slogansFor(n.id)[0];
  const cfg=logo?.config||defaultLogoConfig();
  const primary=cfg.primary, secondary=cfg.secondary, bg=cfg.bg;
  const font=cfg.font;
  return `<div class="bb">
    <div class="bb-head">
      <div><div class="bb-title">${esc(n.name)}<small>${esc(n.abbreviation||'')} · ${esc(n.category)}</small></div></div>
      <div style="text-align:right">${starDisplay(mainRating(n))}<div style="margin-top:6px"><span class="badge ${STATUS_CLASS[n.status]}">${esc(n.status)}</span></div></div>
    </div>
    <div class="bb-grid">
      <div class="bb-panel"><h4>Vald logotyp</h4><div class="logo-showcase">${logo?renderLogo(logo):'<span class="muted">Ingen</span>'}</div></div>
      <div class="bb-panel"><h4>Alternativ logotyp</h4><div class="logo-showcase">${others[0]?renderLogo(others[0]):'<span class="muted">Saknas</span>'}</div></div>
      <div class="bb-panel"><h4>Slogan</h4><div style="font-size:20px;font-style:italic;font-weight:600">${slg?'“'+esc(slg.text)+'”':'<span class="muted">Ingen vald</span>'}</div></div>
      <div class="bb-panel"><h4>Färgpalett</h4><div class="swatches">
        ${[['Primär',primary],['Sekundär',secondary],['Bakgrund',bg]].map(([l,c])=>`<div class="swatch"><div class="chip" style="background:${c}"></div><div class="hex">${c}</div></div>`).join('')}
      </div></div>
      <div class="bb-panel"><h4>Typografi</h4><div class="type-sample" style="font-family:${fontStack(font)}">
        <div class="h">Aa Bb Cc</div><div class="tag-inline">${esc(font)}</div>
        <div class="b" style="font-family:var(--font-ui)">Brödtext: ${esc(n.background||'Exempel på brödtext i sekundärt typsnitt.')}</div>
      </div></div>
      <div class="bb-panel"><h4>Merchandise</h4><div class="row">
        ${logo?['tshirt-front','tote','cap'].map(p=>`<div style="width:33%;background:#e2e8f0;border-radius:8px">${renderMerch(p,primary,cfg,'center-chest',1)}</div>`).join(''):'<span class="muted">Skapa logotyp</span>'}
      </div></div>
      <div class="bb-panel" style="grid-column:1/-1;border-right:none"><h4>Fördelar & nackdelar</h4>
        <div class="pc-grid">
          <div><strong style="color:var(--good)">Fördelar</strong><ul class="pc-list" style="margin-top:6px">${(n.pros||[]).map(p=>`<li>✔ ${esc(p)}</li>`).join('')||'<li class="muted">—</li>'}</ul></div>
          <div><strong style="color:var(--bad)">Nackdelar</strong><ul class="pc-list" style="margin-top:6px">${(n.cons||[]).map(p=>`<li>✘ ${esc(p)}</li>`).join('')||'<li class="muted">—</li>'}</ul></div>
        </div>
        ${n.comment?`<p style="margin-top:12px" class="muted">${esc(n.comment)}</p>`:''}
      </div>
    </div>
  </div>`;
}

/* ============================================================
   7H. VY: INSTÄLLNINGAR (import/export)
   ============================================================ */
function renderSettings(){
  return `
  <div class="page-head"><div><h1>Inställningar</h1><p>Tema, data och import/export.</p></div></div>
  <div class="dash-cols">
    <div class="card pad">
      <div class="section-title">🎨 Utseende</div>
      <div class="cg-row"><label>Tema</label><button class="btn" onclick="toggleTheme()">${state.settings.theme==='dark'?'☀ Byt till ljust':'🌙 Byt till mörkt'}</button></div>
      <div class="cg-row"><label>Huvudbetyg (standard)</label>
        <select class="input" style="max-width:220px" onchange="state.settings.primaryMetric=this.value;save();toast('Sparat')">
          ${opt('auto','Automatiskt snitt',state.settings.primaryMetric)}${opt('manual','Manuellt helhetsbetyg',state.settings.primaryMetric)}
        </select></div>
      <p class="hint">Styr vilket betyg nya namn använder som huvudbetyg. Kan ändras per namn.</p>
    </div>
    <div class="card pad">
      <div class="section-title">💾 Data</div>
      <div class="row" style="gap:8px">
        <button class="btn" onclick="exportJSON()">⬇ Exportera JSON</button>
        <button class="btn" onclick="document.getElementById('importFile').click()">⬆ Importera JSON</button>
        <button class="btn" onclick="exportCSV()">⬇ Namn som CSV</button>
      </div>
      <input type="file" id="importFile" accept="application/json" style="display:none" onchange="importJSON(event)">
      <div class="divider"></div>
      <div class="row" style="gap:8px">
        <button class="btn" onclick="restoreSample()">↺ Återställ exempeldata</button>
        <button class="btn danger" onclick="wipeAll()">🗑 Radera all data</button>
      </div>
    </div>
  </div>
  <div class="card pad" style="margin-top:18px">
    <div class="section-title">📋 Snabbimport — klistra in namn (ett per rad)</div>
    <textarea class="input" id="bulkNames" placeholder="Ett företagsnamn per rad. Ex:\nAcme AB\nNorrsken AB (förk NS)"></textarea>
    <div class="row" style="margin-top:10px"><button class="btn primary" onclick="bulkImportNames()">Importera alla</button>
    <span class="hint">Text inom parentes tolkas som förkortning/bakgrund.</span></div>
  </div>`;
}

/* ============================================================
   8. MODALER
   ============================================================ */
function openModal(html, wide=false){
  const host=$('#modalHost');
  host.innerHTML=`<div class="modal-backdrop" onclick="closeModal()"></div><div class="modal ${wide?'wide':''}" role="dialog" aria-modal="true">${html}</div>`;
  host.classList.add('open'); host.setAttribute('aria-hidden','false');
}
function closeModal(){ const host=$('#modalHost'); host.classList.remove('open'); host.setAttribute('aria-hidden','true'); host.innerHTML=''; }

/* ---- Namn: lägg till / redigera ---- */
function openNameModal(id){
  const editing=!!id; const n=editing?JSON.parse(JSON.stringify(nameById(id))):blankName();
  if(!editing) n.useAuto = state.settings.primaryMetric==='auto';
  window._editName=n;
  openModal(`
    <div class="modal-head"><h2>${editing?'Redigera namn':'Nytt namn'}</h2><button class="close-x" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div class="form-grid">
        <div class="form-row full"><label>Företagsnamn *</label><input class="input" id="m_name" value="${esc(n.name)}" placeholder="Ex: Hyrverket AB"></div>
        <div class="form-row"><label>Förkortning / akronym</label><input class="input" id="m_abbr" value="${esc(n.abbreviation)}"></div>
        <div class="form-row"><label>Kategori</label><select class="input" id="m_cat">${CATEGORIES.map(c=>opt(c,c,n.category)).join('')}</select></div>
        <div class="form-row full"><label>Bakgrund / förklaring</label><textarea class="input" id="m_bg">${esc(n.background)}</textarea></div>
        <div class="form-row"><label>Status</label><select class="input" id="m_status">${STATUSES.map(s=>opt(s,s,n.status)).join('')}</select></div>
        <div class="form-row"><label>Favorit</label><label class="chip-toggle" style="cursor:pointer;width:fit-content"><input type="checkbox" id="m_fav" ${n.favorite?'checked':''} style="margin-right:6px">Markera som favorit</label></div>
        <div class="form-row full"><label>Sammanvägt betyg (manuellt, 1–10)</label>${starInput(n.rating,'data-mrate')}</div>
        <div class="form-row full"><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="m_useAuto" ${n.useAuto?'checked':''}> Använd automatiskt snitt från detaljbetyg som huvudbetyg</label>
          <span class="hint">Detaljbetyg redigeras via “Fördjupad utvärdering”. Nuvarande snitt: <strong>${avgDetail(n.detail)?avgDetail(n.detail).toFixed(1):'–'}</strong></span></div>
        <div class="form-row full"><label>Kommentar</label><textarea class="input" id="m_comment">${esc(n.comment)}</textarea></div>
      </div>
      <div class="divider"></div>
      <div class="pc-grid">
        <div><label style="font-weight:600;font-size:13px;color:var(--good)">Fördelar</label>
          <div class="row" style="margin:6px 0"><input class="input" id="m_pro" placeholder="Lägg till fördel…" onkeydown="if(event.key==='Enter'){addPC('pros');event.preventDefault()}"><button class="btn small" onclick="addPC('pros')">＋</button></div>
          <ul class="pc-list" id="prosList">${pcListHTML(n.pros,'pros')}</ul></div>
        <div><label style="font-weight:600;font-size:13px;color:var(--bad)">Nackdelar</label>
          <div class="row" style="margin:6px 0"><input class="input" id="m_con" placeholder="Lägg till nackdel…" onkeydown="if(event.key==='Enter'){addPC('cons');event.preventDefault()}"><button class="btn small" onclick="addPC('cons')">＋</button></div>
          <ul class="pc-list" id="consList">${pcListHTML(n.cons,'cons')}</ul></div>
      </div>
    </div>
    <div class="modal-foot">
      ${editing?`<button class="btn danger" style="margin-right:auto" onclick="deleteName('${n.id}')">Radera</button>`:''}
      <button class="btn" onclick="closeModal()">Avbryt</button>
      <button class="btn" onclick="saveNameModal(false,${editing})">Spara</button>
      <button class="btn primary" onclick="saveNameModal(true,${editing})">Spara & fördjupa betyg</button>
    </div>
  `);
  // koppla stjärninput
}
function pcListHTML(arr,type){ return (arr||[]).map((p,i)=>`<li>${esc(p)}<button onclick="rmPC('${type}',${i})">✕</button></li>`).join(''); }
function addPC(type){ const inp=$(type==='pros'?'#m_pro':'#m_con'); const v=inp.value.trim(); if(!v)return; window._editName[type].push(v); inp.value=''; $(type==='pros'?'#prosList':'#consList').innerHTML=pcListHTML(window._editName[type],type); }
function rmPC(type,i){ window._editName[type].splice(i,1); $(type==='pros'?'#prosList':'#consList').innerHTML=pcListHTML(window._editName[type],type); }

function saveNameModal(openDetail, editing){
  const n=window._editName;
  n.name=$('#m_name').value.trim(); if(!n.name){ toast('Företagsnamn krävs','bad'); $('#m_name').focus(); return; }
  n.abbreviation=$('#m_abbr').value.trim(); n.category=$('#m_cat').value; n.background=$('#m_bg').value.trim();
  n.status=$('#m_status').value; n.favorite=$('#m_fav').checked; n.comment=$('#m_comment').value.trim();
  n.useAuto=$('#m_useAuto').checked;
  const rateEl=$('[data-mrate]'); if(rateEl) n.rating=+(rateEl.dataset.value||n.rating||0);
  if(editing){ const idx=state.names.findIndex(x=>x.id===n.id); state.names[idx]=n; }
  else { state.names.unshift(n); }
  save(); toast('Sparat: '+n.name,'good');
  if(openDetail){ closeModal(); openDetailModal(n.id); } else { closeModal(); navigate(currentView); }
}
function deleteName(id){ if(!confirm('Radera detta namn och dess kopplingar?'))return; state.names=state.names.filter(n=>n.id!==id); state.logos=state.logos.filter(l=>l.nameId!==id); state.slogans.forEach(s=>{s.nameIds=(s.nameIds||[]).filter(x=>x!==id);}); nameFilters.selected.delete(id); save(); toast('Namn raderat'); closeModal(); navigate(currentView); }

/* ---- Fördjupad utvärdering (detaljbetyg) ---- */
function openDetailModal(id){
  const n=JSON.parse(JSON.stringify(nameById(id))); window._detailName=n;
  openModal(`
    <div class="modal-head"><h2>Fördjupad utvärdering — ${esc(n.name)}</h2><button class="close-x" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <p class="hint" style="margin-bottom:12px">Sätt betyg 1–10 per kriterium. Snittet beräknas automatiskt.</p>
      ${CRITERIA.map(([k,label])=>`
        <div class="crit-row"><label>${label}</label>
          <input type="range" min="0" max="10" value="${n.detail[k]||0}" oninput="detailSet('${k}',+this.value)">
          <span class="crit-val" id="cv_${k}">${n.detail[k]||0}</span>
        </div>`).join('')}
      <div class="avg-box">
        <div><strong>Automatiskt snitt</strong><div class="hint">Baserat på ifyllda kriterier</div></div>
        <div class="rating-num hi" id="detailAvg" style="font-size:22px;min-width:64px">${avgDetail(n.detail)?avgDetail(n.detail).toFixed(1):'–'}</div>
      </div>
      <div class="cg-row" style="margin-top:12px"><label><input type="checkbox" id="d_useAuto" ${n.useAuto?'checked':''}> Använd snittet som huvudbetyg för detta namn</label></div>
    </div>
    <div class="modal-foot"><button class="btn" onclick="closeModal()">Avbryt</button><button class="btn primary" onclick="saveDetail('${n.id}')">Spara betyg</button></div>
  `);
}
function detailSet(k,v){ window._detailName.detail[k]=v; $('#cv_'+k).textContent=v; const a=avgDetail(window._detailName.detail); $('#detailAvg').textContent=a?a.toFixed(1):'–'; }
function saveDetail(id){ const src=window._detailName; const n=nameById(id); n.detail=src.detail; n.useAuto=$('#d_useAuto').checked; save(); toast('Betyg sparat','good'); closeModal(); navigate(currentView); }

/* ---- Slogan modal ---- */
function openSloganModal(id){
  const editing=!!id; const s=editing?JSON.parse(JSON.stringify(sloganById(id))):{id:uid('s'),text:'',nameIds:[],language:'Svenska',tone:'Modern',rating:0,comment:'',favorite:false,status:'Nytt',createdAt:nowISO()};
  window._editSlogan=s;
  openModal(`
    <div class="modal-head"><h2>${editing?'Redigera slogan':'Ny slogan'}</h2><button class="close-x" onclick="closeModal()">✕</button></div>
    <div class="modal-body"><div class="form-grid">
      <div class="form-row full"><label>Slogantext *</label><input class="input" id="s_text" value="${esc(s.text)}" placeholder="Ex: Hyr smart. Äg mindre."></div>
      <div class="form-row"><label>Språk</label><select class="input" id="s_lang">${LANGUAGES.map(l=>opt(l,l,s.language)).join('')}</select></div>
      <div class="form-row"><label>Tonalitet</label><select class="input" id="s_tone">${TONES.map(t=>opt(t,t,s.tone)).join('')}</select></div>
      <div class="form-row"><label>Status</label><select class="input" id="s_status">${STATUSES.map(x=>opt(x,x,s.status)).join('')}</select></div>
      <div class="form-row"><label>Favorit</label><label class="chip-toggle" style="cursor:pointer;width:fit-content"><input type="checkbox" id="s_fav" ${s.favorite?'checked':''} style="margin-right:6px">Favorit</label></div>
      <div class="form-row full"><label>Betyg (1–10)</label>${starInput(s.rating,'data-srate')}</div>
      <div class="form-row full"><label>Kopplade namn</label><div class="row" style="max-height:120px;overflow:auto">${state.names.map(n=>`<label class="chip-toggle" style="cursor:pointer"><input type="checkbox" value="${n.id}" ${(s.nameIds||[]).includes(n.id)?'checked':''} class="s_name" style="margin-right:5px">${esc(n.name)}</label>`).join('')}</div></div>
      <div class="form-row full"><label>Kommentar</label><textarea class="input" id="s_comment">${esc(s.comment)}</textarea></div>
    </div></div>
    <div class="modal-foot">${editing?`<button class="btn danger" style="margin-right:auto" onclick="deleteSlogan('${s.id}');closeModal()">Radera</button>`:''}<button class="btn" onclick="closeModal()">Avbryt</button><button class="btn primary" onclick="saveSloganModal(${editing})">Spara</button></div>
  `);
}
function saveSloganModal(editing){
  const s=window._editSlogan; s.text=$('#s_text').value.trim(); if(!s.text){toast('Slogantext krävs','bad');return;}
  s.language=$('#s_lang').value; s.tone=$('#s_tone').value; s.status=$('#s_status').value; s.favorite=$('#s_fav').checked; s.comment=$('#s_comment').value.trim();
  s.nameIds=$all('.s_name').filter(c=>c.checked).map(c=>c.value);
  const r=$('[data-srate]'); if(r)s.rating=+(r.dataset.value||0);
  if(editing){ const i=state.slogans.findIndex(x=>x.id===s.id); state.slogans[i]=s; } else state.slogans.unshift(s);
  save(); toast('Slogan sparad','good'); closeModal(); navigate('slogans');
}

/* ---- Slogan-generator (lokal, förberedd för AI) ---- */
const GEN_PHRASES = {
  Professionell:['Trygghet i varje affär','Kompetens du kan lita på','Vi levererar resultat','Ordning och reda'],
  Modern:['Framtiden börjar här','Smartare från grunden','Enkelt. Snabbt. Nu.','Byggd för morgondagen'],
  Lekfull:['Häng med på resan','Livet är för kort för krångel','Så det klickar','Enklare kan det inte bli'],
  Premium:['Kvalitet utan kompromiss','Det lilla extra','Skapad för de bästa','Förfinat in i minsta detalj'],
  Pålitlig:['Alltid där för dig','Löften vi håller','Din trygga partner','Stabilt sedan dag ett'],
  Innovativ:['Vi tänker nytt','Nästa generation','Uppfinner om igen','Idéer som rör sig'],
  Enkel:['Så enkelt är det','Mindre krångel, mer värde','Rakt på sak','Bara det du behöver'],
  Djärv:['Vågar där andra tvekar','Spräng gränserna','Ingen återvändo','Gjord för att synas'],
};
// AI-hook: byt ut genLocal mot ett API-anrop i framtiden. Signatur behålls.
async function generateSlogans({name, meaning, business, tone}){
  return genLocal({name, meaning, business, tone}); // TODO: koppla riktig AI här
}
function genLocal({name, meaning, business, tone}){
  const base=name||'Vårt bolag'; const phrases=GEN_PHRASES[tone]||GEN_PHRASES.Modern;
  const out=[
    `${base} — ${phrases[0].toLowerCase()}`,
    `${phrases[1]}. ${base}.`,
    `${base}: ${phrases[2]}`,
    phrases[3],
  ];
  if(business) out.push(`${base} — ${business.split(/[.\-—]/)[0].trim().toLowerCase()}`);
  if(meaning) out.push(`${meaning.split(/[.\-—]/)[0].trim()} — ${base}`);
  return Array.from(new Set(out)).slice(0,6);
}
function openGeneratorModal(){
  const names=state.names;
  openModal(`
    <div class="modal-head"><h2>✨ Generera sloganidéer</h2><button class="close-x" onclick="closeModal()">✕</button></div>
    <div class="modal-body"><div class="form-grid">
      <div class="form-row"><label>Utgå från namn</label><select class="input" id="g_name" onchange="genFill()">${names.map(n=>opt(n.id,n.name)).join('')}</select></div>
      <div class="form-row"><label>Tonalitet</label><select class="input" id="g_tone">${TONES.map(t=>opt(t,t,'Modern')).join('')}</select></div>
      <div class="form-row full"><label>Namnets betydelse</label><input class="input" id="g_meaning" placeholder="Kort betydelse/bakgrund"></div>
      <div class="form-row full"><label>Verksamhetsbeskrivning</label><input class="input" id="g_biz" value="${esc(state.meta?.business||'')}"></div>
    </div>
    <div class="row" style="margin:14px 0"><button class="btn primary" onclick="runGenerator()">Generera</button><span class="hint">Lokal generator (offline). Koden är förberedd för riktig AI.</span></div>
    <div id="genResults"></div></div>
    <div class="modal-foot"><button class="btn" onclick="closeModal()">Stäng</button></div>
  `);
  genFill();
}
function genFill(){ const n=nameById($('#g_name').value); if(n){ $('#g_meaning').value=n.background||''; } }
async function runGenerator(){
  const n=nameById($('#g_name').value); const tone=$('#g_tone').value;
  const ideas=await generateSlogans({name:n?.name, meaning:$('#g_meaning').value, business:$('#g_biz').value, tone});
  $('#genResults').innerHTML=`<div class="section-title">Förslag</div>${ideas.map(t=>`
    <div class="row" style="justify-content:space-between;padding:8px 10px;background:var(--surface-2);border-radius:8px;margin-bottom:6px">
      <span style="font-style:italic">“${esc(t)}”</span>
      <button class="btn small primary" onclick='addGeneratedSlogan(${JSON.stringify(t)},"${n?.id||''}","${tone}")'>＋ Spara</button>
    </div>`).join('')}`;
}
function addGeneratedSlogan(text,nameId,tone){
  const s={id:uid('s'),text,nameIds:nameId?[nameId]:[],language:'Svenska',tone,rating:0,comment:'',favorite:false,status:'Nytt',createdAt:nowISO()};
  state.slogans.unshift(s); save(); toast('Slogan sparad','good');
}

/* ============================================================
   9. IMPORT / EXPORT
   ============================================================ */
function downloadBlob(blob, filename){ const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000); }
function exportJSON(){ downloadBlob(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),'brand-studio-data.json'); toast('JSON exporterad','good'); }
function importJSON(ev){ const file=ev.target.files[0]; if(!file)return; const r=new FileReader(); r.onload=()=>{ try{ const data=JSON.parse(r.result); if(!data.names)throw new Error('Ogiltig fil'); state=data; migrate(); save(); toast('Data importerad','good'); applyTheme(); navigate('dashboard'); }catch(e){ toast('Import misslyckades: '+e.message,'bad'); } }; r.readAsText(file); ev.target.value=''; }
function exportCSV(){
  const head=['Namn','Förkortning','Kategori','Status','Huvudbetyg','Favorit','Kommentar','Skapad'];
  const rows=state.names.map(n=>[n.name,n.abbreviation,n.category,n.status,mainRating(n),n.favorite?'Ja':'Nej',(n.comment||'').replace(/\n/g,' '),fmtDate(n.createdAt)]);
  const csv=[head,...rows].map(r=>r.map(c=>`"${String(c==null?'':c).replace(/"/g,'""')}"`).join(',')).join('\n');
  downloadBlob(new Blob(['﻿'+csv],{type:'text/csv'}),'namn.csv'); toast('CSV exporterad','good');
}
function restoreSample(){ if(!confirm('Ersätta all nuvarande data med exempeldata?'))return; state=seedData(); save(); applyTheme(); toast('Exempeldata återställd','good'); navigate('dashboard'); }
function wipeAll(){ if(!confirm('Radera ALL data permanent? Detta kan inte ångras.'))return; if(!confirm('Är du helt säker?'))return; localStorage.removeItem(STORAGE_KEY); state=seedData(); state.names=[];state.slogans=[];state.logos=[];state.merch=[]; save(); toast('All data raderad'); navigate('dashboard'); }
function bulkImportNames(){
  const txt=$('#bulkNames').value.trim(); if(!txt){toast('Klistra in namn först','bad');return;}
  const lines=txt.split('\n').map(l=>l.trim()).filter(Boolean); let count=0;
  lines.forEach(line=>{
    const m=line.match(/^(.+?)\s*[\(\[](.+?)[\)\]]\s*$/);
    const n=blankName();
    if(m){ n.name=m[1].trim(); const inside=m[2].replace(/förkortning|förk\.?|akronym/gi,'').trim(); n.abbreviation=inside.split(/[,;]/)[0].trim(); n.background=m[2].trim(); }
    else n.name=line;
    state.names.unshift(n); count++;
  });
  save(); toast(count+' namn importerade','good'); navigate('names');
}

/* ============================================================
   10. TEMA, HJÄLP-HTML, INIT
   ============================================================ */
function opt(val,label,cur){ return `<option value="${esc(val)}" ${String(cur)===String(val)?'selected':''}>${esc(label)}</option>`; }
function emptyState(title,sub){ return `<div class="empty"><div class="em-ic">✨</div><h3>${esc(title)}</h3><p>${esc(sub)}</p></div>`; }

function applyTheme(){
  const t=state.settings.theme||'light';
  document.documentElement.setAttribute('data-theme',t);
  const lbl=t==='dark'?'☀ Ljust läge':'🌙 Mörkt läge';
  const b=$('#themeToggle'); if(b)b.textContent=lbl;
  const m=$('#themeToggleMobile'); if(m)m.textContent=t==='dark'?'☀':'🌙';
}
function toggleTheme(){ state.settings.theme=(state.settings.theme==='dark')?'light':'dark'; save(); applyTheme(); if(currentView==='settings')navigate('settings'); }

// Stjärnklick (event-delegation) — funkar i alla vyer och modaler
document.addEventListener('click', e=>{
  const star=e.target.closest('.stars:not(.readonly) .s');
  if(star){ const wrap=star.parentElement; const val=+star.dataset.val; wrap.dataset.value=val;
    $all('.s',wrap).forEach(s=>s.classList.toggle('fill', +s.dataset.val<=val)); }
});

// Navigation
$('#mainNav').addEventListener('click', e=>{ const b=e.target.closest('.nav-item'); if(b)navigate(b.dataset.view); });
$('#themeToggle').addEventListener('click', toggleTheme);
$('#themeToggleMobile').addEventListener('click', toggleTheme);
$('#hamburger').addEventListener('click', ()=>document.body.classList.toggle('nav-open'));
$('#scrim').addEventListener('click', ()=>document.body.classList.remove('nav-open'));
document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ closeModal(); document.body.classList.remove('nav-open'); } });

// Init
function init(){
  load();
  applyTheme();
  const start=(location.hash||'').replace('#','');
  navigate(VIEWS[start]?start:'dashboard');
}
init();

// Exponera funktioner för inline-onclick
Object.assign(window,{
  navigate,setFilter,resetFilters,toggleFav,toggleSelect,startCompareFromSelection,quickAddName,
  openNameModal,closeModal,saveNameModal,deleteName,addPC,rmPC,openDetailModal,detailSet,saveDetail,
  openSloganModal,saveSloganModal,deleteSlogan,toggleSloganFav,openGeneratorModal,genFill,runGenerator,addGeneratedSlogan,
  pickLogoName,newLogo,editLogo,updLogo,updLogoVariant,saveLogo,duplicateCurrentLogo,deleteLogo,setSelectedLogo,exportLogoPNG,exportLogoSVG,setLogoRating,
  merchSet,makeWinner,cmpToggle,toggleTheme,exportJSON,importJSON,exportCSV,restoreSample,wipeAll,bulkImportNames,
});
