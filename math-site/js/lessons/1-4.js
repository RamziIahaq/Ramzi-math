/* =====================================================================
   lessons/1-4.js — مولّد أسئلة الدرس 1-4:
   تمثيل المتباينات الخطية ومتباينات القيمة المطلقة بيانيًا
   ---------------------------------------------------------------------
   يغطي: نوع الخط الحدودي واتجاه التظليل، اختبار نقطة، قراءة المتباينة من
   الرسم، اختيار الرسم المناسب لمتباينة، متباينات القيمة المطلقة بمتغير واحد
   (الحل وخط الأعداد) وبمتغيرين (نقطة حل، رأس وتظليل)، وصياغة المتباينة من مسألة.
   أي قيد يُمثَّل بالكائن {a,b,c,op} ومعناه:  a·x + b·y  op  c
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, G = window.MathGraph;
  const BOX = { xmin: -6, xmax: 6, ymin: -6, ymax: 6 };
  const opT = U.opTex;

  /* نص قيد بصيغة الميل  y op mx + k  (a=-m, b=1) */
  const slopeTex = c => `y ${opT(c.op)} ${U.expr([[-c.a, 'x'], [c.c, '']])}`;
  const stdTex = c => `${U.expr([[c.a, 'x'], [c.b, 'y']])} ${opT(c.op)} ${c.c}`;
  const consTex = c => (c.b === 1 ? slopeTex(c) : stdTex(c));

  /* رسم متباينة خطية: خط حدودي (متقطع إذا كانت المتباينة صارمة) + تظليل نصف المستوى */
  function drawIneq(c, w) {
    return G.plot(Object.assign({ w: w || 320, h: w || 320, step: 1, labelStep: (w && w < 200) ? 3 : 2, label: 'تمثيل متباينة' }, BOX, {
      lines: [{ a: c.a, b: c.b, c: c.c, dashed: U.isStrict(c.op) }],
      shade: [G.region([c], BOX)],
    }));
  }
  /* هل التظليل يطابق المتباينة؟ نختبر نقاطًا صحيحة ليست على الخط */
  function shadeMatches(c) {
    const poly = G.region([c], BOX);
    for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) {
      if (Math.abs(c.a * x + c.b * y - c.c) < 1e-9) continue;
      if (G.inPoly(poly, x, y) !== G.holds(c, x, y)) return false;
    }
    return true;
  }
  const abovePart = c => G.holds(c, 0, 1000);              // هل التظليل أعلى الخط؟

  /* متباينة عشوائية بالصيغة y op mx + k */
  function randSlope() {
    return { a: -U.pick([-3, -2, -1, 1, 2, 3]), b: 1, c: U.nz(-4, 4), op: U.pick(['<=', '>=', '<', '>']) };
  }
  /* متباينة عشوائية بالصيغة القياسية ax + by op c (قد يكون b سالبًا) */
  function randStd() {
    const a = U.nz(-4, 4), b = U.nz(-4, 4);
    return { a, b, c: U.nz(-8, 8), op: U.pick(['<=', '>=', '<', '>']) };
  }
  /* خطوات تحويل المتباينة القياسية إلى صيغة الميل */
  function toSlopeSteps(c) {
    if (c.b === 1) return [`المتباينة بصيغة الميل أصلًا: $${slopeTex(c)}$.`];
    const res = { a: -c.a / c.b, c: c.c / c.b, op: c.b < 0 ? U.flipOp(c.op) : c.op };
    const rhs = U.expr2([[-c.a, c.b, 'x'], [c.c, c.b, '']]);
    const steps = [`نعزل $y$: $${U.expr([[c.b, 'y']])} ${opT(c.op)} ${U.expr([[-c.a, 'x'], [c.c, '']])}$.`];
    steps.push(c.b < 0 ? `نقسم على $${c.b}$ وهو عدد سالب فنعكس اتجاه المتباينة: $y ${opT(res.op)} ${rhs}$.` : `نقسم على $${c.b}$: $y ${opT(res.op)} ${rhs}$.`);
    return steps;
  }

  /* خيارات متباينات بديلة (خاطئة) للقيد c: تغيير الاتجاه، الصرامة، إشارة الميل، إشارة القيمة الثابتة */
  function variantsOf(c) {
    const v = [
      Object.assign({}, c, { op: U.flipOp(c.op) }),
      Object.assign({}, c, { op: U.flipStrict(c.op) }),
      Object.assign({}, c, { a: -c.a }),
      Object.assign({}, c, { c: -c.c }),
      Object.assign({}, c, { a: -c.a, op: U.flipOp(c.op) }),
    ];
    return v;
  }

  /* ----- مساعدات متباينات القيمة المطلقة بمتغير واحد ----- */
  // |x - h| op r  →  {tex, test(x)}
  const absOneVar = (h, r, op) => ({
    tex: `|${U.expr([[1, 'x'], [-h, '']])}| ${opT(op)} ${r}`,
    test: x => { const d = Math.abs(x - h); return op === '<' ? d < r : op === '<=' ? d <= r : op === '>' ? d > r : d >= r; },
  });
  const solTex = (L, R, op) => ({
    '<': `${L} < x < ${R}`, '<=': `${L} \\le x \\le ${R}`,
    '>': `x < ${L} $ أو $ x > ${R}`, '>=': `x \\le ${L} $ أو $ x \\ge ${R}`,
  })[op];
  const solTest = (L, R, op) => x => op === '<' ? (x > L && x < R) : op === '<=' ? (x >= L && x <= R) : op === '>' ? (x < L || x > R) : (x <= L || x >= R);
  const samples = []; for (let x = -20; x <= 20; x += 0.5) samples.push(x);
  const sameSet = (f, g) => samples.every(x => f(x) === g(x));

  E.register('1-4', [

    /* 1) نوع الخط الحدودي واتجاه التظليل */
    {
      id: 'line-style', make() {
        const c = U.pick([true, false]) ? randSlope() : randStd();
        const dashed = U.isStrict(c.op), above = abovePart(c);
        const combos = [['خط متصل', 'أعلى'], ['خط متصل', 'أسفل'], ['خط متقطع', 'أعلى'], ['خط متقطع', 'أسفل']];
        const txt = cb => `${cb[0]}، والتظليل ${cb[1]} الخط`;
        const good = [dashed ? 'خط متقطع' : 'خط متصل', above ? 'أعلى' : 'أسفل'];
        const opts = U.shuffle(combos.map(txt));
        return {
          stem: `ما نوع الخط الحدودي واتجاه التظليل عند تمثيل المتباينة $${consTex(c)}$ بيانيًا؟`,
          options: opts, answer: opts.indexOf(txt(good)),
          solution: [
            `الرمز $${opT(c.op)}$ ${dashed ? 'صارم ($<$ أو $>$) فيكون الخط الحدودي متقطعًا لأن نقاط الخط ليست حلولًا.' : 'غير صارم ($\\le$ أو $\\ge$) فيكون الخط الحدودي متصلًا لأن نقاط الخط حلول.'}`,
          ].concat(c.b === 1 ? [] : toSlopeSteps(c)).concat([
            `بعد عزل $y$ يصبح الرمز $${opT(c.b < 0 ? U.flipOp(c.op) : c.op)}$ ومعناه أن التظليل ${above ? 'أعلى' : 'أسفل'} الخط الحدودي (جهة القيم الأكبر لـ $y$ تعني أعلى، والأصغر تعني أسفل).`,
          ]),
          verify: () => dashed === U.isStrict(c.op) && above === G.holds(c, 0, 1000) && above !== G.holds(c, 0, -1000),
        };
      },
    },

    /* 2) أي النقاط حل للمتباينة */
    {
      id: 'test-point', make() {
        const c = randStd();
        const sat = [], unsat = [], onLine = [];
        for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) {
          if (Math.abs(c.a * x + c.b * y - c.c) < 1e-9) onLine.push([x, y]);
          (G.holds(c, x, y) ? sat : unsat).push([x, y]);
        }
        if (sat.length < 10 || unsat.length < 10) return this.make();
        const good = U.pick(sat);
        const bad = [];
        if (U.isStrict(c.op) && onLine.length) bad.push(U.pick(onLine));          // نقطة على الخط الصارم: ليست حلًا
        while (bad.length < 3) { const p = U.pick(unsat); if (!bad.some(q => q[0] === p[0] && q[1] === p[1])) bad.push(p); }
        const val = p => c.a * p[0] + c.b * p[1];
        const lines = [`نعوّض كل نقطة في المتباينة $${stdTex(c)}$:`];
        [good].concat(bad).forEach(p => lines.push(`$(${p[0]}, ${p[1]})$: $${U.expr([[c.a, `(${p[0]})`], [c.b, `(${p[1]})`]])} = ${val(p)}$ ${G.holds(c, p[0], p[1]) ? `و $${val(p)} ${opT(c.op)} ${c.c}$ صحيحة، فالنقطة حل.` : `و $${val(p)} ${opT(c.op)} ${c.c}$ غير صحيحة، فالنقطة ليست حلًا.`}`));
        return {
          stem: `أي النقاط الآتية تمثل حلًا للمتباينة $${stdTex(c)}$؟`,
          correct: `$(${good[0]}, ${good[1]})$`, wrong: bad.map(p => `$(${p[0]}, ${p[1]})$`),
          solution: lines,
          verify: () => G.holds(c, good[0], good[1]) && bad.every(p => !G.holds(c, p[0], p[1])),
        };
      },
    },

    /* 3) قراءة المتباينة من الرسم */
    {
      id: 'graph-to-ineq', make() {
        const c = randSlope();
        const vs = U.sample(variantsOf(c), 3);
        return {
          stem: 'أي المتباينات الآتية يمثلها التمثيل البياني المرسوم؟',
          figure: drawIneq(c),
          correct: `$${consTex(c)}$`, wrong: vs.map(v => `$${consTex(v)}$`),
          solution: [
            `نحدد الخط الحدودي: يقطع المحور $y$ عند $${c.c}$ وميله $${-c.a}$ فمعادلته $y = ${U.expr([[-c.a, 'x'], [c.c, '']])}$.`,
            `الخط ${U.isStrict(c.op) ? 'متقطع فالمتباينة صارمة ($<$ أو $>$)' : 'متصل فالمتباينة غير صارمة ($\\le$ أو $\\ge$)'}.`,
            `التظليل ${abovePart(c) ? 'أعلى' : 'أسفل'} الخط فالرمز هو $${opT(c.op)}$.`,
            `المتباينة: $${consTex(c)}$.`,
          ],
          verify: () => shadeMatches(c),
        };
      },
    },

    /* 4) اختيار الرسم المناسب للمتباينة (الخيارات رسوم) */
    {
      id: 'ineq-to-graph', make() {
        const c = U.pick([true, false]) ? randSlope() : Object.assign(randStd(), { c: U.nz(-6, 6) });
        const vs = U.sample(variantsOf(c).filter(v => v.c !== 0 || c.c === 0), 3);
        const W = 190;
        return {
          stem: `أي التمثيلات البيانية الآتية يمثل المتباينة $${consTex(c)}$؟`,
          correct: drawIneq(c, W), wrong: vs.map(v => drawIneq(v, W)),
          solution: (c.b === 1 ? [] : toSlopeSteps(c)).concat([
            `الخط الحدودي: ${U.isStrict(c.op) ? 'متقطع (متباينة صارمة)' : 'متصل (متباينة غير صارمة)'}.`,
            `نختبر نقطة مثل $(0, 0)$ إن لم تقع على الخط: $${U.expr([[c.a, '(0)'], [c.b, '(0)']])} = 0$ و $0 ${opT(c.op)} ${c.c}$ ${G.holds(c, 0, 0) ? 'صحيحة فنظلل الجهة التي فيها نقطة الأصل' : 'غير صحيحة فنظلل الجهة التي ليس فيها نقطة الأصل'}.`,
            'الرسم الذي يحقق نوع الخط وجهة التظليل معًا هو الصحيح.',
          ]),
          verify: () => shadeMatches(c),
        };
      },
    },

    /* 5) حل متباينة قيمة مطلقة بمتغير واحد */
    {
      id: 'abs-solve', make() {
        const op = U.pick(['<', '<=', '>', '>=']);
        const a = U.pick([1, 1, 2, 3, 4]);
        let L, R;
        do { L = U.int(-8, 3); R = U.int(L + 2, 9); } while (a % 2 === 1 && a > 1 && (L + R) % 2 !== 0);
        const b = -a * (L + R) / 2, r = a * (R - L) / 2;
        const innerTex = U.lin(a, b);
        const good = solTest(L, R, op);
        const cands = [
          [solTex(L, R, op), null],
          [solTex(L, R, { '<': '>', '<=': '>=', '>': '<', '>=': '<=' }[op]), 'swap'],                 // خلط بين "و" و"أو"
          [solTex(-R, -L, op), 'neg'],                                                                  // أخطأ إشارة نقطة النهاية
          [solTex(L, R, U.flipStrict(op)), 'strict'],                                                   // أخطأ الصرامة
          [solTex(L + 1, R + 1, op), 'shift'],
        ];
        const correctTex = cands[0][0];
        const wrongs = cands.slice(1).filter(w => w[0] !== correctTex);
        const testW = { swap: solTest(L, R, { '<': '>', '<=': '>=', '>': '<', '>=': '<=' }[op]), neg: solTest(-R, -L, op), strict: solTest(L, R, U.flipStrict(op)), shift: solTest(L + 1, R + 1, op) };
        const inside = op === '<' || op === '<=';
        const strictR = U.isStrict(op);
        const first = inside ? `${-r} ${strictR ? '<' : '\\le'} ${innerTex} ${strictR ? '<' : '\\le'} ${r}` : `${innerTex} ${op === '>' ? '<' : '\\le'} ${-r} $ أو $ ${innerTex} ${op === '>' ? '>' : '\\ge'} ${r}`;
        return {
          stem: `حل المتباينة $${`|${innerTex}| ${opT(op)} ${r}`}$.`,
          correct: `$${correctTex}$`, wrong: wrongs.map(w => `$${w[0]}$`),
          solution: [
            inside ? 'عندما تكون القيمة المطلقة أقل من (أو تساوي) عددًا فالحل «و»: التعبير بين العددين السالب والموجب.' : 'عندما تكون القيمة المطلقة أكبر من (أو تساوي) عددًا فالحل «أو»: التعبير خارج العددين.',
            `نكتب: $${first}$.`,
            (a === 1 && b === 0) ? `الناتج: $${correctTex}$.` : `${b !== 0 ? (b < 0 ? `نضيف $${-b}$ إلى كل جزء` : `نطرح $${b}$ من كل جزء`) : ''}${(b !== 0 && a !== 1) ? ' ثم ' : ''}${a !== 1 ? `نقسم على $${a}$` : ''} فنحصل على: $${correctTex}$.`,
          ],
          verify: () => sameSet(good, absOneVar(-b / a, r / a, op).test) && wrongs.every(w => !sameSet(good, testW[w[1]])),
        };
      },
    },

    /* 6) خط الأعداد → متباينة القيمة المطلقة */
    {
      id: 'abs-numberline', make() {
        const h = U.int(-3, 3), r = U.int(1, 4), op = U.pick(['<', '<=', '>', '>=']);
        const strict = U.isStrict(op), inside = op === '<' || op === '<=';
        const segs = inside ? [{ from: h - r, to: h + r, fromOpen: strict, toOpen: strict }]
          : [{ from: -Infinity, to: h - r, toOpen: strict }, { from: h + r, to: Infinity, fromOpen: strict }];
        const truth = absOneVar(h, r, op);
        const alt = [
          absOneVar(h, r, { '<': '>', '<=': '>=', '>': '<', '>=': '<=' }[op]),
          absOneVar(h, r, U.flipStrict(op)),
          absOneVar(-h === h ? h + 1 : -h, r, op),
          absOneVar(h, r + 1, op),
        ];
        const wrongs = alt.filter(w => !sameSet(truth.test, w.test) && w.tex !== truth.tex);
        return {
          stem: 'أي متباينة قيمة مطلقة يمثل حلها خط الأعداد الآتي؟',
          figure: G.numberLine({ min: -8, max: 8, segs }),
          correct: `$${truth.tex}$`, wrong: wrongs.map(w => `$${w.tex}$`),
          solution: [
            `مركز الفترة هو منتصف العددين $${h - r}$ و $${h + r}$ أي $${h}$، ونصف طولها $${r}$.`,
            `الحل ${inside ? 'بين العددين («و»)' : 'خارج العددين («أو»)'} فنستعمل $${inside ? '<' : '>'}$، ${strict ? 'والدائرتان مفتوحتان فالمتباينة صارمة' : 'والدائرتان مغلقتان فالمتباينة غير صارمة'}.`,
            `المتباينة: $${truth.tex}$.`,
          ],
          verify: () => wrongs.length >= 3 && wrongs.every(w => !sameSet(truth.test, w.test)),
        };
      },
    },

    /* 7) نقطة حل لمتباينة قيمة مطلقة بمتغيرين */
    {
      id: 'abs-2var-point', make() {
        const a = U.pick([1, 1, 2, -1]), h = U.int(-3, 3), k = U.int(-3, 3), op = U.pick(['<', '<=', '>', '>=']);
        const f = x => a * Math.abs(x - h) + k;
        const holds = (x, y) => op === '<' ? y < f(x) : op === '<=' ? y <= f(x) : op === '>' ? y > f(x) : y >= f(x);
        const sat = [], unsat = [], onB = [];
        for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) { if (y === f(x)) onB.push([x, y]); (holds(x, y) ? sat : unsat).push([x, y]); }
        if (sat.length < 8 || unsat.length < 8) return this.make();
        const good = U.pick(sat), bad = [];
        if (U.isStrict(op) && onB.length) bad.push(U.pick(onB));
        while (bad.length < 3) { const p = U.pick(unsat); if (!bad.some(q => q[0] === p[0] && q[1] === p[1])) bad.push(p); }
        const tex = `y ${opT(op)} ${absTex(a, h, k)}`;
        return {
          stem: `أي النقاط الآتية تقع ضمن منطقة حل المتباينة $${tex}$؟`,
          correct: `$(${good[0]}, ${good[1]})$`, wrong: bad.map(p => `$(${p[0]}, ${p[1]})$`),
          solution: [`نعوّض إحداثيي كل نقطة في المتباينة $${tex}$:`].concat([good].concat(bad).map(p => `$(${p[0]}, ${p[1]})$: $${p[1]} ${opT(op)} ${f(p[0])}$ ${holds(p[0], p[1]) ? 'صحيحة' : 'غير صحيحة'}.`)),
          verify: () => holds(good[0], good[1]) && bad.every(p => !holds(p[0], p[1])),
        };
      },
    },

    /* 8) رأس الخط الحدودي واتجاه التظليل لمتباينة قيمة مطلقة */
    {
      id: 'abs-2var-shade', make() {
        const a = U.pick([1, -1, 2]), h = U.nz(-4, 4), k = U.nz(-4, 4), op = U.pick(['<', '<=', '>', '>=']);
        const above = op === '>' || op === '>=';
        const tex = `y ${opT(op)} ${absTex(a, h, k)}`;
        const txt = o => `الرأس $(${o[0]}, ${k})$ والتظليل ${o[1] ? 'أعلى' : 'أسفل'} الخط الحدودي`;
        const optList = U.shuffle([[h, true], [h, false], [-h, true], [-h, false]].map(txt));
        return {
          stem: `عند تمثيل المتباينة $${tex}$ بيانيًا، ما رأس الخط الحدودي وما اتجاه التظليل؟`,
          options: optList, answer: optList.indexOf(txt([h, above])),
          solution: [
            `الخط الحدودي هو التمثيل البياني للدالة $y = ${absTex(a, h, k)}$ ورأسه $(${h}, ${k})$.`,
            `${a < 0 ? 'لأن المعامل سالب فالشكل يفتح لأسفل. ' : 'لأن المعامل موجب فالشكل يفتح لأعلى. '}الرمز $${opT(op)}$ يعني أن التظليل ${above ? 'أعلى الخط الحدودي' : 'أسفل الخط الحدودي'}.`,
            `الخط الحدودي ${U.isStrict(op) ? 'متقطع' : 'متصل'}.`,
          ],
          verify: () => {
            // نقطة فوق الرأس مباشرة تحقق المتباينة فقط إذا كان التظليل أعلى
            const y = k + 0.5, f0 = a * 0 + k;
            const sat = op === '<' ? y < f0 : op === '<=' ? y <= f0 : op === '>' ? y > f0 : y >= f0;
            return sat === above;
          },
        };
      },
    },

    /* 9) صياغة متباينة من مسألة لفظية */
    {
      id: 'word-to-ineq', make() {
        const phr = [['لا يزيد عن', '<='], ['على الأكثر', '<='], ['لا يقل عن', '>='], ['على الأقل', '>='], ['أقل من', '<'], ['أكثر من', '>']];
        const [ph, op] = U.pick(phr);
        const a = U.int(3, 9); let b; do { b = U.int(3, 9); } while (b === a);
        const c = U.int(20, 90);
        // [المشتريات الأولى، الثانية، الاسم، فعل الشراء، فعل الدفع]
        const names = U.pick([['قلمًا', 'دفترًا', 'خالد', 'اشترى', 'دفعه'], ['كتابًا', 'مجلة', 'سارة', 'اشترت', 'دفعته'], ['عصيرًا', 'شطيرة', 'ماجد', 'اشترى', 'دفعه']]);
        const good = { a, b, c, op };
        const wrongs = [{ a, b, c, op: U.flipOp(op) }, { a: b, b: a, c, op }, { a: b, b: a, c, op: U.flipOp(op) }, { a, b, c, op: U.flipStrict(op) }];
        return {
          stem: `${names[3]} ${names[2]} $x$ ${names[0]} ثمن الواحد منها ${U.riyal(a)}، و $y$ ${names[1]} ثمن الواحد منها ${U.riyal(b)}. إذا كان المبلغ الذي ${names[4]} ${ph} $${c}$ ريالًا، فأي متباينة تمثل الموقف؟`,
          correct: `$${stdTex(good)}$`, wrong: wrongs.map(w => `$${stdTex(w)}$`),
          solution: [
            `ثمن $x$ ${names[0]} هو $${a}x$ وثمن $y$ ${names[1]} هو $${b}y$، فالمجموع $${a}x + ${b}y$.`,
            `العبارة «${ph}» تعني الرمز $${opT(op)}$.`,
            `المتباينة: $${stdTex(good)}$.`,
          ],
        };
      },
    },
  ]);

  /* رأس: a|x-h|+k كنص */
  function absTex(a, h, k) {
    const inner = U.expr([[1, 'x'], [-h, '']]);
    const co = a === 1 ? '' : (a === -1 ? '-' : `${a}`);
    return `${co}|${inner}|${k === 0 ? '' : (k < 0 ? ` - ${-k}` : ` + ${k}`)}`;
  }
})();
