// ----- QTE (timing logic here, drawing in FX or DOM fallback) -----
const FOEBASE={fight:4.8,elite:4.6,ghost:4.8,boss:4.4},HPM=1.6;// seconds per 1 Energy
const ccost=id=>{const c=CARDS[id];;return c?c.c+(c.r>=3?1:0):1};
// v42 Fencing loop: ASSAULT (enemy combo, QTE only) <-> COUNTER (bullet time, play cards without QTE). Parry-to-Deck buffs/jams hand cards.
const GILD={zero:{i:'0⚡',n:'ZERO-COST'},over:{i:'×1.5',n:'OVERCHARGED'},link:{i:'LINK',n:'INSTANT LINK'}};





/* v85 bot personalities: window.__bot (set by tools/playtest/bot.mjs --persona) replaces the fixed 'mix' odds while window.__auto is on.
   q:[P(perfect),P(miss)] one-shot QTEs (parry, dodge, shoot, flurry beats) · hit: chance per beat (heavy slashes, sigil, ultimate) · gun: share of gun damage · wk: weak-point share
   tap: FEVER taps/sec · core: core-interrupt success · od: OVERDRIVE 'perfect' (go on only after PERFECT) | 'always' | 'never'. No __bot = the old numbers. */




// ----- combat core -----
const cardVal=(id,lv)=>{const c=CARDS[id],e={...c.e},m=lvM(lv);if(e.dmg)e.dmg=Math.round(e.dmg*m);if(e.blk)e.blk=Math.round(e.blk*m);if(e.heal)e.heal=Math.round(e.heal*m);return e};
const effText=e=>{const t=[];if(e.dmg)t.push(TX('โจมตี ')+fmtC(e.dmg*DK)+(e.hits?'×'+e.hits:''));if(e.blk)t.push(TX('โล่ ')+e.blk);if(e.weak)t.push(TX('ศัตรูอ่อนแรง'));if(e.heal)t.push(TX('ฟื้น ')+e.heal);if(e.en)t.push(TX('เร่งชาร์จทีม'));if(e.draw)t.push(TX('จั่ว ')+e.draw);if(e.buff)t.push(TX('ทีมโจมตี +')+e.buff);return t.join(' · ')};
const linkText=e=>{const t=[];if(e.dmg)t.push('+'+fmtC(e.dmg*DK)+TX(' ดาเมจ'));if(e.hits)t.push(TX('ยิงเพิ่ม ')+e.hits+TX(' ครั้ง'));if(e.blk)t.push('+'+e.blk+TX(' โล่'));if(e.bash)t.push(TX('ดาเมจเท่าโล่'));if(e.draw)t.push(TX('จั่ว ')+e.draw);if(e.en)t.push(TX('เร่งชาร์จทีม'));return t.join(' · ')};
const mkF=(name,hp,deck,r)=>({name,hp,max:hp,blk:0,weak:0,str:0,buff:0,en:0,inc:1,deck:deck.slice(),draw:shuffle(r,deck.slice()),disc:[],hand:[],lastRole:null,st:{atk:0,def:0,sup:0,buf:0,link:0,perf:0},plays:{}});
// v20261202k: a new card fills the slot of the card just played (default); P.fillR = old style (always append on the right)



// v16e: face focal points for full-body art (x,y as fractions of the image). Auto-detected with an anime-face detector, then checked by hand.
// New character art: add an entry here; missing ids fall back to [.5,.12].


// v16: enemy-side numbers are shown ×DK (internal math stays small)
const DK=7919,fmtC=n=>{n=Math.max(0,n);return n>=1e9?(n/1e9).toFixed(2)+'B':n>=1e6?(n/1e6).toFixed(n>=1e8?0:n>=1e7?1:2)+'M':n>=1e4?(n/1e3).toFixed(n>=1e5?0:1)+'K':String(Math.round(n))},dDmg=a=>Math.max(1,Math.round(a*DK*(.93+Math.random()*.14))).toLocaleString('en-US');window.__dmgFmt=dDmg;


const capId=()=>{const c=P.cap;return c&&CARDS[c]&&P.own[c]?c:(P.deck||[]).find(id=>CARDS[id]&&CARDS[id].role==='atk'&&P.own[id])||null};

const CK=()=>{const c=capId();if(!c||!CPTK[c]||(typeof S!=='undefined'&&S.isTut)||!UNL().cap)return{};return CPTK[c]};



// v50 LINK recipes: 3 fixed role orders. Each step in order = small LINK (card's own LINK bonus); finishing all 3 = recipe effect.
// Progress is per recipe and carries over between Counter phases; the last card of one recipe can start the next (S-A-D-A-S = C then B).
const RCP={A:['atk','def','sup'],B:['def','atk','sup'],C:['sup','atk','def']};



// v51: recipes this card would finish now (hand icons) / does it break existing progress (2nd+ card only: a first card that starts a recipe is never punished)


// ----- v13 deck styles: half the deck in one role (3/4 = tier II), otherwise HARMONY -----
// v56: deck style comes from the recipe you close most this run (fork colour you keep choosing): A red→BLITZ, B blue→BASTION, C green→TACTICIAN




// v65 vertical slice: what one enemy hit really does if the parry is missed (same maths as hit()), the whole next enemy turn,
// and LAST STAND: a team that started the enemy turn at >= LS_TH of max HP survives a lethal turn at 1 HP (Hades/Zelda style)





















function ghostDeck(r,h,size,boost){const d=['mercury','mercury','sedna','sedna','ceres'];while(d.length<size)d.push(wpick(r,IDS,k=>{const c=CARDS[k];return(c.role==='atk'?.4+h.aggr:c.role==='def'?1.4-h.aggr:.6)*(c.r===3?boost*.35:c.r===2?boost:c.r===1?.7:1)}));return d}

