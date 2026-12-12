/* Multiplier combo mode (TUM 12 Dec, spec v2: https://claude.ai/artifact/95LuWUGUA1BvYiDWEsEVAw). Off by default: ?mult=1 turns it on for this tab, ?mult=0 turns it off.
   Cards of one colour multiply ONE equation (red ⚔ 100 · blue 🛡 30 · green ✚ 20); the turn releases all equations at once (F / "ปล่อยพลัง!" / time out).
   This file holds only what other files need early: the switch, the number scales and the card table. The fight logic + UI is js/src/39r-mult.js. */
const MULT=(()=>{try{const q=new URLSearchParams(location.search).get('mult');if(q==='1')sessionStorage.setItem('drf-mult','1');else if(q==='0')sessionStorage.removeItem('drf-mult');return sessionStorage.getItem('drf-mult')==='1'||(typeof window!=='undefined'&&!!window.__mult)}catch(e){return typeof window!=='undefined'&&!!window.__mult}})();
/* HX: team HP, heals and enemy hits ×10 so they sit next to the shield/heal bases (30/20).
   MC_K: enemy HP in mult mode = the old internal HP × MC_K (star-1 fight ~3,000); numbers on screen are real (no ×7,919). */
const HX=MULT?10:1,MC_K=40,MC_TK={fight:1,elite:.7,ghost:.7,boss:.16},MC_PL=.83,MCK=()=>MULT?MC_K:1;
const MC_BASE={atk:100,def:30,sup:20},MC_CAP={boss:.3,elite:.45,ghost:.45},MC_SIDE=['weak','draw','en','bash'];
/* multiplier @ cost by rarity (spec table). N ×2@1 · SR ×2@1 with a side effect, else ×4@2 · SSR ×3@1 plain, else ×5@2 · UR/CPT ×6@2 with a side effect, else ×10@3 · quaoar ×1@0 */
const MC_PUR={bf_mul:{x:3,c:1,n:'ดาบสองคม',sk:'DOUBLE EDGE',dot:.05,t:'−5% HP ต้นตา ×2'},bf_atk:{x:5,c:1,n:'โอเวอร์ไดรฟ์',sk:'OVERDRIVE',dot:.1,t:'−10% HP ต้นตา ×2'},bf_crit:{x:8,c:2,n:'เผาพลัง',sk:'BURN OUT',burn:1,t:'ตาศัตรูโดน ×1.5 · ⚡−1'},bf_all:{x:16,c:2,n:'เดิมพันสุดท้าย',sk:'ALL-IN',allin:1,t:'ปล่อยแล้ว HP เหลือ 1'}};
const mcSide=id=>{const e=(CARDS[id]&&CARDS[id].e)||{};return MC_SIDE.some(k=>e[k])};
function mcOf(id){const c=CARDS[id];if(!c)return null;mcOf.m=mcOf.m||{};if(mcOf.m[id])return mcOf.m[id];let v;
 if(MC_PUR[id])v={x:MC_PUR[id].x,c:MC_PUR[id].c};else if(id==='quaoar')v={x:1,c:0};
 else{const s=mcSide(id),r=c.r||0;v=r===0?{x:2,c:1}:r===1?(s?{x:2,c:1}:{x:4,c:2}):r===2?(s||c.c>=2?{x:5,c:2}:{x:3,c:1}):(s?{x:6,c:2}:{x:10,c:3})}
 return mcOf.m[id]=v}
/* purple cards: the old ★ buff cards take the risky multipliers in this mode (same ids, so saves and rewards keep working) */
if(MULT&&typeof CARDS!=='undefined'){try{if(CARDS.bf_crit&&!CARDS.bf_all){CARDS.bf_all={...CARDS.bf_crit,bf:'all',r:3,e:{},bs:{}}}
 for(const k in MC_PUR){const c=CARDS[k],m=MC_PUR[k];if(!c)continue;c.n=m.n;c.sk=m.sk;c.c=m.c;c.bt=[`×${m.x} · ${m.t}`,m.t]}}catch(e){}}
