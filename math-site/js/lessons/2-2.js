/* =====================================================================
   lessons/2-2.js — مولّد أسئلة الدرس 2-2: العمليات على المصفوفات
   ---------------------------------------------------------------------
   يغطي: جمع المصفوفات وطرحها، الضرب في عدد ثابت، تركيب العمليات،
   إيجاد مصفوفة أو مجهول من معادلة، متى تكون العملية معرّفة،
   خصائص العمليات، ومسألة حياتية.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, M = U.mat;
  const ord = (r, c) => `${r} \\times ${c}`;
  const kTex = k => (k === 1 ? '' : k === -1 ? '-' : `${k}`);
  // مصفوفة نصوص: كل عنصر بالصورة  a op (b)
  const cellMat = (A, B, op) => A.map((row, i) => row.map((v, j) => `${v} ${op} ${U.p(B[i][j])}`));
  const ORD = ['الأول', 'الثاني', 'الثالث'];

  const TRUE_ST = [
    ['يمكن جمع مصفوفتين فقط إذا كانت رتبتاهما متساويتين.', 'نجمع العناصر المتناظرة، ولا يوجد تناظر إذا اختلفت الرتبتان.'],
    ['جمع المصفوفات إبدالي: $A + B = B + A$.', 'لأن جمع الأعداد الحقيقية إبدالي عنصرًا بعنصر.'],
    ['المصفوفة الصفرية هي المحايد الجمعي: $A + O = A$.', 'إضافة الأصفار لا تغيّر العناصر.'],
    ['عند ضرب مصفوفة في عدد ثابت نضرب كل عنصر فيها في هذا العدد.', 'هذا هو تعريف الضرب بعدد ثابت.'],
    ['النظير الجمعي للمصفوفة $A$ هو المصفوفة $-A$.', 'لأن $A + (-A) = O$.'],
    ['رتبة المصفوفة $A + B$ هي نفسها رتبة $A$ عندما تكون العملية معرّفة.', 'الجمع يتم عنصرًا بعنصر دون تغيير الرتبة.'],
  ];
  const FALSE_ST = [
    ['يمكن جمع مصفوفة رتبتها $2 \\times 3$ مع مصفوفة رتبتها $3 \\times 2$.', 'الرتبتان مختلفتان فلا يمكن جمعهما.'],
    ['عند ضرب مصفوفة في العدد $k$ نضرب العنصر الأول فقط في $k$.', 'نضرب جميع العناصر في $k$.'],
    ['الطرح بين المصفوفات إبدالي دائمًا: $A - B = B - A$.', 'بوجه عام $A - B = -(B - A)$ ولا يساوي $B - A$.'],
    ['المحايد الجمعي للمصفوفات هو مصفوفة كل عناصرها $1$.', 'المحايد الجمعي هو المصفوفة الصفرية.'],
    ['ضرب مصفوفة في العدد $2$ يضاعف رتبتها.', 'الرتبة لا تتغير؛ تتضاعف قيم العناصر فقط.'],
    ['في $A - B$ نطرح كل عنصر من $A$ من العنصر المناظر في $B$.', 'نطرح عنصر $B$ من العنصر المناظر في $A$.'],
  ];

  E.register('2-2', [

    /* 1) جمع مصفوفتين */
    {
      id: 'add', make() {
        const r = U.int(2, 3), c = U.int(2, 3), A = U.matRand(r, c, -9, 9), B = U.matRand(r, c, -9, 9), C = U.matAdd(A, B);
        const o = U.matOpts(C, [U.matSub(A, B), A.map((row, i) => row.map((v, j) => v * B[i][j]))]);
        return {
          stem: `إذا كانت $A = ${M(A)}$ و $B = ${M(B)}$ فأوجد $A + B$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`المصفوفتان من الرتبة نفسها ($${ord(r, c)}$) فيمكن جمعهما: نجمع كل عنصر مع العنصر المناظر له.`, `$A + B = ${M(cellMat(A, B, '+'))}$`, `$A + B = ${M(C)}$`],
          verify: () => C.every((row, i) => row.every((v, j) => v === A[i][j] + B[i][j])),
        };
      },
    },

    /* 2) طرح مصفوفتين */
    {
      id: 'sub', make() {
        const r = U.int(2, 3), c = U.int(2, 3), A = U.matRand(r, c, -9, 9), B = U.matRand(r, c, -9, 9), C = U.matSub(A, B);
        const o = U.matOpts(C, [U.matSub(B, A), U.matAdd(A, B)]);
        return {
          stem: `إذا كانت $A = ${M(A)}$ و $B = ${M(B)}$ فأوجد $A - B$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نطرح كل عنصر في $B$ من العنصر المناظر له في $A$.`, `$A - B = ${M(cellMat(A, B, '-'))}$`, `$A - B = ${M(C)}$`],
          verify: () => C.every((row, i) => row.every((v, j) => v + B[i][j] === A[i][j])),
        };
      },
    },

    /* 3) الضرب في عدد ثابت */
    {
      id: 'scalar', make() {
        const r = U.int(2, 3), c = U.int(2, 3), half = U.pick([false, false, true]);
        let A, kT, kv;
        if (half) { A = U.matRand(r, c, -5, 5).map(row => row.map(v => 2 * v)); kT = '\\frac{1}{2}'; kv = 0.5; }
        else { const k = U.pick([-3, -2, 2, 3, 4]); A = U.matRand(r, c, -6, 6); kT = k < 0 ? `(${k})` : `${k}`; kv = k; }
        const C = U.matScale(kv, A);
        const first = A.map((row, i) => row.map((v, j) => (i === 0 && j === 0 ? v * kv : v)));
        const extras = [first, A.map(row => row.map(v => v + kv)), U.matScale(-kv, A)];
        const o = U.matOpts(C, extras);
        return {
          stem: `إذا كانت $A = ${M(A)}$ فأوجد $${kT}A$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نضرب كل عنصر من عناصر $A$ في العدد $${kT}$.`, `$${kT}A = ${M(A.map(row => row.map(v => `${kT} \\cdot ${U.p(v)}`)))}$`, `$${kT}A = ${M(C)}$`],
          verify: () => C.every((row, i) => row.every((v, j) => Math.abs(v - kv * A[i][j]) < 1e-9)),
        };
      },
    },

    /* 4) عمليات مركبة: kA ± mB */
    {
      id: 'combo', make() {
        const r = U.int(2, 3), c = U.int(2, 2 + U.int(0, 1)), A = U.matRand(r, c, -5, 5), B = U.matRand(r, c, -5, 5);
        const k = U.pick([2, 3, 4, -2]), m = U.pick([2, 3]), minus = U.pick([true, false]);
        const kA = U.matScale(k, A), mB = U.matScale(m, B), C = minus ? U.matSub(kA, mB) : U.matAdd(kA, mB);
        const extras = [minus ? U.matAdd(kA, mB) : U.matSub(kA, mB), minus ? U.matSub(kA, B) : U.matAdd(kA, B), minus ? U.matSub(A, mB) : U.matAdd(A, mB)];
        const o = U.matOpts(C, extras);
        return {
          stem: `إذا كانت $A = ${M(A)}$ و $B = ${M(B)}$ فأوجد $${kTex(k)}A ${minus ? '-' : '+'} ${kTex(m)}B$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`نبدأ بالضرب في العدد الثابت: $${kTex(k)}A = ${M(kA)}$ و $${kTex(m)}B = ${M(mB)}$.`, `ثم ${minus ? 'نطرح' : 'نجمع'} العناصر المتناظرة.`, `$${kTex(k)}A ${minus ? '-' : '+'} ${kTex(m)}B = ${M(C)}$`],
          verify: () => C.every((row, i) => row.every((v, j) => v === k * A[i][j] + (minus ? -1 : 1) * m * B[i][j])),
        };
      },
    },

    /* 5) حل معادلة مصفوفية: A + X = B  أو  X - A = B */
    {
      id: 'solve-matrix-eq', make() {
        const r = 2, c = U.int(2, 3), A = U.matRand(r, c, -8, 8), X = U.matRand(r, c, -8, 8), form = U.int(0, 1);
        const B = form === 0 ? U.matAdd(A, X) : U.matSub(X, A);
        const extras = form === 0 ? [U.matSub(A, B), U.matAdd(A, B)] : [U.matSub(A, B), U.matSub(B, A)];
        const o = U.matOpts(X, extras);
        return {
          stem: form === 0 ? `إذا كانت $A = ${M(A)}$ و $B = ${M(B)}$ وكان $A + X = B$ فأوجد المصفوفة $X$.` : `إذا كانت $A = ${M(A)}$ و $B = ${M(B)}$ وكان $X - A = B$ فأوجد المصفوفة $X$.`,
          correct: o.correct, wrong: o.wrong,
          solution: form === 0
            ? [`نعزل $X$ بطرح $A$ من الطرفين: $X = B - A$.`, `$X = ${M(B)} - ${M(A)} = ${M(cellMat(B, A, '-'))}$`, `$X = ${M(X)}$`]
            : [`نعزل $X$ بإضافة $A$ إلى الطرفين: $X = B + A$.`, `$X = ${M(B)} + ${M(A)} = ${M(cellMat(B, A, '+'))}$`, `$X = ${M(X)}$`],
          verify: () => (form === 0 ? U.matAdd(A, X) : U.matSub(X, A)).every((row, i) => row.every((v, j) => v === B[i][j])),
        };
      },
    },

    /* 6) إيجاد مجهولين من معادلة مصفوفية */
    {
      id: 'unknown-entries', make() {
        const x = U.nz(-6, 6), y = U.nz(-6, 6), p = U.int(-6, 6), q = U.int(-6, 6), s = U.int(-6, 6), t = U.int(-6, 6), u = U.int(-6, 6), w = U.int(-6, 6);
        const ask = U.pick(['x', 'y', 'x + y']);
        const A = [['x', p], [q, 'y']], B = [[s, t], [u, w]], C = [[x + s, p + t], [q + u, y + w]];
        const val = ask === 'x' ? x : ask === 'y' ? y : x + y;
        const cands = U.near(val, [x * y, x - y, ask === 'x + y' ? x : x + y]);
        return {
          stem: `إذا كانت $${M(A)} + ${M(B)} = ${M(C)}$ فأوجد قيمة $${ask}$.`,
          correct: `${val}`, wrong: cands.map(String),
          solution: [`نجمع العناصر المتناظرة في الطرف الأيسر ونساويها بالعناصر المناظرة في الطرف الأيمن.`, `من العنصر الأول: $x + ${U.p(s)} = ${x + s}$ ، إذن $x = ${x}$.`, `من العنصر الأخير: $y + ${U.p(w)} = ${y + w}$ ، إذن $y = ${y}$.`, `القيمة المطلوبة $${ask} = ${val}$.`],
          verify: () => x + s === C[0][0] && y + w === C[1][1] && val === (ask === 'x' ? x : ask === 'y' ? y : x + y),
        };
      },
    },

    /* 7) أي عمليات الجمع معرّفة؟ */
    {
      id: 'defined', make() {
        const r = U.int(2, 4); let c; do { c = U.int(2, 4); } while (c === r);
        let r2, c2; do { r2 = U.int(2, 4); c2 = U.int(2, 4); } while ((r2 === r && c2 === c) || (r2 === c && c2 === r));
        const sizes = { A: [r, c], B: [r, c], C: [c, r], D: [r2, c2] };
        const same = (X, Y) => sizes[X][0] === sizes[Y][0] && sizes[X][1] === sizes[Y][1];
        const pairs = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D']];
        const ok = pairs.filter(p => same(p[0], p[1]));
        const txt = p => `$${p[0]} + ${p[1]}$`;
        return {
          stem: `إذا كانت رتبة $A$ هي $${ord(r, c)}$ ورتبة $B$ هي $${ord(r, c)}$ ورتبة $C$ هي $${ord(c, r)}$ ورتبة $D$ هي $${ord(r2, c2)}$ ، فأي عمليات الجمع الآتية معرّفة؟`,
          correct: txt(ok[0]), wrong: pairs.filter(p => !same(p[0], p[1])).map(txt),
          solution: [`لا يمكن جمع مصفوفتين إلا إذا تساوت رتبتاهما.`, `$A$ و $B$ رتبتاهما $${ord(r, c)}$ فالجمع $A + B$ معرّف.`, `أما العمليات الأخرى فرتبتا المصفوفتين فيها مختلفتان ($A$ و $C$ مثلًا: $${ord(r, c)}$ و $${ord(c, r)}$) فلا يمكن جمعهما.`],
          verify: () => ok.length === 1 && ok[0].join('') === 'AB',
        };
      },
    },

    /* 8) اسم الخاصية */
    {
      id: 'property', make() {
        const P = [
          ['A + B = B + A', 'الإبدال في جمع المصفوفات', 'تغيّر ترتيب المصفوفتين في الجمع دون أن يتغير الناتج.'],
          ['(A + B) + C = A + (B + C)', 'التجميع في جمع المصفوفات', 'تغيّر تجميع المصفوفات بالأقواس دون أن يتغير الناتج.'],
          ['A + O = A', 'المحايد الجمعي', 'المصفوفة الصفرية $O$ لا تغيّر المصفوفة عند الجمع.'],
          ['A + (-A) = O', 'النظير الجمعي', 'مجموع المصفوفة ونظيرها الجمعي يساوي المصفوفة الصفرية.'],
          ['k(A + B) = kA + kB', 'توزيع الضرب بعدد ثابت على جمع المصفوفات', 'العدد الثابت $k$ يُوزَّع على كل مصفوفة داخل القوس.'],
          ['(k + m)A = kA + mA', 'توزيع الضرب في المصفوفة على جمع عددين ثابتين', 'مجموع العددين الثابتين يضرب المصفوفة نفسها.'],
        ];
        const c = U.pick(P), wrong = P.filter(p => p !== c).map(p => p[1]);
        return {
          stem: `ما اسم الخاصية التي توضحها المعادلة $${c[0]}$ ؟`,
          correct: c[1], wrong: U.sample(wrong, 3),
          solution: [`نقارن الطرفين: ${c[2]}`, `إذن هي خاصية «${c[1]}».`],
        };
      },
    },

    /* 9) مسألة حياتية: مبيعات يومين */
    {
      id: 'word-total', make() {
        const r = U.int(2, 3), c = U.int(2, 3), S = U.matRand(r, c, 10, 40), inc = U.matRand(r, c, 1, 15), T = U.matAdd(S, inc);
        const i = U.int(0, r - 1), j = U.int(0, c - 1), total = U.pick([true, false]);
        const val = total ? S[i][j] + T[i][j] : T[i][j] - S[i][j];
        const wrong = U.uniq(U.near(val, [S[i][j], T[i][j], total ? T[i][j] - S[i][j] : S[i][j] + T[i][j]]).filter(v => v > 0)).map(String);
        return {
          stem: `تمثل المصفوفتان الآتيتان مبيعات متجر ليومي السبت والأحد، حيث تمثل الصفوف الأنواع وتمثل الأعمدة الفروع:\nمبيعات السبت: $${M(S)}$\nمبيعات الأحد: $${M(T)}$\n${total ? `ما إجمالي مبيعات النوع ${ORD[i]} في الفرع ${ORD[j]} خلال اليومين؟` : `بكم زادت مبيعات النوع ${ORD[i]} في الفرع ${ORD[j]} يوم الأحد عنها يوم السبت؟`}`,
          correct: `${val}`, wrong,
          solution: [`نحدد العنصر المطلوب: الصف $${i + 1}$ والعمود $${j + 1}$ في كل مصفوفة.`, `مبيعات السبت $${S[i][j]}$ ومبيعات الأحد $${T[i][j]}$.`, total ? `الإجمالي $= ${S[i][j]} + ${T[i][j]} = ${val}$.` : `الزيادة $= ${T[i][j]} - ${S[i][j]} = ${val}$.`],
          verify: () => val === (total ? S[i][j] + T[i][j] : T[i][j] - S[i][j]) && val > 0,
        };
      },
    },

    /* 10) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 11) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
