/* =====================================================================
   tests/test-generators.js — الاختبار الآلي لدقة الأسئلة
   ---------------------------------------------------------------------
   التشغيل:   node tests/test-generators.js            (افتراضي 1500 سؤال لكل قالب)
              node tests/test-generators.js 5000       (عدد أكبر)
              node tests/test-generators.js 800 1-3    (درس واحد فقط)
   ماذا يفحص لكل قالب أسئلة:
     1) لا يرمي أخطاء، والخيارات 4 وغير مكررة، ورقم الإجابة صحيح.
     2) دالة verify المستقلة (إن وُجدت) تؤكد أن الإجابة الصحيحة فعلًا صحيحة.
     3) وجود شرح حل، وعدم وجود نص "undefined" أو "NaN" في السؤال/الخيارات/الشرح.
     4) تنوع الأسئلة: عدد الصيغ المختلفة (بصمات) التي يولدها القالب.
   ===================================================================== */
global.window = global;
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'js');
require(path.join(root, 'engine.js'));
require(path.join(root, 'graph.js'));
const only = process.argv[3];
const lessonFiles = fs.readdirSync(path.join(root, 'lessons')).filter(f => f.endsWith('.js')).sort();
for (const f of lessonFiles) require(path.join(root, 'lessons', f));

const E = window.MathEngine, U = E.U;
const N = parseInt(process.argv[2] || '1500', 10);
let totalFail = 0, totalQ = 0, noVerify = [];

function bad(s) { return /undefined|NaN|\[object|Infinity/.test(String(s)); }
// فحوص صياغة رياضية شائعة (علامتان متتاليتان، معامل 1 أو 0 ظاهر، أس 1 ...)
const LINT = [
  [/\+ -|- -|\+ \+|- \+|\+ *\)|\( *\)/, 'علامتان متتاليتان أو قوسان فارغان'],
  [/(^|[^0-9.\\a-zA-Z_{])1[xy]\b/, 'معامل 1 ظاهر'],
  [/(^|[^0-9.\\a-zA-Z_{])0[xy]\b/, 'معامل 0 ظاهر'],
  [/\^1(?![0-9])/, 'أس 1'],
  [/(^|[^$])\$\s+\$([^$]|$)/, 'علامتا $ فارغتان'],
  [/  +[^ ]/, null],
];
function checkText(q) {
  const parts = [q.stem, ...q.options, ...q.solution].map(p => String(p).startsWith('<svg') ? '' : String(p).replace(/<table[\s\S]*?<\/table>/g, ''));
  for (const [re, msg] of LINT) if (msg) for (const p of parts) { const m = re.exec(p); if (m) return msg + ': «' + p.slice(Math.max(0, m.index - 25), m.index + 35).replace(/\n/g, ' ') + '»'; }
  for (const p of parts) if (bad(p)) return 'نص فيه قيمة غير صالحة: ' + p;
  // توازن علامات $ في كل نص
  for (const p of parts) if ((String(p).match(/\$/g) || []).length % 2) return 'علامات $ غير متوازنة: ' + p;
  if (q.figure && bad(q.figure)) return 'الرسم فيه قيمة غير صالحة';
  return null;
}

for (const lessonId of Object.keys(E.REG).sort()) {
  if (only && lessonId !== only) continue;
  console.log(`\n=== الدرس ${lessonId} (${E.REG[lessonId].length} قالب) ===`);
  E.REG[lessonId].forEach((tpl, ti) => {
    U.seed(1000 + ti * 7919);
    const fps = new Set(); let fails = 0, hasVerify = false, firstErr = '', pos = [0, 0, 0, 0];
    const t0 = Date.now();
    for (let i = 0; i < N; i++) {
      let q;
      try { q = E.realize(tpl, null); }
      catch (e) { fails++; if (!firstErr) firstErr = 'استثناء: ' + e.message; continue; }
      totalQ++;
      pos[q.answer]++;
      fps.add(q.fp);
      const tErr = checkText(q);
      if (tErr) { fails++; if (!firstErr) firstErr = tErr; continue; }
      if (q._verify) {
        hasVerify = true;
        let ok = false;
        try { ok = q._verify(); } catch (e) { firstErr = firstErr || 'verify رمى: ' + e.message; }
        if (!ok) { fails++; if (!firstErr) firstErr = 'فشل التحقق المستقل: ' + q.stem.replace(/\n/g, ' ') + ' → ' + q.options[q.answer]; }
      }
    }
    if (!hasVerify) noVerify.push(tpl.fullId);
    totalFail += fails;
    const balanced = Math.max(...pos) < N * 0.4;
    console.log(`${fails ? '✗' : '✓'} ${tpl.id.padEnd(18)} فشل=${fails}  صيغ مختلفة=${fps.size}${hasVerify ? '' : '  (بدون verify)'}${balanced ? '' : '  ⚠ توزيع موضع الإجابة غير متوازن ' + pos}  ${Date.now() - t0}ms`);
    if (firstErr) console.log('    أول خطأ:', firstErr);
  });
}

// اختبار منع التكرار: 3 محاولات متتالية لنفس الدرس لا تتكرر أسئلتها
console.log('\n=== اختبار عدم تكرار الأسئلة بين المحاولات ===');
for (const lessonId of Object.keys(E.REG).sort()) {
  if (only && lessonId !== only) continue;
  U.seed(null);
  const hist = E.emptyHist();
  let repeats = 0, sameTpl = 0, prevTpl = new Set();
  for (let attempt = 0; attempt < 6; attempt++) {
    const qs = E.makeLessonQuiz(lessonId, 5, hist);
    const tplNow = new Set(qs.map(q => q.tplId));
    qs.forEach(q => { if (hist.fps.has(q.fp)) repeats++; });
    if (attempt > 0) for (const t of tplNow) if (prevTpl.has(t)) sameTpl++;
    qs.forEach(q => hist.fps.add(q.fp));
    hist.lastTpl[lessonId] = tplNow; prevTpl = tplNow;
  }
  console.log(`${repeats ? '✗' : '✓'} ${lessonId}: أسئلة مكررة حرفيًا=${repeats}  | قوالب مكررة بين محاولتين متتاليتين=${sameTpl}`);
  if (repeats) totalFail++;
}

console.log(`\nالمجموع: ${totalQ} سؤال مولّد، الإخفاقات: ${totalFail}`);
if (noVerify.length) console.log('قوالب بدون تحقق مستقل (تحتاج مراجعة بشرية):', noVerify.join('، '));
process.exit(totalFail ? 1 : 0);
