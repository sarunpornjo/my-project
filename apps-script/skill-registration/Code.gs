/**
 * ระบบ IDP กอง คบ.
 * ติดตั้งในไฟล์ "ฐานข้อมูล HRD กอง คบ." (Extensions > Apps Script)
 */

const CONFIG = {
  HRD_SPREADSHEET_ID: '1X_sHI-2E42c-QvK5CUQoAki7xSze1NJHywPPAjB1SeE',
  COURSE_SPREADSHEET_ID: '1447cLXIoCEAv0ol32iMKW-wvX-NGlWqdKZzvsPexpp8',
  STAFF_SHEET: 'รายชื่อ-ข้อมูลส่วนบุคคล',
  REG_SHEET: 'ลงทะเบียนทักษะ',
  BACKUP_FILE_NAME: 'Backup IDP กอง คบ.',
  BACKUP_SHEET: 'ประวัติการแก้ไข',
  BACKUP_SHEET_OLD: 'ประวัติการลงทะเบียน', // ชื่อเดิม ระบบเปลี่ยนชื่อให้อัตโนมัติ
  TRAINED_SHEET: 'Data', // ชีทประวัติการอบรมในไฟล์ HRD (ใช้ล็อกหลักสูตร ก.พ. ที่อบรมแล้ว)
  MANDATORY_TAB: 'เทคโนโลยี',
  MANDATORY_LABEL: 'ทักษะดิจิทัล (Digital Skills)',
  // ทักษะดิจิทัลที่เลือกพัฒนาเพิ่มในขั้นที่ 3: เลือกเฉพาะทักษะ ไม่ต้องเลือกหลักสูตร (นับเป็น 1 หลักสูตร)
  DIGITAL_MORE: { label: 'ทักษะดิจิทัลเพิ่มเติม (Digital Skills)', course: 'หลักสูตรดิจิทัลออนไลน์ที่สนใจ' },
  OTHER_TAB: 'อื่นๆ',
  OTHER_LABEL: 'อื่นๆ',
  // ทักษะที่ อย. กำหนดให้ทุกคนต้องมี (ระบบล็อกทักษะและหลักสูตรให้ ไม่ต้องเลือก) · หลักสูตรอ่านจากไฟล์หลักสูตร ถ้าอ่านไม่ได้ใช้ข้อมูลด้านล่าง
  LOCKED_SKILL: 'ทักษะการโน้มน้าว (Persuasion)',
  LOCKED_COURSE: { name: 'ทักษะการสื่อสารโน้มน้าว', provider: 'สำนักงาน ก.พ.', duration: '4 ชั่วโมง', cert: 'มีใบประกาศ', link: 'https://learningportal.ocsc.go.th/learningspace/courses/1113' },
  MAX_COURSES: 3, // หลักสูตรที่เลือกเองรวมทุกทักษะ (ไม่นับโน้มน้าวและดิจิทัล)
  MAX_SKILLS: 5, // โน้มน้าว (บังคับ) + ดิจิทัล (บังคับ) + เลือกเพิ่มอย่างน้อย 1 ทักษะ (ชีทมีช่องรวม 5 ทักษะ)
  // วันสุดท้ายที่แจ้งกลุ่มพัฒนาระบบ หากต้องการอบรมหลักสูตรดิจิทัลอื่นนอกจากที่ อย. จัด
  DIGITAL_DEADLINE: '2027-01-08',
  // หลักสูตรจากผู้ให้บริการเหล่านี้ไม่นำมาแสดงในระบบ (ตรวจจากลิงก์และชื่อหลักสูตร)
  EXCLUDE_COURSES: /localmooc|^\s*lmooc\s*\d/i,
  // หลักสูตรที่ไม่นำมาแสดง ใส่ชื่อให้ตรงกับไฟล์หลักสูตร (ข้อมูลในไฟล์ยังอยู่)
  HIDE_COURSES: ['สูตรลัพธ์ ปรับบุคลิก ด้วยเทคนิคการนำเสนอ'],
  // วันสุดท้ายที่เลือกทักษะและหลักสูตร (ปี ค.ศ.-เดือน-วัน · นับถึง 23:59 น. ของวันนั้น) · เว้นว่าง = เลือกได้ตลอด
  // ส่งแผนแล้วเจ้าของแผนแก้ไขเองไม่ได้ ผู้ดูแลระบบแก้ให้ได้ตลอด
  PICK_DEADLINE: '2027-01-08',
  MIN_SKILLS: 3,
  ACTIVE_STATUS: 'ยังปฏิบัติงานอยู่',
  EXCLUDE_POSITION_WORDS: ['นักวิเคราะห์', 'ลูกจ้าง', 'พนักงานราชการ'],
  EXCLUDE_POSITION_PREFIX: ['ผู้อำนวยการ'],
  ROLE_KEYWORDS: ['หัวหน้า', 'เขต', 'ผู้ช่วยผู้อำนวยการ'],
  ADMIN_PIN: '', // ใส่รหัสผู้ดูแลเฉพาะในสำเนาที่ติดตั้ง (อย่าเก็บรหัสจริงใน GitHub)
  ORDER_BEFORE: [['สรัลพร บุญธารา', 'จันทรา จันทร์เพ็ง']], // [คนที่ขึ้นก่อน, คนที่ตามหลัง]
  NO_GROUP_LABEL: 'ผู้บริหาร / ไม่สังกัดกลุ่ม',
  APP_NAME: 'ระบบ IDP กอง คบ.',
  FISCAL_YEAR: '2570', // ปีงบประมาณที่บันทึกข้อมูล (แสดงในระบบและบันทึกลงชีท)
  // ชีท "ไดรฟ์ IDP" (ลิงก์ Google Drive ของแต่ละคน) · ใช้ในหน้าติดตามผล IDP
  DRIVE_SHEET_ID: '1OaKAFNQsL0ZgQyTFTRoMPF6uBYSXUg_fBwL7M6f4qAQ',
  DRIVE_SHEET_GID: 1752186322,
};

const SKILL_LABELS = {
  'เทคโนโลยี': 'ทักษะดิจิทัล (Digital Skills)',
  'การคิดวิเคราะห์': 'การคิดวิเคราะห์ (Analytical Thinking)',
  'การสื่อสาร': 'การสื่อสาร (Communication)',
  'งาน คบส.': 'การคุ้มครองผู้บริโภคด้านผลิตภัณฑ์สุขภาพ (Health Product Consumer Protection)',
  'ยุทธ-แผน-นโยบาย-คก-ตชว': 'นโยบาย ยุทธศาสตร์ โครงการ และแผนงาน (Policy, Strategy, Projects & Planning)',
  'Leadership': 'ภาวะผู้นำ (Leadership)',
  'HR': 'การบริหารทรัพยากรบุคคล (Human Resources)',
  'การเงิน-พัสดุ': 'การเงิน บัญชี งบประมาณ และพัสดุ (Finance, Accounting, Budget & Procurement)',
  'งานธุรการ': 'ความรู้การจัดการเอกสาร (Document Management)',
  'Teamwork': 'การทำงานเป็นทีม (Teamwork)',
  'KM': 'การจัดการความรู้ (Knowledge Management)',
  'วิจัย': 'การวิจัย (Research)',
  'จริยธรรม': 'จริยธรรม (Ethics)',
  'ความเสี่ยง': 'การบริหารความเสี่ยง (Risk Management)',
  'ภาษาอังกฤษ': 'ภาษาอังกฤษ (English)',
  'อื่นๆ': 'อื่นๆ (Others)',
};

const GROUP_HINTS = {};

/*
 * ทักษะย่อยที่กำหนดเอง (ให้ติ๊กได้เสมอ แม้ยังไม่มีหลักสูตร)
 * key = ชื่อแท็บในไฟล์หลักสูตร หรือกลุ่มที่เพิ่มเอง (EXTRA_GROUPS)
 * cats = ชื่อ "หมวดหมู่" ในไฟล์หลักสูตรที่นับเป็นทักษะนี้ (ใช้จับคู่หลักสูตรแนะนำ)
 * tab = แท็บหลักสูตรที่ใช้ (ใส่เมื่อไม่ใช่แท็บเดียวกับกลุ่ม) · desc = คำอธิบายใต้ชื่อทักษะ
 * แท็บที่ไม่อยู่ในรายการนี้ ใช้ทักษะย่อยตามหมวดหมู่ที่มีหลักสูตรแนะนำเหมือนเดิม
 */
const SKILL_ITEMS = {
  'การคิดวิเคราะห์': [
    { label: 'ทักษะการวิเคราะห์ข้อมูล (Data Analysis)', desc: 'รวมถึงการใช้โปรแกรม Excel และการทำแดชบอร์ด (Dashboard)', cats: ['การวิเคราะห์ข้อมูล', 'Excel', 'Dashboard', 'หลักสถิติ'] },
    { label: 'ทักษะการคิดวิเคราะห์ (Analytical Thinking)', cats: ['การคิดวิเคราะห์'] },
    { label: 'ทักษะการจัดการข้อมูล (Data Management)', cats: ['Data'] },
  ],
  'การตรวจราชการ': [
    { label: 'ความรู้การตรวจราชการและนิเทศงาน (Inspection & Supervision Knowledge)', tab: 'งาน คบส.', cats: ['การตรวจราชการ', 'การนิเทศงาน'] },
    { label: 'ทักษะการแก้ปัญหาเชิงพื้นที่ (Area-based Problem Solving)', tab: 'งาน คบส.', cats: ['การแก้ปัญหาเชิงพื้นที่'] },
  ],
  'งาน คบส.': [
    { label: 'ความรู้เกี่ยวกับผลิตภัณฑ์สุขภาพ (Health Product Knowledge)', cats: ['ผลิตภัณฑ์สุขภาพ'] },
    { label: 'การดำเนินงานคุ้มครองผู้บริโภคด้านผลิตภัณฑ์สุขภาพ (Consumer Protection Operations)', cats: ['การคุ้มครองผู้บริโภค', 'OTOP', 'เศรษฐกิจฐานราก', 'BCG', 'SDGs', 'ผู้ประกอบการ', 'ชุมชน'] },
    { label: 'การกำกับดูแลผลิตภัณฑ์สุขภาพก่อนออกสู่ตลาด (Pre-Marketing)', cats: ['Pre-Marketing'] },
    { label: 'การกำกับดูแลผลิตภัณฑ์สุขภาพหลังออกสู่ตลาด (Post-Marketing)', cats: ['Post-Marketing'] },
  ],
  'ยุทธ-แผน-นโยบาย-คก-ตชว': [
    { label: 'ทักษะการจัดทำนโยบายและยุทธศาสตร์ (Policy & Strategy)', cats: ['นโยบาย', 'ยุทธศาสตร์'] },
    { label: 'ทักษะการบริหารโครงการ (Project Management)', cats: ['การบริหารโครงการ'] },
    { label: 'ทักษะการจัดทำแผนงาน แผนปฏิบัติราชการ (Planning)', cats: ['แผน'] },
    { label: 'ทักษะการติดตามและประเมินผล (Monitoring & Evaluation)', cats: ['ตัวชี้วัด', 'การติดตามและประเมินผล'] },
  ],
  'การสื่อสาร': [
    { label: 'ทักษะการสื่อสาร (Communication)', cats: ['การสื่อสาร'] },
    { label: 'ทักษะการนำเสนอ (Presentation)', cats: ['การนำเสนอ', 'พิธีกร'] },
    { label: 'ทักษะการพัฒนาบุคลิกภาพ (Personality Development)', cats: ['บุคลิกภาพ'] },
    { label: 'ทักษะการโน้มน้าว (Persuasion)', cats: ['การโน้มน้าว'] },
    { label: 'ทักษะการประสานงาน (Coordination)', cats: ['การประสานงาน'] },
    { label: 'ทักษะการทำงานเป็นทีม (Teamwork)', tab: 'Teamwork', cats: ['Teamwork', 'การมีส่วนร่วม'] },
    { label: 'ทักษะการเจรจาต่อรอง (Negotiation)', cats: ['การเจรจาต่อรอง'] },
    { label: 'ทักษะการสื่อสารเพื่อลดความขัดแย้ง (Conflict Communication)', cats: ['การลดความขัดแย้ง'] },
    { label: 'ทักษะการสร้างสัมพันธ์ (Relationship Building)', cats: ['การสร้างสัมพันธ์'] },
    { label: 'ทักษะการถ่ายทอดและการให้ข้อมูลเบื้องต้น (Knowledge Sharing)', cats: ['วิทยากร', 'การถ่ายทอด'] },
  ],
  'Leadership': [
    { label: 'ทักษะภาวะผู้นำ (Leadership)', cats: ['ภาวะผู้นำ'] },
    { label: 'ทักษะการบริหารจัดการงานและทีม (Work & Team Management)', cats: ['การบริหาร'] },
    { label: 'ทักษะการสอนงาน (Coaching)', cats: ['Coaching'] },
    { label: 'ทักษะการบริหารความขัดแย้ง (Conflict Management)', cats: ['ความขัดแย้ง'] },
  ],
  'HR': [
    { label: 'ทักษะการพัฒนาบุคลากร (HRD)', cats: ['HRD'] },
    { label: 'ทักษะการบริหารงานบุคคล (HRM)', cats: ['HRM'] },
    { label: 'ทักษะการพัฒนาองค์กร (Organization Development)', desc: 'เช่น ระบบพัฒนาองค์กร หรือระบบคุณภาพ อย.', cats: ['HROD'] },
  ],
  'การเงิน-พัสดุ': [
    { label: 'ทักษะการเงิน บัญชี และการบริหารจัดการงบประมาณภาครัฐ (Public Finance & Budgeting)', cats: ['การเงิน-บัญชี', 'งบประมาณ'] },
    { label: 'ทักษะการจัดซื้อจัดจ้างและพัสดุภาครัฐ (Public Procurement)', cats: ['พัสดุ', 'วัสดุ'] },
  ],
  'งานธุรการ': [
    { label: 'ทักษะการเขียนหนังสือราชการ (Official Writing)', cats: ['หนังสือราชการ', 'e-Saraban'] },
    { label: 'ทักษะการจัดประชุมและเขียนรายงาน (Meetings & Reports)', cats: ['การประชุม'] },
  ],
  'วิจัย': [
    { label: 'ทักษะการวิจัย (Research)', cats: ['วิจัย', 'ประเมินผล'] },
  ],
};
// กลุ่มที่ไม่มีแท็บของตัวเองในไฟล์หลักสูตร → แสดงต่อจากแท็บ after
const EXTRA_GROUPS = [
  { key: 'การตรวจราชการ', label: 'การตรวจราชการและนิเทศงาน (Inspection & Supervision)', after: 'งาน คบส.' },
];
// แท็บที่รวมเข้ากลุ่มอื่นแล้ว ไม่ต้องแสดงเป็นกลุ่มแยก
const HIDDEN_GROUPS = ['Teamwork'];

const SUBSKILL_LABELS = {
  'Excel': 'ทักษะการใช้โปรแกรม Excel (Excel)',
  'การวิเคราะห์ข้อมูล': 'ทักษะการวิเคราะห์ข้อมูล (Data Analysis)',
  'หลักสถิติ': 'ทักษะหลักสถิติ (Statistics)',
  'Dashboard': 'ทักษะการทำแดชบอร์ด (Dashboard)',
  'การคิดวิเคราะห์': 'ทักษะการคิดวิเคราะห์ (Analytical Thinking)',
  'Data': 'ทักษะการจัดการข้อมูล (Data Management)',
  'การสร้างสัมพันธ์': 'ทักษะการสร้างความสัมพันธ์ (Relationship Building)',
  'การสื่อสาร': 'ทักษะการสื่อสาร (Communication)',
  'การนำเสนอ': 'ทักษะการนำเสนอ (Presentation)',
  'บุคลิกภาพ': 'ทักษะการพัฒนาบุคลิกภาพ (Personality Development)',
  'วิทยากร': 'ทักษะการเป็นวิทยากร (Public Speaking)',
  'การโน้มน้าว': 'ทักษะการโน้มน้าวใจ (Persuasion)',
  'การประสานงาน': 'ทักษะการประสานงาน (Coordination)',
  'พิธีกร': 'ทักษะการเป็นพิธีกร (Master of Ceremonies)',
  'OTOP': 'ทักษะการพัฒนาสินค้า OTOP (OTOP)',
  'เศรษฐกิจฐานราก': 'ทักษะเศรษฐกิจฐานราก (Grassroots Economy)',
  'BCG': 'ทักษะเศรษฐกิจ BCG (BCG Economy)',
  'SDGs': 'ทักษะเป้าหมายการพัฒนาที่ยั่งยืน (SDGs)',
  'ผู้ประกอบการ': 'ทักษะการเป็นผู้ประกอบการ (Entrepreneurship)',
  'ชุมชน': 'ทักษะการพัฒนาชุมชน (Community Development)',
  'การตรวจราชการ': 'ทักษะการตรวจราชการ (Government Inspection)',
  'แผน': 'ทักษะการวางแผน (Planning)',
  'นโยบาย': 'ทักษะด้านนโยบาย (Policy)',
  'ยุทธศาสตร์': 'ทักษะด้านยุทธศาสตร์ (Strategy)',
  'การบริหารโครงการ': 'ทักษะการบริหารโครงการ (Project Management)',
  'ตัวชี้วัด': 'ทักษะการกำหนดตัวชี้วัด (KPI)',
  'ภาวะผู้นำ': 'ทักษะภาวะผู้นำ (Leadership)',
  'การบริหาร': 'ทักษะการบริหารจัดการ (Management)',
  'Coaching': 'ทักษะการโค้ช (Coaching)',
  'HRD': 'ทักษะการพัฒนาบุคลากร (HRD)',
  'HRM': 'ทักษะการบริหารงานบุคคล (HRM)',
  'HROD': 'ทักษะการพัฒนาองค์กร (HROD)',
  'การเงิน-บัญชี': 'ทักษะการเงินและบัญชี (Finance & Accounting)',
  'พัสดุ': 'ทักษะการจัดซื้อจัดจ้างและพัสดุ (Procurement)',
  'วัสดุ': 'ทักษะการบริหารวัสดุ (Supplies Management)',
  'หนังสือราชการ': 'ทักษะการเขียนหนังสือราชการ (Official Writing)',
  'การประชุม': 'ทักษะการจัดประชุมและเขียนรายงาน (Meeting Minutes)',
  'e-Saraban': 'ทักษะระบบสารบรรณอิเล็กทรอนิกส์ (e-Saraban)',
  'Teamwork': 'ทักษะการทำงานเป็นทีม (Teamwork)',
  'การมีส่วนร่วม': 'ทักษะการสร้างการมีส่วนร่วม (Participation)',
  'KM': 'ทักษะการจัดการความรู้ (KM)',
  'วิจัย': 'ทักษะการวิจัย (Research)',
  'ประเมินผล': 'ทักษะการประเมินผล (Evaluation)',
  'จริยธรรม': 'ทักษะด้านจริยธรรม (Ethics)',
  'ความเสี่ยงองค์กร': 'ทักษะการบริหารความเสี่ยงองค์กร (Risk Management)',
  'ภาษาอังกฤษ': 'ทักษะภาษาอังกฤษ (English)',
  'Work Life Balance': 'ทักษะสมดุลชีวิตและการทำงาน (Work Life Balance)',
  'สุขภาพจิต-อารมณ์': 'ทักษะสุขภาพจิตและอารมณ์ (Mental Health)',
  'จิตวิทยา': 'ทักษะด้านจิตวิทยา (Psychology)',
  'ภาษาจีน': 'ทักษะภาษาจีน (Chinese)',
  'กฎหมาย': 'ทักษะด้านกฎหมาย (Law)',
  'สุขภาพ': 'ทักษะการดูแลสุขภาพ (Health)',
  'แรงจูงใจ': 'ทักษะการสร้างแรงจูงใจ (Motivation)',
  'การเงิน': 'ทักษะการเงินส่วนบุคคล (Personal Finance)',
};

// แผน IDP ปี 2570 เดิม: ใช้แสดงชื่อทักษะของผู้ที่เคยบันทึกแผนเดิมไว้ (ระบบไม่ถามแผนเดิมแล้ว)
const OLD_PLAN = [
  { skill: 'ทักษะการบริหารโครงการ (Project Management)', title: 'ทักษะการบริหารโครงการ',
    course: { name: 'การบริหารโครงการ', provider: 'สำนักงาน ก.พ.', duration: '1 ชั่วโมง', link: 'https://learningportal.ocsc.go.th/learningspace/courses/1047' } },
  { skill: 'ทักษะการทำงานเป็นทีม (Teamwork)', title: 'ทักษะการเป็นสมาชิกทีมที่ดี',
    course: { name: 'การเป็นสมาชิกทีมที่ดี', provider: 'สำนักงาน ก.พ.', duration: '4 ชั่วโมง', link: 'https://learningportal.ocsc.go.th/learningspace/courses/1074' } },
];
// ชีทลงทะเบียน: แยก "ทักษะ" กับ "หลักสูตร" คนละคอลัมน์ เพื่อนำไปวิเคราะห์ (กรอง/Pivot) ได้
const SKILL_COURSE_COLS = ['ทักษะที่ 1', 'หลักสูตรที่ 1', 'ทักษะที่ 2', 'หลักสูตรที่ 2', 'ทักษะที่ 3', 'หลักสูตรที่ 3',
  'ทักษะที่ 4', 'หลักสูตรที่ 4', 'ทักษะที่ 5', 'หลักสูตรที่ 5'];
const REG_HEADERS = ['วันที่ลงทะเบียน', 'ชื่อ - สกุล', 'ตำแหน่ง', 'กลุ่ม/ฝ่าย'].concat(SKILL_COURSE_COLS,
  ['จำนวนทักษะ', 'แก้ไขล่าสุด', 'ที่มา', 'ปีงบประมาณ', 'ข้อมูลแผน (ระบบใช้ ห้ามแก้)']);
const REG_COL = { count: 14, time: 15, source: 16, year: 17, json: 18 }; // index (เริ่ม 0)
const BACKUP_HEADERS = ['เวลาที่ส่ง', 'ชื่อ - สกุล', 'ตำแหน่ง', 'กลุ่ม/ฝ่าย'].concat(SKILL_COURSE_COLS,
  ['จำนวนทักษะ', 'ประเภท', 'ปีงบประมาณ']);
// รูปแบบเดิม (ก่อนแยกคอลัมน์หลักสูตร) ใช้ย้ายข้อมูลเดิมมาอัตโนมัติ
const OLD_REG_HEADERS = ['วันที่ลงทะเบียน', 'ชื่อ - สกุล', 'ตำแหน่ง', 'กลุ่ม/ฝ่าย', 'ทักษะที่ 1', 'ทักษะที่ 2', 'ทักษะที่ 3', 'ทักษะที่ 4', 'ทักษะที่ 5',
  'จำนวนทักษะ', 'แก้ไขล่าสุด', 'หลักสูตรที่เลือก', 'ข้อมูลแผน (ระบบใช้ ห้ามแก้)', 'ที่มา', 'ปีงบประมาณ'];
// ผลการอบรม IDP ปี 70: 1 แถวต่อ 1 คน (ข้าราชการทุกคน) · บันทึกผลแยกรายทักษะ แล้วคำนวณ % และผลรวมให้
// ผ่านครบทุกทักษะ (100%) = "ผ่าน" นอกนั้น = "ไม่ผ่าน" · แอดมินกดในระบบ หรือแก้คอลัมน์ "ผลทักษะที่ 1-5" ในชีทได้
const FOLLOW_SHEET = 'ผลการอบรม IDP 70';
const FOLLOW_MAX = 5;
const FOLLOW_HEADERS = ['ชื่อ - สกุล', 'ตำแหน่ง', 'กลุ่ม/ฝ่าย'].concat(
  [1, 2, 3, 4, 5].reduce(function (a, n) { return a.concat(['ทักษะที่ ' + n, 'หลักสูตรที่ ' + n, 'ผลทักษะที่ ' + n]); }, []),
  ['ผ่านแล้ว (%)', 'ความคืบหน้า', 'ผลการอบรม', 'บันทึกล่าสุด', 'ปีงบประมาณ']);
const FOLLOW_COL = { pct: 19, bar: 20, status: 21, time: 22, year: 23 }; // คอลัมน์ (เริ่ม 1)
function followResCol_(i) { return 6 + i * 3; } // คอลัมน์ "ผลทักษะที่ i+1" (เริ่ม 1)
const STATUS = { pass: 'ผ่าน', fail: 'ไม่ผ่าน' };
/** อ่านค่าสถานะจากชีท (รับคำเดิม "ผ่านตามแผน IDP" ได้ · "ผ่าน IDP บางส่วน" ถือว่ายังไม่ผ่าน) */
function statusKey_(v) { v = String(v || '').trim(); return v === STATUS.pass || v === 'ผ่านตามแผน IDP' ? 'pass' : 'fail'; }

/* จำค่าที่อ่านแล้วไว้ใช้ซ้ำภายในการเรียก 1 ครั้ง (ค่าหายเองเมื่อจบการเรียก) เพื่อไม่เปิดไฟล์และอ่านชีทซ้ำ */
let MEMO_ = {};
function memo_(key, make) {
  if (!Object.prototype.hasOwnProperty.call(MEMO_, key)) MEMO_[key] = make();
  return MEMO_[key];
}
/* แคชข้อมูลขนาดใหญ่: Apps Script เก็บได้ไม่เกิน 100 KB ต่อช่อง จึงแบ่งเป็นท่อน (อักษรไทย 1 ตัว = 3 ไบต์) */
const CACHE_PART = 30000, CACHE_LONG = 21600; // 6 ชั่วโมง
function cacheSet_(key, obj, seconds) {
  try {
    const t = JSON.stringify(obj), parts = {}, n = Math.ceil(t.length / CACHE_PART);
    for (let i = 0; i < n; i++) parts[key + '_' + i] = t.substr(i * CACHE_PART, CACHE_PART);
    const c = CacheService.getScriptCache();
    c.putAll(parts, seconds); c.put(key, n + '|' + t.length, seconds);
  } catch (err) { Logger.log('เก็บแคช %s ไม่ได้: %s', key, err); }
}
function cacheGet_(key) {
  try {
    const c = CacheService.getScriptCache(), head = c.get(key);
    if (!head) return null;
    const n = Number(head.split('|')[0]), keys = [];
    for (let i = 0; i < n; i++) keys.push(key + '_' + i);
    const got = c.getAll(keys), t = keys.map(function (k) { return got[k] || ''; }).join('');
    return t.length === Number(head.split('|')[1]) ? JSON.parse(t) : null; // ท่อนใดหมดอายุก่อน = อ่านใหม่
  } catch (err) { return null; }
}

/*
 * แคชของข้อมูลที่ระบบเขียนเอง (แผนที่ส่ง, ผลการอบรม): ผูกกับ "เลขรุ่น" ทุกครั้งที่มีการบันทึก เลขรุ่นจะเปลี่ยน ของเก่าจึงใช้ไม่ได้ทันที
 * อ่านเลขรุ่นก่อนอ่านชีทเสมอ ถ้ามีคนบันทึกระหว่างอ่าน ชุดที่อ่านได้จะไม่ถูกนำไปใช้ต่อ · maxAge = อายุสูงสุดที่ยอมรับ (วินาที) เผื่อมีการแก้ในชีทโดยตรง
 */
function rev_(keys) {
  const c = CacheService.getScriptCache();
  return keys.map(function (k) {
    let v = c.get('rev_' + k);
    if (!v) { v = newRev_(); try { c.put('rev_' + k, v, CACHE_LONG); } catch (err) { } }
    return v;
  }).join('|');
}
function newRev_() { return Date.now() + '_' + Math.floor(Math.random() * 1e9); }
function bump_(keys) {
  const c = CacheService.getScriptCache();
  keys.forEach(function (k) { try { c.put('rev_' + k, newRev_(), CACHE_LONG); } catch (err) { c.remove('rev_' + k); } });
}
function snapGet_(key, keys, maxAge) {
  const hit = cacheGet_(key);
  return hit && hit.rev === rev_(keys) && (Date.now() - hit.at) / 1000 <= maxAge ? hit : null;
}
function snapPut_(key, rev, data) { const x = { rev: rev, at: Date.now(), data: data }; cacheSet_(key, x, CACHE_LONG); return x; }
/** แผนที่ส่งแล้วของทุกคน สำหรับแสดงผล (ตอนบันทึกแผนใช้ getRegistrations_ ซึ่งอ่านชีทจริงเสมอ) */
function regs_(maxAge) {
  return memo_('regs', function () {
    const hit = snapGet_('regs_v1', ['reg'], maxAge || CACHE_LONG);
    if (hit) return hit.data;
    const rev = rev_(['reg']);
    return snapPut_('regs_v1', rev, getRegistrations_()).data;
  });
}
/** รายชื่อ และหลักสูตรที่อบรมแล้ว: ใช้ชุดที่จำไว้ก่อน (หน้าเว็บสั่งอ่านชีทใหม่เบื้องหลังด้วย getInitFresh) */
function staff_() { return memo_('staff', function () { return cacheGet_('staff_v2') || getEligibleStaff_(); }); }
function trained_(staff) {
  return cacheGet_('trained_v2') || readTrained_(staff);
}
function readTrained_(staff) { const t = getTrained_(staff); cacheSet_('trained_v2', t, CACHE_LONG); return t; }

function hrdSS_() { return memo_('hrd', function () { return SpreadsheetApp.openById(CONFIG.HRD_SPREADSHEET_ID); }); }

function doGet(e) {
  const page = (e && e.parameter && e.parameter.page) || 'register';
  const t = HtmlService.createTemplateFromFile('Index');
  const p2 = page === 'me' ? 'register' : page;
  t.startPage = ['register', 'courses', 'dashboard', 'forms', 'knowledge', 'ojt', 'follow'].indexOf(p2) >= 0 ? p2 : 'register';
  t.appUrl = ScriptApp.getService().getUrl();
  t.boot = boot_();
  return t.evaluate()
    .setTitle(CONFIG.APP_NAME + ' ปีงบประมาณ ' + CONFIG.FISCAL_YEAR)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** ข้อมูลหน้าแรกฝังมากับหน้าเว็บเลย (เฉพาะเมื่อมีในแคชครบ) รายชื่อจึงขึ้นทันทีโดยไม่ต้องเรียกข้อมูลอีกรอบ */
function boot_() {
  try {
    if (!cacheGet_('courses_v12') || !cacheGet_('staff_v2') || !cacheGet_('trained_v2') || !snapGet_('regs_v1', ['reg'], CACHE_LONG)) return '';
    return JSON.stringify(getInitData()).replace(/</g, '\\u003c').replace(/\//g, '\\/').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  } catch (err) { Logger.log('ฝังข้อมูลหน้าแรกไม่ได้: %s', err); return ''; }
}

function normalizeGroup_(raw) {
  const s = String(raw || '').trim();
  if (!s || s === 'ไม่มี' || s === '-') return CONFIG.NO_GROUP_LABEL;
  return s.split('/')[0].trim().replace(/^กลุ่มงานคุ้มครองผู้บริโภคด้านผลิตภัณฑ์สุขภาพ\s*/, 'กลุ่ม คบส. ');
}

function roleTag_(role) {
  return String(role || '').split(/[\/\n]/).map(function (x) { return x.trim(); })
    .filter(function (x) { return x && CONFIG.ROLE_KEYWORDS.some(function (k) { return x.indexOf(k) >= 0; }); })
    .join(' · ');
}

/**
 * ลำดับการแสดงรายชื่อในแต่ละกลุ่ม
 * 1) ผู้บริหารและหัวหน้า: ผู้เชี่ยวชาญ > รอง ผอ. > ผู้ช่วย ผอ. > หัวหน้ากลุ่ม/หัวหน้าภาค > คนอื่นๆ
 * 2) ระดับตำแหน่ง: ชำนาญการพิเศษ > ชำนาญการ > ปฏิบัติการ > ชำนาญงาน > ปฏิบัติงาน
 * 3) บทบาท (ระดับเดียวกัน): คบ.เขต > ผู้ช่วย คบ.เขต > รองหัวหน้ากลุ่ม > อื่นๆ
 * 4) เลขเขตสุขภาพ (น้อยไปมาก)  5) วันที่บรรจุครั้งแรก (ก่อนขึ้นก่อน)  6) ชื่อ
 */
function roleTier_(position, role) {
  const p = String(position || '').trim();
  const r = String(role || '').trim();
  const tokens = r.split(/[\/\n]/).map(function (x) { return x.trim(); }).filter(Boolean);
  const has = function (re) { return tokens.some(function (t) { return re.test(t); }); };
  if (p.indexOf('ผู้เชี่ยวชาญ') >= 0 || r.indexOf('ผู้เชี่ยวชาญ') >= 0) return 1;
  if (p.indexOf('รองผู้อำนวยการ') >= 0 || r.indexOf('รองผู้อำนวยการ') >= 0) return 2;
  if (p.indexOf('ผู้ช่วยผู้อำนวยการ') >= 0 || r.indexOf('ผู้ช่วยผู้อำนวยการ') >= 0) return 3;
  if (has(/^หัวหน้ากลุ่ม$/) || has(/^หัวหน้าภาค$/)) return 4;
  if (has(/^คบ\.?\s*เขต\s*\d+/)) return 5;
  if (has(/^ผู้ช่วย\s*คบ\.?\s*เขต/)) return 6;
  if (has(/^รองหัวหน้ากลุ่ม$/)) return 7;
  if (has(/^หัวหน้าฝ่าย/)) return 8;
  return 9;
}
/** ลำดับกลุ่ม/ฝ่าย (ขึ้นต้นด้วยคำเหล่านี้ตามลำดับ) กลุ่มที่ไม่อยู่ในรายการจะต่อท้าย */
const GROUP_ORDER = [
  CONFIG.NO_GROUP_LABEL,
  'กลุ่ม คบส. ภาคเหนือ', 'กลุ่ม คบส. ภาคกลาง', 'กลุ่ม คบส. ภาคตะวันออกเฉียงเหนือ', 'กลุ่ม คบส. ภาคใต้', 'กลุ่ม คบส.',
  'กลุ่มข้อมูล', 'กลุ่มพัฒนาระบบ', 'ฝ่ายบริหารทั่วไป',
];
function groupRank_(g) {
  for (let i = 0; i < GROUP_ORDER.length; i++) if (String(g).indexOf(GROUP_ORDER[i]) === 0) return i;
  return GROUP_ORDER.length;
}
function levelRank_(position) {
  const p = String(position || '');
  const order = ['ชำนาญการพิเศษ', 'ชำนาญการ', 'ปฏิบัติการ', 'อาวุโส', 'ชำนาญงาน', 'ปฏิบัติงาน'];
  for (let i = 0; i < order.length; i++) if (p.indexOf(order[i]) >= 0) return i + 1;
  return 9;
}
function zoneOf_(role) { const m = String(role || '').match(/เขต\s*(\d+)/); return m ? Number(m[1]) : 99; }
function dateKey_(d) {
  const m = String(d || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? Number(m[3]) * 10000 + Number(m[2]) * 100 + Number(m[1]) : 99999999;
}

/** กลุ่มรายภาค: แสดง "หัวหน้ากลุ่ม" เป็น "หัวหน้าภาค" */
function isRegionGroup_(group) { return String(group || '').indexOf('ภาค') >= 0; }
function displayRole_(role, group) {
  if (!isRegionGroup_(group)) return role;
  return String(role || '').split(' · ').map(function (x) { return x === 'หัวหน้ากลุ่ม' ? 'หัวหน้าภาค' : x; }).join(' · ');
}

function isEligible_(position, status) {
  if (String(status || '').trim() !== CONFIG.ACTIVE_STATUS) return false;
  const p = String(position || '').trim();
  if (CONFIG.EXCLUDE_POSITION_PREFIX.some(function (w) { return p.indexOf(w) === 0; })) return false;
  return !CONFIG.EXCLUDE_POSITION_WORDS.some(function (w) { return p.indexOf(w) >= 0; });
}

function getEligibleStaff_() {
  const sh = hrdSS_().getSheetByName(CONFIG.STAFF_SHEET);
  if (!sh) throw new Error('ไม่พบชีท "' + CONFIG.STAFF_SHEET + '"');
  const values = sh.getDataRange().getDisplayValues();
  const h = values[0].map(function (x) { return String(x).trim(); });
  const iName = h.indexOf('ชื่อ - สกุล'), iPos = h.indexOf('ตำแหน่ง'), iRole = h.indexOf('Role'),
        iGroup = h.indexOf('กลุ่ม/ฝ่าย'), iStatus = h.indexOf('สถานะการปฏิบัติงาน'), iStart = h.indexOf('วันที่บรรจุครั้งแรก');
  if ([iName, iPos, iGroup, iStatus].some(function (i) { return i < 0; })) {
    throw new Error('หัวตารางชีทรายชื่อไม่ตรง ต้องมี: ชื่อ - สกุล, ตำแหน่ง, กลุ่ม/ฝ่าย, สถานะการปฏิบัติงาน');
  }
  const out = [], seen = {}, groupOrder = {};
  for (let r = 1; r < values.length; r++) {
    const row = values[r], name = String(row[iName] || '').trim();
    if (!name || seen[name] || !isEligible_(row[iPos], row[iStatus])) continue;
    seen[name] = true;
    const pos = String(row[iPos]).replace(/\s+/g, ' ').trim();
    const rawRole = iRole >= 0 ? String(row[iRole] || '').trim() : '';
    const group = normalizeGroup_(row[iGroup]);
    if (groupOrder[group] == null) groupOrder[group] = Object.keys(groupOrder).length;
    out.push({
      name: name, position: pos, role: displayRole_(roleTag_(rawRole), group), group: group,
      _k: [groupRank_(group), groupOrder[group], Math.min(roleTier_(pos, rawRole), 5), levelRank_(pos), roleTier_(pos, rawRole), zoneOf_(rawRole), dateKey_(iStart >= 0 ? row[iStart] : '')],
    });
  }
  out.sort(function (a, b) {
    for (let i = 0; i < a._k.length; i++) if (a._k[i] !== b._k[i]) return a._k[i] - b._k[i];
    return a.name.localeCompare(b.name, 'th');
  });
  // คู่ลำดับที่กำหนดเอง: คนแรกขึ้นก่อนคนที่สองเสมอ (อยู่กลุ่มเดียวกัน)
  CONFIG.ORDER_BEFORE.forEach(function (x) {
    const at = function (n) { return out.findIndex(function (p) { return p.name === n; }); }, a = at(x[0]), b = at(x[1]);
    if (a > b && b >= 0 && out[a].group === out[b].group) out.splice(b, 0, out.splice(a, 1)[0]);
  });
  out.forEach(function (p, i) { p.rank = i + 1; delete p._k; });
  cacheSet_('staff_v2', out, CACHE_LONG); // ใช้ตอนกดส่งแผน (อัปเดตทุกครั้งที่มีคนเปิดระบบ)
  return out;
}

/** ลิงก์โฟลเดอร์เก็บหลักฐานของคนนั้น (คอลัมน์ "Link เก็บหลักฐาน") */
function evidenceLink_(name) {
  try {
    const values = hrdSS_().getSheetByName(CONFIG.STAFF_SHEET).getDataRange().getDisplayValues();
    const h = values[0].map(function (x) { return String(x).trim(); });
    const iName = h.indexOf('ชื่อ - สกุล'), iLink = h.indexOf('Link เก็บหลักฐาน');
    if (iName < 0 || iLink < 0) return '';
    for (let r = 1; r < values.length; r++) {
      if (String(values[r][iName]).trim() === name) {
        const u = String(values[r][iLink] || '').trim();
        return /^https:\/\//i.test(u) ? u : '';
      }
    }
  } catch (err) { }
  return '';
}

function skillLabel_(tab) { return SKILL_LABELS[tab] || tab; }

/** เรียงหลักสูตร: ของสำนักงาน ก.พ. ขึ้นก่อน แล้วเรียงระดับง่าย → กลาง → ยาก (ระดับเดียวกันคงลำดับเดิมในชีท) */
function courseLevelRank_(lv) {
  const t = String(lv || '').toLowerCase();
  if (/begin|ง่าย|พื้นฐาน|ต้น/.test(t)) return 0;
  if (/inter|กลาง/.test(t)) return 1;
  if (/adv|ยาก|สูง/.test(t)) return 2;
  return 3;
}
function isOcsc_(c) { return /สำนักงาน\s*ก\.พ\.(?!ร)/.test(String((c && c.provider) || '')); }
/**
 * หลักสูตรแนะนำ: ใช้ตามรายการ RECOMMEND (ทักษะหนึ่งใส่ได้มากกว่า 1 หลักสูตร)
 * มีของ ก.พ. หลักสูตรเดียว → แนะนำหลักสูตรนั้น · มีหลายหลักสูตร → ใช้ตามรายการ RECOMMEND · ไม่มีของ ก.พ. → ไม่ขึ้นแนะนำ
 */
const RECOMMEND = [
  'ปัญญาประดิษฐ์กับการทำงาน (Working with AI)',
  'ความมั่นคงปลอดภัยบนอินเทอร์เน็ตและการปฏิบัติตนสำหรับข้าราชการยุคดิจิทัล',
  'Data Analytics',
  'การคิดเชิงวิพากษ์และการจัดการปัญหา',
  'การสื่อสารที่มีประสิทธิภาพ',
  'การสร้างทีมงานที่มีประสิทธิภาพ',
  'นโยบายสาธารณะ',
  'การวางแผนปฏิบัติงานโครงการและการดำเนินการตามแผน',
  'การตัดสินใจและพัฒนาภาวะผู้นำในตนเอง (Decision Making and Self Leadership)',
  'การบริหารจัดการในภาวะวิกฤต และการบริหารความขัดแย้งสำหรับนักบริหารรุ่นใหม่ (Crisis & Conflict Management for New Leaders)',
  'การสอนงาน (Coaching)',
  'การจัดทำแผนพัฒนารายบุคคล',
  'ความรู้พื้นฐานการบริหารทรัพยากรบุคคล',
  'การบัญชีและการจัดการทางการเงิน',
  'ความรู้เกี่ยวกับการจัดซื้อจัดจ้างและการบริหารพัสดุภาครัฐ (Knowledge of Public Procurement and Supplies Administration)',
  'หลักสูตรการเขียนหนังสือราชการ 1 - 3 บทเรียน', // ของ อย. (ทักษะนี้แนะนำ 2 หลักสูตร)
  'ศิลปะในการเขียนและแก้ร่างหนังสือติดต่อราชการ',
];
function recIndex_(c) { return RECOMMEND.map(courseKey_).indexOf(courseKey_(c.name)); }
function markBest_(list) {
  const fda = list.filter(function (c) { return c.fda && !c.note; }), own = byLevel_(list.filter(isOcsc_));
  const named = list.filter(function (c) { return recIndex_(c) >= 0; }).sort(function (a, b) { return recIndex_(a) - recIndex_(b); });
  const best = fda.length ? fda : named.length ? named : own.slice(0, 1);
  const rest = list.filter(function (c) { return best.indexOf(c) < 0; });
  return best.map(function (c) { return Object.assign({}, c, { best: true }); }).concat(byLevel_(rest.map(function (c) { return Object.assign({}, c, { best: false }); })));
}
function isFda_(c) { return /อย\.|คณะกรรมการอาหารและยา/.test(String((c && c.provider) || '')); }
function recRank_(c) { return c.best ? 0 : c.fda || isOcsc_(c) ? 1 : 2; }
function byLevel_(list) {
  return list.map(function (c, i) { return { c: c, i: i }; })
    .sort(function (a, b) { return (recRank_(a.c) - recRank_(b.c)) || (courseLevelRank_(a.c.level) - courseLevelRank_(b.c.level)) || (a.i - b.i); })
    .map(function (x) { return x.c; });
}

/** หลักสูตรชุดล่าสุดที่จำไว้ · getInitFresh อ่านไฟล์หลักสูตรใหม่เบื้องหลังเมื่อมีคนเปิดระบบ */
function getCourseData_() {
  return memo_('courses', function () { return cacheGet_('courses_v12') || readCourseData_(); });
}
function readCourseData_() {
  const ss = SpreadsheetApp.openById(CONFIG.COURSE_SPREADSHEET_ID);
  const skills = [];
  ss.getSheets().forEach(function (sh) {
    const tab = sh.getName(), values = sh.getDataRange().getDisplayValues();
    if (values.length < 1) return;
    const h = values[0].map(function (x) { return String(x).trim(); });
    const col = function (n) { return h.indexOf(n); };
    const c = {
      cat: col('หมวดหมู่'), level: col('ระดับ'), name: col('หลักสูตร'), provider: col('ผู้จัด'),
      duration: col('ระยะเวลา'), cert: col('ใบประกาศ'), end: col('วันสิ้นสุด'),
      access: col('ผู้เข้าถึง'), rec: col('แนะนำหลักสูตรที่ควรเรียน'), link: col('Link'), about: col('เกี่ยวกับหลักสูตร'),
    };
    if (c.name < 0) return;
    const get = function (row, i) { return i >= 0 ? String(row[i] || '').trim() : ''; };
    const groups = {}, order = [], seenCourse = {};
    for (let r = 1; r < values.length; r++) {
      const row = values[r], name = get(row, c.name);
      if (!name || CONFIG.HIDE_COURSES.indexOf(name.replace(/\s+/g, ' ')) >= 0 || CONFIG.EXCLUDE_COURSES.test(name) || CONFIG.EXCLUDE_COURSES.test(get(row, c.link))) continue;
      const key = name + '|' + get(row, c.link);
      if (seenCourse[key]) continue;
      seenCourse[key] = true;
      let cat = get(row, c.cat) || 'ทั่วไป';
      if (cat === 'PDPA' && /data governance|ธรรมาภิบาลข้อมูล/i.test(name)) cat = 'Data Governance'; // แยกจาก PDPA
      if (!groups[cat]) { groups[cat] = []; order.push(cat); }
      const link = get(row, c.link);
      groups[cat].push({
        name: name, level: get(row, c.level), provider: get(row, c.provider), duration: get(row, c.duration),
        cert: get(row, c.cert), end: get(row, c.end), access: get(row, c.access),
        rec: /^(true|ใช่|แนะนำ|✓|1)$/i.test(get(row, c.rec)),
        link: /^https?:\/\//i.test(link) ? link : '',
        about: get(row, c.about).replace(/\r/g, ''),
      });
    }
    const categories = order.map(function (cat) {
      return { name: cat, courses: byLevel_(groups[cat].filter(function (x) { return x.rec; })) };
    }).filter(function (x) { return x.courses.length > 0; });
    const total = categories.reduce(function (n, x) { return n + x.courses.length; }, 0);
    skills.push({
      tab: tab, label: skillLabel_(tab), mandatory: tab === CONFIG.MANDATORY_TAB, other: tab === CONFIG.OTHER_TAB,
      topics: categories.map(function (x) { return x.name; }).slice(0, 5), total: total, categories: categories,
    });
  });
  skills.sort(function (a, b) { return (b.mandatory ? 1 : 0) - (a.mandatory ? 1 : 0); });
  cacheSet_('courses_v12', skills, CACHE_LONG);
  return skills;
}

/** ไฟล์ Backup (เก็บทั้งชีทลงทะเบียนทักษะ และประวัติการส่ง) สร้างให้อัตโนมัติถ้ายังไม่มี */
function backupSS_() { return memo_('backup', openBackup_); }
function openBackup_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('BACKUP_ID');
  let ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (err) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create(CONFIG.BACKUP_FILE_NAME);
    props.setProperty('BACKUP_ID', ss.getId());
    ss.getSheets()[0].setName(CONFIG.BACKUP_SHEET);
  }
  return ss;
}

function headerStyle_(range, bg) { return range.setFontWeight('bold').setBackground(bg).setFontColor('#ffffff').setWrap(true).setVerticalAlignment('middle'); }
/** แปลงรายการแผน → [ทักษะ1, หลักสูตร1, ..., ทักษะ5, หลักสูตร5] */
function skillCoursePairs_(items) {
  const out = [], mand = skillLabel_(CONFIG.MANDATORY_TAB);
  for (let i = 0; i < 5; i++) {
    const it = items[i];
    out.push(it ? it.skill : '');
    out.push(it ? (it.courses && it.courses.length ? it.courses.map(function (c) { return c.name + (c.other ? ' (ระบุเอง)' : ''); }).join(', ') : it.skill === mand ? 'หลักสูตรที่ อย. จัดอบรม' : 'เลือกเรียนหลักสูตรใดก็ได้ในหมวดนี้') : '');
  }
  return out;
}
/** ย้ายข้อมูลรูปแบบเดิม (หลักสูตรรวมช่องเดียว) มาเป็นรูปแบบใหม่ · สำรองชีทเดิมไว้ก่อนเสมอ (ไม่ลบข้อมูล) */
function migrateSheet_(sh, kind) {
  const last = sh.getLastRow(), lastCol = Math.max(sh.getLastColumn(), 1);
  const head = sh.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
  if (String(head[5] || '').trim() === 'หลักสูตรที่ 1') return;
  if (last >= 1 && String(head[1] || '').trim()) {
    try { sh.copyTo(sh.getParent()).setName(sh.getName() + ' (รูปแบบเดิม)'); } catch (err) { }
  }
  const rows = last > 1 ? sh.getRange(2, 1, last - 1, lastCol).getDisplayValues() : [];
  const out = rows.filter(function (r) { return String(r[1] || '').trim(); }).map(function (r) {
    const skills = r.slice(4, 9);
    let items = null;
    if (kind === 'reg') { try { items = r[12] ? JSON.parse(r[12]) : null; } catch (err) { items = null; } }
    if (!items) {
      // ประวัติ: อ่านหลักสูตรจากข้อความ "ทักษะ: หลักสูตร" ทีละบรรทัด
      const lines = String(r[kind === 'reg' ? 11 : 11] || '').split('\n');
      items = skills.filter(String).map(function (k, i) { const ln = lines[i] || '', j = ln.indexOf(': '); return { skill: k, courses: j >= 0 ? [{ name: ln.slice(j + 2).replace(/ \(ระบุเอง\)$/, ''), other: / \(ระบุเอง\)$/.test(ln) }] : [] }; });
      items.forEach(function (it) { if (it.courses[0] && it.courses[0].name === 'เลือกเรียนหลักสูตรใดก็ได้ในหมวดนี้') it.courses = []; });
    }
    const pairs = skillCoursePairs_(items);
    if (kind === 'reg') return [r[0], r[1], r[2], r[3]].concat(pairs, [r[9], r[10], r[13] || '', r[14] || CONFIG.FISCAL_YEAR, r[12] || JSON.stringify(items)]);
    return [r[0], r[1], r[2], r[3]].concat(pairs, [r[9], r[10], r[12] || CONFIG.FISCAL_YEAR]);
  });
  const H = kind === 'reg' ? REG_HEADERS : BACKUP_HEADERS;
  sh.getRange(1, 1, Math.max(last, 1), Math.max(lastCol, H.length)).clearContent();
  headerStyle_(sh.getRange(1, 1, 1, H.length).setValues([H]), kind === 'reg' ? '#1e3a8a' : '#065f46');
  if (out.length) sh.getRange(2, 1, out.length, H.length).setValues(out);
  sh.setFrozenRows(1);
}

/** ชีท "ลงทะเบียนทักษะ" อยู่ในไฟล์ Backup */
function getRegSheet_() { return memo_('reg', openRegSheet_); }
function openRegSheet_() {
  const ss = backupSS_();
  let sh = ss.getSheetByName(CONFIG.REG_SHEET);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.REG_SHEET, 0);
    headerStyle_(sh.getRange(1, 1, 1, REG_HEADERS.length).setValues([REG_HEADERS]), '#1e3a8a');
    sh.setFrozenRows(1);
  }
  migrateSheet_(sh, 'reg');
  return sh;
}

/** ชีท "ประวัติการแก้ไข" (เดิมชื่อ "ประวัติการลงทะเบียน" ระบบเปลี่ยนชื่อให้) */
function getBackupSheet_() { return memo_('hist', openBackupSheet_); }
function openBackupSheet_() {
  const ss = backupSS_();
  let sh = ss.getSheetByName(CONFIG.BACKUP_SHEET);
  if (!sh) { const old = ss.getSheetByName(CONFIG.BACKUP_SHEET_OLD); if (old) { old.setName(CONFIG.BACKUP_SHEET); sh = old; } else sh = ss.insertSheet(CONFIG.BACKUP_SHEET); }
  if (sh.getLastRow() === 0) { headerStyle_(sh.getRange(1, 1, 1, BACKUP_HEADERS.length).setValues([BACKUP_HEADERS]), '#065f46'); sh.setFrozenRows(1); }
  else migrateSheet_(sh, 'backup');
  return sh;
}

function getRegistrations_() {
  const sh = getRegSheet_(), last = sh.getLastRow(), map = {}, alias = skillAliases_();
  if (last < 2) return map;
  const locked = lockedCourse_();
  sh.getRange(2, 1, last - 1, REG_HEADERS.length).getDisplayValues().forEach(function (row, i) {
    const name = String(row[1] || '').trim();
    if (!name) return;
    const skills = [];
    [4, 6, 8, 10, 12].map(function (c) { return row[c]; }).filter(String).forEach(function (k) { k = alias[k] || k; if (skills.indexOf(k) < 0) skills.push(k); });
    let plan = null;
    try { plan = row[REG_COL.json] ? JSON.parse(row[REG_COL.json]) : null; } catch (err) { plan = null; }
    if (plan) plan.forEach(function (it) { it.skill = alias[it.skill] || it.skill; });
    // แผนที่แสดงในระบบ: โน้มน้าว + ดิจิทัล ขึ้นก่อนเสมอ แล้วตามด้วยทักษะที่เลือกไว้ (ข้อมูลเดิมในชีทไม่ถูกแก้)
    const items = withLocked_(plan || skills.map(function (k) { return { skill: k, courses: [] }; }), locked);
    map[name] = { skills: items.map(function (it) { return it.skill; }), row: i + 2, first: row[0], time: row[REG_COL.time] || row[0], plan: items, need: planNeedsUpdate_(items), source: row[REG_COL.source] || '' };
  });
  return map;
}

/** หลักสูตรของทักษะโน้มน้าว (อ่านจากไฟล์หลักสูตร แล้วจำไว้ 1 ชั่วโมง) */
function lockedCourse_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('locked_v2');
  if (hit) return JSON.parse(hit);
  let c = null;
  try { c = (skillCourses_()[CONFIG.LOCKED_SKILL] || [])[0]; } catch (err) { Logger.log('อ่านหลักสูตรทักษะโน้มน้าวไม่ได้ ใช้ค่าที่ตั้งไว้: %s', err); }
  c = c || CONFIG.LOCKED_COURSE;
  const out = { name: c.name, link: c.link, provider: c.provider, duration: c.duration, cert: c.cert };
  try { cache.put('locked_v2', JSON.stringify(out), 3600); } catch (err) { }
  return out;
}
/** จัดแผนให้มี โน้มน้าว (ล็อก) + ดิจิทัล ขึ้นก่อน แล้วตามด้วยทักษะอื่นที่เลือก */
function withLocked_(items, locked) {
  const mand = skillLabel_(CONFIG.MANDATORY_TAB);
  const dg = items.filter(function (it) { return it.skill === mand; })[0] || { skill: mand, courses: [] };
  return [{ skill: CONFIG.LOCKED_SKILL, courses: [Object.assign({}, locked)] }, dg]
    .concat(items.filter(function (it) { return it.skill !== mand && it.skill !== CONFIG.LOCKED_SKILL; }));
}
/** แผนที่ยังไม่ตรงหลักเกณฑ์: ยังไม่มีทักษะเพิ่มเติม เกินจำนวนช่องในชีท หรือทักษะที่เลือกเองยังไม่มีหลักสูตร (ทักษะดิจิทัลไม่ต้องเลือกหลักสูตร) */
function planNeedsUpdate_(items) {
  const mand = skillLabel_(CONFIG.MANDATORY_TAB);
  return items.length < CONFIG.MIN_SKILLS || items.length > CONFIG.MAX_SKILLS || items.some(function (it) { return it.skill !== mand && !(it.courses || []).length; });
}

function subSkillLabel_(cat) {
  if (SUBSKILL_LABELS[cat]) return SUBSKILL_LABELS[cat];
  const s = String(cat || '').trim();
  return s.indexOf('ทักษะ') === 0 ? s : 'ทักษะ' + s;
}

function thaiOf_(label) { return String(label).replace(/\s*\([^)]*\)\s*$/, '').trim(); }

/** หมวดทักษะสำหรับหน้าเลือกทักษะ (ไม่ส่งข้อมูลภายในไปหน้าเว็บ) */
function skillGroups_() {
  const sc = skillCourses_(), more = CONFIG.DIGITAL_MORE.label;
  return [{ tab: CONFIG.MANDATORY_TAB, label: more, hint: '', items: [{ label: more, tab: CONFIG.MANDATORY_TAB, cat: '' }] }].concat(skillGroupDefs_()).map(function (g) {
    // ทักษะที่ยังไม่มีหลักสูตรออนไลน์ → ไม่แสดงให้เลือก
    const items = g.items.filter(function (it) { return (sc[it.label] || []).length > 0; });
    return { tab: g.tab, label: g.label, hint: g.hint, items: items.map(function (it) { return { label: it.label, desc: it.desc || '', tab: it.tab, cat: it.cat }; }) };
  }).filter(function (g) { return g.items.length > 0; });
}

/** หลักสูตรของแต่ละทักษะ: { ชื่อทักษะ: [หลักสูตร] } (ทักษะดิจิทัล = ทุกหลักสูตรในหมวดดิจิทัล) */
function skillCourses_() { return memo_('skillCourses', makeSkillCourses_); }
function makeSkillCourses_() {
  const out = {}, byKey = {}, courses = getCourses();
  courses.forEach(function (s) { s.categories.forEach(function (c) { byKey[s.tab + '|' + c.name] = c.courses; }); });
  const pick = function (c) { return { name: c.name, link: c.link || '', provider: c.provider || '', duration: c.duration || '', cert: c.cert || '', level: c.level || '', best: !!c.best, fda: !!c.fda, note: c.note || '' }; };
  const mand = courses.filter(function (s) { return s.mandatory; })[0];
  out[skillLabel_(CONFIG.MANDATORY_TAB)] = mand ? [].concat.apply([], mand.categories.map(function (c) { return c.courses.map(function (x) { const o = pick(x); o.cat = c.name; return o; }); })) : [];
  out[CONFIG.DIGITAL_MORE.label] = [pick({ name: CONFIG.DIGITAL_MORE.course })];
  skillGroupDefs_().forEach(function (g) {
    g.items.forEach(function (it) { out[it.label] = (byKey[g.tab + '|' + it.cat] || []).map(pick); });
  });
  return out;
}

function skillGroupDefs_() {
  const data = getCourseData_(), out = [], placed = {};
  function group(key, label, derived) {
    // cat = ชื่อหมวดย่อยในหน้า "หลักสูตรแนะนำ" · srcTab/srcCats = แท็บและหมวดหมู่ในไฟล์หลักสูตรที่นำมารวม
    const items = SKILL_ITEMS[key]
      ? SKILL_ITEMS[key].map(function (it) { return { label: it.label, desc: it.desc || '', tab: key, cat: thaiOf_(it.label), srcTab: it.tab || key, srcCats: it.cats || [] }; })
      : (derived || []).map(function (c) { return { label: subSkillLabel_(c.name), cat: c.name, tab: key, srcTab: key, srcCats: [c.name] }; });
    if (items.length) out.push({ tab: key, label: label, hint: GROUP_HINTS[key] || '', items: items });
  }
  function extrasAfter(tab) {
    EXTRA_GROUPS.forEach(function (x) { if (x.after === tab && !placed[x.key]) { placed[x.key] = true; group(x.key, x.label); } });
  }
  data.forEach(function (s) {
    if (!s.mandatory && !s.other && HIDDEN_GROUPS.indexOf(s.tab) < 0) group(s.tab, skillLabel_(s.tab), s.categories);
    extrasAfter(s.tab);
  });
  EXTRA_GROUPS.forEach(function (x) { if (!placed[x.key]) { placed[x.key] = true; group(x.key, x.label); } });
  // กลุ่มที่ให้ขึ้นก่อน (ตามลำดับ) ที่เหลือเรียงตามแท็บในไฟล์หลักสูตร
  const rank = function (g) { const i = GROUP_FIRST.indexOf(g.tab); return i < 0 ? GROUP_FIRST.length : i; };
  return out.map(function (g, i) { return { g: g, i: i }; })
    .sort(function (a, b) { return rank(a.g) - rank(b.g) || a.i - b.i; })
    .map(function (x) { return x.g; });
}
const GROUP_FIRST = ['การตรวจราชการ', 'งาน คบส.', 'ยุทธ-แผน-นโยบาย-คก-ตชว'];

/** ชื่อทักษะเดิมที่ถูกรวม/เปลี่ยนชื่อ → ชื่อใหม่ (ข้อมูลที่ลงทะเบียนไว้แล้วจะนับเป็นทักษะใหม่อัตโนมัติ) */
function skillAliases_() {
  const map = {};
  Object.keys(SKILL_ITEMS).forEach(function (key) {
    SKILL_ITEMS[key].forEach(function (it) {
      (it.cats || []).forEach(function (c) {
        const old = subSkillLabel_(c);
        if (old !== it.label) map[old] = it.label;
      });
    });
  });
  Object.keys(LEGACY_SKILL_NAMES).forEach(function (k) { map[k] = LEGACY_SKILL_NAMES[k]; });
  return map;
}
const LEGACY_SKILL_NAMES = {
  'ทักษะการโค้ช (Coaching)': 'ทักษะการสอนงาน (Coaching)',
  'ทักษะการโน้มน้าวใจ (Persuasion)': 'ทักษะการโน้มน้าว (Persuasion)',
  'ทักษะการสร้างความสัมพันธ์ (Relationship Building)': 'ทักษะการสร้างสัมพันธ์ (Relationship Building)',
  'ทักษะการบริหารจัดการ (Management)': 'ทักษะการบริหารจัดการงานและทีม (Work & Team Management)',
  'ทักษะการพัฒนาองค์กร (HROD)': 'ทักษะการพัฒนาองค์กร (Organization Development)',
  'ทักษะการจัดประชุมและเขียนรายงาน (Meeting Minutes)': 'ทักษะการจัดประชุมและเขียนรายงาน (Meetings & Reports)',
};

function validSkillLabels_() {
  const out = [];
  skillGroups_().forEach(function (g) { g.items.forEach(function (i) { out.push(i.label); }); });
  return out;
}

/** หลักสูตรที่คนนี้อบรมแล้ว (ใช้ตอนกดส่งแผน) อ่านจากแคชที่หน้าเว็บโหลดไว้ */
function trainedOf_(person) { return (cacheGet_('trained_v2') || getTrained_([person]))[person.name] || []; }
/** หลักสูตรของสำนักงาน ก.พ. ที่แต่ละคนอบรมแล้ว (จากชีท Data ในไฟล์ HRD) → { ชื่อในระบบ: [ชื่อหลักสูตรในระบบ] } */
function courseKey_(n) { return String(n || '').replace(/\(\s*e-?learning\s*\)/ig, '').replace(/[\s:：\-–]+/g, '').toLowerCase(); }
function getTrained_(staff) {
  const out = {};
  try {
    const sh = hrdSS_().getSheetByName(CONFIG.TRAINED_SHEET);
    if (!sh || sh.getLastRow() < 2) return out;
    const v = sh.getDataRange().getDisplayValues(), h = v[0].map(function (x) { return String(x).trim(); });
    const ci = function (re, d) { const i = h.findIndex(function (x) { return re.test(x); }); return i >= 0 ? i : d; };
    const cN = ci(/ชื่อ/, 1), cC = ci(/หลักสูตร/, 5), cA = ci(/หน่วยงาน|ผู้จัด/, 7);
    const sys = {}, fda = {}; // sys = หลักสูตร ก.พ. · fda = หลักสูตรดิจิทัลที่ อย. จัดในปีนี้
    const all = skillCourses_();
    Object.keys(all).forEach(function (k) { (all[k] || []).forEach(function (c) { if (isOcsc_(c)) sys[courseKey_(c.name)] = c.name; else if (c.fda) fda[courseKey_(c.name)] = c.name; }); });
    const byName = {};
    staff.forEach(function (p) { byName[normName_(p.name)] = p.name; });
    v.slice(1).forEach(function (r) {
      const by = { provider: r[cA] }, src = isOcsc_(by) ? sys : isFda_(by) ? fda : null;
      if (!src) return;
      const who = byName[normName_(r[cN])], cn = src[courseKey_(r[cC])];
      if (!who || !cn) return;
      (out[who] = out[who] || []); if (out[who].indexOf(cn) < 0) out[who].push(cn);
    });
  } catch (err) { }
  return out;
}

const FRESH_AFTER = 60, DRIVE_AFTER = 600; // วินาที
function freshAge_() { return (Date.now() - Number(CacheService.getScriptCache().get('fresh_at') || 0)) / 1000; }
/** อ่านชีทจริงใหม่ทั้งหมด (หน้าเว็บเรียกเบื้องหลังหลังแสดงผลแล้ว) · ถ้าเพิ่งอ่านไปไม่ถึง 1 นาที จะใช้ชุดนั้น จึงไม่อ่านซ้ำเมื่อเปิดพร้อมกันหลายคน */
function getInitFresh() {
  if (freshAge_() > FRESH_AFTER) {
    CacheService.getScriptCache().put('fresh_at', String(Date.now()), CACHE_LONG);
    try {
      const c = readCourseData_(); MEMO_.courses = c; CacheService.getScriptCache().remove('locked_v2');
      const staff = getEligibleStaff_(); MEMO_.staff = staff; readTrained_(staff);
      delete MEMO_.regs; regs_(1);
    } catch (err) { CacheService.getScriptCache().remove('fresh_at'); throw err; }
  }
  return initData_();
}
/** อุ่นแคชไว้ล่วงหน้า: ตั้งทริกเกอร์ให้เรียกทุก 1 ชั่วโมงได้ (ไม่ตั้งก็ใช้งานได้ปกติ) คนแรกของวันจะไม่ต้องรอ */
function warmCache() { getInitFresh(); rosterCached_(); driveLinks_(DRIVE_AFTER); }
/** เตรียมข้อมูลหน้าอื่นไว้ล่วงหน้าหลังเปิดระบบ (แบบฟอร์ม หลักสูตร และหน้าติดตามผลถ้ามีในแคช) */
function getMore(pin) {
  const out = { courses: getCourses(), follow: null };
  try { out.forms = getFormsInit(); } catch (err) { out.formsError = String(err && err.message || err); }
  try { if (followHit_(CACHE_LONG)) out.follow = getFollowup(pin, true); } catch (err) { }
  try { driveLinks_(DRIVE_AFTER); } catch (err) { }
  return out;
}
/** หลังส่งแผน: เตรียมแคชแผนชุดใหม่ไว้ให้คนถัดไป */
function warmPlans() { regs_(); return true; }

/** ข้อมูลหน้าแรก: ใช้ชุดที่จำไว้ก่อน · ยังไม่มีเลย (เช่น คนแรกของวัน) จึงอ่านชีท */
function getInitData() { return cacheGet_('staff_v2') && cacheGet_('courses_v12') ? initData_() : getInitFresh(); }
function initData_() {
  const staff = staff_(), regs = regs_(), registered = {}, plans = {}, needUpdate = {}, trained = trained_(staff);
  Object.keys(regs).forEach(function (n) { registered[n] = regs[n].skills; plans[n] = regs[n].plan; if (regs[n].need) needUpdate[n] = true; });
  return {
    plans: plans, skillCourses: skillCourses_(), oldPlan: OLD_PLAN, min: CONFIG.MIN_SKILLS,
    needUpdate: needUpdate, locked: { label: CONFIG.LOCKED_SKILL, course: lockedCourse_() },
    staff: staff, mandatory: { label: skillLabel_(CONFIG.MANDATORY_TAB), tab: CONFIG.MANDATORY_TAB },
    groups: skillGroups_(), registered: registered, max: CONFIG.MAX_SKILLS, maxCourses: CONFIG.MAX_COURSES, otherLabel: CONFIG.OTHER_LABEL,
    hasAdmin: true, adminPin: !!CONFIG.ADMIN_PIN,
    digital: { more: CONFIG.DIGITAL_MORE.label, courses: FDA_DIGITAL.map(function (x) { return x.name; }), only: FDA_DIGITAL.filter(function (x) { return x.note; }).map(function (x) { return x.name; }), deadline: thaiDate_(CONFIG.DIGITAL_DEADLINE) },
    pickDeadline: thaiDate_(CONFIG.PICK_DEADLINE), pickOpen: pickOpen_(), fiscalYear: CONFIG.FISCAL_YEAR, appName: CONFIG.APP_NAME,
    trained: trained, stale: freshAge_() > FRESH_AFTER,
  };
}

function verifyAdmin(pinOrName, maybePin) {
  const pin = maybePin !== undefined ? maybePin : pinOrName;
  return !CONFIG.ADMIN_PIN || String(pin || '').trim() === String(CONFIG.ADMIN_PIN);
}

/** ลิงก์ไปชีทหลังบ้าน (เฉพาะผู้ดูแลที่ใส่รหัสถูก) */
function getAdminLinks(pin) {
  if (!verifyAdmin(pin)) return null;
  const kept = cacheGet_('links_v1');
  if (kept) return kept;
  const hrd = hrdSS_();
  const link = function (ss, sh) { return ss.getUrl() + (sh ? '#gid=' + sh.getSheetId() : ''); };
  const reg = getRegSheet_(), staff = hrd.getSheetByName(CONFIG.STAFF_SHEET), backup = getBackupSheet_();
  const regLink = { label: 'ชีทลงทะเบียนทักษะ', url: link(backupSS_(), reg) };
  const backupLink = { label: 'ประวัติการส่ง (Backup)', url: link(backupSS_(), backup) };
  const staffLink = { label: 'ชีทรายชื่อบุคลากร', url: link(hrd, staff) };
  const courseLink = { label: 'ไฟล์หลักสูตร', url: SpreadsheetApp.openById(CONFIG.COURSE_SPREADSHEET_ID).getUrl() };
  const out = {
    register: [regLink, staffLink, backupLink],
    courses: [courseLink],
    dashboard: [regLink, staffLink, backupLink],
    follow: [{ label: 'ชีทผลการอบรม IDP 70', url: link(backupSS_(), getFollowSheet_()) }, regLink],
    knowledge: knowledgeLinks_(),
    ojt: ojtLinks_(),
  };
  cacheSet_('links_v1', out, CACHE_LONG);
  return out;
}

function knowledgeLinks_() {
  try {
    if (typeof getSheet_ !== 'function') return [];
    const sh = getSheet_();
    return [{ label: 'แท็บแบบฟอร์มบันทึกความรู้ (ไฟล์ Backup IDP)', url: sh.getParent().getUrl() + '#gid=' + sh.getSheetId() }];
  } catch (e) { return []; }
}

/** ทะเบียนรายชื่อสำหรับช่องเลือกชื่อในแบบฟอร์ม เก็บแคช 10 นาที (ตอนส่งแบบฟอร์มยังตรวจกับชีทจริงทุกครั้ง) */
function rosterCached_() {
  if (typeof rosterPublic_ !== 'function') throw new Error('ยังไม่ได้เพิ่มไฟล์สคริปต์ Knowledge ในโปรเจกต์ Apps Script');
  const cache = CacheService.getScriptCache(), hit = cache.get('roster_v1');
  if (hit) return JSON.parse(hit);
  const out = rosterPublic_();
  try { cache.put('roster_v1', JSON.stringify(out), 600); } catch (err) { Logger.log('เก็บแคชรายชื่อไม่ได้: %s', err); }
  return out;
}
/** ข้อมูลของทั้ง 2 แบบฟอร์มในครั้งเดียว (หน้าเว็บเรียกล่วงหน้าตั้งแต่เปิดระบบ) */
function getFormsInit() {
  return { people: rosterCached_(), knowledge: getKnowledgeInit_(), ojt: getOjtInit_() };
}

/** ข้อมูลสำหรับหน้า "แบบฟอร์มบันทึกความรู้" (ตัวแปร FIELDS ฯลฯ อยู่ในไฟล์สคริปต์ Knowledge) */
function getKnowledgeInit_() {
  if (typeof FIELDS === 'undefined') {
    throw new Error('ยังไม่ได้เพิ่มไฟล์สคริปต์ Knowledge ในโปรเจกต์ Apps Script');
  }
  return {
    fields: FIELDS.map(function (f) {
      return { key: f.key, type: f.type, section: f.section, hint: f.hint || '', ph: f.ph || '', options: f.options || [] };
    }),
    levelByPos: typeof LEVEL_BY_POS !== 'undefined' ? LEVEL_BY_POS : {},
    groupByPos: typeof GROUP_BY_POS !== 'undefined' ? GROUP_BY_POS : {},
  };
}

/** หน้า "หลักสูตรแนะนำ" จัดตามหมวดทักษะชุดเดียวกับหน้าเลือกทักษะ */
function getCourses() {
  const data = getCourseData_(), byTab = {}, out = [], orphans = [];
  data.forEach(function (s) { byTab[s.tab] = s; });
  function pack(tab, label, mandatory, categories) {
    categories = categories.filter(function (c) { return c.courses.length > 0; });
    const total = categories.reduce(function (n, c) { return n + c.courses.length; }, 0);
    if (total) out.push({ tab: tab, label: label, mandatory: !!mandatory, total: total, categories: categories });
  }
  const mand = byTab[CONFIG.MANDATORY_TAB];
  if (mand) pack(mand.tab, skillLabel_(mand.tab), true, withFdaDigital_(mand.categories).map(function (c) { return { name: c.name, courses: markBest_(c.courses) }; }));
  const groups = [], used = {};
  skillGroupDefs_().forEach(function (g) {
    const cats = [];
    g.items.forEach(function (it) {
      const src = byTab[it.srcTab], seen = {}, courses = [];
      const add = function (c) { const k = c.name + '|' + c.link; if (!seen[k]) { seen[k] = true; courses.push(c); } };
      (EXTRA_COURSES[it.label] || []).forEach(function (x) {
        add({ name: x.name, level: x.level || '', provider: x.provider || '', duration: x.duration || '', cert: x.cert || '', end: '', access: x.access || '', rec: true, link: x.link || '', about: x.about || '' });
      });
      if (src) src.categories.forEach(function (c) {
        if (it.srcCats.indexOf(c.name) >= 0) { used[it.srcTab + '|' + c.name] = true; c.courses.forEach(add); }
      });
      cats.push({ name: it.cat, courses: it.label === CONFIG.LOCKED_SKILL ? courses.map(function (c) { return Object.assign({}, c, { must: true }); }) : markBest_(courses) }); // must = กอง คบ. ต้องอบรมหลักสูตรนี้ตามแผน IDP ปี 70
    });
    groups.push({ g: g, cats: cats });
  });
  // หลักสูตรที่ติ๊ก "แนะนำ" แต่หมวดหมู่ยังไม่ได้จับคู่กับทักษะใด → แสดงต่อท้ายกลุ่มของแท็บนั้น (หลักสูตรไม่หาย)
  data.forEach(function (s) {
    if (s.mandatory || s.other) return;
    const home = groups.filter(function (x) { return x.g.tab === s.tab; })[0] ||
      groups.filter(function (x) { return x.g.items.some(function (it) { return it.srcTab === s.tab; }); })[0];
    s.categories.forEach(function (c) {
      if (used[s.tab + '|' + c.name]) return;
      used[s.tab + '|' + c.name] = true;
      if (home) home.cats.push(c); else orphans.push(c);
    });
  });
  groups.forEach(function (x) { pack(x.g.tab, x.g.label, false, x.cats); });
  const other = byTab[CONFIG.OTHER_TAB];
  if (other || orphans.length) pack(CONFIG.OTHER_TAB, skillLabel_(CONFIG.OTHER_TAB), false, (other ? other.categories : []).concat(orphans));
  return out;
}

/* หลักสูตรทักษะดิจิทัลที่ อย. จัดอบรมในปีงบประมาณนี้ (แนะนำเป็นอันดับแรกของแต่ละด้าน)
 * cat = หมวดหมู่ในแท็บ "เทคโนโลยี" · เมื่อได้ลิงก์หรือระยะเวลาแล้ว ให้ใส่ใน link / duration */
const FDA_PROVIDER = 'สำนักงานคณะกรรมการอาหารและยา (อย.)';
const FDA_CERT = 'บันทึกประวัติลง DPIS';
const FDA_ABOUT = 'หลักสูตรที่ อย. จัดอบรมในปีงบประมาณ พ.ศ. ' + CONFIG.FISCAL_YEAR + '\nบันทึกประวัติลง DPIS ไม่ต้องทำแบบฟอร์ม\nกลุ่มพัฒนาระบบจะรวบรวมรายชื่อผู้ผ่านการอบรมจากศูนย์ข้อมูลและสารสนเทศ';
const FDA_DIGITAL = [
  { cat: 'AI', name: 'FDA Workspace Hackathon & Showcase', link: '', duration: '', note: 'หลักสูตรนี้เฉพาะคนที่ลงทะเบียนแข่งเท่านั้น' }, // note = หมายเหตุสีแดงในกล่องหลักสูตร และไม่ขึ้นป้ายแนะนำ
  { cat: 'AI', name: 'GenAI', link: '', duration: '' },
  { cat: 'Cyber Security', name: 'Cyber Security Awareness (e-Learning)', link: '', duration: '' },
  { cat: 'Data Governance', name: 'Data Governance', link: '', duration: '' },
];
function withFdaDigital_(categories) {
  const out = categories.map(function (c) { return { name: c.name, courses: c.courses.slice() }; });
  FDA_DIGITAL.forEach(function (x) {
    let cat = out.filter(function (c) { return c.name === x.cat; })[0];
    if (!cat) { cat = { name: x.cat, courses: [] }; out.push(cat); }
    if (cat.courses.some(function (c) { return isFda_(c) && courseKey_(c.name) === courseKey_(x.name); })) return;
    cat.courses.unshift({ name: x.name, level: '', provider: FDA_PROVIDER, duration: x.duration, cert: FDA_CERT, end: '', access: '', rec: true, link: x.link, about: FDA_ABOUT, fda: true, note: x.note || '' });
  });
  // ด้านที่มีหลักสูตรของ อย. ขึ้นก่อน ตามลำดับใน FDA_DIGITAL
  const rank = function (c) { const i = FDA_DIGITAL.findIndex(function (x) { return x.cat === c.name; }); return i < 0 ? FDA_DIGITAL.length : i; };
  return out.map(function (c, i) { return { c: c, i: i }; }).sort(function (a, b) { return rank(a.c) - rank(b.c) || a.i - b.i; }).map(function (x) { return x.c; });
}

/* หลักสูตร/แหล่งเรียนรู้ที่กำหนดเพิ่มเอง (ไม่อยู่ในไฟล์หลักสูตร) · key = ชื่อทักษะใน SKILL_ITEMS */
const NO_CERT = 'ไม่มีใบประกาศ';
const KBS = 'คลังความรู้ คบส. (กอง คบ.)';
const EXTRA_COURSES = {
  'ความรู้เกี่ยวกับผลิตภัณฑ์สุขภาพ (Health Product Knowledge)': [
    { name: 'คลังความรู้ คบส.: ความรู้เกี่ยวกับผลิตภัณฑ์สุขภาพ', provider: KBS, link: 'https://kbs.fda.moph.go.th/knowleadge-kbs/category/fda09', cert: NO_CERT },
  ],
  'การดำเนินงานคุ้มครองผู้บริโภคด้านผลิตภัณฑ์สุขภาพ (Consumer Protection Operations)': [
    { name: 'คลังความรู้ คบส.: การดำเนินงานคุ้มครองผู้บริโภค', provider: KBS, link: 'https://kbs.fda.moph.go.th/knowleadge-kbs/category/hard-skills1', cert: NO_CERT },
  ],
  'การกำกับดูแลผลิตภัณฑ์สุขภาพก่อนออกสู่ตลาด (Pre-Marketing)': [
    { name: 'คลังความรู้ คบส.: การกำกับดูแลผลิตภัณฑ์สุขภาพก่อนออกสู่ตลาด (Pre-Marketing)', provider: KBS, link: 'https://kbs.fda.moph.go.th/knowleadge-kbs/category/1467', cert: NO_CERT },
  ],
  'การกำกับดูแลผลิตภัณฑ์สุขภาพหลังออกสู่ตลาด (Post-Marketing)': [
    { name: 'คลังความรู้ คบส.: การกำกับดูแลผลิตภัณฑ์สุขภาพหลังออกสู่ตลาด (Post-Marketing)', provider: KBS, link: 'https://kbs.fda.moph.go.th/knowleadge-kbs/category/post-marketing', cert: NO_CERT },
  ],
};

/** any = ใช้ชุดที่จำไว้ได้ทุกอายุ (แสดงก่อน แล้วหน้าเว็บเรียกอีกครั้งเพื่อตรวจกับชีทจริง) */
function getDashboard(pin, any) {
  if (!verifyAdmin(pin)) throw new Error('หน้านี้สำหรับผู้ดูแลระบบเท่านั้น');
  const staff = staff_(), regs = regs_(any ? CACHE_LONG : 30), groups = {}, order = [];
  const base = [CONFIG.LOCKED_SKILL, skillLabel_(CONFIG.MANDATORY_TAB)];
  staff.forEach(function (p) {
    if (!groups[p.group]) { groups[p.group] = []; order.push(p.group); }
    const r = regs[p.name];
    groups[p.group].push({
      name: p.name, position: p.position, role: p.role, group: p.group, rank: p.rank,
      done: !!r, need: !!(r && r.need), time: r ? r.time : '',
      courses: r ? r.plan.map(function (it) { return (it.courses || []).map(function (c) { return c.name; }); }) : [], // หลักสูตรของแต่ละทักษะ (ลำดับเดียวกับ skills)
      skills: r ? r.skills : base.slice(), // ยังไม่ส่งแผน = มีทักษะบังคับ 2 ทักษะรอไว้แล้ว
    });
  });
  const list = order.map(function (g) {
    const people = groups[g].sort(function (a, b) {
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.name.localeCompare(b.name, 'th');
    });
    return { group: g, total: people.length, done: people.filter(function (x) { return x.done; }).length, people: people };
  });
  const total = staff.length, done = list.reduce(function (n, g) { return n + g.done; }, 0);
  const counts = {}, otherPrefix = CONFIG.OTHER_LABEL + ':';
  staff.forEach(function (p) {
    if (!regs[p.name]) return;
    regs[p.name].skills.forEach(function (s) {
      const key = s.indexOf(otherPrefix) === 0 ? CONFIG.OTHER_LABEL : s;
      counts[key] = (counts[key] || 0) + 1;
    });
  });
  // ทักษะดิจิทัลและทักษะโน้มน้าวเป็นทักษะบังคับ → นับเป็นข้าราชการทุกคน และขึ้นสองอันดับแรกเสมอ
  base.forEach(function (k) { delete counts[k]; });
  Object.keys(counts).forEach(function (k) { if (k.indexOf(CONFIG.OTHER_LABEL) === 0 && k !== CONFIG.OTHER_LABEL) { counts[CONFIG.OTHER_LABEL] = (counts[CONFIG.OTHER_LABEL] || 0) + counts[k]; delete counts[k]; } });
  const popular = base.map(function (k) { return { skill: k, count: total, mandatory: true }; }).concat(Object.keys(counts).map(function (k) { return { skill: k, count: counts[k] }; })
    .sort(function (a, b) { return b.count - a.count; }));
  return { total: total, done: done, groups: list, popular: popular, updated: Utilities.formatDate(new Date(), 'Asia/Bangkok', 'd/M/yyyy HH:mm') };
}

/**
 * แจ้งเตือนผู้ดูแล: รายการส่งแผนล่าสุดจากชีทประวัติ (ใหม่สุดก่อน) หน้าเว็บเรียกซ้ำเป็นระยะ จึงอ่านจากแคชเป็นหลัก
 * แคชถูกล้างทุกครั้งที่มีคนส่งแผน (writePlan_)
 */
function getActivity(pin) {
  if (!verifyAdmin(pin)) throw new Error('หน้านี้สำหรับผู้ดูแลระบบเท่านั้น');
  const cache = CacheService.getScriptCache(), hit = cache.get('act_v1');
  if (hit) return JSON.parse(hit);
  const sh = getBackupSheet_(), last = sh.getLastRow(), from = Math.max(2, last - 149), items = [];
  const must = [skillLabel_(CONFIG.MANDATORY_TAB), CONFIG.LOCKED_SKILL].map(thaiOf_);
  const rows = last >= from ? sh.getRange(from, 1, last - from + 1, BACKUP_HEADERS.length).getDisplayValues() : [];
  const reg = regs_(), cleared = {}; // ข้อมูลที่ถูกล้างแล้วไม่แสดงในหน้าเว็บ (ยังอยู่ในชีทประวัติ)
  for (let i = rows.length - 1; i >= 0 && items.length < 30; i--) {
    const v = rows[i], src = v[15];
    if (src.indexOf('แอดมินล้าง') === 0) cleared[v[1]] = true;
    if (!reg[v[1]] || cleared[v[1]] || v[16] !== CONFIG.FISCAL_YEAR) continue;
    items.push({ row: from + i, time: v[0], name: v[1], group: v[3], edit: src.indexOf('แก้ไข') === 0, admin: src.indexOf('แอดมินเลือก') >= 0,
      skills: [4, 6, 8, 10, 12].map(function (k) { return v[k]; }).filter(function (x) { return x && must.indexOf(thaiOf_(x)) < 0; }) });
  }
  const out = { last: last, items: items };
  try { cache.put('act_v1', JSON.stringify(out), 300); } catch (err) { Logger.log('เก็บแคชไม่ได้: %s', err); }
  return out;
}

function pickOpen_() {
  if (!CONFIG.PICK_DEADLINE) return true;
  return new Date().getTime() <= new Date(CONFIG.PICK_DEADLINE + 'T23:59:59+07:00').getTime();
}
/** '2027-01-06' → '6 ม.ค. 70' */
function thaiDate_(d) {
  if (!d) return '';
  const p = d.split('-').map(Number);
  const m = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  return p[2] + ' ' + m[p[1] - 1] + ' ' + String(p[0] + 543).slice(-2);
}

/**
 * บันทึกแผน IDP ที่เลือกเอง
 * plan = { items: [{ skill, courses: [ชื่อหลักสูตร], other: 'หลักสูตรอื่นๆ ที่พิมพ์เอง' }], others: ['ทักษะ/หลักสูตรอื่นๆ ที่พิมพ์เอง'] }
 */
function submitPlan(name, plan) { return savePlan_(name, plan, false); }
/** ผู้ดูแลระบบเลือกหรือแก้ไขทักษะแทนบุคลากร (ทำได้ตลอด แม้เลยกำหนดหรือเจ้าของแผนส่งแล้ว และบันทึกในประวัติว่าแอดมินเป็นผู้เลือก) */
function submitPlanFor(pin, name, plan) {
  if (!verifyAdmin(pin)) throw new Error('หน้านี้สำหรับผู้ดูแลระบบเท่านั้น');
  return savePlan_(name, plan, true);
}
function savePlan_(name, plan, byAdmin) {
  MEMO_.saving = true; // ใช้หลักสูตรชุดที่แคชไว้
  const person = eligiblePerson_(name);
  plan = plan || {};
  const valid = validSkillLabels_(), mandatory = skillLabel_(CONFIG.MANDATORY_TAB), sc = skillCourses_();
  const clip = function (t) { return String(t || '').replace(/\s+/g, ' ').trim().slice(0, 200); };
  const items = [], seen = {}, done = trainedOf_(person);
  // ทักษะโน้มน้าว: ระบบใส่ทักษะและหลักสูตรให้เอง ไม่รับค่าจากหน้าเว็บ
  // ทักษะดิจิทัล: ไม่ต้องเลือกหลักสูตร (อย. จัดอบรม) · ผู้ที่เคยเลือกหลักสูตรไว้ก่อนหน้านี้ คงหลักสูตรเดิมไว้
  const rawItems = (plan.items || []).filter(function (it) { return it && it.skill !== CONFIG.LOCKED_SKILL && it.skill !== mandatory; });
  // ผู้ดูแลระบบแก้หลักสูตรดิจิทัลให้ได้ (กรณีแจ้งขออบรมหลักสูตรอื่น) · ไม่ส่งมา = คงเดิม · ส่งรายการว่าง = เอาออก
  const dgIn = byAdmin && (plan.items || []).filter(function (it) { return it && it.skill === mandatory; })[0];
  if (dgIn && ((dgIn.courses || []).length || clip(dgIn.other))) rawItems.unshift(dgIn);
  else items.push({ skill: mandatory, courses: [] }); // ไม่ส่งมา: writePlan_ ใส่หลักสูตรเดิมกลับให้
  rawItems.forEach(function (it) {
    const skill = String((it && it.skill) || '').trim();
    if (seen[skill] || (valid.indexOf(skill) < 0 && skill !== mandatory)) return;
    seen[skill] = true;
    const list = sc[skill] || [], courses = [];
    (it.courses || []).forEach(function (n) {
      const c = list.filter(function (x) { return x.name === n; })[0];
      if (c && done.indexOf(c.name) >= 0) throw new Error('ท่านอบรมหลักสูตร "' + c.name + '" ไปแล้ว กรุณาเลือกหลักสูตรอื่น');
      if (c && !courses.some(function (y) { return y.name === c.name; })) courses.push({ name: c.name, link: c.link, provider: c.provider, duration: c.duration, cert: c.cert });
    });
    const other = clip(it.other);
    if (other) courses.push({ name: other, other: true });
    if (!courses.length) throw new Error('กรุณาเลือกหลักสูตรของ "' + thaiOf_(skill) + '" อย่างน้อย 1 หลักสูตร หรือระบุหลักสูตรอื่นๆ');
    items.push({ skill: skill, courses: courses });
  });
  (plan.others || []).forEach(function (o) {
    // o = { skill: 'ทักษะที่ต้องการพัฒนา', course: 'ชื่อหลักสูตรหรือหัวข้อ' } (รองรับแบบเดิมที่เป็นข้อความเดียว)
    const sk = clip(typeof o === 'string' ? o : o && o.skill), cs = clip(typeof o === 'string' ? o : o && o.course);
    if (!sk && !cs) return;
    if (!sk) throw new Error('กรุณาพิมพ์ชื่อทักษะที่ต้องการพัฒนาในช่อง "ทักษะอื่นๆ"');
    if (!cs) throw new Error('กรุณาพิมพ์ชื่อหลักสูตรหรือหัวข้อของทักษะ "' + sk + '"');
    const skill = CONFIG.OTHER_LABEL + ': ' + sk;
    if (seen[skill]) return; seen[skill] = true;
    items.push({ skill: skill, courses: [{ name: cs, other: true }] });
  });
  const all = withLocked_(items, lockedCourse_());
  if (all.length < CONFIG.MIN_SKILLS) throw new Error('กรุณาเลือกทักษะเพิ่มเติมอย่างน้อย 1 ทักษะ (ไม่เกิน ' + (CONFIG.MAX_SKILLS - 2) + ' ทักษะ)');
  if (all.length > CONFIG.MAX_SKILLS) throw new Error('เลือกทักษะเพิ่มเติมได้ไม่เกิน ' + (CONFIG.MAX_SKILLS - 2) + ' ทักษะ');
  const picked = items.reduce(function (n, it) { return n + (it.skill === mandatory ? 0 : it.courses.length); }, 0);
  if (picked > CONFIG.MAX_COURSES) throw new Error('เลือกหลักสูตรของทักษะเพิ่มเติมรวมได้ไม่เกิน ' + CONFIG.MAX_COURSES + ' หลักสูตร (ขณะนี้เลือก ' + picked + ' หลักสูตร)');
  return writePlan_(person, all, byAdmin ? 'แอดมินเลือกทักษะแทน' : 'เลือกทักษะ (โน้มน้าว + ดิจิทัล + ทักษะเพิ่มเติม)', byAdmin, !dgIn);
}

/**
 * แอดมินล้างผลการเลือกทักษะรายคน เพื่อให้เลือกใหม่ได้
 * ลำดับ: บันทึกแผนและผลเดิมลงชีทประวัติก่อน → ชีทผลการอบรมกลับเป็นค่าเริ่มต้น → ลบแถวของคนนั้นออกจากชีทลงทะเบียน
 */
function resetPlan(pin, name) {
  if (!verifyAdmin(pin)) throw new Error('หน้านี้สำหรับผู้ดูแลระบบเท่านั้น');
  const person = eligiblePerson_(name), base = withLocked_([], lockedCourse_()), lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = getRegSheet_(), last = sh.getLastRow(), PAIRS = 10; // 5 ทักษะ × (ทักษะ, หลักสูตร)
    const mine = (last > 1 ? sh.getRange(2, 1, last - 1, REG_HEADERS.length).getDisplayValues() : [])
      .map(function (r, i) { return { r: r, row: i + 2 }; }).filter(function (x) { return String(x.r[1]).trim() === person.name; });
    if (!mine.length) throw new Error(person.name + ' ยังไม่ได้ส่งผลการเลือกทักษะ หรือถูกล้างไปแล้ว กรุณากดรีเฟรช');
    const fs = getFollowSheet_(), fl = fs.getLastRow(), names = fl > 1 ? fs.getRange(2, 1, fl - 1, 1).getDisplayValues() : [];
    let k = -1;
    names.forEach(function (r, i) { if (k < 0 && String(r[0]).trim() === person.name) k = i + 2; });
    const old = k > 0 ? fs.getRange(k, 4, 1, FOLLOW_MAX * 3).getDisplayValues()[0] : [], res = [];
    for (let i = 0; i < FOLLOW_MAX; i++) if (old[i * 3]) res.push(old[i * 3] + ' = ' + old[i * 3 + 2]);
    const now = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'd/M/yyyy HH:mm:ss'), bk = getBackupSheet_();
    mine.forEach(function (x) {
      bk.appendRow([now, person.name, person.position, person.group].concat(x.r.slice(4, 4 + PAIRS).map(safeCell_),
        [x.r[4 + PAIRS], 'แอดมินล้างผลการเลือก (ข้อมูลในแถวนี้คือแผนเดิม)' + (res.length ? ' · ผลการอบรมเดิม: ' + res.join(', ') : ''), CONFIG.FISCAL_YEAR]));
    });
    if (k > 0) {
      const cells = [];
      for (let i = 0; i < FOLLOW_MAX; i++) {
        const it = base[i];
        cells.push(it ? safeCell_(thaiOf_(it.skill)) : '', it ? safeCell_(it.courses.map(function (c) { return c.name; }).join(', ')) : '', it ? STATUS.fail : '');
      }
      fs.getRange(k, 4, 1, cells.length).setValues([cells]);
      fs.getRange(k, FOLLOW_COL.time).setValue('');
    }
    mine.reverse().forEach(function (x) { sh.deleteRow(x.row); });
    SpreadsheetApp.flush(); bump_(['reg', 'fol']); CacheService.getScriptCache().remove('act_v1');
  } finally {
    lock.releaseLock();
  }
  return getDashboard(pin);
}

function eligiblePerson_(name) {
  name = String(name || '').trim();
  const find = function (list) { return (list || []).filter(function (p) { return p.name === name; })[0]; };
  const person = find(cacheGet_('staff_v2')) || find(getEligibleStaff_()); // ไม่พบในแคช จึงอ่านชีทรายชื่อ
  if (!person) throw new Error('ไม่พบชื่อนี้ในรายชื่อผู้มีสิทธิ์ลงทะเบียน');
  return person;
}

function planText_(items) {
  return items.map(function (it) {
    return thaiOf_(it.skill) + ': ' + (it.courses.length ? it.courses.map(function (c) { return c.name + (c.other ? ' (ระบุเอง)' : ''); }).join(', ') : 'เลือกเรียนหลักสูตรใดก็ได้ในหมวดนี้');
  }).join('\n');
}

/** อ่านชีทลงทะเบียนครั้งเดียวขณะล็อก (กันส่งซ้ำ) แล้วเขียนแผนและประวัติ · keepDigital = คงหลักสูตรดิจิทัลเดิมในแผน */
function writePlan_(person, items, source, byAdmin, keepDigital) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  let type;
  try {
    const now = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'd/M/yyyy HH:mm:ss');
    const sh = getRegSheet_(), regs = getRegistrations_(), existing = regs[person.name];
    // เจ้าของแผน: ส่งได้ครั้งเดียวภายในกำหนด (ยกเว้นแผนเดิมที่ยังไม่ครบตามหลักเกณฑ์ ให้ปรับได้) · ผู้ดูแลระบบแก้ไขได้ตลอด
    if (!byAdmin && existing && !existing.need) throw new Error('ท่านส่งแผนแล้ว ไม่สามารถแก้ไขเองได้ หากต้องการแก้ไข โปรดติดต่อกลุ่มพัฒนาระบบ กอง คบ.');
    if (!byAdmin && !pickOpen_()) throw new Error('หมดเวลาเลือกทักษะและหลักสูตรแล้ว (ภายในวันที่ ' + thaiDate_(CONFIG.PICK_DEADLINE) + ') โปรดติดต่อกลุ่มพัฒนาระบบ กอง คบ.');
    const mand = skillLabel_(CONFIG.MANDATORY_TAB), oldDg = keepDigital && existing && existing.plan.filter(function (it) { return it.skill === mand; })[0];
    if (oldDg) items = items.map(function (it) { return it.skill === mand ? oldDg : it; });
    const skills = items.map(function (it) { return it.skill; }), pairs = skillCoursePairs_(items), json = JSON.stringify(items);
    const W = REG_HEADERS.length, hist = getBackupSheet_();
    if (existing) {
      const firstTime = existing.first;
      sh.getRange(existing.row, 1, 1, W).setValues([[firstTime, person.name, person.position, person.group].concat(pairs, [skills.length, now, source, CONFIG.FISCAL_YEAR, json])]);
      type = 'แก้ไข';
    } else {
      sh.getRange(sh.getLastRow() + 1, 1, 1, W).setValues([[now, person.name, person.position, person.group].concat(pairs, [skills.length, now, source, CONFIG.FISCAL_YEAR, json])]);
      type = 'ลงทะเบียนใหม่';
    }
    hist.appendRow([now, person.name, person.position, person.group].concat(pairs, [skills.length, type + ' · ' + source, CONFIG.FISCAL_YEAR]));
    SpreadsheetApp.flush(); bump_(['reg']); CacheService.getScriptCache().remove('act_v1'); // ให้หน้าผู้ดูแลเห็นรายการใหม่ทันที
    if (items.length > 3) try { [sh, hist].forEach(function (x) { hideUnusedSkills_(x, 11, 4, 1, true); }); } catch (err) { Logger.log('แสดงคอลัมน์ไม่ได้: %s', err); }
  } finally {
    lock.releaseLock();
  }
  return { ok: true, name: person.name, skills: items.map(function (it) { return it.skill; }), plan: items, source: source, type: type };
}

/* ===== ติดตามผล IDP ปี 70 · แท็บ "ผลการอบรม IDP 70" ในไฟล์ Backup ===== */
function getFollowSheet_() {
  const ss = backupSS_();
  let sh = ss.getSheetByName(FOLLOW_SHEET);
  if (!sh) sh = ss.insertSheet(FOLLOW_SHEET);
  const W = FOLLOW_HEADERS.length, maxC = sh.getMaxColumns();
  if (maxC < W) sh.insertColumnsAfter(maxC, W - maxC);
  const head = sh.getRange(1, 1, 1, W).getDisplayValues()[0];
  if (String(head[5]).trim() !== FOLLOW_HEADERS[5]) {
    if (String(head[0]).trim()) migrateFollow_(sh);
    sh.getRange(1, 1, 1, W).setValues([FOLLOW_HEADERS]).setFontWeight('bold').setBackground('#7c2d12').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
/** ย้ายชีทแบบเดิม (ผลเดียวต่อคน) มาเป็นผลรายทักษะ โดยสำเนาชีทเดิมเก็บไว้ก่อน */
function migrateFollow_(sh) {
  sh.copyTo(sh.getParent()).setName(sh.getName() + ' (รูปแบบเดิม ' + Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd-HHmmss') + ')');
  const last = sh.getLastRow(), W = FOLLOW_HEADERS.length;
  const old = last > 1 ? sh.getRange(2, 1, last - 1, 8).getDisplayValues() : [];
  const rows = old.filter(function (r) { return String(r[0]).trim(); }).map(function (r) {
    const sk = String(r[3]).split('\n'), co = String(r[4]).split('\n'), res = statusKey_(r[5]), out = [r[0], r[1], r[2]];
    for (let i = 0; i < FOLLOW_MAX; i++) out.push(safeCell_(sk[i]), safeCell_(co[i]), sk[i] ? STATUS[res] : '');
    return out.concat(['', '', '', r[6], r[7]]);
  });
  const all = sh.getRange(1, 1, Math.max(last, 1), W);
  all.clearContent();
  try { all.clearDataValidations(); } catch (err) { }
  if (rows.length) sh.getRange(2, 1, rows.length, W).setValues(rows);
}
/** กันข้อความที่ผู้ใช้พิมพ์เองกลายเป็นสูตรในชีท */
function safeCell_(v) { v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) ? "'" + v : v; }
/** สูตรในชีท: % ที่ผ่าน, หลอดความคืบหน้า, ผลรวม (แก้ผลรายทักษะในชีทแล้วเปลี่ยนตามทันที) */
function followFormulas_(row) {
  const sk = ['D', 'G', 'J', 'M', 'P'], rs = ['F', 'I', 'L', 'O', 'R'];
  const total = sk.map(function (c) { return '(' + c + row + '<>"")'; }).join('+');
  const done = rs.map(function (c, i) { return '(' + sk[i] + row + '<>"")*(' + c + row + '="' + STATUS.pass + '")'; }).join('+');
  // ตัวหารอย่างน้อย 3 ทักษะ: คนที่ยังไม่เลือกทักษะที่ 3 จะยังไม่ถึง 100%
  return ['=(' + done + ')/MAX(' + CONFIG.MIN_SKILLS + ',' + total + ')',
    '=SPARKLINE(S' + row + ',{"charttype","bar";"max",1;"color1","#22c55e"})',
    '=IF(S' + row + '=1,"' + STATUS.pass + '","' + STATUS.fail + '")'];
}
function followPct_(skills) {
  return Math.round(skills.filter(function (x) { return x.pass; }).length / Math.max(CONFIG.MIN_SKILLS, skills.length) * 100);
}
/** จัดชีทให้มีข้าราชการครบทุกคน (เรียงตามรายชื่อ) อัปเดตทักษะ/หลักสูตรล่าสุด และคงผลรายทักษะเดิมไว้ */
function syncFollow_() {
  const staff = staff_(), W = FOLLOW_HEADERS.length, drive = driveLinks_(DRIVE_AFTER), base = withLocked_([], lockedCourse_());
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const just = followHit_(15); if (just) return just; // คนอื่นเพิ่งอ่านเสร็จระหว่างรอคิว: ใช้ชุดเดียวกัน
    const rev = rev_(FOLLOW_REV), regs = getRegistrations_(); // อ่านแผนจากชีทจริงขณะล็อก ก่อนเขียนชีทผล
    const sh = getFollowSheet_(), last = sh.getLastRow(), old = {}, oldOrder = [];
    if (last > 1) sh.getRange(2, 1, last - 1, W).getDisplayValues().forEach(function (r) {
      const n = String(r[0]).trim(); if (!n) return; old[n] = r; oldOrder.push(n);
    });
    const seen = {}, rows = [], people = [];
    const push = function (left, cells, time, year) {
      rows.push(left.concat(cells, followFormulas_(rows.length + 2), [time, year]));
    };
    staff.forEach(function (p) {
      seen[p.name] = true;
      const r = regs[p.name], items = (r ? r.plan : base).slice(0, FOLLOW_MAX); // ยังไม่ส่งแผน: ขึ้นทักษะบังคับ 2 ทักษะไว้ให้
      const o = old[p.name], prev = {};
      // ผลเดิมผูกกับ "ทักษะ + หลักสูตร": ถ้าเปลี่ยนหลักสูตรภายหลัง จะเริ่มเป็นไม่ผ่านใหม่
      if (o) for (let i = 0; i < FOLLOW_MAX; i++) if (o[3 + i * 3]) prev[o[3 + i * 3] + '|' + o[4 + i * 3]] = statusKey_(o[5 + i * 3]) === 'pass';
      const cells = [], skills = [];
      for (let i = 0; i < FOLLOW_MAX; i++) {
        const it = items[i];
        if (!it) { cells.push('', '', ''); continue; }
        const names = (it.courses || []).map(function (c) { return c.name; }), sk = thaiOf_(it.skill), co = names.join(', ');
        const pass = !!prev[sk + '|' + co];
        cells.push(safeCell_(sk), safeCell_(co), STATUS[pass ? 'pass' : 'fail']);
        skills.push({ skill: it.skill, courses: names, pass: pass });
      }
      push([p.name, p.position, p.group], cells, o ? o[FOLLOW_COL.time - 1] : '', CONFIG.FISCAL_YEAR);
      const pct = followPct_(skills);
      people.push({ name: p.name, position: p.position, role: p.role, group: p.group, registered: !!r, need: !!(r && r.need), percent: pct, status: pct === 100 ? 'pass' : 'fail', pass: pct === 100,
        drive: driveFor_(drive, p.name), skills: skills });
    });
    // คนที่ไม่อยู่ในรายชื่อแล้ว เก็บไว้ท้ายตาราง
    oldOrder.forEach(function (n) {
      if (seen[n]) return; seen[n] = true; const o = old[n];
      push(o.slice(0, 3), o.slice(3, 3 + FOLLOW_MAX * 3).map(safeCell_), o[FOLLOW_COL.time - 1], o[FOLLOW_COL.year - 1]);
    });
    // ข้อมูลเหมือนในชีทอยู่แล้ว → ไม่เขียนซ้ำ (หน้าเปิดเร็วขึ้น และไม่กั้นคนที่กำลังส่งแผน)
    const plain = function (v) { return String(v == null ? '' : v).replace(/^'/, ''); };
    const same = rows.length === last - 1 && rows.every(function (r, i) {
      const o = old[plain(r[0])];
      return o && oldOrder[i] === plain(r[0]) && String(o[FOLLOW_COL.pct - 1]).trim() && r.every(function (v, j) { return (j >= FOLLOW_COL.pct - 1 && j < FOLLOW_COL.status) || plain(v) === plain(o[j]); });
    });
    if (rows.length && !same) {
      sh.getRange(2, 1, rows.length, W).setValues(rows);
      try {
        const rule = SpreadsheetApp.newDataValidation().requireValueInList([STATUS.pass, STATUS.fail], true).build();
        for (let i = 0; i < FOLLOW_MAX; i++) sh.getRange(2, followResCol_(i), rows.length, 1).setDataValidation(rule);
        sh.getRange(2, FOLLOW_COL.pct, rows.length, 1).setNumberFormat('0%');
        followColors_(sh);
        hideUnusedSkills_(sh, 13, 6, rows.length);
      } catch (err) { Logger.log('จัดรูปแบบชีทผลการอบรมไม่ได้: %s', err); }
    }
    return snapPut_('follow_v1', rev, people);
  } finally {
    lock.releaseLock();
  }
}
/** คอลัมน์ทักษะที่ 4-5: ซ่อนไว้เมื่อยังไม่มีข้อมูล และแสดงคืนเมื่อมีผู้เลือกเกิน 3 ทักษะ (ไม่ลบคอลัมน์) */
function hideUnusedSkills_(sh, col, n, rows, known) { // known = รู้อยู่แล้วว่ามีข้อมูล ไม่ต้องอ่านชีท
  const props = PropertiesService.getScriptProperties(), key = 'HIDE45_' + sh.getSheetId(), hidden = props.getProperty(key) === '1';
  const used = known || rows > 0 && sh.getRange(2, col, rows, n).getDisplayValues().some(function (r) { return r.some(function (v) { return String(v).trim(); }); });
  if (used === !hidden) return;
  if (used) sh.showColumns(col, n); else sh.hideColumns(col, n);
  props.setProperty(key, used ? '0' : '1');
}
/** สีพาสเทลในชีท: ผ่าน = เขียว, ไม่ผ่าน = แดง (ตั้งครั้งเดียว ไม่ทับรูปแบบที่ผู้ใช้เพิ่มเอง) */
function followColors_(sh) {
  const rules = sh.getConditionalFormatRules();
  if (rules.length) return;
  const n = Math.max(sh.getMaxRows() - 1, 1), cols = [FOLLOW_COL.status];
  for (let i = 0; i < FOLLOW_MAX; i++) cols.push(followResCol_(i));
  const ranges = cols.map(function (c) { return sh.getRange(2, c, n, 1); });
  const mk = function (text, bg, fg) { return SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(text).setBackground(bg).setFontColor(fg).setRanges(ranges).build(); };
  sh.setConditionalFormatRules([mk(STATUS.pass, '#dcfce7', '#14532d'), mk(STATUS.fail, '#ffe4e6', '#881337')]);
}
const FOLLOW_REV = ['reg', 'fol'];
function followHit_(maxAge) { return snapGet_('follow_v1', FOLLOW_REV, maxAge); }
/**
 * ทุกคนดูกราฟ รายชื่อ และลิงก์ไดรฟ์ได้ · แอดมินเท่านั้นที่เปลี่ยนสถานะได้
 * any = ใช้ชุดที่จำไว้ได้ทุกอายุ (แสดงก่อน) · ปกติใช้ชุดที่จำไว้ไม่เกิน 1 นาที เก่ากว่านั้นอ่านชีทใหม่
 */
function getFollowup(pin, any) {
  const admin = !!(pin && verifyAdmin(pin)), snap = followHit_(any ? CACHE_LONG : 60) || syncFollow_(), people = snap.data;
  const age = Math.round((Date.now() - snap.at) / 1000), updated = Utilities.formatDate(new Date(snap.at), 'Asia/Bangkok', 'd/M/yyyy HH:mm');
  if (!admin) {
    // ผู้ใช้ทั่วไป: ดูกราฟและรายชื่อได้ (อ่านอย่างเดียว) รวมลิงก์ไดรฟ์รายบุคคล · ไม่ส่งลิงก์ชีท
    return { admin: false, statusLabels: STATUS, fiscalYear: CONFIG.FISCAL_YEAR,
      people: people.map(function (p) { return { name: p.name, position: p.position, role: p.role, group: p.group, registered: p.registered, need: p.need, percent: p.percent, status: p.status, pass: p.pass, drive: p.drive, skills: p.skills }; }),
      age: age, updated: updated };
  }
  return { admin: true, people: people, statusLabels: STATUS, fiscalYear: CONFIG.FISCAL_YEAR, driveSheetUrl: 'https://docs.google.com/spreadsheets/d/' + CONFIG.DRIVE_SHEET_ID + '/edit#gid=' + CONFIG.DRIVE_SHEET_GID,
    age: age, updated: updated };
}
/** บันทึกผล (เฉพาะผู้ดูแล) · status = 'pass' | 'fail' · ระบุ skill = เฉพาะทักษะนั้น, ไม่ระบุ = ทุกทักษะของคนนั้น */
function setTrained(pin, name, status, skill) {
  if (!verifyAdmin(pin)) throw new Error('หน้านี้สำหรับผู้ดูแลระบบเท่านั้น');
  if (!Object.prototype.hasOwnProperty.call(STATUS, String(status))) throw new Error('สถานะไม่ถูกต้อง');
  const person = eligiblePerson_(name), want = skill ? thaiOf_(skill) : '', lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = getFollowSheet_(), last = sh.getLastRow(), W = FOLLOW_HEADERS.length;
    const vals = last > 1 ? sh.getRange(2, 1, last - 1, W).getDisplayValues() : [];
    let k = -1;
    vals.forEach(function (r, i) { if (k < 0 && String(r[0]).trim() === person.name) k = i; });
    if (k < 0) throw new Error('ไม่พบรายชื่อในชีทผลการอบรม กรุณาโหลดหน้าใหม่');
    const r = vals[k], skills = [];
    let hit = false;
    for (let i = 0; i < FOLLOW_MAX; i++) {
      const c = followResCol_(i), sk = String(r[c - 3]).trim(); if (!sk) continue;
      let pass = statusKey_(r[c - 1]) === 'pass';
      if (!want || sk === want) { pass = status === 'pass'; hit = true; sh.getRange(k + 2, c).setValue(STATUS[status]); }
      skills.push({ skill: sk, pass: pass });
    }
    if (!hit) throw new Error('แผนของบุคลากรมีการเปลี่ยนแปลง กรุณาโหลดหน้าใหม่');
    sh.getRange(k + 2, FOLLOW_COL.time).setValue(Utilities.formatDate(new Date(), 'Asia/Bangkok', 'd/M/yyyy HH:mm'));
    SpreadsheetApp.flush(); bump_(['fol']);
    const pct = followPct_(skills);
    return { name: person.name, percent: pct, status: pct === 100 ? 'pass' : 'fail', pass: pct === 100 };
  } finally {
    lock.releaseLock();
  }
}

/* ===== ลิงก์ Google Drive รายบุคคล จากชีท "ไดรฟ์ IDP" ===== */
function normName_(n) {
  return String(n || '').replace(/^(นางสาว|นาง|นาย|น\.ส\.|ดร\.|ว่าที่ร้อยตรี|ว่าที่ ร\.ต\.)\s*/, '').replace(/\s+/g, ' ').trim();
}
/** ลิงก์ไดรฟ์จากแคช (ชุดที่ว่างไม่เก็บ เผื่ออ่านชีทไม่สำเร็จ) */
function driveLinks_(maxAge) {
  const hit = cacheGet_('drive_v1');
  if (hit && (Date.now() - hit.at) / 1000 <= (maxAge || CACHE_LONG)) return hit.data;
  const map = getDriveLinks_();
  if (!Object.keys(map).length && hit) return hit.data;
  if (Object.keys(map).length) snapPut_('drive_v1', '', map);
  return map;
}
function getDriveLinks_() {
  const map = {};
  try {
    const ss = SpreadsheetApp.openById(CONFIG.DRIVE_SHEET_ID);
    const sh = ss.getSheets().filter(function (x) { return x.getSheetId() === CONFIG.DRIVE_SHEET_GID; })[0] || ss.getSheets()[0];
    const rng = sh.getDataRange(), vals = rng.getDisplayValues(), rich = rng.getRichTextValues(), forms = rng.getFormulas();
    let hr = -1, nameCol = -1;
    for (let r = 0; r < Math.min(vals.length, 10) && hr < 0; r++) {
      vals[r].forEach(function (v, c) { if (nameCol < 0 && /ชื่อ/.test(v)) { hr = r; nameCol = c; } });
    }
    if (hr < 0) { hr = 0; nameCol = 0; }
    const urlOf = function (r, c) {
      const v = String(vals[r][c] || '');
      if (/^https?:\/\//.test(v)) return v;
      const rt = rich[r] && rich[r][c]; let u = rt && rt.getLinkUrl();
      if (!u && rt && rt.getRuns) rt.getRuns().forEach(function (run) { if (!u && run.getLinkUrl()) u = run.getLinkUrl(); });
      if (!u) { const m = String((forms[r] && forms[r][c]) || '').match(/HYPERLINK\(\s*"([^"]+)"/i); if (m) u = m[1]; }
      return u || '';
    };
    for (let r = hr + 1; r < vals.length; r++) {
      const n = normName_(vals[r][nameCol]); if (!n) continue;
      let link = '';
      for (let c = 0; c < vals[r].length && !link; c++) { if (c === nameCol) continue; const u = urlOf(r, c); if (/drive\.google\.com|docs\.google\.com/.test(u)) link = u; }
      if (!link) { const u2 = urlOf(r, nameCol); if (/drive\.google\.com/.test(u2)) link = u2; }
      if (link) map[n] = link;
    }
  } catch (err) { Logger.log('อ่านชีทไดรฟ์ IDP ไม่ได้: %s', err); }
  return map;
}
function driveFor_(map, name) {
  const n = normName_(name);
  if (map[n]) return map[n];
  // ชื่อในชีทไม่ครบ: ใช้ได้เฉพาะเมื่อตรงกับคนเดียว (กันลิงก์สลับคนที่ชื่อเหมือนกัน)
  const ks = Object.keys(map).filter(function (x) { return x.indexOf(n + ' ') === 0 || (x.indexOf(' ') > 0 && n.indexOf(x) === 0); });
  return ks.length === 1 ? map[ks[0]] : '';
}
/** ลิงก์ไดรฟ์ของคนที่เข้าสู่ระบบ (หน้า "ข้อมูลของฉัน") */
function getMyDrive(name) { return { name: name, url: driveFor_(driveLinks_(), eligiblePerson_(name).name) }; }

/** ผลการอบรมรายทักษะของคนที่เข้าสู่ระบบ (หน้า "ข้อมูลของฉัน") · อ่านอย่างเดียว ผลผูกกับทักษะ + หลักสูตรเหมือน syncFollow_ */
function getMyResult(name) {
  const person = eligiblePerson_(name), snap = followHit_(60), mine = snap && snap.data.filter(function (p) { return p.name === person.name; })[0];
  if (mine) return { name: mine.name, skills: mine.skills.map(function (x) { return { skill: x.skill, pass: x.pass }; }), total: Math.max(CONFIG.MIN_SKILLS, mine.skills.length), pass: mine.pass };
  const reg = regs_()[person.name], sh = getFollowSheet_(), last = sh.getLastRow(), prev = {};
  const row = last > 1 ? sh.getRange(2, 1, last - 1, FOLLOW_HEADERS.length).getDisplayValues().filter(function (r) { return String(r[0]).trim() === person.name; })[0] : null;
  if (row) for (let i = 0; i < FOLLOW_MAX; i++) if (row[3 + i * 3]) prev[row[3 + i * 3] + '|' + row[4 + i * 3]] = statusKey_(row[5 + i * 3]) === 'pass';
  const skills = (reg ? reg.plan : withLocked_([], lockedCourse_())).slice(0, FOLLOW_MAX).map(function (it) {
    return { skill: it.skill, pass: !!prev[thaiOf_(it.skill) + '|' + (it.courses || []).map(function (c) { return c.name; }).join(', ')] };
  });
  return { name: person.name, skills: skills, total: Math.max(CONFIG.MIN_SKILLS, skills.length), pass: followPct_(skills) === 100 };
}

function setup() {
  const hrd = hrdSS_();
  Logger.log('ไฟล์ฐานข้อมูล: %s', hrd.getName());
  getRegSheet_();
  const backup = getBackupSheet_();
  clearCache();
  syncFollow_();
  if (typeof roster_ === 'function') getOjtSheet_();
  const skills = getCourseData_(), staff = getEligibleStaff_();
  Logger.log('พร้อมใช้งาน: ผู้มีสิทธิ์ %s คน, ทักษะ %s รายการ', staff.length, skills.length);
  Logger.log('ไฟล์ Backup (ลงทะเบียนทักษะ + ประวัติการส่ง): %s', backupSS_().getUrl());
}

function clearCache() { MEMO_ = {}; CacheService.getScriptCache().removeAll(['courses_v12', 'staff_v2', 'trained_v2', 'regs_v1', 'follow_v1', 'drive_v1', 'links_v1', 'fresh_at', 'rev_reg', 'rev_fol', 'locked_v2', 'roster_v1', 'act_v1']); }


/* ===== แบบฟอร์มประเมินความรู้ OJT & CC · คำตอบเก็บในไฟล์ Backup แท็บ OJT_SHEET ===== */
const OJT_SHEET = 'แบบฟอร์มประเมินความรู้ OJT';
const OJT_TEMPLATE_ID = '1BuHjvDZfOc8lhEbcN2StLw_9zKLTAcDERa3Kj2LeScE'; // แม่แบบ Google Docs ตามไฟล์ Word ของกอง คบ. (ห้ามลบไฟล์นี้)
const OJT_VERSION = '19 พฤษภาคม 2568'; // เวอร์ชันของแบบฟอร์ม (มุมขวาบน) ไม่ใช่วันที่กรอก
const OJT_SIZE = { body: 16, title: 18, version: 14, level: 11 }; // ขนาดตัวหนังสือใน PDF
const OJT_FULL = 15, OJT_PASS = 12; // คะแนนเต็ม / คะแนนที่ผ่าน (ต่ำกว่านี้ = ไม่ผ่าน)
const OJT_LEVELS = [[5, 'ดีมาก'], [4, 'ดี'], [3, 'ปานกลาง'], [2, 'พอใช้'], [1, 'ต้องปรับปรุง']];
// type: person / text / textarea / score · opt = ไม่บังคับกรอก · key = หัวคอลัมน์ในชีท, label = ข้อความในแบบฟอร์ม
const OJT_FIELDS = [
  { key: 'ชื่อ-นามสกุล', type: 'person', section: 1, hint: 'ผู้ถูกประเมิน (ไม่ต้องใส่คำนำหน้าชื่อ)', ph: 'พิมพ์ชื่อ หรือกดเพื่อเลือกจากรายชื่อ' },
  { key: 'ตำแหน่ง', type: 'text', half: true, section: 1, hint: 'ระบบเติมให้จากทะเบียนรายชื่อ แก้ไขได้' },
  { key: 'กลุ่ม/ฝ่าย', type: 'text', half: true, section: 1, hint: 'ระบบเติมให้จากทะเบียนรายชื่อ แก้ไขได้' },
  { key: 'หัวข้อ/หลักสูตรที่ 1', label: '1) ชื่อหัวข้อ/หลักสูตร', type: 'text', section: 2, hint: 'ตัวอย่าง: หลักสูตรการเขียนหนังสือราชการ', ph: 'เช่น หลักสูตรการเขียนหนังสือราชการ' },
  { key: 'ปีที่เผยแพร่เนื้อหา 1', label: '2) ปีที่เผยแพร่เนื้อหา', type: 'select', wide: true, section: 2, options: ojtYears_(), hint: 'หากเป็นปีที่เก่ากว่าในรายการ โปรดเลือก "อื่นๆ" แล้วพิมพ์ปี พ.ศ.', other: 'พิมพ์ปี พ.ศ. ที่เผยแพร่ เช่น 2545' },
  { key: 'ชื่อวิทยากร/ผู้เขียน 1', label: '3) ชื่อวิทยากร/ผู้เขียน/หน่วยงาน', type: 'text', section: 2, hint: 'ตัวอย่าง: สำนักงาน ก.พ.', ph: 'เช่น สำนักงาน ก.พ.' },
  { key: 'ขอบเขตเนื้อหา', type: 'textarea', section: 3, hint: 'สรุปขอบเขตเนื้อหาที่ได้รับการสอนงาน' },
  { key: 'ด้านความรู้ความเข้าใจ', label: '1) ด้านความรู้ความเข้าใจ', type: 'score', section: 4 },
  { key: 'ด้านทักษะ ความสามารถที่แสดงออก หรือวิธีการแก้ไขปัญหา', label: '2) ด้านทักษะ ความสามารถที่แสดงออก หรือวิธีการแก้ไขปัญหา', type: 'score', section: 4 },
  { key: 'เจ้าหน้าที่สามารถปฏิบัติงานบรรลุตามเป้าหมายและผลลัพธ์ อยู่ในระดับใด', label: '3) เจ้าหน้าที่สามารถปฏิบัติงานบรรลุตามเป้าหมายและผลลัพธ์ อยู่ในระดับใด', type: 'score', section: 4 },
  { key: 'ข้อคิดเห็น/ข้อเสนอแนะของผู้ประเมิน', type: 'textarea', section: 5, opt: true },
  { key: 'ชื่อผู้ประเมิน', type: 'text', half: true, section: 5, hint: 'พิมพ์ในช่องลงนามของผู้ประเมิน' },
  { key: 'ตำแหน่งผู้ประเมิน', type: 'text', half: true, section: 5, hint: 'พิมพ์ใต้ชื่อผู้ประเมิน' },
];

/** ปี พ.ศ. ให้เลือก: ปีงบประมาณปัจจุบัน ย้อนหลัง 20 ปี */
function ojtYears_() {
  const y = Number(CONFIG.FISCAL_YEAR), a = [];
  for (let i = 0; i <= 20; i++) a.push(String(y - i));
  return a;
}
function getOjtInit_() {
  return { fields: OJT_FIELDS, levels: OJT_LEVELS, full: OJT_FULL, pass: OJT_PASS, levelByPos: {}, groupByPos: {} };
}
function ojtTotal_(d) {
  return OJT_FIELDS.filter(function (f) { return f.type === 'score'; }).reduce(function (n, f) { return n + Number(d[f.key]); }, 0);
}
function getOjtSheet_() {
  const ss = backupSS_();
  let sh = ss.getSheetByName(OJT_SHEET);
  if (sh) return sh;
  sh = ss.insertSheet(OJT_SHEET);
  const head = ['วันเวลาที่ส่ง'].concat(OJT_FIELDS.map(function (f) { return f.key; }), ['คะแนนรวม (เต็ม ' + OJT_FULL + ')', 'สรุปการประเมิน', 'ปีงบประมาณ']);
  headerStyle_(sh.getRange(1, 1, 1, head.length).setValues([head]), '#5b21b6');
  sh.setFrozenRows(1);
  return sh;
}
function ojtLinks_() {
  try { const sh = getOjtSheet_(); return [{ label: 'แท็บแบบฟอร์มประเมินความรู้ OJT (ไฟล์ Backup IDP)', url: backupSS_().getUrl() + '#gid=' + sh.getSheetId() }]; } catch (e) { return []; }
}

/** บันทึก 1 แถวลงชีท แล้วสร้างไฟล์ PDF */
function createOjtPdf(input) {
  const d = {};
  OJT_FIELDS.forEach(function (f) { d[f.key] = String((input || {})[f.key] == null ? '' : input[f.key]).trim().slice(0, 3000); });
  const miss = OJT_FIELDS.filter(function (f) { return !f.opt && !d[f.key]; }).map(function (f) { return f.label || f.key; });
  if (miss.length) throw new Error('กรุณากรอกให้ครบ: ' + miss.join(', '));
  OJT_FIELDS.forEach(function (f) { if (f.type === 'score' && !/^[1-5]$/.test(d[f.key])) throw new Error('คะแนนต้องเป็น 1 ถึง 5: ' + f.key); });
  const person = roster_().filter(function (p) { return p.key === nameKey_(d['ชื่อ-นามสกุล']); })[0];
  if (!person) throw new Error('ไม่พบชื่อ "' + d['ชื่อ-นามสกุล'] + '" ในฐานข้อมูล HRD กอง คบ. กรุณาเลือกชื่อจากรายการ');
  d['ชื่อ-นามสกุล'] = person.name;
  const total = ojtTotal_(d), pass = total >= OJT_PASS, lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const row = { 'วันเวลาที่ส่ง': Utilities.formatDate(new Date(), 'Asia/Bangkok', 'd/M/yyyy HH:mm'), 'สรุปการประเมิน': STATUS[pass ? 'pass' : 'fail'], 'ปีงบประมาณ': CONFIG.FISCAL_YEAR };
    OJT_FIELDS.forEach(function (f) { row[f.key] = f.type === 'score' ? Number(d[f.key]) : safeCell_(d[f.key]); });
    row['คะแนนรวม (เต็ม ' + OJT_FULL + ')'] = total;
    appendByHeader_(getOjtSheet_(), row);
  } finally { lock.releaseLock(); }
  return { name: 'แบบฟอร์มประเมินความรู้ OJT.pdf', base64: Utilities.base64Encode(ojtPdf_(d, total, pass)), total: total, pass: pass };
}

/** เพิ่ม 1 แถวโดยจับคู่ตามหัวคอลัมน์ (คอลัมน์เดิมที่เลิกใช้แล้ว เช่น หัวข้อที่ 2 ยังเก็บข้อมูลเก่าไว้และเว้นว่างในแถวใหม่) */
function appendByHeader_(sh, row) {
  const head = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getDisplayValues()[0].map(function (h) { return h.trim(); });
  Object.keys(row).forEach(function (k) {
    if (head.indexOf(k) >= 0) return;
    head.push(k); sh.getRange(1, head.length).setValue(k);
  });
  sh.appendRow(head.map(function (h) { return Object.prototype.hasOwnProperty.call(row, h) ? row[h] : ''; }));
}

/** สร้าง PDF จากแม่แบบ Google Docs · ถ้าใช้แม่แบบไม่ได้ ใช้การจัดหน้าในสคริปต์แทน */
function ojtPdf_(d, total, pass) {
  const name = 'temp-ojt-' + new Date().getTime();
  let file = null;
  try {
    file = DriveApp.getFileById(OJT_TEMPLATE_ID).makeCopy(name);
    const doc = DocumentApp.openById(file.getId());
    fillOjtDoc_(doc.getBody(), d, total, pass);
    const head = doc.getHeader();
    if (head) setOjtSizes_(head, OJT_SIZE.version);
    doc.saveAndClose();
  } catch (e) {
    console.warn('ใช้แม่แบบแบบฟอร์ม OJT ไม่ได้ จึงใช้แบบสำรอง: ' + e.message);
    if (file) file.setTrashed(true);
    const doc = DocumentApp.create(name);
    file = DriveApp.getFileById(doc.getId());
    buildOjtDoc_(doc.getBody(), d, total, pass);
    doc.saveAndClose();
  }
  try { return ojtWholeBlocks_(file.getId()).getBytes(); }
  finally { file.setTrashed(true); } // ลบเอกสารชั่วคราว
}

/**
 * ไม่ให้ช่องลงนามและตารางคะแนนถูกตัดกลางหน้า: ถ้าก้อนใดไม่พอในหน้าเดิม ให้ขึ้นหน้าใหม่ทั้งก้อน
 * Apps Script ไม่มีคำสั่งบอกตำแหน่งขอบหน้า จึงนับจำนวนหน้าของ PDF ก่อนและหลังก้อนนั้นแทน
 */
function ojtWholeBlocks_(id) {
  const pdf = function (x) { return DriveApp.getFileById(x).getAs('application/pdf'); };
  const pages = function (blob) { return (blob.getDataAsString('ISO-8859-1').match(/\/Type\s*\/Page(?![\w])/g) || []).length; };
  // จุดเริ่มของแต่ละก้อน (ลำดับในเอกสาร): ตารางคะแนนรวมหัวข้อที่ 4 ด้านบน / ช่องลงนามคือตารางสุดท้าย
  const at = {
    scoreStart: function (b) { return b.getChildIndex(b.getTables()[0]) - 1; },
    scoreEnd: function (b) { return b.getChildIndex(b.getTables()[0]) + 1; },
    sign: function (b) { return b.getChildIndex(b.getTables().slice(-1)[0]); },
  };
  const pagesBefore = function (where) { // จำนวนหน้าของเนื้อหาก่อนถึงจุดนั้น
    const tmp = DriveApp.getFileById(id).makeCopy('temp-ojt-count');
    try {
      const doc = DocumentApp.openById(tmp.getId()), body = doc.getBody(), from = where(body);
      body.appendParagraph(''); // ย่อหน้าสุดท้ายของเอกสารลบไม่ได้
      for (let i = body.getNumChildren() - 2; i >= from; i--) body.getChild(i).removeFromParent();
      doc.saveAndClose();
      return pages(pdf(tmp.getId()));
    } finally { tmp.setTrashed(true); }
  };
  const newPageAt = function (where) {
    const doc = DocumentApp.openById(id), body = doc.getBody();
    body.insertPageBreak(where(body));
    doc.saveAndClose();
  };
  let out = pdf(id);
  try {
    if (pages(out) === 1) return out;
    let before = pagesBefore(at.sign);
    if (before > 1 && pagesBefore(at.scoreEnd) > pagesBefore(at.scoreStart)) {
      newPageAt(at.scoreStart);
      out = pdf(id); before = pagesBefore(at.sign);
    }
    if (!before || pages(out) > before) { newPageAt(at.sign); out = pdf(id); }
  } catch (e) { console.warn('จัดหน้าแบบฟอร์ม OJT ไม่สำเร็จ: ' + e.message); }
  return out;
}
/** ตั้งขนาดตัวหนังสือทุกย่อหน้าและทุกช่องตาราง (ชื่อแบบฟอร์มและป้ายระดับคะแนนมีขนาดของตัวเอง ตามไฟล์ Word) */
function setOjtSizes_(part, size) {
  const labels = OJT_LEVELS.map(function (l) { return l[1]; });
  for (let r = part.findText('.+'); r; r = part.findText('.+', r)) {
    const t = r.getElement().asText(), s = t.getText().trim();
    t.setFontSize(labels.indexOf(s) >= 0 ? OJT_SIZE.level : s.indexOf('แบบฟอร์มการประเมินความรู้') === 0 ? OJT_SIZE.title : size);
  }
}
/** สรุปการประเมิน: วางในตารางไม่มีเส้น 3 ช่อง (หัวข้อ | ช่องติ๊ก | ข้อความ) ให้กรอบผ่าน/ไม่ผ่านตรงกันเสมอ ไม่ขึ้นกับขนาดตัวหนังสือ */
function ojtPassTable_(body, pass) {
  const lineOf = function (k) {
    let e = body.findText('\\{\\{' + k + '\\}\\}').getElement();
    while (e.getParent().getType() !== DocumentApp.ElementType.BODY_SECTION) e = e.getParent();
    return e;
  };
  const p = lineOf('PASS'), f = lineOf('FAIL'), IN = 72; // ระยะเยื้องเท่าบรรทัด "คะแนนรวมทุกข้อ"
  const tx = [['ผ่าน', '  (มากกว่าหรือเท่ากับ ' + OJT_PASS + ' คะแนน)'], ['ไม่ผ่าน', '  (น้อยกว่า ' + OJT_PASS + ' คะแนน)']];
  const tb = body.insertTable(body.getChildIndex(p), [['สรุปการประเมิน', pass ? '☑' : '☐', tx[0].join('')], ['', pass ? '☐' : '☑', tx[1].join('')]]);
  tb.setBorderWidth(0);
  [IN + 117, 25, 255].forEach(function (w, i) { tb.setColumnWidth(i, w); });
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
    const cell = tb.getCell(i, j), t = cell.getChild(0).asParagraph();
    cell.setPaddingTop(1).setPaddingBottom(1).setPaddingLeft(0).setPaddingRight(0).setVerticalAlignment(DocumentApp.VerticalAlignment.CENTER);
    t.setSpacingBefore(0).setSpacingAfter(0).setLineSpacing(1).setIndentStart(j ? 0 : IN).setIndentFirstLine(j ? 0 : IN);
    if (!t.getText()) continue;
    const e = t.editAsText().setFontFamily('Sarabun').setBold(true);
    if (j === 2) e.setBold(tx[i][0].length, t.getText().length - 1, false);
  }
  p.removeFromParent(); f.removeFromParent();
}
function fillOjtDoc_(body, d, total, pass) {
  const v = {
    NAME: d['ชื่อ-นามสกุล'], POS: d['ตำแหน่ง'], GROUP: d['กลุ่ม/ฝ่าย'],
    TOPIC: d['หัวข้อ/หลักสูตรที่ 1'], YEAR: d['ปีที่เผยแพร่เนื้อหา 1'], SPEAKER: d['ชื่อวิทยากร/ผู้เขียน 1'],
    SCOPE: d['ขอบเขตเนื้อหา'], SUM: String(total), PASS: pass ? '☑' : '☐', FAIL: pass ? '☐' : '☑',
    COMMENT: d['ข้อคิดเห็น/ข้อเสนอแนะของผู้ประเมิน'] || '-',
    NAME2: d['ชื่อ-นามสกุล'], POS2: d['ตำแหน่ง'], RATER: d['ชื่อผู้ประเมิน'], RPOS: d['ตำแหน่งผู้ประเมิน'],
  };
  OJT_FIELDS.filter(function (f) { return f.type === 'score'; }).forEach(function (f, i) {
    OJT_LEVELS.forEach(function (l) { v['ABC'[i] + l[0]] = Number(d[f.key]) === l[0] ? '✓' : ' '; });
  });
  // ช่องลงนาม: แสดงเฉพาะชื่อตำแหน่ง ไม่มีคำว่า "ตำแหน่ง" นำหน้า
  ['POS2', 'RPOS'].forEach(function (k) { body.replaceText('ตำแหน่ง\\s*\\{\\{' + k + '\\}\\}', '{{' + k + '}}'); });
  try { ojtPassTable_(body, pass); } catch (e) { console.warn('จัดตารางสรุปการประเมินไม่ได้ ใช้บรรทัดเดิม: ' + e.message); }
  Object.keys(v).forEach(function (k) { body.replaceText('\\{\\{' + k + '\\}\\}', v[k]); });
  setOjtSizes_(body, OJT_SIZE.body);
}

/** แบบสำรอง: จัดหน้าเอกสารในสคริปต์ ใช้เมื่อเปิดแม่แบบไม่ได้ */
function buildOjtDoc_(body, d, total, pass) {
  const HA = DocumentApp.HorizontalAlignment, VA = DocumentApp.VerticalAlignment, LINE = '............................................';
  body.setPageWidth(595.3).setPageHeight(841.9).setMarginTop(40).setMarginBottom(34).setMarginLeft(54).setMarginRight(54);
  const style = function (p, o) {
    o = o || {};
    p.setSpacingBefore(o.before || 0).setSpacingAfter(o.after || 0).setLineSpacing(1);
    if (o.align) p.setAlignment(o.align);
    if (o.indent) p.setIndentStart(o.indent).setIndentFirstLine(o.indent);
    if (p.getText()) p.editAsText().setFontFamily('Sarabun').setFontSize(o.size || OJT_SIZE.body).setBold(!!o.bold).setForegroundColor('#000000');
    return p;
  };
  const para = function (t, o) { return style(body.appendParagraph(t), o); };
  // ป้ายหนา + คำตอบตัวปกติ
  const pair = function (label, value, o) {
    const p = para(label + ' ' + (value || '-'), o);
    p.editAsText().setBold(0, label.length - 1, true);
    return p;
  };
  para('สำหรับรูปแบบ OJT&CC', { align: HA.RIGHT, size: OJT_SIZE.version, bold: true });
  para(OJT_VERSION, { align: HA.RIGHT, size: OJT_SIZE.version });
  para('แบบฟอร์มการประเมินความรู้ความสามารถบุคลากร กอง คบ.', { align: HA.CENTER, bold: true, size: OJT_SIZE.title, before: 4, after: 8 });
  para('1. ข้อมูลทั่วไป', { bold: true, after: 2 });
  pair('ชื่อ-นามสกุล', d['ชื่อ-นามสกุล'], { indent: 16 });
  pair('ตำแหน่ง', d['ตำแหน่ง'], { indent: 16 });
  pair('กลุ่ม/ฝ่าย', d['กลุ่ม/ฝ่าย'], { indent: 16, after: 6 });
  para('2. ชื่อหัวข้อ/หลักสูตร ปีที่เผยแพร่เนื้อหา ชื่อวิทยากร/ผู้เขียน', { bold: true, after: 2 });
  const topic = OJT_FIELDS.filter(function (f) { return f.section === 2; });
  topic.forEach(function (f, i) { para(f.label + '  ' + d[f.key], { indent: 16, after: i === topic.length - 1 ? 6 : 0 }); });
  para('3. ขอบเขตเนื้อหา', { bold: true, after: 2 });
  d['ขอบเขตเนื้อหา'].split('\n').forEach(function (t, i, a) { para(t || ' ', { indent: 16, after: i === a.length - 1 ? 6 : 0 }); });
  para('4. ผลการประเมินความรู้ความสามารถของบุคลากร', { bold: true, after: 4 });
  const scores = OJT_FIELDS.filter(function (f) { return f.type === 'score'; });
  const rows = [['ผลการประเมินความรู้ ความสามารถ ตามหัวข้อ/หลักสูตรที่ระบุในข้อ 2.'].concat(OJT_LEVELS.map(function (l) { return l[0] + '\n' + l[1]; }))]
    .concat(scores.map(function (f, i) { return [(i + 1) + ') ' + f.key].concat(OJT_LEVELS.map(function (l) { return Number(d[f.key]) === l[0] ? '✓' : ' '; })); }));
  const cellStyle = function (tb, r, c, o) {
    const cell = tb.getCell(r, c);
    cell.setPaddingTop(3).setPaddingBottom(3).setPaddingLeft(4).setPaddingRight(4).setVerticalAlignment(VA.CENTER);
    for (let i = 0; i < cell.getNumChildren(); i++) style(cell.getChild(i).asParagraph(), o);
    return cell;
  };
  const tb = body.appendTable(rows);
  tb.setBorderWidth(1).setBorderColor('#000000');
  [217, 50, 50, 54, 50, 66].forEach(function (w, c) { tb.setColumnWidth(c, w); });
  rows.forEach(function (r, i) {
    r.forEach(function (v, c) {
      const cell = cellStyle(tb, i, c, { bold: i === 0 || (c > 0), align: i === 0 || c > 0 ? HA.CENTER : HA.LEFT, size: OJT_SIZE.body });
      if (i === 0 && c > 0) style(cell.getChild(1).asParagraph(), { bold: true, align: HA.CENTER, size: OJT_SIZE.level });
      if (i === 0) cell.setBackgroundColor('#eeeeee');
    });
  });
  const sum = para('คะแนนรวมทุกข้อ  ' + total + '  คะแนน  (คะแนนเต็ม ' + OJT_FULL + ' คะแนน)', { bold: true, before: 8, after: 2 });
  sum.setAlignment(HA.LEFT);
  para('สรุปการประเมิน     ' + (pass ? '☑' : '☐') + ' ผ่าน (มากกว่าหรือเท่ากับ ' + OJT_PASS + ' คะแนน)     ' + (pass ? '☐' : '☑') + ' ไม่ผ่าน (น้อยกว่า ' + OJT_PASS + ' คะแนน)', { bold: true, after: 6 });
  para('ข้อคิดเห็น/ข้อเสนอแนะของผู้ประเมิน', { bold: true, after: 2 });
  (d['ข้อคิดเห็น/ข้อเสนอแนะของผู้ประเมิน'] || '-').split('\n').forEach(function (t) { para(t || ' ', { indent: 16 }); });
  para(' ');
  // ช่องลงนาม: ผู้ถูกประเมิน | ผู้ประเมิน
  const sign = function (who, name, pos, tail) { return ['ลงชื่อ ' + LINE + ' ' + tail, '( ' + name + ' )', pos, '........../........../..........', who].join('\n'); };
  const st = body.appendTable([[sign('ผู้ถูกประเมิน', d['ชื่อ-นามสกุล'], d['ตำแหน่ง'], 'รับทราบ'), sign('ผู้ประเมิน', d['ชื่อผู้ประเมิน'], d['ตำแหน่งผู้ประเมิน'], '')]]);
  st.setBorderWidth(0);
  [0, 1].forEach(function (c) { st.setColumnWidth(c, 243); cellStyle(st, 0, c, { align: HA.CENTER, after: 3 }); st.getCell(0, c).setVerticalAlignment(VA.TOP); });
  // เอกสารใหม่มีย่อหน้าว่างบรรทัดแรก → เอาออก
  const first = body.getChild(0);
  if (first.getType() === DocumentApp.ElementType.PARAGRAPH && !first.asParagraph().getText()) first.removeFromParent();
}
