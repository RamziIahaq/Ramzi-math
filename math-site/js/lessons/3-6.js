/* =====================================================================
   lessons/3-6.js — مولّد أسئلة الدرس 3-6: حل معادلات كثيرات الحدود
   ---------------------------------------------------------------------
   يغطي: التحليل بإخراج العامل المشترك، التحليل بالتجميع، الصيغة التربيعية
   (x⁴ ← x²)، مجموع وفرق المكعبين، الصورة المحلّلة، اختيار الحل، وعدد الحلول.
   التحقق المستقل: نعوّض كل حل في المعادلة الأصلية بحساب مباشر بالقوى.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, P = U.poly;
  const direct = (c, x) => c.reduce((s, k, i) => s + k * Math.pow(x, c.length - 1 - i), 0);
  const S = arr => U.sortedSet(arr);
  const setsOf = (good, list) => U.uniq(list.map(S).filter(t => t !== good)).map(t => `$${t}$`);
  const lin = r => U.lin(1, -r);                              // x - r
  const fac = (r, m) => (r === 0 ? 'x' : `(${lin(r)})`) + (m > 1 ? `^${m}` : '');

  const TRUE_ST = [
    ['لحل معادلة مكتوبة على صورة حاصل ضرب عوامل يساوي صفرًا نساوي كل عامل بالصفر.', 'هذه خاصية الضرب الصفري.'],
    ['نبدأ تحليل كثيرة الحدود بإخراج العامل المشترك الأكبر إن وُجد.', 'يبسّط ذلك المعادلة قبل أي طريقة أخرى.'],
    ['المعادلة $x^4 - 5x^2 + 4 = 0$ على الصورة التربيعية بالنسبة إلى $x^2$.', 'نفرض $u = x^2$ فتصير $u^2 - 5u + 4 = 0$.'],
    ['$a^3 + b^3 = (a + b)(a^2 - ab + b^2)$.', 'هذه صيغة مجموع مكعبين.'],
    ['لا نقسم طرفي المعادلة على عامل يحتوي المتغير لأننا قد نفقد حلًّا.', 'مثل القسمة على $x$ التي تُضيّع الحل $x = 0$.'],
    ['للمعادلة $x^3 - 8 = 0$ حل حقيقي واحد.', 'الحل الحقيقي $x = 2$ والحلان الآخران مركبان.'],
  ];
  const FALSE_ST = [
    ['في المعادلة $x^2(x - 3) = 0$ الحل الوحيد هو $3$.', 'الحلان $x = 0$ (مكرر) و $x = 3$.'],
    ['$a^3 + b^3 = (a + b)(a^2 + ab + b^2)$.', 'الصحيح $(a + b)(a^2 - ab + b^2)$.'],
    ['للمعادلة $x^3 - 8 = 0$ ثلاثة حلول حقيقية مختلفة.', 'لها حل حقيقي واحد فقط.'],
    ['$a^3 - b^3 = (a - b)(a^2 - ab + b^2)$.', 'الصحيح $(a - b)(a^2 + ab + b^2)$.'],
    ['لحل $x(x - 2) = 0$ يكفي حل $x - 2 = 0$ فقط.', 'يجب أيضًا $x = 0$.'],
    ['للمعادلة $x^4 = 16$ حل حقيقي واحد.', 'لها حلان حقيقيان $x = \\pm 2$ (وحلان مركبان).'],
  ];

  E.register('3-6', [

    /* 1) إخراج العامل المشترك */
    {
      id: 'solve-gcf', make() {
        let r1, r2; do { r1 = U.nz(-6, 6); r2 = U.nz(-6, 6); } while (r1 === r2);
        const C = [1, -(r1 + r2), r1 * r2, 0], good = S([0, r1, r2]);
        return {
          stem: `حل المعادلة $${P(C)} = 0$.`,
          correct: `$${good}$`, wrong: setsOf(good, [[r1, r2], [0, -r1, -r2], [0, r1, -r2], [0, -r1, r2], [0, r1 + r2]]),
          solution: [`نُخرج العامل المشترك $x$: $x(${P(C.slice(0, 3))}) = 0$.`, `نحلل الثلاثية: $x(${lin(r1)})(${lin(r2)}) = 0$.`, `نساوي كل عامل بالصفر: $x = 0$ أو $x = ${r1}$ أو $x = ${r2}$.`],
          verify: () => [0, r1, r2].every(x => direct(C, x) === 0),
        };
      },
    },

    /* 2) صورة تربيعية */
    {
      id: 'quadratic-form', make() {
        let p, q; do { p = U.int(1, 6); q = U.int(1, 9); } while (p >= q);
        const C = [1, 0, -(p * p + q * q), 0, p * p * q * q], good = S([-q, -p, p, q]);
        return {
          stem: `حل المعادلة $${P(C)} = 0$.`,
          correct: `$${good}$`, wrong: setsOf(good, [[p, q], [p * p, q * q], [-p * p, -q * q, p * p, q * q], [-q, -p, p], [-p, p]]),
          solution: [`نفرض $u = x^2$ فتصير المعادلة $u^2 - ${p * p + q * q}u + ${p * p * q * q} = 0$.`, `نحلل: $(u - ${p * p})(u - ${q * q}) = 0$ ← $u = ${p * p}$ أو $u = ${q * q}$.`, `نعيد $x^2 = ${p * p}$ ← $x = \\pm ${p}$ و $x^2 = ${q * q}$ ← $x = \\pm ${q}$.`],
          verify: () => [-q, -p, p, q].every(x => direct(C, x) === 0),
        };
      },
    },

    /* 3) التحليل بالتجميع */
    {
      id: 'grouping', make() {
        let a, b; do { a = U.nz(-6, 6); b = U.int(2, 6); } while (Math.abs(a) === b);
        const C = [1, a, -b * b, -a * b * b], good = S([-a, -b, b]);
        return {
          stem: `حل المعادلة $${P(C)} = 0$ بالتحليل بالتجميع.`,
          correct: `$${good}$`, wrong: setsOf(good, [[a, b, -b], [-a, b], [a, -b], [-a, b * b], [-a, 0, b]]),
          solution: [`نجمع الحدين الأولين والحدين الأخيرين: $x^2(${U.lin(1, a)}) ${-b * b < 0 ? '-' : '+'} ${b * b}(${U.lin(1, a)}) = 0$.`, `نُخرج العامل المشترك: $(${U.lin(1, a)})(x^2 - ${b * b}) = 0$ ثم نحلل: $(${U.lin(1, a)})(x - ${b})(x + ${b}) = 0$.`, `الحلول: $x = ${-a}$ أو $x = ${b}$ أو $x = ${-b}$.`],
          verify: () => [-a, b, -b].every(x => direct(C, x) === 0),
        };
      },
    },

    /* 4) مجموع أو فرق مكعبين: الحل الحقيقي */
    {
      id: 'cubes', make() {
        const k = U.int(2, 9), diff = U.pick([true, false]), v = diff ? k : -k, C = [1, 0, 0, diff ? -(k ** 3) : k ** 3];
        const t = x => `$x = ${x}$`, good = t(v);
        return {
          stem: `ما الحل الحقيقي للمعادلة $${P(C)} = 0$ ؟`,
          correct: good, wrong: U.uniq([t(-v), t(`\\pm ${k}`), t(k * k * (diff ? 1 : -1)), t(k ** 3)].filter(x => x !== good)),
          solution: [diff ? `فرق مكعبين: $x^3 - ${k}^3 = (x - ${k})(x^2 + ${k}x + ${k * k})$.` : `مجموع مكعبين: $x^3 + ${k}^3 = (x + ${k})(x^2 - ${k}x + ${k * k})$.`, `العامل التربيعي مميزه $${k * k - 4 * k * k} < 0$ فلا يعطي حلولًا حقيقية.`, `الحل الحقيقي الوحيد: ${good}.`],
          verify: () => direct(C, v) === 0 && [-3, -2, -1, 1, 2, 3, 5].every(x => x === v || direct(C, x) !== 0),
        };
      },
    },

    /* 5) الصورة المحلّلة مع تكرار */
    {
      id: 'solve-factored', make() {
        const roots = U.sample([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], 3), ex = U.shuffle([1, 2, 1]);
        const txt = roots.map((r, i) => fac(r, ex[i])).join(''), good = S(roots);
        return {
          stem: `أوجد مجموعة حل المعادلة $${txt} = 0$.`,
          correct: `$${good}$`, wrong: setsOf(good, [roots.map(r => -r), roots.slice(0, 2), roots.map((r, i) => (i === 0 ? -r : r)), roots.concat([roots[0] + 1]), roots.map((r, i) => (i === 2 ? -r : r))]),
          solution: [`حسب خاصية الضرب الصفري نساوي كل عامل بالصفر.`, `${roots.map(r => `$${r === 0 ? 'x' : lin(r)} = 0$ ← $x = ${r}$`).join('، ')}.`, `العامل المكرر (المرفوع للقوة $2$) يعطي الحل نفسه مرة واحدة في المجموعة.`],
          verify: () => { const f = x => roots.reduce((s, r, i) => s * Math.pow(x - r, ex[i]), 1); return roots.every(r => f(r) === 0) && [-6, 6, 7].every(x => f(x) !== 0); },
        };
      },
    },

    /* 6) أي القيم حل للمعادلة؟ */
    {
      id: 'which-solution', make() {
        const roots = U.sample([-4, -3, -2, -1, 1, 2, 3, 4], 3), C = U.polyMul(U.polyMul([1, -roots[0]], [1, -roots[1]]), [1, -roots[2]]);
        const r = roots[0], pool = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].filter(v => !roots.includes(v) && direct(C, v) !== 0);
        const bad = U.sample(pool, 3);
        return {
          stem: `أي القيم الآتية حل للمعادلة $${P(C)} = 0$ ؟`,
          correct: `$x = ${r}$`, wrong: bad.map(v => `$x = ${v}$`),
          solution: [`القيمة حل إذا حققت المعادلة عند التعويض.`, `نعوّض $x = ${r}$: $${U.polyEval(C, r)}$ أي صفر ← حل.`, `أما القيم $${bad.join(',\\ ')}$ فتعطي نواتج: $${bad.map(v => U.polyEval(C, v)).join(',\\ ')}$ وكلها لا تساوي صفرًا.`],
          verify: () => direct(C, r) === 0 && bad.every(v => direct(C, v) !== 0),
        };
      },
    },

    /* 7) عدد الحلول الحقيقية المختلفة */
    {
      id: 'real-count', make() {
        const a = U.nz(-5, 5), b = U.nz(-5, 5), c = U.int(1, 9), roots = U.uniq([a, b].map(String)).length;
        const txt = `(${lin(a)})(${lin(b)})(x^2 + ${c})`;
        return {
          stem: `كم عدد الحلول الحقيقية المختلفة للمعادلة $${txt} = 0$ ؟`,
          correct: `${roots}`, wrong: U.uniq([0, 1, 2, 3, 4].filter(v => v !== roots)).map(String).slice(0, 4),
          solution: [`$x^2 + ${c} = 0$ ← $x^2 = -${c}$ ولا حل حقيقي له (الحلان مركبان).`, `$${lin(a)} = 0$ ← $x = ${a}$ ، و $${lin(b)} = 0$ ← $x = ${b}$${a === b ? ' (الحل نفسه)' : ''}.`, `عدد الحلول الحقيقية المختلفة $${roots}$.`],
          verify: () => { const f = x => (x - a) * (x - b) * (x * x + c); const cand = U.uniq([a, b].map(String)); return cand.every(v => f(Number(v)) === 0) && roots === cand.length; },
        };
      },
    },

    /* 8) مكعب العدد = مضاعف العدد */
    {
      id: 'cube-multiple', make() {
        const k = U.int(2, 12), good = S([-k, 0, k]);
        return {
          stem: `عدد حقيقي مكعبه يساوي $${k * k}$ أمثاله. أوجد جميع قيم هذا العدد.`,
          correct: `$${good}$`, wrong: setsOf(good, [[-k, k], [k, 0], [k * k], [-k * k, 0, k * k], [-k, 0]]),
          solution: [`نكتب المعادلة: $x^3 = ${k * k}x$ أي $x^3 - ${k * k}x = 0$.`, `لا نقسم على $x$ حتى لا نفقد الحل $0$؛ نُخرج العامل المشترك: $x(x^2 - ${k * k}) = 0$ ثم $x(x - ${k})(x + ${k}) = 0$.`, `القيم: $${good}$.`],
          verify: () => [-k, 0, k].every(x => x ** 3 === k * k * x),
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
