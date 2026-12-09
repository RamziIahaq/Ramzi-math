/* =====================================================================
   lessons/2-5.js — مولّد أسئلة الدرس 2-5:
   النظير الضربي للمصفوفة وأنظمة المعادلات الخطية
   ---------------------------------------------------------------------
   يغطي: وجود النظير (المحددة ≠ 0)، إيجاد النظير لمصفوفة 2×2، النظير
   لمصفوفة قطرية، عنصر واحد من النظير، قيمة مجهول تجعل المصفوفة بلا نظير،
   كتابة النظام على صورة AX = B، حل النظام بالنظير الضربي،
   مسألة لفظية، وأي الأنظمة لا يمكن حلها بالنظير.
   التحقق المستقل: نتأكد أن  A · adj(A) = D · I  بحلقات صحيحة،
   وأن الحل المعطى يحقق المعادلتين بالتعويض.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, M = U.mat, V = U.vmat;
  const fr = (n, d) => U.frTex(n, d);

  // صيغة النظير:  (1/D) · adj   مع التعامل مع D = ±1
  function facTex(D, adj) {
    const sign = D < 0 ? '-' : '', mag = Math.abs(D);
    return mag === 1 ? `${sign}${M(adj)}` : `${sign}\\frac{1}{${mag}}${M(adj)}`;
  }
  const adjOf = A => [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]];

  // مصفوفة 2×2 لها نظير بمحددة صغيرة
  function invertible() {
    for (;;) {
      const A = [[U.int(-4, 5), U.nz(-4, 5)], [U.nz(-4, 5), U.int(-4, 5)]], D = U.det2(A);
      if (D !== 0 && Math.abs(D) <= 6) return { A, D };
    }
  }
  // نظام معادلتين بحل صحيح ومحددة صغيرة
  function system() {
    for (;;) {
      const a1 = U.nz(-4, 5), b1 = U.nz(-4, 5), a2 = U.nz(-4, 5), b2 = U.nz(-4, 5), D = a1 * b2 - a2 * b1;
      if (D === 0 || Math.abs(D) > 8) continue;
      const x = U.nz(-6, 6), y = U.nz(-6, 6);
      return { a1, b1, a2, b2, D, x, y, c1: a1 * x + b1 * y, c2: a2 * x + b2 * y };
    }
  }
  const sysTex = s => U.sys([`${U.expr([[s.a1, 'x'], [s.b1, 'y']])} = ${s.c1}`, `${U.expr([[s.a2, 'x'], [s.b2, 'y']])} = ${s.c2}`]);
  const cnt = (n, one, two, many) => (n === 1 ? `${one} واحدًا` : n === 2 ? two : `${n} ${many}`);
  const divisors = n => { const r = []; for (let d = 1; d <= Math.abs(n); d++) if (n % d === 0) { r.push(d, -d); } return r; };
  const pair = (x, y) => `$x = ${x},\\ y = ${y}$`;

  const TRUE_ST = [
    ['النظير الضربي للمصفوفة $A$ يُرمز له $A^{-1}$ ويحقق $AA^{-1} = A^{-1}A = I$.', 'هذا هو تعريف النظير الضربي.'],
    ['ليس لكل مصفوفة مربعة نظير ضربي.', 'المصفوفة التي محددتها صفر ليس لها نظير.'],
    ['المصفوفة التي محددتها تساوي صفرًا ليس لها نظير ضربي.', 'صيغة النظير تتضمن القسمة على المحددة.'],
    ['يمكن حل النظام $AX = B$ بالعلاقة $X = A^{-1}B$ إذا كان للمصفوفة $A$ نظير.', 'نضرب الطرفين من اليسار في $A^{-1}$.'],
    ['في مصفوفة الوحدة عناصر القطر الرئيس تساوي $1$ وبقية العناصر $0$.', 'هذا هو تعريف مصفوفة الوحدة $I$.'],
    ['نظير المصفوفة $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$ هو $\\dfrac{1}{ad - bc}\\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}$.', 'نبدّل عنصري القطر الرئيس ونغيّر إشارتي القطر الآخر ثم نقسم على المحددة.'],
  ];
  const FALSE_ST = [
    ['لكل مصفوفة مربعة نظير ضربي.', 'لا نظير للمصفوفة التي محددتها صفر.'],
    ['حل النظام $AX = B$ هو $X = BA^{-1}$.', 'الترتيب مهم: $X = A^{-1}B$ (نضرب من اليسار).'],
    ['النظير الضربي للمصفوفة $A$ هو $-A$.', '$-A$ هو النظير الجمعي وليس الضربي.'],
    ['المصفوفة التي لها نظير ضربي محددتها تساوي صفرًا.', 'المحددة يجب ألا تساوي صفرًا.'],
    ['مصفوفة الوحدة جميع عناصرها تساوي $1$.', 'عناصرها خارج القطر الرئيس أصفار.'],
    ['إذا كانت محددة مصفوفة المعاملات تساوي صفرًا فللنظام حل وحيد دائمًا يُوجد بالنظير.', 'لا يوجد نظير ضربي فلا نستطيع الحل بهذه الطريقة (لا حل وحيد).'],
  ];

  E.register('2-5', [

    /* 1) أي المصفوفات ليس لها نظير؟ */
    {
      id: 'inverse-exists', make() {
        const a = U.nz(-5, 5), b = U.nz(-5, 5), k = U.pick([2, 3, -1, -2]), S = [[a, b], [k * a, k * b]];
        const bad = [];
        for (let t = 0; t < 30 && bad.length < 3; t++) {
          const m = S.map(row => row.slice()), i = U.int(0, 1), j = U.int(0, 1);
          m[i][j] += U.pick([-1, 1, 2]);
          if (U.det2(m) !== 0 && !bad.some(o => U.matKey(o) === U.matKey(m))) bad.push(m);
        }
        if (bad.length < 3) throw new Error('لا توجد خيارات كافية: inverse-exists');
        return {
          stem: 'أي المصفوفات الآتية ليس لها نظير ضربي؟',
          correct: `$${M(S)}$`, wrong: bad.map(m => `$${M(m)}$`),
          solution: [`المصفوفة لها نظير ضربي إذا كانت محددتها لا تساوي صفرًا.`, `محددة $${M(S)}$ هي $${a} \\cdot ${U.p(k * b)} - ${U.p(b)} \\cdot ${U.p(k * a)} = 0$ ، فليس لها نظير.`, `محددات الخيارات الأخرى: ${bad.map(m => U.det2(m)).join(' ، ')} وكلها لا تساوي صفرًا فلها نظير.`],
          verify: () => S[0][0] * S[1][1] - S[0][1] * S[1][0] === 0 && bad.every(m => m[0][0] * m[1][1] - m[0][1] * m[1][0] !== 0),
        };
      },
    },

    /* 2) النظير الضربي لمصفوفة 2×2 */
    {
      id: 'inverse-2x2', make() {
        const { A, D } = invertible(), [[a, b], [c, d]] = A, adj = adjOf(A);
        const correct = facTex(D, adj);
        const cands = [facTex(D, [[d, b], [c, a]]), facTex(D, [[a, -b], [-c, d]]), facTex(-D, adj), facTex(D, [[d, -c], [-b, a]]), M(adj)];
        const wrong = U.uniq(cands.filter(t => t !== correct)).map(t => `$${t}$`);
        return {
          stem: `أوجد النظير الضربي $A^{-1}$ للمصفوفة $A = ${M(A)}$.`,
          correct: `$${correct}$`, wrong,
          solution: [`نحسب المحددة: $D = ${U.p(a)} \\cdot ${U.p(d)} - ${U.p(b)} \\cdot ${U.p(c)} = ${D}$ ، وهي لا تساوي صفرًا فللمصفوفة نظير.`, `$A^{-1} = \\dfrac{1}{D}\\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}$: نبدّل عنصري القطر الرئيس ونغيّر إشارتي القطر الآخر.`, `$A^{-1} = ${correct}$`],
          verify: () => { const P = [[0, 1].map(j => a * adj[0][j] + b * adj[1][j]), [0, 1].map(j => c * adj[0][j] + d * adj[1][j])]; return D !== 0 && P[0][0] === D && P[1][1] === D && P[0][1] === 0 && P[1][0] === 0; },
        };
      },
    },

    /* 3) النظير الضربي لمصفوفة قطرية */
    {
      id: 'inverse-diag', make() {
        const a = U.pick([2, 3, 4, 5, 6, 7, -2, -3, -4, -5]), d = U.pick([2, 3, 4, 5, 6, 8, -2, -4, -5, -6]);
        const A = [[a, 0], [0, d]], t = (p, q) => M([[fr(1, p), 0], [0, fr(1, q)]]);
        const correct = t(a, d);
        const wrong = U.uniq([M([[a, 0], [0, d]]), M([[fr(1, d), 0], [0, fr(1, a)]]), M([[-a, 0], [0, -d]]), M([[fr(-1, a), 0], [0, fr(1, d)]]), M([[fr(1, a), 0], [0, fr(-1, d)]])].filter(x => x !== correct)).map(x => `$${x}$`);
        return {
          stem: `أوجد النظير الضربي للمصفوفة $A = ${M(A)}$.`,
          correct: `$${correct}$`, wrong,
          solution: [`المحددة $D = ${a} \\cdot ${U.p(d)} - 0 = ${a * d}$ ولا تساوي صفرًا.`, `$A^{-1} = \\dfrac{1}{${a * d}}\\begin{bmatrix} ${d} & 0 \\\\ 0 & ${a} \\end{bmatrix}$ ، أي أن عنصري القطر يصيران مقلوبيهما.`, `$A^{-1} = ${correct}$`],
          verify: () => a * d !== 0 && (a * (1 / a) === 1) && (d * (1 / d) === 1),
        };
      },
    },

    /* 4) عنصر واحد من النظير */
    {
      id: 'inverse-entry', make() {
        const { A, D } = invertible(), adj = adjOf(A), i = U.int(0, 1), j = U.int(0, 1);
        const n = adj[i][j], v = fr(n, D), pos = `$a^{-1}_{${i + 1}${j + 1}}$`;
        const cands = [fr(n, -D), fr(adj[j][i], D), fr(A[i][j], D), `${n}`, fr(adj[1 - i][1 - j], D)];
        const wrong = U.uniq(cands.filter(t => t !== v).map(t => String(t)).concat([fr(n + 1, D), fr(n - 1, D)])).filter(t => t !== v).map(t => `$${t}$`);
        return {
          stem: `إذا كانت $A = ${M(A)}$ فما قيمة العنصر الواقع في الصف $${i + 1}$ والعمود $${j + 1}$ من $A^{-1}$ ؟`,
          correct: `$${v}$`, wrong,
          solution: [`$D = ${U.p(A[0][0])} \\cdot ${U.p(A[1][1])} - ${U.p(A[0][1])} \\cdot ${U.p(A[1][0])} = ${D}$.`, `$A^{-1} = ${facTex(D, adj)}$`, `العنصر المطلوب $= \\dfrac{${n}}{${D}} = ${v}$.`],
          verify: () => D !== 0 && (U.fr(n, D).n * D === n * U.fr(n, D).d),
        };
      },
    },

    /* 5) قيمة x التي تجعل المصفوفة بلا نظير */
    {
      id: 'singular-x', make() {
        let a, b, c, x;
        do {
          a = U.nz(-5, 5); b = U.nz(-5, 5); const dv = divisors(a * b).filter(v => Math.abs(v) <= 9);
          c = U.pick(dv); x = (a * b) / c;
        } while (x === 0 || Math.abs(x) > 12 || Math.abs(c) < 1);
        const A = [['x', a], [b, c]];
        const cands = U.near(x, [-x, a * b, a + b - c, c]).filter(Number.isInteger);
        return {
          stem: `ما قيمة $x$ التي تجعل المصفوفة $${M(A)}$ ليس لها نظير ضربي؟`,
          correct: `${x}`, wrong: cands.map(String),
          solution: [`لا يوجد نظير ضربي عندما تكون المحددة صفرًا.`, `$D = x \\cdot ${U.p(c)} - ${U.p(a)} \\cdot ${U.p(b)} = ${U.expr([[c, 'x'], [-a * b, '']])} = 0$.`, Math.abs(c) === 1 ? `إذن $x = ${x}$.` : `$${U.expr([[c, 'x']])} = ${a * b}$ ، إذن $x = ${x}$.`],
          verify: () => x * c - a * b === 0,
        };
      },
    },

    /* 6) كتابة النظام على صورة AX = B */
    {
      id: 'matrix-eq-form', make() {
        let s, right, o1, o2, o3, o4;
        for (let g = 0; g < 50; g++) {
          s = system();
          right = `${M([[s.a1, s.b1], [s.a2, s.b2]])}${M([['x'], ['y']])} = ${M([[s.c1], [s.c2]])}`;
          o1 = `${M([[s.a1, s.a2], [s.b1, s.b2]])}${M([['x'], ['y']])} = ${M([[s.c1], [s.c2]])}`;
          o2 = `${M([[s.b1, s.a1], [s.b2, s.a2]])}${M([['x'], ['y']])} = ${M([[s.c1], [s.c2]])}`;
          o3 = `${M([[s.a1, s.b1], [s.a2, s.b2]])}${M([['x'], ['y']])} = ${M([[s.c2], [s.c1]])}`;
          o4 = `${M([[s.a1, s.b1], [s.a2, s.b2]])}${M([['y'], ['x']])} = ${M([[s.c1], [s.c2]])}`;
          if (new Set([right, o1, o2, o3, o4]).size === 5) break;
        }
        return {
          stem: `أي المعادلات المصفوفية الآتية تمثل النظام:\n$$${sysTex(s)}$$`,
          correct: `$${right}$`, wrong: [o1, o2, o3, o4].map(t => `$${t}$`),
          solution: [`نكتب النظام على الصورة $AX = B$ حيث:`, `$A$ مصفوفة المعاملات: صفها الأول $(${s.a1},\\ ${s.b1})$ وصفها الثاني $(${s.a2},\\ ${s.b2})$ ، و $X = ${M([['x'], ['y']])}$ ، و $B = ${M([[s.c1], [s.c2]])}$ (الثوابت بترتيب المعادلتين).`, `$${right}$`],
          verify: () => { const P = U.matMul([[s.a1, s.b1], [s.a2, s.b2]], [[s.x], [s.y]]); return P[0][0] === s.c1 && P[1][0] === s.c2; },
        };
      },
    },

    /* 7) حل نظام بالنظير الضربي */
    {
      id: 'solve-AXB', make() {
        const s = system(), A = [[s.a1, s.b1], [s.a2, s.b2]], adj = adjOf(A);
        const p1 = adj[0][0] * s.c1 + adj[0][1] * s.c2, p2 = adj[1][0] * s.c1 + adj[1][1] * s.c2;   // adj·B
        const wx = (s.b2 * s.c1 + s.b1 * s.c2), wy = (s.a2 * s.c1 + s.a1 * s.c2);       // نتيجة نسيان تغيير الإشارات
        const cands = [[s.y, s.x], [-s.x, -s.y], [-s.x, s.y], [s.x, -s.y], [s.x + 1, s.y]].map(p => pair(p[0], p[1]))
          .concat([pair(fr(wx, s.D), fr(wy, s.D))]);
        const right = pair(s.x, s.y), wrong = U.uniq(cands.filter(t => t !== right));
        return {
          stem: `حل النظام الآتي باستعمال النظير الضربي للمصفوفة:\n$$${sysTex(s)}$$`,
          correct: right, wrong,
          solution: [`نكتب النظام $AX = B$ حيث $A = ${M(A)}$ و $B = ${M([[s.c1], [s.c2]])}$.`, `$D = ${s.D}$ إذن $A^{-1} = ${facTex(s.D, adj)}$.`, `$X = A^{-1}B = ${facTex(s.D, adj)}${M([[s.c1], [s.c2]])} = ${s.D === 1 ? '' : s.D === -1 ? '-' : `\\frac{1}{${s.D}}`}${M([[p1], [p2]])} = ${M([[s.x], [s.y]])}$`, `إذن $x = ${s.x}$ و $y = ${s.y}$.`],
          verify: () => s.D !== 0 && s.a1 * s.x + s.b1 * s.y === s.c1 && s.a2 * s.x + s.b2 * s.y === s.c2 && p1 === s.x * s.D && p2 === s.y * s.D,
        };
      },
    },

    /* 8) مسألة لفظية تُحل بالنظير */
    {
      id: 'solve-word', make() {
        let s;
        for (;;) {
          const m1 = U.int(1, 5), n1 = U.int(1, 5), m2 = U.int(1, 5), n2 = U.int(1, 5), p = U.int(2, 9), q = U.int(2, 9);
          if (m1 * n2 - m2 * n1 === 0 || p === q || Math.abs(m1 * n2 - m2 * n1) > 8) continue;
          s = { m1, n1, m2, n2, p, q, T1: m1 * p + n1 * q, T2: m2 * p + n2 * q }; break;
        }
        const ask = U.pick(['الكتاب', 'الدفتر']), val = ask === 'الكتاب' ? s.p : s.q, other = ask === 'الكتاب' ? s.q : s.p;
        const A = [[s.m1, s.n1], [s.m2, s.n2]], D = s.m1 * s.n2 - s.m2 * s.n1, adj = adjOf(A);
        const wrong = U.uniq([other, val + 1, val - 1, val + 2].filter(v => v > 0 && v !== val)).map(v => U.riyal(v));
        return {
          stem: `اشترت سارة ${cnt(s.m1, 'كتابًا', 'كتابين', 'كتب')} و${cnt(s.n1, 'دفترًا', 'دفترين', 'دفاتر')} بمبلغ ${U.riyal(s.T1)}، واشترت ريم ${cnt(s.m2, 'كتابًا', 'كتابين', 'كتب')} و${cnt(s.n2, 'دفترًا', 'دفترين', 'دفاتر')} بمبلغ ${U.riyal(s.T2)}. استعمل النظير الضربي لإيجاد سعر ${ask} الواحد.`,
          correct: U.riyal(val), wrong,
          solution: [`نفرض سعر الكتاب $x$ وسعر الدفتر $y$: $${M(A)}${M([['x'], ['y']])} = ${M([[s.T1], [s.T2]])}$.`, `$D = ${D}$ و $A^{-1} = ${facTex(D, adj)}$.`, `$X = A^{-1}B = ${M([[s.p], [s.q]])}$ ، أي أن سعر الكتاب $${s.p}$ وسعر الدفتر $${s.q}$ (بالريال).`],
          verify: () => D !== 0 && s.m1 * s.p + s.n1 * s.q === s.T1 && s.m2 * s.p + s.n2 * s.q === s.T2,
        };
      },
    },

    /* 9) أي الأنظمة لا يُحل بالنظير؟ */
    {
      id: 'no-unique', make() {
        const a1 = U.nz(-4, 4), b1 = U.nz(-4, 4), k = U.pick([2, 3, -1, -2]), c1 = U.int(-6, 6), c2 = U.int(-6, 6);
        const S = { a1, b1, c1, a2: k * a1, b2: k * b1, c2 };
        const bad = [];
        for (let t = 0; t < 40 && bad.length < 3; t++) {
          const m = Object.assign({}, S), key = U.pick(['a2', 'b2']);
          m[key] += U.pick([-1, 1, 2]);
          const key2 = JSON.stringify(m);
          if (m.a1 * m.b2 - m.a2 * m.b1 !== 0 && !bad.some(o => JSON.stringify(o) === key2)) bad.push(m);
        }
        if (bad.length < 3) throw new Error('لا توجد خيارات كافية: no-unique');
        const tx = s => `$${U.sys([`${U.expr([[s.a1, 'x'], [s.b1, 'y']])} = ${s.c1}`, `${U.expr([[s.a2, 'x'], [s.b2, 'y']])} = ${s.c2}`])}$`;
        return {
          stem: 'أي أنظمة المعادلات الآتية لا يمكن حلها باستعمال النظير الضربي لمصفوفة المعاملات؟',
          correct: tx(S), wrong: bad.map(tx),
          solution: [`يمكن الحل بالنظير الضربي إذا كانت محددة مصفوفة المعاملات لا تساوي صفرًا.`, `في النظام الصحيح: $D = ${a1} \\cdot ${U.p(k * b1)} - ${U.p(b1)} \\cdot ${U.p(k * a1)} = 0$ ، فالمعادلتان معاملاتهما متناسبة ولا يوجد حل وحيد.`, `الأنظمة الأخرى محدداتها ${bad.map(m => m.a1 * m.b2 - m.a2 * m.b1).join(' ، ')} وكلها لا تساوي صفرًا.`],
          verify: () => S.a1 * S.b2 - S.a2 * S.b1 === 0 && bad.every(m => m.a1 * m.b2 - m.a2 * m.b1 !== 0),
        };
      },
    },

    /* 10) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 11) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
