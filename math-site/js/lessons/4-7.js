/* =====================================================================
   lessons/4-7.js — مولّد أسئلة الدرس 4-7: حل المعادلات والمتباينات الجذرية
   ---------------------------------------------------------------------
   يغطي: معادلة جذر تربيعي وتكعيبي، عزل الجذر، الحلول الدخيلة، معادلة بجذرين،
   معادلة بأس كسري، متباينة جذر تربيعي بمعامل، ومسألة لفظية.
   التحقق المستقل: نعوّض كل حل في المعادلة (أو المتباينة) الأصلية بـ Math.sqrt / Math.cbrt.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, S = Math.sqrt;
  const lin = (a, b) => U.lin(a, b);
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const set = arr => (arr.length ? U.sortedSet(arr) : '\\varnothing');
  const t = s => `$${s}$`;
  const setOpts = (good, list) => U.uniq(list.map(set).filter(x => x !== good)).map(t);
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b));

  const TRUE_ST = [
    ['عند حل معادلة جذرية يجب التحقق من الحلول بالتعويض في المعادلة الأصلية.', 'لأن التربيع قد يُدخل حلولًا لا تحقق المعادلة.'],
    ['تربيع طرفي المعادلة قد ينتج عنه حلول دخيلة.', 'مثل $x = -2$ من $x^2 = 4$ مع $x = 2$ فقط في الأصل.'],
    ['نعزل الجذر في أحد طرفي المعادلة قبل تربيع الطرفين.', 'حتى لا يبقى جذر بعد التربيع.'],
    ['المعادلة $\\sqrt{x} = -3$ ليس لها حل حقيقي.', 'الجذر التربيعي الرئيس لا يكون سالبًا.'],
    ['لحل $\\sqrt{f(x)} \\le c$ مع $c \\ge 0$ نشترط أيضًا $f(x) \\ge 0$.', 'يجب أن يكون المقدار تحت الجذر غير سالب.'],
    ['عند رفع طرفي معادلة جذر تكعيبي إلى القوة $3$ لا ينتج حلول دخيلة.', 'الدالة $x^3$ واحد لواحد على الأعداد الحقيقية.'],
  ];
  const FALSE_ST = [
    ['كل حل لمعادلة ما بعد تربيع الطرفين هو حل للمعادلة الجذرية الأصلية.', 'قد يوجد حل دخيل.'],
    ['لا حاجة للتحقق من الحلول بعد حل معادلة جذرية.', 'التحقق ضروري لاستبعاد الحلول الدخيلة.'],
    ['المعادلة $\\sqrt{x} = -3$ لها الحل $x = 9$.', '$\\sqrt{9} = 3 \\neq -3$.'],
    ['عند تربيع $\\sqrt{x} + 2 = 5$ نربّع كل حد على حدة.', 'نعزل الجذر أولًا ثم نربّع الطرفين كاملين.'],
    ['حل المتباينة $\\sqrt{x - 1} \\le 2$ هو $x \\le 5$ فقط.', 'يجب أن يكون $x \\ge 1$ أيضًا ← $1 \\le x \\le 5$.'],
    ['يمكن أن تكون قيمة الجذر التربيعي الرئيس لعدد حقيقي سالبة.', 'الجذر التربيعي الرئيس غير سالب دائمًا.'],
  ];

  E.register('4-7', [

    /* 1) معادلة جذر تربيعي */
    {
      id: 'solve-sqrt', make() {
        const a = U.pick([1, 2, 3, 4, -1, -2]), x0 = U.nz(-6, 8), c = U.int(1, 7), b = c * c - a * x0;
        return {
          stem: `حل المعادلة $\\sqrt{${lin(a, b)}} = ${c}$.`,
          correct: `$x = ${x0}$`, wrong: U.uniq(U.near(x0, [-x0, (c - b) / a, c * c / a]).filter(v => v !== x0 && Number.isInteger(v))).map(v => `$x = ${v}$`).slice(0, 5),
          solution: [`نربّع الطرفين: $${lin(a, b)} = ${c * c}$.`, `$${U.expr([[a, 'x']])} = ${c * c - b}$ ، إذن $x = ${x0}$.`, `تحقق: $\\sqrt{${a * x0 + b}} = ${c}$ ✓.`],
          verify: () => near(S(a * x0 + b), c),
        };
      },
    },

    /* 2) معادلة جذر تكعيبي */
    {
      id: 'solve-cuberoot', make() {
        const a = U.pick([1, 2, 3, -1, -2]), x0 = U.nz(-5, 6), c = U.nz(-3, 3), b = c ** 3 - a * x0;
        return {
          stem: `حل المعادلة $\\sqrt[3]{${lin(a, b)}} = ${c}$.`,
          correct: `$x = ${x0}$`, wrong: U.uniq(U.near(x0, [-x0, (c - b) / a, c * c * c / a]).filter(v => v !== x0 && Number.isInteger(v))).map(v => `$x = ${v}$`).slice(0, 5),
          solution: [`نرفع الطرفين إلى القوة $3$: $${lin(a, b)} = ${c ** 3}$.`, `$${U.expr([[a, 'x']])} = ${c ** 3 - b}$ ، إذن $x = ${x0}$.`, `تحقق: $\\sqrt[3]{${a * x0 + b}} = ${c}$ ✓.`],
          verify: () => near(Math.cbrt(a * x0 + b), c),
        };
      },
    },

    /* 3) عزل الجذر */
    {
      id: 'isolate-radical', make() {
        const a = U.int(-4, 9), q = U.int(4, 12), p = U.int(1, q - 1) * U.pick([1, -1]), s = q - p;
        if (s <= 0) return this.make();
        const x0 = s * s - a;
        return {
          stem: `حل المعادلة $\\sqrt{${lin(1, a)}} ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${q}$.`,
          correct: `$x = ${x0}$`, wrong: U.uniq(U.near(x0, [q * q - a, (q + p) ** 2 - a, s - a, -x0]).filter(v => v !== x0 && Number.isInteger(v))).map(v => `$x = ${v}$`).slice(0, 5),
          solution: [`نعزل الجذر: $\\sqrt{${lin(1, a)}} = ${q} ${p < 0 ? '+' : '-'} ${Math.abs(p)} = ${s}$.`, `نربّع الطرفين: $${lin(1, a)} = ${s * s}$ ← $x = ${x0}$.`, `تحقق: $\\sqrt{${x0 + a}} ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${s} ${p < 0 ? '-' : '+'} ${Math.abs(p)} = ${q}$ ✓.`],
          verify: () => near(S(x0 + a) + p, q),
        };
      },
    },

    /* 4) حل دخيل */
    {
      id: 'extraneous', make() {
        const m = U.int(-3, 3), r = m + U.int(2, 6), e = 2 * m + 1 - r, k = m * m - r * e;
        const good = set([r]);
        return {
          stem: `حل المعادلة $\\sqrt{${lin(1, k)}} = ${lin(1, -m)}$ ثم استبعد الحلول الدخيلة.`,
          correct: t(good), wrong: setOpts(good, [[e], [r, e], [], [-r]]),
          solution: [`نربّع الطرفين: $${lin(1, k)} = (${lin(1, -m)})^2$ ← $${U.poly([1, -(2 * m + 1), m * m - k])} = 0$ (بعد النقل).`, `نحلها فنجد $x = ${r}$ أو $x = ${e}$.`, `نتحقق: عند $x = ${r}$ يكون الطرف الأيمن $${r - m} \\ge 0$ ويتحقق التساوي ✓. وعند $x = ${e}$ يكون الطرف الأيمن $${e - m} < 0$ بينما الجذر غير سالب ✗ فهو حل دخيل.`, `مجموعة الحل $${good}$.`],
          verify: () => near(S(r + k), r - m) && !near(S(e + k), e - m),
        };
      },
    },

    /* 5) متباينة جذر تربيعي بمعامل */
    {
      id: 'sqrt-ineq-solve', make() {
        const a = U.pick([1, 2, 4]), L = U.int(-5, 5), c = a === 1 ? U.int(1, 6) : 2 * U.int(1, 3), b = -a * L, top = L + (c * c) / a;
        const op = U.pick(['\\le', '<', '\\ge', '>']), le = op === '\\le' || op === '<';
        const good = le ? `${L} \\le x ${op === '<' ? '<' : '\\le'} ${top}` : `x ${op} ${top}`;
        const cands = le ? [`x ${op} ${top}`, `${L} \\le x ${op === '<' ? '\\le' : '<'} ${top}`, `${L} \\le x \\le ${L + c}`, `x \\ge ${L}`] : [`x ${op === '>' ? '\\ge' : '>'} ${top}`, `x ${op} ${L + c}`, `x ${op} ${L}`, `${L} \\le x \\le ${top}`];
        const holds = x => { const v = a * x + b; if (v < 0) return false; return op === '\\le' ? S(v) <= c : op === '<' ? S(v) < c : op === '\\ge' ? S(v) >= c : S(v) > c; };
        const inSol = x => (le ? x >= L && (op === '<' ? x < top : x <= top) : (op === '>' ? x > top : x >= top));
        return {
          stem: `حل المتباينة $\\sqrt{${lin(a, b)}} ${op} ${c}$.`,
          correct: t(good), wrong: U.uniq(cands.filter(x => x !== good)).map(t),
          solution: le ? [`شرط المجال: $${lin(a, b)} \\ge 0$ ← $x \\ge ${L}$.`, `نربّع الطرفين (كلاهما غير سالب): $${lin(a, b)} ${op} ${c * c}$ ← $x ${op} ${top}$.`, `نجمع الشرطين: $${good}$.`] : [`شرط المجال: $x \\ge ${L}$.`, `نربّع الطرفين: $${lin(a, b)} ${op} ${c * c}$ ← $x ${op} ${top}$.`, `وهو يحقق شرط المجال أيضًا فالحل $${good}$.`],
          verify: () => { for (let x = L - 4; x <= top + 6; x += 0.5) if (holds(x) !== inSol(x)) return false; return true; },
        };
      },
    },

    /* 6) معادلة بجذرين */
    {
      id: 'two-radicals', make() {
        const a = U.int(1, 5), b = U.int(1, 5), x0 = a + b;
        return {
          stem: `حل المعادلة $\\sqrt{${lin(1, a)}} = \\sqrt{${lin(2, -b)}}$.`,
          correct: `$x = ${x0}$`, wrong: U.uniq([a - b, b - a, -x0, 2 * a + b, a * b].filter(v => v !== x0)).map(v => `$x = ${v}$`).slice(0, 5),
          solution: [`نربّع الطرفين: $${lin(1, a)} = ${lin(2, -b)}$.`, `$${a + b} = x$ ، إذن $x = ${x0}$.`, `تحقق: $\\sqrt{${x0 + a}} = \\sqrt{${2 * x0 - b}}$ ✓ (القيمتان تحت الجذرين متساويتان وموجبتان).`],
          verify: () => near(S(x0 + a), S(2 * x0 - b)) && x0 + a > 0,
        };
      },
    },

    /* 7) معادلة بأس كسري */
    {
      id: 'fractional-exp-eq', make() {
        const kind = U.pick(['1/2', '3/2', '2/3', '1/3']);
        let c, sols, expTex, rhs;
        if (kind === '1/2') { c = U.int(2, 9); sols = [c * c]; expTex = '\\frac{1}{2}'; rhs = c; }
        else if (kind === '3/2') { c = U.int(2, 4); sols = [c * c]; expTex = '\\frac{3}{2}'; rhs = c ** 3; }
        else if (kind === '2/3') { c = U.int(2, 3); sols = [-(c ** 3), c ** 3]; expTex = '\\frac{2}{3}'; rhs = c * c; }
        else { c = U.int(2, 4); sols = [c ** 3]; expTex = '\\frac{1}{3}'; rhs = c; }
        const good = set(sols), [kn, kd] = kind.split('/'), inv = kn === '1' ? kd : `\\frac{${kd}}{${kn}}`;
        const cands = [[c], [c * c], [c ** 3], [-c, c], [rhs], sols.map(v => -v)];
        const holds = x => { const p = kind === '1/2' ? 0.5 : kind === '3/2' ? 1.5 : kind === '2/3' ? 2 / 3 : 1 / 3; return near(Math.pow(Math.abs(x), p) * (kind === '1/3' ? Math.sign(x) : 1), rhs) && (kind === '1/2' || kind === '3/2' ? x >= 0 : true); };
        return {
          stem: `حل المعادلة $x^{${expTex}} = ${rhs}$.`,
          correct: t(good), wrong: setOpts(good, cands),
          solution: kind === '2/3' ? [`نرفع الطرفين إلى القوة $\\frac{3}{2}$ (مقلوب الأس): $|x| = ${rhs}^{3/2} = ${c ** 3}$ لأن بسط الأس زوجي.`, `إذن $x = \\pm ${c ** 3}$.`, `تحقق: $(${c ** 3})^{2/3} = ${rhs}$ و $(-${c ** 3})^{2/3} = ${rhs}$ ✓.`] : [`نرفع الطرفين إلى القوة $${inv}$ (مقلوب الأس) فيبقى $x$ وحده.`, `$x = ${rhs}^{${inv}} = ${sols[0]}$.`, `تحقق: $${sols[0]}^{${kind}} = ${rhs}$ ✓.`],
          verify: () => sols.every(holds) && [1, 4, 8, 27].filter(v => !sols.includes(v)).every(v => !holds(v)),
        };
      },
    },

    /* 8) مسألة لفظية */
    {
      id: 'word-sqrt', make() {
        const a = U.pick([2, 3, 4, 5]), x0 = U.nz(-4, 9), c = U.int(2, 8), b = c * c - a * x0;
        return {
          stem: `ضُرب عدد في $${a}$ ثم ${b < 0 ? `طُرح من الناتج $${-b}$` : `أُضيف إلى الناتج $${b}$`} فكان الجذر التربيعي للنتيجة يساوي $${c}$. ما هذا العدد؟`,
          correct: `${x0}`, wrong: U.uniq(U.near(x0, [-x0, (c - b) / a, c * c / a]).filter(v => v !== x0 && Number.isInteger(v))).map(String).slice(0, 5),
          solution: [`نفرض العدد $x$: $\\sqrt{${lin(a, b)}} = ${c}$.`, `نربّع الطرفين: $${lin(a, b)} = ${c * c}$ ← $${U.expr([[a, 'x']])} = ${c * c - b}$.`, `$x = ${x0}$.`],
          verify: () => near(S(a * x0 + b), c),
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
