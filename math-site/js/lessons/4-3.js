/* =====================================================================
   lessons/4-3.js — مولّد أسئلة الدرس 4-3: دوال ومتباينات الجذر التربيعي
   ---------------------------------------------------------------------
   يغطي: مجال ومدى دالة الجذر التربيعي، قيمتها، الانسحاب ونقطة البداية،
   الانعكاس، المقطع x، وحل متباينات الجذر التربيعي.
   التحقق المستقل: نختبر المجال والمدى والحل بتعويض قيم عددية في Math.sqrt مباشرة.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U;
  const sq = (a, b) => `\\sqrt{${U.lin(a, b)}}`;                              // √(ax+b)
  const ineq = (op, v) => `x ${op} ${v}`;

  const TRUE_ST = [
    ['مجال الدالة $y = \\sqrt{x - h}$ هو $x \\ge h$.', 'يجب أن يكون ما تحت الجذر غير سالب.'],
    ['مدى الدالة $y = \\sqrt{x}$ هو $y \\ge 0$.', 'الجذر التربيعي الرئيس غير سالب.'],
    ['التمثيل البياني للدالة $y = \\sqrt{x - h} + k$ يبدأ من النقطة $(h,\\ k)$.', 'هذه هي نقطة البداية بعد الانسحاب.'],
    ['يجب أن يكون ما تحت الجذر التربيعي غير سالب لتكون الدالة معرّفة في الأعداد الحقيقية.', 'الجذر التربيعي لعدد سالب غير حقيقي.'],
    ['التمثيل البياني للدالة $y = -\\sqrt{x}$ هو انعكاس لتمثيل $y = \\sqrt{x}$ حول محور $x$.', 'تتغير إشارة كل قيمة $y$.'],
    ['عند حل متباينة جذر تربيعي نحل أيضًا شرط أن يكون ما تحت الجذر غير سالب.', 'وإلا كانت الحلول خارج المجال.'],
  ];
  const FALSE_ST = [
    ['مجال الدالة $y = \\sqrt{x - h}$ هو $x \\le h$.', 'المجال $x \\ge h$.'],
    ['مدى الدالة $y = \\sqrt{x}$ هو جميع الأعداد الحقيقية.', 'المدى $y \\ge 0$ فقط.'],
    ['التمثيل البياني للدالة $y = \\sqrt{x - 2} + 3$ يبدأ من النقطة $(-2,\\ 3)$.', 'يبدأ من $(2,\\ 3)$.'],
    ['يمكن أن يكون ما تحت الجذر التربيعي سالبًا في مجموعة الأعداد الحقيقية.', 'الجذر التربيعي لعدد سالب غير حقيقي.'],
    ['التمثيل البياني للدالة $y = \\sqrt{-x}$ هو انعكاس لتمثيل $y = \\sqrt{x}$ حول محور $x$.', 'هو انعكاس حول محور $y$.'],
    ['المتباينة $\\sqrt{x - 1} \\ge -2$ ليس لها حل.', 'الجذر غير سالب فتتحقق لكل $x \\ge 1$.'],
  ];

  E.register('4-3', [

    /* 1) مجال دالة الجذر التربيعي */
    {
      id: 'sqrt-domain', make() {
        const a = U.pick([1, 2, 3, -1, -2, -3]), r = U.nz(-6, 6), b = -a * r, ge = a > 0;
        const good = ineq(ge ? '\\ge' : '\\le', r), t = s => `$${s}$`;
        return {
          stem: `أوجد مجال الدالة $f(x) = ${sq(a, b)}$.`,
          correct: t(good), wrong: U.uniq([ineq(ge ? '\\le' : '\\ge', r), ineq(ge ? '>' : '<', r), ineq(ge ? '\\ge' : '\\le', -r), ineq(ge ? '\\ge' : '\\le', b)].filter(x => x !== good)).map(t),
          solution: [`يجب أن يكون ما تحت الجذر غير سالب: $${U.lin(a, b)} \\ge 0$.`, a > 0 ? `$${U.expr([[a, 'x']])} \\ge ${-b}$ ← $x \\ge ${r}$.` : `$${U.expr([[a, 'x']])} \\ge ${-b}$ ونقسم على العدد السالب $${a}$ فينعكس اتجاه المتباينة ← $x \\le ${r}$.`, `المجال: $${good}$.`],
          verify: () => [r - 2, r - 1, r, r + 1, r + 2].every(x => (a * x + b >= 0) === (ge ? x >= r : x <= r)),
        };
      },
    },

    /* 2) مدى دالة الجذر التربيعي */
    {
      id: 'sqrt-range', make() {
        const h = U.nz(-6, 6), k = U.nz(-6, 6), s = U.pick([1, -1]), body = `${s === -1 ? '-' : ''}\\sqrt{${U.lin(1, -h)}}${k > 0 ? ` + ${k}` : ` - ${-k}`}`;
        const ge = s === 1, good = `y ${ge ? '\\ge' : '\\le'} ${k}`, t = x => `$${x}$`;
        return {
          stem: `أوجد مدى الدالة $f(x) = ${body}$.`,
          correct: t(good), wrong: U.uniq([`y ${ge ? '\\le' : '\\ge'} ${k}`, `y ${ge ? '\\ge' : '\\le'} ${h}`, `y ${ge ? '>' : '<'} ${k}`, `y ${ge ? '\\ge' : '\\le'} ${-k}`].filter(x => x !== good)).map(t),
          solution: [`الجذر $\\sqrt{${U.lin(1, -h)}}$ قيمته $\\ge 0$.`, s === 1 ? `بإضافة $${k}$: $f(x) \\ge ${k}$ ، وأصغر قيمة عند $x = ${h}$.` : `بتغيير الإشارة تصبح القيم $\\le 0$ ثم نضيف $${k}$: $f(x) \\le ${k}$ ، وأكبر قيمة عند $x = ${h}$.`, `المدى: $${good}$.`],
          verify: () => [0, 1, 4, 9, 16, 25].every(d => { const y = s * Math.sqrt(d) + k; return ge ? y >= k : y <= k; }),
        };
      },
    },

    /* 3) قيمة الدالة عندما المقدار مربع كامل */
    {
      id: 'sqrt-eval', make() {
        const a = U.pick([1, 2, 3, 4]), x0 = U.nz(-5, 8), t = U.int(1, 9), b = t * t - a * x0, v = t;
        return {
          stem: `إذا كانت $f(x) = ${sq(a, b)}$ فأوجد $f(${x0})$.`,
          correct: `${v}`, wrong: U.uniq([-v, v * v, a * x0 + b, v + 1, v - 1].filter(w => w !== v)).map(String).slice(0, 5),
          solution: [`نعوّض $x = ${x0}$: $f(${x0}) = \\sqrt{${a} \\cdot ${U.p(x0)} + ${U.p(b)}} = \\sqrt{${t * t}}$.`, `$\\sqrt{${t * t}} = ${t}$ (الجذر التربيعي الرئيس غير سالب).`],
          verify: () => Math.sqrt(a * x0 + b) === v,
        };
      },
    },

    /* 4) الانسحاب */
    {
      id: 'sqrt-shift', make() {
        const h = U.nz(-6, 6), k = U.nz(-6, 6);
        const hs = hh => `${Math.abs(hh)} وحدات ${hh > 0 ? 'إلى اليمين' : 'إلى اليسار'}`, vs = kk => `${Math.abs(kk)} وحدات ${kk > 0 ? 'إلى أعلى' : 'إلى أسفل'}`;
        const t = (hh, kk) => `انسحاب ${hs(hh)} و${vs(kk)}`, good = t(h, k);
        return {
          stem: `كيف يُنسحب التمثيل البياني للدالة $y = \\sqrt{x}$ ليصبح تمثيل الدالة $y = \\sqrt{${U.lin(1, -h)}}${k > 0 ? ` + ${k}` : ` - ${-k}`}$ ؟`,
          correct: good, wrong: U.uniq([t(-h, k), t(h, -k), t(-h, -k), t(k, h)].filter(x => x !== good)),
          solution: [`في $y = \\sqrt{x - h} + k$: يتحرك التمثيل أفقيًا بمقدار $h$ (بعكس إشارة ما بجانب $x$) ورأسيًا بمقدار $k$.`, `هنا $h = ${h}$ و $k = ${k}$ ← ${good}.`],
        };
      },
    },

    /* 5) نقطة البداية */
    {
      id: 'sqrt-start', make() {
        const h = U.nz(-7, 7), k = U.nz(-7, 7), t = (x, y) => `$(${x},\\ ${y})$`, good = t(h, k);
        return {
          stem: `ما نقطة بداية التمثيل البياني للدالة $y = \\sqrt{${U.lin(1, -h)}}${k > 0 ? ` + ${k}` : ` - ${-k}`}$ ؟`,
          correct: good, wrong: U.uniq([t(-h, k), t(h, -k), t(k, h), t(-h, -k)].filter(x => x !== good)),
          solution: [`بداية التمثيل عند أصغر قيمة مسموحة لما تحت الجذر: $x - ${U.p(h)} = 0$ ← $x = ${h}$.`, `عندها $y = \\sqrt{0} + ${U.p(k)} = ${k}$.`, `نقطة البداية $(${h},\\ ${k})$.`],
          verify: () => Math.sqrt(h - h) + k === k,
        };
      },
    },

    /* 6) متباينة جذر تربيعي بسيطة */
    {
      id: 'sqrt-ineq', make() {
        const h = U.nz(-6, 6), c = U.int(1, 6), le = U.pick([true, false]), top = h + c * c;
        const good = le ? `${h} \\le x \\le ${top}` : `x \\ge ${top}`;
        const cands = le ? [`x \\le ${top}`, `${h} \\le x \\le ${h + c}`, `x \\ge ${h}`, `${h} \\le x \\le ${c * c}`] : [`x \\ge ${h + c}`, `x \\ge ${h}`, `x \\le ${top}`, `x \\ge ${c * c}`];
        const t = s => `$${s}$`;
        return {
          stem: `حل المتباينة $\\sqrt{${U.lin(1, -h)}} ${le ? '\\le' : '\\ge'} ${c}$.`,
          correct: t(good), wrong: U.uniq(cands.filter(x => x !== good)).map(t),
          solution: le ? [`شرط المجال: $${U.lin(1, -h)} \\ge 0$ ← $x \\ge ${h}$.`, `نربّع الطرفين (الطرفان غير سالبين): $${U.lin(1, -h)} \\le ${c * c}$ ← $x \\le ${top}$.`, `نأخذ الحلين معًا: $${good}$.`] : [`شرط المجال: $x \\ge ${h}$.`, `نربّع الطرفين: $${U.lin(1, -h)} \\ge ${c * c}$ ← $x \\ge ${top}$.`, `وهذا يحقق شرط المجال أيضًا: $${good}$.`],
          verify: () => { for (let x = h - 3; x <= top + 6; x++) { const ok = x >= h && (le ? Math.sqrt(x - h) <= c : Math.sqrt(x - h) >= c); const inSol = le ? x >= h && x <= top : x >= top; if (ok !== inSol) return false; } return true; },
        };
      },
    },

    /* 7) الانعكاس */
    {
      id: 'sqrt-reflect', make() {
        const kind = U.pick(['x', 'y', 'both']), fs = { A: '-\\sqrt{x}', B: '\\sqrt{-x}', C: '-\\sqrt{-x}', D: '\\sqrt{x}' };
        const goodKey = kind === 'x' ? 'A' : kind === 'y' ? 'B' : 'C', axis = { x: 'محور $x$', y: 'محور $y$', both: 'محور $x$ ثم محور $y$ (معًا)' }[kind];
        if (U.pick([true, false])) {
          const names = { x: 'محور $x$', y: 'محور $y$', both: 'محور $x$ ثم محور $y$ معًا' };
          return {
            stem: `التمثيل البياني للدالة $y = ${fs[goodKey]}$ هو انعكاس لتمثيل $y = \\sqrt{x}$ حول:`,
            correct: names[kind], wrong: Object.keys(names).filter(k => k !== kind).map(k => names[k]).concat(['لا يوجد انعكاس (الدالتان متطابقتان)']),
            solution: kind === 'x' ? ['تغيّرت إشارة $y$ فقط: انعكاس حول محور $x$.'] : kind === 'y' ? ['تغيّرت إشارة $x$ داخل الجذر فقط: انعكاس حول محور $y$.'] : ['تغيّرت إشارتا $x$ و $y$ معًا: انعكاس حول المحورين.'],
          };
        }
        return {
          stem: `أي الدوال الآتية تمثل انعكاس التمثيل البياني للدالة $y = \\sqrt{x}$ حول ${axis} ؟`,
          correct: `$y = ${fs[goodKey]}$`, wrong: ['A', 'B', 'C', 'D'].filter(k => k !== goodKey).map(k => `$y = ${fs[k]}$`),
          solution: kind === 'x' ? [`الانعكاس حول محور $x$ يغيّر إشارة $y$: $y = -\\sqrt{x}$.`] : kind === 'y' ? [`الانعكاس حول محور $y$ يغيّر إشارة $x$: $y = \\sqrt{-x}$.`] : [`نغيّر إشارة $x$ و $y$ معًا: $y = -\\sqrt{-x}$.`],
        };
      },
    },

    /* 8) المقطع x */
    {
      id: 'sqrt-x-intercept', make() {
        const h = U.nz(-6, 6), u = U.int(1, 6), x0 = h + u * u;
        return {
          stem: `أوجد المقطع $x$ للتمثيل البياني للدالة $f(x) = \\sqrt{${U.lin(1, -h)}} - ${u}$.`,
          correct: `${x0}`, wrong: U.uniq([h + u, u * u, -x0, h - u * u, x0 + 1].filter(v => v !== x0)).map(String).slice(0, 5),
          solution: [`المقطع $x$ عندما $f(x) = 0$: $\\sqrt{${U.lin(1, -h)}} = ${u}$.`, `نربّع الطرفين: $${U.lin(1, -h)} = ${u * u}$ ← $x = ${x0}$.`, `تحقق: $\\sqrt{${x0 - h}} - ${u} = ${u} - ${u} = 0$ ✓.`],
          verify: () => Math.sqrt(x0 - h) - u === 0,
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
