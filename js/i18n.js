// ===== i18n: the Thai source text is the key. lang/<code>.js maps it to each language.
// Code wraps text in TX("..."); data objects (cards, foes, elements...) are translated in place here, once, at load.
// Adding a language = add lang/xx.js + an entry in LANGS. Missing entries fall back to English, then Thai.
const LANGS={th:'ไทย',en:'English',ja:'日本語',zh:'中文'};
// Default is Thai for everyone (first playtest group is Thai, TUM 15 Dec 2026); a language the player picked is kept.
const LANG=(()=>{try{const q=typeof location!=='undefined'&&new URLSearchParams(location.search).get('lang');if(q&&LANGS[q])return q;const s=JSON.parse(localStorage.getItem('drf-lang'));if(LANGS[s])return s}catch(e){}return'th'})();
const I18N=(typeof window!=='undefined'&&window.I18N)||{};
function TX(s){if(LANG==='th'||s==null)return s;const d=I18N[LANG],e=I18N.en;return d&&d[s]!=null?d[s]:e&&e[s]!=null?e[s]:s}
const setLang=c=>{try{localStorage.setItem('drf-lang',JSON.stringify(c))}catch(e){}location.reload()};
(function(){if(LANG==='th')return;const TH=/[฀-๿]/;
 const tr=o=>{for(const k in o){const v=o[k];if(typeof v==='string'){if(TH.test(v))o[k]=TX(v)}else if(v&&typeof v==='object')tr(v)}};
 // story episodes stay Thai for now: they are rewritten for the new plot in phase 4
 [ROLE,CARDS,MOBS,ELITES,typeof PLFOES!=='undefined'?PLFOES:null,TUTFOE,GP,TY,TUT,BARK,CHOICE,DM,typeof ELEM!=='undefined'?ELEM:null,typeof MOVES!=='undefined'?MOVES:null].forEach(o=>o&&tr(o));
 if(typeof document!=='undefined'&&document.body&&document.createTreeWalker){document.documentElement.lang=LANG;const w=document.createTreeWalker(document.body,4);let n;while((n=w.nextNode())){const t=n.nodeValue,c=t.trim();if(c&&TH.test(c))n.nodeValue=t.replace(c,TX(c))}}})();
// language picker in the top bar
(function(){if(typeof document==='undefined'||!document.querySelector)return;const hud=document.querySelector('.hud');if(!hud)return;const s=document.createElement('select');s.id='lng';s.className='btn sm lng';s.setAttribute('aria-label','Language');
 for(const c in LANGS){const o=document.createElement('option');o.value=c;o.textContent='🌐 '+c.toUpperCase();o.title=LANGS[c];if(c===LANG)o.selected=true;s.appendChild(o)}s.addEventListener('change',()=>setLang(s.value));hud.appendChild(s)})();
