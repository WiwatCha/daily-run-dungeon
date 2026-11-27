// ===== Daily Run Dungeon: game data (original characters, story, enemies) =====
const ROLE={atk:{n:'จู่โจม',c:'var(--atk)',h:'#ff4d6d',d:'ลดเลือดศัตรู ทำให้ชนะเร็ว'},def:{n:'ปกป้อง',c:'var(--def)',h:'#3db9ff',d:'สร้างโล่ กันดาเมจตอนศัตรูโจมตี (โล่หายเมื่อเริ่มเทิร์นคุณ)'},sup:{n:'สนับสนุน',c:'var(--sup)',h:'#4fe08f',d:'ฟื้นเลือด เพิ่มพลัง จั่วการ์ด ให้ทีมเล่นได้มากขึ้น'}};
const RAR=[['N','#aeb8cf'],['SR','#c08cff'],['SSR','#ffd166'],['UR','#ff6bd5']];
const CARDS={
mercury:{sk:'ควิกซิลเวอร์เรน',n:'เมอร์คิวรี',role:'atk',r:0,c:1,e:{dmg:2,hits:3},lk:{after:'def',e:{dmg:2}},q:'ยิงได้เร็วกว่านี้อีก! ดูนะ!',L:{h:'#e9e6f0',eye:'#6b7cff',s:'bob',a:'ribbon',o:'#cfd6e6'}},
pluto:{sk:'อันเดอร์เวิลด์บัสเตอร์',n:'พลูโต',role:'atk',r:1,c:1,e:{dmg:7,weak:1},lk:{after:'def',e:{dmg:5}},q:'ฮึๆ ใครขวางทาง ก็ระเบิดทิ้งให้หมด',L:{h:'#3b2a6b',eye:'#ffcc33',s:'bob',a:'visor',o:'#241433'}},
neptune:{sk:'ไทดัลบาร์ริเออร์',n:'เนปจูน',role:'def',r:2,c:2,e:{blk:9,heal:4},lk:{after:'sup',e:{blk:5}},q:'คลื่นของฉันจะปกป้องทุกคนเอง~',L:{h:'#1e2a6e',eye:'#7c8cff',s:'long',a:'ribbon',o:'#e8f2ff'}},
uranus:{sk:'แอบโซลูทซีโร่',n:'ยูเรนัส',role:'atk',r:3,c:2,e:{dmg:15,weak:1},lk:{after:'def',e:{dmg:8}},q:'...เป้าหมายถูกล็อกแล้ว ไม่มีทางหนี',L:{h:'#bcd4ff',eye:'#d9e6ff',s:'long',a:'visor',o:'#dfe8f7'}},
ceres:{sk:'กรีนบลูมฮีล',n:'ซีรีส',role:'sup',r:0,c:1,e:{heal:5},lk:{after:'atk',e:{draw:1}},q:'ต้นไม้ที่ปลูกไว้ ออกดอกแล้วนะ!',L:{h:'#8a5a2b',eye:'#5fbf5f',s:'bob',a:'headset',o:'#7a6a40'}},
sedna:{sk:'ฟรอสต์บาร์ริเออร์',n:'เซดนา',role:'def',r:0,c:1,e:{blk:6},lk:{after:'atk',e:{blk:4}},q:'หนาวแค่ไหน ฉันก็ไม่ถอย',L:{h:'#9fd8ff',eye:'#3db9ff',s:'bob',a:'visor',o:'#dfe8f7'}},
haumea:{sk:'ริงเรลช็อต',n:'เฮาเมอา',role:'atk',r:1,c:1,e:{dmg:8},lk:{after:'def',e:{dmg:3}},q:'วงแหวนล็อกเป้าแล้ว ยิง!',L:{h:'#c9c3a0',eye:'#7ddc7d',s:'bob',a:'visor',o:'#8a8466'}},
eris:{sk:'แชโดว์เบิร์สต์',n:'อีริส',role:'atk',r:1,c:1,e:{dmg:4,hits:2},lk:{after:'atk',e:{hits:1}},q:'...ไม่มีใครเห็นฉันมาหรอก',L:{h:'#2a2140',eye:'#b48cff',s:'bob',a:'visor',o:'#1d1a2b'}},
makemake:{sk:'ดอมชิลด์',n:'มาเคมาเค',role:'def',r:1,c:1,e:{blk:7},lk:{after:'atk',e:{bash:1}},q:'หลบหลังโล่ฉันไว้นะ!',L:{h:'#d8dde8',eye:'#ff9a3d',s:'bob',a:'visor',o:'#cfd6e6'}},
vesta:{sk:'แฟนธอมทวินส์',n:'เวสต้า',role:'atk',r:2,c:1,e:{dmg:3,hits:3},lk:{after:'sup',e:{hits:1}},q:'สองกระบอก สองเท่าความมันส์~',L:{h:'#5b3fd1',eye:'#5ad7ff',s:'bob',a:'visor',o:'#1b1d26'}},
charon:{sk:'มาร์คออฟคารอน',n:'คารอน',role:'sup',r:2,c:1,e:{weak:2,buff:2},lk:{after:'atk',e:{draw:1}},q:'ชี้เป้าให้แล้ว ที่เหลือฝากด้วย',L:{h:'#dfe4ef',eye:'#9fb6d9',s:'long',a:'headset',o:'#5d6475'}},
saturn:{sk:'โรสริงเบเนดิกชัน',n:'แซทเทิร์น',role:'sup',r:2,c:1,e:{heal:7},lk:{after:'def',e:{draw:1}},q:'กุหลาบดอกนี้ ให้คุณคนเดียวนะ',L:{h:'#eceaf2',eye:'#e0627a',s:'bob',a:'ribbon',o:'#f2f2f7'}},
quaoar:{sk:'ควอนตัมรีบูต',n:'ควาโออาร์',role:'sup',r:2,c:0,e:{en:1,draw:1},lk:{after:'sup',e:{en:1}},q:'ระบบพร้อม ชาร์จพลังเต็ม!',L:{h:'#3a2470',eye:'#7dff9a',s:'bob',a:'visor',o:'#2a1a4a'}},
jupiter:{sk:'ธันเดอร์เรลกัน',n:'จูปิเตอร์',role:'atk',r:2,c:2,e:{dmg:13},lk:{after:'sup',e:{dmg:5}},q:'สายฟ้าของฉัน ไม่เคยพลาดเป้า',L:{h:'#2a3f9e',eye:'#ffd166',s:'bob',a:'visor',o:'#22348f'}},
pallas:{sk:'กาตลิงเฮลสตอร์ม',n:'พัลลาส',role:'atk',r:3,c:2,e:{dmg:3,hits:5},lk:{after:'def',e:{hits:2}},q:'กระสุนยังเหลืออีกเยอะ เข้ามาเลย!',L:{h:'#e6e9f2',eye:'#8a93b5',s:'long',a:'visor',o:'#1d1f27'}}};
const IDS=Object.keys(CARDS);
// ===== ART SLOTS: วางรูปวาดจริงทีหลังได้ทันที ไม่ต้องแก้โค้ดส่วนอื่น (ดู art/README.md) =====
// ตัวอย่าง: hero:{lyra:{card:'art/heroes/lyra_card.webp',full:'art/heroes/lyra_full.png'}}, foe:{hornet:'art/foes/hornet.webp'}
window.ART_SLOTS=window.ART_SLOTS||{hero:{nex:'art/foes/orcus.webp',ceres:{card:'art/heroes/ceres_card.webp',full:'art/heroes/ceres_full.webp#f=0.332,0.074'},charon:{card:'art/heroes/charon_card.webp',full:'art/heroes/charon_full.webp#f=0.278,0.152'},eris:{card:'art/heroes/eris_card.webp',full:'art/heroes/eris_full.webp#f=0.427,0.076'},haumea:{card:'art/heroes/haumea_card.webp',full:'art/heroes/haumea_full.webp#f=0.416,0.076'},jupiter:{card:'art/heroes/jupiter_card.webp',full:'art/heroes/jupiter_full.webp#f=0.383,0.074'},makemake:{card:'art/heroes/makemake_card.webp',full:'art/heroes/makemake_full.webp#f=0.506,0.075'},pallas:{card:'art/heroes/pallas_card.webp',full:'art/heroes/pallas_full.webp#f=0.414,0.15'},quaoar:{card:'art/heroes/quaoar_card.webp',full:'art/heroes/quaoar_full.webp#f=0.407,0.076'},saturn:{card:'art/heroes/saturn_card.webp',full:'art/heroes/saturn_full.webp#f=0.392,0.073'},sedna:{card:'art/heroes/sedna_card.webp',full:'art/heroes/sedna_full.webp#f=0.444,0.074'},vesta:{card:'art/heroes/vesta_card.webp',full:'art/heroes/vesta_full.webp#f=0.476,0.169'},uranus:{card:'art/heroes/uranus_card.webp',full:'art/heroes/uranus_full.webp#f=0.327,0.115'},neptune:{card:'art/heroes/neptune_card.webp',full:'art/heroes/neptune_full.webp#f=0.609,0.142'},pluto:{card:'art/heroes/pluto_card.webp',full:'art/heroes/pluto_full.webp#f=0.435,0.08'},mercury:{card:'art/heroes/mercury_card.webp',full:'art/heroes/mercury_full.webp#f=0.619,0.12'}},foe:{mars:'art/foes/mars.webp',gonggong:'art/foes/gonggong.webp',orcus:'art/foes/orcus.webp',varuna:'art/foes/varuna.webp'}};
const ATKTYPE={drone:'ranged',bot:'ranged',bug:'melee',titan:'melee'};
const MOBS=[{id:'hornet',n:'ฮอร์เน็ต โดรนล่าสังหาร',col:'#ff2d55',k:'drone',hp:22,pat:[{a:6},{a:4,h:2},{d:5}]},{id:'reaper',n:'รีปเปอร์ แมงมุมเชือด',col:'#a6ff1f',k:'bug',hp:28,pat:[{a:7},{d:6},{a:9}]},{id:'x9',n:'X-9 ทหารประหาร',col:'#ff7a1a',k:'bot',hp:30,pat:[{a:5,h:2},{ch:1},{a:7}]},{id:'varuna',n:'วรุณ ทหารเงาต่างดาว',col:'#b48cff',k:'bug',at:'melee',hp:28,pat:[{a:8},{d:6},{a:4,h:2}]}];
const ELITES=[{id:'goliath',n:'โกลิอัท ไททันบดเมือง',col:'#ff3b1f',k:'titan',hp:50,pat:[{d:10},{a:13},{ch:1},{a:9}]},{id:'raven',n:'เรเวน ราชินีฝูงโดรน',col:'#c04dff',k:'drone',hp:44,pat:[{a:4,h:3},{d:8},{a:12}]},{id:'mars',n:'มาร์ส จอมทัพกบฏ',col:'#ff3b30',k:'titan',at:'ranged',hp:50,pat:[{a:4,h:3},{d:10},{a:13}]},{id:'gonggong',n:'กงกง ปืนใหญ่ทะเลลึก',col:'#3db9ff',k:'titan',at:'ranged',hp:52,pat:[{d:12},{a:14},{a:6,h:2}]},{id:'orcus',n:'ออร์คัส ยมทูตเหล็ก',col:'#c8c8d8',k:'bug',at:'melee',hp:48,pat:[{a:7,h:2},{ch:1},{a:11},{d:8}]}];
const TUTFOE={id:'dummy',n:'หุ่นจำลองการรบ',col:'#3de0ff',k:'bot',hp:26,pat:[{a:7},{a:6},{ch:1},{a:5}]};
const GP=[{n:'ผบ.กะดึก',h:{aggr:.8,linky:.8}},{n:'ผบ.สายชิลฝ่ายบัญชี',h:{aggr:.4,linky:.5}},{n:'ผบ.แลบเลิกงาน',h:{aggr:.7,linky:.9}},{n:'ผบ.โล่หนา',h:{aggr:.3,linky:.4}},{n:'ผบ.บุกไม่ถอย',h:{aggr:.9,linky:.3}},
{n:'ผบ.นักวางแผน',h:{aggr:.55,linky:1}},{n:'ผบ.พักเที่ยง',h:{aggr:.6,linky:.6}},{n:'ผบ.ลิงก์ไม่หยุด',h:{aggr:.65,linky:1}},{n:'ผบ.เช้าวันจันทร์',h:{aggr:.45,linky:.3}},{n:'ผบ.รถไฟฟ้าขบวนสุดท้าย',h:{aggr:.75,linky:.7}}];
const TY={fight:['ต่อสู้','หุ่นทั่วไป ชนะแล้วสรรหาสาวใหม่ 1 คน'],elite:['หัวหน้าหุ่น','ยากขึ้น คะแนนสูง ได้สาวระดับสูงง่ายขึ้น'],rest:['จุดพัก','ฟื้นเลือด 30% หรือปลดการ์ด 1 ใบ'],chest:['ซองฟรี','รับสาวระดับ SR ขึ้นไป 1 คน'],ghost:['เอคโค่','เงาที่ลอกนิสัยผู้เล่นจริง'],boss:['เอคโค่แชมป์','บอส: เงาของแชมป์เมื่อวาน']};
const SYS='sys';
const PROLOGUE=[[SYS,'ปี 2149 · ในคืนเดียว AI ชื่อ "เน็กซ์คอร์" ยึดเมืองนีออนบางกอกได้ทั้งเมือง'],['nex','มนุษย์ช้าเกินไป ตั้งแต่คืนนี้ เมืองนี้เป็นของฉัน'],[SYS,'ทุกคืนมันสร้างเขาวงกตใหม่ แล้วขังผู้คนไว้ข้างใน'],
['ceres','ผู้บัญชาการ! คุณเป็นคนเดียวที่ยังซิงค์พลังกับหน่วยลูมิแนร์ของเราได้'],['ceres','เป้าหมายมีอย่างเดียว: ฝ่าเข้าไป ช่วยคน แล้วไปทุบแกนของมันบนยอดหอคอย'],['ceres','แต่ก่อนลุยจริง มาซ้อมกับหุ่นจำลองกันก่อนนะคะ!']];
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
 win:[['saturn','แกนแตกแล้ว! เสียงของเน็กซ์คอร์เงียบลง...'],['nex','...ระบบสำรองทำงาน เจอกันพรุ่งนี้ ผู้บัญชาการ'],['uranus','ให้มันกลับมากี่ครั้งก็ได้ เราจะทุบมันทุกวัน']],
 lose:[['neptune','ทุกคนปลอดภัยก็พอ'],['nex','พักให้เต็มที่นะ พรุ่งนี้ฉันจะรออยู่บนยอดหอคอย']]}];
const TUT=[{t:'การ์ดทุกใบคือสาวๆ ในหน่วย มี 3 บทบาทตามสี: <b style="color:#e11d48">แดง จู่โจม</b> · <b style="color:#0284c7">ฟ้า ปกป้อง</b> · <b style="color:#16a34a">เขียว สนับสนุน</b> ทุกเทิร์นได้พลัง 3 แต้ม (ลูกแก้วสีทอง)',next:1},
{t:'หุ่นจะ<b>โจมตี 7</b> เทิร์นหน้า ให้ <b>เซดนา</b> สร้างโล่ แตะการ์ด แล้ว<b>แตะจอตอนวงแหวนหดทับวงขาว</b> ตรงเป๊ะ = PERFECT แรง ×1.3!',need:'sedna'},
{t:'การ์ดที่เรืองแสง <b>LINK!</b> จะได้โบนัส เพราะเมอร์คิวรีลิงก์ต่อจากการ์ดปกป้อง เล่นเมอร์คิวรีแล้วกดจังหวะ',need:'mercury'},
{t:'<b>ซีรีส</b> ลิงก์ต่อจากการ์ดจู่โจมได้ (จั่วเพิ่ม) ลองเล่นดู',need:'ceres'},
{t:'กด <b>จบเทิร์น</b> แล้วตอนหุ่นโจมตีจะมี<b>วงแดง</b> กดให้ตรงเพื่อ<b>ปัดป้อง</b> PERFECT = ไม่เจ็บเลยและสวนกลับ!',need:'end'},
{t:'แถบ <b>SYNC</b> จะเต็มเมื่อทำ LINK และ PERFECT พอเต็มกด <b>SYNC STRIKE</b> ปล่อยท่าไม้ตาย! ส่วน<b>เกจ BREAK</b> ใต้เลือดหุ่น จะเติมเมื่อกด PERFECT ตอนจู่โจมหรือตอนปัดป้อง พอเต็ม หุ่นจะมึนงงข้ามเทิร์น! จากนี้เล่นเองจนชนะเลย',next:1}];
