// ===== v13 phase 2: enemy movesets. Each foe picks a random chain of moves; the chain order is fixed so players can learn it.
// a = damage, h = hits, d = shield, ch = charge (next attack x2), hv = heavy (slow-motion slash QTE), mv = animation, nm = move name
// v69: stars 1-3 foes also play a layered rig animation picked by nm (js/rig.js MAP): renaming a move there needs the same rename here
const MV=(nm,mv,o)=>Object.assign({nm,mv},o);
const MOVES={
 hornet:{c:'#ff2d55',ch:[[MV('ยิงเข็มพิษ','volley',{a:6}),MV('บินหลบ','guard',{d:5})],[MV('กราดยิง','volley',{a:3,h:2}),MV('โฉบจิก','leap',{a:6})],[MV('ล็อกเป้า','charge',{ch:1}),MV('เลเซอร์เจาะ','beam',{a:6,hv:1})]],
  p2:[[MV('ฝูงมิสไซล์','missile',{a:3,h:2}),MV('กราดยิง','volley',{a:3,h:2})],[MV('ล็อกเป้า','charge',{ch:1}),MV('เลเซอร์เจาะ','beam',{a:6,hv:1})]]},
 reaper:{c:'#a6ff1f',ch:[[MV('พ่นใยพิษ','lunge',{a:7}),MV('ขดตัว','guard',{d:6})],[MV('เคียวสามจังหวะ','combo',{a:3,h:3})],[MV('ขดตัว','guard',{d:6}),MV('กระโดดตะครุบ','leap',{a:9,hv:1})]],
  p2:[[MV('เคียวสามจังหวะ','combo',{a:3,h:3}),MV('กระโดดตะครุบ','slam',{a:9,hv:1})],[MV('พ่นใยพิษ','lunge',{a:7}),MV('พ่นใยพิษ','lunge',{a:7})]]},
 x9:{c:'#ff7a1a',ch:[[MV('สไลด์ข้างยิง','slide',{a:5,h:2}),MV('ตั้งการ์ด','guard',{d:5})],[MV('ด้ามปืนกระแทก','lunge',{a:6})],[MV('ชาร์จปืนใหญ่','charge',{ch:1}),MV('ปืนใหญ่ไหล่','beam',{a:7,hv:1})]],
  p2:[[MV('ขีปนาวุธไหล่','missile',{a:5,h:2}),MV('ด้ามปืนกระแทก','lunge',{a:6})],[MV('ชาร์จปืนใหญ่','charge',{ch:1}),MV('ปืนใหญ่ไหล่','beam',{a:7,hv:1})]]},
 varuna:{c:'#b48cff',ch:[[MV('ทะลวงเงา','slide',{a:8}),MV('หายตัว','guard',{d:6})],[MV('เงาคู่','combo',{a:4,h:2})],[MV('หายตัว','guard',{d:6}),MV('ระบำเงา','spinslash',{a:3,h:3,hv:1})]],
  p2:[[MV('เงาคู่','combo',{a:4,h:2}),MV('ระบำเงา','spin',{a:3,h:3,hv:1})],[MV('ทะลวงเงา','lunge',{a:8}),MV('เงาคู่','combo',{a:4,h:2})]]},
 goliath:{c:'#ff3b1f',ch:[[MV('ตั้งโล่เหล็ก','guard',{d:10}),MV('หมัดทะลวงจอ','spinslash',{a:6,h:2})],[MV('กำหมัด','charge',{ch:1}),MV('ทุบพสุธา','slam',{a:9,hv:1})],[MV('หมัดทะลวงจอ','spin',{a:6,h:2}),MV('ตั้งโล่เหล็ก','guard',{d:10})]],
  p2:[[MV('Spike Dash','slam',{a:11,hv:1}),MV('หมัดทะลวงจอ','spin',{a:6,h:2})],[MV('กำหมัด','charge',{ch:1}),MV('ทุบพสุธา','slam',{a:9,hv:1})]]},
 raven:{c:'#c04dff',ch:[[MV('ปล่อยฝูงโดรน','summon',{a:4,h:3}),MV('ม่านโดรน','guard',{d:8})],[MV('ฝูงมิสไซล์','missile',{a:3,h:4})],[MV('ม่านโดรน','guard',{d:8}),MV('ลำแสงราชินี','beam',{a:12,hv:1})]],
  p2:[[MV('ปล่อยฝูงโดรน','summon',{a:4,h:3}),MV('ลำแสงราชินี','beam',{a:12,hv:1})],[MV('กราดยิง','volley',{a:3,h:4}),MV('ปล่อยฝูงโดรน','summon',{a:4,h:3})]]},
 mars:{c:'#ff3b30',ch:[[MV('ฝูงมิสไซล์','missile',{a:4,h:3}),MV('เกราะสนาม','guard',{d:10})],[MV('พ่นไฟเผา','leap',{a:9})],[MV('เรียกกำลังเสริม','summon',{a:4,h:3}),MV('ขีปนาวุธถล่ม','beam',{a:12,hv:1})]],
  p2:[[MV('พ่นไฟเผา','lunge',{a:9}),MV('ขีปนาวุธถล่ม','beam',{a:12,hv:1})],[MV('กราดปืนกล','volley',{a:4,h:3}),MV('เรียกกำลังเสริม','summon',{a:4,h:3})]]},
 gonggong:{c:'#3db9ff',ch:[[MV('เกราะน้ำ','guard',{d:12}),MV('Gatling กระหน่ำ','missile',{a:6,h:2})],[MV('กระสุนน้ำแข็ง','slam',{a:10})],[MV('อัดแรงดัน','charge',{ch:1}),MV('ปืนใหญ่ทะเลลึก','beam',{a:9,hv:1})]],
  p2:[[MV('กระสุนน้ำแข็ง','slam',{a:10,hv:1}),MV('Gatling กระหน่ำ','volley',{a:6,h:2})],[MV('อัดแรงดัน','charge',{ch:1}),MV('ปืนใหญ่ทะเลลึก','beam',{a:9,hv:1})]]},
 orcus:{c:'#c8c8d8',ch:[[MV('เคียวคู่','combo',{a:7,h:2}),MV('ตั้งท่า','guard',{d:8})],[MV('Cross Slash','spinslash',{a:4,h:3})],[MV('เล็งคอ','charge',{ch:1}),MV('ประหาร','lunge',{a:9,hv:1})]],
  p2:[[MV('เคียวคู่','combo',{a:7,h:2}),MV('ประหาร','lunge',{a:11,hv:1})],[MV('Cross Slash','spin',{a:4,h:3}),MV('เคียวคู่','combo',{a:7,h:2})]]},
 crab:{c:'#e0303c',ch:[[MV('หดกระดอง','guard',{d:10}),MV('ก้ามคู่','combo',{a:6,h:2})],[MV('ชาร์จปืนก้าม','charge',{ch:1}),MV('ลำแสงแกนดิน','beam',{a:10,hv:1})],[MV('กระสุนหินชุด','volley',{a:4,h:3}),MV('ทุบก้ามถล่ม','slam',{a:10,hv:1})]],
  p2:[[MV('ทุบก้ามถล่ม','slam',{a:12,hv:1}),MV('แทงขาเหล็ก','lunge',{a:8})],[MV('ชาร์จปืนก้าม','charge',{ch:1}),MV('ลำแสงแกนดิน','beam',{a:10,hv:1})],[MV('กระสุนหินชุด','volley',{a:4,h:4}),MV('ก้ามคู่','combo',{a:6,h:2})]]},
 crablet:{c:'#e0303c',ch:[[MV('ก้ามหนีบ','lunge',{a:6}),MV('หดกระดอง','guard',{d:6})],[MV('ก้ามคู่','combo',{a:4,h:2})],[MV('หดกระดอง','guard',{d:6}),MV('ทุบก้าม','slam',{a:8,hv:1})]],
  p2:[[MV('ก้ามคู่','combo',{a:4,h:2}),MV('ทุบก้าม','slam',{a:8,hv:1})],[MV('กระสุนหินชุด','volley',{a:3,h:2}),MV('ก้ามหนีบ','lunge',{a:6})]]}};
// v84 layered rig for the Terra crabs (js/rig.js merges window.RIG_FOES / RIG_MAP / RIG_CUT). Sheet art/foes/rig/crab_layers.webp: 768 cells body, legLF, legLB, legRF, legRB.
// The static art (art/foes/crab.webp) is the whole 768 cell, so src = [0,0,768,768]. FOE_SIZE scales the static sprite (and so the rig) per foe.
(function(){const crab={nm:'แครบเดรดนอต ป้อมปูหินผา',row:'crab',src:[0,0,768,768],img:'img/crab_layers.webp',feet:[.5,.86],core:[.5,.46],col:0xff2448,
 layers:[{n:'legLB',c:2,pv:[.21,.51],tip:[.08,.86],lim:.2,k:.14,d:.8},{n:'legRB',c:4,pv:[.8,.5],tip:[.92,.86],lim:.2,k:.14,d:.8},{n:'body',c:0},{n:'legLF',c:1,pv:[.39,.57],tip:[.3,.92],lim:.26,k:.18,d:.78},{n:'legRF',c:3,pv:[.63,.58],tip:[.72,.92],lim:.26,k:.18,d:.78}],
 idle:{per:2600,amp:.016,sway:{legLF:.025,legRF:.025,legLB:.02,legRB:.02}},
 atk:{slam:{nm:'ทุบก้ามถล่ม',w:['legLF','legRF'],ex:['legLB','legRB']},pierce:{nm:'แทงขาเหล็ก',w:['legLF','legRF']},beam:{nm:'ลำแสงแกนดิน',from:[[.5,.46]],tint:0xff2448,lift:['legLF','legRF']},
  volley:{nm:'กระสุนหินชุด',from:[[.415,.18],[.6,.18],[.33,.29],[.68,.29]],tint:0xff2448},combo:{nm:'ก้ามคู่',L:'legLF',R:'legRF'}},
 brk:['legLF','legRF','legLB','legRB']};
 window.RIG_FOES=Object.assign(window.RIG_FOES||{},{crab,crablet:Object.assign({},crab,{nm:'แครบลิง ปูหินลาดตระเวน'})});
 window.RIG_MAP=Object.assign(window.RIG_MAP||{},{crab:{'ทุบก้ามถล่ม':'slam','ทุบก้าม':'slam','แทงขาเหล็ก':'pierce','ก้ามหนีบ':'pierce','ลำแสงแกนดิน':'beam','กระสุนหินชุด':'volley','ก้ามคู่':'combo'}});
 window.RIG_CUT=Object.assign(window.RIG_CUT||{},{'crab.slam':760,'crab.pierce':560,'crab.beam':1480,'crab.volley':880,'crab.combo':500});
 window.FOE_SIZE=Object.assign(window.FOE_SIZE||{},{foecrab:.86,foecrablet:.66})})();
// echo bosses (champion copies) fight with their hero role's style
const ECHOMV={atk:['combo','lunge','spinslash','slide','leap'],def:['slam','guard'],sup:['beam','summon']};
