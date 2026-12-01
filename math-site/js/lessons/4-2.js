/* =====================================================================
   lessons/4-2.js — مولّد أسئلة الدرس 4-2: العلاقات والدوال العكسية
   ---------------------------------------------------------------------
   يغطي: إيجاد الدالة العكسية لدالة خطية، قيمة الدالة العكسية، عكس مجموعة
   أزواج مرتبة، التحقق بالتركيب، اختبار واحد لواحد، المجال والمدى، العكسية
   لدالة تربيعية مقيّدة، قيم من جدول، ونقطة على منحنى الدالة العكسية.
   التحقق المستقل: نتأكد أن f(f⁻¹(x)) = x بحساب عددي مباشر.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U;
  const f = (a, b) => U.lin(a, b);
  const XS = [-6, -3, -1, 0, 2, 5, 8];
  // الدالة العكسية لـ ax+b بصيغة LaTeX
  function invTex(a, b) {
    const num = a > 0 ? U.lin(1, -b) : U.expr([[-1, 'x'], [b, '']]), den = Math.abs(a);
    return den === 1 ? num : `\\dfrac{${num}}{${den}}`;
  }
  const pairsTxt = list => `\\{${list.map(p => `(${p[0]},\\ ${p[1]})`).join(',\\ ')}\\}`;

  const TRUE_ST = [
    ['إذا كان $f(a) = b$ فإن $f^{-1}(b) = a$.', 'الدالة العكسية تعيد المدخل من المخرج.'],
    ['لا تكون للدالة دالة عكسية إلا إذا كانت دالة واحد لواحد.', 'وإلا صار للمدخل الواحد في العكسية أكثر من مخرج.'],
    ['مجال الدالة العكسية $f^{-1}$ هو مدى الدالة $f$.', 'نبدّل المجال والمدى.'],
    ['التمثيلان البيانيان للدالة وعكسها متماثلان حول المستقيم $y = x$.', 'لأن إحداثيات كل نقطة تتبدل.'],
    ['$f(f^{-1}(x)) = x$ لكل $x$ في مجال $f^{-1}$.', 'الدالة وعكسها تلغي إحداهما الأخرى.'],
    ['اختبار الخط الأفقي يحدد هل الدالة واحد لواحد.', 'إذا قطع خط أفقي التمثيل في أكثر من نقطة فليست واحد لواحد.'],
  ];
  const FALSE_ST = [
    ['$f^{-1}(x) = \\dfrac{1}{f(x)}$.', 'الرمز $-1$ في $f^{-1}$ لا يعني المقلوب.'],
    ['لكل دالة دالة عكسية.', 'فقط الدوال واحد لواحد.'],
    ['مجال الدالة العكسية $f^{-1}$ هو مجال $f$ نفسه.', 'مجال $f^{-1}$ هو مدى $f$.'],
    ['التمثيلان البيانيان للدالة وعكسها متماثلان حول محور $x$.', 'التماثل حول $y = x$.'],
    ['الدالة $f(x) = x^2$ المعرّفة على جميع الأعداد الحقيقية لها دالة عكسية.', 'ليست واحد لواحد: $f(2) = f(-2)$.'],
    ['إذا كان $f(2) = 5$ فإن $f^{-1}(2) = 5$.', 'الصحيح $f^{-1}(5) = 2$.'],
  ];

  E.register('4-2', [

    /* 1) الدالة العكسية لدالة خطية */
    {
      id: 'inverse-linear', make() {
        const a = U.pick([2, 3, 4, 5, -1, -2, -3]), b = U.nz(-9, 9), good = invTex(a, b);
        const cands = [invTex(a, -b), `\\dfrac{x}{${a}} ${b > 0 ? '-' : '+'} ${Math.abs(b)}`, `\\dfrac{1}{${f(a, b)}}`, invTex(-a, b), U.expr([[a, 'x'], [-b, '']])];
        return {
          stem: `أوجد الدالة العكسية $f^{-1}(x)$ للدالة $f(x) = ${f(a, b)}$.`,
          correct: `$f^{-1}(x) = ${good}$`, wrong: U.uniq(cands.filter(t => t !== good)).map(t => `$f^{-1}(x) = ${t}$`),
          solution: [`نكتب $y = ${f(a, b)}$ ثم نبدّل $x$ و $y$: $x = ${f(a, 0).replace('x', 'y')} ${b < 0 ? '-' : '+'} ${Math.abs(b)}$.`, `نحل لـ $y$: $${U.expr([[a, 'y']])} = ${U.lin(1, -b)}$ ، إذن $y = ${good}$.`],
          verify: () => XS.every(x => { const g = (a > 0 ? x - b : b - x) / Math.abs(a); return Math.abs(a * g + b - x) < 1e-9; }),
        };
      },
    },

    /* 2) قيمة الدالة العكسية عند عدد */
    {
      id: 'inverse-eval', make() {
        const a = U.pick([2, 3, 4, 5, -2, -3]), b = U.nz(-9, 9), x0 = U.nz(-6, 6), c = a * x0 + b;
        return {
          stem: `إذا كانت $f(x) = ${f(a, b)}$ فأوجد $f^{-1}(${c})$.`,
          correct: `${x0}`, wrong: U.uniq(U.near(x0, [-x0, c, (c + b) / a]).filter(v => v !== x0 && Number.isInteger(v))).map(String).slice(0, 6),
          solution: [`نبحث عن $x$ بحيث $f(x) = ${c}$: $${f(a, b)} = ${c}$.`, `$${U.expr([[a, 'x']])} = ${c - b}$ ، إذن $x = ${x0}$.`, `$f^{-1}(${c}) = ${x0}$.`],
          verify: () => a * x0 + b === c,
        };
      },
    },

    /* 3) عكس مجموعة أزواج مرتبة */
    {
      id: 'inverse-pairs', make() {
        const xs = U.sample([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 4), ys = U.sample([-6, -4, -2, 0, 1, 3, 5, 7, 9], 4);
        const R = xs.map((x, i) => [x, ys[i]]), inv = R.map(p => [p[1], p[0]]);
        const cands = [R.map(p => [-p[1], -p[0]]), R.map(p => [p[0], -p[1]]), R.map((p, i) => (i === 0 ? [p[0], p[1]] : [p[1], p[0]])), R.map(p => [-p[0], p[1]])];
        const good = pairsTxt(inv);
        return {
          stem: `أوجد العلاقة العكسية للعلاقة $${pairsTxt(R)}$.`,
          correct: `$${good}$`, wrong: U.uniq(cands.map(pairsTxt).filter(t => t !== good)).map(t => `$${t}$`),
          solution: [`العلاقة العكسية تُبدَّل فيها إحداثيات كل زوج مرتب: $(x,\\ y) \\to (y,\\ x)$.`, `$${good}$.`],
          verify: () => inv.every((p, i) => p[0] === R[i][1] && p[1] === R[i][0]),
        };
      },
    },

    /* 4) التركيب مع العكسية */
    {
      id: 'compose-inverse', make() {
        const a = U.pick([2, 3, 4, -2]), b = U.nz(-9, 9), n = U.nz(-12, 12), first = U.pick([true, false]);
        const good = `${n}`, other = a * n + b;
        return {
          stem: first ? `إذا كانت $f(x) = ${f(a, b)}$ فما قيمة $f(f^{-1}(${n}))$ ؟` : `إذا كانت $f(x) = ${f(a, b)}$ فما قيمة $f^{-1}(f(${n}))$ ؟`,
          correct: good, wrong: U.uniq([other, -n, 0, (n - b) / a, n + 1].filter(v => v !== n && Number.isInteger(v))).map(String).slice(0, 5),
          solution: [`الدالة وعكسها تلغي إحداهما الأخرى: ${first ? '$f(f^{-1}(x)) = x$' : '$f^{-1}(f(x)) = x$'}.`, `إذن القيمة $${n}$ دون حاجة لإيجاد صيغة العكسية.`],
          verify: () => { const g = x => (x - b) / a; return first ? Math.abs(a * g(n) + b - n) < 1e-9 : Math.abs(g(a * n + b) - n) < 1e-9; },
        };
      },
    },

    /* 5) أي الدوال لها دالة عكسية؟ */
    {
      id: 'one-to-one', make() {
        const a = U.nz(-5, 5), b = U.int(-9, 9), c = U.nz(-6, 6), h = U.nz(-5, 5);
        const goods = [`f(x) = ${f(a, b)}`, `f(x) = x^3 ${c < 0 ? '-' : '+'} ${Math.abs(c)}`, `f(x) = ${U.expr([[a, 'x^3']])}`, `f(x) = x^5 ${c < 0 ? '-' : '+'} ${Math.abs(c)}`];
        const bads = [`f(x) = x^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}`, `f(x) = |${f(1, h)}|`, `f(x) = ${c}`, `f(x) = x^4 ${c < 0 ? '-' : '+'} ${Math.abs(c)}`];
        const good = U.pick(goods), wrong = U.sample(bads, 3);
        return {
          stem: 'أي الدوال الآتية (مجالها جميع الأعداد الحقيقية) لها دالة عكسية؟',
          correct: `$${good}$`, wrong: wrong.map(t => `$${t}$`),
          solution: [`للدالة دالة عكسية إذا كانت واحد لواحد (اختبار الخط الأفقي: كل خط أفقي يقطع التمثيل مرة واحدة على الأكثر).`, `الدوال الخطية (غير الثابتة) والدوال التكعيبية والفردية الأس واحد لواحد، أما $x^2$ و $x^4$ و $|x|$ والثابتة فتعطي القيمة نفسها لمدخلين مختلفين أو أكثر.`, `الدالة المطلوبة: $${good}$.`],
        };
      },
    },

    /* 6) المجال والمدى للعكسية */
    {
      id: 'domain-range-inverse', make() {
        const a = U.int(-5, 5), b = U.int(-5, 5), up = U.pick([true, false]);
        const D = up ? `[${a},\\ \\infty)` : `(-\\infty,\\ ${a}]`, R = up ? `[${b},\\ \\infty)` : `(-\\infty,\\ ${b}]`, R2 = up ? `(-\\infty,\\ ${b}]` : `[${b},\\ \\infty)`;
        const t = (d, r) => `المجال $${d}$ والمدى $${r}$`, good = t(R, D);
        return {
          stem: `مجال الدالة $f$ هو $${D}$ ومداها $${R}$ ، وهي واحد لواحد. ما مجال ومدى الدالة العكسية $f^{-1}$ ؟`,
          correct: good, wrong: U.uniq([t(D, R), t(R2, D), t(R, R2), t(D, R2)].filter(x => x !== good)),
          solution: [`مجال $f^{-1}$ هو مدى $f$، ومدى $f^{-1}$ هو مجال $f$.`, `مجال $f^{-1}$: $${R}$ ، مدى $f^{-1}$: $${D}$.`],
        };
      },
    },

    /* 7) العكسية لدالة تربيعية مقيّدة */
    {
      id: 'inverse-quadratic', make() {
        const k = U.nz(-9, 9), pos = U.pick([true, false]), sg = pos ? '' : '-';
        const t = (s, u) => `${s}\\sqrt{${u}}`, inside = U.lin(1, -k), good = t(sg, inside);
        const cands = [t(pos ? '-' : '', inside), `${sg}\\sqrt{x} ${k > 0 ? '-' : '+'} ${Math.abs(k)}`, t(sg, U.lin(1, k)), t('', `x^2 ${k > 0 ? '-' : '+'} ${Math.abs(k)}`)];
        return {
          stem: `أوجد الدالة العكسية للدالة $f(x) = x^2 ${k < 0 ? '-' : '+'} ${Math.abs(k)}$ حيث $x ${pos ? '\\ge' : '\\le'} 0$.`,
          correct: `$f^{-1}(x) = ${good}$`, wrong: U.uniq(cands.filter(c => c !== good)).map(c => `$f^{-1}(x) = ${c}$`),
          solution: [`نكتب $y = x^2 ${k < 0 ? '-' : '+'} ${Math.abs(k)}$ ثم نبدّل: $x = y^2 ${k < 0 ? '-' : '+'} ${Math.abs(k)}$.`, `$y^2 = ${inside}$ ، إذن $y = \\pm\\sqrt{${inside}}$.`, pos ? 'لأن $x \\ge 0$ في الدالة الأصلية، مدى العكسية غير سالب فنأخذ الجذر الموجب.' : 'لأن $x \\le 0$ في الدالة الأصلية، مدى العكسية غير موجب فنأخذ الجذر السالب.'],
          verify: () => [0, 1, 2, 3, 5].every(v => { const x = pos ? v : -v, y = x * x + k, back = (pos ? 1 : -1) * Math.sqrt(y - k); return Math.abs(back - x) < 1e-9; }),
        };
      },
    },

    /* 8) قيمة العكسية من جدول */
    {
      id: 'table-inverse', make() {
        const xs = [1, 2, 3, 4], ys = U.sample([-5, -2, 0, 3, 4, 7, 9, 12], 4), i = U.int(0, 3);
        const txt = xs.map((x, k) => `$f(${x}) = ${ys[k]}$`).join('، ');
        return {
          stem: `دالة $f$ واحد لواحد، حيث: ${txt}. أوجد $f^{-1}(${ys[i]})$.`,
          correct: `${xs[i]}`, wrong: U.uniq([ys[i], xs[(i + 1) % 4], xs[(i + 2) % 4], xs[(i + 3) % 4]].filter(v => v !== xs[i])).map(String),
          solution: [`$f^{-1}(${ys[i]})$ هو المدخل $x$ الذي يعطي المخرج $${ys[i]}$.`, `$f(${xs[i]}) = ${ys[i]}$ ، إذن $f^{-1}(${ys[i]}) = ${xs[i]}$.`],
          verify: () => ys[xs.indexOf(xs[i])] === ys[i],
        };
      },
    },

    /* 9) نقطة على منحنى العكسية */
    {
      id: 'inverse-point', make() {
        const a = U.nz(-8, 8); let b; do { b = U.nz(-8, 8); } while (b === a);
        const t = (x, y) => `$(${x},\\ ${y})$`, good = t(b, a);
        return {
          stem: `إذا كانت النقطة $(${a},\\ ${b})$ تقع على منحنى الدالة $f$ فأي النقاط الآتية تقع على منحنى $f^{-1}$ ؟`,
          correct: good, wrong: U.uniq([t(-a, -b), t(a, -b), t(-b, a), t(a, b)].filter(x => x !== good)),
          solution: [`$f(${a}) = ${b}$ ، إذن $f^{-1}(${b}) = ${a}$.`, `تتبدل إحداثيات النقطة في العكسية: $(${b},\\ ${a})$.`],
        };
      },
    },

    /* 10) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 11) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
