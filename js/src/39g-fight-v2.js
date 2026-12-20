/* UI v2 Phase 3 (TUM-approved Gemini mockup ui-mockups/antigravity-v2/01-fight-hud.html), part 1: top telemetry row.
   PC / landscape (body.hud2): the mockup's 3-block top row: [stage chip + pause + O2] [foe bar: name, enrage timer, HP numbers,
   24 HP segments, 8 CORE BREAK cells] [ENEMY NEXT MOVE card]. Markup and class names copy the mockup; CSS lives in css/fight-v2.css.
   Live updaters keep working through the same hooks: .foeinfo .hpn / .foe-segs (hpUI), .brk (brkUI), #tlt #tlb (enrage clock),
   #itm #ftb #ftt (next-move clock). Active with HUD3 (?hud=3) in landscape; portrait keeps its own layout for now. */
const V2=()=>false;
/* phone portrait (TUM 10 Dec): only the top row follows the mockup; the enemy HP bar keeps the current style with CORE BREAK beside it */


/* HP: 24 segments of the current HP layer; cells lost in the last hit stay pale for a moment (.lg), like the old lag bar */


/* CORE BREAK: 8 slanted cells + tag (the game's own Break count, so a 3-cell foe shows 3 cells) */

/* next move: the same facts as intentOf(), split into the mockup's damage / name / instruction slots */





/* phone portrait top row (mockup @media max-width 820px): [stage chip] [pause] [O2] in one line */


/* next-move clock text: v2 card shows just the seconds ("7.0s"); the old bubble keeps " ×N · 7.0 วิ" */

/* rotating the phone/turning the window flips body.hud2: repaint the fight so the right HUD markup is used */

/* ===== Zodiac board, UI v2 (TUM 10 Dec: the mockup's ARIES panel, on the game's own see-through nebula gradient) =====
   Mockup 01 .aries-float: head "♈ ARIES · ★ i/n", stars as role-coloured rings with a dot, the star to play now is big and beats,
   the next stars carry "★1 โจมตี", "2 โล่", "3 ฟื้นฟู" (order from now + role). Same hooks as the old board, so zdState(),
   zdStarAt(), the chain-shot tap and every effect keep working: .zst[data-i|x|y] (.on .nx .dk .uk .fk .bf), .zcore, .zl, .zgd. */


/* board layout (TUM 11 Dec: 6-9 star boards were squeezed into a 240x130 box, so the rings touched and the shape was lost).
   The board keeps the mockup width (240) and the mockup scale (×3 max) but grows taller for tall signs (up to ZV_HMAX),
   then any two stars still closer than ZV_SEP are pushed apart a little, so every star sits on its own and the sign still reads.
   Cached per constellation (z.v) so zdUI can size the panel before the SVG is built. */



/* TUM 11 Dec (3C): a chained star wears two steel chains crossed over it + a red padlock (shown only on .dk) */
const ZCH3=(()=>{const ln=(x1,y1,x2,y2,n)=>{let o='';const a=(Math.atan2(y2-y1,x2-x1)*180/Math.PI).toFixed(0);for(let i=0;i<=n;i++){const x=(x1+(x2-x1)*i/n).toFixed(1),y=(y1+(y2-y1)*i/n).toFixed(1),f=i%2===0;o+=`<ellipse cx="${x}" cy="${y}" rx="${f?4.6:3.8}" ry="${f?2.6:1.2}" transform="rotate(${a} ${x} ${y})"/>`}return o};
 return`<g class="zch3" aria-hidden="true"><g class="zch3l">${ln(-17,-17,17,17,6)}${ln(17,-17,-17,17,6)}</g><g class="zch3k" transform="translate(15 13)"><path d="M-4.5 -1.5 V-5 A4.5 4.5 0 0 1 4.5 -5 V-1.5"/><rect x="-6.5" y="-2" width="13" height="10" rx="2"/><circle cx="0" cy="2.4" r="1.6"/></g></g>`})();
/* TUM 12 Dec (mockup B): our shield is one thin chamfered glass pane along the top of the dock. Lit width grows from the
   centre in proportion to the shield; a dashed guide shows the full wall. One static SVG (no looping animation, no filter). */


/* the shield takes a hit: a flash + cracks where it landed on the pane, and a chip "🛡 โล่กันได้ −N" (+ red "−M ทะลุ" for what got through).
   Drawn in a short-lived fixed layer over the pane so a HUD re-render can't cut it off; removed after ~1.1s. */


/* star captions: the star to play now = "★1 role", the next two = "2 role", "3 role"; a fork star shows both roles */

/* the ✦ button under the board (mockup .wild-orb-btn "✦ จุดดาวอิสระ C"). Same action as wildBtn(); the pips show how many ✦ are held
   (the mockup button has no count, but ✦ is a resource: 0-2). PC key C (D still works). */


/* ===== Part 2: bottom command dock (mockup 01 .bot-dock) =====
   [left: ARK-37 gun + TEAM ULT / TEAM HP (ECG) + ENERGY] [centre: 4 hero cards Q W E R (+ the DOUBLE slot, kept)] [right: end turn early F, NEXT 2, turn clock | room for the sword]
   Live hooks kept: #ammoui (ammoUI), [data-a=sync], #ent + #enb (energy), #phs #phl #phb #pht (turn clock), .hand [data-a=play] + .chg (tickUI). */




/* card face value, from the same numbers as outChips(): the main effect big, the ตรงดาว (LINK) bonus on the star line */



/* TUM 12 Dec: the plate is drawn filled on every HUD render (it used to start empty and only gunStep() filled it during the
   counter phase, so it vanished whenever the HUD re-rendered in assault/QTE). data-k matches ammoUI()'s key so live updates still work. */

/* ammo plate (mockup .gun-plate): written by ammoUI() into #ammoui */

/* ===== Part 3: COMMANDER callout (mockup .callout): the game's own speaker box #bark (hero barks, No.37, NOVA hints) in the mockup frame.
   PC only (the mockup hides it on phones). Sits on the left, 20px above the bottom dock; red frame while TEAM HP is critical. */
let v2BotTop=null;if(typeof addEventListener==='function')addEventListener('resize',()=>{v2BotTop=null});
function v2Callout(el){const bot=V2()&&document.querySelector('#app .v2bot'),on=!!bot;el.classList.toggle('v2co',on);if(!on){['top','bottom'].forEach(k=>el.style.removeProperty(k));return}
 const apply=t=>{el.style.setProperty('top','auto','important');el.style.setProperty('bottom',Math.round(innerHeight-t+20)+'px','important')};
 if(v2BotTop!=null&&bot===v2Callout._b){apply(v2BotTop);return}
 const go=()=>{if(!bot.isConnected)return;const d=bot.getBoundingClientRect();if(d.height>0){v2BotTop=d.top;v2Callout._b=bot;apply(d.top)}};
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(go);else go()}
