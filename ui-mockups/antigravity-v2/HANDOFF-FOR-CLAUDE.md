# Technical Handoff Spec for Claude Code — Echoes of Lumen UI/UX Redesign (`antigravity-v2`)

> **สถานะเอกสาร:** ดีไซน์ในโฟลเดอร์ `ui-mockups/antigravity-v2/` ได้รับการตรวจสอบและอนุมัติจากเจ้าของโปรเจกต์แล้ว (หลังปรับแก้ครบ 8 รอบ Feedback)
> **เป้าหมาย:** นำดีไซน์ระบบ **Celestial Kinetic UI (v2)** ไปปรับใช้กับโค้ดเกมจริงอย่างปลอดภัยทีละเฟส โดยไม่ทำให้เกมเพลย์หรือระบบ build/layout check พัง

---

## 1. ไฟล์อ้างอิงที่อนุมัติแล้ว (Source of Truth)

อ่านไฟล์ทั้งหมดในโฟลเดอร์นี้ก่อนเริ่มแก้โค้ด:
- `ui-mockups/antigravity-v2/tokens-v2.css` — ระบบสี, ฟอนต์, 3-Primitive Shapes (L-Bracket Glass, Dual-Layer Continuous Bevel CTA, Celestial Orbit), 3D Foil Card, Motion
- `ui-mockups/antigravity-v2/fx-v2.js` — Starburst Click Ripple + 3D Card Tilt & Foil Sheen
- `ui-mockups/antigravity-v2/03-control-room.html` — ห้องควบคุม (PC 1920×1080, Split 1080×820, Mobile 390×844)
- `ui-mockups/antigravity-v2/02-victory-reward.html` — หน้าชนะ / เลือกกำลังเสริม (Container Queries fluid cards + bottom MVP quote)
- `ui-mockups/antigravity-v2/04-defeat.html` — หน้าทีมล้ม / Clone Reboot (พื้นแดงเข้ม + ระบบคำแซวตอบโต้)
- `ui-mockups/antigravity-v2/01-fight-hud.html` — ไฟต์ HUD v3 (Safe-Zone Aries, Prismatic Rainbow Ult, Live 3-State ECG, Playable Starlight Conductor Rail Parry Cinema)

---

## 2. กฎเหล็กของโปรเจกต์ (ห้ามละเมิด)

1. **ห้ามแก้ไฟล์ Generated โดยตรง:**
   - ห้ามแก้ `js/game.js` → แก้ใน `js/src/*.js` แล้วรัน `node tools/build.mjs`
   - ห้ามแก้ `css/battle-hud.css` → แก้ใน `css/battle-hud.src.css` แล้วรัน `node tools/build.mjs`
2. **ห้ามใช้ `border` คู่กับ `clip-path` บน Element เดียวกัน (Critical Visual Rule):**
   - เพราะ CSS `clip-path` จะเฉือนเส้น `border` ตรงมุมเฉียงซ้ายบนและขวาล่างจนแหว่งขาด
   - **ต้องใช้ 2 วิธีจาก `tokens-v2.css` เท่านั้น:**
     - แผงข้อมูล/HUD: ใช้ `.k-glass` (Borderless Glass + **L-Bracket corner reticles** ผ่าน `background: linear-gradient(...)` 8 มุม)
     - ปุ่ม Kinetic CTA ที่ตัดมุมเฉียง: ใช้ **Dual-Layer `::before` (เส้นขอบนอก) + `::after` (พื้นใน inset `2px`)** จาก `.k-cta` / `.k-cta--cyan` เพื่อให้เส้นขอบเฉียงเรืองแสงต่อเนื่อง 100%
3. **Thai-First Readability & Responsive Safety:**
   - บน PC `1920×1080` ห้ามใช้ฟอนต์ไทยต่ำกว่า `14–15px` (เมนูหลัก `22–24px`, Primary CTA `24–28px`)
   - การ์ดและปุ่มใต้การ์ดต้องใช้ `container-type: inline-size` + `clamp(..., cqw, ...)` เพื่อไม่ให้ข้อความล้นกรอบเมื่อเปิดจอแบ่งครึ่ง (`~1080px`) หรือมือถือ (`390×844`)
   - **ห้ามกล่องข้อความหรือกลุ่มดาวทับใบหน้าตัวละคร/ศัตรู** ในทุกขนาดจอ
4. **Performance Guard (`html.low` & `prefers-reduced-motion`):**
   - ต้องปิดแอนิเมชันวนซ้ำ (เช่น `rainbowFlow`, `spinSlow`, `ecgSweep` หรือ 3D tilt) ภายใต้ `html.low` และ `@media (prefers-reduced-motion: reduce)` ตามมาตรฐานเดิมของเกม

---

## 3. แผนการทำงาน 4 เฟส (ทำทีละเฟสและตรวจผ่านก่อนข้ามเฟส)

### Phase 1: Design System Tokens + ห้องควบคุม (Control Room)
- **Reference Mockup:** `tokens-v2.css`, `03-control-room.html`
- **ไฟล์เป้าหมายในเกม:**
  - `css/control-room.css` (ไฟล์เดียวที่คุมหน้า `body[data-view=bridge]`)
  - `js/src/40-ui.js` (ฟังก์ชัน `bridge()` ประมาณบรรทัด 46)
- **สิ่งที่ต้องปรับตาม v2:**
  1. แทนที่ปุ่มแคปซูลมนและกรอบโค้งด้วย `.k-glass` (L-Bracket) และปุ่ม Launch Dual-Layer Bevel (`.k-cta`)
  2. เปลี่ยนเมนูขวาจากกริด 6 กล่องเป็น **Borderless Kinetic Rail** ตัวอักษรใหญ่ `22–24px` พร้อม Orbital Star-Snap Hover (`✦` สีทอง + เลื่อนขวา) และตัดปุ่ม `Bridge/สะพานเดินเรือ` ที่ซ้ำซ้อนออก (หรือย้ายไปแถวล่างเฉพาะมือถือ)
  3. ยุบเมนูที่ยังล็อก (`ARK`, `Trial`) เป็นแถบแจ้งสถานะ 1 บรรทัดใต้ Rail เพื่อไม่ให้กล่องมืดแย่งสายตา
  4. **Feedback #1:** วางกล่องคำพูด `NOVA` / `br-toast` ให้อยู่เหนือกล่อง `COMMANDER NO.37` ที่มุมซ้ายล่าง และจัด `No.37` (`br-c37`) ให้อยู่โซนกลางขวา (`left: clamp(54%, 58%, 62%)`) **ห้ามบังหน้า No.37**
  5. เปลี่ยนปุ่มปืนอีโมจิ `🔫` เป็นปุ่ม `.k-cta--cyan` ที่แสดงภาพจริง `art/ark/gun_holo.webp` คู่ปุ่มสายเด็ค
  6. ใส่ `flex: none; object-fit: contain` บนไอคอนเหรียญ `.br-res img` กันภาพบีบในจอมือถือ
  7. รักษากฎ CSS Grid ของ `tools/layout/check.mjs` (ทุกแผงต้องอยู่ใน grid area ของ `.br-ui` และติด `data-box`)
- **การตรวจสอบหลังจบ Phase 1:**
  ```bash
  node tools/build.mjs
  node tools/layout/check.mjs
  ```
  *(ต้องผ่านครบทั้ง 6 ขนาดจอใน `check.mjs` โดยไม่มี overlap, overflow หรือ tap target < 36px)*

---

### Phase 2: หน้าชนะ / เลือกกำลังเสริม (Victory) & หน้าทีมล้ม (Defeat)
- **Reference Mockup:** `02-victory-reward.html`, `04-defeat.html`
- **ไฟล์เป้าหมายในเกม:**
  - Victory: `css/reward-v86.css`, ฟังก์ชัน `reward()` ใน `js/src/40-ui.js`
  - Defeat: `cend` / `end` renderer ใน `js/src/40-ui.js` (ประมาณบรรทัด 242–248) และสไตล์ `.mc-*` ใน `index.html`
- **สิ่งที่ต้องปรับใน Victory (`02-victory-reward.html`):**
  1. ยกเลิกสไตล์อาร์เคดชมพู-ส้ม + ป้าย MVP เหลืองมน + บับเบิลขาว ให้ใช้ **Editorial Anime Debrief** พื้นเข้มกรอบทอง L-Bracket + Watermark `VICTORY` เอียงหลังตัว MVP
  2. ตัด HP ที่แสดงซ้ำซ้อนออก ให้เหลือแถบ Top Mission Telemetry เดียว
  3. รวมสถิติ (`RANK / CHAIN / TIME / LOOT`) เป็นแถบแนวนอนเดียว (`.mvp-ribbon`)
  4. **Feedback #6:** ย้ายคำพูด MVP (`.vbub` / `.mvp-quote`) ลงไปวางด้านล่างเหนือ `.mvp-ribbon` **ห้ามบังหน้า Phobos หรือตัวละคร MVP อื่นๆ**
  5. **Feedback #5:** ใช้ `container-type: inline-size` บน `.rwSlot` / `.pick-col` พร้อม `clamp(..., cqw, ...)` ให้ข้อความในการ์ด (`+6 HP · ทีม +1`) และปุ่ม `[1] เลือก ...` ไม่ล้นขอบในจอแบ่งครึ่ง (`1080px`) และมือถือ (`390×844`)
  6. ทำให้ภาษาสม่ำเสมอ (ไทยล้วนในโหมดไทย / อังกฤษล้วนในโหมดอังกฤษ — แก้บั๊ก `Choose 1 reinforcement` ปนกับ `1 เลือก`), แทน `(i)` ลอยด้วยป้าย `⏳ เฉพาะภารกิจนี้` และไม่ให้ปุ่ม `ข้าม` / `สุ่มใหม่` หักบรรทัดประหลาด
- **สิ่งที่ต้องปรับใน Defeat (`04-defeat.html`):**
  1. **Feedback #8:** ลบธีมพื้นม่วงพาสเทลและปุ่มแคชชวลทิ้งทั้งหมด เปลี่ยนเป็น **Deep Blood-Crimson Emergency Alert** (`#2a030c → #160208 → #070206`) + ชีพจรไฟแดง + ภาพ `No.37` พร้อมป้าย `NEXT CLONE BODY: V2 → V3 (+Max HP)`
  2. เพิ่ม **Reactive Banter / Taunt Module**: กล่องข้อความแซว/ยั่วยุผู้เล่นแบบตอบโต้ตามสาเหตุการแพ้ (เช่น แพ้ชั้น 1 → `art/nova/scheming.webp`, แพ้เพราะพลาด Parry → ศัตรูที่ฆ่าเราเยาะเย้ย, ลืมลงการ์ดโล่ → `art/nova/annoyed.webp`, หรือ No.37 ฮึดสู้ → `art/captains/c37/gah.webp`)
  3. ปรับ Primary CTA เป็น Dual-Layer Gold **`ล้างตาเดี๋ยวนี้! ลงสนามใหม่ ▸▸`** คู่ปุ่ม Cyan **`อัปเกรดปืน / ยาน ARK`** และ Ghost **`← กลับแผนที่ดาว`**
- **การตรวจสอบหลังจบ Phase 2:**
  - `node tools/build.mjs`
  - ทดสอบเปิดจริงที่ `1920×1080`, `1080×820` และ `390×844` (ทั้งภาษาไทยและอังกฤษ)

---

### Phase 3: ไฟต์ HUD v3 (`?hud=3&star=1&build=1`)
- **Reference Mockup:** `01-fight-hud.html` (โหมด `HP ปกติ`, `HP กลาง`, `HP วิกฤต`)
- **ไฟล์เป้าหมายในเกม:**
  - `css/battle-hud.src.css` (ส่วน `.sx-u`, `.sx-m`, `.bubble`, `.foeinfo` และโซน `body.hud3[data-view=fight]` ตั้งแต่บรรทัด ~284)
  - `css/mobile-portrait.css` (ส่วน `body.hud3` แนวตั้ง)
  - `js/src/39f-hud3.js`, `js/src/36-zodiac-ui.js`, `js/src/39g-wild-tap.js`
- **สิ่งที่ต้องปรับตาม v2:**
  1. **แก้การตัดคำทั้งหมด:** ชื่อท่าศัตรูใน `.bubble` (`ENEMY NEXT MOVE`) และสถานะเทิร์นต้องไม่ถูกตัด `...` หรือหลุดขอบขวา
  2. **Feedback #2 (Safe-Zone Aries):** ถอดกรอบทึบรอบกลุ่มดาว `#zdx` ให้ลอยโปร่งชิดขอบขวาในคอลัมน์ปลอดภัย (`width: clamp(190px, 17vw, 248px)`), จำกัดขนาดความกว้างศัตรูไม่ให้ชนกลุ่มดาวแม้เปิดจอแบ่งครึ่ง `1080px` และวางปุ่ม `✦ จุดดาวอิสระ` (`39g-wild-tap.js`) ติดใต้กลุ่มดาวให้เชื่อมสายตากัน
  3. **Feedback #3 (Prismatic Rainbow `TEAM ULT`):** คงเอกลักษณ์สีรุ้งเรืองแสงของ `.sx-u` (`.sx-ul2` + ช่องเกจสีรุ้งไหล `linear-gradient(90deg,#ff5fd2,#ffd25f,#5fffd2,#5fa8ff)` + ขอบ L-Bracket สีรุ้ง) เพื่อแยกจาก `ENERGY` สีทองทันที
  4. **Feedback #4 (Live 3-State ECG in `TEAM HP`):** ยกระดับ `.hx-wave` ใน `.sx-m` ให้เปลี่ยนทั้ง **สี + รูปร่างคลื่น + ความเร็วการวิ่ง + ค่า BPM** ตามสัดส่วน HP จริง:
     - `> 60%`: เขียว `#2cf5ac`, จังหวะนิ่ง (`~1.9s`), `72 BPM`
     - `30–60%`: เหลืองอำพัน `#ffd466`, เต้นเร็วขึ้น (`~1.15s`), `112 BPM`
     - `< 30%`: แดง `#ff3858`, ถี่วิกฤต (`~0.62s`), `158 BPM` + ลายทแยงแดง + Full-screen Crimson Vignette รอบขอบจอ
  5. **Starlight Tether + 3D Foil Tilt:** เมื่อ Hover การ์ด `.card.zm` (`★ ON STAR`) บน PC ให้เอียง 3D เล็กน้อยพร้อมแสงฟอยล์รุ้ง และลากเส้น SVG Bezier เชื่อมจากขอบการ์ดไปยังดาวที่กะพริบบน `#zdx` (ปิดอัตโนมัติใน `html.low` และอุปกรณ์ touch)
  6. **ไม่ให้แบนเนอร์ `OUR ATTACK!` ทับ `NOVA · HINT`:** แยกชั้นความสูง (หรือให้แบนเนอร์เริ่มเทิร์นสั้นและโปร่งตรงกลางบน) และแก้ไอคอนดาบในกล่อง Hint ไม่ให้ซ้อนตัวอักษร
- **การตรวจสอบหลังจบ Phase 3:**
  - `node tools/build.mjs`
  - ทดสอบบน `http://localhost:8765/?hud=3&star=1&build=1` ทั้ง 3 สภาวะ HP และทั้ง PC / แบ่งครึ่ง / มือถือ

---

### Phase 4: Parry Cinema — “Starlight Conductor Rail”
- **Reference Mockup:** `01-fight-hud.html?state=parry&pat=W` (ลองลากเมาส์และสลับทั้ง 5 รูปแบบดูพฤติกรรมจริงได้ในไฟล์นี้)
- **ไฟล์เป้าหมายในเกม:**
  - `js/qte.js` (ตรรกะ QTE / วาดเส้นฟัน / ตรวจจับการลาก)
  - `css/fight-v83.css` (`#qx`, `.qxbt`, `#cue`, `#mcsword`)
- **สิ่งที่ต้องปรับตาม Feedback #7:**
  1. **Cinema Letterbox Framing:** เมื่อเข้า QTE ให้แถบดำขอบทองบน–ล่างเลื่อนเข้ามา `180ms` และซ่อน HUD บน–ล่างชั่วคราว → **แก้ปัญหาวงแหวน QTE ทับแผง HP/การ์ดได้ถาวร 100%**
  2. **Starlight Conductor Rail:**
     - จุดเริ่ม `①` มี **Approach Ring** หดเข้าหาขอบสีทองบอกจังหวะเริ่ม
     - รางแสงสีแดงมี **ลูกศรทิศทาง (`›`)** ไหลตลอดเส้น + **Attack Comet** วิ่งไล่ตามเส้นในสโลว์โมชันให้กะจังหวะง่าย
     - รองรับทั้ง **ฟันเดี่ยว**, **เส้นทางต่อเนื่อง `W` / `S` / `N`** (จุดดาว `✦` ทุกมุมหัก) และ **ฟันรัวหลายทิศ (`①→②→③`)** โดยใช้กฎ **“1 เส้นสว่าง + 1 เส้นประจาง 25% ล่วงหน้า”** เพื่อไม่ให้จอรก
  3. **Peak Satisfaction Payoff:**
     - ขณะผู้เล่นลากผ่าน รางแดงเปลี่ยนเป็น **เส้นแสงทอง-ฟ้า-ชมพู (`bladeGrad`)** ไล่ตามปลายนิ้ว/เมาส์
     - โน้ตเสียงไต่ระดับสูงขึ้นทุกจุดดาว (`Do → Mi → Sol → High Do`)
     - จบจุดสุดท้าย → **`65ms` Hit-Stop Freeze** + แฟลชขาว + ศัตรูกระตุกแฟลช (`parried`) + ตรา **`★ PERFECT PARRY!`** พร้อมแรงสะท้อนเข้า Core Break
- **การตรวจสอบหลังจบ Phase 4:**
  ```bash
  node tools/build.mjs
  node tools/playtest/bot.mjs --quick
  ```
  *(ต้อง exit code `0`, 0 JS errors, 0 softlocks, และ win% อยู่ในเกณฑ์เดิมของ `tools/playtest/README.md`)*

---

## 4. Checklist ส่งมอบสุดท้าย (Definition of Done)

- [ ] `node tools/build.mjs --check` ผ่าน (ไม่มีไฟล์ generated ค้างเก่า)
- [ ] `node tools/layout/check.mjs` ผ่านครบ 6 ขนาดจอ
- [ ] `node tools/playtest/bot.mjs --quick` ผ่าน (0 JS errors, 0 softlocks)
- [ ] ไม่มีเส้นขอบตัดมุมแหว่ง (`border` + `clip-path`) เหลืออยู่ในหน้าใดๆ
- [ ] ตรวจด้วยตาจริงบน 3 ขนาดจอ: **PC `1920×1080`**, **Split-Screen `1080×820`**, **Mobile `390×844`**
- [ ] ทดสอบโหมด `html.low` และ `prefers-reduced-motion: reduce` ว่ายังลื่นและอ่านง่ายครบทุกหน้า
