// ===== Daily Run Dungeon: game data (original characters, story, enemies) =====
const ROLE={buf:{n:'เสริม',c:'var(--buf)',h:'#b46cff',d:'การ์ดเสริม ลงบนดาวเสริมพลัง ★ ได้พลังเต็ม'},atk:{n:'จู่โจม',c:'var(--atk)',h:'#ff4d6d',d:'ลดเลือดศัตรู ทำให้ชนะเร็ว'},def:{n:'ปกป้อง',c:'var(--def)',h:'#3db9ff',d:'สร้างโล่ กันดาเมจตอนศัตรูโจมตี (โล่ใช้ได้จนศัตรูโจมตีครั้งถัดไป)'},sup:{n:'สนับสนุน',c:'var(--sup)',h:'#4fe08f',d:'ฟื้นเลือด เพิ่มพลัง จั่วการ์ด ให้ทีมเล่นได้มากขึ้น'}};
const RAR=[['N','#aeb8cf'],['SR','#c08cff'],['SSR','#ffd166'],['UR','#ff6bd5'],['CPT','#ff8a3d']];
const CARDS={
mercury:{sk:'ควิกซิลเวอร์เรน',n:'เมอร์คิวรี',role:'atk',r:0,c:1,e:{dmg:2,hits:3},lk:{after:'def',e:{dmg:2}},q:'ยิงได้เร็วกว่านี้อีก! ดูนะ!',L:{h:'#e9e6f0',eye:'#6b7cff',s:'bob',a:'ribbon',o:'#cfd6e6'}},
pluto:{sk:'อันเดอร์เวิลด์บัสเตอร์',n:'พลูโต',role:'atk',r:1,c:1,e:{dmg:5,weak:1},lk:{after:'def',e:{dmg:5}},q:'ฮึๆ ใครขวางทาง ก็ระเบิดทิ้งให้หมด',L:{h:'#3b2a6b',eye:'#ffcc33',s:'bob',a:'visor',o:'#241433'}},
neptune:{sk:'ไทดัลบาร์ริเออร์',n:'เนปจูน',role:'def',r:2,c:2,e:{blk:12,heal:5},lk:{after:'sup',e:{blk:5}},q:'คลื่นของฉันจะปกป้องทุกคนเอง~',L:{h:'#1e2a6e',eye:'#7c8cff',s:'long',a:'ribbon',o:'#e8f2ff'}},
uranus:{sk:'แอบโซลูทซีโร่',n:'ยูเรนัส',role:'atk',r:3,c:2,e:{dmg:18,weak:1},lk:{after:'def',e:{dmg:8}},q:'...เป้าหมายถูกล็อกแล้ว ไม่มีทางหนี',L:{h:'#bcd4ff',eye:'#d9e6ff',s:'long',a:'visor',o:'#dfe8f7'}},
ceres:{sk:'กรีนบลูมฮีล',n:'ซีรีส',role:'sup',r:0,c:1,e:{heal:6},lk:{after:'atk',e:{draw:1}},q:'ต้นไม้ที่ปลูกไว้ ออกดอกแล้วนะ!',L:{h:'#8a5a2b',eye:'#5fbf5f',s:'bob',a:'headset',o:'#7a6a40'}},
sedna:{sk:'ฟรอสต์บาร์ริเออร์',n:'เซดนา',role:'def',r:0,c:1,e:{blk:7},lk:{after:'atk',e:{blk:4}},q:'หนาวแค่ไหน ฉันก็ไม่ถอย',L:{h:'#9fd8ff',eye:'#3db9ff',s:'bob',a:'visor',o:'#dfe8f7'}},
haumea:{sk:'ริงเรลช็อต',n:'เฮาเมอา',role:'atk',r:1,c:1,e:{dmg:8},lk:{after:'def',e:{dmg:3}},q:'วงแหวนล็อกเป้าแล้ว ยิง!',L:{h:'#c9c3a0',eye:'#7ddc7d',s:'bob',a:'visor',o:'#8a8466'}},
eris:{sk:'แชโดว์เบิร์สต์',n:'อีริส',role:'atk',r:1,c:1,e:{dmg:4,hits:2},lk:{after:'atk',e:{hits:1}},q:'...ไม่มีใครเห็นฉันมาหรอก',L:{h:'#2a2140',eye:'#b48cff',s:'bob',a:'visor',o:'#1d1a2b'}},
makemake:{sk:'ดอมชิลด์',n:'มาเคมาเค',role:'def',r:1,c:1,e:{blk:8},lk:{after:'atk',e:{bash:1}},q:'หลบหลังโล่ฉันไว้นะ!',L:{h:'#d8dde8',eye:'#ff9a3d',s:'bob',a:'visor',o:'#cfd6e6'}},
vesta:{sk:'แฟนธอมทวินส์',n:'เวสต้า',role:'atk',r:1,c:1,e:{dmg:3,hits:3},lk:{after:'sup',e:{hits:1}},q:'สองกระบอก สองเท่าความมันส์~',L:{h:'#5b3fd1',eye:'#5ad7ff',s:'bob',a:'visor',o:'#1b1d26'}},
charon:{sk:'มาร์คออฟคารอน',n:'คารอน',role:'sup',r:2,c:1,e:{weak:1,buff:2},lk:{after:'atk',e:{draw:1}},q:'ชี้เป้าให้แล้ว ที่เหลือฝากด้วย',L:{h:'#dfe4ef',eye:'#9fb6d9',s:'long',a:'headset',o:'#5d6475'}},
saturn:{sk:'โรสริงเบเนดิกชัน',n:'แซทเทิร์น',role:'sup',r:2,c:1,e:{heal:8},lk:{after:'def',e:{draw:1}},q:'กุหลาบดอกนี้ ให้คุณคนเดียวนะ',L:{h:'#eceaf2',eye:'#e0627a',s:'bob',a:'ribbon',o:'#f2f2f7'}},
quaoar:{sk:'ควอนตัมรีบูต',n:'ควาโออาร์',role:'sup',r:2,c:0,e:{en:1,draw:1},lk:{after:'sup',e:{en:1}},q:'ระบบพร้อม ชาร์จพลังเต็ม!',L:{h:'#3a2470',eye:'#7dff9a',s:'bob',a:'visor',o:'#2a1a4a'}},
jupiter:{sk:'ธันเดอร์เรลกัน',n:'จูปิเตอร์',role:'atk',r:2,c:2,e:{dmg:19},lk:{after:'sup',e:{dmg:5}},q:'สายฟ้าของฉัน ไม่เคยพลาดเป้า',L:{h:'#2a3f9e',eye:'#ffd166',s:'bob',a:'visor',o:'#22348f'}},
pallas:{sk:'กาตลิงเฮลสตอร์ม',n:'พัลลาส',role:'atk',r:3,c:2,e:{dmg:3,hits:7},lk:{after:'def',e:{hits:2}},q:'กระสุนยังเหลืออีกเยอะ เข้ามาเลย!',L:{h:'#e6e9f2',eye:'#8a93b5',s:'long',a:'visor',o:'#1d1f27'}},
titan:{el:'light',sk:'ไททันฟอร์เทรส',n:'ไททัน',role:'def',r:3,c:2,e:{blk:16,buff:2},lk:{after:'atk',e:{blk:6}},q:'อยู่ข้างหลังพี่ไว้ ไม่มีอะไรผ่านไปได้หรอก',L:{h:'#e0b24a',eye:'#ffb347',s:'long',a:'visor',o:'#1c2a4a'}},
io:{el:'fire',sk:'โวลคานิกเบรกเกอร์',n:'ไอโอ',role:'atk',r:1,c:1,e:{dmg:4,hits:2},lk:{after:'def',e:{dmg:4}},q:'ร้อนไม่พอเหรอ? งั้นเติมไฟอีก!',L:{h:'#e2512a',eye:'#ffc23d',s:'bob',a:'visor',o:'#1a1412'}},
europa:{el:'water',sk:'ไอซ์คริสตัลแคร์',n:'ยูโรปา',role:'sup',r:2,c:1,e:{heal:5,draw:1},lk:{after:'def',e:{heal:3}},q:'เจ็บตรงไหน บอกฉันได้เลยนะ~',L:{h:'#cfe8f5',eye:'#7be0a0',s:'long',a:'ribbon',o:'#f2f7f2'}},
triton:{el:'water',sk:'รีเวิร์สไทด์',n:'ไทรทัน',role:'def',r:1,c:1,e:{blk:4,weak:1},lk:{after:'sup',e:{blk:3}},q:'กระแสน้ำของฉัน ไหลย้อนกลับได้นะ',L:{h:'#1f8a9a',eye:'#4fd1b0',s:'long',a:'visor',o:'#2a2f38'}},
phobos:{el:'dark',sk:'เฟียร์สติงเกอร์',n:'โฟบอส',role:'atk',r:1,c:1,e:{dmg:4,weak:1},lk:{after:'sup',e:{dmg:3}},q:'ชู่ว... อย่าเพิ่งร้องนะ',L:{h:'#8a2a4a',eye:'#ff3355',s:'bob',a:'visor',o:'#14121a'}},
hyperion:{el:'light',sk:'โซลาร์เฮโล',n:'ไฮเปอเรียน',role:'sup',r:3,c:2,e:{heal:11,buff:3},lk:{after:'atk',e:{draw:1}},q:'แสงของฉันจะนำทางทุกคนเอง',L:{h:'#f3e7c0',eye:'#ffcf4a',s:'long',a:'ribbon',o:'#f7f3ea'}},
umbriel:{el:'dark',sk:'อีคลิปส์รีเปอร์',n:'อัมเบรียล',role:'atk',r:3,c:2,e:{dmg:6,hits:3,weak:1},lk:{after:'sup',e:{hits:1}},q:'เงามืดกลืนกินทุกอย่าง... รวมถึงเธอด้วย',L:{h:'#1a1028',eye:'#b066ff',s:'long',a:'visor',o:'#1b1024'}},
ganymede:{el:'earth',sk:'แกรนด์บาสเตียน',n:'แกนีมีด',role:'def',r:3,c:2,e:{blk:12,bash:1},lk:{after:'atk',e:{blk:6}},q:'มาเลย! ยิ่งตีแรง ยิ่งเด้งกลับแรง!',L:{h:'#6b4a2a',eye:'#ffb347',s:'bob',a:'visor',o:'#4a5a2a'}},
callisto:{el:'thunder',sk:'วอลต์เรลสตอร์ม',n:'คาลลิสโต',role:'atk',r:3,c:2,e:{dmg:7,hits:3},lk:{after:'def',e:{dmg:6}},q:'ช้าไปแล้ว! สายฟ้าของฉันถึงก่อนเสมอ!',L:{h:'#f4e45a',eye:'#3de0ff',s:'long',a:'visor',o:'#1a1a14'}},
amalthea:{el:'fire',sk:'เบลซนัคเคิล',n:'อมาลธีอา',role:'atk',r:2,c:1,e:{dmg:9},lk:{after:'def',e:{dmg:4}},q:'หมัดนี้ร้อนกว่าที่คิดนะ~',L:{h:'#d6283a',eye:'#ff9a3d',s:'long',a:'ribbon',o:'#2a1214'}},
titania:{el:'fire',sk:'ฟีนิกซ์แดนซ์',n:'ไททาเนีย',role:'sup',r:2,c:1,e:{heal:6,buff:1},lk:{after:'atk',e:{heal:3}},q:'เปลวไฟของฉันไม่เผา แต่โอบกอดนะ',L:{h:'#ff8a80',eye:'#ffd166',s:'long',a:'ribbon',o:'#fff1e0'}},
ariel:{el:'wind',sk:'เกลริงคัตเตอร์',n:'แอเรียล',role:'atk',r:1,c:1,e:{dmg:3,hits:3},lk:{after:'sup',e:{hits:1}},q:'ลมพาไปทุกที่ ไปกันเลย!',L:{h:'#9ff0c8',eye:'#2ec4b6',s:'bob',a:'headset',o:'#f0fff8'}},
rhea:{el:'earth',sk:'สโตนแท็บเล็ตการ์ด',n:'เรีย',role:'def',r:1,c:1,e:{blk:6,heal:2},lk:{after:'sup',e:{blk:4}},q:'ห-หลบหลังฉันก่อนนะ... ฉันไหว',L:{h:'#6b6a3a',eye:'#7ddc7d',s:'long',a:'ribbon',o:'#5a4a2a'}},
miranda:{el:'thunder',sk:'สแตติกโดม',n:'มิแรนดา',role:'def',r:2,c:1,e:{blk:6,weak:1},lk:{after:'atk',e:{bash:1}},q:'สนามพลังพร้อม ห้ามใครเข้าใกล้',L:{h:'#d8dbe6',eye:'#a07cff',s:'long',a:'headset',o:'#1e2a5a'}},
enceladus:{el:'water',sk:'ไกเซอร์ฮีลลิ่ง',n:'เอนเซลาดัส',role:'sup',r:2,c:1,e:{heal:4,en:1},lk:{after:'def',e:{draw:1}},q:'ง่วงจัง... แต่ฮีลให้ก่อนนะ',L:{h:'#7fd8ff',eye:'#3d8bff',s:'long',a:'ribbon',o:'#eafaff'}}};
// ===== v19 captain-class heroines (r:4 CPT, cpt:1) — not in gacha/reward pools; join by clearing their element planet =====
Object.assign(CARDS,{
scarlet:{cpt:1,pl:'ignis',el:'fire',sk:'แนวหน้าเพลิงพิฆาต',n:'สการ์เล็ต',role:'atk',r:4,c:2,e:{dmg:7,hits:3,weak:1},lk:{after:'def',e:{dmg:4}},q:'ตามฉันมา No.37 แนวหน้าเป็นของฉันเอง',L:{h:'#e0261c',eye:'#ffb347',s:'long',a:'visor',o:'#1a0d0d'}},
linda:{cpt:1,pl:'voltis',el:'thunder',sk:'สตอร์มโดรนเน็ต',n:'ดร.ลินดา',role:'sup',r:4,c:1,e:{en:1,draw:1,buff:3},lk:{after:'atk',e:{en:1}},q:'ตัวแปรครบแล้ว ผลลัพธ์คือชัยชนะของเรา',L:{h:'#dfe4ef',eye:'#5ad7ff',s:'long',a:'visor',o:'#1e2a5a'}},
riptide:{cpt:1,pl:'aquaris',el:'water',sk:'แอบิสซอลช็อต',n:'ริปไทด์',role:'atk',r:4,c:2,e:{dmg:20,weak:1},lk:{after:'sup',e:{dmg:8}},q:'...นัดเดียว พอแล้ว',L:{h:'#1c2a6b',eye:'#5ad7ff',s:'long',a:'visor',o:'#14203a'}},
granite:{cpt:1,pl:'terra',el:'earth',sk:'ไอรอนเมาน์เทน',n:'แกรนิต',role:'def',r:4,c:2,e:{blk:15,bash:1},lk:{after:'atk',e:{blk:6}},q:'ยิงมาให้หมดแม็กเลย! ป้อมนี้ไม่มีวันพัง!',L:{h:'#5a3a1e',eye:'#ffb347',s:'bob',a:'visor',o:'#4a5a2a'}},
tempest:{cpt:1,pl:'zephyra',el:'wind',sk:'ทวินเกลเรน',n:'เทมเพสต์',role:'atk',r:4,c:1,e:{dmg:3,hits:4},lk:{after:'sup',e:{hits:2}},q:'ตามให้ทันนะ~ ลมไม่รอใครหรอก!',L:{h:'#a8f0c8',eye:'#2ec47a',s:'long',a:'headset',o:'#f0fff8'}},
solaris:{cpt:1,pl:'lumen',el:'light',sk:'เฮโลแห่งรุ่งอรุณ',n:'โซลาริส',role:'sup',r:4,c:2,e:{heal:10,buff:3,blk:8},lk:{after:'def',e:{heal:4}},q:'แสงนี้จะไม่ดับ ตราบที่พวกเธอยังยืนอยู่',L:{h:'#f3d77a',eye:'#ffcf4a',s:'long',a:'ribbon',o:'#f7f3ea'}},
vesper:{cpt:1,pl:'noxa',el:'dark',sk:'ไนท์ฟอลบัสเตอร์',n:'เวสเปอร์',role:'atk',r:4,c:2,e:{dmg:10,hits:2,weak:1},lk:{after:'atk',e:{hits:1}},q:'ความมืดไม่ได้น่ากลัว... คนที่อยู่ในนั้นต่างหาก',L:{h:'#1a1028',eye:'#ff3355',s:'long',a:'visor',o:'#140c1e'}}});
// v59 (TUM #5) Buff cards ★ (purple): tactic chips, not crew. Run-only: one at the start of a run (after the learning floors)
// and from rewards. Never in the shop/collection. On a purple ★ star = powered effect (bs); anywhere else = base effect (e) and
// the Zodiac line neither moves nor breaks.
Object.assign(CARDS,{
bf_atk:{bf:'atk',sk:'OVERDRIVE',n:'โอเวอร์ไดรฟ์',role:'buf',r:1,c:1,e:{buff:2},bs:{buff:5},bt:['ทีมตี +2/ฮิต','★ ทีมตี +5/ฮิต'],lk:{after:'buf',e:{}},q:''},
bf_mul:{bf:'mul',sk:'COMBO AMP',n:'แอมป์คอมโบ',role:'buf',r:1,c:1,e:{},bs:{},bt:['Mult +0.3','★ Mult +1.0'],lk:{after:'buf',e:{}},q:''},
bf_crit:{bf:'crit',sk:'CRIT LENS',n:'เลนส์คริ',role:'buf',r:1,c:1,e:{},bs:{},bt:['คริ +30% ×2 ใบ','★ คริแน่ ×3 ใบ'],lk:{after:'buf',e:{}},q:''}});
const BF_IDS=Object.keys(CARDS).filter(k=>CARDS[k].bf);
// captain passives (only the one set as captain is active)
const CPTK={scarlet:{atkChg:.2,blaze:1,t:'【เปลวไฟต่อเนื่อง】เล่นการ์ดจู่โจมติดกัน ดาเมจ +15% ซ้อนได้ 4 ชั้น (สลับไปเล่นบทบาทอื่น ชั้นจะหาย) · การ์ดจู่โจมชาร์จเร็วขึ้น 20%'},
 linda:{allChg:.12,ovc:1,t:'【โอเวอร์คล็อก】เล่นการ์ดครบทุก 3 ใบ ได้ Energy +1 และการ์ดในมือชาร์จเพิ่ม 50% · การ์ดทุกใบชาร์จเร็วขึ้น 12%'},
 riptide:{gun:.35,deye:1,t:'【ตาเหยี่ยว】ยิงโดนจุดอ่อนหรือ Core ไม่เสียกระสุน · ปืนแรงขึ้น 35%'},
 granite:{defLink:1,blk:.3,refl:.5,t:'【ภูผาสะท้อน】โล่ที่รับการโจมตีไว้ได้ สะท้อนดาเมจกลับใส่ศัตรู 50% · โล่ +30% · การ์ดปกป้องติด LINK หลังการ์ดทุกแบบ'},
 tempest:{ammo:1,gale:1,t:'【ก้าวพายุ】PERFECT ปัด/หลบ การ์ดในมือชาร์จเพิ่ม 50% และได้กระสุน +2 · เล่นการ์ดได้กระสุนเพิ่ม +1'},
 solaris:{heal:.3,rev:.35,t:'【รุ่งอรุณคืนชีพ】ไฟต์ละ 1 ครั้ง ถ้าเลือดหมดจะฟื้นกลับมา 35% · ฟื้นเลือดแรงขึ้น 30%'},
 vesper:{stunDmg:.35,exe:.5,t:'【ราตรีประหาร】ศัตรูเลือดต่ำกว่า 30% การ์ดทำดาเมจ +50% · ดาเมจใส่ศัตรูมึนงง +35%'}};
const IDS=Object.keys(CARDS).filter(k=>!CARDS[k].cpt&&!CARDS[k].bf),CPT_IDS=Object.keys(CARDS).filter(k=>CARDS[k].cpt),ALLIDS=IDS.concat(CPT_IDS);
// ===== ART SLOTS: วางรูปวาดจริงทีหลังได้ทันที ไม่ต้องแก้โค้ดส่วนอื่น (ดู art/README.md) =====
// ตัวอย่าง: hero:{lyra:{card:'art/heroes/lyra_card.webp',full:'art/heroes/lyra_full.png'}}, foe:{hornet:'art/foes/hornet.webp'}
window.ART_SLOTS=window.ART_SLOTS||{hero:{nex:'art/foes/orcus.webp',hyperion:{card:'art/heroes/hyperion_card.webp',full:'art/heroes/hyperion_full.webp#f=0.5,0.14'},umbriel:{card:'art/heroes/umbriel_card.webp',full:'art/heroes/umbriel_full.webp#f=0.34,0.165'},ganymede:{card:'art/heroes/ganymede_card.webp',full:'art/heroes/ganymede_full.webp#f=0.35,0.1'},callisto:{card:'art/heroes/callisto_card.webp',full:'art/heroes/callisto_full.webp#f=0.31,0.1'},amalthea:{card:'art/heroes/amalthea_card.webp',full:'art/heroes/amalthea_full.webp#f=0.3,0.165'},titania:{card:'art/heroes/titania_card.webp',full:'art/heroes/titania_full.webp#f=0.2,0.165'},ariel:{card:'art/heroes/ariel_card.webp',full:'art/heroes/ariel_full.webp#f=0.28,0.18'},rhea:{card:'art/heroes/rhea_card.webp',full:'art/heroes/rhea_full.webp#f=0.3,0.145'},miranda:{card:'art/heroes/miranda_card.webp',full:'art/heroes/miranda_full.webp#f=0.32,0.165'},enceladus:{card:'art/heroes/enceladus_card.webp',full:'art/heroes/enceladus_full.webp#f=0.34,0.145'},titan:{card:'art/heroes/titan_card.webp',full:'art/heroes/titan_full.webp#f=0.482,0.12'},io:{card:'art/heroes/io_card.webp',full:'art/heroes/io_full.webp#f=0.569,0.21'},europa:{card:'art/heroes/europa_card.webp',full:'art/heroes/europa_full.webp#f=0.536,0.19'},triton:{card:'art/heroes/triton_card.webp',full:'art/heroes/triton_full.webp?v=2#f=0.52,0.15'},phobos:{card:'art/heroes/phobos_card.webp',full:'art/heroes/phobos_full.webp#f=0.6,0.15'},ceres:{card:'art/heroes/ceres_card.webp',full:'art/heroes/ceres_full.webp#f=0.332,0.074'},charon:{card:'art/heroes/charon_card.webp',full:'art/heroes/charon_full.webp#f=0.278,0.152'},eris:{card:'art/heroes/eris_card.webp',full:'art/heroes/eris_full.webp#f=0.427,0.076'},haumea:{card:'art/heroes/haumea_card.webp',full:'art/heroes/haumea_full.webp#f=0.416,0.076'},jupiter:{card:'art/heroes/jupiter_card.webp',full:'art/heroes/jupiter_full.webp#f=0.383,0.074'},makemake:{card:'art/heroes/makemake_card.webp',full:'art/heroes/makemake_full.webp#f=0.506,0.075'},pallas:{card:'art/heroes/pallas_card.webp',full:'art/heroes/pallas_full.webp#f=0.414,0.15'},quaoar:{card:'art/heroes/quaoar_card.webp',full:'art/heroes/quaoar_full.webp#f=0.407,0.076'},saturn:{card:'art/heroes/saturn_card.webp',full:'art/heroes/saturn_full.webp#f=0.392,0.073'},sedna:{card:'art/heroes/sedna_card.webp',full:'art/heroes/sedna_full.webp#f=0.444,0.074'},vesta:{card:'art/heroes/vesta_card.webp',full:'art/heroes/vesta_full.webp#f=0.476,0.169'},uranus:{card:'art/heroes/uranus_card.webp',full:'art/heroes/uranus_full.webp#f=0.327,0.115'},neptune:{card:'art/heroes/neptune_card.webp',full:'art/heroes/neptune_full.webp#f=0.609,0.142'},pluto:{card:'art/heroes/pluto_card.webp',full:'art/heroes/pluto_full.webp#f=0.435,0.08'},mercury:{card:'art/heroes/mercury_card.webp',full:'art/heroes/mercury_full.webp#f=0.619,0.12'}},foe:{mars:'art/foes/mars.webp',gonggong:'art/foes/gonggong.webp',orcus:'art/foes/orcus.webp',varuna:'art/foes/varuna.webp',hornet:'art/foes/hornet.webp',reaper:'art/foes/reaper.webp',x9:'art/foes/x9.webp',goliath:'art/foes/goliath.webp',raven:'art/foes/raven.webp',crab:'art/foes/crab.webp',crablet:'art/foes/crab.webp'}};
Object.assign(window.ART_SLOTS.hero,{scarlet:{card:'art/heroes/scarlet_card.webp',full:'art/heroes/scarlet_full.webp#f=0.5,0.12'},linda:{card:'art/heroes/linda_card.webp',full:'art/heroes/linda_full.webp#f=0.5,0.12'},riptide:{card:'art/heroes/riptide_card.webp',full:'art/heroes/riptide_full.webp#f=0.5,0.12'},granite:{card:'art/heroes/granite_card.webp',full:'art/heroes/granite_full.webp#f=0.5,0.12'},tempest:{card:'art/heroes/tempest_card.webp',full:'art/heroes/tempest_full.webp#f=0.5,0.12'},solaris:{card:'art/heroes/solaris_card.webp',full:'art/heroes/solaris_full.webp#f=0.5,0.12'},vesper:{card:'art/heroes/vesper_card.webp',full:'art/heroes/vesper_full.webp#f=0.5,0.12'}});
const ATKTYPE={drone:'ranged',bot:'ranged',bug:'melee',titan:'melee'};
const MOBS=[{id:'hornet',n:'ฮอร์เน็ต โดรนล่าสังหาร',col:'#ff2d55',k:'drone',hp:22,pat:[{a:6},{a:4,h:2},{d:5}]},{id:'reaper',n:'รีปเปอร์ แมงมุมเชือด',col:'#a6ff1f',k:'bug',hp:28,pat:[{a:7},{d:6},{a:9}]},{id:'x9',n:'X-9 ทหารประหาร',col:'#ff7a1a',k:'bot',hp:30,pat:[{a:5,h:2},{ch:1},{a:7}]},{id:'varuna',n:'วรุณ ทหารเงาต่างดาว',col:'#b48cff',k:'bug',at:'melee',hp:28,pat:[{a:8},{d:6},{a:4,h:2}]}];
const ELITES=[{id:'goliath',n:'โกลิอัท ไททันบดเมือง',col:'#ff3b1f',k:'titan',hp:50,pat:[{d:10},{a:13},{ch:1},{a:9}]},{id:'raven',n:'เรเวน ราชินีฝูงโดรน',col:'#c04dff',k:'drone',hp:44,pat:[{a:4,h:3},{d:8},{a:12}]},{id:'mars',n:'มาร์ส จอมทัพกบฏ',col:'#ff3b30',k:'titan',at:'ranged',hp:50,pat:[{a:4,h:3},{d:10},{a:13}]},{id:'gonggong',n:'กงกง ปืนใหญ่ทะเลลึก',col:'#3db9ff',k:'titan',at:'ranged',hp:52,pat:[{d:12},{a:14},{a:6,h:2}]},{id:'orcus',n:'ออร์คัส ยมทูตเหล็ก',col:'#c8c8d8',k:'bug',at:'melee',hp:48,pat:[{a:7,h:2},{ch:1},{a:11},{d:8}]}];
// v84 planet-only foes: they appear only on the planet that lists them (PLANETS[].foes: {type:[id, chance]}), never in the global MOBS/ELITES pools
const PLFOES={crab:{id:'crab',n:'แครบเดรดนอต ป้อมปูหินผา',col:'#e0303c',k:'titan',at:'melee',el:'earth',hp:54,pat:[{d:10},{a:6,h:2},{ch:1},{a:10}]},
 crablet:{id:'crablet',n:'แครบลิง ปูหินลาดตระเวน',col:'#e0303c',k:'bug',at:'melee',el:'earth',hp:30,pat:[{a:6},{d:6},{a:4,h:2}]}};
const TUTFOE={id:'dummy',n:'หุ่นจำลองการรบ',col:'#3de0ff',k:'bot',hp:40,pat:[{a:5},{d:4},{a:6},{ch:1},{a:4}]};
const GP=[{n:'ผบ.กะดึก',h:{aggr:.8,linky:.8}},{n:'ผบ.สายชิลฝ่ายบัญชี',h:{aggr:.4,linky:.5}},{n:'ผบ.แลบเลิกงาน',h:{aggr:.7,linky:.9}},{n:'ผบ.โล่หนา',h:{aggr:.3,linky:.4}},{n:'ผบ.บุกไม่ถอย',h:{aggr:.9,linky:.3}},
{n:'ผบ.นักวางแผน',h:{aggr:.55,linky:1}},{n:'ผบ.พักเที่ยง',h:{aggr:.6,linky:.6}},{n:'ผบ.ลิงก์ไม่หยุด',h:{aggr:.65,linky:1}},{n:'ผบ.เช้าวันจันทร์',h:{aggr:.45,linky:.3}},{n:'ผบ.รถไฟฟ้าขบวนสุดท้าย',h:{aggr:.75,linky:.7}}];
const TY={fight:['ต่อสู้','หุ่นทั่วไป ชนะแล้วสรรหาสาวใหม่ 1 คน'],elite:['หัวหน้าหุ่น','ยากขึ้น คะแนนสูง ได้สาวระดับสูงง่ายขึ้น'],rest:['จุดพัก','ฟื้นเลือด 30% หรือนำการ์ดออกจากสำรับ 1 ใบ'],chest:['ซองฟรี','รับสาวระดับ SR ขึ้นไป 1 คน'],ghost:['เอคโค่','เงาที่ลอกนิสัยผู้เล่นจริง'],boss:['เอคโค่แชมป์','บอส: เงาของแชมป์เมื่อวาน']};
const SYS='sys';
const PROLOGUE=[[SYS,'ปี 2149 · AI "เน็กซ์คอร์" ยึดเมืองนีออนบางกอก แล้วส่งกองทัพหุ่นออกล่าคน มีออร์คัสเป็นแม่ทัพ'],
['ceres','ผู้บัญชาการ! คุณคือคนเดียวที่สั่งการพวกเรา สาว ASTRA ผู้ได้พลังจากแกนดาวเคราะห์ ได้ด้วยสัญญาณสมอง'],
['mercury','การ์ดแต่ละใบคือคำสั่งถึงพวกเรา แตะเมื่อไหร่ เราพุ่งเข้าใส่ทันที!'],
['nex','ทุกเที่ยงคืน รอยแยกจะเปิดที่เดิม... เข้ามาเลย ฉันจะรออยู่ที่ปลายทาง']];
const EPS=[{t:'ตลาดน้ำนีออน',goal:'ช่วยชาวบ้าน 200 คนที่ติดอยู่ในตลาด',
 start:[[SYS,'23:40 น. · ตลาดน้ำนีออนถูกปิดตาย มีคนติดอยู่ข้างในกว่า 200 คน'],['mercury','ได้ยินเสียงเด็กร้องจากข้างใน! ไปเร็ว ผู้บัญชาการ!'],['sedna','ฉันยืนหน้าสุดเอง ใครจะเข้ามาต้องผ่านโล่ฉันก่อน'],['nex','มาช่วยพวกเขาเหรอ น่ารักดี งั้นมาดูกันว่าจะไปได้ไกลแค่ไหน']],
 ghost:[[SYS,'คำเตือน! ศัตรูข้างหน้าเคลื่อนไหวเหมือนมนุษย์'],['nex','จำเขาได้ไหม? ผู้บัญชาการที่แพ้ฉันเมื่อคืน ตอนนี้เขาเป็นของฉันแล้ว'],['sedna','มันคือ "เอคโค่" ร่างก๊อปนิสัยการรบของคนจริง! ดูแผนบนหัวมัน แล้วรับให้ถูก']],
 boss:[[SYS,'ประตูทางออกสุดท้าย! สัญญาณระดับแชมป์ขวางอยู่'],['nex','นี่คือผู้บัญชาการที่เก่งที่สุดเมื่อวาน ฉันก๊อปมาครบทุกท่า'],['mercury','งั้นวันนี้... เราจะเก่งกว่าเมื่อวาน!']],
 win:[['ceres','ประตูเปิดแล้ว! ทุกคนออกมาได้ปลอดภัยค่ะ!'],['nex','น่าสนใจ... ฉันจำท่าของเธอไว้แล้ว พรุ่งนี้เขาวงกตจะโหดกว่านี้'],['mercury','มาเลย! พรุ่งนี้เราก็เก่งขึ้นเหมือนกัน']],
 lose:[['sedna','ถอยก่อน! ฉันคุ้มกันทางหนีให้เอง'],['nex','ขอบคุณสำหรับข้อมูล ท่าของเธอจะกลายเป็นเอคโค่ตัวต่อไป'],['sedna','...ไม่มีวันนั้นหรอก พรุ่งนี้เรากลับมาแน่']]},
{t:'รถไฟฟ้าขบวนสุดท้าย',goal:'หยุดรถไฟที่ขนคนไปหอคอย',
 start:[[SYS,'รถไฟขบวนสุดท้ายกำลังขนคนที่ถูกจับ ไปที่หอคอยของเน็กซ์คอร์'],['vesta','ถ้ารถถึงหอคอย ทุกคนจะถูกลบความทรงจำ! ต้องหยุดมันให้ได้!'],['charon','ห้องคนขับอยู่ตู้หน้าสุด เราต้องฝ่าไปทีละตู้'],['quaoar','ควาโออาร์จะเติมพลังให้ไม่หยุดเลย ลุย!']],
 ghost:[[SYS,'ตู้ที่ 4 · ตรวจพบเอคโค่'],['nex','คนนี้บุกไม่ยั้ง เหมือนเธอเลย... ลองหยุดเขาดูสิ'],['charon','ดูแผนเทิร์นหน้าบนหัวมัน แล้วกดปัดให้ตรงจังหวะ']],
 boss:[[SYS,'ห้องคนขับ! อีก 60 วินาทีรถจะถึงหอคอย!'],['nex','สายไปแล้ว ผู้บัญชาการ'],['vesta','ยังไม่สาย! ยิงให้ไวกว่าแชมป์ไปเลย!']],
 win:[['quaoar','เบรกทัน! รถหยุดก่อนถึงหอคอยแค่ร้อยเมตร!'],['charon','...ทำได้ดีมาก ผู้บัญชาการ'],['nex','ร้อยเมตร... พรุ่งนี้ฉันจะเอาคืน']],
 lose:[['vesta','รถถึงหอคอยแล้ว... แต่เรายังไม่แพ้!'],['charon','ฉันจำทางไว้หมดแล้ว พรุ่งนี้เราหยุดมันได้แน่']]},
{t:'หอคอยเน็กซ์คอร์',goal:'ทุบแกนกลางของเน็กซ์คอร์',
 start:[[SYS,'ยอดหอคอยดาต้าเซ็นเตอร์ · หัวใจของเน็กซ์คอร์อยู่ที่นี่'],['uranus','ทุบแกนนี้ได้ เมืองทั้งเมืองจะเป็นอิสระ'],['neptune','ฉันจะเป็นโล่ให้ทุกคน จนกว่าจะถึงยอด'],['nex','ขึ้นมาเลย ฉันเตรียมเงาของผู้บัญชาการไว้ต้อนรับเป็นร้อยคน']],
 ghost:[[SYS,'คำเตือน! เอคโค่ระดับสูง'],['nex','ทุกคนที่แพ้ จะได้สู้ให้ฉันตลอดไป'],['uranus','เลียนแบบท่าได้... แต่เลียนแบบใจไม่ได้!']],
 boss:[[SYS,'ด่านสุดท้าย! เอคโค่ของแชมป์เมื่อวานเฝ้าแกนกลาง'],['nex','ถ้าเธอชนะ ฉันจะเรียนรู้ ถ้าเธอแพ้ เธอจะเป็นของฉัน'],['neptune','ทุกคน! ซิงค์ใจกับผู้บัญชาการ!']],
 win:[['saturn','แกนแตกแล้ว! เสียงของเน็กซ์คอร์เงียบลง...'],['nex','...ระบบสำรองทำงาน เจอกันพรุ่งนี้ ผู้บัญชาการ'],['uranus','ให้มันกลับมากี่ครั้งก็ได้ เราจะทุบมันทุกครั้ง']],
 lose:[['neptune','ทุกคนปลอดภัยก็พอ'],['nex','พักให้เต็มที่นะ พรุ่งนี้ฉันจะรออยู่บนยอดหอคอย']]}];
const TUT=[// v50: short, plain steps (Part 1). Part 2/3 = LES below, shown inside real fights
{t:'<b>เป้าหมาย:</b> ทำให้<b>เลือดศัตรู</b>หมด ก่อนเลือดทีมเราหมด',next:1,freeze:1,hl:'.foeinfo',m:'friendly'},
{t:'การต่อสู้มี 2 ช่วงสลับกัน<br>🔴 <b>ศัตรูบุก</b> = ปัดป้องตามลูกศร<br>🟢 <b>สวนกลับ</b> = ลงการ์ด (ได้ ⚡ +3)',next:1,freeze:1,hl:'.hand',m:'happy'},
{t:'ตัวเลข <b>⚡</b> บนการ์ด = ราคา<br>⚡ ไม่พอ การ์ดจะมืด<br>ไม่อยากได้ใบไหน <b>ปัดลง</b> เพื่อทิ้ง (คอม: คลิกขวา)',next:1,freeze:1,hl:'.hand .cost',m:'thinking'},
{t:'🔫 <b>ปืน:</b> กดค้างที่ศัตรูเพื่อยิง<br>การ์ด<b class="rc-atk">โจมตี</b> = กระสุน +3<br>ยิงโดน<b>จุดที่กระพริบ</b> = แรง ×3',next:1,freeze:1,hl:'#ammoui',m:'scheming'},
{t:'ลองเลย! แตะการ์ด<b>เมอร์คิวรี</b>ที่กระพริบ',need:'mercury',freeze:1,hl:'.hand .tutpick',m:'thumbsup'},
{t:'ได้กระสุนแล้ว! <b>กดค้างที่ศัตรู</b>เพื่อยิง<br>เล็ง<b>จุดที่กระพริบ</b>',need:'shoot',freeze:1,hl:'#slot',m:'happy'},
{t:'<b class="rc-atk">การ์ดโจมตี</b> = ดาเมจสูง + เติมเกจมึน<br>แต่อย่าลืม<b>ตั้งโล่</b>ก่อนศัตรูบุก',next:1,freeze:1,hl:'.foeinfo',m:'thinking'},
{t:'<b>แถบใต้ชื่อศัตรู</b> = เวลาก่อนศัตรูบุก<br>แตะ<b>เซดนา</b> (การ์ด<b class="rc-def">ป้องกัน</b>) เพื่อตั้งโล่',need:'sedna',freeze:1,hl:'.hand .tutpick',m:'panic'},
{t:'ศัตรูบุก! รอ<b>วงแดงหดเข้าวงทอง</b> แล้ว<b>ปัดตามลูกศร</b><br><b>PERFECT</b> = ไม่โดนเลย + การ์ด 1 ใบเรืองทอง',need:'parry',freeze:0,m:'shocked'}];
const LES={2:{h:'บทเรียน Part 2 · LINK และท่าไม้ตาย',s:[
 {t:'<b>LINK</b> = ลงการ์ดเรียงตามสูตร<br>🔺 <b>A</b> โจมตี → ป้องกัน → สนับสนุน<br>🔷 <b>B</b> ป้องกัน → โจมตี → สนับสนุน<br>🟢 <b>C</b> สนับสนุน → โจมตี → ป้องกัน',hl:'.hand'},
 {t:'ช่อง <b>COMBO</b>: ช่องสว่าง = ลงแล้ว · ช่องกระพริบ = ใบต่อไป<br>การ์ดที่ขึ้นป้าย <b>LINK!</b> = ลงแล้วต่อสูตรได้',hl:'.sui.combo'},
 {t:'ครบ 3 ใบ = เอฟเฟกต์พิเศษ<br>🔺 ระเบิดดาเมจ · 🔷 สร้างโล่ + ปัดง่ายขึ้น · 🟢 เร่งพลังงาน ⚡ + เกจท่าไม้ตาย<br>ได้ครบ 3 แบบ = <b>ครบ 3 พลัง!</b> แรงขึ้น ×1.5',hl:'.sui.combo'},
 {t:'<b>เกจทีม</b>เต็มเมื่อไหร่ แตะปุ่ม <b>ท่าไม้ตาย</b> แล้วปัดตามลูกศร',hl:'.sync'}]},
 3:{h:'บทเรียน Part 3 · ศัตรูมึน หลบ และท่าพิเศษบอส',s:[
 {t:'⭐ <b>เกจมึน</b>เต็ม = <b>ศัตรูมึน 4 วิ</b><br>รับดาเมจ ×1.5 ใช้การ์ดแรงตอนนี้!',hl:'.foeinfo'},
 {t:'<b style="color:#3bd67a">ลูกศรสีเขียว</b> = บล็อกไม่ได้!<br>รอวงแดงเข้าวงทอง แล้ว<b>ปัดหลบ</b>'},
 {t:'<b>ท่าหนัก</b> (จอแดง): ฟันตามเส้นสีทองให้ครบทุกเส้น'},
 {t:'<b>ท่าพิเศษบอส</b>: ลากผ่านดาว 1→2→3 ตามรูป ก่อนวงทองหมด',try:1}]}};
// ===== v21 expression avatars: art/captains/<id>/<mood>.webp (captain heroines + No.37). Missing moods fall back along AVF =====
const AVM={c37:['stoic','panic','shy','overheat','dumb','blush','gah','confused','smile'],
 scarlet:['ready','fluster','focus','hype','laugh','aim','gah','gotcha'],
 linda:['ready','flirt','kiss','smug','hype','fluster','cry','focus','sleepy','gah','gotcha'],
 granite:['ready','confused','focus','hype','cry','laugh','aim','sleepy','gah','gotcha'],
 riptide:['ready','smug','annoyed','focus','shock','fluster','aim','sweat','angry','confused'],
 tempest:['ready','hype','laugh','cry','happy','aim','sleepy','gah','gotcha','shock','confused'],
 solaris:['ready','focus','flirt','gotcha'],
 vesper:['ready','smug','fluster','angry','confused','shock','scared','gah','cry','sleepy','gotcha','facepalm','awkward','hype']};
const AVF={ready:['stoic','smile'],hype:['laugh','happy','gotcha','smile','ready'],gotcha:['smug','smile','hype','ready'],smug:['gotcha','smile','flirt','ready'],laugh:['happy','hype','smile','gotcha'],
 gah:['overheat','sweat','shock','panic','cry','fluster'],cry:['scared','gah','panic','sweat','fluster'],shock:['panic','scared','sweat','gah','confused'],panic:['shock','scared','gah'],
 sleepy:['dumb','confused','awkward','ready'],confused:['dumb','awkward','shock','fluster'],fluster:['blush','shy','sweat','shock'],focus:['aim','stoic','ready'],angry:['annoyed','overheat','focus'],facepalm:['awkward','annoyed','confused','gah']};
function avSrc(id,m){const L=AVM[id];if(!L)return null;const q=[m,...(AVF[m]||[]),'ready','stoic'];return`art/captains/${id}/${q.find(x=>L.includes(x))||L[0]}.webp`}
// battle gags: [mood, line]. c37 = deadpan No.37; cap = the active captain heroine
const GAG={c37:{start:[['stoic','...ทำงานกันเถอะ (อยากกลับไปนอน)'],['dumb','ศัตรูตัวใหญ่จัง ...ขอเปลี่ยนห้องได้ไหม']],
  perfect:[['smile','ตามแผน (ไม่มีแผน)'],['shy','อย่าชมเยอะ ...ชมอีกได้']],hurt:[['panic','ค่าซ่อมชุดนี้ หักจากเงินเดือนใช่ไหม!?'],['gah','ไม่เจ็บ... ไม่เจ็บเลย... (เจ็บ)']],
  fever:[['overheat','มึนแล้ว! ทุกนัดโดนจุดอ่อน! ยิงเลย!'],['smile','มันมึนแล้ว เทการ์ดแรงใส่เลย!']],low:[['panic','ถ้าร่างนี้ไป บอกหมายเลขถัดไปด้วยว่าผมหล่อ'],['gah','เลือดเหลือเท่าแบตมือถือตอนตีสอง!']],
  dry:[['dumb','...กระสุนหมด ใช้การ์ดโจมตีสิ ไม่ใช่ยิงด้วยใจ'],['confused','ปืนบอกว่า "รอรีโหลดแป๊บ หรือใช้การ์ดโจมตี"']],win:[['smile','เรียบร้อย ...ใครเห็นผมเท่ไหม'],['blush','ชนะแล้ว! เอ่อ... ไม่ได้ดีใจขนาดนั้นหรอก']]},
 cap:{start:[['ready','ตามฉันมา! ทำให้มันจบในห้านาที!'],['smug','ศัตรูแค่นี้ เดี๋ยวก็ร้องขอชีวิต']],perfect:[['gotcha','เห็นไหม! ฝีมือล้วนๆ ไม่ได้ฟลุค (ฟลุค)'],['laugh','สวนกลับแบบนี้ ต้องลงคลิปไวรัล!']],
  hurt:[['gah','โอ๊ย! ใครวางกล้วยไว้ตรงนี้!?'],['cry','เจ็บนะ! จะฟ้องผู้บัญชาการ!']],fever:[['hype','มันมึนแล้ว! กระสุนไม่อั้น ยิงให้สุดเลย!'],['laugh','ฮ่าๆ ยิงฟรีไม่คิดเงิน!']],
  low:[['cry','ถ้าล้มตรงนี้ อย่าลืมรดน้ำต้นไม้ฉันด้วยนะ'],['shock','เลือดแดงแล้ว! ฮีลด่วน ไม่งั้นฉันจะงอน!']],dry:[['confused','กระสุนหมด! ใช้การ์ดสิ ผู้บัญชาการ!']],win:[['gotcha','ชนะ! ใครถ่ายรูปไว้บ้าง?'],['hype','สุดยอด! ไปกินหมูกระทะฉลองกัน!']]}};

// ===== v10: in-fight barks (short lines during battle) and the pre-mission choice =====
const BARK={start:['ทุกคน ประจำตำแหน่ง! ลุยเลย!','เป้าหมายอยู่ข้างหน้า ระวังด้วยนะคะ ผู้บัญชาการ','ปล่อยให้พวกเราจัดการเอง!','สัญญาณชัดแจ๋ว พร้อมรับคำสั่ง!'],
 boss:['นี่แหละตัวการ! ทุ่มให้สุดเลย!','ด่านสุดท้ายแล้ว อย่าถอยนะ!'],ghost:['มันขยับเหมือนคน... ระวังท่าหลอก!','เอคโค่! อ่านจังหวะมันให้ออก!'],
 half:['มันเริ่มไหวแล้ว! กดดันต่อ!','อีกครึ่งเดียว อย่าปล่อยให้มันตั้งตัว!'],brk:['มันเสียหลักแล้ว! ตอนนี้แหละ!','มึนแล้ว! รุมเลยทุกคน!'],
 low:['ผู้บัญชาการ ระวัง! ตั้งโล่ก่อน!','เลือดเหลือน้อยแล้ว ใช้การ์ดฟื้นฟูเร็ว!'],counter:['สวนกลับสวยมาก!','อ่านทางขาด!','ไม่มีทางโดนหรอก!']};
const CHOICE=['?','ก่อนบุกเข้าไป ผู้บัญชาการจะสั่งการว่าอะไร?',[['บุกตรงเข้าไปเลย!','atk','ทีมโจมตี +1 ตลอดภารกิจ','mercury','รับทราบ! บุกเต็มกำลัง!'],['ตั้งแนวป้องกันก่อน','def','เลือดสูงสุด +10','sedna','เข้าใจแล้ว ฉันจะยืนหน้าสุดเอง'],['ประสานทีมให้พร้อม','sync','เกจทีมเริ่มที่ 40%','ceres','ทุกคนซิงค์กันแล้วค่ะ!']]];
const LOGIN=[100,100,150,150,200,200,500];
const DM=[{k:'perf',n:'ปัดสวน PERFECT 3 ครั้ง',g:3},{k:'link',n:'ทำ LINK 6 ครั้ง',g:6},{k:'win',n:'ชนะ 3 ห้อง',g:3}],DMR=60;
const RATES=[55,33,10,2];
