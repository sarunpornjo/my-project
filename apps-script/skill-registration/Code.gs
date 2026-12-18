/**
 * ระบบเลือกทักษะ IDP กอง คบ.
 *
 * ติดตั้งสคริปต์นี้ในไฟล์ "ฐานข้อมูล HRD กอง คบ." (Extensions > Apps Script)
 * หน้าเว็บมี 3 หน้า: ลงทะเบียน / หลักสูตรออนไลน์ / แดชบอร์ด
 */

// ====== ตั้งค่า (แก้ได้ตรงนี้) ======
const CONFIG = {
  // ไฟล์ "ฐานข้อมูล HRD กอง คบ." (มีชีทรายชื่อ และใช้เก็บผลการลงทะเบียน)
  HRD_SPREADSHEET_ID: '1X_sHI-2E42c-QvK5CUQoAki7xSze1NJHywPPAjB1SeE',

  // ไฟล์หลักสูตร "หลักสูตรอบรมพัฒนา Soft Skills กอง คบ."
  COURSE_SPREADSHEET_ID: '1447cLXIoCEAv0ol32iMKW-wvX-NGlWqdKZzvsPexpp8',

  // ชีทรายชื่อบุคลากร (ในไฟล์ฐานข้อมูล HRD)
  STAFF_SHEET: 'รายชื่อ-ข้อมูลส่วนบุคคล',

  // ชีทเก็บผลการลงทะเบียน (สร้างให้อัตโนมัติ)
  REG_SHEET: 'ลงทะเบียนทักษะ',

  // ชื่อไฟล์ Backup แยก (สร้างให้อัตโนมัติใน Google Drive ของคุณ)
  BACKUP_FILE_NAME: 'Backup ลงทะเบียนทักษะ กอง คบ.',
  BACKUP_SHEET: 'ประวัติการลงทะเบียน',

  // ทักษะบังคับ: ชื่อแท็บในไฟล์หลักสูตร และชื่อที่แสดงบนหน้าเว็บ
  MANDATORY_TAB: 'เทคโนโลยี',
  MANDATORY_LABEL: 'ทักษะดิจิทัล',

  // แท็บ "อื่นๆ" ในไฟล์หลักสูตร = ตัวเลือกให้ผู้ใช้พิมพ์ทักษะเอง
  OTHER_TAB: 'อื่นๆ',
  OTHER_LABEL: 'อื่นๆ',

  MAX_SKILLS: 5, // รวมทักษะบังคับ
  MIN_SKILLS: 2, // ทักษะบังคับ + อย่างน้อย 1

  // ผู้มีสิทธิ์ลงทะเบียน
  ACTIVE_STATUS: 'ยังปฏิบัติงานอยู่',
  EXCLUDE_POSITION_WORDS: ['นักวิเคราะห์', 'ลูกจ้าง', 'พนักงานราชการ'],
  EXCLUDE_POSITION_PREFIX: ['ผู้อำนวยการ'], // ผู้อำนวยการกอง (รองผู้อำนวยการยังอยู่)

  // บทบาทที่แสดงต่อท้ายชื่อ (ตัดจากคอลัมน์ Role เฉพาะส่วนที่มีคำเหล่านี้)
  ROLE_KEYWORDS: ['หัวหน้า', 'เขต', 'ผู้ช่วยผู้อำนวยการ'],

  // ชื่อกลุ่มสำหรับคนที่ช่อง กลุ่ม/ฝ่าย เป็น "ไม่มี"
  NO_GROUP_LABEL: 'ผู้บริหาร / ไม่สังกัดกลุ่ม',
};

// ชื่อที่แสดงแทนชื่อแท็บ (ถ้าไม่ระบุจะใช้ชื่อแท็บตามเดิม)
const SKILL_LABELS = {
  'เทคโนโลยี': 'ทักษะดิจิทัล',
  'การคิดวิเคราะห์': 'การคิดวิเคราะห์',
  'การสื่อสาร': 'การสื่อสาร',
  'งาน คบส.': 'งานคุ้มครองผู้บริโภค (คบส.)',
  'ยุทธ-แผน-นโยบาย-คก-ตชว': 'ยุทธศาสตร์ แผน นโยบาย โครงการ ตัวชี้วัด',
  'Leadership': 'ภาวะผู้นำ (Leadership)',
  'HR': 'การบริหารทรัพยากรบุคคล (HR)',
  'การเงิน-พัสดุ': 'การเงินและพัสดุ',
  'งานธุรการ': 'งานธุรการ',
  'Teamwork': 'การทำงานเป็นทีม (Teamwork)',
  'KM': 'การจัดการความรู้ (KM)',
  'วิจัย': 'การวิจัย',
  'จริยธรรม': 'จริยธรรม',
  'ความเสี่ยง': 'การบริหารความเสี่ยง',
  'ภาษาอังกฤษ': 'ภาษาอังกฤษ',
  'อื่นๆ': 'อื่นๆ',
};

const REG_HEADERS = ['วันที่ลงทะเบียน', 'ชื่อ - สกุล', 'ตำแหน่ง', 'กลุ่ม/ฝ่าย',
  'ทักษะที่ 1', 'ทักษะที่ 2', 'ทักษะที่ 3', 'ทักษะที่ 4', 'ทักษะที่ 5',
  'จำนวนทักษะ', 'แก้ไขล่าสุด'];
const BACKUP_HEADERS = ['เวลาที่ส่ง', 'ชื่อ - สกุล', 'ตำแหน่ง', 'กลุ่ม/ฝ่าย',
  'ทักษะที่ 1', 'ทักษะที่ 2', 'ทักษะที่ 3', 'ทักษะที่ 4', 'ทักษะที่ 5',
  'จำนวนทักษะ', 'ประเภท'];

function hrdSS_() {
  return SpreadsheetApp.openById(CONFIG.HRD_SPREADSHEET_ID);
}

// ====== หน้าเว็บ ======
function doGet(e) {
  const page = (e && e.parameter && e.parameter.page) || 'register';
  const t = HtmlService.createTemplateFromFile('Index');
  t.startPage = ['register', 'courses', 'dashboard'].indexOf(page) >= 0 ? page : 'register';
  return t.evaluate()
    .setTitle('ระบบเลือกทักษะ IDP')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ====== ข้อมูลบุคลากร ======
function normalizeGroup_(raw) {
  const s = String(raw || '').trim();
  if (!s || s === 'ไม่มี' || s === '-') return CONFIG.NO_GROUP_LABEL;
  return s.split('/')[0].trim();
}

/** "หัวหน้ากลุ่ม / คบ. เขต 9" -> "หัวหน้ากลุ่ม · คบ. เขต 9"; บทบาทอื่นไม่แสดง */
function roleTag_(role) {
  return String(role || '').split(/[\/\n]/).map(function (x) { return x.trim(); })
    .filter(function (x) { return x && CONFIG.ROLE_KEYWORDS.some(function (k) { return x.indexOf(k) >= 0; }); })
    .join(' · ');
}

function isEligible_(position, status) {
  if (String(status || '').trim() !== CONFIG.ACTIVE_STATUS) return false;
  const p = String(position || '').trim();
  if (CONFIG.EXCLUDE_POSITION_PREFIX.some(function (w) { return p.indexOf(w) === 0; })) return false;
  return !CONFIG.EXCLUDE_POSITION_WORDS.some(function (w) { return p.indexOf(w) >= 0; });
}

/** รายชื่อข้าราชการที่ยังปฏิบัติงานอยู่ [{name, position, group}] */
function getEligibleStaff_() {
  const sh = hrdSS_().getSheetByName(CONFIG.STAFF_SHEET);
  if (!sh) throw new Error('ไม่พบชีท "' + CONFIG.STAFF_SHEET + '"');
  const values = sh.getDataRange().getDisplayValues();
  const h = values[0].map(function (x) { return String(x).trim(); });
  const iName = h.indexOf('ชื่อ - สกุล');
  const iPos = h.indexOf('ตำแหน่ง');
  const iRole = h.indexOf('Role');
  const iGroup = h.indexOf('กลุ่ม/ฝ่าย');
  const iStatus = h.indexOf('สถานะการปฏิบัติงาน');
  if ([iName, iPos, iGroup, iStatus].some(function (i) { return i < 0; })) {
    throw new Error('หัวตารางชีทรายชื่อไม่ตรง ต้องมี: ชื่อ - สกุล, ตำแหน่ง, กลุ่ม/ฝ่าย, สถานะการปฏิบัติงาน');
  }
  const out = [];
  const seen = {};
  for (let r = 1; r < values.length; r++) {
    const row = values[r];
    const name = String(row[iName] || '').trim();
    if (!name || seen[name]) continue;
    if (!isEligible_(row[iPos], row[iStatus])) continue;
    seen[name] = true;
    out.push({
      name: name,
      position: String(row[iPos]).replace(/\s+/g, ' ').trim(),
      role: iRole >= 0 ? roleTag_(row[iRole]) : '',
      group: normalizeGroup_(row[iGroup]),
    });
  }
  return out;
}

// ====== ข้อมูลหลักสูตร ======
function skillLabel_(tab) {
  return SKILL_LABELS[tab] || tab;
}

/** อ่านหลักสูตรทุกแท็บ (แคชไว้ 10 นาที) */
function getCourseData_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get('courses_v2');
  if (cached) return JSON.parse(cached);

  const ss = SpreadsheetApp.openById(CONFIG.COURSE_SPREADSHEET_ID);
  const skills = [];
  ss.getSheets().forEach(function (sh) {
    const tab = sh.getName();
    const values = sh.getDataRange().getDisplayValues();
    if (values.length < 1) return;
    const h = values[0].map(function (x) { return String(x).trim(); });
    const col = function (name) { return h.indexOf(name); };
    const c = {
      cat: col('หมวดหมู่'), level: col('ระดับ'), name: col('หลักสูตร'), provider: col('ผู้จัด'),
      duration: col('ระยะเวลา'), year: col('ปีที่พัฒนาหลักสูตร'), cert: col('ใบประกาศ'),
      end: col('วันสิ้นสุด'), access: col('ผู้เข้าถึง'), rec: col('แนะนำหลักสูตรที่ควรเรียน'),
      link: col('Link'), about: col('เกี่ยวกับหลักสูตร'),
    };
    if (c.name < 0) return;
    const get = function (row, i) { return i >= 0 ? String(row[i] || '').trim() : ''; };
    const groups = {};
    const order = [];
    const seenCourse = {};
    for (let r = 1; r < values.length; r++) {
      const row = values[r];
      const name = get(row, c.name);
      if (!name) continue;
      const key = name + '|' + get(row, c.link);
      if (seenCourse[key]) continue; // ข้ามหลักสูตรที่ซ้ำในแท็บเดียวกัน
      seenCourse[key] = true;
      const cat = get(row, c.cat) || 'ทั่วไป';
      if (!groups[cat]) { groups[cat] = []; order.push(cat); }
      const link = get(row, c.link);
      groups[cat].push({
        name: name,
        level: get(row, c.level),
        provider: get(row, c.provider),
        duration: get(row, c.duration),
        cert: get(row, c.cert),
        end: get(row, c.end),
        access: get(row, c.access),
        rec: /^(true|ใช่|แนะนำ|✓|1)$/i.test(get(row, c.rec)),
        link: /^https?:\/\//i.test(link) ? link : '',
        about: get(row, c.about).replace(/\r/g, ''),
      });
    }
    // เก็บเฉพาะหลักสูตรที่ติ๊ก "แนะนำ" และหมวดที่มีหลักสูตรแนะนำอย่างน้อย 1 รายการ
    const categories = order.map(function (cat) {
      return { name: cat, courses: groups[cat].filter(function (x) { return x.rec; }) };
    }).filter(function (x) { return x.courses.length > 0; });
    const total = categories.reduce(function (n, x) { return n + x.courses.length; }, 0);
    skills.push({
      tab: tab,
      label: skillLabel_(tab),
      mandatory: tab === CONFIG.MANDATORY_TAB,
      other: tab === CONFIG.OTHER_TAB,
      topics: categories.map(function (x) { return x.name; }).slice(0, 5),
      total: total,
      categories: categories,
    });
  });
  // ทักษะบังคับขึ้นก่อนเสมอ
  skills.sort(function (a, b) { return (b.mandatory ? 1 : 0) - (a.mandatory ? 1 : 0); });

  try { cache.put('courses_v2', JSON.stringify(skills), 600); } catch (err) { /* ใหญ่เกินแคช ไม่เป็นไร */ }
  return skills;
}

// ====== ชีทลงทะเบียน + Backup ======
function getRegSheet_() {
  const ss = hrdSS_();
  let sh = ss.getSheetByName(CONFIG.REG_SHEET);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.REG_SHEET);
    sh.getRange(1, 1, 1, REG_HEADERS.length).setValues([REG_HEADERS])
      .setFontWeight('bold').setBackground('#1e3a8a').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

function getBackupSheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty('BACKUP_ID');
  let ss = null;
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.create(CONFIG.BACKUP_FILE_NAME);
    props.setProperty('BACKUP_ID', ss.getId());
    const first = ss.getSheets()[0];
    first.setName(CONFIG.BACKUP_SHEET);
  }
  let sh = ss.getSheetByName(CONFIG.BACKUP_SHEET);
  if (!sh) sh = ss.insertSheet(CONFIG.BACKUP_SHEET);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, BACKUP_HEADERS.length).setValues([BACKUP_HEADERS])
      .setFontWeight('bold').setBackground('#065f46').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

/** {ชื่อ: {skills:[...], row}} */
function getRegistrations_() {
  const sh = getRegSheet_();
  const last = sh.getLastRow();
  const map = {};
  if (last < 2) return map;
  const values = sh.getRange(2, 1, last - 1, REG_HEADERS.length).getDisplayValues();
  values.forEach(function (row, i) {
    const name = String(row[1] || '').trim();
    if (!name) return;
    map[name] = { skills: row.slice(4, 9).filter(String), row: i + 2, time: row[10] || row[0] };
  });
  return map;
}

/** ทักษะที่ให้เลือก: ทักษะบังคับ + ทักษะที่มีหลักสูตรติ๊ก "แนะนำ" อย่างน้อย 1 รายการ */
function selectableSkills_() {
  return getCourseData_().filter(function (s) { return !s.other && (s.mandatory || s.total > 0); });
}

// ====== ฟังก์ชันที่หน้าเว็บเรียกใช้ ======
function getInitData() {
  const staff = getEligibleStaff_();
  const regs = getRegistrations_();
  const skills = selectableSkills_().map(function (s) {
    return { tab: s.tab, label: s.label, mandatory: s.mandatory, topics: s.topics, total: s.total };
  });
  const registered = {};
  Object.keys(regs).forEach(function (n) { registered[n] = regs[n].skills; });
  return {
    staff: staff,
    skills: skills,
    registered: registered,
    max: CONFIG.MAX_SKILLS,
    otherLabel: CONFIG.OTHER_LABEL,
  };
}

/** หลักสูตรเฉพาะที่ติ๊ก "แนะนำ" และซ่อนทักษะที่ไม่มีหลักสูตรแนะนำ */
function getCourses() {
  return getCourseData_().filter(function (s) { return s.total > 0; }).map(function (s) {
    return { tab: s.tab, label: s.label, mandatory: s.mandatory, total: s.total, categories: s.categories };
  });
}

function getDashboard() {
  const staff = getEligibleStaff_();
  const regs = getRegistrations_();
  const groups = {};
  const order = [];
  staff.forEach(function (p) {
    if (!groups[p.group]) { groups[p.group] = []; order.push(p.group); }
    const r = regs[p.name];
    groups[p.group].push({ name: p.name, position: p.position, role: p.role, done: !!r, time: r ? r.time : '' });
  });
  const list = order.map(function (g) {
    const people = groups[g].sort(function (a, b) { return (a.done ? 1 : 0) - (b.done ? 1 : 0); });
    return { group: g, total: people.length, done: people.filter(function (x) { return x.done; }).length, people: people };
  });
  const total = staff.length;
  const done = list.reduce(function (n, g) { return n + g.done; }, 0);

  // สรุปความนิยมของทักษะ ("อื่นๆ: ..." นับรวมเป็น อื่นๆ)
  const counts = {};
  const otherPrefix = CONFIG.OTHER_LABEL + ':';
  Object.keys(regs).forEach(function (n) {
    regs[n].skills.forEach(function (s) {
      const key = s.indexOf(otherPrefix) === 0 ? CONFIG.OTHER_LABEL : s;
      counts[key] = (counts[key] || 0) + 1;
    });
  });
  const popular = Object.keys(counts).map(function (k) { return { skill: k, count: counts[k] }; })
    .sort(function (a, b) { return b.count - a.count; });

  return {
    total: total, done: done, groups: list, popular: popular,
    updated: Utilities.formatDate(new Date(), 'Asia/Bangkok', 'd/M/yyyy HH:mm'),
  };
}

/**
 * name: ชื่อ-สกุล, skills: ชื่อทักษะที่เลือก, otherText: ข้อความที่พิมพ์ในช่อง "อื่นๆ" (ไม่บังคับ)
 * คืนค่า ทักษะที่บันทึก + หลักสูตรแนะนำของแต่ละทักษะ
 */
function submitRegistration(name, skills, otherText) {
  name = String(name || '').trim();
  const person = getEligibleStaff_().filter(function (p) { return p.name === name; })[0];
  if (!person) throw new Error('ไม่พบชื่อนี้ในรายชื่อผู้มีสิทธิ์ลงทะเบียน');

  const all = getCourseData_();
  const valid = selectableSkills_().map(function (s) { return s.label; });
  const clean = [];
  (skills || []).forEach(function (s) {
    s = String(s || '').trim();
    if (valid.indexOf(s) >= 0 && clean.indexOf(s) < 0) clean.push(s);
  });
  const mandatory = skillLabel_(CONFIG.MANDATORY_TAB);
  const final = [mandatory].concat(clean.filter(function (s) { return s !== mandatory; }));
  const other = String(otherText || '').replace(/\s+/g, ' ').trim().slice(0, 200);
  if (other) final.push(CONFIG.OTHER_LABEL + ': ' + other);
  if (final.length < CONFIG.MIN_SKILLS) throw new Error('กรุณาเลือกทักษะเพิ่มอย่างน้อย 1 ทักษะ');
  if (final.length > CONFIG.MAX_SKILLS) throw new Error('เลือกได้สูงสุด ' + CONFIG.MAX_SKILLS + ' ทักษะ');

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let type;
  try {
    const now = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'd/M/yyyy HH:mm:ss');
    const padded = final.concat(['', '', '', '', '']).slice(0, 5);
    const sh = getRegSheet_();
    const existing = getRegistrations_()[name];
    if (existing) {
      const firstTime = sh.getRange(existing.row, 1).getDisplayValue();
      sh.getRange(existing.row, 1, 1, REG_HEADERS.length).setValues([
        [firstTime, name, person.position, person.group].concat(padded, [final.length, now])]);
      type = 'แก้ไข';
    } else {
      sh.appendRow([now, name, person.position, person.group].concat(padded, [final.length, now]));
      type = 'ลงทะเบียนใหม่';
    }
    getBackupSheet_().appendRow([now, name, person.position, person.group].concat(padded, [final.length, type]));
  } finally {
    lock.releaseLock();
  }

  // หลักสูตรแนะนำตามทักษะที่เลือก
  const recommend = final.map(function (label) {
    const s = all.filter(function (x) { return x.label === label; })[0];
    return { label: label, tab: s ? s.tab : CONFIG.OTHER_TAB, total: s ? s.total : 0, categories: s ? s.categories : [] };
  });
  return { ok: true, name: name, skills: final, type: type, recommend: recommend };
}

// ====== สำหรับผู้ดูแล: รันครั้งแรกเพื่อสร้างชีทและอนุญาตสิทธิ์ ======
function setup() {
  const hrd = hrdSS_();
  Logger.log('ไฟล์ฐานข้อมูล: %s', hrd.getName());
  getRegSheet_();
  const backup = getBackupSheet_();
  CacheService.getScriptCache().remove('courses_v2');
  const skills = getCourseData_();
  const staff = getEligibleStaff_();
  Logger.log('พร้อมใช้งาน: ผู้มีสิทธิ์ %s คน, ทักษะ %s รายการ', staff.length, skills.length);
  Logger.log('ไฟล์ Backup: %s', backup.getParent().getUrl());
}

/** กดรันเมื่อแก้ไขไฟล์หลักสูตรแล้วอยากให้หน้าเว็บอัปเดตทันที */
function clearCache() {
  CacheService.getScriptCache().remove('courses_v2');
}
