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
  MANDATORY_LABEL: 'ทักษะดิจิทัล (Digital Skills)',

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

  // ผู้ดูแลระบบ: เลือกชื่อเหล่านี้แล้วเข้าได้ทุกหน้า (ไม่ต้องเลือกทักษะ)
  ADMINS: ['ศรัณย์พร จงอยู่สุข'],
  // รหัสผู้ดูแล (ถ้าเว้นว่าง ไม่ต้องใส่รหัส) แนะนำให้ตั้งไว้ เช่น '2570'
  ADMIN_PIN: '',

  // ชื่อกลุ่มสำหรับคนที่ช่อง กลุ่ม/ฝ่าย เป็น "ไม่มี"
  NO_GROUP_LABEL: 'ผู้บริหาร / ไม่สังกัดกลุ่ม',
};

// ชื่อหมวดใหญ่ (ชื่อแท็บในไฟล์หลักสูตร) ที่แสดงบนหน้าเว็บ
const SKILL_LABELS = {
  'เทคโนโลยี': 'ทักษะดิจิทัล (Digital Skills)',
  'การคิดวิเคราะห์': 'การคิดวิเคราะห์ (Analytical Thinking)',
  'การสื่อสาร': 'การสื่อสาร (Communication)',
  'งาน คบส.': 'งานคุ้มครองผู้บริโภค (Consumer Protection)',
  'ยุทธ-แผน-นโยบาย-คก-ตชว': 'ยุทธศาสตร์และแผน (Strategy & Planning)',
  'Leadership': 'ภาวะผู้นำ (Leadership)',
  'HR': 'การบริหารทรัพยากรบุคคล (Human Resources)',
  'การเงิน-พัสดุ': 'การเงินและพัสดุ (Finance & Procurement)',
  'งานธุรการ': 'งานธุรการ (Administration)',
  'Teamwork': 'การทำงานเป็นทีม (Teamwork)',
  'KM': 'การจัดการความรู้ (Knowledge Management)',
  'วิจัย': 'การวิจัย (Research)',
  'จริยธรรม': 'จริยธรรม (Ethics)',
  'ความเสี่ยง': 'การบริหารความเสี่ยง (Risk Management)',
  'ภาษาอังกฤษ': 'ภาษาอังกฤษ (English)',
  'อื่นๆ': 'อื่นๆ (Others)',
};

// คำอธิบายใต้หมวดใหญ่ (ไม่บังคับ)
const GROUP_HINTS = {
  'งานธุรการ': 'เช่น การเขียนหนังสือราชการ การเขียนรายงานการประชุม',
};

// ชื่อทักษะย่อย (คอลัมน์ "หมวดหมู่" ในไฟล์หลักสูตร) -> ชื่อที่แสดง ไทย (อังกฤษ)
// ถ้าเพิ่มหมวดหมู่ใหม่ในชีทแล้วไม่ได้ใส่ไว้ที่นี่ ระบบจะแสดงชื่อตามชีท
const SUBSKILL_LABELS = {
  'Excel': 'โปรแกรม Excel (Excel)',
  'การวิเคราะห์ข้อมูล': 'การวิเคราะห์ข้อมูล (Data Analysis)',
  'หลักสถิติ': 'หลักสถิติ (Statistics)',
  'Dashboard': 'การทำแดชบอร์ด (Dashboard)',
  'การคิดวิเคราะห์': 'การคิดวิเคราะห์ (Analytical Thinking)',
  'Data': 'การจัดการข้อมูล (Data Management)',
  'การสร้างสัมพันธ์': 'การสร้างความสัมพันธ์ (Relationship Building)',
  'การสื่อสาร': 'การสื่อสาร (Communication)',
  'การนำเสนอ': 'การนำเสนอ (Presentation)',
  'บุคลิกภาพ': 'บุคลิกภาพ (Personality Development)',
  'วิทยากร': 'การเป็นวิทยากร (Public Speaking)',
  'การโน้มน้าว': 'การโน้มน้าวใจ (Persuasion)',
  'การประสานงาน': 'การประสานงาน (Coordination)',
  'พิธีกร': 'การเป็นพิธีกร (Master of Ceremonies)',
  'OTOP': 'OTOP (One Tambon One Product)',
  'เศรษฐกิจฐานราก': 'เศรษฐกิจฐานราก (Grassroots Economy)',
  'BCG': 'เศรษฐกิจ BCG (BCG Economy)',
  'SDGs': 'เป้าหมายการพัฒนาที่ยั่งยืน (SDGs)',
  'ผู้ประกอบการ': 'การเป็นผู้ประกอบการ (Entrepreneurship)',
  'ชุมชน': 'การพัฒนาชุมชน (Community Development)',
  'การตรวจราชการ': 'การตรวจราชการ (Government Inspection)',
  'แผน': 'การวางแผน (Planning)',
  'นโยบาย': 'นโยบาย (Policy)',
  'ยุทธศาสตร์': 'ยุทธศาสตร์ (Strategy)',
  'การบริหารโครงการ': 'การบริหารโครงการ (Project Management)',
  'ตัวชี้วัด': 'ตัวชี้วัด (KPI)',
  'ภาวะผู้นำ': 'ภาวะผู้นำ (Leadership)',
  'การบริหาร': 'การบริหารจัดการ (Management)',
  'Coaching': 'การโค้ช (Coaching)',
  'HRD': 'การพัฒนาบุคลากร (HRD)',
  'HRM': 'การบริหารงานบุคคล (HRM)',
  'HROD': 'การพัฒนาองค์กร (HROD)',
  'การเงิน-บัญชี': 'การเงินและบัญชี (Finance & Accounting)',
  'พัสดุ': 'การจัดซื้อจัดจ้างและพัสดุ (Procurement)',
  'วัสดุ': 'การบริหารวัสดุ (Supplies Management)',
  'หนังสือราชการ': 'การเขียนหนังสือราชการ (Official Writing)',
  'การประชุม': 'การจัดประชุมและเขียนรายงานการประชุม (Meeting Minutes)',
  'e-Saraban': 'ระบบสารบรรณอิเล็กทรอนิกส์ (e-Saraban)',
  'Teamwork': 'การทำงานเป็นทีม (Teamwork)',
  'การมีส่วนร่วม': 'การมีส่วนร่วม (Participation)',
  'KM': 'การจัดการความรู้ (KM)',
  'วิจัย': 'การวิจัย (Research)',
  'ประเมินผล': 'การประเมินผล (Evaluation)',
  'จริยธรรม': 'จริยธรรม (Ethics)',
  'ความเสี่ยงองค์กร': 'การบริหารความเสี่ยงองค์กร (Risk Management)',
  'ภาษาอังกฤษ': 'ภาษาอังกฤษ (English)',
  'Work Life Balance': 'สมดุลชีวิตและการทำงาน (Work Life Balance)',
  'สุขภาพจิต-อารมณ์': 'สุขภาพจิตและอารมณ์ (Mental Health)',
  'จิตวิทยา': 'จิตวิทยา (Psychology)',
  'ภาษาจีน': 'ภาษาจีน (Chinese)',
  'กฎหมาย': 'กฎหมาย (Law)',
  'สุขภาพ': 'สุขภาพ (Health)',
  'แรงจูงใจ': 'แรงจูงใจ (Motivation)',
  'การเงิน': 'การเงินส่วนบุคคล (Personal Finance)',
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

function subSkillLabel_(cat) {
  return SUBSKILL_LABELS[cat] || cat;
}

/**
 * ทักษะที่ให้เลือก: ทักษะดิจิทัล (บังคับ, เลือกทั้งหมวด) + ทักษะย่อยของหมวดอื่น
 * เฉพาะทักษะย่อยที่มีหลักสูตรติ๊ก "แนะนำ" อย่างน้อย 1 รายการ
 */
function skillGroups_() {
  return getCourseData_().filter(function (s) { return !s.mandatory && !s.other; }).map(function (s) {
    return {
      tab: s.tab,
      label: s.label,
      hint: GROUP_HINTS[s.tab] || '',
      items: s.categories.map(function (c) { return { label: subSkillLabel_(c.name), cat: c.name }; }),
    };
  }).filter(function (g) { return g.items.length > 0; });
}

function validSkillLabels_() {
  const out = [];
  skillGroups_().forEach(function (g) { g.items.forEach(function (i) { out.push(i.label); }); });
  return out;
}

// ====== ฟังก์ชันที่หน้าเว็บเรียกใช้ ======
function getInitData() {
  const staff = getEligibleStaff_();
  const regs = getRegistrations_();
  const registered = {};
  Object.keys(regs).forEach(function (n) { registered[n] = regs[n].skills; });
  return {
    staff: staff,
    mandatory: { label: skillLabel_(CONFIG.MANDATORY_TAB), tab: CONFIG.MANDATORY_TAB },
    groups: skillGroups_(),
    registered: registered,
    max: CONFIG.MAX_SKILLS,
    otherLabel: CONFIG.OTHER_LABEL,
    admins: CONFIG.ADMINS,
    adminPin: !!CONFIG.ADMIN_PIN,
  };
}

/** ตรวจรหัสผู้ดูแล */
function verifyAdmin(name, pin) {
  if (CONFIG.ADMINS.indexOf(String(name || '').trim()) < 0) return false;
  return !CONFIG.ADMIN_PIN || String(pin || '').trim() === String(CONFIG.ADMIN_PIN);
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

  const valid = validSkillLabels_();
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

  return { ok: true, name: name, skills: final, type: type };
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
