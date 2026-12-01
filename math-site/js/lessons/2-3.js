/* =====================================================================
   lessons/2-3.js — مولّد أسئلة الدرس 2-3: ضرب المصفوفات
   ---------------------------------------------------------------------
   يغطي: متى يكون الضرب معرّفًا ورتبة الناتج، عنصر واحد من حاصل الضرب،
   ضرب مصفوفتين، ضرب مصفوفات غير مربعة، مصفوفة الوحدة، مجهول داخل
   حاصل ضرب، ومسألة حياتية (سعر × كمية).
   كل الإجابات تُحسب بـ U.matMul ويُتحقق منها بحلقات مستقلة داخل verify.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, M = U.mat;
  const ord = (r, c) => `${r} \\times ${c}`;

  // عنصر (i,j) من حاصل الضرب كنص: a\cdot b + a\cdot b
  const entryExpr = (A, B, i, j) => A[i].map((v, k) => `${U.p(v)} \\cdot ${U.p(B[k][j])}`).join(' + ');
  const entryVal = (A, B, i, j) => { let s = 0; for (let k = 0; k < A[i].length; k++) s += A[i][k] * B[k][j]; return s; };
  // مصفوفة نصية لكل عناصر الضرب
  const prodExprMat = (A, B) => A.map((_, i) => B[0].map((__, j) => entryExpr(A, B, i, j)));
  // تحقق مستقل من حاصل ضرب
  const checkProd = (A, B, C) => { for (let i = 0; i < A.length; i++) for (let j = 0; j < B[0].length; j++) if (entryVal(A, B, i, j) !== C[i][j]) return false; return C.length === A.length && C[0].length === B[0].length; };
  const hadamard = (A, B) => A.map((row, i) => row.map((v, j) => v * B[i][j]));

  const TRUE_ST = [
    ['يمكن ضرب المصفوفة $A$ في المصفوفة $B$ إذا كان عدد أعمدة $A$ يساوي عدد صفوف $B$.', 'هذا هو شرط تعريف الضرب.'],
    ['إذا كانت رتبة $A$ هي $2 \\times 3$ ورتبة $B$ هي $3 \\times 4$ فرتبة $AB$ هي $2 \\times 4$.', 'رتبة الناتج = (صفوف الأولى) × (أعمدة الثانية).'],
    ['ضرب المصفوفات ليس إبداليًا بوجه عام: قد يكون $AB \\neq BA$.', 'يمكن أن يختلف الناتجان بل قد لا يكون أحدهما معرّفًا.'],
    ['حاصل ضرب أي مصفوفة مربعة في مصفوفة الوحدة من رتبتها يساوي المصفوفة نفسها.', 'لأن مصفوفة الوحدة هي المحايد الضربي: $AI = IA = A$.'],
    ['عنصر الصف $i$ والعمود $j$ في $AB$ ينتج من ضرب الصف $i$ في $A$ بالعمود $j$ في $B$.', 'نضرب العناصر المتناظرة ونجمع النواتج.'],
    ['حاصل ضرب مصفوفة صف رتبتها $1 \\times 3$ في مصفوفة عمود رتبتها $3 \\times 1$ هو مصفوفة رتبتها $1 \\times 1$.', 'رتبة الناتج $1 \\times 1$.'],
  ];
  const FALSE_ST = [
    ['يمكن ضرب أي مصفوفتين مهما كانت رتبتاهما.', 'يشترط أن يساوي عدد أعمدة الأولى عدد صفوف الثانية.'],
    ['إذا كانت رتبة $A$ هي $2 \\times 3$ ورتبة $B$ هي $3 \\times 4$ فرتبة $AB$ هي $3 \\times 3$.', 'رتبة الناتج $2 \\times 4$.'],
    ['ضرب المصفوفات إبدالي دائمًا: $AB = BA$.', 'لا؛ قد يختلف الناتجان، وقد لا يكون أحدهما معرّفًا.'],
    ['نضرب المصفوفتين بضرب العناصر المتناظرة فقط.', 'نضرب الصف في العمود ونجمع النواتج، وليس عنصرًا بعنصر.'],
    ['إذا كان $AB$ معرّفًا فإن $BA$ معرّف دائمًا.', 'قد تكون رتبة $A$ هي $2 \\times 3$ و $B$ هي $3 \\times 4$ فيكون $AB$ معرّفًا و $BA$ غير معرّف.'],
    ['حاصل ضرب مصفوفة في مصفوفة الوحدة هو المصفوفة الصفرية.', 'الناتج هو المصفوفة نفسها $AI = A$.'],
  ];

  E.register('2-3', [

    /* 1) رتبة حاصل الضرب */
    {
      id: 'result-order', make() {
        const r1 = U.int(1, 4), n = U.int(2, 4), c2 = U.int(1, 4);
        if (r1 === 1 && c2 === 1 && U.pick([true, false])) return this.make();
        const want = ord(r1, c2);
        const wrong = U.uniq([ord(c2, r1), ord(r1, n), ord(n, c2), ord(n, n), ord(r1, r1), ord(c2, c2)].filter(t => t !== want)).map(t => `$${t}$`);
        return {
          stem: `إذا كانت رتبة $A$ هي $${ord(r1, n)}$ ورتبة $B$ هي $${ord(n, c2)}$ ، فما رتبة $AB$ ؟`,
          correct: `$${want}$`, wrong,
          solution: [`عدد أعمدة $A$ ($${n}$) يساوي عدد صفوف $B$ ($${n}$) فالضرب معرّف.`, `رتبة الناتج = (عدد صفوف $A$) × (عدد أعمدة $B$) أي $${want}$.`],
          verify: () => { const A = U.matRand(r1, n, 0, 1), B = U.matRand(n, c2, 0, 1), C = U.matMul(A, B); return C.length === r1 && C[0].length === c2; },
        };
      },
    },

    /* 2) هل AB و BA معرّفان؟ */
    {
      id: 'defined', make() {
        const wantAB = U.pick([true, false]), wantBA = U.pick([true, false]);
        let r1, c1, r2, c2, guard = 0;
        do { r1 = U.int(2, 4); c1 = U.int(2, 4); r2 = U.int(2, 4); c2 = U.int(2, 4); guard++; }
        while (((c1 === r2) !== wantAB || (c2 === r1) !== wantBA) && guard < 500);
        const names = { both: '$AB$ و $BA$ معًا', ab: '$AB$ فقط', ba: '$BA$ فقط', none: 'لا $AB$ ولا $BA$' };
        const kind = wantAB && wantBA ? 'both' : wantAB ? 'ab' : wantBA ? 'ba' : 'none';
        const why = [`$AB$ ${c1 === r2 ? 'معرّف' : 'غير معرّف'}: أعمدة $A$ = $${c1}$ وصفوف $B$ = $${r2}$ ${c1 === r2 ? 'متساويان' : 'غير متساويين'}.`, `$BA$ ${c2 === r1 ? 'معرّف' : 'غير معرّف'}: أعمدة $B$ = $${c2}$ وصفوف $A$ = $${r1}$ ${c2 === r1 ? 'متساويان' : 'غير متساويين'}.`];
        return {
          stem: `إذا كانت رتبة $A$ هي $${ord(r1, c1)}$ ورتبة $B$ هي $${ord(r2, c2)}$ ، فأي مما يأتي معرّف؟`,
          correct: names[kind], wrong: Object.keys(names).filter(k => k !== kind).map(k => names[k]),
          solution: ['يكون الضرب $XY$ معرّفًا إذا تساوى عدد أعمدة $X$ مع عدد صفوف $Y$.'].concat(why),
          verify: () => (c1 === r2) === wantAB && (c2 === r1) === wantBA,
        };
      },
    },

    /* 3) عنصر واحد من حاصل الضرب */
    {
      id: 'entry-product', make() {
        const m = U.int(2, 3), n = U.int(2, 3), p = U.int(2, 3), A = U.matRand(m, n, -5, 6), B = U.matRand(n, p, -5, 6);
        const i = U.int(0, m - 1), j = U.int(0, p - 1), v = entryVal(A, B, i, j);
        const swapRC = (j < m && i < p) ? entryVal(A, B, j, i) : null;
        const sumAll = A[i].reduce((s, a) => s + a, 0) + B.map(r => r[j]).reduce((s, b) => s + b, 0);
        const noSecond = A[i][0] * B[0][j];
        const cands = [sumAll, noSecond, entryVal(A, B, i, (j + 1) % p), entryVal(A, B, (i + 1) % m, j), -v, swapRC].filter(x => x !== null && x !== v);
        return {
          stem: `إذا كانت $A = ${M(A)}$ و $B = ${M(B)}$ فما قيمة العنصر $c_{${i + 1}${j + 1}}$ في المصفوفة $AB$ ؟`,
          correct: `${v}`, wrong: U.uniq(cands.concat(U.near(v))).map(String),
          solution: [`العنصر $c_{${i + 1}${j + 1}}$ ينتج من ضرب الصف $${i + 1}$ في $A$ بالعمود $${j + 1}$ في $B$.`, `$c_{${i + 1}${j + 1}} = ${entryExpr(A, B, i, j)}$`, `$c_{${i + 1}${j + 1}} = ${v}$`],
          verify: () => { let s = 0; A[i].forEach((a, k) => { s += a * B[k][j]; }); return s === v; },
        };
      },
    },

    /* 4) ضرب مصفوفتين مربعتين 2×2 */
    {
      id: 'mul-2x2', make() {
        const A = U.matRand(2, 2, -4, 5), B = U.matRand(2, 2, -4, 5), C = U.matMul(A, B);
        const o = U.matOpts(C, [hadamard(A, B), U.matMul(B, A), U.matT(C)]);
        return {
          stem: `إذا كانت $A = ${M(A)}$ و $B = ${M(B)}$ فأوجد $AB$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نضرب كل صف من $A$ في كل عمود من $B$ ونجمع النواتج:`, `$AB = ${M(prodExprMat(A, B))}$`, `$AB = ${M(C)}$`],
          verify: () => checkProd(A, B, C),
        };
      },
    },

    /* 5) ضرب مصفوفات غير مربعة */
    {
      id: 'mul-shapes', make() {
        const [m, n, p] = U.pick([[2, 2, 1], [2, 3, 2], [1, 3, 1], [3, 2, 2], [2, 3, 1], [1, 2, 2], [3, 1, 2]]);
        const A = U.matRand(m, n, -4, 5), B = U.matRand(n, p, -4, 5), C = U.matMul(A, B);
        const o = U.matOpts(C, [U.matT(C)]);
        return {
          stem: `إذا كانت $A = ${M(A)}$ و $B = ${M(B)}$ فأوجد $AB$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`رتبة $A$ هي $${ord(m, n)}$ ورتبة $B$ هي $${ord(n, p)}$ فالضرب معرّف ورتبة الناتج $${ord(m, p)}$.`, `نضرب كل صف من $A$ في كل عمود من $B$:`, `$AB = ${M(prodExprMat(A, B))} = ${M(C)}$`],
          verify: () => checkProd(A, B, C),
        };
      },
    },

    /* 6) مصفوفة الوحدة */
    {
      id: 'identity', make() {
        const n = U.int(2, 3), A = U.matRand(n, n, -9, 9), I = A.map((row, i) => row.map((_, j) => (i === j ? 1 : 0))), Z = A.map(row => row.map(() => 0));
        const wrong = [U.matT(A), I, Z, U.matScale(-1, A)].map(m => U.matKey(m)).filter(k => k !== U.matKey(A)).map(k => `$${M(JSON.parse(k))}$`);
        return {
          stem: `إذا كانت $A = ${M(A)}$ و $I = ${M(I)}$ فما حاصل الضرب $AI$ ؟`,
          correct: `$${M(A)}$`, wrong: U.uniq(wrong),
          solution: [`$I$ هي مصفوفة الوحدة (المحايد الضربي): عناصر قطرها الرئيس $1$ وبقية عناصرها $0$.`, `ضرب أي مصفوفة في مصفوفة الوحدة المناسبة لا يغيّرها: $AI = A$.`, `إذن $AI = ${M(A)}$.`],
          verify: () => checkProd(A, I, A),
        };
      },
    },

    /* 7) مجهول داخل حاصل ضرب */
    {
      id: 'unknown-in-product', make() {
        const x = U.nz(-5, 5), a = U.nz(-4, 4), p = U.nz(-3, 3), q = U.nz(-3, 3), c = U.nz(-4, 4), d = U.nz(-4, 4);
        const top = a * p + x * q, bottom = c * p + d * q;
        const A = [[a, 'x'], [c, d]], Bv = [[p], [q]], R = [[top], [bottom]];
        return {
          stem: `إذا كان $${M(A)} ${M(Bv)} = ${M(R)}$ فأوجد قيمة $x$.`,
          correct: `${x}`, wrong: U.near(x, [(top - a) / q, top - a, top / q]).filter(Number.isInteger).map(String),
          solution: [`نضرب الصف الأول من المصفوفة الأولى في العمود: $${U.p(a)} \\cdot ${U.p(p)} + x \\cdot ${U.p(q)} = ${top}$.`, `$${U.expr([[q, 'x'], [a * p, '']])} = ${top}$ ، إذن $${U.expr([[q, 'x']])} = ${top - a * p}$.`, `$x = ${x}$.`],
          verify: () => a * p + x * q === top && c * p + d * q === bottom,
        };
      },
    },

    /* 8) مسألة حياتية: سعر × كمية */
    {
      id: 'word-cost', make() {
        const prices = [U.int(2, 9), U.int(2, 9), U.int(2, 9)], qty = [U.int(1, 6), U.int(1, 6), U.int(1, 6)];
        const total = prices.reduce((s, v, k) => s + v * qty[k], 0);
        const P = [prices], Q = qty.map(v => [v]);
        const cands = [prices.reduce((s, v) => s + v, 0) + qty.reduce((s, v) => s + v, 0), prices[0] * qty[0], total - prices[2] * qty[2], total + prices[1], prices.reduce((s, v) => s + v, 0) * qty.reduce((s, v) => s + v, 0)];
        const wrong = U.uniq(cands.filter(v => v !== total && v > 0).concat(U.near(total).filter(v => v > 0))).map(v => `${v} ريالًا`);
        return {
          stem: `تمثل المصفوفة $P = ${M(P)}$ أسعار ثلاثة أصناف بالريال، وتمثل المصفوفة $Q = ${M(Q)}$ الكميات المشتراة من كل صنف. ما إجمالي المبلغ المدفوع؟ (أوجد $PQ$)`,
          correct: `${total} ريالًا`, wrong,
          solution: [`رتبة $P$ هي $${ord(1, 3)}$ ورتبة $Q$ هي $${ord(3, 1)}$ فرتبة $PQ$ هي $${ord(1, 1)}$ أي عدد واحد هو الإجمالي.`, `$PQ = ${prices.map((v, k) => `${v} \\cdot ${qty[k]}`).join(' + ')}$`, `$PQ = ${prices.map((v, k) => v * qty[k]).join(' + ')} = ${total}$ ريالًا.`],
          verify: () => total === U.matMul(P, Q)[0][0],
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
