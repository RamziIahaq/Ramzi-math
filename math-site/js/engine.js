/* =====================================================================
   engine.js — محرك الأسئلة (قلب الموقع)
   ---------------------------------------------------------------------
   وظيفة هذا الملف:
   1) أدوات مساعدة للأرقام والمعادلات (U): أرقام عشوائية، كسور، صياغة LaTeX.
   2) تسجيل مولّدات كل درس (register) وتحويل "قالب سؤال" إلى سؤال جاهز:
      خيارات أربعة، إجابة صحيحة واحدة، خيارات غير مكررة، بصمة للسؤال.
   3) بناء الاختبارات: اختبار درس / اختبار فصل / الاختبار النهائي،
      مع منع تكرار نفس الأسئلة للطالب في المحاولات التالية.
   لا علاقة له بالواجهة أو قاعدة البيانات.
   ===================================================================== */
(function () {
  'use strict';
  const root = (typeof window !== 'undefined') ? window : globalThis;

  /* ================= 1) الأرقام العشوائية ================= */
  // مولّد عشوائي يمكن تثبيته برقم (seed) — نستخدمه في الاختبارات الآلية فقط
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  let _rng = Math.random;

  const U = {
    seed(n) { _rng = (n == null) ? Math.random : mulberry32(n); },
    rand() { return _rng(); },
    int(a, b) { return a + Math.floor(_rng() * (b - a + 1)); },          // عدد صحيح بين a و b
    nz(a, b) { let v; do { v = U.int(a, b); } while (v === 0); return v; }, // عدد صحيح غير صفر
    pick(arr) { return arr[Math.floor(_rng() * arr.length)]; },
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(_rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    sample(arr, n) { return U.shuffle(arr).slice(0, n); },
    gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; },
    uniq(arr) { const seen = new Set(); return arr.filter(v => { const k = U.norm(v); if (seen.has(k)) return false; seen.add(k); return true; }); },
    norm(s) { return String(s).replace(/\s+/g, ''); },

    /* ================= 2) صياغة الرياضيات (LaTeX) ================= */
    p(v) { return v < 0 ? `(${v})` : `${v}`; },                 // يضع الأعداد السالبة بين قوسين
    // مجموع حدود: U.expr([[2,'x^2'],[-3,'x'],[5,'']]) → "2x^2 - 3x + 5"
    expr(terms) {
      let s = '';
      for (const [c, v] of terms) {
        if (c === 0) continue;
        const mag = Math.abs(c);
        const body = v === '' ? `${mag}` : (mag === 1 ? v : `${mag}${v}`);
        if (s === '') s = (c < 0 ? '-' : '') + body;
        else s += (c < 0 ? ' - ' : ' + ') + body;
      }
      return s === '' ? '0' : s;
    },
    lin(a, b, v) { return U.expr([[a, v || 'x'], [b, '']]); },    // ax + b
    // كسر مبسّط
    fr(n, d) { if (d < 0) { n = -n; d = -d; } const g = U.gcd(n, d) || 1; return { n: n / g, d: d / g }; },
    frTex(n, d) {
      const f = U.fr(n, d);
      if (f.d === 1) return `${f.n}`;
      return (f.n < 0 ? '-' : '') + `\\frac{${Math.abs(f.n)}}{${f.d}}`;
    },
    set(arr) { return `\\{${arr.join(', ')}\\}`; },                // مجموعة
    pt(x, y) { return `(${x}, ${y})`; },                           // نقطة
    // رمز المتباينة بصيغة LaTeX
    opTex(op) { return { '<=': '\\le', '>=': '\\ge', '<': '<', '>': '>' }[op]; },
    // متباينة خطية  ax + by (op) c
    ineq(c) { return `${U.expr([[c.a, 'x'], [c.b, 'y']])} ${U.opTex(c.op)} ${c.c}`; },
    // متباينة بصيغة الميل  y (op) mx + k
    slopeIneq(m, k, op) { return `y ${U.opTex(op)} ${U.lin(m, k, 'x')}`; },
    // مرشّحات أعداد خاطئة معقولة حول إجابة صحيحة
    near(correct, extra) {
      const c = [correct + 1, correct - 1, correct + 2, correct - 2, -correct, correct * 2, correct + 10, correct - 10].concat(extra || []);
      return U.uniq(c.filter(v => v !== correct && Number.isFinite(v)));
    },
    hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); },

    // نظام معادلات/متباينات بشكل قوس كبير: U.sys(['y > 2x', 'x \\le 3'])
    sys(list) { return `\\begin{cases} ${list.join(' \\\\ ')} \\end{cases}`; },
    // مجموعة نقاط مرتبة: U.pts([[1,2],[3,4]]) → \{(1, 2), (3, 4)\}
    pts(arr) { return `\\{${arr.map(p => `(${p[0]}, ${p[1]})`).join(', ')}\\}`; },
    // عبارة بمعاملات كسرية: U.expr2([[1,2,'x'],[-3,4,'']]) → \frac{1}{2}x - \frac{3}{4}
    expr2(terms) {
      let s = '';
      for (const [n0, d0, v] of terms) {
        const f = U.fr(n0, d0); if (f.n === 0) continue;
        const mag = Math.abs(f.n);
        let body;
        if (f.d === 1) body = v === '' ? `${mag}` : (mag === 1 ? v : `${mag}${v}`);
        else body = `\\frac{${mag}}{${f.d}}${v}`;
        if (s === '') s = (f.n < 0 ? '-' : '') + body; else s += (f.n < 0 ? ' - ' : ' + ') + body;
      }
      return s === '' ? '0' : s;
    },
    // مجموعة قيم مرتبة تصاعديًا بدون تكرار
    sortedSet(arr) { return U.set([...new Set(arr)].sort((p, q) => p - q)); },
    // صياغة مبلغ بالريال بنحو سليم لغويًا
    riyal(n) { return n === 1 ? 'ريالًا واحدًا' : n === 2 ? 'ريالين' : (n >= 3 && n <= 10) ? `${n} ريالات` : `${n} ريالًا`; },
    hours(n) { return n === 1 ? 'ساعة واحدة' : n === 2 ? 'ساعتين' : (n >= 3 && n <= 10) ? `${n} ساعات` : `${n} ساعة`; },
    // الرمز المعاكس والمشدد
    flipOp(op) { return { '<=': '>=', '>=': '<=', '<': '>', '>': '<' }[op]; },
    flipStrict(op) { return { '<=': '<', '>=': '>', '<': '<=', '>': '>=' }[op]; },
    isStrict(op) { return op === '<' || op === '>'; },
  };

  /* ================= 3) تسجيل المولّدات وتحويلها لأسئلة ================= */
  const REG = {};   // lessonId → [قوالب أسئلة]

  // تسجيل قوالب درس: كل قالب {id, make(U)} ويرجع make كائنًا خامًا (انظر الشرح بملفات الدروس)
  function register(lessonId, templates) {
    REG[lessonId] = templates.map(t => Object.assign({}, t, { lessonId, fullId: lessonId + ':' + t.id }));
  }
  const has = lessonId => !!REG[lessonId];
  const templatesOf = lessonId => REG[lessonId] || [];

  // يحوّل الكائن الخام الذي يرجعه القالب إلى سؤال نهائي ويتحقق من سلامته
  function normalize(raw, tpl) {
    let options, answer;
    if (raw.options) {                       // خيارات مرتبة يدويًا (مثل مجموعات الأعداد)
      options = raw.options.map(String);
      answer = raw.answer;
    } else {                                 // إجابة صحيحة + خيارات خاطئة (تُخلط تلقائيًا)
      const correct = String(raw.correct);
      const wrongs = U.uniq(raw.wrong.map(String)).filter(w => U.norm(w) !== U.norm(correct));
      if (wrongs.length < 3) throw new Error('عدد الخيارات الخاطئة غير كافٍ: ' + tpl.fullId);
      const chosen = U.shuffle(wrongs).slice(0, 3);
      options = U.shuffle([correct].concat(chosen));
      answer = options.indexOf(correct);
    }
    if (options.length !== 4) throw new Error('يجب أن تكون الخيارات 4: ' + tpl.fullId);
    if (new Set(options.map(U.norm)).size !== 4) throw new Error('خيارات مكررة: ' + tpl.fullId);
    if (!(answer >= 0 && answer < 4)) throw new Error('رقم الإجابة غير صحيح: ' + tpl.fullId);
    if (!raw.solution || !raw.solution.length) throw new Error('لا يوجد شرح حل: ' + tpl.fullId);
    return {
      tplId: tpl.fullId, lessonId: tpl.lessonId, stem: raw.stem, figure: raw.figure || '',
      options, answer, solution: raw.solution,
      optFig: options.every(o => o.startsWith('<svg')),        // الخيارات رسوم بيانية؟
      fp: U.hash(raw.stem + '|' + options[answer] + '|' + (raw.figure || '')),
      _verify: raw.verify || null,
    };
  }

  /* أسئلة "أي العبارات صحيحة/خاطئة" من بنك عبارات: كل عبارة = [نص, سبب]
     TRUE وFALSE قوائم العبارات الصحيحة والخاطئة. */
  function statementQ(TRUE, FALSE, wantTrue, stemT, stemF) {
    const good = wantTrue ? TRUE : FALSE, bad = wantTrue ? FALSE : TRUE;
    const c = U.pick(good), others = U.sample(bad, 3);
    const lines = [wantTrue ? `العبارة الصحيحة هي: «${c[0]}» لأن ${c[1]}` : `العبارة الخاطئة هي: «${c[0]}» لأن ${c[1]}`];
    others.forEach(o => lines.push(`«${o[0]}» ${wantTrue ? 'عبارة خاطئة' : 'عبارة صحيحة'}؛ ${o[1]}`));
    return { stem: wantTrue ? (stemT || 'أي العبارات الآتية صحيحة؟') : (stemF || 'أي العبارات الآتية خاطئة؟'), correct: c[0], wrong: others.map(o => o[0]), solution: lines };
  }

  // يولّد سؤالًا من قالب. يعيد المحاولة عند أي خطأ أو إذا كان السؤال مكررًا
  function realize(tpl, usedFps) {
    let lastErr;
    for (let i = 0; i < 60; i++) {
      try {
        const q = normalize(tpl.make(U), tpl);
        if (usedFps && usedFps.has(q.fp)) continue;
        return q;
      } catch (e) { lastErr = e; }
    }
    if (lastErr) throw lastErr;
    // كل المحاولات كانت مكررة — نرجع سؤالًا مهما كان
    return normalize(tpl.make(U), tpl);
  }

  /* ================= 4) بناء الاختبارات ================= */
  // hist = { fps:Set بصمات أسئلة سابقة, lastTpl:{lessonId:Set قوالب المحاولة السابقة} }
  function emptyHist() { return { fps: new Set(), lastTpl: {} }; }

  // n سؤالًا من درس واحد: قوالب مختلفة، ونفضّل القوالب التي لم تظهر في المحاولة السابقة
  function lessonQuestions(lessonId, n, hist, usedNow) {
    hist = hist || emptyHist();
    usedNow = usedNow || new Set();
    const tpls = U.shuffle(templatesOf(lessonId));
    if (!tpls.length) return [];
    const last = hist.lastTpl[lessonId] || new Set();
    const fresh = tpls.filter(t => !last.has(t.fullId));
    const stale = tpls.filter(t => last.has(t.fullId));
    const order = fresh.concat(stale);
    const qs = [];
    for (let i = 0; i < n; i++) {
      const tpl = order[i % order.length];
      const all = new Set([...hist.fps, ...usedNow]);
      const q = realize(tpl, all);
      usedNow.add(q.fp);
      qs.push(q);
    }
    return qs;
  }

  // اختبار درس (5 أسئلة افتراضيًا)
  function makeLessonQuiz(lessonId, n, hist) {
    return lessonQuestions(lessonId, n, hist, new Set());
  }

  // اختبار مختلط حسب خطة: [{lessonId, count}] ثم يُخلط الترتيب
  function makeMixedQuiz(plan, hist) {
    const usedNow = new Set();
    let qs = [];
    for (const p of plan) qs = qs.concat(lessonQuestions(p.lessonId, p.count, hist, usedNow));
    return U.shuffle(qs);
  }

  // يوزّع total سؤالًا على قائمة دروس بالتساوي تقريبًا
  function spread(lessonIds, total) {
    const base = Math.floor(total / lessonIds.length);
    let rem = total - base * lessonIds.length;
    const order = U.shuffle(lessonIds);
    return order.map(id => ({ lessonId: id, count: base + (rem-- > 0 ? 1 : 0) }));
  }

  root.MathEngine = { U, register, has, templatesOf, realize, makeLessonQuiz, makeMixedQuiz, spread, emptyHist, statementQ, REG };
})();
