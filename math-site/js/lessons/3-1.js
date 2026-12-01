/* =====================================================================
   lessons/3-1.js — مولّد أسئلة الدرس 3-1: الأعداد المركبة
   ---------------------------------------------------------------------
   يغطي: قوى i، جمع وطرح وضرب وقسمة الأعداد المركبة، المرافق،
   تبسيط الجذر التربيعي لعدد سالب، وتساوي عددين مركبين.
   التحقق المستقل: نحسب بحلقات صحيحة (ضرب مركب بالتعريف) بدل صيغ المولّد.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U;
  const T = (a, b) => `$${U.cx(a, b)}$`;
  const mulC = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];       // ضرب مركب بالتعريف
  const pairs = (list, ok) => U.uniq(list.filter(p => !(p[0] === ok[0] && p[1] === ok[1])).map(p => T(p[0], p[1])));
  // s√m·i بصيغة LaTeX
  const radi = (s, m) => (m === 1 ? (s === 1 ? 'i' : `${s}i`) : `${s === 1 ? '' : s}\\sqrt{${m}}\\, i`);

  const TRUE_ST = [
    ['$i^2 = -1$.', 'هذا هو تعريف الوحدة التخيلية $i$ ($i = \\sqrt{-1}$).'],
    ['مرافق العدد المركب $a + bi$ هو $a - bi$.', 'نغيّر إشارة الجزء التخيلي فقط.'],
    ['حاصل ضرب العدد المركب في مرافقه عدد حقيقي.', '$(a + bi)(a - bi) = a^2 + b^2$.'],
    ['$i^4 = 1$.', '$i^4 = (i^2)^2 = (-1)^2 = 1$.'],
    ['كل عدد حقيقي هو عدد مركب.', 'العدد الحقيقي $a$ يساوي $a + 0i$.'],
    ['العددان $3 + 2i$ و $3 - 2i$ مرافقان لبعضهما.', 'جزآهما الحقيقيان متساويان وجزآهما التخيليان متعاكسان.'],
  ];
  const FALSE_ST = [
    ['$i^2 = 1$.', 'الصحيح $i^2 = -1$.'],
    ['مرافق العدد المركب $a + bi$ هو $-a + bi$.', 'المرافق هو $a - bi$ (تتغير إشارة الجزء التخيلي فقط).'],
    ['حاصل ضرب العدد المركب في مرافقه عدد تخيلي دائمًا.', 'الناتج $a^2 + b^2$ وهو عدد حقيقي.'],
    ['$i^3 = i$.', '$i^3 = i^2 \\cdot i = -i$.'],
    ['الأعداد الحقيقية ليست أعدادًا مركبة.', 'الأعداد الحقيقية حالة خاصة من المركبة حين يكون الجزء التخيلي صفرًا.'],
    ['$\\sqrt{-9} = -3$.', '$\\sqrt{-9} = 3i$.'],
  ];

  E.register('3-1', [

    /* 1) قوى i */
    {
      id: 'i-power', make() {
        const n = U.int(5, 99), r = n % 4, names = ['1', 'i', '-1', '-i'];
        return {
          stem: `أوجد قيمة $i^{${n}}$.`,
          correct: `$${names[r]}$`, wrong: names.filter((_, k) => k !== r).map(t => `$${t}$`),
          solution: [`قوى $i$ تتكرر كل أربع مرات: $i$ ، $i^2 = -1$ ، $i^3 = -i$ ، $i^4 = 1$.`, `نقسم الأس على $4$: $${n} = 4 \\cdot ${Math.floor(n / 4)} + ${r}$.`, r === 0 ? `إذن $i^{${n}} = (i^4)^{${Math.floor(n / 4)}} = 1$.` : `إذن $i^{${n}} = (i^4)^{${Math.floor(n / 4)}} \\cdot i^{${r}} = ${names[r]}$.`],
          verify: () => { let z = [1, 0]; for (let k = 0; k < n; k++) z = mulC(z, [0, 1]); return z[0] === [1, 0, -1, 0][r] && z[1] === [0, 1, 0, -1][r]; },
        };
      },
    },

    /* 2) جمع وطرح */
    {
      id: 'cx-add', make() {
        const a = U.int(-9, 9), b = U.nz(-9, 9), c = U.int(-9, 9), d = U.nz(-9, 9), add = U.pick([true, false]);
        const res = add ? [a + c, b + d] : [a - c, b - d], other = add ? [a - c, b - d] : [a + c, b + d];
        const s = add ? '+' : '-';
        return {
          stem: `بسّط: $(${U.cx(a, b)}) ${s} (${U.cx(c, d)})$.`,
          correct: T(res[0], res[1]), wrong: pairs([other, [res[0], -res[1]], [-res[0], res[1]], [res[0], res[1] + 2], [res[0] + 2, res[1]]], res),
          solution: [`نجمع (أو نطرح) الأجزاء الحقيقية معًا والأجزاء التخيلية معًا.`, `الجزء الحقيقي: $${a} ${s} ${U.p(c)} = ${res[0]}$.`, `الجزء التخيلي: $${b} ${s} ${U.p(d)} = ${res[1]}$.`, `الناتج: $${U.cx(res[0], res[1])}$.`],
          verify: () => res[0] === (add ? a + c : a - c) && res[1] === (add ? b + d : b - d),
        };
      },
    },

    /* 3) ضرب عددين مركبين */
    {
      id: 'cx-mul', make() {
        const a = U.nz(-5, 5), b = U.nz(-5, 5), c = U.nz(-5, 5), d = U.nz(-5, 5), re = a * c - b * d, im = a * d + b * c;
        return {
          stem: `أوجد ناتج الضرب: $(${U.cx(a, b)})(${U.cx(c, d)})$.`,
          correct: T(re, im), wrong: pairs([[a * c + b * d, im], [re, a * d - b * c], [a * c + b * d, a * d - b * c], [re, -im], [-re, im]], [re, im]),
          solution: [`نوزّع الضرب: $(${U.cx(a, b)})(${U.cx(c, d)}) = ${a * c} ${a * d < 0 ? '-' : '+'} ${Math.abs(a * d)}i ${b * c < 0 ? '-' : '+'} ${Math.abs(b * c)}i ${b * d < 0 ? '-' : '+'} ${Math.abs(b * d)}i^2$.`, `نعوّض $i^2 = -1$: الحد الأخير يصير $${-b * d}$.`, `نجمع الأجزاء الحقيقية: $${a * c} + ${U.p(-b * d)} = ${re}$ والتخيلية: $${a * d} + ${U.p(b * c)} = ${im}$.`, `الناتج $${U.cx(re, im)}$.`],
          verify: () => { const z = mulC([a, b], [c, d]); return z[0] === re && z[1] === im; },
        };
      },
    },

    /* 4) مربع عدد مركب */
    {
      id: 'cx-square', make() {
        const a = U.nz(-6, 6), b = U.nz(-6, 6), re = a * a - b * b, im = 2 * a * b;
        return {
          stem: `أوجد $(${U.cx(a, b)})^2$.`,
          correct: T(re, im), wrong: pairs([[a * a + b * b, im], [re, a * b], [a * a + b * b, a * b], [re, -im], [a * a, b * b]], [re, im]),
          solution: [`$(${U.cx(a, b)})^2 = (${U.cx(a, b)})(${U.cx(a, b)})$.`, `$= ${a * a} + ${U.p(2 * a * b)}i + ${U.p(b * b)}i^2 = ${a * a} + ${U.p(2 * a * b)}i - ${b * b}$.`, `الناتج $${U.cx(re, im)}$ (لأن $i^2 = -1$).`],
          verify: () => { const z = mulC([a, b], [a, b]); return z[0] === re && z[1] === im; },
        };
      },
    },

    /* 5) المرافق */
    {
      id: 'conjugate', make() {
        const a = U.nz(-9, 9), b = U.nz(-9, 9);
        return {
          stem: `ما مرافق العدد المركب $${U.cx(a, b)}$ ؟`,
          correct: T(a, -b), wrong: pairs([[-a, b], [-a, -b], [b, a], [a, b + 1]], [a, -b]),
          solution: [`مرافق العدد $a + bi$ هو $a - bi$: نبقي الجزء الحقيقي كما هو ونغيّر إشارة الجزء التخيلي.`, `مرافق $${U.cx(a, b)}$ هو $${U.cx(a, -b)}$.`],
        };
      },
    },

    /* 6) العدد في مرافقه */
    {
      id: 'conj-product', make() {
        const a = U.nz(-8, 8), b = U.nz(-8, 8), v = a * a + b * b;
        return {
          stem: `أوجد $(${U.cx(a, b)})(${U.cx(a, -b)})$.`,
          correct: `$${v}$`, wrong: U.near(v, [a * a - b * b, (a + b) * (a + b), 2 * a * b]).filter(w => w !== v).map(w => `$${w}$`),
          solution: [`العددان مرافقان، وحاصل ضربهما $(a + bi)(a - bi) = a^2 - b^2i^2 = a^2 + b^2$.`, `$= ${a * a} + ${b * b} = ${v}$.`],
          verify: () => { const z = mulC([a, b], [a, -b]); return z[0] === v && z[1] === 0; },
        };
      },
    },

    /* 7) قسمة عددين مركبين */
    {
      id: 'cx-div', make() {
        const c = U.int(-4, 4), d = U.nz(-4, 4); let r, s;
        do { r = U.int(-5, 5); s = U.int(-5, 5); } while (r === 0 && s === 0);
        const num = mulC([r, s], [c, d]), den = c * c + d * d;
        return {
          stem: `بسّط: $\\dfrac{${U.cx(num[0], num[1])}}{${U.cx(c, d)}}$.`,
          correct: T(r, s), wrong: pairs([[r, -s], [-r, s], [s, r], [r + 1, s], [r, s + 1]], [r, s]),
          solution: [`نضرب البسط والمقام في مرافق المقام $${U.cx(c, -d)}$.`, `المقام: $(${U.cx(c, d)})(${U.cx(c, -d)}) = ${den}$.`, `البسط: $(${U.cx(num[0], num[1])})(${U.cx(c, -d)}) = ${r * den}${s * den < 0 ? ' - ' : ' + '}${Math.abs(s * den)}i$.`, `الناتج: $\\dfrac{${U.cx(r * den, s * den)}}{${den}} = ${U.cx(r, s)}$.`],
          verify: () => { const back = mulC([r, s], [c, d]); return back[0] === num[0] && back[1] === num[1] && num[0] * c + num[1] * d === r * den && num[1] * c - num[0] * d === s * den; },
        };
      },
    },

    /* 8) الجذر التربيعي لعدد سالب */
    {
      id: 'sqrt-neg', make() {
        const s = U.int(1, 9), m = U.pick([1, 1, 2, 3, 5, 6, 7]), n = s * s * m, good = radi(s, m);
        const cands = [U.radExpr([[s, m]]), `-${good}`, radi(s * m, 1), `${s + 1}i`, `${s + 2}i`, m === 1 ? `${s * s}i` : radi(s + m, 1)];
        const wrong = U.uniq(cands.filter(t => t !== good)).map(t => `$${t}$`);
        return {
          stem: `اكتب $\\sqrt{-${n}}$ بالصورة المبسطة باستعمال $i$.`,
          correct: `$${good}$`, wrong,
          solution: [`$\\sqrt{-${n}} = \\sqrt{-1} \\cdot \\sqrt{${n}} = i\\sqrt{${n}}$.`, m === 1 ? `$\\sqrt{${n}} = ${s}$ ، إذن الناتج $${good}$.` : `$\\sqrt{${n}} = \\sqrt{${s * s} \\cdot ${m}} = ${s === 1 ? '' : s}\\sqrt{${m}}$ ، إذن الناتج $${good}$.`],
          verify: () => { const [o, i2] = U.sqrtSimp(n); return o === s && i2 === m; },
        };
      },
    },

    /* 9) تساوي عددين مركبين */
    {
      id: 'cx-equal', make() {
        const x = U.nz(-6, 6), y = U.nz(-6, 6), a1 = U.pick([1, 2, 3, -1, -2]), b1 = U.int(-5, 5), a2 = U.pick([1, 2, 3, -1, -2]), b2 = U.int(-5, 5);
        const ask = U.pick(['x', 'y']), vx = a1 * x + b1, vy = a2 * y + b2;
        const val = ask === 'x' ? x : y;
        return {
          stem: `إذا كان $(${U.lin(a1, b1, 'x')}) + (${U.lin(a2, b2, 'y')})i = ${U.cx(vx, vy)}$ فأوجد قيمة $${ask}$.`,
          correct: `${val}`, wrong: U.near(val, [x + y, ask === 'x' ? y : x]).map(String),
          solution: [`عددان مركبان متساويان: جزآهما الحقيقيان متساويان وجزآهما التخيليان متساويان.`, ask === 'x' ? `الجزء الحقيقي: $${U.lin(a1, b1, 'x')} = ${vx}$ ، إذن $${U.expr([[a1, 'x']])} = ${vx - b1}$.` : `الجزء التخيلي: $${U.lin(a2, b2, 'y')} = ${vy}$ ، إذن $${U.expr([[a2, 'y']])} = ${vy - b2}$.`, `$${ask} = ${val}$.`],
          verify: () => a1 * x + b1 === vx && a2 * y + b2 === vy,
        };
      },
    },

    /* 10) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 11) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
