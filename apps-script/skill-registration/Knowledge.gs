/**
 * แบบฟอร์มบันทึกความรู้ กอง คบ. (เป็นส่วนหนึ่งของระบบ IDP กอง คบ.)
 * ไฟล์นี้วางเป็นไฟล์สคริปต์แยก ชื่อ Knowledge ในโปรเจกต์เดียวกับ Code.gs
 * หน้าเว็บอยู่ในเมนู "บันทึกความรู้" ของ Index.html แล้ว ไม่ต้องมีไฟล์ HTML แยก
 */
var TEMPLATE_ID = '1_AoKOUDrjSx8o3n4mDvAPeVhHlNaIQj1y7ABccCgmFk';

// คำตอบเก็บเป็นแท็บ "แบบฟอร์มบันทึกความรู้" ในไฟล์ Backup IDP กอง คบ. (ไฟล์เดียวกับข้อมูลลงทะเบียนทักษะ)
// ครั้งแรกระบบจะคัดลอกคำตอบเดิมจากชีตเก่า (OLD_SHEET_ID แท็บ "คำตอบ") มาให้ โดยไม่ลบของเดิม
var SHEET_NAME = 'แบบฟอร์มบันทึกความรู้';
var OLD_SHEET_ID = '1dTiF4dtxa6XWF4tbYC6oUcmkhRVI5K91Z6jfrSmrcfc';
var OLD_SHEET_NAME = 'คำตอบ';

// ทะเบียนรายชื่อ (ชีตเดียวกับแบบฟอร์มบันทึกประวัติการอบรม) → ช่องชื่อพิมพ์ค้นหา แล้วเติมตำแหน่ง/ระดับ/กลุ่มให้
var HRD_SHEET_ID = '1X_sHI-2E42c-QvK5CUQoAki7xSze1NJHywPPAjB1SeE';   // ฐานข้อมูล HRD กอง คบ.
var ROSTER_TAB   = 'รายชื่อ-ข้อมูลส่วนบุคคล';

// ตำแหน่งที่ระดับเหมือนกันทุกคน → เลือกตำแหน่งนี้แล้วระบบเติมระดับให้อัตโนมัติ
var LEVEL_BY_POS = {
  'นักวิเคราะห์นโยบายและแผน': 'พนักงานราชการ'
};
// ตำแหน่งบริหาร/ผู้เชี่ยวชาญ ไม่สังกัดกลุ่ม → กลุ่ม/ฝ่ายเป็น "ไม่มี" อัตโนมัติ
var GROUP_BY_POS = {
  'ผู้อำนวยการกอง คบ.': 'ไม่มี',
  'รองผู้อำนวยการกอง คบ.': 'ไม่มี',
  'ผู้เชี่ยวชาญด้านพัฒนาระบบการคุ้มครองผู้บริโภคผลิตภัณฑ์ด้านสาธารณสุข': 'ไม่มี'
};

// key = ชื่อที่อยู่ใน {{ }} ของเทมเพลต (ต้องตรงทุกตัวอักษร)
// type: text / textarea / date / select (select ใช้ options เป็นตัวเลือก และมี "อื่นๆ" ให้พิมพ์เองเสมอ)
//       person = ช่องชื่อ พิมพ์ค้นหาจากทะเบียนรายชื่อ (ต้องเลือกชื่อที่มีในทะเบียน)
// section: กลุ่มที่แสดงบนหน้าฟอร์ม, icon: ไฟล์ไอคอน 3D จาก github.com/microsoft/fluentui-emoji (โฟลเดอร์ assets), hint: คำอธิบายใต้ชื่อช่อง, ph: ตัวอย่างในช่อง
var FIELDS = [
  {key: 'ชื่อ-นามสกุล', type: 'person', section: 1, icon: 'Raising hands/Default/3D/raising_hands_3d_default.png', hint: 'ไม่ต้องใส่คำนำหน้าชื่อ', ph: 'พิมพ์ชื่อ หรือกดเพื่อเลือกจากรายชื่อ'},
  {key: 'ตำแหน่ง', type: 'select', section: 1, icon: 'Briefcase/3D/briefcase_3d.png', hint: 'เลือกตำแหน่งตามสายงาน ถ้าไม่มีให้เลือก "อื่นๆ" แล้วระบุได้เลย', options: [
    'ผู้อำนวยการกอง คบ.',
    'รองผู้อำนวยการกอง คบ.',
    'ผู้เชี่ยวชาญด้านพัฒนาระบบการคุ้มครองผู้บริโภคผลิตภัณฑ์ด้านสาธารณสุข',
    'เภสัชกร',
    'นักวิชาการอาหารและยา',
    'นักจัดการงานทั่วไป',
    'นักวิเคราะห์นโยบายและแผน',
    'เจ้าพนักงานธุรการ',
    'ลูกจ้างเหมาบริการ'
  ]},
  {key: 'ระดับ', type: 'select', section: 1, icon: 'Glowing star/3D/glowing_star_3d.png', hint: 'เลือกระดับตำแหน่งปัจจุบัน', options: [
    'ผู้อำนวยการกอง คบ.',
    'รองผู้อำนวยการกอง คบ.',
    'ผู้เชี่ยวชาญ',
    'ชำนาญการพิเศษ',
    'ชำนาญการ',
    'ปฏิบัติการ',
    'อาวุโส',
    'ชำนาญงาน',
    'ปฏิบัติงาน',
    'พนักงานราชการ',
    'ลูกจ้างเหมาบริการ'
  ]},
  {key: 'กลุ่ม/ฝ่าย', type: 'select', section: 1, icon: 'Office building/3D/office_building_3d.png', hint: 'เลือกกลุ่มงานหรือฝ่ายที่สังกัด', options: [
    'กลุ่มงานคุ้มครองผู้บริโภคด้านผลิตภัณฑ์สุขภาพ ภาคเหนือ',
    'กลุ่มงานคุ้มครองผู้บริโภคด้านผลิตภัณฑ์สุขภาพ ภาคกลาง',
    'กลุ่มงานคุ้มครองผู้บริโภคด้านผลิตภัณฑ์สุขภาพ ภาคตะวันออกเฉียงเหนือ',
    'กลุ่มงานคุ้มครองผู้บริโภคด้านผลิตภัณฑ์สุขภาพ ภาคใต้ และกรุงเทพมหานคร',
    'กลุ่มข้อมูล ผลิตภัณฑ์สุขภาพชุมชนและเรื่องร้องเรียน',
    'กลุ่มพัฒนาระบบ',
    'ฝ่ายบริหารทั่วไป',
    'ไม่มี'
  ]},
  {key: 'ชื่อหัวข้อ/หลักสูตร', type: 'text', section: 2, icon: 'Graduation cap/3D/graduation_cap_3d.png', hint: 'ชื่อหลักสูตรที่อบรม หรือหัวข้อที่ศึกษาด้วยตนเอง', ph: 'เช่น การวิเคราะห์ข้อมูลด้วย Excel'},
  {key: 'วันที่รับการอบรม', type: 'date', section: 2, icon: 'Spiral calendar/3D/spiral_calendar_3d.png', hint: 'วันแรกที่อบรม'},
  {key: 'วันที่สิ้นสุดการอบรม', type: 'date', section: 2, icon: 'Chequered flag/3D/chequered_flag_3d.png', hint: 'ถ้าอบรมวันเดียว ให้เลือกวันเดียวกับวันเริ่ม'},
  {key: 'ชื่อวิทยากร/ผู้เขียน', type: 'text', section: 2, icon: 'Teacher/Default/3D/teacher_3d_default.png', hint: 'ชื่อวิทยากร หรือผู้เขียนเอกสาร/บทความ', ph: 'เช่น ดร.สมหญิง เก่งมาก'},
  {key: 'แหล่งที่ศึกษาข้อมูล/เอกสารที่ใช้ศึกษา', type: 'textarea', section: 2, icon: 'Books/3D/books_3d.png', hint: 'หน่วยงานผู้จัด เว็บไซต์ หรือชื่อเอกสาร', ph: 'เช่น สำนักงาน ก.พ. / https://...'},
  {key: 'สิ่งที่ได้เรียนรู้', type: 'textarea', section: 3, icon: 'Light bulb/3D/light_bulb_3d.png', hint: 'สรุปเนื้อหาสำคัญเป็นข้อ ๆ ได้', ph: '1. ...\n2. ...\n3. ...'},
  {key: 'การนำความรู้ไปใช้ประโยชน์/ประโยชน์ที่ได้รับ', type: 'textarea', section: 3, icon: 'Rocket/3D/rocket_3d.png', hint: 'จะนำไปใช้กับงานของตนเองหรือหน่วยงานอย่างไร', ph: 'เช่น นำไปปรับขั้นตอนการ...'},
  // พิมพ์ในช่องลงนามท้าย PDF (คำว่า "ตำแหน่ง" ไม่แสดงในเอกสาร)
  {key: 'ชื่อผู้กำกับดูแล', type: 'text', half: true, section: 4, hint: 'ชื่อ - นามสกุล พิมพ์ในวงเล็บใต้ช่องลงนาม', ph: 'เช่น ชื่อหัวหน้ากลุ่มหรือหัวหน้าภาค'},
  {key: 'ตำแหน่งผู้กำกับดูแล', type: 'text', half: true, section: 4, hint: 'พิมพ์ใต้ชื่อผู้กำกับดูแล', ph: 'เช่น เภสัชกรชำนาญการพิเศษ'}
];

/* ===================== ทะเบียนรายชื่อ ===================== */
function nameKey_(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
function clean_(s) { return String(s == null ? '' : s).replace(/\s*\n\s*/g, ' ').trim(); }
function isActive_(v) {
  var s = String(v == null ? '' : v).replace(/\s/g, '');
  return !s || s.indexOf('ยังปฏิบัติงาน') >= 0 || s.indexOf('ปฏิบัติงานอยู่') >= 0;
}

/** อ่านทะเบียน (เฉพาะคนที่ยังปฏิบัติงานอยู่) → [{name, key, pos, role, group}] */
function roster_() {
  var sh = SpreadsheetApp.openById(HRD_SHEET_ID).getSheetByName(ROSTER_TAB);
  if (!sh) throw new Error('ไม่พบแท็บ "' + ROSTER_TAB + '" ในฐานข้อมูล HRD กอง คบ.');
  var v = sh.getDataRange().getValues();
  var hr = 0;
  for (var i = 0; i < Math.min(v.length, 5); i++) {
    if (v[i].some(function (c) { return String(c).indexOf('ชื่อ') >= 0; })) { hr = i; break; }
  }
  var H = v[hr].map(clean_);
  var find = function (fn) { for (var j = 0; j < H.length; j++) if (fn(H[j])) return j; return -1; };
  var iName  = find(function (h) { return h.indexOf('ชื่อ') >= 0; });
  var iPos   = find(function (h) { return h.indexOf('ตำแหน่ง') >= 0 && h.indexOf('เลข') < 0; });
  var iRole  = find(function (h) { return h.toLowerCase() === 'role' || h.indexOf('ระดับ') >= 0; });
  var iGroup = find(function (h) { return h.indexOf('กลุ่ม') >= 0 || h.indexOf('ฝ่าย') >= 0; });
  var iWork  = find(function (h) { return h.indexOf('สถานะ') >= 0; });
  if (iName < 0) throw new Error('แท็บ "' + ROSTER_TAB + '" ไม่มีคอลัมน์ชื่อ');

  var out = [], seen = {};
  for (var r = hr + 1; r < v.length; r++) {
    var name = clean_(v[r][iName]);
    if (!name) continue;
    if (iWork >= 0 && !isActive_(v[r][iWork])) continue;
    var key = nameKey_(name);
    if (seen[key]) continue;
    seen[key] = true;
    out.push({
      name: name, key: key,
      pos: iPos >= 0 ? clean_(v[r][iPos]) : '',
      role: iRole >= 0 ? clean_(v[r][iRole]) : '',
      group: iGroup >= 0 ? clean_(v[r][iGroup]) : ''
    });
  }
  return out;
}

/** ส่งให้หน้าเว็บเฉพาะที่จำเป็น (ไม่ส่งข้อมูลส่วนตัวอื่นในทะเบียน) */
function rosterPublic_() {
  return roster_().map(function (p) { return { n: p.name, p: p.pos, r: p.role, g: p.group }; });
}

function createPdf(data) {
  var missing = FIELDS.filter(function (f) { return !String(data[f.key] || '').trim(); })
    .map(function (f) { return f.key; });
  if (missing.length) throw new Error('กรุณากรอกให้ครบ: ' + missing.join(', '));

  // ชื่อต้องมีในทะเบียน → ใช้ชื่อตามทะเบียน (กันพิมพ์เว้นวรรคต่างกัน)
  FIELDS.forEach(function (f) {
    if (f.type !== 'person') return;
    var person = roster_().filter(function (p) { return p.key === nameKey_(data[f.key]); })[0];
    if (!person) throw new Error('ไม่พบชื่อ "' + data[f.key] + '" ในฐานข้อมูล HRD กอง คบ. (ชีต ' + ROSTER_TAB + ') กรุณาเลือกชื่อจากรายการ หรือติดต่อกลุ่มพัฒนาระบบ');
    data[f.key] = person.name;
  });

  saveToSheet(data);

  var copy = DriveApp.getFileById(TEMPLATE_ID).makeCopy('temp-' + new Date().getTime());
  try {
    var doc = DocumentApp.openById(copy.getId());
    var body = doc.getBody();
    FIELDS.forEach(function (f) {
      var v = String(data[f.key] || '');
      if (f.type === 'date' && v) v = thaiDate(v);
      body.replaceText('\\{\\{' + escapeRegex(f.key) + '\\}\\}', v);
    });
    body.replaceText('\\{\\{วันที่\\}\\}', thaiDate(Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd')));
    fillSign_(body, data);
    trimTrailing_(body);
    doc.saveAndClose();
    var blob = copy.getAs(MimeType.PDF);
    return {
      name: 'แบบฟอร์มบันทึกความรู้.pdf',
      base64: Utilities.base64Encode(blob.getBytes())
    };
  } finally {
    copy.setTrashed(true);
  }
}

/** ชื่อตำแหน่งเต็มของผู้อบรม เช่น เภสัชกร + ชำนาญการ → เภสัชกรชำนาญการ */
function fullPos_(pos, level) {
  pos = String(pos || '').trim(); level = String(level || '').trim();
  return /^(ชำนาญการพิเศษ|ชำนาญการ|ปฏิบัติการ|อาวุโส|ชำนาญงาน|ปฏิบัติงาน)$/.test(level) && pos.indexOf(level) < 0 ? pos + level : pos;
}
/** ช่องลงนามท้ายเอกสาร: เส้นลงนาม → (ชื่อ) → ตำแหน่ง → ผู้อบรม/ผู้กำกับดูแล → วันที่ */
function fillSign_(body, data) {
  var tables = body.getTables(), tb = tables[tables.length - 1];
  if (!tb || tb.getText().indexOf('ผู้กำกับดูแล') < 0) throw new Error('ไม่พบช่องลงนามในเทมเพลตบันทึกความรู้');
  var DATE = ' ......./......./.......';
  signCell_(tb.getCell(0, 0), data['ชื่อ-นามสกุล'], fullPos_(data['ตำแหน่ง'], data['ระดับ']), 'ผู้อบรม', 'วันที่อบรม' + DATE);
  signCell_(tb.getCell(0, 1), data['ชื่อผู้กำกับดูแล'], data['ตำแหน่งผู้กำกับดูแล'], 'ผู้กำกับดูแล', 'วันที่ประเมิน' + DATE);
}
function signCell_(cell, name, pos, who, date) {
  var lines = ['..............................................', '(' + String(name).trim() + ')', String(pos).trim().replace(/^ตำแหน่ง\s*/, '') || '-', who, date];
  while (cell.getNumChildren() < lines.length) cell.appendParagraph(' ');
  lines.forEach(function (t, i) {
    var p = cell.getChild(i).asParagraph();
    p.setText(t);
    p.setAlignment(DocumentApp.HorizontalAlignment.CENTER).setSpacingBefore(i ? 0 : 26).setSpacingAfter(0);
    p.editAsText().setFontFamily('Sarabun').setFontSize(16).setBold(t === who);
  });
}

// บันทึก 1 แถวต่อการกดส่ง 1 ครั้ง (ลงชีตก่อนสร้าง PDF ข้อมูลจึงไม่หายแม้สร้าง PDF ไม่สำเร็จ)
function saveToSheet(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000); // กันสองคนส่งพร้อมกันแล้วเขียนทับแถวเดียวกัน
  try {
    var sh = getSheet_();
    var row = { 'วันเวลาที่ส่ง': new Date() };
    FIELDS.forEach(function (f) {
      var v = String(data[f.key] || '').trim();
      row[f.key] = f.type === 'date' && v ? new Date(v + 'T00:00:00') : /^[=+\-@]/.test(v) ? "'" + v : v; // กันข้อความถูกตีความเป็นสูตร
    });
    appendByHeader_(sh, row); // อยู่ใน Code.gs: จับคู่ตามหัวคอลัมน์ และเพิ่มคอลัมน์ใหม่ (ผู้กำกับดูแล) ให้ชีทเดิมอัตโนมัติ
  } finally {
    lock.releaseLock();
  }
}

function getSheet_() {
  var ss = backupSS_();   // อยู่ใน Code.gs
  var sh = ss.getSheetByName(SHEET_NAME);
  if (sh) return sh;
  sh = ss.insertSheet(SHEET_NAME);
  var head = ['วันเวลาที่ส่ง'].concat(FIELDS.map(function (f) { return f.key; }));
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#dbe8ff');
  sh.setFrozenRows(1);
  // ย้ายคำตอบเดิมมาไว้ที่นี่ (ครั้งเดียว ตอนสร้างแท็บ) ไม่ลบของเดิม
  try {
    var old = OLD_SHEET_ID ? SpreadsheetApp.openById(OLD_SHEET_ID).getSheetByName(OLD_SHEET_NAME) : null;
    if (old && old.getLastRow() > 1) {
      var w = Math.min(head.length, old.getLastColumn());
      var rows = old.getRange(2, 1, old.getLastRow() - 1, w).getValues()
        .filter(function (r) { return r.some(function (c) { return String(c).trim(); }); })
        .map(function (r) { while (r.length < head.length) r.push(''); return r; });
      if (rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
    }
  } catch (e) { Logger.log('คัดลอกคำตอบเดิมไม่สำเร็จ: ' + e.message); }
  sh.getRange('A:A').setNumberFormat('d/m/yyyy HH:mm');
  FIELDS.forEach(function (f, i) {
    if (f.type === 'date') sh.getRange(2, i + 2, sh.getMaxRows() - 1).setNumberFormat('d/m/yyyy');
  });
  return sh;
}

// รันฟังก์ชันนี้ 1 ครั้งจากหน้า Apps Script เพื่ออนุญาตสิทธิ์ และดูลิงก์ชีตใน Execution log
function setupSheet() {
  var sh = getSheet_();
  Logger.log('คำตอบเก็บที่: ' + sh.getParent().getName() + ' แท็บ ' + sh.getName() + ' ' + sh.getParent().getUrl());
  Logger.log('อ่านทะเบียนรายชื่อได้ ' + roster_().length + ' คน');
}

// กันหน้าว่างท้าย PDF: ลบบรรทัดว่างท้ายเอกสาร
// (Docs บังคับให้มีย่อหน้าสุดท้าย 1 อันหลังตารางเสมอ → ย่อให้เล็กสุดแทน จะได้ไม่ล้นไปหน้าใหม่)
function trimTrailing_(body) {
  var T = DocumentApp.ElementType;
  var isEmpty = function (el) {
    var t = el.getType();
    return (t === T.PARAGRAPH || t === T.LIST_ITEM) &&
      !el.getText().trim() &&
      !el.findElement(T.INLINE_IMAGE) && !el.findElement(T.INLINE_DRAWING) && !el.findElement(T.HORIZONTAL_RULE);
  };
  for (var i = body.getNumChildren() - 1; i > 0 && isEmpty(body.getChild(i)); i--) {
    try { body.getChild(i).removeFromParent(); } catch (e) { break; }   // ลบย่อหน้าสุดท้ายของเอกสารไม่ได้
  }
  // บรรทัดว่างท้ายแต่ละช่องของตารางสุดท้าย (เช่นใต้ "วันที่ประเมิน") ทำให้แถวสูงเกิน → ลบ (เหลืออย่างน้อย 1 ย่อหน้าต่อช่อง)
  for (var k = body.getNumChildren() - 1; k >= 0; k--) {
    var ch = body.getChild(k);
    if (ch.getType() !== T.TABLE) { if (isEmpty(ch)) continue; break; }
    var tb = ch.asTable();
    for (var r = 0; r < tb.getNumRows(); r++) {
      for (var c = 0; c < tb.getRow(r).getNumCells(); c++) {
        var cell = tb.getCell(r, c);
        while (cell.getNumChildren() > 1 && isEmpty(cell.getChild(cell.getNumChildren() - 1))) {
          cell.getChild(cell.getNumChildren() - 1).removeFromParent();
        }
      }
    }
    break;
  }
  var last = body.getChild(body.getNumChildren() - 1);
  if (isEmpty(last)) {
    last = last.getType() === T.LIST_ITEM ? last.asListItem() : last.asParagraph();
    // ตัวแบ่งหน้าในบรรทัดว่างสุดท้าย = หน้าว่าง → เอาออก
    var pb;
    while ((pb = last.findElement(T.PAGE_BREAK))) pb.getElement().removeFromParent();
    // ใส่ช่องว่าง 1 ตัวให้มีตัวอักษรให้ตั้งขนาดได้ แล้วย่อเหลือ 1pt + ระยะบรรทัด 0.06 (เตี้ยสุดที่ Docs ยอม)
    last.clear();
    last.appendText(' ');
    last.editAsText().setFontSize(1);
    last.setSpacingBefore(0).setSpacingAfter(0).setLineSpacing(0.06);
  }
}

// รันจาก Editor เพื่อดูว่าท้ายเทมเพลตมีอะไรบ้าง (ใช้หาสาเหตุหน้าว่าง) → ดูใน Execution log
function checkTemplateEnd() {
  var body = DocumentApp.openById(TEMPLATE_ID).getBody();
  var n = body.getNumChildren();
  for (var i = Math.max(0, n - 6); i < n; i++) {
    var el = body.getChild(i), t = el.getType(), info = String(t);
    if (t === DocumentApp.ElementType.PARAGRAPH || t === DocumentApp.ElementType.LIST_ITEM) {
      info += ' "' + el.getText().slice(0, 40) + '"';
      if (el.findElement(DocumentApp.ElementType.PAGE_BREAK)) info += ' [มีตัวแบ่งหน้า]';
    }
    if (t === DocumentApp.ElementType.TABLE) info += ' ' + el.asTable().getNumRows() + ' แถว';
    Logger.log((i + 1) + '/' + n + ': ' + info);
  }
}

function thaiDate(iso) { // 2026-10-06 -> 6 ตุลาคม 2569
  var m = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  var p = iso.split('-');
  return parseInt(p[2], 10) + ' ' + m[parseInt(p[1], 10) - 1] + ' ' + (parseInt(p[0], 10) + 543);
}

function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
