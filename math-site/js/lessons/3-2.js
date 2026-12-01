/* =====================================================================
   lessons/3-2.js — مولّد أسئلة الدرس 3-2:
   القانون العام والمميز، ومجموع الجذرين وحاصل ضربهما
   ---------------------------------------------------------------------
   يغطي: حساب المميز، نوع الجذور، الحل بالقانون العام (جذور صحيحة ومركبة)،
   مجموع الجذرين وحاصل ضربهما، تكوين المعادلة من جذريها، وإيجاد معامل مجهول.
   التحقق المستقل: نعوّض الجذور في المعادلة، ونحسب مجموع الجذور وحاصل ضربها بالأعداد المركبة.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, fr = (n, d) => U.frTex(n, d);
  const eq0 = s => s.replace(/\$$/, ' = 0$');
  const quad = (a, b, c) => U.poly([a, b, c]);
  const isSq = n => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  // جذور معادلة تربيعية كأعداد مركبة تقريبية: [[re,im],[re,im]]
  const roots = (a, b, c) => { const D = b * b - 4 * a * c; return D >= 0 ? [[(-b + Math.sqrt(D)) / (2 * a), 0], [(-b - Math.sqrt(D)) / (2 * a), 0]] : [[-b / (2 * a), Math.sqrt(-D) / (2 * a)], [-b / (2 * a), -Math.sqrt(-D) / (2 * a)]]; };
  const pm = (p, q) => `${p === 0 ? '' : p}\\pm ${q === 1 ? '' : q}i`;

  const TRUE_ST = [
    ['المميز للمعادلة $ax^2 + bx + c = 0$ هو $\\Delta = b^2 - 4ac$.', 'هذا هو تعريف المميز.'],
    ['إذا كان $\\Delta < 0$ فللمعادلة التربيعية جذران مركبان غير حقيقيين.', 'الجذر التربيعي لعدد سالب غير حقيقي.'],
    ['إذا كان $\\Delta = 0$ فللمعادلة جذر حقيقي مكرر.', '$\\pm\\sqrt{0} = 0$ فيتساوى الجذران.'],
    ['مجموع جذري $ax^2 + bx + c = 0$ يساوي $-\\dfrac{b}{a}$.', 'من القانون العام نجمع الجذرين فيبقى $-\\dfrac{b}{a}$.'],
    ['حاصل ضرب جذري $ax^2 + bx + c = 0$ يساوي $\\dfrac{c}{a}$.', 'من القانون العام يبقى $\\dfrac{c}{a}$.'],
    ['إذا كان $\\Delta$ مربعًا كاملًا موجبًا والمعاملات أعدادًا نسبية فالجذران نسبيان.', 'الجذر التربيعي للمميز عدد نسبي.'],
  ];
  const FALSE_ST = [
    ['المميز للمعادلة $ax^2 + bx + c = 0$ هو $b^2 + 4ac$.', 'الصحيح $b^2 - 4ac$.'],
    ['إذا كان $\\Delta > 0$ فللمعادلة جذران مركبان غير حقيقيين.', 'عندما $\\Delta > 0$ يكون الجذران حقيقيين مختلفين.'],
    ['إذا كان $\\Delta = 0$ فللمعادلة جذران حقيقيان مختلفان.', 'يكون للمعادلة جذر حقيقي مكرر.'],
    ['مجموع جذري $ax^2 + bx + c = 0$ يساوي $\\dfrac{b}{a}$.', 'الصحيح $-\\dfrac{b}{a}$.'],
    ['حاصل ضرب جذري $ax^2 + bx + c = 0$ يساوي $-\\dfrac{c}{a}$.', 'الصحيح $\\dfrac{c}{a}$.'],
    ['إذا كان $\\Delta < 0$ فللمعادلة جذران حقيقيان مختلفان.', 'المميز السالب يعني جذرين مركبين.'],
  ];

  E.register('3-2', [

    /* 1) قيمة المميز */
    {
      id: 'discriminant', make() {
        const a = U.nz(-4, 5), b = U.int(-9, 9), c = U.nz(-9, 9), D = b * b - 4 * a * c;
        return {
          stem: `أوجد قيمة المميز للمعادلة $${quad(a, b, c)} = 0$.`,
          correct: `${D}`, wrong: U.uniq([b * b + 4 * a * c, -D, b * b - 2 * a * c, b - 4 * a * c, D + 4, D - 4].filter(v => v !== D)).map(String),
          solution: [`المميز $\\Delta = b^2 - 4ac$ حيث $a = ${a}$ و $b = ${b}$ و $c = ${c}$.`, `$\\Delta = (${b})^2 - 4(${a})(${c}) = ${b * b} - ${U.p(4 * a * c)} = ${D}$.`],
          verify: () => Math.abs(D + 4 * a * U.polyEval([a, b, c], -b / (2 * a))) < 1e-9,
        };
      },
    },

    /* 2) نوع الجذور */
    {
      id: 'root-type', make() {
        const kind = U.pick(['rat', 'irr', 'dbl', 'cx']), names = { rat: 'جذران حقيقيان نسبيان مختلفان', irr: 'جذران حقيقيان غير نسبيين مختلفان', dbl: 'جذر حقيقي واحد مكرر', cx: 'جذران مركبان غير حقيقيين' };
        let a, b, c;
        if (kind === 'rat') { a = U.pick([1, 2, 3]); let r1, r2; do { r1 = U.int(-6, 6); r2 = U.int(-6, 6); } while (r1 === r2); b = -a * (r1 + r2); c = a * r1 * r2; if (c === 0) return this.make(); }
        else if (kind === 'dbl') { a = U.pick([1, 2, 3]); const r = U.nz(-6, 6); b = -2 * a * r; c = a * r * r; }
        else { do { a = U.nz(-4, 4); b = U.int(-9, 9); c = U.nz(-9, 9); } while (kind === 'irr' ? !(b * b - 4 * a * c > 0 && !isSq(b * b - 4 * a * c)) : !(b * b - 4 * a * c < 0)); }
        const D = b * b - 4 * a * c;
        return {
          stem: `ما نوع جذري المعادلة $${quad(a, b, c)} = 0$ ؟`,
          correct: names[kind], wrong: Object.keys(names).filter(k => k !== kind).map(k => names[k]),
          solution: [`$\\Delta = (${b})^2 - 4(${a})(${c}) = ${D}$.`, D < 0 ? 'المميز سالب ← جذران مركبان غير حقيقيين.' : D === 0 ? 'المميز يساوي صفرًا ← جذر حقيقي واحد مكرر.' : isSq(D) ? `المميز موجب ومربع كامل ($${Math.sqrt(D)}^2$) ← جذران حقيقيان نسبيان مختلفان.` : 'المميز موجب وليس مربعًا كاملًا ← جذران حقيقيان غير نسبيين مختلفان.'],
          verify: () => { const r = roots(a, b, c), real = r[0][1] === 0, rational = real && Math.abs(r[0][0] * 2 * a - Math.round(r[0][0] * 2 * a)) < 1e-9; return kind === 'cx' ? !real : kind === 'dbl' ? real && Math.abs(r[0][0] - r[1][0]) < 1e-9 : kind === 'rat' ? rational && Math.abs(r[0][0] - r[1][0]) > 1e-9 : real && !rational; },
        };
      },
    },

    /* 3) الحل بالقانون العام (جذران صحيحان) */
    {
      id: 'solve-quadratic', make() {
        const a = U.pick([1, 1, 2, 3]); let r1, r2; do { r1 = U.nz(-7, 7); r2 = U.nz(-7, 7); } while (r1 === r2);
        const b = -a * (r1 + r2), c = a * r1 * r2, D = b * b - 4 * a * c, s = Math.sqrt(D);
        const good = U.sortedSet([r1, r2]);
        const cands = [[-r1, -r2], [r1, -r2], [-r1, r2], [r1 + 1, r2], [r1, r2 - 1]].map(p => U.sortedSet(p));
        return {
          stem: `حل المعادلة $${quad(a, b, c)} = 0$ باستعمال القانون العام.`,
          correct: `$${good}$`, wrong: U.uniq(cands.filter(t => t !== good)).map(t => `$${t}$`),
          solution: [`$a = ${a}$ ، $b = ${b}$ ، $c = ${c}$ ، والقانون العام $x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.`, `$\\Delta = ${D}$ و $\\sqrt{\\Delta} = ${s}$.`, `$x = \\dfrac{${-b} \\pm ${s}}{${2 * a}}$ ، إذن $x = ${(-b + s) / (2 * a)}$ أو $x = ${(-b - s) / (2 * a)}$.`],
          verify: () => U.polyEval([a, b, c], r1) === 0 && U.polyEval([a, b, c], r2) === 0,
        };
      },
    },

    /* 4) الحل في الأعداد المركبة */
    {
      id: 'solve-complex', make() {
        const p = U.int(-5, 5), q = U.int(1, 5), b = -2 * p, c = p * p + q * q, good = pm(p, q);
        const wrong = U.uniq([pm(-p, q), `${p}\\pm ${q}`, pm(p, q + 1), `${q}\\pm ${p === 0 ? 1 : p}i`, pm(p + 1, q), `${-p}\\pm ${q}`].filter(t => t !== good)).map(t => `$x = ${t}$`);
        return {
          stem: `حل المعادلة $${quad(1, b, c)} = 0$ في مجموعة الأعداد المركبة.`,
          correct: `$x = ${good}$`, wrong,
          solution: [`$\\Delta = (${b})^2 - 4(1)(${c}) = ${b * b - 4 * c}$ وهو سالب فالجذران مركبان.`, `$\\sqrt{\\Delta} = \\sqrt{-${4 * q * q}} = ${2 * q}i$.`, `$x = \\dfrac{${-b} \\pm ${2 * q}i}{2} = ${good}$.`],
          verify: () => { const z = [p, q], z2 = [p * p - q * q, 2 * p * q]; return z2[0] + b * p + c === 0 && z2[1] + b * q === 0; },
        };
      },
    },

    /* 5) مجموع الجذرين أو حاصل ضربهما */
    {
      id: 'sum-product', make() {
        const a = U.pick([1, 2, 3, 4, 5]), b = U.nz(-9, 9), c = U.nz(-9, 9), askSum = U.pick([true, false]);
        const val = askSum ? fr(-b, a) : fr(c, a);
        const cands = askSum ? [fr(b, a), fr(-c, a), fr(c, a), fr(-a, b)] : [fr(-c, a), fr(b, a), fr(-b, a), fr(c, b)];
        return {
          stem: `بدون حل المعادلة $${quad(a, b, c)} = 0$ ، أوجد ${askSum ? 'مجموع' : 'حاصل ضرب'} جذريها.`,
          correct: `$${val}$`, wrong: U.uniq(cands.filter(t => t !== val)).map(t => `$${t}$`),
          solution: [`$a = ${a}$ ، $b = ${b}$ ، $c = ${c}$.`, askSum ? `مجموع الجذرين $= -\\dfrac{b}{a} = -\\dfrac{${b}}{${a}} = ${val}$.` : `حاصل ضرب الجذرين $= \\dfrac{c}{a} = \\dfrac{${c}}{${a}} = ${val}$.`],
          verify: () => { const [r1, r2] = roots(a, b, c), s = [r1[0] + r2[0], r1[1] + r2[1]], p = [r1[0] * r2[0] - r1[1] * r2[1], r1[0] * r2[1] + r1[1] * r2[0]]; const want = askSum ? -b / a : c / a; return Math.abs((askSum ? s[0] : p[0]) - want) < 1e-9; },
        };
      },
    },

    /* 6) تكوين معادلة من جذريها */
    {
      id: 'form-from-roots', make() {
        let r1, r2; do { r1 = U.nz(-7, 7); r2 = U.nz(-7, 7); } while (r1 === r2);
        const S = r1 + r2, P = r1 * r2, o = U.polyOpts([1, -S, P], [[1, S, P], [1, -S, -P], [1, S, -P]]);
        return {
          stem: `اكتب المعادلة التربيعية التي جذراها $${r1}$ و $${r2}$.`,
          correct: eq0(o.correct), wrong: o.wrong.map(eq0),
          solution: [`المجموع $S = ${r1} + ${U.p(r2)} = ${S}$ والضرب $P = ${r1} \\cdot ${U.p(r2)} = ${P}$.`, `نعوّض في $x^2 - Sx + P = 0$: $x^2 - (${S})x + (${P}) = 0$.`, `$${U.poly([1, -S, P])} = 0$.`],
          verify: () => U.polyEval([1, -S, P], r1) === 0 && U.polyEval([1, -S, P], r2) === 0,
        };
      },
    },

    /* 7) معامل مجهول من المجموع أو الضرب */
    {
      id: 'find-k', make() {
        const a = U.pick([1, 2, 3, 4]), askSum = U.pick([true, false]), v = U.nz(-8, 8);
        const k = askSum ? -a * v : a * v;
        return {
          stem: askSum ? `إذا كان مجموع جذري المعادلة $${U.expr([[a, 'x^2']])} + kx + 5 = 0$ يساوي $${v}$ فما قيمة $k$ ؟` : `إذا كان حاصل ضرب جذري المعادلة $${U.expr([[a, 'x^2'], [3, 'x']])} + k = 0$ يساوي $${v}$ فما قيمة $k$ ؟`,
          correct: `${k}`, wrong: U.uniq([-k, v, a * v + 1, k + a, k + 2, 0].filter(t => t !== k).map(String)),
          solution: askSum ? [`مجموع الجذرين $= -\\dfrac{b}{a} = -\\dfrac{k}{${a}} = ${v}$.`, `$k = ${-a} \\cdot ${U.p(v)} = ${k}$.`] : [`حاصل ضرب الجذرين $= \\dfrac{c}{a} = \\dfrac{k}{${a}} = ${v}$.`, `$k = ${a} \\cdot ${U.p(v)} = ${k}$.`],
          verify: () => (askSum ? -k / a === v : k / a === v),
        };
      },
    },

    /* 8) قيمة k لجذر مكرر */
    {
      id: 'discriminant-k', make() {
        const a = U.pick([1, 2, 3, 4]), m = U.nz(-4, 4), b = 2 * a * m, k = a * m * m;
        return {
          stem: `ما قيمة $k$ التي تجعل للمعادلة $${U.expr([[a, 'x^2'], [b, 'x']])} + k = 0$ جذرًا حقيقيًا مكررًا؟`,
          correct: `${k}`, wrong: U.near(k, [b, -k, b * b]).filter(w => w !== k && w !== 0).map(String),
          solution: [`الجذر المكرر يعني $\\Delta = 0$.`, `$\\Delta = (${b})^2 - 4(${a})(k) = ${b * b} - ${4 * a}k = 0$.`, `$${4 * a}k = ${b * b}$ ، إذن $k = ${k}$.`],
          verify: () => b * b - 4 * a * k === 0,
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
