/* =====================================================================
   lessons/4-4.js — مولّد أسئلة الدرس 4-4: الجذور النونية
   ---------------------------------------------------------------------
   يغطي: قيمة الجذر النوني، متى يكون الجذر عددًا حقيقيًا، تبسيط الجذور،
   الجذر النوني لـ xⁿ (القيمة المطلقة)، عدد الجذور الحقيقية، تبسيط مجموع جذور،
   تبسيط جذور فيها متغير، وحل معادلة جذر بسيطة.
   التحقق المستقل: نبحث عن الجذر بقوى صحيحة (y^n = العدد) بدل صيغ المولّد.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U;
  const rad = (n, r) => (n === 2 ? `\\sqrt{${r}}` : `\\sqrt[${n}]{${r}}`);
  // هل يوجد عدد صحيح y بحيث y^n = r ؟
  const intRoot = (n, r) => { for (let y = 0; y <= 40; y++) { if (Math.pow(y, n) === r) return y; if (n % 2 === 1 && Math.pow(-y, n) === r) return -y; } return null; };   // الجذر الرئيس الصحيح
  const cnt = (n, r) => { let k = 0; for (let y = -40; y <= 40; y++) if (Math.pow(y, n) === r) k++; return k; };

  const TRUE_ST = [
    ['الجذر التربيعي الرئيس لعدد موجب هو عدد موجب.', 'مثل $\\sqrt{25} = 5$.'],
    ['للعدد السالب جذر نوني حقيقي إذا كان $n$ فرديًا.', 'مثل $\\sqrt[3]{-8} = -2$.'],
    ['$\\sqrt[n]{x^n} = |x|$ عندما يكون $n$ زوجيًا.', 'لأن الجذر الزوجي الرئيس غير سالب.'],
    ['$\\sqrt[n]{x^n} = x$ عندما يكون $n$ فرديًا.', 'الجذر الفردي يحافظ على الإشارة.'],
    ['$\\sqrt[n]{ab} = \\sqrt[n]{a} \\cdot \\sqrt[n]{b}$ عندما يكون الجذران معرّفين.', 'خاصية ضرب الجذور.'],
    ['$\\sqrt[3]{-8} = -2$.', '$(-2)^3 = -8$.'],
  ];
  const FALSE_ST = [
    ['للعدد $-16$ جذر رابع حقيقي.', 'الجذر الزوجي لعدد سالب غير حقيقي.'],
    ['$\\sqrt{x^2} = x$ لكل عدد حقيقي $x$.', 'الصحيح $\\sqrt{x^2} = |x|$ (مثلًا $x = -3$).'],
    ['$\\sqrt[n]{a + b} = \\sqrt[n]{a} + \\sqrt[n]{b}$.', 'مثال: $\\sqrt{9 + 16} = 5$ بينما $\\sqrt{9} + \\sqrt{16} = 7$.'],
    ['$\\sqrt[3]{-8}$ غير معرّف في مجموعة الأعداد الحقيقية.', 'الجذر التكعيبي معرّف للأعداد السالبة وقيمته $-2$.'],
    ['$\\sqrt[4]{x^4} = x$ لكل عدد حقيقي $x$.', 'الصحيح $|x|$ لأن الجذر الرابع غير سالب.'],
    ['للعدد الموجب جذر تكعيبي حقيقي واحد سالب.', 'الجذر التكعيبي لعدد موجب موجب.'],
  ];

  E.register('4-4', [

    /* 1) قيمة الجذر النوني */
    {
      id: 'nth-root-eval', make() {
        const n = U.pick([2, 3, 4, 5]), b = U.int(2, n === 2 ? 12 : n === 3 ? 6 : n === 4 ? 4 : 3), neg = n % 2 === 1 && U.pick([true, false]), v = neg ? -b : b, r = Math.pow(v, n);
        return {
          stem: `أوجد قيمة $${rad(n, r)}$.`,
          correct: `${v}`, wrong: U.uniq([-v, b + 1, b - 1, v * n, r / n, Math.abs(v) + 2].filter(x => x !== v && Number.isInteger(x))).map(String).slice(0, 5),
          solution: [`نبحث عن عدد حقيقي قوته $${n}$ تساوي $${r}$.`, `$(${v})^${n} = ${r}$ ، إذن $${rad(n, r)} = ${v}$.`],
          verify: () => intRoot(n, r) === v,
        };
      },
    },

    /* 2) أي الجذور عدد حقيقي؟ */
    {
      id: 'real-root', make() {
        const oddN = U.pick([3, 5, 7]), a = U.int(2, 4), good = rad(oddN, -Math.pow(a, oddN));
        const evens = U.sample([2, 4, 6, 8], 3).map(n => ({ n, b: U.int(2, 4) })), bads = evens.map(e => rad(e.n, -Math.pow(e.b, e.n)));
        return {
          stem: 'أي الجذور الآتية عدد حقيقي؟',
          correct: `$${good}$`, wrong: bads.map(t => `$${t}$`),
          solution: [`الجذر الزوجي لعدد سالب ليس عددًا حقيقيًا، أما الجذر الفردي لعدد سالب فهو عدد حقيقي سالب.`, `$${good} = ${-a}$ عدد حقيقي.`, `أما الخيارات الأخرى فجذور زوجية لأعداد سالبة فليست حقيقية.`],
          verify: () => cnt(oddN, -Math.pow(a, oddN)) === 1 && evens.every(e => cnt(e.n, -Math.pow(e.b, e.n)) === 0),
        };
      },
    },

    /* 3) تبسيط جذر */
    {
      id: 'simplify-radical', make() {
        const n = U.pick([2, 3, 4]), a = U.int(2, n === 2 ? 9 : n === 3 ? 5 : 3), m = U.pick(n === 2 ? [2, 3, 5, 6, 7, 10] : n === 3 ? [2, 3, 4, 5, 6, 7] : [2, 3, 5, 6]), r = Math.pow(a, n) * m;
        const t = (k, mm) => `${k}${rad(n, mm)}`, good = t(a, m);
        const cands = [t(m, a), t(a * n, m), t(Math.pow(a, n), m), `${rad(n, a)}${rad(n, m)}`, t(a, m * a)];
        return {
          stem: `بسّط $${rad(n, r)}$.`,
          correct: `$${good}$`, wrong: U.uniq(cands.filter(x => x !== good)).map(x => `$${x}$`),
          solution: [`نحلل العدد إلى عامل قوة نونية كاملة: $${r} = ${Math.pow(a, n)} \\cdot ${m}$ حيث $${Math.pow(a, n)} = ${a}^${n}$.`, `$${rad(n, r)} = ${rad(n, Math.pow(a, n))} \\cdot ${rad(n, m)} = ${a}${rad(n, m)}$.`],
          verify: () => Math.pow(a, n) * m === r && Math.abs(Math.pow(r, 1 / n) - a * Math.pow(m, 1 / n)) < 1e-9,
        };
      },
    },

    /* 4) الجذر النوني لـ x^n */
    {
      id: 'abs-root', make() {
        const n = U.int(2, 7), even = n % 2 === 0, good = even ? '|x|' : 'x';
        const wrong = U.uniq([even ? 'x' : '|x|', '-x', `x^${n}`, `x^{${n + 1}}`].filter(t => t !== good));
        return {
          stem: `بسّط $\\sqrt[${n}]{x^{${n}}}$ لأي عدد حقيقي $x$.`,
          correct: `$${good}$`, wrong: wrong.map(t => `$${t}$`),
          solution: even ? [`الدليل $${n}$ زوجي، والجذر الزوجي الرئيس غير سالب.`, `لذلك $\\sqrt[${n}]{x^{${n}}} = |x|$ (مثلًا عند $x = -2$ الناتج $2$).`] : [`الدليل $${n}$ فردي، والجذر الفردي يحافظ على الإشارة.`, `لذلك $\\sqrt[${n}]{x^{${n}}} = x$.`],
          verify: () => [-3, -2, -1, 1, 2, 3].every(x => { const v = Math.pow(x, n), root = even ? Math.pow(v, 1 / n) : Math.sign(v) * Math.pow(Math.abs(v), 1 / n); return Math.abs(root - (even ? Math.abs(x) : x)) < 1e-9; }),
        };
      },
    },

    /* 5) عدد الجذور النونية الحقيقية */
    {
      id: 'real-root-count', make() {
        const n = U.pick([2, 3, 4, 5, 6]), b = U.int(2, 3), neg = U.pick([true, false]), r = (neg ? -1 : 1) * Math.pow(b, n), even = n % 2 === 0;
        const val = even ? (neg ? 0 : 2) : 1;
        return {
          stem: `كم عدد الجذور النونية الحقيقية للعدد $${r}$ عندما $n = ${n}$ ؟`,
          correct: `${val}`, wrong: [0, 1, 2, 3].filter(v => v !== val).map(String),
          solution: even ? [neg ? 'الدليل زوجي والعدد سالب فلا يوجد جذر حقيقي.' : 'الدليل زوجي والعدد موجب فله جذران حقيقيان متعاكسان.'] : ['الدليل فردي فللعدد جذر حقيقي واحد بالضبط (بإشارة العدد نفسها).'],
          verify: () => cnt(n, r) === val,
        };
      },
    },

    /* 6) مجموع جذور */
    {
      id: 'root-sum', make() {
        const terms = [[U.pick([2, 3]), U.int(1, 3), U.pick([1, -1])], [U.pick([2, 4, 5]), U.int(1, 2), U.pick([1, -1])], [U.pick([2, 3]), U.int(2, 4), U.pick([1, -1])]];
        const val = terms.reduce((s, t) => s + t[2] * t[1], 0);
        const txt = terms.map((t, i) => (i === 0 ? (t[2] < 0 ? '-' : '') : (t[2] < 0 ? ' - ' : ' + ')) + rad(t[0], Math.pow(t[1], t[0]))).join('');
        return {
          stem: `أوجد قيمة $${txt}$.`,
          correct: `${val}`, wrong: U.uniq(U.near(val, [terms.reduce((s, t) => s + t[1], 0), -val]).filter(v => v !== val)).map(String).slice(0, 5),
          solution: [`نحسب كل جذر على حدة: ${terms.map(t => `$${rad(t[0], Math.pow(t[1], t[0]))} = ${t[1]}$`).join('، ')}.`, `ثم نجمع مع الإشارات: $${terms.map((t, i) => (i === 0 ? `${t[2] * t[1]}` : `${t[2] < 0 ? '-' : '+'} ${t[1]}`)).join(' ')} = ${val}$.`],
          verify: () => terms.reduce((s, t) => s + t[2] * intRoot(t[0], Math.pow(t[1], t[0])), 0) === val,
        };
      },
    },

    /* 7) تبسيط جذر فيه متغير (x > 0) */
    {
      id: 'variable-radical', make() {
        const n = U.pick([2, 3, 4]), c = U.int(2, 5), m = U.int(1, 3), r = `${Math.pow(c, n)}x^{${m * n}}`;
        const xm = k => (k === 1 ? 'x' : `x^{${k}}`), good = `${c}${xm(m)}`;
        const cands = [`${c}${xm(m * n)}`, `${Math.pow(c, n)}${xm(m)}`, `${c}${xm(m + n)}`, `${c * n}${xm(m)}`];
        return {
          stem: `بسّط $${rad(n, r)}$ علمًا بأن $x > 0$.`,
          correct: `$${good}$`, wrong: U.uniq(cands.filter(t => t !== good)).map(t => `$${t}$`),
          solution: [`نأخذ الجذر النوني لكل عامل: $${rad(n, Math.pow(c, n))} = ${c}$.`, `$${rad(n, `x^{${m * n}}`)} = x^{${m * n} \\div ${n}} = x^{${m}}$ (نقسم الأس على الدليل).`, `الناتج $${good}$.`],
          verify: () => [1, 2, 3].every(x => Math.abs(Math.pow(Math.pow(c, n) * Math.pow(x, m * n), 1 / n) - c * Math.pow(x, m)) < 1e-6),
        };
      },
    },

    /* 8) حل معادلة جذر بسيطة */
    {
      id: 'solve-root', make() {
        const n = U.pick([3, 4, 5]), odd = n % 2 === 1, b = U.int(2, 4), v = odd ? U.pick([-1, 1]) * b : b, r = Math.pow(v, n);
        return {
          stem: `أوجد قيمة $x$ إذا كان $\\sqrt[${n}]{x} = ${v}$.`,
          correct: `${r}`, wrong: U.uniq([v * n, -r, v + n, Math.pow(v, n - 1), r + 1].filter(t => t !== r)).map(String).slice(0, 5),
          solution: [`نرفع الطرفين إلى القوة $${n}$: $x = (${v})^${n}$.`, `$x = ${r}$.`],
          verify: () => intRoot(n, r) === v,
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
