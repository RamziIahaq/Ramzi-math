/* =====================================================================
   lessons/3-7.js — مولّد أسئلة الدرس 3-7: نظريتا الباقي والعوامل
   ---------------------------------------------------------------------
   يغطي: الباقي بالتعويض، القسمة على x + a، اختيار العامل، إيجاد معامل مجهول
   (من عامل أو من باقٍ معلوم)، التحليل التام، والاستنتاج من قيمة الدالة.
   التحقق المستقل: الباقي يُقارن بنتيجة القسمة الطويلة U.polyDiv (خوارزمية مختلفة عن التعويض).
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, P = U.poly;
  const lin = r => U.lin(1, -r);
  const cubic = () => [1, U.nz(-5, 5), U.nz(-6, 6), U.nz(-9, 9)];
  const remByDiv = (N, a) => U.polyDiv(N, [1, -a]).r[0];            // الباقي بالقسمة الطويلة

  const TRUE_ST = [
    ['نظرية الباقي: باقي قسمة $f(x)$ على $x - a$ يساوي $f(a)$.', 'نعوّض $x = a$ في الدالة.'],
    ['نظرية العوامل: $x - a$ عامل من عوامل $f(x)$ إذا وفقط إذا كان $f(a) = 0$.', 'الباقي صفر يعني القسمة تامة.'],
    ['باقي قسمة $f(x)$ على $x + 3$ يساوي $f(-3)$.', 'لأن $x + 3 = x - (-3)$.'],
    ['إذا كان $f(2) = 0$ فإن $x - 2$ عامل من عوامل $f(x)$.', 'تطبيق مباشر لنظرية العوامل.'],
    ['يمكن إيجاد باقي القسمة بالتعويض دون إجراء القسمة.', 'هذه فائدة نظرية الباقي.'],
    ['إذا كان $x - a$ عاملًا من عوامل $f(x)$ فإن $a$ صفر للدالة.', '$f(a) = 0$.'],
  ];
  const FALSE_ST = [
    ['باقي قسمة $f(x)$ على $x - a$ يساوي $f(-a)$.', 'الصحيح $f(a)$.'],
    ['إذا كان $f(2) = 5$ فإن $x - 2$ عامل من عوامل $f(x)$.', 'الباقي $5$ لا يساوي صفرًا فليس عاملًا.'],
    ['باقي قسمة $f(x)$ على $x + 3$ يساوي $f(3)$.', 'الصحيح $f(-3)$.'],
    ['إذا كان $x - a$ عاملًا من عوامل $f(x)$ فإن $f(-a) = 0$.', 'الصحيح $f(a) = 0$.'],
    ['نظرية الباقي تعطي خارج القسمة مباشرة.', 'تعطي الباقي فقط.'],
    ['العدد $1$ صفر للدالة $f(x) = x^2 + 1$.', '$f(1) = 2 \\neq 0$.'],
  ];

  E.register('3-7', [

    /* 1) الباقي بنظرية الباقي */
    {
      id: 'remainder-theorem', make() {
        const N = cubic().concat([]), a = U.nz(-4, 4), R = U.polyEval(N, a);
        return {
          stem: `استعمل نظرية الباقي لإيجاد باقي قسمة $f(x) = ${P(N)}$ على $${lin(a)}$.`,
          correct: `${R}`, wrong: U.uniq(U.near(R, [U.polyEval(N, -a), -R, N[3]]).filter(v => v !== R)).map(String).slice(0, 6),
          solution: [`حسب نظرية الباقي الباقي هو $f(${a})$.`, `$f(${a}) = ${U.expr(N.map((k, i) => [k, (() => { const q = 3 - i; return q === 0 ? '' : q === 1 ? `(${a})` : `(${a})^${q}`; })()]))} = ${R}$.`],
          verify: () => remByDiv(N, a) === R,
        };
      },
    },

    /* 2) الباقي عند القسمة على x + a */
    {
      id: 'remainder-plus', make() {
        const N = [1, U.nz(-5, 5), U.nz(-6, 6), U.nz(-9, 9)], a = U.nz(-4, 4), R = U.polyEval(N, -a);
        return {
          stem: `أوجد باقي قسمة $f(x) = ${P(N)}$ على $${U.lin(1, a)}$.`,
          correct: `${R}`, wrong: U.uniq(U.near(R, [U.polyEval(N, a), -R, N[3]]).filter(v => v !== R)).map(String).slice(0, 6),
          solution: [`نكتب المقسوم عليه $${U.lin(1, a)} = x - (${-a})$ فالباقي هو $f(${-a})$.`, `$f(${-a}) = ${R}$.`],
          verify: () => U.polyDiv(N, [1, a]).r[0] === R,
        };
      },
    },

    /* 3) أي ذات حدين عامل؟ */
    {
      id: 'which-factor', make() {
        const roots = U.sample([-4, -3, -2, -1, 1, 2, 3, 4], 3), N = U.polyMul(U.polyMul([1, -roots[0]], [1, -roots[1]]), [1, -roots[2]]), r = roots[0];
        const cand = [-r, ...[-4, -3, -2, -1, 1, 2, 3, 4].filter(v => !roots.includes(v) && v !== -r)].filter(v => U.polyEval(N, v) !== 0);
        const bad = U.uniq(cand.map(String)).slice(0, 3).map(Number);
        if (bad.length < 3) return this.make();
        return {
          stem: `أي ذوات الحدين الآتية عامل من عوامل $f(x) = ${P(N)}$ ؟`,
          correct: `$${lin(r)}$`, wrong: bad.map(v => `$${lin(v)}$`),
          solution: [`$x - a$ عامل إذا كان $f(a) = 0$.`, `$f(${r}) = ${U.polyEval(N, r)}$ ← $${lin(r)}$ عامل.`, `أما الباقي فقيم الدالة عند $${bad.join(',\\ ')}$ هي $${bad.map(v => U.polyEval(N, v)).join(',\\ ')}$ وليست أصفارًا.`],
          verify: () => remByDiv(N, r) === 0 && bad.every(v => remByDiv(N, v) !== 0),
        };
      },
    },

    /* 4) قيمة k إذا كان x − a عاملًا */
    {
      id: 'find-k-factor', make() {
        const a = U.nz(-3, 3), b = U.nz(-5, 5), k = U.nz(-6, 6), c = -(a ** 3 + b * a * a + k * a);
        const N = [1, b, 'k', c], txt = `${U.poly([1, b, 0, 0]).replace(/\s*$/, '')} + kx ${c < 0 ? '-' : '+'} ${Math.abs(c)}`.replace(/\s\+\s0$/, '');
        return {
          stem: `إذا كان $${lin(a)}$ عاملًا من عوامل $f(x) = ${txt}$ فما قيمة $k$ ؟`,
          correct: `${k}`, wrong: U.uniq(U.near(k, [-k, k + a, k - a]).filter(v => v !== k)).map(String).slice(0, 6),
          solution: [`$${lin(a)}$ عامل فالباقي صفر: $f(${a}) = 0$.`, `$${a ** 3} + ${U.p(b * a * a)} + ${U.p(a)}k + ${U.p(c)} = 0$ ← $${U.expr([[a, 'k'], [a ** 3 + b * a * a + c, '']])} = 0$.`, `$${U.expr([[a, 'k']])} = ${-(a ** 3 + b * a * a + c)}$ ، إذن $k = ${k}$.`],
          verify: () => remByDiv([1, b, k, c], a) === 0,
        };
      },
    },

    /* 5) قيمة k إذا كان الباقي معلومًا */
    {
      id: 'find-k-remainder', make() {
        const a = U.nz(-3, 3), b = U.nz(-5, 5), k = U.nz(-6, 6), c = U.nz(-9, 9), R = a ** 3 + b * a * a + k * a + c;
        const txt = `x^3 ${U.expr([[b, 'x^2']]).startsWith('-') ? '' : '+ '}${U.expr([[b, 'x^2'], [1, 'kx']])} ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
        return {
          stem: `إذا كان باقي قسمة $f(x) = ${U.expr([[1, 'x^3'], [b, 'x^2'], [1, 'kx'], [c, '']])}$ على $${lin(a)}$ يساوي $${R}$ فما قيمة $k$ ؟`,
          correct: `${k}`, wrong: U.uniq(U.near(k, [-k, k + a, k - a]).filter(v => v !== k)).map(String).slice(0, 6),
          solution: [`حسب نظرية الباقي: $f(${a}) = ${R}$.`, `$${a ** 3} + ${U.p(b * a * a)} + ${U.p(a)}k + ${U.p(c)} = ${R}$ ← $${U.expr([[a, 'k'], [a ** 3 + b * a * a + c, '']])} = ${R}$.`, `$${U.expr([[a, 'k']])} = ${R - (a ** 3 + b * a * a + c)}$ ، إذن $k = ${k}$.`],
          verify: () => remByDiv([1, b, k, c], a) === R,
        };
      },
    },

    /* 6) التحليل التام */
    {
      id: 'factor-completely', make() {
        const roots = U.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 3), N = U.polyMul(U.polyMul([1, -roots[0]], [1, -roots[1]]), [1, -roots[2]]);
        const f = rs => rs.map(r => `(${lin(r)})`).join(''), good = f(roots);
        const cands = [roots.map(r => -r), [-roots[0], roots[1], roots[2]], [roots[0], roots[1], -roots[2]], [roots[0], -roots[1], -roots[2]]].map(f);
        return {
          stem: `إذا كان $${lin(roots[0])}$ عاملًا من عوامل $f(x) = ${P(N)}$ فحلّل $f(x)$ تحليلًا تامًا.`,
          correct: `$${good}$`, wrong: U.uniq(cands.filter(t => t !== good)).map(t => `$${t}$`),
          solution: [`نقسم $f(x)$ على $${lin(roots[0])}$ بالقسمة التركيبية فنحصل على الخارج $${P(U.polyDiv(N, [1, -roots[0]]).q)}$.`, `نحلل الخارج: $(${lin(roots[1])})(${lin(roots[2])})$.`, `$f(x) = ${good}$.`],
          verify: () => roots.every(r => remByDiv(N, r) === 0),
        };
      },
    },

    /* 7) الاستنتاج من قيمة الدالة */
    {
      id: 'conclude', make() {
        const a = U.nz(-6, 6), zero = U.pick([true, false]), R = zero ? 0 : U.nz(-9, 9);
        const t = (txt) => txt;
        const good = zero ? `$${lin(a)}$ عامل من عوامل $f(x)$` : `باقي قسمة $f(x)$ على $${lin(a)}$ يساوي $${R}$`;
        const wrong = zero
          ? [`$${U.lin(1, a)}$ عامل من عوامل $f(x)$`, `باقي قسمة $f(x)$ على $${lin(a)}$ يساوي $${a}$`, `$f(${-a}) = 0$`]
          : [`باقي قسمة $f(x)$ على $${U.lin(1, a)}$ يساوي $${R}$`, `$${lin(a)}$ عامل من عوامل $f(x)$`, `باقي قسمة $f(x)$ على $${lin(a)}$ يساوي $${a}$`];
        return {
          stem: `إذا كانت $f(${a}) = ${R}$ فأي العبارات الآتية صحيحة؟`,
          correct: good, wrong: U.uniq(wrong.filter(w => w !== good)),
          solution: zero ? [`$f(${a}) = 0$ فالباقي عند القسمة على $${lin(a)}$ يساوي صفرًا.`, `حسب نظرية العوامل: $${lin(a)}$ عامل من عوامل $f(x)$.`] : [`حسب نظرية الباقي: باقي القسمة على $${lin(a)}$ هو $f(${a}) = ${R}$.`, `الباقي لا يساوي صفرًا فهو ليس عاملًا.`],
        };
      },
    },

    /* 8) باقي كثيرة حدود من الدرجة الرابعة */
    {
      id: 'remainder-quartic', make() {
        const N = [U.nz(-3, 3), U.nz(-4, 4), U.int(-5, 5), U.nz(-6, 6), U.nz(-9, 9)], a = U.nz(-3, 3), R = U.polyEval(N, a);
        const d = U.polyDiv(N.map(v => v), [1, -a]);
        return {
          stem: `أوجد باقي قسمة $f(x) = ${P(N)}$ على $${lin(a)}$ دون إجراء القسمة.`,
          correct: `${R}`, wrong: U.uniq(U.near(R, [U.polyEval(N, -a), -R, N[4]]).filter(v => v !== R)).map(String).slice(0, 6),
          solution: [`حسب نظرية الباقي الباقي هو $f(${a})$.`, `$f(${a}) = ${R}$.`],
          verify: () => d.r[0] === R && remByDiv(N, a) === R,
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 9) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
