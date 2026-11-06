/* =====================================================================
   app.js — شاشات الموقع والتنقل
   ---------------------------------------------------------------------
   الأقسام (كل قسم موصوف بتعليق عربي):
   1) أدوات مساعدة: تهريب النص، عرض المعادلات، الإشعارات
   2) بناء الاختبارات (درس / فصل / نهائي) وحفظ الجلسة لاستئنافها
   3) شاشة الرئيسية
   4) شاشة المقرر (الفصول والدروس)
   5) شاشة الاختبار (سؤال بسؤال)
   6) شاشة النتيجة
   7) شاشة مراجعة الأخطاء
   8) نافذة تسجيل الدخول
   9) الموجّه (الروابط #/...) والتشغيل
   ===================================================================== */
(function () {
  'use strict';
  const C = window.APP_CONFIG, E = window.MathEngine, P = window.Progress, DB = window.DB;
  const app = document.getElementById('app');
  const S = { att: [], quiz: null, last: null, timer: null };
  const LET = ['أ', 'ب', 'ج', 'د'];

  /* ================= 1) أدوات مساعدة ================= */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // نص السؤال/الخيار → HTML (الرسوم SVG تُترك كما هي، والباقي يُهرَّب ثم تُحوَّل الأسطر)
  const rich = s => String(s).startsWith('<svg') ? String(s) : esc(s).replace(/\n/g, '<br>');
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
      return { title: `الدرس ${ref}: ${f.l.title}`, qs };
    }
    if (kind === 'chapter') {
      const ch = P.chapters().find(c => String(c.id) === String(ref)); if (!ch) return null;
      const ids = P.readyLessons(ch).map(l => l.id); if (!ids.length) return null;
      const plan = ids.map(id => ({ lessonId: id, count: C.CHAPTER_QUESTIONS_PER_LESSON }));
      return { title: `اختبار الفصل ${ch.id}: ${ch.title}`, qs: E.makeMixedQuiz(plan, P.history(att, ids)) };
    }
    // الاختبار النهائي: نوزّع الأسئلة على الفصول الجاهزة ثم على دروس كل فصل
    const chs = P.readyChapters(); if (!chs.length) return null;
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
    const q = S.quiz; q.finished = true; stopTimer();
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
  function viewHome() {
    const nx = P.nextLesson(S.att), done = P.readyChapters().flatMap(c => P.readyLessons(c)).filter(l => P.lessonDone(S.att, l.id)).length;
    const total = P.readyChapters().flatMap(c => P.readyLessons(c)).length;
    const lessonAtt = S.att.filter(a => a.kind === 'lesson');
    const avg = lessonAtt.length ? Math.round(lessonAtt.reduce((s, a) => s + a.score / a.total, 0) / lessonAtt.length * 100) : null;
    const u = DB.user();
    render(`
      <h1 class="hero">${u ? `أهلًا ${esc(u.name)}، ` : ''}وقت التدريب. يلا نبدأ!</h1>
      ${S.att.length ? `<div class="statline"><div class="stat"><b>${done}/${total}</b><span>دروس منجزة</span></div><div class="stat"><b>${S.att.length}</b><span>محاولات</span></div><div class="stat"><b>${avg === null ? '—' : avg + '%'}</b><span>متوسط الدروس</span></div></div>` : ''}
      ${nx ? `<div class="card"><div class="eyebrow">${nx.why === 'new' ? 'أكمل من حيث توقفت' : 'للتقوية'}</div>
        <div class="row"><div class="grow"><div class="title">الدرس ${nx.l.id}</div><div class="sub">${esc(nx.l.title)}</div></div>
        <a class="btn" href="#/quiz/lesson/${nx.l.id}">${nx.why === 'new' ? 'ابدأ' : 'تدرّب'} ←</a></div></div>` : ''}
      <div class="card"><div class="eyebrow">الرياضيات</div>
        <div class="row"><div class="tile">M<small>math</small></div>
          <div class="grow"><div class="title">رياضيات ثاني ثانوي</div><div class="sub">دروس واختبارات الفصول الأربعة</div></div>
          <a class="btn" href="#/course">ابدأ ←</a></div></div>`);
  }

  /* ================= 4) المقرر ================= */
  function viewCourse() {
    const lockHtml = (txt) => `<span class="sub">🔒 ${txt}</span>`;
    const chaps = P.chapters().map(ch => {
      const rd = P.readyLessons(ch), done = rd.filter(l => P.lessonDone(S.att, l.id)).length;
      const unl = P.chapterUnlocked(S.att, ch), ca = P.chapterAttempts(S.att, ch.id), cbest = ca.length ? Math.max(...ca.map(a => Math.round(a.score / a.total * 100))) : null;
      const rows = ch.lessons.map(l => {
        const ok = P.ready(l.id), m = P.mastery(S.att, l.id);
        return `<div class="lrow"><span class="lnum">${l.id}</span>
          <div class="ltitle">${esc(l.title)}${m.best !== null ? `<span class="lbest">أفضل نتيجة: ${m.best}/${C.QUESTIONS_PER_LESSON} • ${m.tries} محاولة</span>` : ''}</div>
          ${ok ? `<span class="chip ${m.cls}">${m.label}</span><a class="btn sm" href="#/quiz/lesson/${l.id}">${m.tries ? 'تدرّب' : 'ابدأ'}</a>` : `<span class="chip m-soon">قريبًا</span>`}</div>`;
      }).join('');
      const exam = rd.length ? `<div class="lrow exam"><span class="lnum">اختبار</span><div class="ltitle">اختبار الفصل ${ch.id}${cbest !== null ? `<span class="lbest">أفضل نتيجة: ${cbest}%</span>` : ''}</div>
        ${unl ? `<a class="btn sm" href="#/quiz/chapter/${ch.id}">${ca.length ? 'أعد' : 'ابدأ'}</a>` : lockHtml('أكمل الدروس لفتحه')}</div>` : '';
      return `<details class="chap" ${ch.id === 1 || rd.length ? 'open' : ''}><summary><span class="chnum">${ch.id}</span><div class="grow"><div class="title" style="font-size:18px">${esc(ch.title)}</div>
        <div class="sub">${rd.length ? `${done} من ${rd.length} دروس جاهزة منجزة` : 'قريبًا'}</div></div><span class="caret">‹</span></summary>${rows}${exam}</details>`;
    }).join('');
    const fu = P.finalUnlocked(S.att), fa = P.finalAttempts(S.att), fbest = fa.length ? Math.max(...fa.map(a => Math.round(a.score / a.total * 100))) : null;
    const chs = P.readyChapters().map(c => c.id).join('، ');
    render(`<a class="back" href="#/">→ الرئيسية</a><h1 class="hero" style="font-size:28px;margin-top:4px">رياضيات ثاني ثانوي</h1>${chaps}
      <div class="card"><div class="eyebrow">الاختبار النهائي</div><div class="row"><div class="tile" style="font-size:26px">${C.FINAL_EXAM_QUESTIONS}</div>
        <div class="grow"><div class="title">اختبار شامل</div><div class="sub">${C.FINAL_EXAM_QUESTIONS} سؤالًا مختلطًا من الفصول الجاهزة${chs ? ` (${chs})` : ''}${fbest !== null ? ` • أفضل نتيجة ${fbest}%` : ''}</div></div>
        ${fu ? `<a class="btn" href="#/quiz/final">${fa.length ? 'أعد' : 'ابدأ'} ←</a>` : `<span class="sub">🔒 أنهِ اختبارات الفصول</span>`}</div></div>`);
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
    $('qx').onclick = async () => { if (await ask('تريد الخروج من الاختبار؟ سيُحفظ تقدمك ويمكنك المتابعة لاحقًا.', 'خروج', 'متابعة الاختبار')) { stopTimer(); go('#/course'); } };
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
    if (!S.quiz || S.quiz.finished || !/^#\/quiz\//.test(curHash()) || e.target.closest('input,textarea')) return;
    if (/^[1-4]$/.test(e.key)) { const b = app.querySelectorAll('.opt')[+e.key - 1]; if (b) b.click(); }
    else if (e.key === 'Enter') { const n = document.getElementById('next'); if (n && !n.disabled) n.click(); }
  });

  /* ================= 6) النتيجة ================= */
  function viewResult() {
    const L = S.last || DB.store.get(lastKey());
    if (!L) return go('#/course');
    S.last = L;
    const { quiz: q, score, total } = L, pct = Math.round(score / total * 100), [msg, col] = P.message(score, total);
    const wrong = total - score, isLesson = q.kind === 'lesson';
    // تفصيل حسب الدرس (للاختبارات المختلطة)
    let brk = '';
    if (!isLesson) {
      const per = {}; q.qs.forEach((x, i) => { const r = per[x.lessonId] = per[x.lessonId] || { ok: 0, n: 0 }; r.n++; if (q.ans[i] === x.answer) r.ok++; });
      brk = `<div class="brk"><b>أداؤك حسب الدرس</b>` + Object.keys(per).sort().map(id => {
        const r = per[id], p = Math.round(r.ok / r.n * 100);
        return `<div class="lrow"><span class="lnum">${id}</span><div class="bar"><i style="width:${p}%;background:${p >= 80 ? 'var(--green)' : p >= 50 ? '#d99a2b' : 'var(--red)'}"></i></div><span class="pct">${r.ok}/${r.n}</span>${p < 70 ? `<a class="link" href="#/quiz/lesson/${id}">راجع</a>` : ''}</div>`;
      }).join('') + `</div>`;
    }
    const nx = isLesson ? (() => { let found = false; for (const ch of P.chapters()) for (const l of ch.lessons) { if (found && P.ready(l.id)) return l; if (l.id === q.ref) found = true; } return null; })() : null;
    const again = isLesson ? `#/quiz/lesson/${q.ref}?new=1` : (q.kind === 'chapter' ? `#/quiz/chapter/${q.ref}?new=1` : '#/quiz/final?new=1');
    render(`<div class="card result"><div class="eyebrow" style="justify-content:center">${esc(q.title)}</div>
      <div class="ring" style="--p:${pct};--c:${col}"><div>${score}/${total}<small>${pct}%</small></div></div>
      <h2 style="color:${col}">${msg}</h2>
      <div class="sub">${L.durationSec ? `الزمن: ${fmtTime(L.durationSec)}` : ''}</div>
      <div class="actions">
        ${wrong ? `<a class="btn" href="#/review">مراجعة الأخطاء (${wrong})</a>` : ''}
        <a class="btn ${wrong ? 'ghost' : ''}" href="${again}">إعادة الاختبار بأسئلة جديدة</a>
        ${nx ? `<a class="btn ghost" href="#/quiz/lesson/${nx.id}">الدرس التالي: ${nx.id}</a>` : ''}
        <a class="btn ghost" href="#/course">العودة للدروس</a></div>${brk}</div>`);
  }

  /* ================= 7) مراجعة الأخطاء ================= */
  function viewReview(all) {
    const L = S.last || DB.store.get(lastKey()); if (!L) return go('#/course');
    const q = L.quiz, rows = q.qs.map((x, i) => ({ x, i, ok: q.ans[i] === x.answer })).filter(r => all || !r.ok);
    const cards = rows.map(({ x, i, ok }) => `<div class="rv"><div class="qcount">السؤال ${i + 1} • الدرس ${x.lessonId} ${ok ? '• ✓ إجابتك صحيحة' : (q.ans[i] < 0 ? '• لم تجب' : '• ✗ إجابتك خاطئة')}</div>
      <div class="stem" style="font-size:17.5px">${rich(x.stem)}</div>${x.figure ? `<div class="fig">${x.figure}</div>` : ''}
      <div class="opts ${x.optFig ? 'figs' : ''}">${x.options.map((o, k) => {
        const cls = k === x.answer ? 'ok' : (k === q.ans[i] ? 'no' : '');
        return `<div class="opt ${cls}"><span class="let">${LET[k]}</span><span class="grow">${rich(o)}</span>${cls === 'ok' ? '<span class="tag">الإجابة الصحيحة</span>' : (cls === 'no' ? '<span class="tag">إجابتك</span>' : '')}</div>`;
      }).join('')}</div>
      <div class="sol"><h4>طريقة الحل</h4><ol>${x.solution.map(s => `<li>${rich(s)}</li>`).join('')}</ol></div></div>`).join('');
    render(`<a class="back" href="#/result">→ النتيجة</a><h1 class="hero" style="font-size:26px;margin-top:4px">مراجعة الأخطاء</h1>
      <div class="tabs"><button class="${all ? '' : 'on'}" id="tw">الأخطاء فقط</button><button class="${all ? 'on' : ''}" id="ta">كل الأسئلة</button></div>
      ${cards || '<div class="empty">لا توجد أخطاء. أحسنت!</div>'}
      <a class="btn block" href="#/course">العودة للدروس</a>`);
    document.getElementById('tw').onclick = () => viewReview(false); document.getElementById('ta').onclick = () => viewReview(true);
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
  async function reloadData() { S.att = await DB.loadAttempts(); S.last = null; S.quiz = null; paintAuthBtn(); route(); }

  function openAuth() {
    const cloud = DB.mode === 'cloud'; let tab = 'in';
    const draw = () => {
      modal.innerHTML = `<div class="modal" id="mbg"><div class="box">
        <h2 style="margin-bottom:12px">${cloud ? (tab === 'in' ? 'تسجيل الدخول' : 'إنشاء حساب') : 'تسجيل الدخول'}</h2>
        ${cloud ? `<div class="tabs"><button class="${tab === 'in' ? 'on' : ''}" data-t="in">دخول</button><button class="${tab === 'up' ? 'on' : ''}" data-t="up">حساب جديد</button></div>
          ${tab === 'up' ? `<label class="field"><span>الاسم</span><input id="fn" autocomplete="name"></label>` : ''}
          <label class="field"><span>البريد الإلكتروني</span><input id="fe" type="email" inputmode="email" autocomplete="email" dir="ltr"></label>
          <label class="field"><span>كلمة المرور</span><input id="fp" type="password" autocomplete="${tab === 'in' ? 'current-password' : 'new-password'}" dir="ltr"></label>`
          : `<div class="note">الوضع التجريبي: لم يُربط الموقع بقاعدة بيانات بعد، لذلك يُحفظ تقدمك على هذا الجهاز فقط تحت اسمك.</div>
          <label class="field"><span>اسمك</span><input id="fn" autocomplete="name"></label>`}
        <div class="err" id="err"></div>
        <button class="btn block" id="go">${cloud ? (tab === 'in' ? 'دخول' : 'إنشاء الحساب') : 'متابعة'}</button>
        <button class="link" id="cancel" style="margin-top:8px">إلغاء</button></div></div>`;
      const $ = id => document.getElementById(id);
      $('cancel').onclick = closeModal; $('mbg').onclick = e => { if (e.target.id === 'mbg') closeModal(); };
      modal.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
      $('go').onclick = async () => {
        const err = $('err'); err.textContent = ''; $('go').disabled = true;
        try {
          if (!cloud) { DB.localLogin($('fn').value); }
          else if (tab === 'in') { await DB.signIn($('fe').value.trim(), $('fp').value); }
          else {
            if (!$('fn').value.trim()) throw new Error('اكتب اسمك');
            const r = await DB.signUp($('fn').value.trim(), $('fe').value.trim(), $('fp').value);
            if (r.needConfirm) { err.style.color = 'var(--green)'; err.textContent = 'تم إنشاء الحساب. افتح بريدك وفعّل الحساب ثم سجّل الدخول.'; $('go').disabled = false; return; }
          }
          closeModal(); await reloadData(); toast('أهلًا ' + DB.user().name);
        } catch (e) { err.textContent = e.message; $('go').disabled = false; }
      };
    };
    draw();
  }
  authBtn.onclick = async () => {
    if (DB.user()) { if (await ask('تسجيل الخروج؟', 'خروج', 'إلغاء')) { await DB.signOut(); await reloadData(); } }
    else openAuth();
  };

  /* ================= 9) الموجّه ================= */
  function route() {
    stopTimer();
    const [path, qs] = curHash().slice(1).split('?'), fresh = /(^|&)new=1/.test(qs || '');
    const seg = path.split('/').filter(Boolean);
    if (fresh) { if (window.__MEM_ROUTE) mem = '#' + path; else history.replaceState(null, '', '#' + path); if (seg[0] === 'quiz') DB.store.del(sessKey()); }
    if (!seg.length) return viewHome();
    if (seg[0] === 'course') return viewCourse();
    if (seg[0] === 'quiz') return viewQuiz(seg[1], seg[2] || 'final', fresh);
    if (seg[0] === 'result') return viewResult();
    if (seg[0] === 'review') return viewReview(false);
    viewHome();
  }
  window.addEventListener('hashchange', route);

  (async function boot() {
    await DB.init(); S.att = await DB.loadAttempts(); paintAuthBtn(); route();
  })();
  window.__app = S;     // للمراجعة والاختبار الآلي
})();
