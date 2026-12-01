/* =====================================================================
   lessons/3-5.js — مولّد أسئلة الدرس 3-5: دوال كثيرات الحدود
   ---------------------------------------------------------------------
   يغطي: درجة الدالة واسمها، المعامل الرئيس، إيجاد قيمة الدالة، سلوك طرفي
   التمثيل البياني، أكبر عدد للأصفار ونقاط التحول، المقطع y، الدوال الزوجية
   والفردية، والانسحاب.
   التحقق المستقل: قيم عند ±1000 لسلوك الطرفين، وحساب f(-x) مباشرة للزوجية.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, P = U.poly;
  const lead = deg => { const c = []; for (let i = 0; i <= deg; i++) c.push(i === 0 ? U.nz(-5, 5) : U.int(-6, 6)); return c; };
  // قيمة مباشرة بالقوى (مستقلة عن هورنر)
  const direct = (c, x) => c.reduce((s, k, i) => s + k * Math.pow(x, c.length - 1 - i), 0);
  // كتابة كثيرة الحدود بترتيب مخلوط للحدود
  const shuffled = c => { const n = c.length - 1, t = c.map((k, i) => [k, n - i === 0 ? '' : n - i === 1 ? 'x' : `x^${n - i}`]).filter(p => p[0] !== 0); return U.expr(U.shuffle(t)); };
  const NAMES = { 1: 'دالة خطية', 2: 'دالة تربيعية', 3: 'دالة تكعيبية', 4: 'دالة من الدرجة الرابعة' };

  const TRUE_ST = [
    ['درجة كثيرة الحدود هي أكبر أس للمتغير فيها.', 'مثلًا درجة $x^3 + 5x$ هي $3$.'],
    ['طرفا التمثيل البياني لدالة من درجة فردية يتجهان في اتجاهين متعاكسين.', 'أحدهما إلى أعلى والآخر إلى أسفل.'],
    ['لدالة كثيرة حدود من الدرجة $n$ على الأكثر $n$ من الأصفار الحقيقية.', 'عدد الأصفار الحقيقية لا يزيد على الدرجة.'],
    ['المقطع $y$ لدالة كثيرة حدود هو حدها الثابت.', 'لأن $f(0)$ يساوي الحد الثابت.'],
    ['الدالة $f(x) = x^2 + 1$ دالة زوجية.', '$f(-x) = f(x)$.'],
    ['الدالة $f(x) = x^3$ دالة فردية.', '$f(-x) = -f(x)$.'],
  ];
  const FALSE_ST = [
    ['درجة كثيرة الحدود $3x^2 - 5x + 1$ هي $3$.', 'الدرجة هي أكبر أس وهي $2$ وليس المعامل.'],
    ['طرفا التمثيل البياني لدالة تربيعية يتجهان في اتجاهين متعاكسين.', 'في الدرجة الزوجية يتجه الطرفان إلى الجهة نفسها.'],
    ['لدالة من الدرجة الرابعة خمسة أصفار حقيقية.', 'أكبر عدد ممكن للأصفار الحقيقية هو $4$.'],
    ['المقطع $y$ لدالة كثيرة حدود هو معامل حدها الرئيس.', 'المقطع $y$ هو الحد الثابت.'],
    ['الدالة $f(x) = x^2 + x$ دالة زوجية.', '$f(-x) = x^2 - x \\neq f(x)$.'],
    ['الدالة $f(x) = x^3 + 1$ دالة فردية.', '$f(-x) = -x^3 + 1 \\neq -f(x)$.'],
  ];

  E.register('3-5', [

    /* 1) اسم الدالة حسب درجتها */
    {
      id: 'degree-name', make() {
        const d = U.int(1, 4), c = lead(d);
        return {
          stem: `ما نوع الدالة $f(x) = ${P(c)}$ حسب درجتها؟`,
          correct: NAMES[d], wrong: [1, 2, 3, 4].filter(k => k !== d).map(k => NAMES[k]),
          solution: [`نبحث عن أكبر أس للمتغير $x$: وهو $${d}$.`, `الدالة من الدرجة $${d}$ فهي ${NAMES[d]}.`],
          verify: () => c.length - 1 === d && c[0] !== 0,
        };
      },
    },

    /* 2) الدرجة والمعامل الرئيس */
    {
      id: 'lead-coef', make() {
        const d = U.int(2, 4), c = lead(d), n = c.length - 1;
        const terms = c.map((k, i) => [k, n - i]).filter(t => t[0] !== 0), order = U.shuffle(terms);
        if (order[0][1] === n) return this.make();
        const txt = U.expr(order.map(t => [t[0], t[1] === 0 ? '' : t[1] === 1 ? 'x' : `x^${t[1]}`]));
        const t = (deg, co) => `الدرجة ${deg} والمعامل الرئيس ${co}`;
        const good = t(d, c[0]), first = order[0];
        const wrong = U.uniq([t(d, first[0]), t(first[1], c[0]), t(d, -c[0]), t(first[1], first[0]), t(d, c[n]), t(d - 1, c[0])].filter(x => x !== good));
        return {
          stem: `حدّد درجة كثيرة الحدود $${txt}$ ومعاملها الرئيس.`,
          correct: good, wrong,
          solution: [`نرتب الحدود تنازليًا حسب الأسس: $${P(c)}$.`, `أكبر أس هو $${d}$ فهو الدرجة، ومعامل الحد الذي أسه $${d}$ هو $${c[0]}$ فهو المعامل الرئيس.`],
          verify: () => direct(c, 1000) / Math.pow(1000, d) > c[0] - 0.01 && direct(c, 1000) / Math.pow(1000, d) < c[0] + 0.01 === (Math.abs(c[0]) > 0),
        };
      },
    },

    /* 3) قيمة الدالة */
    {
      id: 'eval', make() {
        const d = U.int(2, 4), c = lead(d), a = U.nz(-3, 3), v = U.polyEval(c, a);
        return {
          stem: `إذا كانت $f(x) = ${P(c)}$ فأوجد $f(${a})$.`,
          correct: `${v}`, wrong: U.uniq(U.near(v, [U.polyEval(c, -a), c[c.length - 1], c.reduce((s, k) => s + k, 0)]).filter(w => w !== v)).map(String).slice(0, 6),
          solution: [`نعوّض $x = ${a}$ في الدالة: $f(${a}) = ${U.expr(c.map((k, i) => [k, (() => { const q = c.length - 1 - i; return q === 0 ? '' : q === 1 ? `(${a})` : `(${a})^${q}`; })()]))}$.`, `نحسب القوى ثم نجمع: $f(${a}) = ${v}$.`],
          verify: () => direct(c, a) === v,
        };
      },
    },

    /* 4) سلوك طرفي التمثيل البياني */
    {
      id: 'end-behavior', make() {
        const d = U.int(2, 5), c = lead(d), even = d % 2 === 0, pos = c[0] > 0;
        const names = { uu: 'يرتفع الطرفان إلى أعلى', dd: 'ينخفض الطرفان إلى أسفل', du: 'ينخفض الطرف الأيسر ويرتفع الطرف الأيمن', ud: 'يرتفع الطرف الأيسر وينخفض الطرف الأيمن' };
        const kind = even ? (pos ? 'uu' : 'dd') : (pos ? 'du' : 'ud');
        const L = direct(c, -1000) > 0 ? 'u' : 'd', R = direct(c, 1000) > 0 ? 'u' : 'd';
        return {
          stem: `صف سلوك طرفي التمثيل البياني للدالة $f(x) = ${P(c)}$.`,
          correct: names[kind], wrong: Object.keys(names).filter(k => k !== kind).map(k => names[k]),
          solution: [`الدرجة $${d}$ ${even ? 'زوجية' : 'فردية'} والمعامل الرئيس $${c[0]}$ ${pos ? 'موجب' : 'سالب'}.`, even ? 'في الدرجة الزوجية يتجه الطرفان إلى الجهة نفسها، وتحدد إشارة المعامل الرئيس هل هي أعلى أم أسفل.' : 'في الدرجة الفردية يتجه الطرفان في جهتين متعاكستين، وتحدد إشارة المعامل الرئيس جهة الطرف الأيمن.', `إذن ${names[kind]}.`],
          verify: () => L + R === kind,
        };
      },
    },

    /* 5) أكبر عدد للأصفار أو لنقاط التحول */
    {
      id: 'max-zeros-turns', make() {
        const n = U.int(2, 8), zeros = U.pick([true, false]), val = zeros ? n : n - 1;
        return {
          stem: zeros ? `ما أكبر عدد ممكن للأصفار الحقيقية لدالة كثيرة حدود درجتها $${n}$ ؟` : `ما أكبر عدد ممكن لنقاط التحول (القيم القصوى المحلية) في التمثيل البياني لدالة كثيرة حدود درجتها $${n}$ ؟`,
          correct: `${val}`, wrong: U.uniq([n + 1, n - 1, n - 2, n, 2 * n, Math.floor(n / 2)].filter(v => v !== val && v > 0)).map(String).slice(0, 5),
          solution: zeros ? [`للدالة من الدرجة $n$ على الأكثر $n$ من الأصفار الحقيقية.`, `إذن الحد الأعلى $${n}$.`] : [`للدالة من الدرجة $n$ على الأكثر $n - 1$ نقطة تحول.`, `إذن الحد الأعلى $${n} - 1 = ${val}$.`],
        };
      },
    },

    /* 6) المقطع y */
    {
      id: 'y-intercept', make() {
        const d = U.int(2, 4), c = lead(d);
        if (c[d] === 0) c[d] = U.nz(-9, 9);
        const v = c[d], txt = shuffled(c);
        return {
          stem: `ما المقطع $y$ للتمثيل البياني للدالة $f(x) = ${txt}$ ؟`,
          correct: `$${v}$`, wrong: U.uniq([c[0], -v, c[d - 1], c.reduce((s, k) => s + k, 0), v + 1].filter(w => w !== v)).map(w => `$${w}$`).slice(0, 5),
          solution: [`المقطع $y$ هو قيمة الدالة عند $x = 0$.`, `عند $x = 0$ تصبح كل الحدود التي تحتوي $x$ صفرًا ويبقى الحد الثابت $${v}$.`, `$f(0) = ${v}$.`],
          verify: () => direct(c, 0) === v,
        };
      },
    },

    /* 7) دالة زوجية أم فردية */
    {
      id: 'parity', make() {
        const kind = U.pick(['even', 'odd', 'neither']), names = { even: 'زوجية', odd: 'فردية', neither: 'ليست زوجية ولا فردية', both: 'زوجية وفردية معًا' };
        const d = U.int(2, 5); let c;
        for (;;) {
          c = lead(d);
          const n = d;
          if (kind === 'even') c = c.map((k, i) => ((n - i) % 2 === 0 ? k : 0));
          else if (kind === 'odd') c = c.map((k, i) => ((n - i) % 2 === 1 ? k : 0));
          if (c.every(k => k === 0)) continue;
          const ev = [1, 2, 3, 4].every(x => direct(c, -x) === direct(c, x)), od = [1, 2, 3, 4].every(x => direct(c, -x) === -direct(c, x));
          if ((kind === 'even' && ev) || (kind === 'odd' && od) || (kind === 'neither' && !ev && !od)) break;
        }
        const ct = c.slice(c.findIndex(k => k !== 0));
        return {
          stem: `حدّد هل الدالة $f(x) = ${P(c)}$ زوجية أم فردية؟`,
          correct: names[kind], wrong: Object.keys(names).filter(k => k !== kind).map(k => names[k]),
          solution: [`نحسب $f(-x)$ بتعويض $-x$ مكان $x$: الأسس الزوجية لا تغيّر الإشارة والأسس الفردية تعكسها.`, kind === 'even' ? `كل الحدود أسسها زوجية ← $f(-x) = f(x)$ ← الدالة زوجية.` : kind === 'odd' ? `كل الحدود أسسها فردية ← $f(-x) = -f(x)$ ← الدالة فردية.` : `الدالة تحتوي أسسًا زوجية وفردية معًا ← $f(-x)$ ليست $f(x)$ ولا $-f(x)$ ← ليست زوجية ولا فردية.`],
          verify: () => { const ev = [1, 2, 3, 4].every(x => direct(c, -x) === direct(c, x)), od = [1, 2, 3, 4].every(x => direct(c, -x) === -direct(c, x)); return kind === 'even' ? ev && !od : kind === 'odd' ? od && !ev : !ev && !od; },
        };
      },
    },

    /* 8) الانسحاب */
    {
      id: 'shift', make() {
        const n = U.pick([2, 3, 4]), h = U.nz(-6, 6), k = U.nz(-6, 6);
        const base = n === 2 ? 'x^2' : `x^${n}`, f = `(${U.lin(1, -h)})^${n}${k === 0 ? '' : k < 0 ? ` - ${-k}` : ` + ${k}`}`;
        const hs = hh => `${Math.abs(hh)} وحدات ${hh > 0 ? 'إلى اليمين' : 'إلى اليسار'}`, vs = kk => `${Math.abs(kk)} وحدات ${kk > 0 ? 'إلى أعلى' : 'إلى أسفل'}`;
        const t = (hh, kk) => `انسحاب ${hs(hh)} و${vs(kk)}`;
        const good = t(h, k);
        return {
          stem: `كيف يُنسحب التمثيل البياني للدالة $y = ${base}$ ليصبح تمثيل الدالة $y = ${f}$ ؟`,
          correct: good, wrong: U.uniq([t(-h, k), t(h, -k), t(-h, -k), t(k, h)].filter(x => x !== good)),
          solution: [`في الصورة $y = (x - h)^${n} + k$: القيمة $h$ تنقل التمثيل أفقيًا (بإشارة معاكسة لما بجانب $x$) والقيمة $k$ تنقله رأسيًا.`, `هنا $h = ${h}$ و $k = ${k}$.`, `إذن ${good}.`],
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
