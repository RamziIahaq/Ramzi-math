/* =====================================================================
   app.js — شاشات الموقع والتنقل
   ---------------------------------------------------------------------
   الأقسام (كل قسم موصوف بتعليق عربي):
   1) أدوات مساعدة: تهريب النص، عرض المعادلات، الإشعارات
   2) بناء الاختبارات (درس / فصل / نهائي) وحفظ الجلسة لاستئنافها
   3) شاشة الرئيسية (ثلاث بطاقات: الدرس التالي، المقرر، معالجة الأخطاء)
   4) شاشة المقرر (الفصول والدروس)
   4ب) شاشة شرح الدرس (ملخص + شرح + أمثلة ثم «أكمل» أو «اختبر»)
   5) شاشة الاختبار (سؤال بسؤال)
   6) شاشة النتيجة
   7) شاشة مراجعة الأخطاء بعد الاختبار
   7ب) معالجة الأخطاء: لوحة المهارات الضعيفة ← تعلّم ← تدريب موجّه ← اختبار إتقان
   8) نافذة تسجيل الدخول
   9) الموجّه (الروابط #/...) والتشغيل
   ===================================================================== */
(function () {
  'use strict';
  const C = window.APP_CONFIG, E = window.MathEngine, P = window.Progress, DB = window.DB;
  const app = document.getElementById('app');
  const S = { att: [], quiz: null, last: null, timer: null, prac: null };
  const LET = ['أ', 'ب', 'ج', 'د'];

  /* ================= 1) أدوات مساعدة ================= */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // نص السؤال/الخيار → HTML (الرسوم SVG تُترك كما هي، والباقي يُهرَّب ثم تُحوَّل الأسطر)
  const rich = s => String(s).startsWith('<svg') ? String(s) : esc(s).replace(/\n/g, '<br>');
  // نص الشرح → HTML: تهريب ثم **عريض** وأسطر جديدة (المعادلات $..$ تُرسم بعدها بـ KaTeX)
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  const LV = { 1: ['سهل', 'lv1'], 2: ['متوسط', 'lv2'], 3: ['متقدم', 'lv3'] };
  const skillsWord = n => n === 1 ? 'مهارة واحدة' : n === 2 ? 'مهارتان' : (n >= 3 && n <= 10) ? `${n} مهارات` : `${n} مهارة`;
  const timesWord = n => n === 1 ? 'مرة' : n === 2 ? 'مرتين' : (n >= 3 && n <= 10) ? `${n} مرات` : `${n} مرة`;
  function typeset(el) {
    if (window.renderMathInElement) {
      try { window.renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false }); } catch (e) { console.warn(e); }
    }
  }
  function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }
  // التنقل: في الموقع العادي عبر رابط #/ ، وفي صفحة المعاينة (window.__MEM_ROUTE) داخل الذاكرة
  let mem = null;
  const curHash = () => (window.__MEM_ROUTE ? (mem || '#/') : (location.hash || '#/'));
  const go = h => { if (window.__MEM_ROUTE) { mem = h; route(); } else location.hash = h; };
  document.addEventListener('click', e => { const a = window.__MEM_ROUTE && e.target.closest('a[href^="#/"]'); if (a) { e.preventDefault(); go(a.getAttribute('href')); } });
  const fmtTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const stopTimer = () => { if (S.timer) { clearInterval(S.timer); S.timer = null; } };
  const lessonTitle = id => { const f = P.findLesson(id); return f ? f.l.title : id; };

  function render(html, keep) { const y = window.scrollY; app.innerHTML = html; typeset(app); window.scrollTo(0, keep ? y : 0); }

  /* ================= 2) بناء الاختبارات + حفظ الجلسة ================= */
  const sessKey = () => 'math.session.v1.' + DB.uid();
  const lastKey = () => 'math.last.v1.' + DB.uid();
  const saveSession = () => { if (S.quiz && !S.quiz.finished) DB.store.set(sessKey(), { key: S.quiz.key, at: Date.now(), quiz: S.quiz }); };

  function buildQuiz(kind, ref) {
    const att = S.att;
    if (kind === 'lesson') {
      const f = P.findLesson(ref); if (!f || !P.ready(ref)) return null;
      const qs = E.makeLessonQuiz(ref, C.QUESTIONS_PER_LESSON, P.history(att, [ref]));
      return { title: `الدرس ${num(ref)}: ${f.l.title}`, qs };
    }
    if (kind === 'chapter') {
      const ch = P.chapters().find(c => String(c.id) === String(ref)); if (!ch) return null;
      const ids = P.readyLessons(ch).map(l => l.id); if (!ids.length) return null;
      const plan = ids.map(id => ({ lessonId: id, count: C.CHAPTER_QUESTIONS_PER_LESSON }));
      return { title: `اختبار الفصل ${ch.n || ch.id}: ${ch.title}`, qs: E.makeMixedQuiz(plan, P.history(att, ids)) };
    }
    if (kind === 'fix') {            // اختبار إتقان لمهارة واحدة (من معالجة الأخطاء)
      const lid = String(ref).split(':')[0]; if (!P.ready(lid)) return null;
      const qs = E.makeSkillQuiz(ref, C.FIX_TEST_QUESTIONS, P.history(att, [lid])); if (!qs.length) return null;
      return { title: `اختبار إتقان: ${P.skillInfo(ref).name}`, qs };
    }
    if (kind !== 'final') return null;   // رابط غير معروف
    // الاختبار النهائي: نوزّع الأسئلة على الفصول الجاهزة ثم على دروس كل فصل
    const chs = P.readyChapters(ref === 'a' ? 1 : ref === 'b' ? 3 : 2); if (!chs.length) return null;
    const allIds = []; let plan = [];
    E.spread(chs.map(c => c.id), C.FINAL_EXAM_QUESTIONS).forEach(share => {
      const ch = chs.find(c => c.id === share.lessonId), ids = P.readyLessons(ch).map(l => l.id);
      allIds.push(...ids);
      plan = plan.concat(E.spread(ids, share.count).filter(p => p.count > 0));
    });
    return { title: 'الاختبار النهائي', qs: E.makeMixedQuiz(plan, P.history(att, allIds)) };
  }

  /* يبدأ اختبارًا (أو يستأنف المحفوظ إن وُجد ولم تمر عليه 12 ساعة) */
  function startQuiz(kind, ref, forceNew) {
    const key = kind + ':' + ref;
    const sv = DB.store.get(sessKey());
    if (!forceNew && sv && sv.key === key && Date.now() - sv.at < 12 * 3600e3 && sv.quiz && sv.quiz.qs && sv.quiz.qs.length) { S.quiz = sv.quiz; return true; }
    DB.store.del(sessKey());
    const b = buildQuiz(kind, ref); if (!b || !b.qs.length) return false;
    S.quiz = { key, kind, ref, title: b.title, qs: b.qs, ans: b.qs.map(() => -1), flags: b.qs.map(() => false), idx: 0, startedAt: Date.now(), finished: false };
    saveSession(); return true;
  }

  async function finishQuiz() {
    const q = S.quiz; if (!q || q.finished) return; q.finished = true; stopTimer();
    const score = q.qs.reduce((s, x, i) => s + (q.ans[i] === x.answer ? 1 : 0), 0);
    const att = {
      kind: q.kind, ref: String(q.ref), score, total: q.qs.length, durationSec: Math.round((Date.now() - q.startedAt) / 1000),
      items: q.qs.map((x, i) => ({ l: x.lessonId, t: x.tplId, fp: x.fp, ok: q.ans[i] === x.answer ? 1 : 0 })),
    };
    const saved = await DB.saveAttempt(att); S.att.push(saved);
    S.last = { quiz: q, score, total: q.qs.length, durationSec: att.durationSec };
    DB.store.set(lastKey(), S.last); DB.store.del(sessKey());
    go('#/result');
  }

  /* ================= 3) الرئيسية ================= */
  const num = id => String(id).replace(/^[ab]/, '');
  function viewHome() {
    const done = P.readyChapters().flatMap(c => P.readyLessons(c)).filter(l => P.lessonDone(S.att, l.id)).length;
    const total = P.readyChapters().flatMap(c => P.readyLessons(c)).length;
    const lessonAtt = S.att.filter(a => a.kind === 'lesson');
    const avg = lessonAtt.length ? Math.round(lessonAtt.reduce((s, a) => s + a.score / a.total, 0) / lessonAtt.length * 100) : null;
    const u = DB.user(), weak = P.weakSkills(S.att), rep = weak.filter(w => w.repeated).length;
    const fixSub = weak.length ? `${skillsWord(weak.length)} تحتاج علاجًا${rep ? ` (${rep} منها تتكرر)` : ''}` : (S.att.length ? 'لا توجد أخطاء متكررة حاليًا، ممتاز!' : 'يتتبّع أخطاءك ويعلّمك كيف تعالجها');
    render(`
      <h1 class="hero">${u ? `أهلًا ${esc(u.name)}، ` : ''}وقت التدريب. يلا نبدأ!</h1>
      ${S.att.length ? `<div class="statline"><div class="stat"><b>${done}/${total}</b><span>دروس منجزة</span></div><div class="stat"><b>${S.att.length}</b><span>محاولات</span></div><div class="stat"><b>${avg === null ? '—' : avg + '%'}</b><span>متوسط الدروس</span></div></div>` : ''}
      <div class="card"><div class="eyebrow">الرياضيات</div><div class="row"><div class="tile">1<small>math</small></div>
        <div class="grow"><div class="title">رياضيات أولى ثانوي</div><div class="sub">دروس واختبارات الفصول الأربعة</div></div>
        <a class="btn" href="#/course/1">ابدأ ←</a></div></div>
      <div class="card"><div class="eyebrow">الرياضيات</div><div class="row"><div class="tile">2<small>math</small></div>
        <div class="grow"><div class="title">رياضيات ثاني ثانوي</div><div class="sub">دروس واختبارات الفصول الأربعة</div></div>
        <a class="btn" href="#/course/2">ابدأ ←</a></div></div>
      <div class="card"><div class="eyebrow">الرياضيات</div><div class="row"><div class="tile">3<small>math</small></div>
        <div class="grow"><div class="title">رياضيات ثالث ثانوي</div><div class="sub">دروس واختبارات الفصول الأربعة</div></div>
        <a class="btn" href="#/course/3">ابدأ ←</a></div></div>
      <div class="card"><div class="eyebrow">معالجة الأخطاء</div>
        <div class="row"><div class="tile alt">!<small>fix</small></div>
          <div class="grow"><div class="title">معالجة الأخطاء</div><div class="sub">${fixSub}</div></div>
          <a class="btn ${weak.length ? '' : 'ghost'}" href="#/fix">افتح ←</a></div></div>`);
  }

  /* ================= 4) المقرر ================= */
  function viewCourse(g) {
    g = S.grade = +g || S.grade || 2;
    const gname = ['أولى', 'ثاني', 'ثالث'][g - 1], fref = ['a', 'final', 'b'][g - 1];
    const lockHtml = (txt) => `<span class="sub">🔒 ${txt}</span>`;
    const chaps = P.chapters().filter(c => P.grade(c) === g).map(ch => {
      const rd = P.readyLessons(ch), done = rd.filter(l => P.lessonDone(S.att, l.id)).length;
      const unl = P.chapterUnlocked(S.att, ch), ca = P.chapterAttempts(S.att, ch.id), cbest = ca.length ? Math.max(...ca.map(a => Math.round(a.score / a.total * 100))) : null;
      const rows = ch.lessons.map(l => {
        const ok = P.ready(l.id), m = P.mastery(S.att, l.id);
        return `<div class="lrow"><span class="lnum">${num(l.id)}</span>
          <div class="ltitle">${esc(l.title)}${m.best !== null ? `<span class="lbest">أفضل نتيجة: ${m.best}/${C.QUESTIONS_PER_LESSON} • ${m.tries} محاولة</span>` : ''}</div>
          ${ok ? `<span class="chip ${m.cls}">${m.label}</span><a class="btn sm" href="#/lesson/${l.id}">${m.tries ? 'ادخل' : 'ابدأ'}</a>` : `<span class="chip m-soon">قريبًا</span>`}</div>`;
      }).join('');
      const exam = rd.length ? `<div class="lrow exam"><span class="lnum">اختبار</span><div class="ltitle">اختبار الفصل ${ch.n || ch.id}${cbest !== null ? `<span class="lbest">أفضل نتيجة: ${cbest}%</span>` : ''}</div>
        ${unl ? `<a class="btn sm" href="#/quiz/chapter/${ch.id}">${ca.length ? 'أعد' : 'ابدأ'}</a>` : lockHtml('أكمل الدروس لفتحه')}</div>` : '';
      return `<details class="chap" ${(ch.n || ch.id) === 1 || rd.length ? 'open' : ''}><summary><span class="chnum">${ch.n || ch.id}</span><div class="grow"><div class="title" style="font-size:18px">${esc(ch.title)}</div>
        <div class="sub">${rd.length ? `${done} من ${rd.length} دروس جاهزة منجزة` : 'قريبًا'}</div></div><span class="caret">‹</span></summary>${rows}${exam}</details>`;
    }).join('');
    const fu = P.finalUnlocked(S.att, g), fa = P.finalAttempts(S.att, fref), fbest = fa.length ? Math.max(...fa.map(a => Math.round(a.score / a.total * 100))) : null;
    const chs = P.readyChapters(g).map(c => c.n || c.id).join('، ');
    render(`<a class="back" href="#/">→ الرئيسية</a><h1 class="hero" style="font-size:28px;margin-top:4px">رياضيات ${gname} ثانوي</h1>${chaps}
      <div class="card"><div class="eyebrow">الاختبار النهائي</div><div class="row"><div class="tile" style="font-size:26px">${C.FINAL_EXAM_QUESTIONS}</div>
        <div class="grow"><div class="title">اختبار شامل</div><div class="sub">${C.FINAL_EXAM_QUESTIONS} سؤالًا مختلطًا من الفصول الجاهزة${chs ? ` (${chs})` : ''}${fbest !== null ? ` • أفضل نتيجة ${fbest}%` : ''}</div></div>
        ${fu ? `<a class="btn" href="#/quiz/final/${fref}">${fa.length ? 'أعد' : 'ابدأ'} ←</a>` : `<span class="sub">🔒 أنهِ اختبارات الفصول</span>`}</div></div>`);
  }

  /* ================= 4ب) شرح الدرس ================= */
  const contentOf = id => (window.LESSON_CONTENT || {})[id] || null;
  const nextReadyLesson = id => { let found = false; for (const ch of P.chapters()) for (const l of ch.lessons) { if (found && P.ready(l.id)) return l; if (l.id === id) found = true; } return null; };
  function exampleHtml(ex, i, badge) {
    const [lt, lc] = LV[ex.lv] || LV[2];
    return `<div class="ex"><div class="exhead"><span class="chip ${lc}">${lt}</span>${badge ? `<span class="chip m-mastered">${badge}</span>` : ''}<span class="sub">مثال ${i}</span></div>
      <div class="exq">${md(ex.q)}</div><ol class="steps">${ex.steps.map(t => `<li>${md(t)}</li>`).join('')}</ol></div>`;
  }
  function viewLesson(id) {
    const f = P.findLesson(id), c = contentOf(id);
    if (f) S.grade = P.grade(f.ch);
    if (!f || !P.ready(id)) { render(`<div class="empty">هذا الدرس غير متاح بعد.<br><br><a class="btn ghost" href="#/course">رجوع</a></div>`); return; }
    const nx = nextReadyLesson(id), m = P.mastery(S.att, id);
    const body = c ? `
      <div class="card sumcard"><div class="eyebrow">ملخص الدرس</div><ul class="plain">${c.summary.map(t => `<li>${md(t)}</li>`).join('')}</ul></div>
      <h2 class="sect">الشرح الكامل</h2>
      ${c.sections.map(sec => `<div class="card prose"><h3>${md(sec.h)}</h3>${(sec.p || []).map(t => `<p>${md(t)}</p>`).join('')}${sec.ul ? `<ul>${sec.ul.map(t => `<li>${md(t)}</li>`).join('')}</ul>` : ''}</div>`).join('')}
      <h2 class="sect">أمثلة محلولة (من الأسهل إلى الأصعب)</h2>
      ${c.examples.slice().sort((a, b) => a.lv - b.lv).map((ex, i) => exampleHtml(ex, i + 1)).join('')}`
      : `<div class="card"><div class="empty" style="padding:20px 0">شرح هذا الدرس قيد الإعداد. يمكنك اختبار نفسك الآن.</div></div>`;
    render(`<a class="back" href="#/course">→ الدروس</a>
      <div class="lhead"><span class="lnum">${num(id)}</span><h1 class="hero left">${esc(f.l.title)}</h1>${m.tries ? `<span class="chip ${m.cls}">${m.label}</span>` : ''}</div>
      ${body}
      <div class="card choose"><div class="title" style="font-size:19px">خلصت الدرس؟ اختر الخطوة التالية</div>
        <div class="sub" style="margin:2px 0 12px">الاختبار ${C.QUESTIONS_PER_LESSON} أسئلة جديدة في كل مرة، وستعرف مستواك فورًا.</div>
        <a class="btn block ghost" href="#/simple/${id}" style="margin-bottom:10px">ما فهمت؟ بسّطها أكثر، خطوة خطوة</a>
        <div class="qfoot" style="margin-top:0">
          <a class="btn ghost" href="${nx ? '#/lesson/' + nx.id : '#/course'}">${nx ? `أكمل ← الدرس ${num(nx.id)}` : 'أكمل ← العودة للدروس'}</a>
          <a class="btn" href="#/quiz/lesson/${id}">اختبر نفسك</a></div></div>`);
  }

  /* ================= 4ج) بسّطها أكثر: شرح تدريجي حبّة حبّة ================= */
  // يبني الخطوات من شرح الدرس نفسه: الفكرة بسرعة ← كل قسم من الشرح ← أمثلة الأسهل أولًا.
  // في كل خطوة تظهر المعلومة قطعة قطعة، والطالب هو اللي يقرر متى ينتقل.
  const SM = { id: null, i: 0, k: 1 };
  function simpleSteps(c) {
    const L = [{ t: 'الفكرة بسرعة', ps: c.summary }];
    c.sections.forEach(s => L.push({ t: s.h, ps: (s.p || []).concat(s.ul || []) }));
    c.examples.slice().sort((x, y) => x.lv - y.lv).slice(0, 3).forEach((e, j) => L.push({ t: 'مثال ' + (j + 1) + ': جرّب معي', q: e.q, ps: e.steps, ex: 1 }));
    return L;
  }
  function viewSimple(id) {
    const c = contentOf(id), f = P.findLesson(id);
    if (!c || !f || !P.ready(id)) return go('#/lesson/' + id);
    if (SM.id !== id) { SM.id = id; SM.i = 0; SM.k = 1; }
    const L = simpleSteps(c), n = L.length, $ = x => document.getElementById(x);
    if (SM.i >= n) {
      render(`<a class="back" href="#/lesson/${id}">→ الشرح الكامل</a><div class="card result"><h2>جاهز للاختبار؟</h2>
        <p class="sub">مرّيت على ${n} خطوات. إذا في شي مو واضح ارجع وأعد الخطوة.</p>
        <div class="actions"><a class="btn" href="#/quiz/lesson/${id}">ابدأ الاختبار</a><button class="btn ghost" id="smBack">ارجع للخطوات</button></div></div>`);
      $('smBack').onclick = () => { SM.i = 0; SM.k = 1; viewSimple(id); }; return;
    }
    const s = L[SM.i], all = SM.k >= s.ps.length;
    render(`<a class="back" href="#/lesson/${id}">→ الشرح الكامل</a>
      <div class="lhead"><span class="lnum">${num(id)}</span><h1 class="hero left">${esc(f.l.title)}</h1></div>
      <div class="bar" style="margin-bottom:6px"><i style="width:${Math.round(SM.i / n * 100)}%"></i></div><div class="qcount">الخطوة ${SM.i + 1} من ${n}</div>
      <div class="card prose sm"><h3>${md(s.t)}</h3>${s.q ? `<div class="exq">${md(s.q)}</div>` : ''}
        ${s.ps.slice(0, SM.k).map((t, j) => `<p class="${j === SM.k - 1 ? 'new' : ''}">${s.ex ? `<b>${j + 1}.</b> ` : ''}${md(t)}</p>`).join('')}</div>
      <div class="qfoot"><button class="btn ghost" id="smPrev" ${SM.i ? '' : 'disabled'}>رجوع</button>
        <button class="btn" id="smNext">${all ? 'فهمت، التالي' : 'كمّل شوي شوي'}</button></div>
      <div style="margin-top:10px;text-align:center"><button class="link" id="smAgain">ما فهمت، أعد هالخطوة من أولها</button></div>`, true);
    $('smNext').onclick = () => { if (all) { SM.i++; SM.k = 1; window.scrollTo(0, 0); } else SM.k++; viewSimple(id); };
    $('smPrev').onclick = () => { if (SM.i) { SM.i--; SM.k = 1; window.scrollTo(0, 0); viewSimple(id); } };
    $('smAgain').onclick = () => { SM.k = 1; viewSimple(id); };
  }

  /* ================= 5) شاشة الاختبار ================= */
  function viewQuiz(kind, ref, fresh) {
    if (!startQuiz(kind, ref, fresh)) { render(`<div class="empty">هذا الاختبار غير متاح بعد.<br><br><a class="btn ghost" href="#/course">رجوع</a></div>`); return; }
    paintQuestion();
  }

  function paintQuestion(showNav, keep) {
    const q = S.quiz, i = q.idx, item = q.qs[i], isFinal = q.kind === 'final', n = q.qs.length;
    const segs = q.qs.map((_, k) => `<i class="${k === i ? 'cur' : (q.ans[k] >= 0 ? 'done' : '')}"></i>`).join('');
    const opts = item.options.map((o, k) => `<button class="opt ${q.ans[i] === k ? 'sel' : ''}" data-k="${k}" role="radio" aria-checked="${q.ans[i] === k}">
        <span class="let">${LET[k]}</span><span class="grow">${rich(o)}</span></button>`).join('');
    const answered = q.ans.filter(a => a >= 0).length, last = i === n - 1;
    const canNext = isFinal || q.ans[i] >= 0;
    const nav = (isFinal && showNav) ? `<div class="card" style="margin-top:14px"><b>التنقل بين الأسئلة</b> <span class="sub">(${answered}/${n} مجاب)</span><div class="navgrid">${q.qs.map((_, k) => `<button data-go="${k}" class="${q.ans[k] >= 0 ? 'ans' : ''} ${k === i ? 'cur' : ''} ${q.flags[k] ? 'flag' : ''}">${k + 1}</button>`).join('')}</div></div>` : '';
    render(`
      <div class="qhead"><button class="xbtn" id="qx" aria-label="خروج">×</button><div class="qtitle">${esc(q.title)}</div>${isFinal ? `<div class="timer" id="timer">00:00</div>` : ''}</div>
      <div class="segs">${segs}</div>
      <div class="qcount">السؤال ${i + 1} من ${n}</div>
      <div class="stem">${rich(item.stem)}</div>
      ${item.figure ? `<div class="fig">${item.figure}</div>` : ''}
      <div class="opts ${item.optFig ? 'figs' : ''}" role="radiogroup">${opts}</div>
      ${isFinal ? `<button class="flagbtn ${q.flags[i] ? 'on' : ''}" id="flag">⚑ ${q.flags[i] ? 'إلغاء التعليم' : 'علّم للمراجعة'}</button> <button class="flagbtn" id="navtoggle">☰ كل الأسئلة</button>` : ''}
      <div class="qfoot">
        ${i > 0 ? `<button class="btn ghost" id="prev">السابق</button>` : ''}
        <button class="btn ${canNext ? '' : 'off'}" id="next" ${canNext ? '' : 'disabled'}>${last ? 'إنهاء الاختبار' : 'التالي'}</button>
      </div>${nav}`, keep);

    const refresh = nv => { q.idx = nv; saveSession(); paintQuestion(); };
    app.querySelectorAll('.opt').forEach(b => b.onclick = () => { q.ans[i] = +b.dataset.k; saveSession(); paintQuestion(showNav, true); });
    const $ = id => document.getElementById(id);
    $('qx').onclick = async () => { if (await ask('تريد الخروج من الاختبار؟ سيُحفظ تقدمك ويمكنك المتابعة لاحقًا.', 'خروج', 'متابعة الاختبار')) { stopTimer(); go(q.kind === 'fix' ? '#/fix' : '#/course'); } };
    if ($('prev')) $('prev').onclick = () => refresh(i - 1);
    $('next').onclick = async () => {
      if (!canNext) return;
      if (!last) return refresh(i + 1);
      const un = q.ans.filter(a => a < 0).length;
      if (un && !(await ask(`لديك ${un} ${un === 1 ? 'سؤال' : 'أسئلة'} بدون إجابة وستُحسب خاطئة. هل تريد الإنهاء؟`, 'إنهاء الاختبار', 'رجوع'))) return;
      finishQuiz();
    };
    if ($('flag')) $('flag').onclick = () => { q.flags[i] = !q.flags[i]; saveSession(); paintQuestion(showNav, true); };
    if ($('navtoggle')) $('navtoggle').onclick = () => paintQuestion(!showNav, true);
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { q.idx = +b.dataset.go; saveSession(); paintQuestion(true); });
    if (isFinal) {
      stopTimer();
      const tick = () => { const t = $('timer'); if (t) t.textContent = fmtTime(Math.round((Date.now() - q.startedAt) / 1000)); };
      tick(); S.timer = setInterval(tick, 1000);
    }
  }

  // اختصارات لوحة المفاتيح: 1-4 لاختيار إجابة، Enter للتالي
  document.addEventListener('keydown', e => {
    const target = e.target;
    if (!S.quiz || S.quiz.finished || !/^#\/quiz\//.test(curHash()) ||
      (target && target.closest && target.closest('input,textarea,select,[contenteditable]'))) return;
    if (/^[1-4]$/.test(e.key)) {
      const b = app.querySelectorAll('.opt')[+e.key - 1];
      if (b) { e.preventDefault(); b.click(); }
    } else if (e.key === 'Enter') {
      const n = document.getElementById('next');
      if (n && !n.disabled) { e.preventDefault(); n.click(); }
    }
  });

  /* ================= 6) النتيجة ================= */
  function viewResult() {
    const L = S.last || DB.store.get(lastKey());
    if (!L) return go('#/course');
    S.last = L;
    const { quiz: q, score, total } = L, pct = Math.round(score / total * 100);
    const wrong = total - score, isLesson = q.kind === 'lesson', isFix = q.kind === 'fix';
    let [msg, col] = P.message(score, total), fixNote = '';
    if (isFix) {
      // معالجة الأخطاء: الإتقان الكامل فقط (كل الأسئلة صحيحة)
      if (!wrong) { msg = 'أتقنت هذه المهارة! تم حل هذا الخطأ'; col = 'var(--green)'; }
      else { msg = 'قريب، لم تُتقنها بعد. راجع أخطاءك ثم أعد الاختبار'; col = '#b26a00'; }
      const nextWeak = P.weakSkills(S.att).find(w => w.key !== q.ref);
      fixNote = !wrong && nextWeak ? `<div class="note" style="text-align:start;margin-top:12px">المهارة التالية التي تحتاج علاجًا: <b>${esc(P.skillInfo(nextWeak.key).name)}</b> <a class="link" href="#/fix/learn/${nextWeak.key}">عالجها الآن ←</a></div>` : '';
    }
    // تفصيل حسب الدرس (للاختبارات المختلطة)
    let brk = '';
    if (!isLesson && !isFix) {
      const per = {}; q.qs.forEach((x, i) => { const r = per[x.lessonId] = per[x.lessonId] || { ok: 0, n: 0 }; r.n++; if (q.ans[i] === x.answer) r.ok++; });
      brk = `<div class="brk"><b>أداؤك حسب الدرس</b>` + Object.keys(per).sort().map(id => {
        const r = per[id], p = Math.round(r.ok / r.n * 100);
        return `<div class="lrow"><span class="lnum">${num(id)}</span><div class="bar"><i style="width:${p}%;background:${p >= 80 ? 'var(--green)' : p >= 50 ? '#d99a2b' : 'var(--red)'}"></i></div><span class="pct">${r.ok}/${r.n}</span>${p < 70 ? `<a class="link" href="#/lesson/${id}">راجع</a>` : ''}</div>`;
      }).join('') + `</div>`;
    }
    const nx = isLesson ? nextReadyLesson(q.ref) : null;
    const again = isLesson ? `#/quiz/lesson/${q.ref}?new=1` : isFix ? `#/quiz/fix/${q.ref}?new=1` : (q.kind === 'chapter' ? `#/quiz/chapter/${q.ref}?new=1` : `#/quiz/final/${q.ref}?new=1`);
    const relearn = isFix ? (wrong ? `<a class="btn ghost" href="#/fix/learn/${q.ref}">أعد الشرح والأمثلة</a>` : '')
      : (isLesson && wrong && contentOf(q.ref) ? `<a class="btn ghost" href="#/lesson/${q.ref}">راجع شرح الدرس</a>` : '');
    render(`<div class="card result"><div class="eyebrow" style="justify-content:center">${esc(q.title)}</div>
      <div class="ring" style="--p:${pct};--c:${col}"><div>${score}/${total}<small>${pct}%</small></div></div>
      <h2 style="color:${col}">${msg}</h2>
      <div class="sub">${L.durationSec ? `الزمن: ${fmtTime(L.durationSec)}` : ''}</div>${fixNote}
      <div class="actions">
        ${wrong ? `<a class="btn" href="#/review">مراجعة الأخطاء (${wrong})</a>` : ''}
        ${relearn}
        <a class="btn ${wrong ? 'ghost' : ''}" href="${again}">إعادة الاختبار بأسئلة جديدة</a>
        ${nx ? `<a class="btn ghost" href="#/lesson/${nx.id}">الدرس التالي: ${nx.id}</a>` : ''}
        ${isFix ? `<a class="btn ghost" href="#/fix">العودة لمعالجة الأخطاء</a>` : `<a class="btn ghost" href="#/course">العودة للدروس</a>`}</div>${brk}</div>`);
  }

  /* ================= 7) مراجعة الأخطاء ================= */
  function viewReview(all) {
    const L = S.last || DB.store.get(lastKey()); if (!L) return go('#/course');
    const q = L.quiz, rows = q.qs.map((x, i) => ({ x, i, ok: q.ans[i] === x.answer })).filter(r => all || !r.ok);
    const cards = rows.map(({ x, i, ok }) => `<div class="rv"><div class="qcount">السؤال ${i + 1} • الدرس ${num(x.lessonId)} ${ok ? '• ✓ إجابتك صحيحة' : (q.ans[i] < 0 ? '• لم تجب' : '• ✗ إجابتك خاطئة')}</div>
      <div class="stem" style="font-size:17.5px">${rich(x.stem)}</div>${x.figure ? `<div class="fig">${x.figure}</div>` : ''}
      <div class="opts ${x.optFig ? 'figs' : ''}">${x.options.map((o, k) => {
        const cls = k === x.answer ? 'ok' : (k === q.ans[i] ? 'no' : '');
        return `<div class="opt ${cls}"><span class="let">${LET[k]}</span><span class="grow">${rich(o)}</span>${cls === 'ok' ? '<span class="tag">الإجابة الصحيحة</span>' : (cls === 'no' ? '<span class="tag">إجابتك</span>' : '')}</div>`;
      }).join('')}</div>
      <div class="sol"><h4>طريقة الحل</h4><ol>${x.solution.map(s => `<li>${rich(s)}</li>`).join('')}</ol></div>${ok ? '' : `<a class="link" href="#/fix/learn/${x.tplId}">عالج هذه المهارة ←</a>`}</div>`).join('');
    render(`<a class="back" href="#/result">→ النتيجة</a><h1 class="hero" style="font-size:26px;margin-top:4px">مراجعة الأخطاء</h1>
      <div class="tabs"><button class="${all ? '' : 'on'}" id="tw">الأخطاء فقط</button><button class="${all ? 'on' : ''}" id="ta">كل الأسئلة</button></div>
      ${cards || '<div class="empty">لا توجد أخطاء. أحسنت!</div>'}
      <a class="btn block" href="${q.kind === 'fix' ? '#/fix' : '#/course'}">${q.kind === 'fix' ? 'العودة لمعالجة الأخطاء' : 'العودة للدروس'}</a>`);
    document.getElementById('tw').onclick = () => viewReview(false); document.getElementById('ta').onclick = () => viewReview(true);
  }

  /* ================= 7ب) معالجة الأخطاء =================
     المسار: لوحة المهارات الضعيفة (#/fix) ← تعلّم الأسس والأمثلة (#/fix/learn/مهارة)
             ← تدريب موجّه بتصحيح فوري (#/fix/practice/مهارة) ← اختبار إتقان (#/quiz/fix/مهارة)
     لا تُعتبر المهارة محلولة إلا إذا أجبت كل أسئلة اختبار الإتقان صح؛ وإلا تبقى في اللوحة.
     التحليل نفسه (ما هي المهارات الضعيفة ولماذا) في progress.js ← P.skillStats */
  const skillOk = key => /^[ab]?\d+-\d+:[\w-]+$/.test(key || '') && P.ready(key.split(':')[0]) && E.templatesOf(key.split(':')[0]).some(t => t.fullId === key);

  function fixCard(w) {
    const info = P.skillInfo(w.key), last = Math.min(5, w.total);
    return `<div class="card fixcard"><div class="row" style="align-items:flex-start">
      <span class="lnum">${num(w.lessonId)}</span>
      <div class="grow"><div class="title" style="font-size:18px">${esc(info.name)}</div>
        <div class="sub">أخطأت ${timesWord(w.wrongAll)} من ${w.total} • ${w.repeated ? '<b style="color:var(--red)">خطأ يتكرر</b>' : 'خطأ حديث'}</div>
        <div class="cause"><b>احتمال أنك تعاني من:</b> ${esc(info.cause)}</div></div></div>
      <a class="btn block" style="margin-top:12px" href="#/fix/learn/${w.key}">عالج هذه المهارة ←</a></div>`;
  }

  function viewFix() {
    const weak = P.weakSkills(S.att), stats = P.skillStats(S.att).filter(x => P.ready(x.lessonId));
    const fixed = stats.filter(x => !x.weak && x.wrongAll > 0), rep = weak.filter(w => w.repeated), other = weak.filter(w => !w.repeated);
    let body;
    if (!S.att.length) body = `<div class="empty">لم تُجرِ أي اختبار بعد، لذلك لا توجد أخطاء لنعالجها.<br>ابدأ بأي درس وسنتتبع أخطاءك تلقائيًا.<br><br><a class="btn" href="#/course">ابدأ الدروس</a></div>`;
    else if (!weak.length) body = `<div class="card result"><h2 style="color:var(--green)">لا توجد مهارات ضعيفة حاليًا</h2><div class="sub">استمر في حل الاختبارات؛ إذا تكرر أي خطأ سيظهر هنا مع طريقة علاجه.</div><div class="actions"><a class="btn" href="#/course">العودة للدروس</a></div></div>`;
    else body = `${rep.length ? `<div class="eyebrow" style="margin-top:6px">أخطاء تتكرر (الأولوية)</div>${rep.map(fixCard).join('')}` : ''}${other.length ? `<div class="eyebrow" style="margin-top:6px">أخطاء أخرى</div>${other.map(fixCard).join('')}` : ''}`;
    render(`<a class="back" href="#/">→ الرئيسية</a><h1 class="hero" style="font-size:28px;margin-top:4px">معالجة الأخطاء</h1>
      <div class="sub" style="text-align:center;margin:-10px 0 18px">نراقب كل أخطائك، ونعرف أي مهارة تتعثر فيها، ثم نعلّمك ونختبرك حتى تتقنها.</div>
      ${S.att.length ? `<div class="statline"><div class="stat"><b>${weak.length}</b><span>تحتاج علاجًا</span></div><div class="stat"><b>${rep.length}</b><span>أخطاء تتكرر</span></div><div class="stat"><b>${fixed.length}</b><span>مهارات تعافيت منها</span></div></div>` : ''}
      ${body}`);
  }

  function stepper(n) {
    const names = ['الأسس', 'أمثلة', 'تدريب', 'اختبار الإتقان'];
    return `<div class="stepper">${names.map((t, i) => `<span class="${i + 1 === n ? 'cur' : (i + 1 < n ? 'done' : '')}"><i>${i + 1}</i>${t}</span>`).join('')}</div>`;
  }

  function viewFixLearn(key) {
    if (!skillOk(key)) { render(`<div class="empty">هذه المهارة غير موجودة.<br><br><a class="btn ghost" href="#/fix">رجوع</a></div>`); return; }
    const [lid, tid] = key.split(':'), info = P.skillInfo(key), c = contentOf(lid), st = P.skillStats(S.att).find(x => x.key === key);
    const stat = st ? `أخطأت في هذه المهارة ${timesWord(st.wrongAll)} من ${st.total} إجابة.` : 'لم تجب عن هذه المهارة بعد.';
    let exs = '';
    if (c) {
      const list = c.examples.slice().sort((a, b) => (a.lv - b.lv)), rel = e => (e.skills || []).includes(tid);
      exs = list.map((ex, i) => exampleHtml(ex, i + 1, rel(ex) ? 'مرتبط بخطئك' : '')).join('');
    }
    render(`<a class="back" href="#/fix">→ معالجة الأخطاء</a>${stepper(1)}
      <h1 class="hero left" style="font-size:24px;margin:6px 0 4px">${esc(info.name)}</h1>
      <div class="sub" style="margin-bottom:14px">الدرس ${num(lid)}: ${esc(lessonTitle(lid))} • ${stat}</div>
      <div class="card diag"><div class="eyebrow">احتمال وش تعاني منه</div><p style="margin:0">${esc(info.cause)}</p></div>
      <div class="card tipcard"><div class="eyebrow">القاعدة الذهبية</div><p style="margin:0;font-weight:700">${esc(info.tip)}</p></div>
      ${c ? `<div class="card"><div class="eyebrow">الأسس التي تحتاجها</div><ul class="plain">${c.fundamentals.map(t => `<li>${md(t)}</li>`).join('')}</ul>
        <a class="link" href="#/lesson/${lid}">اقرأ شرح الدرس كاملًا ←</a></div>
      <h2 class="sect">أمثلة متدرجة الصعوبة</h2>${exs}` : ''}
      <a class="btn block" href="#/fix/practice/${key}">ابدأ التدريب الموجّه ←</a>`);
  }

  function viewFixPractice(key) {
    if (!skillOk(key)) { render(`<div class="empty">هذه المهارة غير موجودة.<br><br><a class="btn ghost" href="#/fix">رجوع</a></div>`); return; }
    if (!S.prac || S.prac.key !== key) S.prac = { key, idx: 0, pick: [], qs: E.makeSkillQuiz(key, C.FIX_PRACTICE_QUESTIONS, P.history(S.att, [key.split(':')[0]])) };
    paintPractice();
  }
  function paintPractice(keep) {
    const pr = S.prac, i = pr.idx, x = pr.qs[i], n = pr.qs.length, picked = pr.pick[i], answered = picked !== undefined, last = i === n - 1;
    const info = P.skillInfo(pr.key), good = answered && picked === x.answer;
    const opts = x.options.map((o, k) => {
      const cls = answered ? (k === x.answer ? 'ok' : (k === picked ? 'no' : '')) : '';
      return `<button class="opt ${cls}" data-k="${k}" ${answered ? 'disabled' : ''}><span class="let">${LET[k]}</span><span class="grow">${rich(o)}</span>${cls === 'ok' ? '<span class="tag">الإجابة الصحيحة</span>' : (cls === 'no' ? '<span class="tag">إجابتك</span>' : '')}</button>`;
    }).join('');
    render(`<a class="back" href="#/fix/learn/${pr.key}">→ الشرح</a>${stepper(3)}
      <div class="qcount">تدريب ${i + 1} من ${n} • ${esc(info.name)}</div>
      <div class="segs">${pr.qs.map((_, k) => `<i class="${k === i ? 'cur' : (pr.pick[k] !== undefined ? 'done' : '')}"></i>`).join('')}</div>
      <div class="stem">${rich(x.stem)}</div>${x.figure ? `<div class="fig">${x.figure}</div>` : ''}
      <div class="opts ${x.optFig ? 'figs' : ''}">${opts}</div>
      ${answered ? `<div class="feedback ${good ? 'good' : 'bad'}"><b>${good ? 'أحسنت! إجابة صحيحة' : 'ليست صحيحة، تعلّم الطريقة:'}</b>
        <ol>${x.solution.map(t => `<li>${rich(t)}</li>`).join('')}</ol></div>
        <div class="qfoot"><button class="btn" id="pnext">${last ? 'ابدأ اختبار الإتقان ←' : 'التالي'}</button></div>` : `<div class="sub" style="margin-top:14px">اختر إجابة لترى التصحيح والشرح فورًا.</div>`}`, keep);
    app.querySelectorAll('.opt:not([disabled])').forEach(b => b.onclick = () => { pr.pick[i] = +b.dataset.k; paintPractice(true); });
    const nb = document.getElementById('pnext');
    if (nb) nb.onclick = () => { if (last) { S.prac = null; go(`#/quiz/fix/${pr.key}?new=1`); } else { pr.idx++; paintPractice(); } };
  }

  /* ================= 8) تسجيل الدخول ================= */
  const authBtn = document.getElementById('authBtn'), modal = document.getElementById('modal');
  function paintAuthBtn() { const u = DB.user(); authBtn.innerHTML = u ? `<b>${esc(u.name)}</b> • خروج` : 'تسجيل الدخول'; }
  function closeModal() { modal.innerHTML = ''; }
  // نافذة تأكيد داخل الصفحة (بدل confirm الذي تحجبه بعض المتصفحات)
  function ask(msg, yes, no) {
    return new Promise(res => {
      modal.innerHTML = `<div class="modal"><div class="box"><p style="font-size:18px;margin:0 0 16px;line-height:1.8">${esc(msg)}</p><div class="actions" style="margin:0"><button class="btn" id="ay">${yes || 'نعم'}</button><button class="btn ghost" id="an">${no || 'إلغاء'}</button></div></div></div>`;
      document.getElementById('ay').onclick = () => { closeModal(); res(true); };
      document.getElementById('an').onclick = () => { closeModal(); res(false); };
    });
  }
  async function reloadData() { S.att = await DB.loadAttempts(); S.last = null; S.quiz = null; S.prac = null; paintAuthBtn(); route(); }

  const SCHOOLS = ['الحديبية', 'سعود الفيصل', 'عثمان بن عفان', 'أخرى'];
  const YEARS = ['أولى ثانوي', 'ثاني ثانوي', 'ثالث ثانوي'];
  /* ===== قفل الزائر: بعد المهلة لا مذاكرة ولا اختبار إلا بتسجيل الدخول ===== */
  const GUEST = 'math.guestMs', limit = (C.GUEST_LIMIT_MINUTES || 0) * 60000;
  const locked = () => limit > 0 && !DB.user() && (DB.store.get(GUEST) || 0) >= limit;
  function gate() {
    const on = locked(); app.inert = on;
    if (on && !modal.querySelector('[data-gate]')) openAuth(true);
  }
  function startGate() {
    const t = setInterval(() => {
      if (!DB.user() && !document.hidden && !locked()) DB.store.set(GUEST, (DB.store.get(GUEST) || 0) + 1000);
      gate();
    }, 1000);
    if (t && t.unref) t.unref();
    gate();
  }

  function openAuth(lock) {
    let tab = lock ? 'up' : 'in';
    const draw = () => {
      const up = tab === 'up';
      modal.innerHTML = `<div class="modal" id="mbg" ${lock ? 'data-gate' : ''}><div class="box">
        ${lock ? '<div class="note">سوِّ حساب أو سجّل دخول عشان تكمل المذاكرة والاختبارات ويُحفظ تقدمك.</div>' : ''}
        <div class="tabs"><button class="${up ? '' : 'on'}" data-t="in">تسجيل الدخول</button><button class="${up ? 'on' : ''}" data-t="up">إنشاء حساب</button></div>
        ${DB.mode === 'cloud' ? '' : '<div class="note"> يجب عليك تسجيل دخول ليرجعك اخر ماتوقفت.</div>'}
        ${up ? '<label class="field"><span>الاسم</span><input id="fn" autocomplete="name"></label>' : ''}
        <label class="field"><span>رقم الجوال أو البريد الإلكتروني</span><input id="fe" inputmode="email" autocomplete="username" dir="ltr" placeholder="05xxxxxxxx أو name@mail.com"></label>
        <label class="field"><span>كلمة المرور</span><input id="fp" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" dir="ltr"></label>
        ${up ? `<div class="field"><span>مدرستك</span><div class="schools">${SCHOOLS.map(s => `<label class="school"><input type="radio" name="sch" value="${s}"><b>${s}</b></label>`).join('')}</div></div>` : ''}
        ${up ? `<div class="field"><span>سنة كم؟</span><div class="schools">${YEARS.map(y => `<label class="school"><input type="radio" name="yr" value="${y}"><b>${y}</b></label>`).join('')}</div></div>` : ''}
        <div class="err" id="err"></div>
        <button class="btn block" id="go">${up ? 'إنشاء الحساب' : 'دخول'}</button>
        ${lock ? '' : '<button class="link" id="cancel" style="margin-top:8px">إلغاء</button>'}</div></div>`;
      const $ = id => document.getElementById(id);
      if (!lock) { $('cancel').onclick = closeModal; $('mbg').onclick = e => { if (e.target.id === 'mbg') closeModal(); }; }
      modal.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
      $('go').onclick = async () => {
        const err = $('err'); err.textContent = ''; err.style.color = ''; $('go').disabled = true;
        try {
          const id = $('fe').value, pw = $('fp').value;
          if (!up) await DB.signIn(id, pw);
          else {
            const name = $('fn').value.trim(), school = (modal.querySelector('input[name=sch]:checked') || {}).value;
            if (!name) throw new Error('اكتب اسمك');
            if (!school) throw new Error('اختر مدرستك');
            const grade = (modal.querySelector('input[name=yr]:checked') || {}).value;
            if (!grade) throw new Error('اختر سنتك الدراسية');
            const r = await DB.signUp({ name, id, password: pw, school, grade });
            if (r.needConfirm) { err.style.color = 'var(--ok)'; err.textContent = 'تم إنشاء الحساب. افتح بريدك وفعّل الحساب ثم سجّل الدخول.'; $('go').disabled = false; return; }
          }
          closeModal(); app.inert = false; await reloadData(); toast('أهلًا ' + DB.user().name);
        } catch (e) { err.textContent = e.message; $('go').disabled = false; }
      };
    };
    draw();
  }
  authBtn.onclick = async () => {
    if (DB.user()) { if (await ask('تسجيل الخروج؟', 'خروج', 'إلغاء')) { await DB.signOut(); await reloadData(); } }
    else openAuth(false);
  };

  /* ================= 9) الموجّه ================= */
  function route() {
    stopTimer();
    const [path, qs] = curHash().slice(1).split('?'), fresh = /(^|&)new=1/.test(qs || '');
    const seg = path.split('/').filter(Boolean);
    if (fresh) { if (window.__MEM_ROUTE) mem = '#' + path; else history.replaceState(null, '', '#' + path); if (seg[0] === 'quiz') DB.store.del(sessKey()); }
    if (!seg.length) return viewHome();
    if (seg[0] === 'course') return viewCourse(seg[1]);
    if (seg[0] === 'lesson') return viewLesson(seg[1]);
    if (seg[0] === 'simple') return viewSimple(seg[1]);
    if (seg[0] === 'fix') return seg[1] === 'learn' ? viewFixLearn(seg[2]) : seg[1] === 'practice' ? viewFixPractice(seg[2]) : viewFix();
    if (seg[0] === 'quiz') return viewQuiz(seg[1], seg[2] || 'final', fresh);
    if (seg[0] === 'result') return viewResult();
    if (seg[0] === 'review') return viewReview(false);
    viewHome();
  }
  window.addEventListener('hashchange', route);

  const gh = document.getElementById('ghLink');
  if (gh && C.GITHUB_USER) { gh.href = 'https://github.com/' + encodeURIComponent(C.GITHUB_USER); gh.querySelector('b').textContent = C.GITHUB_USER; }

  (async function boot() {
    // أي تعطّل في الاتصال بالقاعدة لا يمنع رسم الصفحة: نكمل بالنسخة المحلية
    try { await DB.init(); S.att = await DB.loadAttempts(); } catch (e) { console.warn('boot', e); }
    paintAuthBtn(); route(); startGate();
  })();
  window.__app = S;     // للمراجعة والاختبار الآلي
})();
