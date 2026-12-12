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
  P.grade = ch => ch.grade || 2;
  P.readyChapters = g => P.chapters().filter(ch => (!g || P.grade(ch) === g) && P.readyLessons(ch).length);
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
  P.finalAttempts = (att, ref) => of(att, 'final', ref || 'final');

  /* الأقفال */
  P.chapterUnlocked = (att, ch) => C.UNLOCK_EVERYTHING || (P.readyLessons(ch).length > 0 && P.readyLessons(ch).every(l => P.lessonDone(att, l.id)));
  P.finalUnlocked = (att, g) => C.UNLOCK_EVERYTHING || (P.readyChapters(g).length > 0 && P.readyChapters(g).every(ch => P.chapterAttempts(att, ch.id).length > 0));

  /* ================= تحليل المهارات (قلب «معالجة الأخطاء») =================
     كل قالب أسئلة = مهارة. نجمع نتائج كل إجابة للطالب عبر كل المحاولات بالترتيب الزمني،
     ثم نحكم على المهارة من آخر إجاباته فيها (حتى يختفي الخطأ القديم إذا أتقنه):
       • ضعيفة  : أخطأ في واحدة من آخر 3 إجابات، أو رسب في اختبار إتقانها ولم يُثبت بعده 3 إجابات صحيحة.
       • متكررة : أخطأ مرتين أو أكثر في آخر 5 إجابات، أو رسب في اختبار الإتقان (وهي الأولوية).
     الترتيب حسب شدة الضعف ثم الأحدث. */
  P.skillStats = att => {
    const map = {};
    att.forEach((a, ai) => {
      const inAtt = {};
      for (const it of (a.items || [])) {
        if (!it.t) continue;
        const r = map[it.t] = map[it.t] || { key: it.t, lessonId: it.l, results: [], lastAt: 0, fix: null };
        r.results.push(it.ok ? 1 : 0); r.lastAt = ai; inAtt[it.t] = (inAtt[it.t] || 0) + (it.ok ? 0 : 1);
      }
      // اختبار إتقان (kind=fix) لم تكن كل إجاباته صحيحة: تبقى المهارة «قيد العلاج» حتى تتراكم 3 إجابات صحيحة بعده
      if (a.kind === 'fix') for (const k in inAtt) map[k].fix = { failed: inAtt[k] > 0, end: map[k].results.length };
    });
    const out = [];
    for (const k in map) {
      const r = map[k], last5 = r.results.slice(-5), last3 = r.results.slice(-3);
      const wrong5 = last5.filter(v => !v).length, total = r.results.length, wrongAll = r.results.filter(v => !v).length;
      const pendingFix = !!(r.fix && r.fix.failed && (total - r.fix.end) < 3);
      const weak = last3.some(v => !v) || pendingFix, repeated = weak && (wrong5 >= 2 || pendingFix);
      out.push({ key: k, lessonId: r.lessonId, tplId: k.split(':')[1], total, wrongAll, wrong5, weak, repeated,
        weight: weak ? Math.max(wrong5, pendingFix ? 1 : 0) * 2 + (r.results[total - 1] ? 0 : 1) : 0, lastAt: r.lastAt, ok: total - wrongAll });
    }
    return out;
  };
  P.weakSkills = att => P.skillStats(att).filter(s => s.weak && P.ready(s.lessonId))
    .sort((a, b) => b.weight - a.weight || b.lastAt - a.lastAt);
  P.weakWeights = att => { const w = {}; P.weakSkills(att).forEach(s => { w[s.key] = s.weight; }); return w; };
  P.skillInfo = key => {
    const m = (window.SKILLS || {})[key], [lid, tid] = key.split(':');
    return m || { name: 'مهارة في الدرس ' + lid + ' (' + tid + ')', cause: 'راجع شرح الدرس ثم أعد المحاولة.', tip: 'اقرأ الشرح خطوة خطوة.' };
  };

  /* سجل الأسئلة السابقة لمجموعة دروس: بصمات + قوالب آخر محاولة لكل درس + أوزان الضعف */
  P.history = (att, lessonIds) => {
    const hist = E.emptyHist(), set = new Set(lessonIds);
    hist.weak = P.weakWeights(att);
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
