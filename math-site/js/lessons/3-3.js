/* =====================================================================
   lessons/3-3.js — مولّد أسئلة الدرس 3-3: العمليات على كثيرات الحدود
   ---------------------------------------------------------------------
   يغطي: جمع وطرح كثيرات الحدود، ضرب ذات حدين، ضرب ذات حدين في ثلاثية،
   المتطابقات (مربع ذات الحدين، الفرق بين مربعين، مكعب ذات الحدين)،
   درجة الناتج، ومسألة مساحة.
   التحقق المستقل: نقارن الناتج بحساب القيمة عند عدة نقاط من العبارة الأصلية مباشرة.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, P = U.poly;
  const XS = [-3, -2, -1, 0, 1, 2, 3, 4];
  const rp = (deg, lo, hi) => { const c = []; for (let i = 0; i <= deg; i++) c.push(i === 0 ? U.nz(lo, hi) : U.int(lo, hi)); return c; };
  const paren = c => `(${P(c)})`;
  const same = (f, g) => XS.every(x => f(x) === g(x));

  const TRUE_ST = [
    ['عند جمع كثيرات الحدود نجمع الحدود المتشابهة فقط.', 'الحدود المتشابهة هي التي لها المتغير نفسه والأس نفسه.'],
    ['درجة حاصل ضرب كثيرتي حدود تساوي مجموع درجتيهما.', 'عند الضرب تُجمع الأسس: $x^m \\cdot x^n = x^{m+n}$.'],
    ['$(x + a)^2 = x^2 + 2ax + a^2$.', 'نضرب $(x + a)(x + a)$ فيظهر الحد الأوسط $2ax$.'],
    ['$(x - a)(x + a) = x^2 - a^2$.', 'الحدان الأوسطان يلغي أحدهما الآخر.'],
    ['عند طرح كثيرة حدود نغيّر إشارة كل حد فيها ثم نجمع.', 'الطرح إضافة النظير الجمعي.'],
    ['قد تقل درجة مجموع كثيرتي حدود عن درجة كل منهما.', 'مثل $(x^2 + 1) + (-x^2 + 2) = 3$.'],
  ];
  const FALSE_ST = [
    ['$(x + a)^2 = x^2 + a^2$.', 'ينقص الحد الأوسط: $(x + a)^2 = x^2 + 2ax + a^2$.'],
    ['درجة حاصل ضرب كثيرتي حدود تساوي حاصل ضرب درجتيهما.', 'تساوي مجموع درجتيهما.'],
    ['$(x - a)(x + a) = x^2 + a^2$.', 'الصحيح $x^2 - a^2$.'],
    ['عند طرح كثيرة حدود نغيّر إشارة الحد الأول فقط.', 'نغيّر إشارة جميع الحدود.'],
    ['$(x + a)^3 = x^3 + a^3$.', '$(x + a)^3 = x^3 + 3ax^2 + 3a^2x + a^3$.'],
    ['يمكن جمع الحدين $3x^2$ و $4x$ في حد واحد.', 'ليسا متشابهين لاختلاف الأس.'],
  ];

  E.register('3-3', [

    /* 1) جمع */
    {
      id: 'poly-add', make() {
        const A = rp(U.int(2, 3), -6, 6), B = rp(U.int(2, 3), -6, 6), R = U.polyAdd(A, B);
        const o = U.polyOpts(R, [U.polySub(A, B)]);
        return {
          stem: `بسّط: $${paren(A)} + ${paren(B)}$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نجمع الحدود المتشابهة (التي لها الأس نفسه).`, `$${paren(A)} + ${paren(B)} = ${P(R)}$.`],
          verify: () => same(x => U.polyEval(R, x), x => U.polyEval(A, x) + U.polyEval(B, x)),
        };
      },
    },

    /* 2) طرح */
    {
      id: 'poly-sub', make() {
        const A = rp(U.int(2, 3), -6, 6), B = rp(U.int(2, 3), -6, 6), R = U.polySub(A, B);
        const keepSign = U.polyAdd(A, U.polyScale(1, B).map((v, i, arr) => (i === 0 ? -v : v)));
        const o = U.polyOpts(R, [U.polySub(B, A), U.polyAdd(A, B), keepSign]);
        return {
          stem: `بسّط: $${paren(A)} - ${paren(B)}$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نغيّر إشارة كل حد في الكثيرة التي بعد إشارة الطرح: $-${paren(B)} = ${P(U.polyScale(-1, B))}$.`, `ثم نجمع الحدود المتشابهة: $${P(R)}$.`],
          verify: () => same(x => U.polyEval(R, x), x => U.polyEval(A, x) - U.polyEval(B, x)),
        };
      },
    },

    /* 3) ضرب ذات حدين */
    {
      id: 'binomial-mul', make() {
        const a = U.nz(-3, 3), b = U.nz(-6, 6), c = U.nz(-3, 3), d = U.nz(-6, 6), R = U.polyMul([a, b], [c, d]);
        const o = U.polyOpts(R, [[a * c, 0, b * d], [a * c, a * d - b * c, b * d], [a * c, a * d + b * c, -b * d], [a * c, a * d + b, b * d]]);
        return {
          stem: `أوجد ناتج الضرب: $(${U.lin(a, b)})(${U.lin(c, d)})$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نضرب كل حد في الأول بكل حد في الثاني (FOIL):`, `$= ${U.expr([[a * c, 'x^2'], [a * d, 'x'], [b * c, 'x'], [b * d, '']])}$.`, `نجمع الحدين الأوسطين: $${P(R)}$.`],
          verify: () => same(x => U.polyEval(R, x), x => (a * x + b) * (c * x + d)),
        };
      },
    },

    /* 4) ذات حدين × ثلاثية */
    {
      id: 'binomial-trinomial', make() {
        const a = U.nz(-5, 5), T = [1, U.nz(-5, 5), U.nz(-6, 6)], R = U.polyMul([1, a], T);
        const o = U.polyOpts(R, [[1, T[1] + a, T[2] + a * T[1], 0].slice(0, 3).concat([a * T[2]]), [1, T[1], T[2], a * T[2]], U.polyMul([1, -a], T)]);
        return {
          stem: `أوجد ناتج الضرب: $(${U.lin(1, a)})(${P(T)})$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نوزّع $x$ ثم $${a}$ على كل حد من الثلاثية: $x(${P(T)}) ${a < 0 ? '-' : '+'} ${Math.abs(a)}(${P(T)})$.`, `$= ${P(U.polyMul([1, 0], T))} + (${P(U.polyScale(a, T))})$.`, `نجمع الحدود المتشابهة: $${P(R)}$.`],
          verify: () => same(x => U.polyEval(R, x), x => (x + a) * (x * x + T[1] * x + T[2])),
        };
      },
    },

    /* 5) متطابقات */
    {
      id: 'special-products', make() {
        const a = U.int(2, 9), kind = U.pick(['sq+', 'sq-', 'diff']), k = U.pick([1, 1, 2, 3]);
        let R, stem, why, fn;
        if (kind === 'diff') { R = [k * k, 0, -a * a]; stem = `(${U.lin(k, a)})(${U.lin(k, -a)})`; why = 'الفرق بين مربعين: $(p + q)(p - q) = p^2 - q^2$.'; fn = x => (k * x + a) * (k * x - a); }
        else { const s = kind === 'sq+' ? a : -a; R = [k * k, 2 * k * s, s * s]; stem = `(${U.lin(k, s)})^2`; why = 'مربع ذات الحدين: $(p \\pm q)^2 = p^2 \\pm 2pq + q^2$.'; fn = x => (k * x + s) * (k * x + s); }
        const extras = kind === 'diff' ? [[k * k, 0, a * a], [k * k, -a * a, 0].slice(0, 3)] : [[k * k, 0, R[2]], [k * k, -R[1], R[2]], [k * k, R[1], -R[2]], [k * k, k * (kind === 'sq+' ? a : -a), R[2]]];
        const o = U.polyOpts(R, extras);
        return {
          stem: `أوجد ناتج: $${stem}$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [why, `$${stem} = ${P(R)}$.`],
          verify: () => same(x => U.polyEval(R, x), fn),
        };
      },
    },

    /* 6) درجة الناتج */
    {
      id: 'degree', make() {
        const A = rp(U.int(1, 4), -5, 5), B = rp(U.int(1, 4), -5, 5), prod = U.pick([true, false]);
        if (!prod && A.length === B.length) return this.make();
        const m = A.length - 1, n = B.length - 1, val = prod ? m + n : Math.max(m, n);
        return {
          stem: `إذا كانت درجة $A(x)$ هي $${m}$ ودرجة $B(x)$ هي $${n}$ ، فما درجة ${prod ? 'حاصل الضرب $A(x) \\cdot B(x)$' : 'المجموع $A(x) + B(x)$'} ؟`,
          correct: `${val}`, wrong: U.uniq([m * n, m + n, Math.max(m, n), Math.min(m, n), Math.abs(m - n), m + n + 1].filter(v => v !== val && v >= 0)).map(String).slice(0, 5),
          solution: prod ? [`عند الضرب تُجمع الأسس، فتكون الدرجة مجموع الدرجتين.`, `$${m} + ${n} = ${val}$.`] : [`عند الجمع تبقى الدرجة الأكبر لأن درجتيهما مختلفتان فلا يلغي أحدهما الآخر.`, `$\\max(${m}, ${n}) = ${val}$.`],
          verify: () => { const R = prod ? U.polyMul(A, B) : U.polyAdd(A, B); return R.length - 1 === val; },
        };
      },
    },

    /* 7) توزيع وتبسيط: a(P) ± b(Q) */
    {
      id: 'distribute', make() {
        const A = rp(2, -5, 5), B = rp(2, -5, 5), k = U.pick([2, 3, -2, 4]), m = U.pick([2, 3, -1]);
        const R = U.polyAdd(U.polyScale(k, A), U.polyScale(m, B));
        const o = U.polyOpts(R, [U.polyAdd(A, B), U.polyAdd(U.polyScale(k, A), B), U.polySub(U.polyScale(k, A), U.polyScale(m, B))]);
        return {
          stem: `بسّط: $${k}${paren(A)} ${m < 0 ? '-' : '+'} ${Math.abs(m) === 1 ? '' : Math.abs(m)}${paren(B)}$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نوزّع كل عدد خارجي على جميع حدود القوس الذي يليه (مع الانتباه للإشارة).`, `$${k}${paren(A)} = ${P(U.polyScale(k, A))}$ و $${m}${paren(B)} = ${P(U.polyScale(m, B))}$.`, `بعد جمع الحدود المتشابهة: $${P(R)}$.`],
          verify: () => same(x => U.polyEval(R, x), x => k * U.polyEval(A, x) + m * U.polyEval(B, x)),
        };
      },
    },

    /* 8) مكعب ذات حدين */
    {
      id: 'cube-binomial', make() {
        const a = U.nz(-7, 7), R = [1, 3 * a, 3 * a * a, a * a * a];
        const o = U.polyOpts(R, [[1, a, a * a, a * a * a], [1, 0, 0, a * a * a], [1, -3 * a, 3 * a * a, a * a * a], [1, 3 * a, 3 * a, a * a * a]]);
        return {
          stem: `أوجد ناتج: $(${U.lin(1, a)})^3$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`$(x + a)^3 = x^3 + 3ax^2 + 3a^2x + a^3$ حيث $a = ${a}$.`, `$3a = ${3 * a}$ ، $3a^2 = ${3 * a * a}$ ، $a^3 = ${a * a * a}$.`, `الناتج $${P(R)}$.`],
          verify: () => same(x => U.polyEval(R, x), x => (x + a) * (x + a) * (x + a)),
        };
      },
    },

    /* 9) مسألة مساحة */
    {
      id: 'area-word', make() {
        const a = U.int(1, 9), b = U.int(1, 9), R = [1, a + b, a * b];
        const o = U.polyOpts(R, [[1, a * b, a + b], [1, 0, a * b], [1, a + b, a + b], [2, a + b, a * b]]);
        return {
          stem: `مستطيل طوله $(x + ${a})$ وحدة وعرضه $(x + ${b})$ وحدة. اكتب كثيرة الحدود التي تمثل مساحته.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`المساحة = الطول $\\times$ العرض $= (x + ${a})(x + ${b})$.`, `$= ${U.expr([[1, 'x^2'], [b, 'x'], [a, 'x'], [a * b, '']])}$.`, `$= ${P(R)}$ وحدة مربعة.`],
          verify: () => same(x => U.polyEval(R, x), x => (x + a) * (x + b)),
        };
      },
    },

    /* 10) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 11) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
