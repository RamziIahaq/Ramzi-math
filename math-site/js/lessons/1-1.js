/* =====================================================================
   lessons/1-1.js — مولّد أسئلة الدرس 1-1: خصائص الأعداد الحقيقية
   ---------------------------------------------------------------------
   كيف يشتغل هذا الملف:
   • كل عنصر في المصفوفة أدناه = "قالب سؤال" (فكرة واحدة).
   • دالة make تختار أرقامًا عشوائية جديدة كل مرة وترجع:
       stem      نص السؤال (الرياضيات داخل علامات $...$)
       correct   الإجابة الصحيحة   +   wrong: قائمة إجابات خاطئة محتملة
       (أو options + answer إذا أردت ترتيبًا ثابتًا للخيارات)
       solution  خطوات الحل (تظهر عند "مراجعة الأخطاء")
       verify    (اختياري) دالة تتأكد من الإجابة بطريقة مستقلة، تستعملها الاختبارات الآلية
   • لإضافة فكرة جديدة: انسخ قالبًا وغيّر المحتوى، ولا تحتاج تغيّر شيئًا آخر.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U;

  /* ---------- أسماء مجموعات الأعداد (تظهر في الخيارات) ---------- */
  const SET_KEYS = ['N', 'W', 'Z', 'Q', 'I'];
  const SET_NAME = {
    N: 'الأعداد الطبيعية $\\mathbb{N}$',
    W: 'الأعداد الكلية $\\mathbb{W}$',
    Z: 'الأعداد الصحيحة $\\mathbb{Z}$',
    Q: 'الأعداد النسبية $\\mathbb{Q}$',
    I: 'الأعداد غير النسبية $\\mathbb{I}$',
  };
  const SQUARES = [4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144];
  const NONSQ = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24];

  /* يولّد عددًا من فئة معينة: يرجع {tex, val, irr, why} */
  function genNumber(cat) {
    if (cat === 'N') {
      const f = U.int(0, 2);
      if (f === 0) { const n = U.int(2, 60); return { tex: `${n}`, val: n, why: `$${n}$ عدد صحيح موجب يُستعمل في العد.` }; }
      if (f === 1) { const r = U.int(2, 12); return { tex: `\\sqrt{${r * r}}`, val: r, why: `$\\sqrt{${r * r}} = ${r}$ وهو عدد صحيح موجب.` }; }
      const d = U.int(2, 9), q = U.int(2, 9);
      return { tex: `\\frac{${d * q}}{${d}}`, val: q, why: `$\\frac{${d * q}}{${d}} = ${q}$ وهو عدد صحيح موجب.` };
    }
    if (cat === 'W') {
      const n = U.int(2, 9);
      return U.pick([
        { tex: '0', val: 0, why: '$0$ ينتمي إلى الأعداد الكلية ولا ينتمي إلى الطبيعية.' },
        { tex: `\\frac{0}{${n}}`, val: 0, why: `$\\frac{0}{${n}} = 0$ وهو عدد كلي وليس طبيعيًا.` },
        { tex: `\\sqrt{0}`, val: 0, why: '$\\sqrt{0} = 0$ وهو عدد كلي وليس طبيعيًا.' },
      ]);
    }
    if (cat === 'Z') {
      const f = U.int(0, 2);
      if (f === 0) { const n = U.int(1, 60); return { tex: `-${n}`, val: -n, why: `$-${n}$ عدد صحيح سالب فهو ليس كليًا.` }; }
      if (f === 1) { const r = U.int(2, 12); return { tex: `-\\sqrt{${r * r}}`, val: -r, why: `$-\\sqrt{${r * r}} = -${r}$ وهو عدد صحيح سالب.` }; }
      const d = U.int(2, 9), q = U.int(2, 9);
      return { tex: `\\frac{-${d * q}}{${d}}`, val: -q, why: `$\\frac{-${d * q}}{${d}} = -${q}$ وهو عدد صحيح سالب.` };
    }
    if (cat === 'Q') {
      const f = U.int(0, 4);
      if (f === 0) {            // كسر اعتيادي غير صحيح
        let a, b; do { b = U.int(2, 12); a = U.nz(-11, 11); } while (U.gcd(a, b) !== 1 || Math.abs(a) < 1);
        return { tex: U.frTex(a, b), val: a / b, why: `العدد $${U.frTex(a, b)}$ كسر (نسبة عددين صحيحين) وليس عددًا صحيحًا.` };
      }
      if (f === 1) {            // كسر عشري منتهٍ
        const d = U.pick([0.25, 0.5, 0.75, 1.5, 2.5, 0.2, 0.4, 3.25, 1.75, 0.125]);
        const sg = U.pick([1, -1]);
        return { tex: `${sg < 0 ? '-' : ''}${d}`, val: sg * d, why: `الكسر العشري المنتهي يمكن كتابته على صورة كسر، فهو عدد نسبي.` };
      }
      if (f === 2) {            // كسر عشري دوري
        const dgt = U.int(1, 8);
        return { tex: `0.\\overline{${dgt}}`, val: dgt / 9, why: `الكسر العشري الدوري يساوي $\\frac{${dgt}}{9}$ فهو عدد نسبي.` };
      }
      if (f === 3) {            // جذر كسر مربع كامل
        const a = U.int(1, 6), b = U.int(a + 1, 9);
        if (U.gcd(a, b) !== 1) return genNumber('Q');
        return { tex: `\\sqrt{\\frac{${a * a}}{${b * b}}}`, val: a / b, why: `$\\sqrt{\\frac{${a * a}}{${b * b}}} = \\frac{${a}}{${b}}$ وهو عدد نسبي غير صحيح.` };
      }
      const a = U.int(1, 9), b = U.int(2, 9);
      if (b === 1 || a % b === 0) return genNumber('Q');
      return { tex: `${a}\\frac{1}{${b}}`, val: a + 1 / b, why: `العدد الكسري $${a}\\frac{1}{${b}}$ يمكن كتابته $\\frac{${a * b + 1}}{${b}}$ وهو عدد نسبي.` };
    }
    // I: غير نسبي
    const f = U.int(0, 3);
    if (f === 0) { const n = U.pick(NONSQ); return { tex: `\\sqrt{${n}}`, val: Math.sqrt(n), irr: true, why: `$${n}$ ليس مربعًا كاملًا، فالعدد $\\sqrt{${n}}$ لا يمكن كتابته على صورة كسر.` }; }
    if (f === 1) return { tex: '\\pi', val: Math.PI, irr: true, why: '$\\pi$ عدد غير نسبي (كسره العشري غير منتهٍ وغير دوري).' };
    if (f === 2) { const n = U.pick([2, 3, 5, 6, 7]), k = U.int(2, 5); return { tex: `${k}\\sqrt{${n}}`, val: k * Math.sqrt(n), irr: true, why: `$\\sqrt{${n}}$ غير نسبي، وضربه في عدد نسبي غير صفري يبقيه غير نسبي.` }; }
    const n = U.pick(NONSQ);
    return { tex: `-\\sqrt{${n}}`, val: -Math.sqrt(n), irr: true, why: `$\\sqrt{${n}}$ غير نسبي، وسالبه كذلك غير نسبي.` };
  }

  /* تصنيف مستقل من القيمة العددية (للتحقق فقط) */
  function classifyByValue(g) {
    if (g.irr) {
      // نتأكد أنه لا يساوي كسرًا بمقام صغير
      for (let d = 1; d <= 500; d++) if (Math.abs(g.val * d - Math.round(g.val * d)) < 1e-9) return 'ERR';
      return 'I';
    }
    if (Math.abs(g.val - Math.round(g.val)) < 1e-9) {
      const v = Math.round(g.val);
      return v >= 1 ? 'N' : (v === 0 ? 'W' : 'Z');
    }
    return 'Q';
  }

  /* ---------- بنك العبارات الصحيحة والخاطئة ---------- */
  const TRUE_ST = [
    ['كل عدد طبيعي هو عدد صحيح.', 'مجموعة الأعداد الطبيعية جزء من مجموعة الأعداد الصحيحة.'],
    ['كل عدد صحيح هو عدد نسبي.', 'أي عدد صحيح $n$ يمكن كتابته $\\frac{n}{1}$.'],
    ['كل عدد نسبي هو عدد حقيقي.', 'الأعداد النسبية جزء من الأعداد الحقيقية.'],
    ['العدد $\\sqrt{2}$ عدد غير نسبي.', '$2$ ليس مربعًا كاملًا.'],
    ['الصفر عدد كلي وليس عددًا طبيعيًا.', 'الأعداد الكلية تبدأ من $0$ بينما الطبيعية تبدأ من $1$.'],
    ['العدد $0.\\overline{7}$ عدد نسبي.', 'الكسر العشري الدوري يساوي $\\frac{7}{9}$.'],
    ['كل عدد كلي هو عدد صحيح.', 'مجموعة الأعداد الكلية جزء من مجموعة الأعداد الصحيحة.'],
    ['العدد $\\pi$ عدد غير نسبي.', 'كسر $\\pi$ العشري غير منتهٍ وغير دوري.'],
    ['العدد $-5$ عدد صحيح وليس عددًا كليًا.', 'الأعداد الكلية لا تتضمن الأعداد السالبة.'],
    ['العدد $\\sqrt{25}$ عدد نسبي.', '$\\sqrt{25} = 5$ وهو عدد صحيح، فهو نسبي.'],
    ['اتحاد الأعداد النسبية وغير النسبية يساوي الأعداد الحقيقية.', 'كل عدد حقيقي إما نسبي أو غير نسبي.'],
  ];
  const FALSE_ST = [
    ['كل عدد صحيح هو عدد طبيعي.', 'العدد $-3$ صحيح وليس طبيعيًا.'],
    ['كل عدد نسبي هو عدد صحيح.', 'العدد $\\frac{1}{2}$ نسبي وليس صحيحًا.'],
    ['الصفر عدد طبيعي.', 'الأعداد الطبيعية تبدأ من $1$.'],
    ['العدد $\\pi$ عدد نسبي.', '$\\pi$ لا يمكن كتابته على صورة كسر.'],
    ['العدد $\\sqrt{16}$ عدد غير نسبي.', '$\\sqrt{16} = 4$ عدد صحيح، فهو نسبي.'],
    ['العدد $-4$ عدد كلي.', 'الأعداد الكلية لا تتضمن الأعداد السالبة.'],
    ['الكسر $\\frac{1}{3}$ عدد صحيح.', '$\\frac{1}{3}$ يقع بين $0$ و $1$ وليس عددًا صحيحًا.'],
    ['يوجد عدد حقيقي يكون نسبيًا وغير نسبي في الوقت نفسه.', 'مجموعة الأعداد النسبية وغير النسبية لا تشتركان في أي عدد.'],
    ['كل عدد حقيقي هو عدد نسبي.', 'العدد $\\sqrt{3}$ حقيقي وغير نسبي.'],
    ['العدد $0.\\overline{3}$ عدد غير نسبي.', 'يساوي $\\frac{1}{3}$ فهو نسبي.'],
    ['كل عدد كلي هو عدد طبيعي.', 'العدد $0$ كلي وليس طبيعيًا.'],
  ];
  function statementQuestion(wantTrue) {
    const good = wantTrue ? TRUE_ST : FALSE_ST, bad = wantTrue ? FALSE_ST : TRUE_ST;
    const c = U.pick(good);
    const others = U.sample(bad, 3);
    const lines = [wantTrue ? `العبارة الصحيحة هي: «${c[0]}» لأن ${c[1]}` : `العبارة الخاطئة هي: «${c[0]}» لأن ${c[1]}`];
    others.forEach(o => lines.push(`«${o[0]}» ${wantTrue ? 'عبارة خاطئة' : 'عبارة صحيحة'}؛ ${o[1]}`));
    return {
      stem: wantTrue ? 'أي العبارات الآتية صحيحة؟' : 'أي العبارات الآتية خاطئة؟',
      correct: c[0], wrong: others.map(o => o[0]), solution: lines,
    };
  }

  /* ---------- خصائص العمليات: أمثلة عددية صحيحة ---------- */
  const PROPS = {
    addComm: { name: 'الإبدال في الجمع', inst() { const a = U.int(-9, 12), b = U.int(-9, 12); if (a === b) return this.inst(); return { tex: `${a} + ${U.p(b)} = ${b} + ${U.p(a)}`, l: a + b, r: b + a }; } },
    mulComm: { name: 'الإبدال في الضرب', inst() { const a = U.nz(-9, 12), b = U.nz(-9, 12); if (a === b) return this.inst(); return { tex: `${a} \\cdot ${U.p(b)} = ${b} \\cdot ${U.p(a)}`, l: a * b, r: b * a }; } },
    addAssoc: { name: 'التجميع في الجمع', inst() { const a = U.int(-9, 9), b = U.int(-9, 9), c = U.int(-9, 9); return { tex: `(${a} + ${U.p(b)}) + ${U.p(c)} = ${a} + (${b} + ${U.p(c)})`, l: (a + b) + c, r: a + (b + c) }; } },
    mulAssoc: { name: 'التجميع في الضرب', inst() { const a = U.nz(-6, 9), b = U.nz(-6, 9), c = U.nz(-6, 9); return { tex: `(${a} \\cdot ${U.p(b)}) \\cdot ${U.p(c)} = ${a} \\cdot (${b} \\cdot ${U.p(c)})`, l: (a * b) * c, r: a * (b * c) }; } },
    addId: { name: 'المحايد الجمعي', inst() { const a = U.nz(-15, 20); return { tex: `${a} + 0 = ${a}`, l: a + 0, r: a }; } },
    mulId: { name: 'المحايد الضربي', inst() { const a = U.nz(-15, 20); return { tex: `${a} \\cdot 1 = ${a}`, l: a * 1, r: a }; } },
    addInv: { name: 'النظير الجمعي', inst() { const a = U.nz(-15, 20); return { tex: `${a} + ${U.p(-a)} = 0`, l: a + (-a), r: 0 }; } },
    mulInv: {
      name: 'النظير الضربي', inst() {
        let p, q; do { p = U.nz(-9, 9); q = U.int(2, 9); } while (U.gcd(p, q) !== 1 || Math.abs(p) < 2);
        const sg = p < 0 ? '-' : '';
        const a = `${sg}\\frac{${Math.abs(p)}}{${q}}`, b = `${sg}\\frac{${q}}{${Math.abs(p)}}`;
        return { tex: p < 0 ? `(${a}) \\cdot (${b}) = 1` : `${a} \\cdot ${b} = 1`, l: (p / q) * (q / p), r: 1 };
      },
    },
    dist: { name: 'التوزيع', inst() { const a = U.nz(-6, 9), b = U.int(-9, 9), c = U.int(-9, 9); return { tex: `${a} \\cdot (${b} + ${U.p(c)}) = ${a} \\cdot ${U.p(b)} + ${U.p(a)} \\cdot ${U.p(c)}`, l: a * (b + c), r: a * b + a * c }; } },
  };

  /* ================================================================
     قوالب الأسئلة
     ================================================================ */
  E.register('1-1', [

    /* 1) تصنيف عدد: أصغر مجموعة ينتمي إليها */
    {
      id: 'classify', make() {
        const cat = U.pick(['N', 'W', 'Z', 'Z', 'Q', 'Q', 'I', 'I']);
        const g = genNumber(cat);
        const others = U.sample(SET_KEYS.filter(k => k !== cat), 3);
        const keys = SET_KEYS.filter(k => k === cat || others.includes(k));
        return {
          stem: `ما أصغر مجموعة أعداد ينتمي إليها العدد $${g.tex}$؟`,
          options: keys.map(k => SET_NAME[k]), answer: keys.indexOf(cat),
          solution: [g.why, `إذن أصغر مجموعة ينتمي إليها العدد هي ${SET_NAME[cat]}.`],
          verify: () => classifyByValue(g) === cat,
        };
      },
    },

    /* 2) عبارة صحيحة عن مجموعات الأعداد */
    { id: 'true-statement', make() { return statementQuestion(true); } },

    /* 3) عبارة خاطئة عن مجموعات الأعداد */
    { id: 'false-statement', make() { return statementQuestion(false); } },

    /* 4) تحديد الخاصية من مثال عددي */
    {
      id: 'property-name', make() {
        const keys = Object.keys(PROPS);
        const k = U.pick(keys);
        const inst = PROPS[k].inst();
        const wrongKeys = U.sample(keys.filter(x => x !== k), 3);
        return {
          stem: `أي خاصية من خصائص الأعداد الحقيقية توضحها المعادلة الآتية؟\n$${inst.tex}$`,
          correct: PROPS[k].name, wrong: wrongKeys.map(x => PROPS[x].name),
          solution: [`نقارن شكل المعادلة بصيغ الخصائص:`, `الطرفان متساويان (القيمة $${Math.round(inst.l * 1000) / 1000}$) والمعادلة بهذا الشكل تمثل خاصية «${PROPS[k].name}».`],
          verify: () => Math.abs(inst.l - inst.r) < 1e-9,
        };
      },
    },

    /* 5) إكمال عدد مفقود باستعمال خاصية */
    {
      id: 'missing-value', make() {
        const t = U.int(0, 6);
        let stem, ans, sol;
        if (t === 0) { const a = U.int(2, 15), b = U.int(2, 15); ans = b; stem = `أوجد قيمة $x$ التي تجعل العبارة صحيحة وفق خاصية الإبدال في الجمع:\n$${a} + ${b} = x + ${a}$`; sol = [`خاصية الإبدال: $a + b = b + a$.`, `بتبديل الحدين نحصل على $${b} + ${a}$ فتكون $x = ${b}$.`]; }
        else if (t === 1) { const a = U.int(2, 9), b = U.int(2, 9), c = U.int(2, 9); ans = c; stem = `أوجد قيمة $x$ التي تجعل العبارة صحيحة وفق خاصية التوزيع:\n$${a}(${b} + ${c}) = ${a} \\cdot ${b} + ${a} \\cdot x$`; sol = [`خاصية التوزيع: $a(b + c) = ab + ac$.`, `الحد الثاني بعد التوزيع هو $${a} \\cdot ${c}$ إذن $x = ${c}$.`]; }
        else if (t === 2) { const a = U.nz(-20, 20); ans = 0; stem = `أوجد قيمة $x$ التي تجعل العبارة صحيحة وفق خاصية المحايد الجمعي:\n$${a} + x = ${a}$`; sol = [`المحايد الجمعي هو العدد الذي إذا أضفناه لأي عدد يبقى العدد كما هو.`, `إذن $x = 0$.`]; }
        else if (t === 3) { const a = U.nz(-20, 20); ans = 1; stem = `أوجد قيمة $x$ التي تجعل العبارة صحيحة وفق خاصية المحايد الضربي:\n$${a} \\cdot x = ${a}$`; sol = [`المحايد الضربي هو العدد الذي إذا ضربناه في أي عدد يبقى العدد كما هو.`, `إذن $x = 1$.`]; }
        else if (t === 4) { const a = U.nz(-20, 20); ans = -a; stem = `أوجد قيمة $x$ التي تجعل العبارة صحيحة وفق خاصية النظير الجمعي:\n$${a} + x = 0$`; sol = [`النظير الجمعي للعدد $a$ هو $-a$ لأن مجموعهما صفر.`, `إذن $x = ${-a}$.`]; }
        else if (t === 5) { const a = U.int(2, 9), b = U.int(2, 9), c = U.int(2, 9); ans = b; stem = `أوجد قيمة $x$ التي تجعل العبارة صحيحة وفق خاصية التجميع في الجمع:\n$(${a} + ${b}) + ${c} = ${a} + (x + ${c})$`; sol = [`خاصية التجميع: $(a + b) + c = a + (b + c)$.`, `العدد الذي يقابل $b$ هو $${b}$ إذن $x = ${b}$.`]; }
        else {
          let p, q; do { p = U.int(2, 9); q = U.int(2, 9); } while (U.gcd(p, q) !== 1 || p === q);
          const cands = [`\\frac{${q}}{${p}}`, `\\frac{${p}}{${q}}`, `-\\frac{${q}}{${p}}`, `-\\frac{${p}}{${q}}`, '1', '0'];
          return {
            stem: `أوجد قيمة $x$ التي تجعل العبارة صحيحة وفق خاصية النظير الضربي:\n$\\frac{${p}}{${q}} \\cdot x = 1$`,
            correct: `$x = ${cands[0]}$`, wrong: cands.slice(1).map(c => `$x = ${c}$`),
            solution: [`النظير الضربي لعدد غير صفري هو مقلوبه لأن حاصل ضربهما $1$.`, `مقلوب $\\frac{${p}}{${q}}$ هو $\\frac{${q}}{${p}}$ إذن $x = \\frac{${q}}{${p}}$.`],
          };
        }
        const wr = U.near(ans, [ans === 0 ? 1 : 0, ans === 1 ? 0 : 1]);
        return { stem, correct: `$x = ${ans}$`, wrong: wr.map(v => `$x = ${v}$`), solution: sol };
      },
    },

    /* 6) النظير الجمعي أو الضربي لعدد */
    {
      id: 'inverse', make() {
        const additive = U.pick([true, false]);
        let n, d;
        do { n = U.nz(-12, 12); d = U.int(1, 9); } while (U.gcd(n, d) !== 1 && d !== 1);
        if (!additive && n === 0) return this.make();
        const f = U.fr(n, d);
        const num = U.frTex(f.n, f.d);
        const ans = additive ? U.frTex(-f.n, f.d) : U.frTex(f.d, f.n);
        const cand = [U.frTex(f.n, f.d), U.frTex(f.d, f.n), U.frTex(-f.d, f.n), U.frTex(-f.n, f.d), U.frTex(f.n + 1, f.d), U.frTex(-f.n, f.d + 1)];
        const wr = U.uniq(cand.filter(c => c !== ans)).map(c => `$${c}$`);
        return {
          stem: additive ? `ما النظير الجمعي للعدد $${num}$؟` : `ما النظير الضربي للعدد $${num}$؟`,
          correct: `$${ans}$`, wrong: wr,
          solution: additive
            ? [`النظير الجمعي للعدد $a$ هو $-a$ لأن $a + (-a) = 0$.`, `إذن النظير الجمعي للعدد $${num}$ هو $${ans}$.`]
            : [`النظير الضربي للعدد $a \\neq 0$ هو $\\frac{1}{a}$ لأن حاصل ضربهما $1$.`, `إذن النظير الضربي للعدد $${num}$ هو $${ans}$.`],
          verify: () => additive ? (f.n / f.d + (-f.n / f.d) === 0) : Math.abs((f.n / f.d) * (f.d / f.n) - 1) < 1e-12,
        };
      },
    },

    /* 7) حساب ذهني باستعمال الخصائص */
    {
      id: 'mental-math', make() {
        if (U.int(0, 1) === 0) {
          const pair = U.pick([[25, 4], [20, 5], [50, 2], [125, 8], [5, 20]]);
          const m = U.pick([3, 7, 9, 11, 12, 13, 14, 15, 17, 19]);
          const order = U.shuffle([pair[0], m, pair[1]]);
          const ans = pair[0] * pair[1] * m;
          const wr = [ans + pair[0], ans - pair[1] * 10, pair[0] * m + pair[1], (pair[0] + pair[1]) * m, ans + 100, ans - 100, pair[0] * pair[1] + m];
          return {
            stem: `استعمل خصائص الإبدال والتجميع لإيجاد ناتج $${order.join(' \\times ')}$ ذهنيًا.`,
            correct: `${ans}`, wrong: wr.filter(v => v !== ans && v > 0).map(String),
            solution: [`نجمع العددين اللذين حاصل ضربهما عدد سهل بالإبدال والتجميع: $(${pair[0]} \\times ${pair[1]}) \\times ${m}$.`, `$${pair[0]} \\times ${pair[1]} = ${pair[0] * pair[1]}$ ثم $${pair[0] * pair[1]} \\times ${m} = ${ans}$.`],
            verify: () => order.reduce((a, b) => a * b, 1) === ans,
          };
        }
        const pair = U.pick([[47, 53], [36, 64], [28, 72], [85, 15], [39, 61], [18, 82]]);
        const m = U.int(12, 49);
        const order = U.shuffle([pair[0], m, pair[1]]);
        const ans = pair[0] + pair[1] + m;
        const wr = [ans + 10, ans - 10, ans + 1, ans - 1, ans + 100, pair[0] + m, pair[1] + m];
        return {
          stem: `استعمل خصائص الإبدال والتجميع لإيجاد ناتج $${order.join(' + ')}$ ذهنيًا.`,
          correct: `${ans}`, wrong: wr.filter(v => v !== ans).map(String),
          solution: [`نجمع العددين اللذين مجموعهما $100$ أولًا: $(${pair[0]} + ${pair[1]}) + ${m}$.`, `$${pair[0]} + ${pair[1]} = 100$ ثم $100 + ${m} = ${ans}$.`],
          verify: () => order.reduce((a, b) => a + b, 0) === ans,
        };
      },
    },

    /* 8) تبسيط عبارة جبرية بالتوزيع */
    {
      id: 'simplify', make() {
        const k = U.nz(-5, 6), m = U.nz(-5, 6), n = U.nz(-9, 9);
        let a, b, stem, f, steps, wrongs;
        if (U.int(0, 1) === 0) {
          const p = U.nz(-6, 6);
          a = k * m - p; b = k * n;
          stem = `بسّط العبارة: $${k}(${U.lin(m, n)}) ${p < 0 ? '+' : '-'} ${Math.abs(p) === 1 ? '' : Math.abs(p)}x$`;
          f = x => k * (m * x + n) - p * x;
          wrongs = [[k * m + p, b], [a, n], [k * m - p, n], [a, -b], [-a, b]];
          steps = [`نوزّع $${k}$ على ما داخل القوس: $${U.expr([[k * m, 'x'], [k * n, '']])}$.`, `نجمع الحدود المتشابهة: $(${k * m} ${p < 0 ? '+' : '-'} ${Math.abs(p)})x + ${U.p(k * n)}$.`, `الناتج: $${U.lin(a, b)}$.`];
        } else {
          const p = U.nz(-5, 6), q = U.nz(-5, 6), r = U.nz(-9, 9);
          a = k * m + p * q; b = k * n + p * r;
          stem = `بسّط العبارة: $${k}(${U.lin(m, n)}) + ${U.p(p)}(${U.lin(q, r)})$`;
          f = x => k * (m * x + n) + p * (q * x + r);
          wrongs = [[k * m - p * q, b], [a, k * n - p * r], [a, k * n + r], [k * m + q, b], [a, -b]];
          steps = [`نوزّع $${k}$ على القوس الأول: $${U.expr([[k * m, 'x'], [k * n, '']])}$.`, `نوزّع $${p}$ على القوس الثاني: $${U.expr([[p * q, 'x'], [p * r, '']])}$.`, `نجمع الحدود المتشابهة فينتج $${U.lin(a, b)}$.`];
        }
        return {
          stem, correct: `$${U.lin(a, b)}$`, wrong: wrongs.filter(w => !(w[0] === a && w[1] === b)).map(w => `$${U.lin(w[0], w[1])}$`),
          solution: steps,
          verify: () => [0, 1, 2, -3].every(x => f(x) === a * x + b),
        };
      },
    },

    /* 9) المقارنة بين أعداد حقيقية بصور مختلفة */
    {
      id: 'compare', make() {
        const wantMax = U.pick([true, false]);
        const mk = () => {
          const t = U.int(0, 2);
          if (t === 0) { const v = Math.round(U.rand() * 700 + 100) / 100; return { tex: `${v}`, val: v }; }
          if (t === 1) { const d = U.int(2, 9), n = U.int(d * 1 + 1, d * 7); return { tex: `\\frac{${n}}{${d}}`, val: n / d }; }
          const n = U.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 19, 20, 21, 22, 23, 24, 26, 28, 30, 35, 40]);
          return { tex: `\\sqrt{${n}}`, val: Math.sqrt(n) };
        };
        let nums, tries = 0;
        do {
          nums = [mk(), mk(), mk(), mk()];
          tries++;
          const vals = nums.map(n => n.val).sort((a, b) => a - b);
          var okGap = vals.every((v, i) => i === 0 || v - vals[i - 1] > 0.08);
          var okTex = new Set(nums.map(n => n.tex)).size === 4;
        } while ((!okGap || !okTex) && tries < 200);
        if (!okGap || !okTex) return this.make();
        const best = nums.reduce((a, b) => (wantMax ? b.val > a.val : b.val < a.val) ? b : a);
        const sorted = nums.slice().sort((a, b) => a.val - b.val);
        return {
          stem: `أي الأعداد الآتية ${wantMax ? 'أكبر' : 'أصغر'}؟`,
          correct: `$${best.tex}$`, wrong: nums.filter(n => n !== best).map(n => `$${n.tex}$`),
          solution: [`نكتب كل عدد على صورة تقريبية عشرية:`, sorted.map(n => `$${n.tex} \\approx ${n.val.toFixed(3)}$`).join('، '), `بالترتيب من الأصغر إلى الأكبر: ${sorted.map(n => `$${n.tex}$`).join(' ، ')}.`, `إذن ${wantMax ? 'الأكبر' : 'الأصغر'} هو $${best.tex}$.`],
          verify: () => { const v = nums.map(n => n.val); return best.val === (wantMax ? Math.max(...v) : Math.min(...v)); },
        };
      },
    },

    /* 10) أي الأعداد نسبي / غير نسبي */
    {
      id: 'rational-or-not', make() {
        const askIrr = U.pick([true, false]);
        const rat = () => {
          const t = U.int(0, 3);
          if (t === 0) { const r = U.int(2, 12); return { tex: `\\sqrt{${r * r}}`, why: `$\\sqrt{${r * r}} = ${r}$ عدد صحيح فهو نسبي.` }; }
          if (t === 1) { let a, b; do { a = U.int(1, 9); b = U.int(2, 12); } while (U.gcd(a, b) !== 1); return { tex: `-\\frac{${a}}{${b}}`, why: `كسر اعتيادي فهو نسبي.` }; }
          if (t === 2) { const d = U.int(1, 8); return { tex: `0.\\overline{${d}}`, why: `كسر عشري دوري يساوي $\\frac{${d}}{9}$ فهو نسبي.` }; }
          const d = U.pick(['0.125', '2.75', '1.5', '0.36', '4.2', '0.05']); return { tex: d, why: 'كسر عشري منتهٍ فهو نسبي.' };
        };
        const irr = () => {
          const t = U.int(0, 4);
          if (t === 0) { const n = U.pick(NONSQ); return { tex: `\\sqrt{${n}}`, why: `$${n}$ ليس مربعًا كاملًا فالجذر غير نسبي.` }; }
          if (t === 1) return { tex: '\\pi', why: 'العدد $\\pi$ كسره العشري غير منتهٍ وغير دوري فهو غير نسبي.' };
          if (t === 2) { const n = U.pick([2, 3, 5, 6, 7]), k = U.int(1, 6); return { tex: `\\sqrt{${n}} + ${k}`, why: `مجموع عدد غير نسبي وعدد نسبي هو عدد غير نسبي.` }; }
          if (t === 3) return { tex: '0.1010010001\\ldots', why: 'كسر عشري غير منتهٍ وغير دوري (نمطه لا يتكرر بفترة ثابتة) فهو غير نسبي.' };
          const n = U.pick([2, 3, 5, 7]), k = U.int(2, 5); return { tex: `${k}\\sqrt{${n}}`, why: `ضرب عدد غير نسبي في عدد نسبي غير صفري يعطي عددًا غير نسبي.` };
        };
        const pool = (fn, n) => { const arr = []; let g = 0; while (arr.length < n && g++ < 100) { const x = fn(); if (!arr.some(y => y.tex === x.tex)) arr.push(x); } return arr; };
        const one = pool(askIrr ? irr : rat, 1)[0];
        const rest = pool(askIrr ? rat : irr, 3);
        if (rest.length < 3) return this.make();
        const lines = [`الإجابة الصحيحة $${one.tex}$: ${one.why}`].concat(rest.map(r => `$${r.tex}$: ${r.why}`));
        return {
          stem: askIrr ? 'أي الأعداد الآتية عدد غير نسبي؟' : 'أي الأعداد الآتية عدد نسبي؟',
          correct: `$${one.tex}$`, wrong: rest.map(r => `$${r.tex}$`), solution: lines,
        };
      },
    },

    /* 11) تحويل كسر عشري دوري إلى كسر اعتيادي */
    {
      id: 'repeating', make() {
        const two = U.pick([true, false]);
        let dig, den, tex, correctN, wrongs, digitsStr;
        if (!two) {
          dig = U.int(1, 8); den = 9; digitsStr = String(dig);
          tex = `0.\\overline{${dig}}`;
          wrongs = [[dig, 10], [dig, 99], [dig + 1, 9], [dig, 90]];
        } else {
          do { dig = U.int(10, 98); } while (dig % 11 === 0 && false);
          den = 99; digitsStr = String(dig);
          tex = `0.\\overline{${dig}}`;
          wrongs = [[dig, 100], [dig, 9], [dig, 999], [dig + 1, 99]];
        }
        const ans = U.frTex(dig, den);
        return {
          stem: `اكتب العدد $${tex}$ على صورة كسر اعتيادي في أبسط صورة.`,
          correct: `$${ans}$`, wrong: wrongs.map(w => `$${U.frTex(w[0], w[1])}$`),
          solution: [`نفرض أن $x = ${tex}$.`, two ? `نضرب في $100$ لأن الفترة تتكون من رقمين: $100x = ${dig}.\\overline{${dig}}$.` : `نضرب في $10$ لأن الفترة تتكون من رقم واحد: $10x = ${dig}.\\overline{${dig}}$.`, `نطرح المعادلة الأولى: $${two ? 99 : 9}x = ${dig}$ ومنه $x = \\frac{${dig}}{${den}} = ${ans}$.`],
          verify: () => { const rep = Number('0.' + digitsStr.repeat(Math.ceil(16 / digitsStr.length))); return Math.abs(dig / den - rep) < 1e-9; },
        };
      },
    },
  ]);
})();
