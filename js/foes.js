// ===== v13 phase 2: enemy movesets. Each foe picks a random chain of moves; the chain order is fixed so players can learn it.
// a = damage, h = hits, d = shield, ch = charge (next attack x2), hv = heavy (slow-motion slash QTE), mv = animation, nm = move name
const MV=(nm,mv,o)=>Object.assign({nm,mv},o);
const MOVES={
 hornet:{c:'#ff2d55',ch:[[MV('ยิงเข็มพิษ','volley',{a:6}),MV('บินหลบ','guard',{d:5})],[MV('กราดยิง','volley',{a:3,h:2}),MV('โฉบจิก','leap',{a:6})],[MV('ล็อกเป้า','charge',{ch:1}),MV('เลเซอร์เจาะ','beam',{a:6,hv:1})]],
  p2:[[MV('ฝูงมิสไซล์','missile',{a:3,h:2}),MV('กราดยิง','volley',{a:3,h:2})],[MV('ล็อกเป้า','charge',{ch:1}),MV('เลเซอร์เจาะ','beam',{a:6,hv:1})]]},
 reaper:{c:'#a6ff1f',ch:[[MV('แทงเขี้ยว','lunge',{a:7}),MV('ขดตัว','guard',{d:6})],[MV('เคียวสามจังหวะ','combo',{a:3,h:3})],[MV('ขดตัว','guard',{d:6}),MV('กระโดดตะครุบ','leap',{a:9,hv:1})]],
  p2:[[MV('เคียวสามจังหวะ','combo',{a:3,h:3}),MV('กระโดดตะครุบ','slam',{a:9,hv:1})],[MV('แทงเขี้ยว','lunge',{a:7}),MV('แทงเขี้ยว','lunge',{a:7})]]},
 x9:{c:'#ff7a1a',ch:[[MV('สไลด์ข้างยิง','slide',{a:5,h:2}),MV('ตั้งการ์ด','guard',{d:5})],[MV('ด้ามปืนกระแทก','lunge',{a:6})],[MV('ชาร์จปืนใหญ่','charge',{ch:1}),MV('ปืนใหญ่ไหล่','beam',{a:7,hv:1})]],
  p2:[[MV('ขีปนาวุธไหล่','missile',{a:5,h:2}),MV('ด้ามปืนกระแทก','lunge',{a:6})],[MV('ชาร์จปืนใหญ่','charge',{ch:1}),MV('ปืนใหญ่ไหล่','beam',{a:7,hv:1})]]},
 varuna:{c:'#b48cff',ch:[[MV('ทะลวงเงา','slide',{a:8}),MV('หายตัว','guard',{d:6})],[MV('เงาคู่','combo',{a:4,h:2})],[MV('หายตัว','guard',{d:6}),MV('ระบำเงา','spinslash',{a:3,h:3,hv:1})]],
  p2:[[MV('เงาคู่','combo',{a:4,h:2}),MV('ระบำเงา','spin',{a:3,h:3,hv:1})],[MV('ทะลวงเงา','lunge',{a:8}),MV('เงาคู่','combo',{a:4,h:2})]]},
 goliath:{c:'#ff3b1f',ch:[[MV('ตั้งโล่เหล็ก','guard',{d:10}),MV('เหวี่ยงแขน','spinslash',{a:6,h:2})],[MV('กำหมัด','charge',{ch:1}),MV('ทุบพสุธา','slam',{a:9,hv:1})],[MV('เหวี่ยงแขน','spin',{a:6,h:2}),MV('ตั้งโล่เหล็ก','guard',{d:10})]],
  p2:[[MV('ทุบพสุธา','slam',{a:11,hv:1}),MV('เหวี่ยงแขน','spin',{a:6,h:2})],[MV('กำหมัด','charge',{ch:1}),MV('ทุบพสุธา','slam',{a:9,hv:1})]]},
 raven:{c:'#c04dff',ch:[[MV('ปล่อยฝูงโดรน','summon',{a:4,h:3}),MV('ม่านโดรน','guard',{d:8})],[MV('ฝูงมิสไซล์','missile',{a:3,h:4})],[MV('ม่านโดรน','guard',{d:8}),MV('ลำแสงราชินี','beam',{a:12,hv:1})]],
  p2:[[MV('ปล่อยฝูงโดรน','summon',{a:4,h:3}),MV('ลำแสงราชินี','beam',{a:12,hv:1})],[MV('กราดยิง','volley',{a:3,h:4}),MV('ปล่อยฝูงโดรน','summon',{a:4,h:3})]]},
 mars:{c:'#ff3b30',ch:[[MV('ฝูงมิสไซล์','missile',{a:4,h:3}),MV('เกราะสนาม','guard',{d:10})],[MV('ดาบปลายปืน','leap',{a:9})],[MV('เรียกกำลังเสริม','summon',{a:4,h:3}),MV('ขีปนาวุธถล่ม','beam',{a:12,hv:1})]],
  p2:[[MV('ดาบปลายปืน','lunge',{a:9}),MV('ขีปนาวุธถล่ม','beam',{a:12,hv:1})],[MV('กราดปืนกล','volley',{a:4,h:3}),MV('เรียกกำลังเสริม','summon',{a:4,h:3})]]},
 gonggong:{c:'#3db9ff',ch:[[MV('เกราะน้ำ','guard',{d:12}),MV('ตอร์ปิโดคู่','missile',{a:6,h:2})],[MV('คลื่นยักษ์','slam',{a:10})],[MV('อัดแรงดัน','charge',{ch:1}),MV('ปืนใหญ่ทะเลลึก','beam',{a:9,hv:1})]],
  p2:[[MV('คลื่นยักษ์','slam',{a:10,hv:1}),MV('ตอร์ปิโดคู่','volley',{a:6,h:2})],[MV('อัดแรงดัน','charge',{ch:1}),MV('ปืนใหญ่ทะเลลึก','beam',{a:9,hv:1})]]},
 orcus:{c:'#c8c8d8',ch:[[MV('เคียวคู่','combo',{a:7,h:2}),MV('ตั้งท่า','guard',{d:8})],[MV('วงเคียวมรณะ','spinslash',{a:4,h:3})],[MV('เล็งคอ','charge',{ch:1}),MV('ประหาร','lunge',{a:9,hv:1})]],
  p2:[[MV('เคียวคู่','combo',{a:7,h:2}),MV('ประหาร','lunge',{a:11,hv:1})],[MV('วงเคียวมรณะ','spin',{a:4,h:3}),MV('เคียวคู่','combo',{a:7,h:2})]]},
 crab:{c:'#e0303c',ch:[[MV('หดกระดอง','guard',{d:10}),MV('ก้ามคู่','combo',{a:6,h:2})],[MV('ชาร์จปืนก้าม','charge',{ch:1}),MV('ลำแสงแกนดิน','beam',{a:10,hv:1})],[MV('กระสุนหินชุด','volley',{a:4,h:3}),MV('ทุบก้ามถล่ม','slam',{a:10,hv:1})]],
  p2:[[MV('ทุบก้ามถล่ม','slam',{a:12,hv:1}),MV('แทงขาเหล็ก','lunge',{a:8})],[MV('ชาร์จปืนก้าม','charge',{ch:1}),MV('ลำแสงแกนดิน','beam',{a:10,hv:1})],[MV('กระสุนหินชุด','volley',{a:4,h:4}),MV('ก้ามคู่','combo',{a:6,h:2})]]},
 crablet:{c:'#e0303c',ch:[[MV('ก้ามหนีบ','lunge',{a:6}),MV('หดกระดอง','guard',{d:6})],[MV('ก้ามคู่','combo',{a:4,h:2})],[MV('หดกระดอง','guard',{d:6}),MV('ทุบก้าม','slam',{a:8,hv:1})]],
  p2:[[MV('ก้ามคู่','combo',{a:4,h:2}),MV('ทุบก้าม','slam',{a:8,hv:1})],[MV('กระสุนหินชุด','volley',{a:3,h:2}),MV('ก้ามหนีบ','lunge',{a:6})]]}};
// echo bosses (champion copies) fight with their hero role's style
const ECHOMV={atk:['combo','lunge','spinslash','slide','leap'],def:['slam','guard'],sup:['beam','summon']};
