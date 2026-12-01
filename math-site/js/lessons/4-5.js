/* =====================================================================
   lessons/4-5.js — مولّد أسئلة الدرس 4-5: العمليات على العبارات الجذرية
   ---------------------------------------------------------------------
   يغطي: جمع الجذور المتشابهة بعد التبسيط، ضرب الجذور، حاصل ضرب المرافقين،
   تنطيق المقام (حد واحد وحدّان)، التوزيع، مربع ذات الحدين الجذرية، وقسمة الجذور.
   التحقق المستقل: نقارن القيمة العددية للناتج بالقيمة العددية للعبارة الأصلية بـ Math.sqrt.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, R = U.radExpr, S = Math.sqrt;
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const optsOf = (good, list) => U.uniq(list.filter(t => t !== good)).map(t => `$${t}$`);

  const TRUE_ST = [
    ['يمكن جمع الجذور المتشابهة (الدليل نفسه والمقدار نفسه) بجمع معاملاتها.', 'مثل $2\\sqrt{3} + 5\\sqrt{3} = 7\\sqrt{3}$.'],
    ['$\\sqrt{a} \\cdot \\sqrt{b} = \\sqrt{ab}$ عندما $a, b \\ge 0$.', 'خاصية ضرب الجذور.'],
    ['مرافق العبارة $\\sqrt{a} + \\sqrt{b}$ هو $\\sqrt{a} - \\sqrt{b}$.', 'نغيّر إشارة الحد الثاني فقط.'],
    ['نضرب البسط والمقام في المرافق لتنطيق مقام فيه حدّان جذريان.', 'حاصل ضرب المرافقين عدد نسبي.'],
    ['$(\\sqrt{a})^2 = a$ عندما $a \\ge 0$.', 'تعريف الجذر التربيعي.'],
    ['$\\dfrac{\\sqrt{a}}{\\sqrt{b}} = \\sqrt{\\dfrac{a}{b}}$ عندما $a \\ge 0$ و $b > 0$.', 'خاصية قسمة الجذور.'],
  ];
  const FALSE_ST = [
    ['$\\sqrt{a} + \\sqrt{b} = \\sqrt{a + b}$ دائمًا.', 'مثال: $\\sqrt{9} + \\sqrt{16} = 7$ بينما $\\sqrt{25} = 5$.'],
    ['$\\sqrt{2} + \\sqrt{3} = \\sqrt{5}$.', 'الجذران غير متشابهين ولا يُجمعان على هذه الصورة.'],
    ['مرافق العبارة $\\sqrt{a} + \\sqrt{b}$ هو $-\\sqrt{a} - \\sqrt{b}$.', 'المرافق هو $\\sqrt{a} - \\sqrt{b}$.'],
    ['لتنطيق المقام نضرب المقام فقط في الجذر.', 'يجب ضرب البسط والمقام معًا بالمقدار نفسه حتى لا تتغير القيمة.'],
    ['$(\\sqrt{a} + \\sqrt{b})^2 = a + b$.', 'ينقص الحد الأوسط $2\\sqrt{ab}$.'],
    ['$3\\sqrt{2} + 2\\sqrt{3} = 5\\sqrt{5}$.', 'الجذران غير متشابهين فلا يُجمعان.'],
  ];

  E.register('4-5', [

    /* 1) جمع جذور بعد التبسيط */
    {
      id: 'add-radicals', make() {
        const m = U.pick([2, 3, 5, 6, 7]), s = U.int(2, 4), p = U.int(1, 4), q = U.int(1, 5), sg = U.pick([1, -1]), k = p * s + sg * q;
        if (k === 0) return this.make();
        const big = s * s * m, good = R([[k, m]]);
        return {
          stem: `بسّط: $${R([[p, big]])} ${sg < 0 ? '-' : '+'} ${R([[q, m]])}$.`,
          correct: `$${good}$`, wrong: optsOf(good, [R([[p + sg * q, m]]), R([[p * s - sg * q, m]]), R([[k, big]]), R([[p + sg * q, big]]), R([[p * s + sg * q, m * s]])]),
          solution: [`نبسّط الجذر الأول: $\\sqrt{${big}} = \\sqrt{${s * s} \\cdot ${m}} = ${s}\\sqrt{${m}}$ فيصير $${p === 1 ? '' : `${p} \\cdot `}${s}\\sqrt{${m}} = ${p * s}\\sqrt{${m}}$.`, `الآن الجذران متشابهان: $${p * s}\\sqrt{${m}} ${sg < 0 ? '-' : '+'} ${q}\\sqrt{${m}} = ${good}$.`],
          verify: () => near(p * S(big) + sg * q * S(m), k * S(m)),
        };
      },
    },

    /* 2) ضرب جذور */
    {
      id: 'multiply-radicals', make() {
        const m = U.pick([2, 3, 5, 6, 7, 10]), n = U.pick([2, 3, 5, 6, 8, 12, 18]), a = U.int(1, 4), b = U.int(2, 5), [o, inn] = U.sqrtSimp(m * n), k = a * b * o, good = R([[k, inn]]);
        return {
          stem: `أوجد ناتج الضرب $${R([[a, m]])} \\cdot ${R([[b, n]])}$ بأبسط صورة.`,
          correct: `$${good}$`, wrong: optsOf(good, [R([[a * b, m * n]]), R([[a + b, m * n]]), R([[a * b, m + n]]), R([[k, m * n]]), R([[a * b * (m * n), 1]])]),
          solution: [`نضرب المعاملات معًا والجذور معًا: $${a * b}\\sqrt{${m} \\cdot ${n}} = ${a * b}\\sqrt{${m * n}}$.`, `نبسّط: $\\sqrt{${m * n}} = ${o === 1 ? '' : o}\\sqrt{${inn}}$ فيكون الناتج $${good}$.`],
          verify: () => near(a * S(m) * b * S(n), k * S(inn)),
        };
      },
    },

    /* 3) حاصل ضرب المرافقين */
    {
      id: 'conjugate-product', make() {
        const a = U.pick([2, 3, 5, 6, 7, 10, 11]), b = U.pick([2, 3, 5, 7, 11, 13]); if (a === b) return this.make();
        const form = U.pick([0, 1]), p = U.int(2, 6), val = form === 0 ? a - b : p * p - a;
        const stem = form === 0 ? `(\\sqrt{${a}} + \\sqrt{${b}})(\\sqrt{${a}} - \\sqrt{${b}})` : `(${p} + \\sqrt{${a}})(${p} - \\sqrt{${a}})`;
        return {
          stem: `أوجد ناتج $${stem}$.`,
          correct: `$${val}$`, wrong: U.uniq(U.near(val, form === 0 ? [a + b, b - a, S(a * b)] : [p * p + a, a - p * p, p * p]).filter(v => v !== val && Number.isInteger(v))).map(v => `$${v}$`).slice(0, 5),
          solution: [`حاصل ضرب المرافقين: $(x + y)(x - y) = x^2 - y^2$.`, form === 0 ? `$(\\sqrt{${a}})^2 - (\\sqrt{${b}})^2 = ${a} - ${b} = ${val}$.` : `$${p}^2 - (\\sqrt{${a}})^2 = ${p * p} - ${a} = ${val}$.`],
          verify: () => (form === 0 ? near((S(a) + S(b)) * (S(a) - S(b)), val) : near((p + S(a)) * (p - S(a)), val)),
        };
      },
    },

    /* 4) تنطيق مقام فيه جذر واحد */
    {
      id: 'rationalize-simple', make() {
        const m = U.pick([2, 3, 5, 7]), p = U.int(1, 12), g = gcd(p, m), val = p / S(m);
        const t = (num, den) => (den === 1 ? num : `\\dfrac{${num}}{${den}}`);
        const good = g === m ? R([[p / m, m]]) : t(R([[p, m]]), m);
        const cands = [t(`${p}`, m), t(`\\sqrt{${m}}`, p), R([[p, m]]), t(R([[m, p]]), m), t(R([[p, m]]), p + m)];
        return {
          stem: `نطّق مقام الكسر $\\dfrac{${p}}{\\sqrt{${m}}}$.`,
          correct: `$${good}$`, wrong: optsOf(good, cands.filter(Boolean)),
          solution: [`نضرب البسط والمقام في $\\sqrt{${m}}$: $\\dfrac{${p}}{\\sqrt{${m}}} \\cdot \\dfrac{\\sqrt{${m}}}{\\sqrt{${m}}} = \\dfrac{${p}\\sqrt{${m}}}{${m}}$.`, g === m ? `نختصر $\\dfrac{${p}}{${m}} = ${p / m}$ فيكون الناتج $${good}$.` : `الناتج $${good}$.`],
          verify: () => near(val, g === m ? (p / m) * S(m) : (p * S(m)) / m),
        };
      },
    },

    /* 5) تنطيق مقام فيه حدّان */
    {
      id: 'rationalize-binomial', make() {
        let a, b; do { a = U.pick([3, 5, 6, 7, 10]); b = U.pick([2, 3, 5, 6, 7]); } while (a <= b);
        const d = a - b, k = U.int(1, 3), p = k * d, good = R([[k, a], [-k, b]]);
        return {
          stem: `نطّق مقام الكسر $\\dfrac{${p}}{\\sqrt{${a}} + \\sqrt{${b}}}$.`,
          correct: `$${good}$`, wrong: optsOf(good, [R([[k, a], [k, b]]), R([[k, b], [-k, a]]), R([[p, a], [-p, b]]), R([[p, a], [-k, b]])]),
          solution: [`نضرب البسط والمقام في مرافق المقام $\\sqrt{${a}} - \\sqrt{${b}}$.`, `المقام: $(\\sqrt{${a}} + \\sqrt{${b}})(\\sqrt{${a}} - \\sqrt{${b}}) = ${a} - ${b} = ${d}$.`, `البسط: $${p}(\\sqrt{${a}} - \\sqrt{${b}})$ ، فالناتج $\\dfrac{${p}(\\sqrt{${a}} - \\sqrt{${b}})}{${d}} = ${good}$.`],
          verify: () => near(p / (S(a) + S(b)), k * S(a) - k * S(b)),
        };
      },
    },

    /* 6) توزيع الجذر */
    {
      id: 'distribute-radical', make() {
        const [a, c] = U.sample([2, 3, 5, 7], 2), m = U.int(1, 4), n = U.int(1, 4), good = R([[m * a, 1], [n, a * c]]);
        return {
          stem: `بسّط: $\\sqrt{${a}}(${m === 1 ? '' : m}\\sqrt{${a}} + ${n === 1 ? '' : n}\\sqrt{${c}})$.`,
          correct: `$${good}$`, wrong: optsOf(good, [R([[m, a], [n, a * c]]), R([[m * a, 1], [n, c]]), R([[m * a, 1], [n * a, c]]), R([[m + n, a * c]]), R([[m * a, 1], [n, a + c]])]),
          solution: [`نوزّع $\\sqrt{${a}}$ على الحدّين: $${m === 1 ? '' : m}\\sqrt{${a}} \\cdot \\sqrt{${a}} + ${n === 1 ? '' : n}\\sqrt{${a}} \\cdot \\sqrt{${c}}$.`, `$\\sqrt{${a}} \\cdot \\sqrt{${a}} = ${a}$ و $\\sqrt{${a}} \\cdot \\sqrt{${c}} = \\sqrt{${a * c}}$.`, `الناتج $${good}$.`],
          verify: () => near(S(a) * (m * S(a) + n * S(c)), m * a + n * S(a * c)),
        };
      },
    },

    /* 7) مربع ذات حدين جذري */
    {
      id: 'square-radical-binomial', make() {
        const [a, b] = U.sample([2, 3, 5, 7], 2), sg = U.pick([1, -1]), good = R([[a + b, 1], [2 * sg, a * b]]);
        return {
          stem: `أوجد ناتج $(\\sqrt{${a}} ${sg < 0 ? '-' : '+'} \\sqrt{${b}})^2$.`,
          correct: `$${good}$`, wrong: optsOf(good, [R([[a + b, 1]]), R([[a - b, 1], [2 * sg, a * b]]), R([[a + b, 1], [sg, a * b]]), R([[a + b, 1], [-2 * sg, a * b]])]),
          solution: [`نستعمل $(x \\pm y)^2 = x^2 \\pm 2xy + y^2$.`, `$(\\sqrt{${a}})^2 = ${a}$ و $(\\sqrt{${b}})^2 = ${b}$ و $2\\sqrt{${a}}\\sqrt{${b}} = 2\\sqrt{${a * b}}$.`, `الناتج $${good}$.`],
          verify: () => near((S(a) + sg * S(b)) ** 2, a + b + sg * 2 * S(a * b)),
        };
      },
    },

    /* 8) قسمة جذور */
    {
      id: 'divide-radicals', make() {
        const n = U.pick([2, 3]), m = U.pick([2, 3, 5, 6, 7]), t = U.int(2, n === 2 ? 9 : 4), rad = r => (n === 2 ? `\\sqrt{${r}}` : `\\sqrt[3]{${r}}`);
        return {
          stem: `بسّط $\\dfrac{${rad(Math.pow(t, n) * m)}}{${rad(m)}}$.`,
          correct: `$${t}$`, wrong: U.uniq([Math.pow(t, n), t * n, Math.pow(t, n) * m, t + m, t * m].filter(v => v !== t)).map(v => `$${v}$`).slice(0, 5),
          solution: [`نستعمل $\\dfrac{\\sqrt[n]{a}}{\\sqrt[n]{b}} = \\sqrt[n]{\\dfrac{a}{b}}$.`, `$${rad(`\\dfrac{${Math.pow(t, n) * m}}{${m}}`)} = ${rad(Math.pow(t, n))} = ${t}$.`],
          verify: () => near(Math.pow(Math.pow(t, n) * m, 1 / n) / Math.pow(m, 1 / n), t),
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
