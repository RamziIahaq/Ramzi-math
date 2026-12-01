/* =====================================================================
   lessons/4-1.js — مولّد أسئلة الدرس 4-1: العمليات على الدوال
   ---------------------------------------------------------------------
   يغطي: جمع وطرح وضرب الدوال، مجال ناتج القسمة، قيمة العملية عند عدد،
   تركيب الدوال (قيمة وصيغة)، معنى التركيب، وقيم من جداول.
   التحقق المستقل: نقارن الصيغة الناتجة بحساب القيمة عند عدة نقاط
   من تعريف الدوال الأصلية مباشرة.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, P = U.poly;
  const XS = [-3, -2, -1, 0, 1, 2, 3, 4];
  const rp = (deg, lo, hi) => { const c = []; for (let i = 0; i <= deg; i++) c.push(i === 0 ? U.nz(lo, hi) : U.int(lo, hi)); return c; };
  const ev = (c, x) => U.polyEval(c, x);
  const fx = (n, c) => `${n}(x) = ${P(c)}`;
  const same = (f, g) => XS.every(x => f(x) === g(x));

  const TRUE_ST = [
    ['$(f + g)(x) = f(x) + g(x)$.', 'تعريف جمع الدوال.'],
    ['مجال $\\left(\\dfrac{f}{g}\\right)(x)$ لا يشمل القيم التي تجعل $g(x) = 0$.', 'لا نقسم على صفر.'],
    ['$(f \\circ g)(x) = f(g(x))$.', 'تعريف تركيب الدوال: نطبّق $g$ أولًا ثم $f$.'],
    ['تركيب الدوال ليس إبداليًا بوجه عام.', 'قد يكون $f(g(x)) \\neq g(f(x))$.'],
    ['مجال $f + g$ هو المجال المشترك بين مجال $f$ ومجال $g$.', 'لا بد أن تكون الدالتان معرّفتين معًا.'],
    ['$(f - g)(x) = f(x) - g(x)$.', 'تعريف طرح الدوال.'],
  ];
  const FALSE_ST = [
    ['$(f \\cdot g)(x) = f(x) + g(x)$.', 'ضرب الدوال هو $f(x) \\cdot g(x)$.'],
    ['$(f \\circ g)(x) = g(f(x))$.', 'الصحيح $f(g(x))$.'],
    ['تركيب الدوال إبدالي دائمًا: $f(g(x)) = g(f(x))$.', 'مثال: $f(x) = x + 1$ و $g(x) = 2x$ يعطيان $2x + 1$ و $2x + 2$.'],
    ['مجال $\\dfrac{f}{g}$ هو مجال $f$ فقط.', 'يجب استبعاد أصفار $g$ أيضًا.'],
    ['$(f + g)(x) = f(x) \\cdot g(x)$.', 'الجمع هو $f(x) + g(x)$.'],
    ['في $(f \\circ g)(x)$ نطبّق $f$ أولًا ثم $g$.', 'نطبّق $g$ أولًا ثم $f$ على الناتج.'],
  ];

  E.register('4-1', [

    /* 1) جمع الدوال */
    {
      id: 'fn-add', make() {
        const f = rp(U.int(1, 2), -6, 6), g = rp(U.int(1, 2), -6, 6), R = U.polyAdd(f, g);
        const o = U.polyOpts(R, [U.polySub(f, g), U.polyMul(f, g)]);
        return {
          stem: `إذا كانت $${fx('f', f)}$ و $${fx('g', g)}$ فأوجد $(f + g)(x)$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`$(f + g)(x) = f(x) + g(x) = (${P(f)}) + (${P(g)})$.`, `نجمع الحدود المتشابهة: $${P(R)}$.`],
          verify: () => same(x => ev(R, x), x => ev(f, x) + ev(g, x)),
        };
      },
    },

    /* 2) طرح الدوال */
    {
      id: 'fn-sub', make() {
        const f = rp(U.int(1, 2), -6, 6), g = rp(U.int(1, 2), -6, 6), R = U.polySub(f, g);
        const o = U.polyOpts(R, [U.polySub(g, f), U.polyAdd(f, g)]);
        return {
          stem: `إذا كانت $${fx('f', f)}$ و $${fx('g', g)}$ فأوجد $(f - g)(x)$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`$(f - g)(x) = (${P(f)}) - (${P(g)})$.`, `نغيّر إشارة كل حد في $g(x)$ ثم نجمع: $${P(R)}$.`],
          verify: () => same(x => ev(R, x), x => ev(f, x) - ev(g, x)),
        };
      },
    },

    /* 3) ضرب الدوال */
    {
      id: 'fn-mul', make() {
        const f = rp(1, -5, 5), g = rp(U.int(1, 2), -5, 5), R = U.polyMul(f, g);
        const o = U.polyOpts(R, [U.polyAdd(f, g), U.polyAdd(U.polyMul([f[0]], g), [f[1]])]);
        return {
          stem: `إذا كانت $${fx('f', f)}$ و $${fx('g', g)}$ فأوجد $(f \\cdot g)(x)$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`$(f \\cdot g)(x) = (${P(f)})(${P(g)})$.`, `نوزّع الضرب ثم نجمع الحدود المتشابهة: $${P(R)}$.`],
          verify: () => same(x => ev(R, x), x => ev(f, x) * ev(g, x)),
        };
      },
    },

    /* 4) مجال ناتج القسمة */
    {
      id: 'fn-div-domain', make() {
        const r = U.nz(-6, 6), a = U.pick([1, 1, 2, 3]), g = [a, -a * r], f = rp(U.int(1, 2), -5, 5);
        const good = `x \\neq ${r}`, t = v => `$x \\neq ${v}$`;
        const rf = f.length === 2 && f[0] !== 0 && f[1] % f[0] === 0 ? -f[1] / f[0] : 0;
        const wrong = U.uniq([-r, rf, 0, r + 1].filter(v => v !== r)).map(t);
        return {
          stem: `إذا كانت $${fx('f', f)}$ و $${fx('g', g)}$ فما مجال الدالة $\\left(\\dfrac{f}{g}\\right)(x)$ ؟`,
          correct: t(r), wrong,
          solution: [`مجال $f$ و $g$ هو جميع الأعداد الحقيقية، لكن لا يجوز أن يكون المقام صفرًا.`, `$g(x) = 0$ ← $${P(g)} = 0$ ← $x = ${r}$.`, `إذن المجال: جميع الأعداد الحقيقية ما عدا $${r}$ أي $x \\neq ${r}$.`],
          verify: () => ev(g, r) === 0 && [-7, -3, 0, 2, 9].every(x => x === r || ev(g, x) !== 0),
        };
      },
    },

    /* 5) قيمة عملية على الدوال عند عدد */
    {
      id: 'fn-eval-op', make() {
        const f = rp(2, -4, 4), g = rp(1, -5, 5), a = U.nz(-3, 3), op = U.pick(['+', '-', '\\cdot']);
        const fa = ev(f, a), ga = ev(g, a), val = op === '+' ? fa + ga : op === '-' ? fa - ga : fa * ga;
        const other = op === '+' ? fa - ga : op === '-' ? ga - fa : fa + ga;
        const nm = op === '+' ? '(f + g)' : op === '-' ? '(f - g)' : '(f \\cdot g)';
        return {
          stem: `إذا كانت $${fx('f', f)}$ و $${fx('g', g)}$ فأوجد $${nm}(${a})$.`,
          correct: `${val}`, wrong: U.uniq([other, fa, ga, -val, val + 1].filter(v => v !== val)).map(String).slice(0, 5),
          solution: [`$f(${a}) = ${fa}$ و $g(${a}) = ${ga}$.`, `$${nm}(${a}) = f(${a}) ${op} g(${a}) = ${fa} ${op} ${U.p(ga)} = ${val}$.`],
          verify: () => (op === '+' ? fa + ga : op === '-' ? fa - ga : fa * ga) === val && fa === f.reduce((s, k, i) => s + k * Math.pow(a, f.length - 1 - i), 0),
        };
      },
    },

    /* 6) قيمة دالة مركبة */
    {
      id: 'comp-eval', make() {
        const f = rp(U.int(1, 2), -4, 4), g = rp(U.int(1, 2), -4, 4), a = U.nz(-3, 3), fg = U.pick([true, false]);
        const [outer, inner, no, ni] = fg ? [f, g, 'f', 'g'] : [g, f, 'g', 'f'];
        const iv = ev(inner, a), val = ev(outer, iv), swap = ev(inner, ev(outer, a));
        if (swap === val) return this.make();
        return {
          stem: `إذا كانت $${fx('f', f)}$ و $${fx('g', g)}$ فأوجد $(${no} \\circ ${ni})(${a})$.`,
          correct: `${val}`, wrong: U.uniq([swap, ev(outer, a) * ev(inner, a), ev(outer, a) + ev(inner, a), val + 1, -val].filter(v => v !== val)).map(String).slice(0, 5),
          solution: [`$(${no} \\circ ${ni})(${a}) = ${no}(${ni}(${a}))$: نحسب الداخلية أولًا.`, `$${ni}(${a}) = ${iv}$.`, `$${no}(${iv}) = ${val}$.`],
          verify: () => val === ev(outer, ev(inner, a)),
        };
      },
    },

    /* 7) صيغة دالة مركبة */
    {
      id: 'comp-expr', make() {
        const f = rp(U.int(1, 2), -4, 4), g = rp(1, -4, 4), R = (() => { let r = [0]; f.forEach((k, i) => { let t = [1]; for (let j = 0; j < f.length - 1 - i; j++) t = U.polyMul(t, g); r = U.polyAdd(r, U.polyScale(k, t)); }); return r; })();
        const swap = (() => { let r = [0]; g.forEach((k, i) => { let t = [1]; for (let j = 0; j < g.length - 1 - i; j++) t = U.polyMul(t, f); r = U.polyAdd(r, U.polyScale(k, t)); }); return r; })();
        const o = U.polyOpts(R, [swap, U.polyMul(f, g), U.polyAdd(f, g)]);
        return {
          stem: `إذا كانت $${fx('f', f)}$ و $${fx('g', g)}$ فأوجد $(f \\circ g)(x)$.`,
          correct: o.correct, wrong: o.wrong,
          solution: [`$(f \\circ g)(x) = f(g(x))$: نعوّض $g(x) = ${P(g)}$ مكان $x$ في $f$.`, `$f(g(x)) = ${P(f).replace(/x/g, `(${P(g)})`)}$.`, `بعد التبسيط: $${P(R)}$.`],
          verify: () => same(x => ev(R, x), x => ev(f, ev(g, x))),
        };
      },
    },

    /* 8) معنى التركيب */
    {
      id: 'comp-meaning', make() {
        const names = U.sample(['f', 'g', 'h'], 2), a = names[0], b = names[1], toSym = U.pick([true, false]);
        const sym = (x, y) => `$(${x} \\circ ${y})(x)$`, def = (x, y) => `$${x}(${y}(x))$`;
        return toSym ? {
          stem: `ماذا يعني الرمز ${sym(a, b)} ؟`,
          correct: def(a, b), wrong: [def(b, a), `$${a}(x) \\cdot ${b}(x)$`, `$${a}(x) + ${b}(x)$`],
          solution: [`في التركيب ${sym(a, b)} تُطبَّق الدالة الداخلية $${b}$ أولًا على $x$ ثم تُطبَّق $${a}$ على الناتج.`, `إذن $(${a} \\circ ${b})(x) = ${a}(${b}(x))$.`],
        } : {
          stem: `أي الرموز الآتية تمثل $${a}(${b}(x))$ ؟`,
          correct: sym(a, b), wrong: [sym(b, a), `$(${a} \\cdot ${b})(x)$`, `$(${a} + ${b})(x)$`],
          solution: [`$${a}(${b}(x))$ تعني تطبيق $${b}$ أولًا ثم $${a}$، وهذا هو تركيب الدالتين ${sym(a, b)}.`],
        };
      },
    },

    /* 9) قيم من جدول */
    {
      id: 'table-compose', make() {
        const xs = [1, 2, 3, 4], fv = U.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), gv = Array.from({ length: 4 }, () => U.pick(xs));
        const a = U.pick(xs), val = fv[gv[a - 1] - 1];
        const txt = (n, v) => xs.map((x, i) => `$${n}(${x}) = ${v[i]}$`).join('، ');
        return {
          stem: `إذا كان: ${txt('f', fv)}. و ${txt('g', gv)}. فأوجد $f(g(${a}))$.`,
          correct: `${val}`, wrong: U.uniq([gv[fv[a - 1] > 4 ? 0 : fv[a - 1] - 1], fv[a - 1], gv[a - 1], fv[a - 1] * gv[a - 1], fv[(a) % 4]].filter(v => v !== val)).map(String).slice(0, 5),
          solution: [`نبدأ بالداخلية: $g(${a}) = ${gv[a - 1]}$.`, `ثم $f(${gv[a - 1]}) = ${val}$.`],
          verify: () => val === fv[xs.indexOf(gv[xs.indexOf(a)])],
        };
      },
    },

    /* 10) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 11) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
