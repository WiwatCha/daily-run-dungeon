// v55/v56 LINK core = Zodiac. Each foe shows a zodiac constellation on the left of the stage: every star is one card,
// its colour is the role (red ⚔ / blue ⛨ / green ✚), its number is the order. Play the card that matches the lit star.
// - Behind the scenes the star order is a chain of LINK recipes (A/B/C) that overlap, so every 3rd star closes a recipe
//   (big "save point" star). A wrong card sends the chain back to the last save point (and COUNTER-CHARGE +1 hit).
// - Card damage: on-star ×0.6, save-point star ×1, off-star ×0.2 (FEVER: no penalty). Recipes fire as before.
// - All stars lit = SUPERNOVA. ✦ Echo (player-facing: Wildcard / ดาวแทน) (from PERFECT QTEs) stands in for one wrong card.
// - QTE/intercept only reduce damage taken (v54).

const ZROLE_C={atk:'#ff4d5e',def:'#3db9ff',sup:'#4fe08f',buf:'#b46cff'};
// 12 zodiac signs as one path of 7 stars each (0..100 box). Fewer stars take a subset of the same path.
// v58 (TUM #6): shapes follow the real constellations. [th, en, points, lines, symbol]; the first N points are the playable stars
// (6 normal, 9 boss, 3 on the first learning floors), the rest are faint background stars. Lines join stars by index.
const ZSIGN={aries:['เมษ','ARIES',[[88,30],[64,38],[50,46],[44,58],[30,66],[16,60],[72,20],[24,40],[56,72]],[[0,1],[1,2],[2,3],[3,4],[4,5],[0,6],[5,7],[3,8]],'♈'],
 taurus:['พฤษภ','TAURUS',[[12,16],[28,32],[38,46],[52,56],[64,44],[74,30],[86,12],[84,72],[60,72]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[3,8],[8,7]],'♉'],
 gemini:['เมถุน','GEMINI',[[16,86],[22,60],[25,36],[22,14],[40,10],[44,34],[50,58],[56,84],[70,44],[6,42]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[2,5],[5,8],[2,9]],'♊'],
 cancer:['กรกฎ','CANCER',[[44,8],[46,28],[50,46],[54,62],[72,82],[38,68],[26,88],[66,26],[86,90]],[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[1,7],[4,8]],'♋'],
 leo:['สิงห์','LEO',[[30,70],[30,52],[36,36],[66,38],[92,56],[68,66],[29,20],[16,10],[8,24]],[[0,1],[1,2],[2,6],[6,7],[7,8],[2,3],[3,4],[4,5],[5,0],[3,5]],'♌'],
 virgo:['กันย์','VIRGO',[[50,86],[46,64],[38,47],[24,40],[10,30],[48,30],[60,14],[68,54],[88,60]],[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[1,7],[7,8]],'♍'],
 libra:['ตุลย์','LIBRA',[[50,12],[28,38],[40,62],[64,56],[74,32],[82,82],[22,82],[12,58],[58,32]],[[0,1],[1,2],[2,3],[3,4],[4,0],[3,5],[2,6],[1,7]],'♎'],
 scorpius:['พิจิก','SCORPIUS',[[8,12],[13,25],[26,32],[34,42],[42,54],[48,68],[52,84],[68,92],[84,86],[92,72],[84,62],[6,38]],[[0,1],[1,11],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10]],'♏'],
 sagittarius:['ธนู','SAGITTARIUS',[[18,58],[32,70],[36,50],[44,30],[56,48],[68,42],[62,66],[82,56],[80,28]],[[0,1],[0,2],[1,2],[2,3],[3,4],[2,4],[4,5],[4,6],[1,6],[5,7],[6,7],[5,8]],'♐'],
 capricornus:['มังกร','CAPRICORNUS',[[10,22],[18,32],[36,66],[52,80],[66,74],[86,48],[92,30],[70,44],[44,52]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,1]],'♑'],
 aquarius:['กุมภ์','AQUARIUS',[[10,20],[28,28],[44,22],[58,34],[70,28],[82,40],[60,54],[48,68],[36,86],[70,80]],[[0,1],[1,2],[2,3],[3,4],[4,5],[3,6],[6,7],[7,8],[6,9]],'♒'],
 pisces:['มีน','PISCES',[[14,88],[30,77],[48,67],[64,58],[78,52],[90,42],[82,32],[70,40],[20,64],[24,40],[30,14]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,4],[0,8],[8,9],[9,10]],'♓']};


const zHash=s=>{let h=7;for(const ch of String(s||''))h=(h*31+ch.charCodeAt(0))>>>0;return h};
// planet 1 is the learning planet until it is cleared: systems unlock floor by floor
const lrnPl=()=>!!(S&&S.camp&&S.run&&(S.run.pi||0)===0&&typeof PLANETS!=='undefined'&&!((P.camp&&P.camp.clear)||[]).includes(PLANETS[0].id));
const runFloor=()=>{const r=S.run;return r&&r.at?r.at[0]:r&&r.room||0};
// floor 1: cards + zodiac only (floor 2 adds QTE)
// floor 3 adds Echo


// v56: a constellation is 1–3 segments of 3 stars. Each segment is one recipe (A/B/C); its FIRST star is a fork that
// accepts either of two colours, and the colour you play picks the recipe (the next two stars then light up in its order).
// Card damage is flat ×0.5 (on or off the stars); the real damage is the recipe at the closing star × Mult.
// Mult starts at 1 each segment: each on-star card adds by rarity (N .15 · SR .25 · SSR .4 · UR .6), doubled on the closing star.
// Wrong star = back to the segment's first star (Mult reset) + enemy +1 hit + Form −4 + LINK streak reset. Nothing else.



// v59 (TUM #5): ONE colour per star. No fork stars: each segment's recipe is picked when the constellation appears.
// Purple ★ Buff star = the middle star of 1 segment (boss: 2) once the learning floors are done: ANY card lights it,
// a Buff card on it gets its powered effect. A Buff card anywhere else = base effect, the line neither moves nor breaks.
const bfOn=()=>!S.isTut&&!(lrnPl()&&runFloor()<4);




const zdBs=(z,i)=>!!(z&&z.bs&&z.bs.includes(i==null?z.i:i));



// how a card will count BEFORE it is applied: {on, cp, lk, ew, off, lost, fev, dk, role, r}






// v56 dark stars: a MISSED parry lets the enemy cover our next star; shoot it (tap it / gun) before the line can continue




// v59 Buff card effects. pw = played on the purple ★ star (powered).

// captain (or No.37) speaks short hints with a mood portrait while hints are on

// v53 hint tiers (Aura): 2 = full (star-coloured glow + best-card nudge), 1 = small colour dot only, 0 = nothing.
// Planet 1: floors 1–4 full, 5–7 dot, from floor 8 off (popup once). Options can force it back on, Normal only.



const astTag=()=>S.run&&S.run.ast?`<b class="asttag" title="${TX('เปิดตัวช่วย LINK ในตัวเลือกเกม')}">Assist</b>`:'';
// best-card helper: zodiac first

// QTE rhythm (n normal, f fast, s slow, b breathe, h feint): v80 random bag per fight, see qPat in 39c-foe-variety.js
