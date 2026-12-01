/* =====================================================================
   lessons/4-6.js — مولّد أسئلة الدرس 4-6: الأسس النسبية
   ---------------------------------------------------------------------
   يغطي: قيمة عدد مرفوع لأس نسبي (موجب وسالب)، التحويل بين الجذر والأس النسبي،
   قوانين الأسس (ضرب، قسمة، قوة قوة) مع كسور، ضرب أعداد بالأساس نفسه،
   وتبسيط عبارة فيها متغيران.
   التحقق المستقل: Math.pow بالأس العشري، وحساب الكسور بجمع المقامات يدويًا.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, fr = (n, d) => U.frTex(n, d);
  const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));
  const lcm = (a, b) => (a * b) / gcd(a, b);
  const rad = (n, r) => (n === 2 ? `\\sqrt{${r}}` : `\\sqrt[${n}]{${r}}`);
  const xe = (e) => `x^{${e}}`;
  const ex = (n, d) => { const g = gcd(n, d) || 1, nn = n / g, dd = d / g; return dd === 1 ? (nn === 1 ? 'x' : nn === 0 ? '1' : `x^{${nn}}`) : `x^{${fr(nn, dd)}}`; };
  const t = s => `$${s}$`;
  // أسس كسرية: يعيد [بسط، مقام]
  const addF = (a, b, c, d) => [a * d + c * b, b * d];
  const subF = (a, b, c, d) => [a * d - c * b, b * d];
  const mulF = (a, b, c, d) => [a * c, b * d];
  const rf = ([n, d]) => { const g = gcd(n, d) || 1; return [n / g, d / g]; };
  const val = ([n, d]) => n / d;
  const pairs = (list, good) => U.uniq(list.map(([n, d]) => ex(n, d)).filter(s => s !== good)).map(t);
  const frac2 = () => { for (;;) { const b = U.pick([2, 3, 4, 5]), a = U.int(1, 7); if (gcd(a, b) === 1) return [a, b]; } };

  const TRUE_ST = [
    ['$x^{1/n} = \\sqrt[n]{x}$ عندما يكون الجذر معرّفًا.', 'تعريف الأس الكسري.'],
    ['$x^{m/n} = \\sqrt[n]{x^m}$.', 'البسط هو القوة والمقام هو دليل الجذر.'],
    ['$x^{-a} = \\dfrac{1}{x^a}$ لكل $x \\neq 0$.', 'الأس السالب يعني المقلوب.'],
    ['عند ضرب قوى لها الأساس نفسه نجمع الأسس.', '$x^a \\cdot x^b = x^{a+b}$.'],
    ['عند رفع قوة إلى قوة نضرب الأسس.', '$(x^a)^b = x^{ab}$.'],
    ['$x^0 = 1$ لكل $x \\neq 0$.', 'تعريف الأس صفر.'],
  ];
  const FALSE_ST = [
    ['$x^{1/2} = \\dfrac{x}{2}$.', 'الأس $\\frac{1}{2}$ يعني الجذر التربيعي وليس القسمة على $2$.'],
    ['$x^a \\cdot x^b = x^{ab}$.', 'نجمع الأسس: $x^{a+b}$.'],
    ['$(x^a)^b = x^{a+b}$.', 'نضرب الأسس: $x^{ab}$.'],
    ['$x^{-1/2} = -\\sqrt{x}$.', 'الأس السالب يعني المقلوب: $\\dfrac{1}{\\sqrt{x}}$.'],
    ['$\\dfrac{x^a}{x^b} = x^{a/b}$.', 'نطرح الأسس: $x^{a-b}$.'],
    ['$8^{1/3} = \\dfrac{8}{3}$.', '$8^{1/3} = \\sqrt[3]{8} = 2$.'],
  ];

  E.register('4-6', [

    /* 1) قيمة عدد مرفوع لأس نسبي */
    {
      id: 'rational-exp-eval', make() {
        const n = U.pick([2, 3, 4]), c = U.int(2, n === 2 ? 9 : n === 3 ? 4 : 3), m = U.pick([1, 2, 3].filter(k => gcd(k, n) === 1)), neg = U.pick([true, false]), b = Math.pow(c, n), v = Math.pow(c, m);
        const e = `${neg ? '-' : ''}\\dfrac{${m}}{${n}}`;
        const good = neg ? fr(1, v) : `${v}`;
        const cands = neg ? [`${-v}`, `${v}`, fr(1, c * m), fr(1, b), fr(-1, v)] : [`${c * m}`, `${b}`, `${b * m}`, `${c}`, `${v + 1}`];
        return {
          stem: `أوجد قيمة $${b}^{${e}}$.`,
          correct: t(good), wrong: U.uniq(cands.filter(x => x !== good)).map(t),
          solution: [`نكتب الأساس على صورة قوة: $${b} = ${c}^${n}$.`, `$${b}^{${e}} = (${c}^${n})^{${e}} = ${c}^{${n} \\cdot ${neg ? '(-' : ''}\\frac{${m}}{${n}}${neg ? ')' : ''}} = ${c}^{${neg ? -m : m}}$.`, neg ? `$${c}^{-${m}} = \\dfrac{1}{${m === 1 ? c : `${c}^${m}`}} = ${good}$.` : `$${c}^{${m}} = ${v}$.`],
          verify: () => near(Math.pow(b, (neg ? -1 : 1) * m / n), neg ? 1 / v : v),
        };
      },
    },

    /* 2) من الجذر إلى الأس */
    {
      id: 'radical-to-exp', make() {
        let n, m; do { n = U.int(2, 7); m = U.int(1, 7); } while (gcd(m, n) !== 1 || m === n);
        const good = ex(m, n), wrongs = [[n, m], [m * n, 1], [m - n, 1], [m + n, 1], [m, n + 1]];
        return {
          stem: `اكتب $${rad(n, m === 1 ? 'x' : `x^{${m}}`)}$ بصورة أس نسبي.`,
          correct: t(good), wrong: pairs(wrongs.map(([a, b]) => [a, b]), good),
          solution: [`$\\sqrt[n]{x^m} = x^{m/n}$: القوة $m$ في البسط ودليل الجذر $n$ في المقام.`, `$${rad(n, m === 1 ? 'x' : `x^{${m}}`)} = ${good}$.`],
          verify: () => [2, 3, 5].every(x => near(Math.pow(Math.pow(x, m), 1 / n), Math.pow(x, m / n))),
        };
      },
    },

    /* 3) من الأس إلى الجذر */
    {
      id: 'exp-to-radical', make() {
        let n, m; do { n = U.int(2, 7); m = U.int(2, 7); } while (gcd(m, n) !== 1 || m === n);
        const good = rad(n, `x^{${m}}`), cands = [rad(m, `x^{${n}}`), `\\sqrt[${m * n}]{x}`, rad(n, `${m}x`), `\\sqrt[${n + m}]{x}`];
        return {
          stem: `اكتب $x^{${fr(m, n)}}$ بصورة جذر.`,
          correct: t(good), wrong: U.uniq(cands.filter(c => c !== good)).map(t),
          solution: [`في الأس النسبي $x^{m/n}$ يكون المقام $n$ دليل الجذر والبسط $m$ قوة المقدار تحت الجذر.`, `$x^{${fr(m, n)}} = ${good}$.`],
        };
      },
    },

    /* 4) ضرب قوى بأسس كسرية */
    {
      id: 'exp-product', make() {
        const [a, b] = frac2(), [c, d] = frac2(), s = rf(addF(a, b, c, d)), good = ex(s[0], s[1]);
        const wrongs = [rf(mulF(a, b, c, d)), rf(subF(a, b, c, d)), rf([a + c, b + d]), rf([a * c, b + d])];
        return {
          stem: `بسّط: $x^{${fr(a, b)}} \\cdot x^{${fr(c, d)}}$.`,
          correct: t(good), wrong: pairs(wrongs, good),
          solution: [`عند ضرب قوى لها الأساس نفسه نجمع الأسس.`, `$${fr(a, b)} + ${fr(c, d)} = \\dfrac{${a * d} + ${c * b}}{${b * d}} = ${fr(s[0], s[1])}$.`, `الناتج $${good}$.`],
          verify: () => [2, 3].every(x => near(Math.pow(x, a / b) * Math.pow(x, c / d), Math.pow(x, val(s)))),
        };
      },
    },

    /* 5) رفع قوة نسبية إلى قوة */
    {
      id: 'exp-power', make() {
        const [a, b] = frac2(), k = U.pick([2, 3, 4, 6]), [c, d] = U.pick([true, false]) ? [k, 1] : (() => { const f = frac2(); return f; })();
        const s = rf(mulF(a, b, c, d)), good = ex(s[0], s[1]);
        const wrongs = [rf(addF(a, b, c, d)), rf(subF(a, b, c, d)), rf([a * d, b * c]), rf([a + c, b * d])];
        return {
          stem: `بسّط: $(x^{${fr(a, b)}})^{${fr(c, d)}}$.`,
          correct: t(good), wrong: pairs(wrongs, good),
          solution: [`عند رفع قوة إلى قوة نضرب الأسس.`, `$${fr(a, b)} \\cdot ${fr(c, d)} = ${fr(s[0], s[1])}$.`, `الناتج $${good}$.`],
          verify: () => [2, 3].every(x => near(Math.pow(Math.pow(x, a / b), c / d), Math.pow(x, val(s)))),
        };
      },
    },

    /* 6) قسمة قوى بأسس كسرية */
    {
      id: 'exp-quotient', make() {
        const [a, b] = frac2(), [c, d] = frac2(), s = rf(subF(a, b, c, d));
        if (s[0] === 0) return this.make();
        const good = ex(s[0], s[1]), wrongs = [rf(addF(a, b, c, d)), rf(subF(c, d, a, b)), rf([a * d, b * c]), rf([a - c, b - d === 0 ? 1 : b - d])];
        return {
          stem: `بسّط: $\\dfrac{x^{${fr(a, b)}}}{x^{${fr(c, d)}}}$.`,
          correct: t(good), wrong: pairs(wrongs, good),
          solution: [`عند قسمة قوى لها الأساس نفسه نطرح الأسس (أس البسط ناقص أس المقام).`, `$${fr(a, b)} - ${fr(c, d)} = \\dfrac{${a * d} - ${c * b}}{${b * d}} = ${fr(s[0], s[1])}$.`, `الناتج $${good}$.`],
          verify: () => [2, 3].every(x => near(Math.pow(x, a / b) / Math.pow(x, c / d), Math.pow(x, val(s)))),
        };
      },
    },

    /* 7) ضرب أعداد لها الأساس نفسه (النتيجة عدد صحيح) */
    {
      id: 'numeric-product', make() {
        const b = U.pick([2, 3, 5, 7, 10]), n = U.int(2, 4), m = U.int(1, 3), p = U.int(1, m * n - 1), q = m * n - p, v = Math.pow(b, m);
        return {
          stem: `أوجد قيمة $${b}^{${fr(p, n)}} \\cdot ${b}^{${fr(q, n)}}$.`,
          correct: `${v}`, wrong: U.uniq(U.near(v, [b * m, Math.pow(b, m + 1), Math.pow(b, p * q / n) | 0, b * (p + q)]).filter(x => x !== v && Number.isInteger(x) && x > 0)).map(String).slice(0, 5),
          solution: [`الأساس واحد فنجمع الأسس: $${fr(p, n)} + ${fr(q, n)} = ${fr(m * n, n)} = ${m}$.`, `$${b}^{${m}} = ${v}$.`],
          verify: () => near(Math.pow(b, p / n) * Math.pow(b, q / n), v),
        };
      },
    },

    /* 8) تبسيط عبارة بمتغيرين */
    {
      id: 'two-variable', make() {
        const n1 = U.pick([2, 3, 4, 6]), n2 = U.pick([2, 3, 4, 6]), a1 = U.int(1, 3), a2 = U.int(1, 3), k = lcm(n1, n2) * U.pick([1, 1, 2]);
        const e1 = a1 * k / n1, e2 = a2 * k / n2;
        if (!Number.isInteger(e1) || !Number.isInteger(e2) || e1 === e2) return this.make();
        const ft = (v, e) => (e === 1 ? v : `${v}^{${e}}`), good = ft('x', e1) + ft('y', e2);
        const wrongs = [ft('x', e2) + ft('y', e1), ft('x', e1 + e2) , ft('x', e1 + 1) + ft('y', e2), ft('x', e1) + ft('y', e2 + 1), ft('x', a1 + a2) + ft('y', k)];
        return {
          stem: `بسّط: $(x^{${fr(a1, n1)}} y^{${fr(a2, n2)}})^{${k}}$ حيث $x, y > 0$.`,
          correct: t(good), wrong: U.uniq(wrongs.filter(w => w !== good)).map(t),
          solution: [`نرفع كل عامل إلى القوة $${k}$ بضرب الأسس.`, `$x^{${fr(a1, n1)} \\cdot ${k}} = x^{${e1}}$ و $y^{${fr(a2, n2)} \\cdot ${k}} = y^{${e2}}$.`, `الناتج $${good}$.`],
          verify: () => [[2, 3], [3, 2]].every(([x, y]) => near(Math.pow(Math.pow(x, a1 / n1) * Math.pow(y, a2 / n2), k), Math.pow(x, e1) * Math.pow(y, e2))),
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
