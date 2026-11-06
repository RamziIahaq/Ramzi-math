/* =====================================================================
   lessons/1-2.js — مولّد أسئلة الدرس 1-2: العلاقات والدوال
   ---------------------------------------------------------------------
   يغطي: المجال والمدى، تمييز الدالة (أزواج/جدول/اختبار الخط الرأسي)،
   قراءة المجال والمدى من الرسم، التعويض في الدوال، الدوال المنفصلة والمتصلة.
   طريقة التعديل: نفس فكرة 1-1.js (كل عنصر = قالب سؤال).
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, G = window.MathGraph;

  const rng = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  const sortN = a => a.slice().sort((p, q) => p - q);
  const uniqS = a => sortN([...new Set(a)]);
  const setS = a => `$${U.set(uniqS(a))}$`;                       // مجموعة مرتبة
  const pairsS = ps => `$${U.pts(ps)}$`;
  const isFunc = ps => { const m = new Map(); for (const [x, y] of ps) { if (m.has(x) && m.get(x) !== y) return false; m.set(x, y); } return true; };
  const neg = n => String(n).replace('-', '−');

  /* دالة عشوائية (مجموعة أزواج): كل x يظهر مرة واحدة. repeatY=true تكرار قيمة y */
  function genFn(n, repeatY) {
    const xs = U.sample(rng(-5, 8), n);
    let ys;
    if (repeatY) { ys = U.sample(rng(-6, 9), n - 1); ys.push(ys[0]); ys = U.shuffle(ys); }
    else ys = U.sample(rng(-6, 9), n);
    return U.shuffle(xs.map((x, i) => [x, ys[i]]));
  }
  /* علاقة ليست دالة: نضيف زوجًا له نفس x ولكن y مختلف */
  function genNonFn(n) {
    const base = genFn(n - 1, false);
    const [x, y] = U.pick(base);
    let y2; do { y2 = U.int(-6, 9); } while (y2 === y);
    return U.shuffle(base.concat([[x, y2]]));
  }
  function repeatedX(ps) {
    for (const [x] of ps) { const ys = [...new Set(ps.filter(p => p[0] === x).map(p => p[1]))]; if (ys.length > 1) return { x, ys }; }
    return null;
  }

  /* خيارات «دالة/ليست دالة؛ لأن ...»  — الصحيح واحد والبقية استنتاجات خاطئة شائعة */
  function verdictSet(isFn, ctx) {
    if (isFn) {
      const pool = [
        'ليست دالة؛ لأن قيم $x$ غير مرتبة تصاعديًا',
        'ليست دالة؛ لأن قيم $y$ ليست متتالية',
        'ليست دالة؛ لأن قيم $y$ لا تساوي قيم $x$',
      ];
      if (ctx.yRepeats) pool.unshift('ليست دالة؛ لأن إحدى قيم $y$ تتكرر');
      if (ctx.hasNeg) pool.push('ليست دالة؛ لأن بعض القيم أعداد سالبة');
      const decoys = (ctx.yRepeats ? [pool[0]] : []).concat(U.sample(pool.slice(ctx.yRepeats ? 1 : 0), 3));
      return { correct: 'دالة؛ لأن كل قيمة للمدخل $x$ تقابل قيمة واحدة فقط للمخرج $y$', wrong: decoys.slice(0, 3) };
    }
    return {
      correct: `ليست دالة؛ لأن المدخل $x = ${ctx.x}$ يقابل المخرجين $${ctx.ys[0]}$ و $${ctx.ys[1]}$`,
      wrong: U.sample([
        'دالة؛ لأن كل قيمة للمخرج $y$ تقابل قيمة واحدة للمدخل $x$',
        'دالة؛ لأن كل مدخل $x$ يقابله مخرج $y$ واحد على الأقل',
        'دالة؛ لأن عدد قيم $x$ يساوي عدد قيم $y$',
        'دالة؛ لأن جميع القيم أعداد صحيحة',
      ], 3),
    };
  }

  /* أشكال التمثيل البياني للاختبار الرأسي */
  function graphShape() {
    const name = U.pick(['parab', 'line', 'abs', 'cubic', 'circle', 'sidepar', 'vline', 'ellipse']);
    const lo = -5, hi = 5;
    switch (name) {
      case 'parab': { const a = U.pick([1, -1, 2, -2]), h = U.int(-2, 2), k = U.int(-2, 2); return { fn: true, curves: [G.fnPts(x => a * (x - h) * (x - h) + k, lo, hi, 200)] }; }
      case 'line': { const m = U.pick([-2, -1, 1, 2, 0.5, -0.5]), b = U.int(-3, 3); return { fn: true, curves: [G.fnPts(x => m * x + b, lo, hi, 4)] }; }
      case 'abs': { const a = U.pick([1, -1, 2, -2, 0.5]), h = U.int(-2, 2), k = U.int(-2, 2); return { fn: true, curves: [G.fnPts(x => a * Math.abs(x - h) + k, lo, hi, 200)] }; }
      case 'cubic': { const h = U.int(-1, 1), k = U.int(-1, 1), s = U.pick([0.12, -0.12, 0.2]); return { fn: true, curves: [G.fnPts(x => s * Math.pow(x - h, 3) + k, lo, hi, 200)] }; }
      case 'circle': { const r = U.int(2, 4), h = U.int(-1, 1), k = U.int(-1, 1), pts = []; for (let i = 0; i <= 80; i++) { const t = 2 * Math.PI * i / 80; pts.push([h + r * Math.cos(t), k + r * Math.sin(t)]); } return { fn: false, curves: [pts] }; }
      case 'ellipse': { const p = U.int(2, 4), q = U.pick([1.5, 2, 3]), pts = []; for (let i = 0; i <= 80; i++) { const t = 2 * Math.PI * i / 80; pts.push([p * Math.cos(t), q * Math.sin(t)]); } return { fn: false, curves: [pts] }; }
      case 'sidepar': { const s = U.pick([0.5, -0.5, 0.25, -0.25]), h = U.int(-2, 2), k = U.int(-1, 1), pts = []; for (let y = -5; y <= 5.001; y += 0.05) pts.push([s * (y - k) * (y - k) + h, y]); return { fn: false, curves: [pts] }; }
      default: { const c = U.int(-3, 3); return { fn: false, lines: [{ a: 1, b: 0, c }] }; }
    }
  }
  const plotBox = { xmin: -5, xmax: 5, ymin: -5, ymax: 5, step: 1 };

  const CONT = [
    'المسافة التي تقطعها سيارة تسير بسرعة ثابتة بالنسبة للزمن',
    'ارتفاع شمعة مشتعلة بالنسبة للزمن',
    'كمية الماء في خزان يُملأ بمعدل ثابت بالنسبة للزمن',
    'درجة حرارة قطعة معدن أثناء تسخينها بالنسبة للزمن',
    'وزن طفل بالنسبة لعمره',
    'مسافة سقوط كرة بالنسبة للزمن منذ لحظة تركها',
  ];
  const DISC = [
    'ثمن الكتب بالنسبة لعدد الكتب المشتراة',
    'عدد العجلات بالنسبة لعدد السيارات',
    'أجرة الحافلة الكلية بالنسبة لعدد الركاب',
    'عدد الأقلام الكلي بالنسبة لعدد العلب',
    'ثمن البطاقات بالنسبة لعدد البطاقات المشتراة',
    'عدد الأرجل بالنسبة لعدد الكراسي',
  ];

  E.register('1-2', [

    /* 1) المجال أو المدى لعلاقة معطاة بأزواج */
    {
      id: 'domain-range', make() {
        let ps, D, R;
        do {
          const n = U.int(4, 6); ps = [];
          for (let i = 0; i < n; i++) ps.push([U.int(-5, 7), U.int(-6, 9)]);
          ps = ps.filter((p, i) => ps.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i);
          D = uniqS(ps.map(p => p[0])); R = uniqS(ps.map(p => p[1]));
        } while (ps.length < 4 || D.length < 3 || R.length < 3 || JSON.stringify(D) === JSON.stringify(R));
        const askD = U.pick([true, false]);
        const good = askD ? D : R, other = askD ? R : D;
        const dropOne = good.filter((_, i) => i !== U.int(0, good.length - 1));
        const extra = other.filter(v => !good.includes(v));
        const plusOne = good.concat(extra.length ? [U.pick(extra)] : [good[good.length - 1] + 1]);
        const all = uniqS(D.concat(R));
        const flipSign = good.map((v, i) => i === 0 ? -v : v);
        const cands = [other, dropOne, plusOne, all, flipSign].map(uniqS)
          .filter(a => JSON.stringify(a) !== JSON.stringify(good)).map(a => `$${U.set(a)}$`);
        return {
          stem: `أوجد ${askD ? 'مجال' : 'مدى'} العلاقة الآتية:\n$${U.pts(ps)}$`,
          correct: `$${U.set(good)}$`, wrong: cands,
          solution: [
            'المجال هو مجموعة جميع المدخلات ($x$) أي الإحداثيات الأولى، والمدى هو مجموعة جميع المخرجات ($y$) أي الإحداثيات الثانية.',
            `المجال $= ${U.set(D)}$ ، والمدى $= ${U.set(R)}$ (نكتب كل عنصر مرة واحدة فقط ونرتبه).`,
            `المطلوب: ${askD ? 'المجال' : 'المدى'} $= ${U.set(good)}$.`,
          ],
          verify: () => JSON.stringify(good) === JSON.stringify(uniqS(ps.map(p => p[askD ? 0 : 1]))),
        };
      },
    },

    /* 2) أي العلاقات تمثل دالة / لا تمثل دالة */
    {
      id: 'which-function', make() {
        const wantFn = U.pick([true, false]);
        const mk = fn => fn ? genFn(4, U.pick([true, false])) : genNonFn(4);
        const good = mk(wantFn), bad = [mk(!wantFn), mk(!wantFn), mk(!wantFn)];
        const why = ps => {
          const r = repeatedX(ps);
          return r ? `${pairsS(ps)} ليست دالة لأن $x = ${r.x}$ يقابل $${r.ys[0]}$ و $${r.ys[1]}$.` : `${pairsS(ps)} دالة لأن كل $x$ يظهر مع قيمة $y$ واحدة فقط.`;
        };
        return {
          stem: wantFn ? 'أي العلاقات الآتية تمثل دالة؟' : 'أي العلاقات الآتية لا تمثل دالة؟',
          correct: pairsS(good), wrong: bad.map(pairsS),
          solution: ['العلاقة تكون دالة إذا قابل كل مدخل $x$ مخرجٌ واحد فقط $y$ (لا يتكرر $x$ مع قيمتين مختلفتين).'].concat([good].concat(bad).map(why)),
          verify: () => isFunc(good) === wantFn && bad.every(b => isFunc(b) !== wantFn),
        };
      },
    },

    /* 3) جدول: هل يمثل دالة؟ */
    {
      id: 'table-verdict', make() {
        const isFn = U.pick([true, false]);
        const n = U.int(4, 5);
        const ps = isFn ? genFn(n, U.pick([true, false])) : genNonFn(n);
        const ys = ps.map(p => p[1]);
        const rep = repeatedX(ps);
        const v = verdictSet(isFn, isFn ? { yRepeats: new Set(ys).size < ys.length, hasNeg: ps.some(p => p[0] < 0 || p[1] < 0) } : rep);
        return {
          stem: 'هل العلاقة الممثلة بالجدول الآتي دالة؟',
          figure: G.table([['$x$'].concat(ps.map(p => p[0])), ['$y$'].concat(ps.map(p => p[1]))]),
          correct: v.correct, wrong: v.wrong,
          solution: isFn
            ? ['ننظر إلى قيم $x$: لا توجد قيمة $x$ تظهر مع أكثر من قيمة $y$.', 'إذن كل مدخل له مخرج واحد فقط، فالعلاقة دالة. (تكرار قيمة $y$ لا يمنع كون العلاقة دالة).']
            : [`قيمة $x = ${rep.x}$ تظهر مرتين مع $y = ${rep.ys[0]}$ و $y = ${rep.ys[1]}$.`, 'المدخل نفسه يقابل مخرجين مختلفين، إذن العلاقة ليست دالة.'],
          verify: () => isFunc(ps) === isFn,
        };
      },
    },

    /* 4) اختبار الخط الرأسي */
    {
      id: 'vertical-line', make() {
        const s = graphShape();
        const pool = s.fn
          ? ['ليست دالة؛ لأن أي مستقيم أفقي يقطع التمثيل البياني في أكثر من نقطة', 'ليست دالة؛ لأن التمثيل البياني ليس مستقيمًا', 'ليست دالة؛ لأن التمثيل البياني يمر بأكثر من ربع في المستوى الإحداثي', 'ليست دالة؛ لأن التمثيل البياني ينحني']
          : ['دالة؛ لأن أي مستقيم أفقي يقطع التمثيل البياني في نقطتين على الأكثر', 'دالة؛ لأن التمثيل البياني متصل', 'دالة؛ لأن كل قيمة $y$ تقابل قيمة واحدة لـ $x$ فقط', 'دالة؛ لأن التمثيل البياني متماثل حول أحد المحورين'];
        return {
          stem: 'هل التمثيل البياني الآتي يمثل دالة؟ اختر التبرير الصحيح.',
          figure: G.plot(Object.assign({ label: 'تمثيل بياني' }, plotBox, { curves: s.curves || [], lines: s.lines || [] })),
          correct: s.fn ? 'دالة؛ لأن أي مستقيم رأسي يقطع التمثيل البياني في نقطة واحدة على الأكثر' : 'ليست دالة؛ لأن مستقيمًا رأسيًا يقطع التمثيل البياني في أكثر من نقطة',
          wrong: U.sample(pool, 3),
          solution: [
            'نستعمل اختبار الخط الرأسي: نمرّر مستقيمًا رأسيًا على التمثيل البياني.',
            s.fn ? 'أي مستقيم رأسي يقطع التمثيل في نقطة واحدة على الأكثر، أي أن كل $x$ له $y$ واحد، فالعلاقة دالة.'
              : 'نجد مستقيمًا رأسيًا يقطع التمثيل في نقطتين أو أكثر، أي أن $x$ واحدًا يقابل أكثر من $y$، فالعلاقة ليست دالة.',
          ],
        };
      },
    },

    /* 5) المجال أو المدى من تمثيل بياني بنقاط */
    {
      id: 'graph-domain-range', make() {
        const ps = genFn(U.int(4, 5), U.pick([true, false]));
        const D = uniqS(ps.map(p => p[0])), R = uniqS(ps.map(p => p[1]));
        if (JSON.stringify(D) === JSON.stringify(R)) return this.make();
        const askD = U.pick([true, false]);
        const good = askD ? D : R, other = askD ? R : D;
        const dropOne = good.slice(1), extra = other.find(v => !good.includes(v));
        const cands = [other, dropOne, good.concat([extra === undefined ? good[good.length - 1] + 1 : extra]), good.map(v => -v)].map(uniqS)
          .filter(a => JSON.stringify(a) !== JSON.stringify(good)).map(a => `$${U.set(a)}$`);
        return {
          stem: `ما ${askD ? 'مجال' : 'مدى'} الدالة الممثلة بيانيًا في الشكل الآتي؟`,
          figure: G.plot({ xmin: -6, xmax: 9, ymin: -7, ymax: 10, step: 1, labelStep: 2, label: 'نقاط', points: ps.map(p => ({ x: p[0], y: p[1] })) }),
          correct: `$${U.set(good)}$`, wrong: cands,
          solution: [
            `نقرأ إحداثيات النقاط: $${U.pts(ps.slice().sort((a, b) => a[0] - b[0]))}$.`,
            askD ? `المجال هو مجموعة الإحداثيات السينية $x$: $${U.set(D)}$.` : `المدى هو مجموعة الإحداثيات الصادية $y$: $${U.set(R)}$.`,
          ],
          verify: () => JSON.stringify(good) === JSON.stringify(uniqS(ps.map(p => p[askD ? 0 : 1]))),
        };
      },
    },

    /* 6) إيجاد قيمة دالة تربيعية عند عدد */
    {
      id: 'evaluate', make() {
        const quad = U.pick([true, true, false]);
        const a = U.nz(-4, 5), b = U.nz(-7, 7), c = U.int(-9, 9), v = U.nz(-4, 4);
        if (quad) {
          const val = a * v * v + b * v + c;
          const cands = [a * (-(v * v)) + b * v + c, a * v * v - b * v + c, a * v * v + b * v - c, (a * v) * (a * v) + b * v + c, a * v * v + b * v, a * 2 * v + b * v + c, -val];
          return {
            stem: `إذا كانت $f(x) = ${U.expr([[a, 'x^2'], [b, 'x'], [c, '']])}$ فأوجد $f(${v})$.`,
            correct: `${val}`, wrong: cands.filter(w => w !== val).map(String),
            solution: [`نعوّض $x = ${v}$ في الدالة: $f(${v}) = ${U.expr([[a, `(${v})^2`], [b, `(${v})`], [c, '']])}$.`, `نحسب القوة أولًا: $(${v})^2 = ${v * v}$ ثم نضرب ونجمع.`, `$f(${v}) = ${U.expr([[a * v * v, ''], [b * v, ''], [c, '']])} = ${val}$.`],
            verify: () => { const f = x => a * x * x + b * x + c; return f(v) === val; },
          };
        }
        const val = a * v + c;
        return {
          stem: `إذا كانت $f(x) = ${U.lin(a, c)}$ فأوجد $f(${v})$.`,
          correct: `${val}`, wrong: [a * v - c, -a * v + c, a + v + c, a * (v + c), (a + c) * v].filter(w => w !== val).map(String),
          solution: [`نعوّض $x = ${v}$: $f(${v}) = ${U.expr([[a, `(${v})`], [c, '']])}$.`, `$f(${v}) = ${U.expr([[a * v, ''], [c, '']])} = ${val}$.`],
        };
      },
    },

    /* 7) إيجاد f(a + k) كعبارة جبرية */
    {
      id: 'evaluate-expression', make() {
        const q = U.nz(-5, 5), r = U.int(-6, 6), k = U.nz(-3, 3);
        const right = [1, 2 * k + q, k * k + q * k + r];
        const tex = co => U.expr([[co[0], 'a^2'], [co[1], 'a'], [co[2], '']]);
        const cands = [[1, q, k * k + q * k + r], [1, 2 * k + q, k * k + r], [1, 2 * k + q, k * k + q * k - r], [1, 2 * k - q, k * k + q * k + r], [1, q, k * k + r], [1, 2 * k + q, q * k + r]];
        const wrongs = cands.filter(co => co.join() !== right.join()).map(co => `$${tex(co)}$`);
        const inside = U.expr([[1, 'a'], [k, '']]);
        return {
          stem: `إذا كانت $f(x) = ${U.expr([[1, 'x^2'], [q, 'x'], [r, '']])}$ فأوجد $f(${inside})$.`,
          correct: `$${tex(right)}$`, wrong: wrongs,
          solution: [
            `نعوّض $x = ${inside}$: $f(${inside}) = (${inside})^2 ${q < 0 ? '-' : '+'} ${Math.abs(q)}(${inside}) ${r < 0 ? '-' : '+'} ${Math.abs(r)}$.`,
            `نفك المربع: $(${inside})^2 = a^2 ${k < 0 ? '-' : '+'} ${Math.abs(2 * k)}a + ${k * k}$.`,
            `نوزّع $${q}$ على القوس: $${U.expr([[q, 'a'], [q * k, '']])}$.`,
            `نجمع الحدود المتشابهة: $${tex(right)}$.`,
          ],
          verify: () => { const f = x => x * x + q * x + r; return [-2, -1, 0, 1, 3].every(t => f(t + k) === t * t + right[1] * t + right[2]); },
        };
      },
    },

    /* 8) إيجاد x عند قيمة معلومة للدالة */
    {
      id: 'solve-input', make() {
        const a = U.nz(-5, 6), b = U.int(-9, 9), x0 = U.nz(-6, 7);
        const k = a * x0 + b;
        const cands = [U.frTex(k + b, a), U.frTex(k, a) , U.frTex((k - b) * a, 1), U.frTex(-(k - b), a), U.frTex(k - b, 1), `${x0 + 1}`, `${x0 - 1}`];
        return {
          stem: `إذا كانت $f(x) = ${U.lin(a, b)}$ فأوجد قيمة $x$ التي تجعل $f(x) = ${k}$.`,
          correct: `$${x0}$`, wrong: U.uniq(cands.filter(c => c !== `${x0}`)).map(c => `$${c}$`),
          solution: [`نضع $f(x) = ${k}$: $${U.lin(a, b)} = ${k}$.`, `ننقل الحد الثابت: $${U.expr([[a, 'x']])} = ${k - b}$.`, `نقسم على $${a}$: $x = ${x0}$.`],
          verify: () => a * x0 + b === k,
        };
      },
    },

    /* 9) مدى دالة من مجالها المعطى */
    {
      id: 'range-from-rule', make() {
        const quad = U.pick([true, false]);
        const dom = U.sample(rng(-4, 5), 4).sort((p, q) => p - q);
        let f, rule, wrongF;
        if (quad) { const a = U.nz(-3, 3), c = U.int(-5, 5); f = x => a * x * x + c; rule = U.expr([[a, 'x^2'], [c, '']]); wrongF = [x => a * -(x * x) + c, x => (a * x) * (a * x) + c, x => a * x + c]; }
        else { const a = U.nz(-4, 5), b = U.nz(-8, 8); f = x => a * x + b; rule = U.lin(a, b); wrongF = [x => a * x - b, x => a + x + b, x => a * (x + b)]; }
        const R = uniqS(dom.map(f));
        if (R.length < 3) return this.make();
        const cands = wrongF.map(g => uniqS(dom.map(g))).concat([dom]).filter(a => JSON.stringify(a) !== JSON.stringify(R));
        return {
          stem: `أوجد مدى الدالة $f(x) = ${rule}$ إذا كان مجالها $${U.set(dom)}$.`,
          correct: `$${U.set(R)}$`, wrong: cands.map(a => `$${U.set(a)}$`),
          solution: [`المدى هو مجموعة قيم $f(x)$ لكل $x$ في المجال.`].concat(dom.map(x => `$f(${x}) = ${f(x)}$`)).concat([`المدى $= ${U.set(R)}$.`]),
          verify: () => JSON.stringify(R) === JSON.stringify(uniqS(dom.map(f))),
        };
      },
    },

    /* 10) علاقة واقعية: متصلة أم منفصلة */
    {
      id: 'discrete-context', make() {
        const askCont = U.pick([true, false]);
        const good = U.pick(askCont ? CONT : DISC), bad = U.sample(askCont ? DISC : CONT, 3);
        return {
          stem: askCont ? 'أي العلاقات الآتية تمثل دالة متصلة؟' : 'أي العلاقات الآتية تمثل دالة منفصلة؟',
          correct: good, wrong: bad,
          solution: [
            'الدالة المتصلة: يمكن أن يأخذ مجالها أي قيمة في فترة (مثل الزمن والمسافة والوزن)، ويمثلها خط أو منحنى غير منقطع.',
            'الدالة المنفصلة: مجالها قيم محددة معدودة (مثل عدد الأشياء)، ويمثلها نقاط منفصلة.',
            `إذن الإجابة: «${good}».`,
          ],
        };
      },
    },

    /* 11) تمثيل بياني: منفصلة أم متصلة */
    {
      id: 'discrete-graph', make() {
        const disc = U.pick([true, false]);
        const m = U.pick([-2, -1, 1, 2, 3]), b = U.int(-3, 3);
        let fig;
        if (disc) {
          const n = U.int(4, 5), pts = []; for (let x = 0; x < n; x++) pts.push({ x, y: m * x + b });
          fig = G.plot({ xmin: -1, xmax: 6, ymin: -8, ymax: 12, step: 1, labelStep: 2, label: 'نقاط', points: pts });
        } else {
          const x1 = U.int(-4, -1), x2 = U.int(2, 5);
          fig = G.plot({ xmin: -6, xmax: 6, ymin: -8, ymax: 8, step: 2, labelStep: 2, label: 'مستقيم', segments: [{ x1, y1: m * x1 + b, x2, y2: m * x2 + b }], points: [{ x: x1, y: m * x1 + b }, { x: x2, y: m * x2 + b }] });
        }
        return {
          stem: 'هل الدالة الممثلة بالشكل الآتي منفصلة أم متصلة؟',
          figure: fig,
          correct: disc ? 'منفصلة؛ لأن التمثيل البياني يتكون من نقاط منفصلة' : 'متصلة؛ لأن التمثيل البياني خط غير منقطع',
          wrong: disc
            ? ['متصلة؛ لأن النقاط تقع على استقامة واحدة', 'متصلة؛ لأن لكل قيمة $x$ قيمة $y$ واحدة', 'ليست دالة؛ لأن النقاط غير متصلة']
            : ['منفصلة؛ لأن التمثيل البياني خط مائل', 'منفصلة؛ لأن للتمثيل البياني نقطتي نهاية', 'ليست دالة؛ لأن التمثيل البياني متصل'],
          solution: disc
            ? ['التمثيل البياني مجموعة نقاط منفصلة بينها فراغات، لذلك الدالة منفصلة.', 'وقوع النقاط على استقامة واحدة لا يجعل الدالة متصلة.']
            : ['التمثيل البياني خط غير منقطع، يمكن رسمه دون رفع القلم، لذلك الدالة متصلة.'],
        };
      },
    },
  ]);
})();
