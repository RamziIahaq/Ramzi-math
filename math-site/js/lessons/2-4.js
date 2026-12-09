/* =====================================================================
   lessons/2-4.js — مولّد أسئلة الدرس 2-4: المحددات وقاعدة كرامر
   ---------------------------------------------------------------------
   يغطي: محددة 2×2 و 3×3، إيجاد مجهول من قيمة المحددة، المحددة الصفرية،
   مساحة المثلث بالمحددة، قاعدة كرامر (الحل، تكوين Dx و Dy، مسألة لفظية).
   التحقق المستقل: محددة 3×3 تُحسب بطريقة ساروس بينما يحسبها الكود
   الأساسي بالفك على الصف الأول، وحل كرامر يُتحقق منه بالتعويض في المعادلتين.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, M = U.mat, V = U.vmat;
  const fr = (n, d) => U.frTex(n, d);

  // محددة 3×3 بطريقة ساروس (مستقلة عن U.det3)
  const sarrus = A => A[0][0] * A[1][1] * A[2][2] + A[0][1] * A[1][2] * A[2][0] + A[0][2] * A[1][0] * A[2][1]
    - A[0][2] * A[1][1] * A[2][0] - A[0][0] * A[1][2] * A[2][1] - A[0][1] * A[1][0] * A[2][2];

  // نظام معادلتين بحل صحيح: يعيد {a1,b1,c1,a2,b2,c2,x,y,D,Dx,Dy}
  function system() {
    for (;;) {
      const a1 = U.nz(-4, 5), b1 = U.nz(-4, 5), a2 = U.nz(-4, 5), b2 = U.nz(-4, 5), D = a1 * b2 - a2 * b1;
      if (D === 0 || Math.abs(D) > 12) continue;
      const x = U.nz(-6, 6), y = U.nz(-6, 6), c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      return { a1, b1, c1, a2, b2, c2, x, y, D, Dx: c1 * b2 - c2 * b1, Dy: a1 * c2 - a2 * c1 };
    }
  }
  const sysTex = s => U.sys([`${U.expr([[s.a1, 'x'], [s.b1, 'y']])} = ${s.c1}`, `${U.expr([[s.a2, 'x'], [s.b2, 'y']])} = ${s.c2}`]);
  const cnt = (n, one, two, many) => (n === 1 ? `${one} واحدًا` : n === 2 ? two : `${n} ${many}`);

  const TRUE_ST = [
    ['محددة المصفوفة $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$ تساوي $ad - bc$.', 'ضرب القطر الرئيس ناقص ضرب القطر الآخر.'],
    ['المحددة تُعرَّف للمصفوفات المربعة فقط.', 'لا توجد محددة لمصفوفة رتبتها $2 \\times 3$ مثلًا.'],
    ['إذا كان أحد صفوف المصفوفة المربعة كله أصفارًا فإن محددتها تساوي صفرًا.', 'كل حد في فك المحددة يحتوي عنصرًا من هذا الصف فيساوي صفرًا.'],
    ['في قاعدة كرامر: $x = \\dfrac{D_x}{D}$ بشرط $D \\neq 0$.', 'هذه هي صيغة كرامر للمتغير $x$.'],
    ['تُستعمل قاعدة كرامر لحل نظام خطي عندما تكون محددة مصفوفة المعاملات لا تساوي صفرًا.', 'عند $D = 0$ لا يوجد حل وحيد.'],
    ['محددة مصفوفة الوحدة $\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$ تساوي $1$.', '$1 \\cdot 1 - 0 \\cdot 0 = 1$.'],
  ];
  const FALSE_ST = [
    ['محددة المصفوفة $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$ تساوي $ad + bc$.', 'الصحيح $ad - bc$ (نطرح ولا نجمع).'],
    ['يمكن إيجاد محددة مصفوفة رتبتها $2 \\times 3$.', 'المحددة للمصفوفات المربعة فقط.'],
    ['إذا كانت $D = 0$ فإن قاعدة كرامر تعطي حلًا وحيدًا دائمًا.', 'القسمة على $D = 0$ غير معرّفة فلا يوجد حل وحيد.'],
    ['في قاعدة كرامر: $x = \\dfrac{D}{D_x}$.', 'الصحيح $x = \\dfrac{D_x}{D}$.'],
    ['محددة المصفوفة $\\begin{bmatrix} 2 & 4 \\\\ 1 & 2 \\end{bmatrix}$ تساوي $8$.', '$2 \\cdot 2 - 4 \\cdot 1 = 0$.'],
    ['محددة مصفوفة الوحدة $\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$ تساوي $0$.', 'تساوي $1 \\cdot 1 - 0 \\cdot 0 = 1$.'],
  ];

  E.register('2-4', [

    /* 1) محددة 2×2 */
    {
      id: 'det2', make() {
        const A = U.matRand(2, 2, -9, 9), D = U.det2(A), [a, b] = A[0], [c, d] = A[1];
        const wrong = U.uniq([a * d + b * c, b * c - a * d, a * c - b * d, a * b - c * d, a * d, D + 2, D - 2].filter(v => v !== D)).map(String);
        return {
          stem: `أوجد قيمة المحددة $${V(A)}$.`,
          correct: `${D}`, wrong,
          solution: [`محددة $2 \\times 2$: نضرب عنصري القطر الرئيس ونطرح منه حاصل ضرب عنصري القطر الآخر.`, `$${V(A)} = ${U.p(a)} \\cdot ${U.p(d)} - ${U.p(b)} \\cdot ${U.p(c)}$`, `$= ${a * d} - ${U.p(b * c)} = ${D}$`],
          verify: () => D === a * d - b * c && D === -(c * b - d * a),
        };
      },
    },

    /* 2) محددة 3×3 */
    {
      id: 'det3', make() {
        const A = U.matRand(3, 3, -3, 4), D = U.det3(A);
        const [[a, b, c], [d, e, f], [g, h, i]] = A, m1 = e * i - f * h, m2 = d * i - f * g, m3 = d * h - e * g;
        const t1 = a * m1, t2 = b * m2, t3 = c * m3;
        const cands = [t1 + t2 + t3, t1 - t2 - t3, -D, D + 1, D - 1, D + 2, D - 2, t1 - t2];
        const wrong = U.uniq(cands.filter(v => v !== D)).map(String);
        return {
          stem: `أوجد قيمة المحددة $${V(A)}$.`,
          correct: `${D}`, wrong,
          solution: [`نفك المحددة على الصف الأول بإشارات $+\\ -\\ +$:`, `$D = ${U.p(a)}\\begin{vmatrix} ${e} & ${f} \\\\ ${h} & ${i} \\end{vmatrix} - ${U.p(b)}\\begin{vmatrix} ${d} & ${f} \\\\ ${g} & ${i} \\end{vmatrix} + ${U.p(c)}\\begin{vmatrix} ${d} & ${e} \\\\ ${g} & ${h} \\end{vmatrix}$`, `$D = ${U.p(a)}(${m1}) - ${U.p(b)}(${m2}) + ${U.p(c)}(${m3}) = ${t1} - ${U.p(t2)} + ${U.p(t3)} = ${D}$`],
          verify: () => D === sarrus(A),
        };
      },
    },

    /* 3) مجهول من قيمة المحددة */
    {
      id: 'det-unknown', make() {
        const pos = U.int(0, 1), x = U.nz(-6, 6), p = U.nz(-6, 6), q = U.nz(-5, 5), r = U.nz(-5, 5);
        // pos 0: [[x,p],[q,r]] → x·r − p·q ;  pos 1: [[p,x],[q,r]] → p·r − x·q
        const D = pos === 0 ? x * r - p * q : p * r - x * q;
        const A = pos === 0 ? [['x', p], [q, r]] : [[p, 'x'], [q, r]];
        const coef = pos === 0 ? r : -q, rest = pos === 0 ? -p * q : p * r;
        const cands = U.near(x, [-x, (D - rest) / -coef, (D + rest) / coef]).filter(Number.isInteger);
        return {
          stem: `إذا كانت $${V(A)} = ${D}$ فأوجد قيمة $x$.`,
          correct: `${x}`, wrong: cands.map(String),
          solution: [pos === 0 ? `نفك المحددة: $x \\cdot ${U.p(r)} - ${U.p(p)} \\cdot ${U.p(q)} = ${D}$.` : `نفك المحددة: $${U.p(p)} \\cdot ${U.p(r)} - x \\cdot ${U.p(q)} = ${D}$.`, `$${U.expr([[coef, 'x'], [rest, '']])} = ${D}$ ، إذن $${U.expr([[coef, 'x']])} = ${D - rest}$.`, `$x = ${x}$.`],
          verify: () => (pos === 0 ? x * r - p * q : p * r - x * q) === D,
        };
      },
    },

    /* 4) أي المصفوفات محددتها صفر؟ */
    {
      id: 'det-zero', make() {
        const a = U.nz(-5, 5), b = U.nz(-5, 5), k = U.pick([2, 3, -1, -2]), S = [[a, b], [k * a, k * b]];
        const bad = [];
        for (let t = 0; t < 30 && bad.length < 3; t++) {
          const m = S.map(row => row.slice()), i = U.int(0, 1), j = U.int(0, 1);
          m[i][j] += U.pick([-1, 1, 2]);
          if (U.det2(m) !== 0 && !bad.some(o => U.matKey(o) === U.matKey(m))) bad.push(m);
        }
        if (bad.length < 3) throw new Error('لا توجد خيارات كافية: det-zero');
        return {
          stem: 'أي المصفوفات الآتية محددتها تساوي صفرًا؟',
          correct: `$${M(S)}$`, wrong: bad.map(m => `$${M(m)}$`),
          solution: [`نحسب محددة كل مصفوفة $ad - bc$.`, `$${V(S)} = ${a} \\cdot ${U.p(k * b)} - ${U.p(b)} \\cdot ${U.p(k * a)} = ${U.det2(S)}$ ، فالصف الثاني مضاعف للصف الأول (مضروب في $${k}$).`, `أما المصفوفات الأخرى فمحدداتها ${bad.map(m => U.det2(m)).join(' ، ')} وكلها لا تساوي صفرًا.`],
          verify: () => U.det2(S) === 0 && bad.every(m => m[0][0] * m[1][1] - m[0][1] * m[1][0] !== 0),
        };
      },
    },

    /* 5) مساحة مثلث بالمحددة */
    {
      id: 'area-triangle', make() {
        let P, D;
        do { P = [[U.int(-4, 6), U.int(-4, 6)], [U.int(-4, 6), U.int(-4, 6)], [U.int(-4, 6), U.int(-4, 6)]]; D = U.det3(P.map(p => [p[0], p[1], 1])); } while (D === 0);
        const area2 = Math.abs(D), t = n => `$${fr(n, 2)}$ وحدة مربعة`;
        const cands = [area2, -D / 2 === area2 / 2 ? area2 / 2 + 1 : -D / 2, area2 / 2 + 1, area2 / 2 - 1, area2 + 2].filter(v => v > 0 && v !== area2 / 2);
        const wrong = U.uniq(cands.map(v => `$${v === area2 ? area2 : U.frTex(Math.round(v * 2), 2)}$ وحدة مربعة`));
        const mt = P.map(p => [p[0], p[1], 1]);
        return {
          stem: `أوجد مساحة المثلث الذي رؤوسه $(${P[0][0]}, ${P[0][1]})$ و $(${P[1][0]}, ${P[1][1]})$ و $(${P[2][0]}, ${P[2][1]})$.`,
          correct: t(area2), wrong,
          solution: [`المساحة $= \\frac{1}{2}\\left|\\,${V(mt)}\\,\\right|$.`, `قيمة المحددة $= ${D}$.`, `المساحة $= \\frac{1}{2} \\cdot ${area2} = ${fr(area2, 2)}$ وحدة مربعة (المساحة موجبة دائمًا لذلك نأخذ القيمة المطلقة).`],
          verify: () => { const [[x1, y1], [x2, y2], [x3, y3]] = P; return Math.abs(x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)) === area2; },
        };
      },
    },

    /* 6) حل نظام بقاعدة كرامر */
    {
      id: 'cramer-solve', make() {
        const s = system(), ask = U.pick(['x', 'y']);
        const val = ask === 'x' ? s.x : s.y, Dv = ask === 'x' ? s.Dx : s.Dy;
        const wrongDx = s.c1 * s.b2 + s.c2 * s.b1, wrongDy = s.a1 * s.c2 + s.a2 * s.c1;
        const cands = [ask === 'x' ? s.y : s.x, -val, `${fr(ask === 'x' ? wrongDx : wrongDy, s.D)}`, `${fr(Dv, -s.D)}`, `${fr(Dv, 1)}`, val + 1, val - 1].map(String).filter(v => v !== String(val));
        return {
          stem: `استعمل قاعدة كرامر لإيجاد قيمة $${ask}$ في النظام:\n$$${sysTex(s)}$$`,
          correct: `${val}`, wrong: U.uniq(cands),
          solution: [`$D = ${V([[s.a1, s.b1], [s.a2, s.b2]])} = ${s.D}$ (محددة مصفوفة المعاملات، ولا تساوي صفرًا).`, ask === 'x' ? `$D_x = ${V([[s.c1, s.b1], [s.c2, s.b2]])} = ${s.Dx}$ (نضع عمود الثوابت مكان عمود $x$).` : `$D_y = ${V([[s.a1, s.c1], [s.a2, s.c2]])} = ${s.Dy}$ (نضع عمود الثوابت مكان عمود $y$).`, `$${ask} = \\dfrac{D_${ask}}{D} = \\dfrac{${Dv}}{${s.D}} = ${val}$.`],
          verify: () => s.a1 * s.x + s.b1 * s.y === s.c1 && s.a2 * s.x + s.b2 * s.y === s.c2 && Dv === val * s.D,
        };
      },
    },

    /* 7) تكوين Dx أو Dy */
    {
      id: 'cramer-setup', make() {
        const s = system(), ask = U.pick(['x', 'y']);
        const A = [[s.a1, s.b1], [s.a2, s.b2]], C = [[s.c1], [s.c2]];
        const right = ask === 'x' ? [[s.c1, s.b1], [s.c2, s.b2]] : [[s.a1, s.c1], [s.a2, s.c2]];
        const other = ask === 'x' ? [[s.a1, s.c1], [s.a2, s.c2]] : [[s.c1, s.b1], [s.c2, s.b2]];
        const cands = [other, A, ask === 'x' ? [[s.b1, s.c1], [s.b2, s.c2]] : [[s.c1, s.a1], [s.c2, s.a2]]];
        const wrong = cands.map(m => `$${V(m)}$`);
        return {
          stem: `في النظام:\n$$${sysTex(s)}$$\nأي المحددات الآتية تمثل $D_${ask}$ ؟`,
          correct: `$${V(right)}$`, wrong,
          solution: [`لإيجاد $D_${ask}$ نأخذ محددة مصفوفة المعاملات ونستبدل عمود معاملات $${ask}$ بعمود الثوابت $${M(C)}$.`, `الصحيح: $D_${ask} = ${V(right)}$.`, `الخيارات الأخرى إما أنها $D_${ask === 'x' ? 'y' : 'x'}$ أو $D$ نفسها أو أنها بترتيب أعمدة خاطئ.`],
          verify: () => { const v = U.det2(right); return ask === 'x' ? v === s.Dx : v === s.Dy; },
        };
      },
    },

    /* 8) مسألة لفظية بقاعدة كرامر */
    {
      id: 'cramer-word', make() {
        let s;
        for (;;) {
          const m1 = U.int(1, 6), n1 = U.int(1, 6), m2 = U.int(1, 6), n2 = U.int(1, 6), p = U.int(2, 9), q = U.int(2, 9);
          if (m1 * n2 - m2 * n1 === 0 || p === q || m1 === m2) continue;
          s = { m1, n1, m2, n2, p, q, T1: m1 * p + n1 * q, T2: m2 * p + n2 * q }; break;
        }
        const ask = U.pick(['القلم', 'الدفتر']), val = ask === 'القلم' ? s.p : s.q, other = ask === 'القلم' ? s.q : s.p;
        const D = s.m1 * s.n2 - s.m2 * s.n1, Dx = s.T1 * s.n2 - s.T2 * s.n1, Dy = s.m1 * s.T2 - s.m2 * s.T1;
        const wrong = U.uniq([other, val + 1, val - 1, val + 2].filter(v => v > 0 && v !== val)).map(v => U.riyal(v));
        return {
          stem: `اشترى سالم ${cnt(s.m1, 'قلمًا', 'قلمين', 'أقلام')} و${cnt(s.n1, 'دفترًا', 'دفترين', 'دفاتر')} بمبلغ ${U.riyal(s.T1)}، واشترى خالد ${cnt(s.m2, 'قلمًا', 'قلمين', 'أقلام')} و${cnt(s.n2, 'دفترًا', 'دفترين', 'دفاتر')} بمبلغ ${U.riyal(s.T2)}. باستعمال قاعدة كرامر، ما سعر ${ask} الواحد؟`,
          correct: U.riyal(val), wrong,
          solution: [`نفرض أن سعر القلم $x$ وسعر الدفتر $y$، فنحصل على النظام: $${U.sys([`${U.expr([[s.m1, 'x'], [s.n1, 'y']])} = ${s.T1}`, `${U.expr([[s.m2, 'x'], [s.n2, 'y']])} = ${s.T2}`])}$.`, `$D = ${D}$ ، $D_x = ${Dx}$ ، $D_y = ${Dy}$.`, ask === 'القلم' ? `سعر القلم $x = \\dfrac{${Dx}}{${D}} = ${s.p}$ ، وسعر الدفتر $y = \\dfrac{${Dy}}{${D}} = ${s.q}$.` : `سعر الدفتر $y = \\dfrac{${Dy}}{${D}} = ${s.q}$ ، وسعر القلم $x = \\dfrac{${Dx}}{${D}} = ${s.p}$.`],
          verify: () => s.m1 * s.p + s.n1 * s.q === s.T1 && s.m2 * s.p + s.n2 * s.q === s.T2 && Dx === s.p * D && Dy === s.q * D,
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
