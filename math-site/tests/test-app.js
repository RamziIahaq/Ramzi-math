/* =====================================================================
   tests/test-app.js — اختبار آلي لتدفق الواجهة (بدون متصفح)
   التشغيل:  node tests/test-app.js
   يحاكي صفحة بسيطة ويتأكد من: الصفحة الرئيسية، صفحة الدرس (ملخص/شرح/أمثلة/أكمل/اختبر)،
   مسار معالجة الأخطاء كاملًا (لوحة ← شرح ← تدريب ← اختبار إتقان ← اختفاء الخطأ)،
   ومن تغطية الشرح والمهارات لكل الدروس والقوالب.
   ===================================================================== */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'js');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('✗', m); } else console.log('✓', m); };

/* ---- صفحة وهمية ---- */
const els = {};
const el = id => els[id] || (els[id] = { id, innerHTML: '', textContent: '', style: {}, onclick: null, children: [], appendChild() {}, remove() {}, click() { if (this.onclick) this.onclick(); }, querySelectorAll() { return []; }, querySelector() { return { textContent: '' }; }, closest() { return null; }, setAttribute() {} });
const listeners = {}, store = new Map();
global.window = global;
global.document = { getElementById: el, createElement: () => el('x' + Math.random()), body: el('body'), addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); } };
global.localStorage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
global.location = { hash: '#/' };
global.history = { replaceState(_, __, h) { location.hash = h; } };
global.addEventListener = (t, f) => { (listeners[t] = listeners[t] || []).push(f); };
global.scrollTo = () => {}; global.scrollY = 0;
global.crypto = require('crypto').webcrypto;

const load = f => require(path.join(root, f));
['config.js', 'engine.js', 'graph.js', 'curriculum.js', 'content.js', 'skills.js'].forEach(load);
fs.readdirSync(path.join(root, 'lessons')).filter(f => f.endsWith('.js')).sort().forEach(f => load('lessons/' + f));
['db.js', 'progress.js'].forEach(load);
const E = window.MathEngine, P = window.Progress;

/* ---- 1) تغطية المحتوى ---- */
ok(!P.chapterUnlocked([], P.chapters()[0]), 'اختبار الفصل مقفل قبل إكمال الدروس');
ok(!P.finalUnlocked([]), 'الاختبار النهائي مقفل قبل إنهاء اختبارات الفصول');
for (const id of Object.keys(E.REG).sort()) {
  const c = window.LESSON_CONTENT[id];
  ok(c && c.summary.length && c.sections.length && c.examples.length >= 3 && c.fundamentals.length, `الدرس ${id}: ملخص + شرح + أمثلة + أسس`);
  if (!c) continue;
  ok(c.examples.some(e => e.lv === 1) && c.examples.some(e => e.lv === 3), `الدرس ${id}: الأمثلة متدرجة من السهل للصعب`);
  const txt = JSON.stringify(c);
  ok(!/undefined|NaN/.test(txt), `الدرس ${id}: لا قيم غير صالحة`);
  let dollars = 0; for (const s of [...c.summary, ...c.fundamentals, ...c.sections.flatMap(s => [s.h, ...(s.p || []), ...(s.ul || [])]), ...c.examples.flatMap(e => [e.q, ...e.steps])]) dollars += ((s.match(/\$/g) || []).length % 2);
  ok(dollars === 0, `الدرس ${id}: علامات $ متوازنة في كل النصوص`);
  const tids = new Set(E.REG[id].map(t => t.id));
  ok(c.examples.every(e => (e.skills || []).every(s => tids.has(s))), `الدرس ${id}: كل مهارات الأمثلة موجودة فعلًا`);
}
const missing = []; for (const l in E.REG) for (const t of E.REG[l]) if (!window.SKILLS[t.fullId]) missing.push(t.fullId);
ok(!missing.length, 'كل قالب أسئلة له وصف مهارة ' + missing.join(','));

/* ---- 2) منطق تحليل المهارات ---- */
const mk = (key, oks) => ({ kind: 'lesson', ref: '1-1', score: 0, total: 1, items: oks.map(o => ({ l: '1-1', t: key, fp: Math.random() + '', ok: o })) });
let st = P.skillStats([mk('1-1:classify', [0]), mk('1-1:classify', [0]), mk('1-1:inverse', [1])]);
ok(st.find(s => s.tplId === 'classify').repeated && !st.find(s => s.tplId === 'inverse').weak, 'خطأ متكرر يُكتشف والمهارة السليمة لا');
st = P.skillStats([mk('1-1:classify', [0]), mk('1-1:classify', [1, 1, 1])]);
ok(!st.find(s => s.tplId === 'classify').weak, 'بعد 3 إجابات صحيحة متتالية تختفي المهارة من الضعيفة');
st = P.skillStats([mk('1-1:classify', [0]), mk('1-1:classify', [1, 1])]);
ok(st.find(s => s.tplId === 'classify').weak, 'إجابتان صحيحتان فقط لا تكفيان لإخفاء الخطأ');

/* ---- 3) تدفق الواجهة ---- */
(async () => {
  load('app.js');
  await new Promise(r => setTimeout(r, 30));
  const go = h => { location.hash = h; (listeners.hashchange || []).forEach(f => f()); };
  const app = () => el('app').innerHTML;

  go('#/');
  ok(app().includes('#/course/1') && app().includes('#/course/2') && app().includes('معالجة الأخطاء'), 'الرئيسية: أولى + ثاني + معالجة الأخطاء');
  ok(!app().includes('#/quiz/lesson/1-1'), 'زر «ابدأ» في الرئيسية لا يدخل الاختبار مباشرة');

  go('#/course');
  ok(app().includes('href="#/lesson/1-1"') && !app().includes('href="#/quiz/lesson/1-1"'), 'المقرر: الضغط على الدرس يفتح صفحة الشرح');

  go('#/lesson/1-1');
  ok(app().includes('ملخص الدرس') && app().includes('الشرح الكامل') && app().includes('أمثلة محلولة'), 'صفحة الدرس: ملخص + شرح + أمثلة');
  ok(app().includes('#/lesson/1-2') && app().includes('#/quiz/lesson/1-1'), 'أسفل الدرس: خيار «أكمل» (الدرس التالي) و«اختبر»');
  go('#/lesson/1-6'); ok(app().includes('href="#/course"'), 'آخر درس: «أكمل» يرجع للدروس');
  go('#/lesson/9-9'); ok(app().includes('غير متاح'), 'درس غير موجود لا يكسر الصفحة');
  go('#/quiz/foo/1'); ok(app().includes('غير متاح'), 'نوع اختبار غير معروف لا يفتح الاختبار النهائي');

  go('#/quiz/lesson/1-1');
  let enterClicks = 0, enterPrevented = false;
  const nextButton = el('next'), originalClick = nextButton.click;
  nextButton.click = () => { enterClicks++; };
  listeners.keydown.forEach(f => f({ target: nextButton, key: 'Enter', preventDefault() { enterPrevented = true; } }));
  ok(enterClicks === 1 && enterPrevented, 'اختصار Enter يمنع التفعيل المزدوج لزر التالي');
  nextButton.click = originalClick;
  let inputPrevented = false;
  listeners.keydown.forEach(f => f({ target: { closest: () => ({}) }, key: 'Enter', preventDefault() { inputPrevented = true; } }));
  ok(enterClicks === 1 && !inputPrevented, 'اختصار Enter لا يعترض الكتابة في عناصر الإدخال');

  // يحفظ إجابات الاختبار في الجلسة المحفوظة ثم يعيد فتحه (كما يحدث عند التحديث) وينقر «إنهاء»
  const D = window.DB;
  async function finishWith(hash, pick) {
    const base = hash.replace(/\?new=1/, '');
    go(hash); const q = window.__app.quiz;
    q.ans = q.qs.map(pick); q.idx = q.qs.length - 1;
    D.store.set('math.session.v1.' + D.uid(), { key: q.key, at: Date.now(), quiz: q });
    go(base);
    await el('next').onclick();
    await new Promise(r => setTimeout(r, 20));
  }
  const takeQuiz = (hash, correct) => finishWith(hash, x => correct ? x.answer : (x.answer + 1) % 4);
  await takeQuiz('#/quiz/lesson/1-1?new=1', false);
  ok(location.hash === '#/result', 'إنهاء الاختبار يفتح النتيجة'); go('#/result');
  ok(app().includes('راجع شرح الدرس') && app().includes('#/review'), 'نتيجة الدرس: مراجعة الأخطاء + راجع الشرح');
  go('#/review'); ok(app().includes('عالج هذه المهارة'), 'مراجعة الأخطاء تحوي رابط علاج المهارة');

  go('#/fix');
  const weak = P.weakSkills(window.__app.att);
  ok(weak.length === 5 && app().includes('احتمال أنك تعاني من') && app().includes('عالج هذه المهارة'), 'لوحة معالجة الأخطاء تعرض الأخطاء والسبب المحتمل (' + weak.length + ' مهارات)');

  const key = weak[0].key;
  go('#/fix/learn/' + key);
  ok(app().includes('القاعدة الذهبية') && app().includes('الأسس التي تحتاجها') && app().includes('أمثلة متدرجة الصعوبة') && app().includes('#/fix/practice/' + key), 'صفحة التعلّم: السبب + القاعدة + الأسس + أمثلة متدرجة');
  go('#/fix/practice/' + key);
  for (let i = 0; i < 3; i++) {
    const pr = window.__app.prac; ok(pr && pr.qs.length === 3, 'تدريب موجّه ' + (i + 1) + ' من 3');
    pr.pick[i] = pr.qs[i].answer; go('#/fix/practice/' + key); ok(app().includes('feedback good'), '  تصحيح فوري مع الشرح');
    await el('pnext').onclick();
    if (i < 2) go('#/fix/practice/' + key);
  }
  ok(location.hash.startsWith('#/quiz/fix/'), 'نهاية التدريب تفتح اختبار الإتقان');

  // رسوب: خطأ واحد → تبقى المهارة
  { let n = 0; await finishWith('#/quiz/fix/' + key + '?new=1', x => (n++ === 0) ? (x.answer + 1) % 4 : x.answer); }
  go('#/result');
  ok(app().includes('لم تُتقنها بعد') && app().includes('أعد الشرح والأمثلة'), 'خطأ واحد في اختبار الإتقان = لم تُتقن بعد');
  ok(P.weakSkills(window.__app.att).some(s => s.key === key), 'المهارة تبقى في لوحة الأخطاء');

  // نجاح كامل
  await takeQuiz('#/quiz/fix/' + key + '?new=1', true);
  go('#/result'); ok(app().includes('أتقنت هذه المهارة'), 'إتقان كامل (5/5) = تم حل الخطأ');
  ok(!P.weakSkills(window.__app.att).some(s => s.key === key), 'المهارة تختفي من الأخطاء بعد الإتقان');
  go('#/fix'); ok(app().includes('مهارات تعافيت منها'), 'اللوحة تعرض ما تعافيت منه');

  go('#/fix/learn/zzz'); ok(app().includes('غير موجودة'), 'مهارة غير موجودة لا تكسر الصفحة');

  console.log(fails ? `\nفشل ${fails}` : '\nكل الفحوص نجحت'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
