/* =====================================================================
   lessons/1-3.js — مولّد أسئلة الدرس 1-3: دوال خاصة
   ---------------------------------------------------------------------
   يغطي: دالة الصحيح الأكبر (الدرجية)، الدوال متعددة التعريف،
   دالة القيمة المطلقة (التعويض، الرأس، محور التماثل، المدى، المعادلة من الرسم)،
   وتمييز نوع الدالة من تمثيلها البياني.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, G = window.MathGraph;

  const fmt = n => String(Math.round(n * 1000) / 1000);
  const fl = x => `\\lfloor ${x} \\rfloor`;
  const dec = () => { let t; do { t = U.int(-90, 90); } while (t % 10 === 0); return t; };   // عدد بمنزلة عشرية (بالعشرات)
  const decTex = t => (t / 10).toFixed(1);

  /* صياغة a|x - h| + k */
  function absTex(a, h, k) {
    const inner = U.expr([[1, 'x'], [-h, '']]);
    const co = a === 1 ? '' : (a === -1 ? '-' : `${a}`);
    return `${co}|${inner}|${k === 0 ? '' : (k < 0 ? ` - ${-k}` : ` + ${k}`)}`;
  }

  /* مولّد دالة متعددة التعريف بفرعين: يرجع {tex, f} */
  function piece2() {
    const c = U.int(-2, 3);
    const a1 = U.nz(-3, 3), b1 = U.int(-5, 5), a2 = U.nz(-3, 3), b2 = U.int(-5, 5);
    const useLt = U.pick([true, false]);                     // x < c  أو  x ≤ c
    const f = x => (useLt ? x < c : x <= c) ? a1 * x + b1 : a2 * x + b2;
    const op1 = useLt ? '<' : '\\le', op2 = useLt ? '\\ge' : '>';
    const tex = `f(x) = \\begin{cases} ${U.lin(a1, b1)} & x ${op1} ${c} \\\\ ${U.lin(a2, b2)} & x ${op2} ${c} \\end{cases}`;
    return { c, useLt, a1, b1, a2, b2, f, tex, left: x => a1 * x + b1, right: x => a2 * x + b2 };
  }

  /* قوالب الجمل (صحيحة / خاطئة) عن الدوال الخاصة */
  const TRUE_ST = [
    ['مجال دالة الصحيح الأكبر هو مجموعة الأعداد الحقيقية ومداها مجموعة الأعداد الصحيحة.', 'تُعطي الدالة عددًا صحيحًا لأي عدد حقيقي.'],
    ['التمثيل البياني لدالة الصحيح الأكبر يشبه درجات السلم.', 'قيمتها ثابتة على كل فترة من الشكل $[n, n+1)$ ثم تقفز.'],
    ['مدى الدالة $y = |x|$ هو $y \\ge 0$.', 'القيمة المطلقة لا تكون سالبة.'],
    ['التمثيل البياني للدالة $y = |x|$ متماثل حول المحور $y$.', 'لأن $|-x| = |x|$.'],
    ['التمثيل البياني للدالة الثابتة مستقيم أفقي.', 'قيمة $y$ ثابتة لكل قيم $x$.'],
    ['الدالة متعددة التعريف تُعرَّف بأكثر من قاعدة على فترات مختلفة من مجالها.', 'هذا هو تعريف الدالة متعددة التعريف.'],
    ['رأس التمثيل البياني للدالة $y = |x - 3|$ هو $(3, 0)$.', 'يقع الرأس عند $x$ التي تجعل ما داخل القيمة المطلقة صفرًا.'],
    ['مجال دالة القيمة المطلقة $y = |x|$ هو جميع الأعداد الحقيقية.', 'يمكن التعويض بأي عدد حقيقي.'],
    ['قيمة $\\lfloor 3.9 \\rfloor$ تساوي $3$.', 'أكبر عدد صحيح لا يزيد على $3.9$ هو $3$.'],
    ['قيمة $\\lfloor -1.2 \\rfloor$ تساوي $-2$.', 'أكبر عدد صحيح لا يزيد على $-1.2$ هو $-2$.'],
  ];
  const FALSE_ST = [
    ['مدى دالة الصحيح الأكبر هو مجموعة الأعداد الحقيقية.', 'مداها مجموعة الأعداد الصحيحة فقط.'],
    ['دالة الصحيح الأكبر دالة متصلة.', 'تمثيلها البياني يقفز ولذلك هي غير متصلة.'],
    ['مدى الدالة $y = |x|$ هو جميع الأعداد الحقيقية.', 'مداها $y \\ge 0$ فقط.'],
    ['التمثيل البياني للدالة الثابتة مستقيم رأسي.', 'التمثيل البياني للدالة الثابتة مستقيم أفقي.'],
    ['لا يمكن أن يكون للدالة متعددة التعريف أكثر من قاعدة واحدة.', 'تُعرَّف بقاعدتين أو أكثر.'],
    ['رأس التمثيل البياني للدالة $y = |x - 3|$ هو $(-3, 0)$.', 'الرأس هو $(3, 0)$.'],
    ['قيمة $\\lfloor 3.9 \\rfloor$ تساوي $4$.', 'تساوي $3$ لأن الدالة تعطي أكبر عدد صحيح لا يزيد على العدد.'],
    ['قيمة $\\lfloor -1.2 \\rfloor$ تساوي $-1$.', 'تساوي $-2$ لأن $-2$ أكبر عدد صحيح لا يزيد على $-1.2$.'],
    ['التمثيل البياني للدالة $y = |x|$ يمر بالنقطة $(0, 1)$.', 'يمر بالنقطة $(0, 0)$.'],
    ['التمثيل البياني للدالة $y = -|x|$ يفتح لأعلى.', 'يفتح لأسفل لأن المعامل سالب.'],
  ];

  E.register('1-3', [

    /* 1) قيمة الصحيح الأكبر */
    {
      id: 'greatest-int', make() {
        const t = dec(), x = t / 10, v = Math.floor(x);
        const cands = [Math.trunc(x), Math.round(x), Math.ceil(x), v - 1, v + 1, v + 2, -v];
        return {
          stem: `أوجد قيمة $${fl(decTex(t))}$.`,
          correct: `${v}`, wrong: cands.filter(c => c !== v).map(String),
          solution: [
            'دالة الصحيح الأكبر $\\lfloor x \\rfloor$ تعطي أكبر عدد صحيح لا يزيد على $x$.',
            `الأعداد الصحيحة حول $${decTex(t)}$ هي $${v}$ و $${v + 1}$، وأكبر عدد منها لا يزيد على $${decTex(t)}$ هو $${v}$.`,
            x < 0 ? 'تنبيه: في الأعداد السالبة نتجه نحو الأصغر (مثلًا $\\lfloor -2.3 \\rfloor = -3$ وليس $-2$).' : `إذن $${fl(decTex(t))} = ${v}$.`,
          ],
          verify: () => v <= x && v + 1 > x && Number.isInteger(v),
        };
      },
    },

    /* 2) دالة تتضمن الصحيح الأكبر */
    {
      id: 'greatest-int-function', make() {
        const a = U.nz(-4, 5), b = U.int(-6, 6), t = dec(), x = t / 10, v = Math.floor(x);
        const val = a * v + b;
        const cands = [a * Math.trunc(x) + b, a * Math.round(x) + b, a * Math.ceil(x) + b, a * x + b, a * v - b, a * (v + 1) + b].map(fmt);
        const tex = `${a === 1 ? '' : (a === -1 ? '-' : a)}${fl('x')}${b === 0 ? '' : (b < 0 ? ` - ${-b}` : ` + ${b}`)}`;
        return {
          stem: `إذا كانت $f(x) = ${tex}$ فأوجد $f(${decTex(t)})$.`,
          correct: `${val}`, wrong: cands.filter(c => c !== String(val)),
          solution: [`نعوّض: $f(${decTex(t)}) = ${a === 1 ? '' : (a === -1 ? '-' : a)}${fl(decTex(t))}${b === 0 ? '' : (b < 0 ? ` - ${-b}` : ` + ${b}`)}$.`, `$${fl(decTex(t))} = ${v}$ (أكبر عدد صحيح لا يزيد على $${decTex(t)}$).`, `$f(${decTex(t)}) = ${U.expr([[a * v, ''], [b, '']])} = ${val}$.`],
          verify: () => val === a * Math.floor(x) + b,
        };
      },
    },

    /* 3) مسألة حياتية: دالة درجية (جزء من الساعة / كل 10 ريالات) */
    {
      id: 'step-context', make() {
        if (U.pick([true, false])) {
          const r = U.int(2, 9), t = dec() > 0 ? U.int(11, 69) / 10 : U.int(12, 59) / 10;
          if (Math.abs(t - Math.round(t)) < 1e-9) return this.make();
          const hrs = Math.ceil(t), val = r * hrs;
          const cands = [r * t, r * Math.floor(t), r * (hrs + 1), r * Math.round(t), val + r].map(fmt);
          return {
            stem: `يتقاضى موقف سيارات ${U.riyal(r)} عن كل ساعة أو جزء منها. ما تكلفة الوقوف لمدة $${t}$ ساعة؟`,
            correct: `${val} ريالًا`.replace(/^(\d+) ريالًا$/, (_, n) => `${n} ${+n <= 10 ? 'ريالات' : 'ريالًا'}`),
            wrong: cands.filter(c => c !== String(val)).map(c => `${c} ${+c <= 10 && Number.isInteger(+c) ? 'ريالات' : 'ريالًا'}`),
            solution: [`الأجر يُحسب عن كل ساعة كاملة أو جزء منها، فنقرّب الزمن $${t}$ إلى أعلى عدد صحيح: $${hrs}$ ساعات.`, `التكلفة $= ${r} \\times ${hrs} = ${val}$ ريال.`, 'هذه دالة درجية لأن قيمتها تقفز في كل ساعة جديدة ولا تتغير داخل الساعة الواحدة.'],
            verify: () => val === r * Math.ceil(t),
          };
        }
        const per = U.pick([5, 10, 20]), spend = U.int(per * 2 + 1, per * 9 - 1);
        if (spend % per === 0) return this.make();
        const pts = Math.floor(spend / per);
        const cands = [Math.ceil(spend / per), Math.round(spend / per), spend / per, pts - 1, pts + 2].map(fmt);
        return {
          stem: `يحصل العميل على نقطة مكافأة واحدة عن كل ${U.riyal(per)} يدفعها (عن كل مبلغ كامل فقط). كم نقطة يحصل عليها عند إنفاق $${spend}$ ريالًا؟`,
          correct: `${pts}`, wrong: cands.filter(c => c !== String(pts)),
          solution: [`عدد النقاط $= \\lfloor ${spend} \\div ${per} \\rfloor$.`, `$${spend} \\div ${per} = ${fmt(spend / per)}$ ونأخذ أكبر عدد صحيح لا يزيد عليه فنحصل على $${pts}$.`, 'لا تُحسب النقطة إلا إذا اكتمل المبلغ، لذلك لا نقرّب إلى أعلى.'],
          verify: () => pts === Math.floor(spend / per),
        };
      },
    },

    /* 4) دالة متعددة التعريف بفرعين */
    {
      id: 'piecewise-eval', make() {
        const p = piece2();
        const v = U.pick([p.c, p.c - 1, p.c + 1, p.c - 2, p.c + 2, p.c - 3, p.c + 3]);
        const val = p.f(v);
        const wrongBranch = (p.useLt ? v < p.c : v <= p.c) ? p.right(v) : p.left(v);
        const cands = [wrongBranch, -val, val + 1, val - 1, p.left(v) + p.right(v), val * 2];
        const inFirst = p.useLt ? v < p.c : v <= p.c;
        return {
          stem: `إذا كانت\n$$${p.tex}$$\nفأوجد $f(${v})$.`,
          correct: `${val}`, wrong: cands.filter(c => c !== val).map(String),
          solution: [`نحدد الفرع المناسب: $x = ${v}$ ${inFirst ? `يحقق الشرط $x ${p.useLt ? '<' : '\\le'} ${p.c}$` : `يحقق الشرط $x ${p.useLt ? '\\ge' : '>'} ${p.c}$`}، فنستعمل القاعدة $${inFirst ? U.lin(p.a1, p.b1) : U.lin(p.a2, p.b2)}$.`, `$f(${v}) = ${inFirst ? U.expr([[p.a1, `(${v})`], [p.b1, '']]) : U.expr([[p.a2, `(${v})`], [p.b2, '']])} = ${val}$.`],
          verify: () => val === (inFirst ? p.a1 * v + p.b1 : p.a2 * v + p.b2),
        };
      },
    },

    /* 5) دالة بثلاثة فروع: f(a) + f(b) */
    {
      id: 'piecewise-3', make() {
        const c1 = U.int(-3, -1), c2 = U.int(1, 3);
        const a1 = U.nz(-2, 3), b1 = U.int(-4, 4), k = U.int(-5, 6), a3 = U.nz(-3, 3), b3 = U.int(-4, 4);
        const f = x => x < c1 ? a1 * x + b1 : (x <= c2 ? k : a3 * x + b3);
        const tex = `f(x) = \\begin{cases} ${U.lin(a1, b1)} & x < ${c1} \\\\ ${k} & ${c1} \\le x \\le ${c2} \\\\ ${U.lin(a3, b3)} & x > ${c2} \\end{cases}`;
        const p = U.pick([c1 - 2, c1 - 1]), q = U.pick([c2 + 1, c2 + 2]);
        const mid = U.int(c1, c2);
        const val = f(p) + f(q);
        const cands = [f(p) + k, k + f(q), a1 * p + b1 + a1 * q + b1, f(p) - f(q), val + k, f(mid) + f(q)];
        return {
          stem: `إذا كانت\n$$${tex}$$\nفأوجد $f(${p}) + f(${q})$.`,
          correct: `${val}`, wrong: cands.filter(c => c !== val).map(String),
          solution: [`$x = ${p}$ أقل من $${c1}$ فنستعمل القاعدة الأولى: $f(${p}) = ${U.expr([[a1, `(${p})`], [b1, '']])} = ${f(p)}$.`, `$x = ${q}$ أكبر من $${c2}$ فنستعمل القاعدة الثالثة: $f(${q}) = ${U.expr([[a3, `(${q})`], [b3, '']])} = ${f(q)}$.`, `المجموع: $${f(p)} + ${U.p(f(q))} = ${val}$.`],
          verify: () => f(p) === a1 * p + b1 && f(q) === a3 * q + b3 && val === f(p) + f(q),
        };
      },
    },

    /* 6) قيمة دالة القيمة المطلقة */
    {
      id: 'abs-eval', make() {
        const a = U.nz(-3, 3), b = U.nz(-3, 3), c = U.int(-9, 9), d = U.int(-6, 6), v = U.nz(-5, 5);
        const inner = b * v + c, val = a * Math.abs(inner) + d;
        const tex = `${a === 1 ? '' : (a === -1 ? '-' : a)}|${U.lin(b, c)}|${d === 0 ? '' : (d < 0 ? ` - ${-d}` : ` + ${d}`)}`;
        const cands = [a * inner + d, -val, a * Math.abs(inner) - d, a * Math.abs(b * v) + c + d, a * Math.abs(inner + 1) + d, a * Math.abs(-inner) * -1 + d];
        return {
          stem: `إذا كانت $f(x) = ${tex}$ فأوجد $f(${v})$.`,
          correct: `${val}`, wrong: cands.filter(c => c !== val).map(String),
          solution: [`نعوّض أولًا داخل القيمة المطلقة: $${U.lin(b, c)}$ عند $x = ${v}$ تساوي $${inner}$.`, `نأخذ القيمة المطلقة: $|${inner}| = ${Math.abs(inner)}$.`, `$f(${v}) = ${U.expr([[a * Math.abs(inner), ''], [d, '']])} = ${val}$.`],
          verify: () => val === a * Math.abs(b * v + c) + d,
        };
      },
    },

    /* 7) رأس دالة القيمة المطلقة / محور التماثل / المدى */
    {
      id: 'abs-features', make() {
        const a = U.pick([1, 2, 3, -1, -2, -3]), h = U.nz(-6, 6), k = U.nz(-6, 6), kind = U.int(0, 2);
        const tex = absTex(a, h, k);
        if (kind === 0) {
          const cands = [[-h, k], [h, -k], [-h, -k], [k, h], [a, k]].filter(p => !(p[0] === h && p[1] === k));
          return {
            stem: `ما إحداثيا رأس التمثيل البياني للدالة $f(x) = ${tex}$؟`,
            correct: `$(${h}, ${k})$`, wrong: cands.map(p => `$(${p[0]}, ${p[1]})$`),
            solution: ['الدالة بالصورة $f(x) = a|x - h| + k$ ورأسها $(h, k)$.', `نكتب $${U.expr([[1, 'x'], [-h, '']])}$ على صورة $x - (${h})$ فيكون $h = ${h}$ ، و $k = ${k}$.`, `الرأس: $(${h}, ${k})$.`],
          };
        }
        if (kind === 1) {
          const cands = [`x = ${-h}`, `y = ${k}`, `y = ${-k}`, `x = ${k}`];
          return {
            stem: `ما معادلة محور التماثل للتمثيل البياني للدالة $f(x) = ${tex}$؟`,
            correct: `$x = ${h}$`, wrong: cands.filter(c => c !== `x = ${h}`).map(c => `$${c}$`),
            solution: ['محور التماثل لدالة القيمة المطلقة مستقيم رأسي يمر بالرأس $(h, k)$ معادلته $x = h$.', `هنا $h = ${h}$ فيكون محور التماثل $x = ${h}$.`],
          };
        }
        const good = a > 0 ? `y \\ge ${k}` : `y \\le ${k}`, op = a > 0 ? '\\ge' : '\\le', bad = a > 0 ? '\\le' : '\\ge';
        const cands = [`y ${bad} ${k}`, `y ${op} ${-k}`, `y ${bad} ${-k}`];
        return {
          stem: `ما مدى الدالة $f(x) = ${tex}$؟`,
          correct: `$${good}$`, wrong: cands.map(c => `$${c}$`),
          solution: [`الرأس $(${h}, ${k})$ ويفتح التمثيل ${a > 0 ? 'لأعلى' : 'لأسفل'} لأن المعامل $a = ${a}$ ${a > 0 ? 'موجب' : 'سالب'}.`, `إذن ${a > 0 ? 'أصغر' : 'أكبر'} قيمة لـ $y$ هي $${k}$ ويكون المدى $${good}$.`],
          verify: () => { let best = a > 0 ? Infinity : -Infinity; for (let x = -40; x <= 40; x += 0.5) { const y = a * Math.abs(x - h) + k; best = a > 0 ? Math.min(best, y) : Math.max(best, y); } return best === k; },
        };
      },
    },

    /* 8) معادلة دالة القيمة المطلقة من الرسم */
    {
      id: 'abs-from-graph', make() {
        const a = U.pick([1, -1, 2, -2]), h = U.int(-3, 3), k = U.int(-3, 3);
        const f = x => a * Math.abs(x - h) + k;
        const pts = [[-6, f(-6)], [h, k], [6, f(6)]];
        const opts = [[a, h, k], [-a, h, k], [a, -h, k], [a, h, -k], [a === 1 || a === -1 ? a * 2 : a / Math.abs(a), h, k]];
        const key = o => o.join();
        const wrongs = opts.slice(1).filter(o => key(o) !== key(opts[0]) && !(o[1] === h && o[2] === k && o[0] === a));
        const uniqW = []; for (const w of wrongs) if (!uniqW.some(u => key(u) === key(w))) uniqW.push(w);
        return {
          stem: 'أي الدوال الآتية يمثلها التمثيل البياني المرسوم؟',
          figure: G.plot({ xmin: -6, xmax: 6, ymin: -6, ymax: 6, step: 1, labelStep: 2, label: 'دالة قيمة مطلقة', curves: [pts], points: [{ x: h, y: k, label: '' }] }),
          correct: `$f(x) = ${absTex(a, h, k)}$`, wrong: uniqW.map(o => `$f(x) = ${absTex(o[0], o[1], o[2])}$`),
          solution: [`الرأس عند $(${h}, ${k})$ إذن $h = ${h}$ و $k = ${k}$.`, `التمثيل يفتح ${a > 0 ? 'لأعلى' : 'لأسفل'} فالمعامل $a$ ${a > 0 ? 'موجب' : 'سالب'}.`, `ننتقل وحدة واحدة يمينًا من الرأس فنتغير $${Math.abs(a)}$ ${Math.abs(a) === 1 ? 'وحدة' : 'وحدات'} في الاتجاه الرأسي، إذن $|a| = ${Math.abs(a)}$.`, `الدالة: $f(x) = ${absTex(a, h, k)}$.`],
          verify: () => pts.every(p => Math.abs(p[1] - (a * Math.abs(p[0] - h) + k)) < 1e-9),
        };
      },
    },

    /* 9) تمييز نوع الدالة من التمثيل البياني */
    {
      id: 'graph-type', make() {
        const kinds = ['step', 'abs', 'piece', 'const'];
        const kind = U.pick(kinds);
        const names = { step: 'دالة الصحيح الأكبر (دالة درجية)', abs: 'دالة القيمة المطلقة', piece: 'دالة متعددة التعريف', const: 'دالة ثابتة' };
        const box = { xmin: -5, xmax: 5, ymin: -5, ymax: 5, step: 1 };
        let fig;
        if (kind === 'step') {
          const s = U.pick([1, 1, -1]), sh = U.int(-2, 1), segs = [], pts = [];
          for (let n = -4; n <= 3; n++) { const y = s * n + sh; if (Math.abs(y) > 5) continue; segs.push({ x1: n, y1: y, x2: n + 1, y2: y }); pts.push({ x: n, y }); pts.push({ x: n + 1, y, open: true }); }
          fig = G.plot(Object.assign({ label: 'دالة درجية' }, box, { segments: segs, points: pts }));
        } else if (kind === 'abs') {
          const a = U.pick([1, -1, 2, -2]), h = U.int(-2, 2), k = U.int(-2, 2);
          fig = G.plot(Object.assign({ label: 'دالة قيمة مطلقة' }, box, { curves: [[[-5, a * Math.abs(-5 - h) + k], [h, k], [5, a * Math.abs(5 - h) + k]]] }));
        } else if (kind === 'piece') {
          const c = U.int(-1, 1), m1 = U.pick([-1, 1, 2]), m2 = U.pick([-2, -1, 0.5, 1]), b1 = U.int(-1, 1);
          const y1c = m1 * c + b1, y2c = y1c + U.pick([-3, -2, 2, 3]), b2 = y2c - m2 * c;
          fig = G.plot(Object.assign({ label: 'دالة متعددة التعريف' }, box, {
            segments: [{ x1: -5, y1: m1 * -5 + b1, x2: c, y2: y1c }, { x1: c, y1: y2c, x2: 5, y2: m2 * 5 + b2 }],
            points: [{ x: c, y: y1c, open: true }, { x: c, y: y2c }],
          }));
        } else {
          const k = U.int(-3, 3);
          fig = G.plot(Object.assign({ label: 'دالة ثابتة' }, box, { segments: [{ x1: -5, y1: k, x2: 5, y2: k }] }));
        }
        return {
          stem: 'ما نوع الدالة الممثلة بالتمثيل البياني الآتي؟',
          figure: fig, correct: names[kind], wrong: kinds.filter(x => x !== kind).map(x => names[x]),
          solution: ({
            step: ['الرسم قطع أفقية متتالية، كل قطعة تنتهي بدائرة مفتوحة وتبدأ التي بعدها بدائرة مغلقة، تشبه درجات السلم.', 'هذه دالة الصحيح الأكبر (دالة درجية).'],
            abs: ['التمثيل على شكل حرف $V$ (أو مقلوب $V$) له رأس واحد.', 'هذه دالة القيمة المطلقة.'],
            piece: ['التمثيل يتكون من جزأين مستقيمين مختلفي الميل وبينهما قفزة عند نقطة التغير (دائرة مفتوحة ومغلقة).', 'هذه دالة متعددة التعريف.'],
            const: ['التمثيل مستقيم أفقي، فقيمة $y$ ثابتة لكل قيم $x$.', 'هذه دالة ثابتة.'],
          })[kind],
        };
      },
    },

    /* 10) عبارة صحيحة عن الدوال الخاصة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 11) عبارة خاطئة عن الدوال الخاصة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
