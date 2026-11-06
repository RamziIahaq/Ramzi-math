/* =====================================================================
   progress.js — حساب التقدم (من قائمة المحاولات المحفوظة)
   ---------------------------------------------------------------------
   وظيفته: يحدد مستوى الإتقان لكل درس، وهل اختبار الفصل/النهائي مفتوح،
   ويبني "سجل الأسئلة السابقة" حتى لا تتكرر نفس الأسئلة على الطالب.
   لا يرسم شيئًا ولا يتصل بقاعدة البيانات.
   ===================================================================== */
(function () {
  const C = window.APP_CONFIG, E = window.MathEngine;
  const P = {};

  P.chapters = () => window.CURRICULUM;
  P.ready = id => E.has(id);                                           // هل للدرس مولّد أسئلة؟
  P.readyLessons = ch => ch.lessons.filter(l => P.ready(l.id));
  P.readyChapters = () => P.chapters().filter(ch => P.readyLessons(ch).length);
  P.findLesson = id => { for (const ch of P.chapters()) for (const l of ch.lessons) if (l.id === id) return { ch, l }; return null; };

  const of = (att, kind, ref) => att.filter(a => a.kind === kind && String(a.ref) === String(ref));

  /* مستوى إتقان الدرس: أفضل نتيجة من آخر محاولتين */
  P.mastery = (att, id) => {
    const a = of(att, 'lesson', id);
    if (!a.length) return { key: 'none', label: 'لم تبدأ', cls: '', best: null, tries: 0 };
    const last2 = a.slice(-2).map(x => x.score), s = Math.max(...last2);
    const best = Math.max(...a.map(x => x.score));
    const lv = s >= 5 ? ['mastered', 'متقن'] : s === 4 ? ['good', 'متمكن'] : s === 3 ? ['learning', 'قيد التعلم'] : ['weak', 'يحتاج تدريب'];
    return { key: lv[0], label: lv[1], cls: 'm-' + lv[0], best, tries: a.length };
  };
  P.lessonDone = (att, id) => of(att, 'lesson', id).some(a => a.score >= C.LESSON_DONE_MIN_SCORE);
  P.chapterAttempts = (att, n) => of(att, 'chapter', n);
  P.finalAttempts = att => of(att, 'final', 'final');

  /* الأقفال */
  P.chapterUnlocked = (att, ch) => C.UNLOCK_EVERYTHING || (P.readyLessons(ch).length > 0 && P.readyLessons(ch).every(l => P.lessonDone(att, l.id)));
  P.finalUnlocked = att => C.UNLOCK_EVERYTHING || (P.readyChapters().length > 0 && P.readyChapters().every(ch => P.chapterAttempts(att, ch.id).length > 0));

  /* سجل الأسئلة السابقة لمجموعة دروس: بصمات + قوالب آخر محاولة لكل درس */
  P.history = (att, lessonIds) => {
    const hist = E.emptyHist(), set = new Set(lessonIds);
    for (const a of att) {
      const per = {};
      for (const it of (a.items || [])) {
        if (!set.has(it.l)) continue;
        hist.fps.add(it.fp); (per[it.l] = per[it.l] || new Set()).add(it.t);
      }
      for (const l in per) hist.lastTpl[l] = per[l];
    }
    return hist;
  };

  /* الدرس التالي المقترح: أول درس جاهز لم يُنجز، وإلا أول درس ضعيف */
  P.nextLesson = att => {
    for (const ch of P.chapters()) for (const l of P.readyLessons(ch)) if (!P.lessonDone(att, l.id)) return { ch, l, why: 'new' };
    for (const ch of P.chapters()) for (const l of P.readyLessons(ch)) { const m = P.mastery(att, l.id); if (m.key !== 'mastered') return { ch, l, why: 'improve' }; }
    return null;
  };

  /* رسالة حسب الدرجة */
  P.message = (score, total) => {
    const p = score / total * 100;
    if (p >= 100) return ['ممتاز! أتقنت هذا الاختبار', 'var(--green)'];
    if (p >= 80) return ['رائع، قريب جدًا من الإتقان', 'var(--green)'];
    if (p >= 60) return ['جيد، راجع أخطاءك وحاول مرة أخرى', '#b26a00'];
    return ['تحتاج إلى مراجعة، افتح «مراجعة الأخطاء» وتعلّم طريقة الحل', 'var(--red)'];
  };

  window.Progress = P;
})();
