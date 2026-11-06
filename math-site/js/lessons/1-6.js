/* =====================================================================
   lessons/1-6.js — مولّد أسئلة الدرس 1-6: البرمجة الخطية والحل الأمثل
   ---------------------------------------------------------------------
   يغطي: رؤوس منطقة الحل الممكنة، القيمة العظمى والصغرى لدالة الهدف،
   الرأس الذي تقع عنده القيمة المثلى، نقاط داخل منطقة الحل، مسائل لفظية
   (ربح مصنع)، صياغة دالة الهدف والقيود، ومفاهيم البرمجة الخطية.
   القيد = {a,b,c,op} ومعناه a·x + b·y op c
   مهم: كل مسألة تُولَّد بحيث تكون كل رؤوسها أعدادًا صحيحة ليكون الحل نظيفًا،
   ويتحقق الاختبار الآلي من الإجابة بمسح كل النقاط الصحيحة داخل المنطقة.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, G = window.MathGraph;
  const opT = U.opTex;

  const consTex = c => `${U.expr([[c.a, 'x'], [c.b, 'y']])} ${opT(c.op)} ${c.c}`;
  const eqTex = c => `${U.expr([[c.a, 'x'], [c.b, 'y']])} = ${c.c}`;
  const sortPts = pts => pts.map(p => [Math.round(p[0]), Math.round(p[1])]).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const ptsTex = pts => `$${U.pts(sortPts(pts))}$`;
  const keyPts = pts => JSON.stringify(sortPts(pts));
  const NN = [{ a: 1, b: 0, c: 0, op: '>=' }, { a: 0, b: 1, c: 0, op: '>=' }];       // x ≥ 0 , y ≥ 0

  /* ---------- مولّدات المناطق ---------- */
  // حد أقصى: x,y ≥ 0 وقيدان ≤  → 4 رؤوس
  function genMax4(lim) {
    for (let t = 0; t < 8000; t++) {
      const a1 = U.int(1, 5), b1 = U.int(1, 5), a2 = U.int(1, 5), b2 = U.int(1, 5);
      if (a1 * b2 === a2 * b1) continue;
      const c1 = U.int(6, lim || 40), c2 = U.int(6, lim || 40);
      const cons = NN.concat([{ a: a1, b: b1, c: c1, op: '<=' }, { a: a2, b: b2, c: c2, op: '<=' }]);
      const v = G.vertices(cons);
      if (v.length !== 4 || !G.allInt(v) || v.some(p => p[0] > 20 || p[1] > 20)) continue;
      return { cons, verts: v, kind: 'max4' };
    }
    return genMax4(lim);
  }
  // مستطيل مقصوص: x,y ≥ 0 و x ≤ u و y ≤ v وقيد مائل → 5 رؤوس
  function genBox5() {
    for (let t = 0; t < 8000; t++) {
      const u = U.int(4, 10), v = U.int(4, 10), a = U.int(1, 3), b = U.int(1, 3), c = U.int(6, 30);
      const cons = NN.concat([{ a: 1, b: 0, c: u, op: '<=' }, { a: 0, b: 1, c: v, op: '<=' }, { a, b, c, op: '<=' }]);
      const p = G.vertices(cons);
      if (p.length !== 5 || !G.allInt(p)) continue;
      return { cons, verts: p, kind: 'box5' };
    }
    return genBox5();
  }
  // حد أدنى: x,y ≥ 0 وقيدان ≥ → 3 رؤوس (منطقة غير محدودة)
  function genMin3() {
    for (let t = 0; t < 8000; t++) {
      const a1 = U.int(1, 5), b1 = U.int(1, 5), a2 = U.int(1, 5), b2 = U.int(1, 5);
      if (a1 * b2 === a2 * b1) continue;
      const c1 = U.int(6, 36), c2 = U.int(6, 36);
      const cons = NN.concat([{ a: a1, b: b1, c: c1, op: '>=' }, { a: a2, b: b2, c: c2, op: '>=' }]);
      const v = G.vertices(cons);
      if (v.length !== 3 || !G.allInt(v) || v.some(p => p[0] > 24 || p[1] > 24)) continue;
      return { cons, verts: v, kind: 'min3' };
    }
    return genMin3();
  }

  /* دالة هدف بحيث تكون القيمة المثلى وحيدة (قيم الرؤوس مختلفة عند الطرف الأمثل) */
  function genObjective(verts, wantMax, lo, hi) {
    for (let t = 0; t < 500; t++) {
      const p = U.int(lo || 1, hi || 9), q = U.int(lo || 1, hi || 9);
      const vals = verts.map(v => p * v[0] + q * v[1]).sort((x, y) => wantMax ? y - x : x - y);
      if (vals[0] !== vals[1]) return { p, q, vals };
    }
    return genObjective(verts, wantMax, lo, hi);
  }
  const fTex = (p, q) => `f(x, y) = ${U.expr([[p, 'x'], [q, 'y']])}`;

  /* تحقق مستقل: مسح كل النقاط الصحيحة المحققة للقيود وحساب الأمثل */
  function bruteOpt(cons, p, q, wantMax) {
    let best = wantMax ? -Infinity : Infinity;
    for (let x = 0; x <= 60; x++) for (let y = 0; y <= 60; y++) {
      if (!G.holdsAll(cons, x, y)) continue;
      const v = p * x + q * y;
      best = wantMax ? Math.max(best, v) : Math.min(best, v);
    }
    return best;
  }

  /* شرح كيف نحصل على كل رأس */
  function vertexSteps(cons, verts) {
    const steps = ['نمثل القيود بيانيًا فتتكوّن منطقة الحل الممكنة، ورؤوسها هي نقاط تقاطع حدودها (بشرط أن تحقق كل القيود):'];
    sortPts(verts).forEach(v => {
      const tight = cons.filter(c => Math.abs(c.a * v[0] + c.b * v[1] - c.c) < 1e-9);
      const t2 = tight.slice(0, 2);
      steps.push(`الرأس $(${v[0]}, ${v[1]})$: نقطة تقاطع $${eqTex(t2[0])}$ مع $${eqTex(t2[1])}$.`);
    });
    return steps;
  }
  const valueSteps = (verts, p, q) => sortPts(verts).map(v => `$f(${v[0]}, ${v[1]}) = ${U.expr([[p, `(${v[0]})`], [q, `(${v[1]})`]])} = ${p * v[0] + q * v[1]}$`);

  /* ---------- سياقات المسائل اللفظية ---------- */
  const CTX = [
    { A: 'الكراسي', B: 'الطاولات', as: 'كرسي', bs: 'طاولة', d1: 'قسم النجارة', d2: 'قسم الدهان' },
    { A: 'القمصان', B: 'البناطيل', as: 'قميص', bs: 'بنطال', d1: 'قسم القص', d2: 'قسم الخياطة' },
    { A: 'الحقائب المدرسية', B: 'حقائب السفر', as: 'حقيبة مدرسية', bs: 'حقيبة سفر', d1: 'قسم القص', d2: 'قسم التجميع' },
    { A: 'علب الحلوى', B: 'علب الشوكولاتة', as: 'علبة حلوى', bs: 'علبة شوكولاتة', d1: 'قسم التحضير', d2: 'قسم التغليف' },
  ];
  const hoursTable = (cx, g) => G.table([['القسم', cx.as, cx.bs, 'الساعات المتاحة'], [cx.d1, g.cons[2].a, g.cons[2].b, g.cons[2].c], [cx.d2, g.cons[3].a, g.cons[3].b, g.cons[3].c]], { head: true });

  /* ---------- بنك العبارات ---------- */
  const TRUE_ST = [
    ['منطقة الحل الممكنة هي المنطقة التي تحقق جميع القيود في وقت واحد.', 'هذا هو تعريفها.'],
    ['تقع القيمة العظمى أو الصغرى لدالة الهدف عند أحد رؤوس منطقة الحل الممكنة.', 'هذه هي النظرية الأساسية في البرمجة الخطية.'],
    ['القيدان $x \\ge 0$ و $y \\ge 0$ يجعلان منطقة الحل في الربع الأول وعلى حدوده.', 'لأن قيم $x$ و $y$ غير سالبة.'],
    ['تُستعمل البرمجة الخطية لإيجاد أكبر أو أصغر قيمة لدالة خطية تخضع لقيود خطية.', 'هذا هو هدفها.'],
    ['دالة الهدف هي الدالة التي نريد إيجاد قيمتها العظمى أو الصغرى.', 'مثل دالة الربح أو التكلفة.'],
    ['قد تكون منطقة الحل الممكنة غير محدودة.', 'إذا لم يحدّ القيود المنطقة من جهة تمتد بلا نهاية.'],
    ['إذا لم تتقاطع مناطق القيود فلا توجد حلول ممكنة.', 'لأن المنطقة المشتركة تكون خالية.'],
    ['نعوّض إحداثيات كل رأس في دالة الهدف ثم نقارن القيم لإيجاد القيمة المثلى.', 'لأن القيمة المثلى تقع عند أحد الرؤوس.'],
    ['إذا كانت منطقة الحل الممكنة محدودة فلدالة الهدف عليها قيمة عظمى وقيمة صغرى.', 'تقعان عند رؤوس المنطقة.'],
  ];
  const FALSE_ST = [
    ['تقع القيمة العظمى لدالة الهدف دائمًا داخل منطقة الحل بعيدًا عن الرؤوس.', 'تقع عند أحد الرؤوس وليس داخل المنطقة.'],
    ['يكفي أن تحقق النقطة قيدًا واحدًا لتكون في منطقة الحل الممكنة.', 'يجب أن تحقق النقطة جميع القيود.'],
    ['القيدان $x \\ge 0$ و $y \\ge 0$ يجعلان منطقة الحل في الربع الثالث.', 'يجعلانها في الربع الأول.'],
    ['قيود البرمجة الخطية معادلات من الدرجة الثانية.', 'قيودها متباينات خطية.'],
    ['نحصل على القيمة المثلى بالتعويض بمركز منطقة الحل.', 'نعوّض إحداثيات الرؤوس.'],
    ['لا يمكن أن تكون دالة الهدف دالة ربح.', 'قد تكون دالة ربح أو تكلفة.'],
    ['منطقة الحل الممكنة لا تحتوي على رؤوس أبدًا.', 'للمنطقة رؤوس هي نقاط تقاطع حدودها.'],
    ['رؤوس منطقة الحل هي نقاط تقاطع أي مستقيمين حدوديين حتى لو لم تحقق بقية القيود.', 'يجب أن يحقق الرأس جميع القيود.'],
  ];

  E.register('1-6', [

    /* 1) رؤوس منطقة الحل الممكنة */
    {
      id: 'lp-vertices', make() {
        const g = U.pick([true, false]) ? genMax4() : genBox5();
        const v = sortPts(g.verts);
        const inter = v.find(p => p[0] > 0 && p[1] > 0 && g.cons.filter(c => Math.abs(c.a * p[0] + c.b * p[1] - c.c) < 1e-9).length >= 2) || v[1];
        const mod = (i, dx, dy) => v.map((p, j) => j === i ? [p[0] + dx, p[1] + dy] : p);
        const i0 = U.int(0, v.length - 1);
        const cands = [
          v.map(p => p === inter ? [p[1], p[0]] : p),
          v.filter(p => !(p[0] === 0 && p[1] === 0)),
          mod(i0, 1, 0), mod(i0, 0, -1), mod(i0, -1, 1),
          v.filter(p => p !== inter).concat([[Math.max(...v.map(p => p[0])), Math.max(...v.map(p => p[1]))]]),
        ].filter(s => keyPts(s) !== keyPts(v) && new Set(s.map(p => p.join())).size === s.length && s.every(p => p[0] >= 0 && p[1] >= 0));
        return {
          stem: `ما رؤوس منطقة الحل الممكنة للنظام الآتي؟\n$$${U.sys(g.cons.map(consTex))}$$`,
          correct: ptsTex(v), wrong: cands.map(ptsTex),
          solution: vertexSteps(g.cons, v).concat([`الرؤوس: ${ptsTex(v)}.`]),
          verify: () => {
            if (!v.every(p => G.holdsAll(g.cons, p[0], p[1]))) return false;
            // اكتمال الرؤوس: القيمة العظمى لعدة دوال هدف تساوي أكبر قيمة عند الرؤوس
            return [[1, 2], [2, 1], [3, 1], [1, 3], [1, 1]].every(([p, q]) => bruteOpt(g.cons, p, q, true) === Math.max(...v.map(w => p * w[0] + q * w[1])));
          },
        };
      },
    },

    /* 2) القيمة العظمى لدالة الهدف */
    {
      id: 'lp-max', make() {
        const g = U.pick([true, false]) ? genMax4() : genBox5();
        const o = genObjective(g.verts, true);
        const v = sortPts(g.verts), best = o.vals[0];
        const others = v.map(w => o.p * w[0] + o.q * w[1]).filter(x => x !== best);
        const cands = U.uniq(others.concat([best + o.p, best - o.q, best + o.q]).map(String).filter(x => +x !== best && +x > 0));
        return {
          stem: `أوجد القيمة العظمى للدالة $${fTex(o.p, o.q)}$ على منطقة الحل الممكنة للنظام:\n$$${U.sys(g.cons.map(consTex))}$$`,
          correct: `${best}`, wrong: cands,
          solution: vertexSteps(g.cons, v).concat(['نعوّض إحداثيات كل رأس في دالة الهدف:']).concat(valueSteps(v, o.p, o.q)).concat([`أكبر قيمة هي $${best}$ وهي القيمة العظمى.`]),
          verify: () => bruteOpt(g.cons, o.p, o.q, true) === best,
        };
      },
    },

    /* 3) القيمة الصغرى لدالة الهدف (منطقة غير محدودة) */
    {
      id: 'lp-min', make() {
        const g = genMin3(), o = genObjective(g.verts, false);
        const v = sortPts(g.verts), best = o.vals[0];
        const others = v.map(w => o.p * w[0] + o.q * w[1]).filter(x => x !== best);
        const cands = U.uniq(others.concat([best + o.p, best + o.q, best + 1]).map(String).filter(x => +x !== best && +x > 0));
        return {
          stem: `أوجد القيمة الصغرى للدالة $${fTex(o.p, o.q)}$ على منطقة الحل للنظام:\n$$${U.sys(g.cons.map(consTex))}$$`,
          correct: `${best}`, wrong: cands,
          solution: vertexSteps(g.cons, v).concat(['المنطقة غير محدودة لكن للدالة قيمة صغرى تقع عند أحد الرؤوس. نعوّض الرؤوس:']).concat(valueSteps(v, o.p, o.q)).concat([`أصغر قيمة هي $${best}$ وهي القيمة الصغرى.`]),
          verify: () => bruteOpt(g.cons, o.p, o.q, false) === best,
        };
      },
    },

    /* 4) أي رأس تقع عنده القيمة المثلى */
    {
      id: 'lp-which-vertex', make() {
        const wantMax = U.pick([true, true, false]);
        const g = wantMax ? U.pick([genMax4(), genBox5()]) : genMin3();
        const o = genObjective(g.verts, wantMax);
        const v = sortPts(g.verts), valOf = w => o.p * w[0] + o.q * w[1];
        const best = v.find(w => valOf(w) === o.vals[0]);
        const others = U.sample(v.filter(w => w !== best), 3);
        return {
          stem: `عند أي رأس من رؤوس منطقة الحل الممكنة تكون ${wantMax ? 'القيمة العظمى' : 'القيمة الصغرى'} للدالة $${fTex(o.p, o.q)}$؟\nمنطقة الحل رؤوسها: ${ptsTex(v)}`,
          correct: `$(${best[0]}, ${best[1]})$`, wrong: others.map(w => `$(${w[0]}, ${w[1]})$`),
          solution: ['نعوّض كل رأس في دالة الهدف:'].concat(valueSteps(v, o.p, o.q)).concat([`${wantMax ? 'أكبر' : 'أصغر'} قيمة هي $${o.vals[0]}$ وتقع عند $(${best[0]}, ${best[1]})$.`]),
          verify: () => bruteOpt(g.cons, o.p, o.q, wantMax) === valOf(best),
        };
      },
    },

    /* 5) مسألة لفظية: أكبر ربح */
    {
      id: 'lp-word-max', make() {
        const g = genMax4(36), cx = U.pick(CTX);
        const o = genObjective(g.verts, true, 3, 9);
        const v = sortPts(g.verts), best = o.vals[0];
        const others = v.map(w => o.p * w[0] + o.q * w[1]).filter(x => x !== best);
        const cands = U.uniq(others.concat([best + o.p, best - o.q, best + o.q]).map(String).filter(x => +x !== best && +x > 0));
        const [, , L1, L2] = g.cons;
        return {
          stem: `يُنتج مصنع ${cx.A} و${cx.B}. يبيّن الجدول عدد ساعات العمل اللازمة لإنتاج وحدة واحدة من كل منتج وعدد الساعات المتاحة في كل قسم. إذا كان ربح ${cx.as} الواحد ${o.p} ${o.p <= 10 ? 'ريالات' : 'ريالًا'} وربح ${cx.bs} الواحدة ${o.q} ${o.q <= 10 ? 'ريالات' : 'ريالًا'}، فما أكبر ربح ممكن بالريال؟`,
          figure: hoursTable(cx, g),
          correct: `${best}`, wrong: cands,
          solution: [
            `نفرض أن $x$ عدد ${cx.A} و $y$ عدد ${cx.B}.`,
            `قيد ${cx.d1}: $${consTex(L1)}$ ، وقيد ${cx.d2}: $${consTex(L2)}$ ، وقيدا عدم السالبية: $x \\ge 0$ و $y \\ge 0$.`,
            `دالة الربح: $P = ${U.expr([[o.p, 'x'], [o.q, 'y']])}$.`,
          ].concat(vertexSteps(g.cons, v).slice(1)).concat(['نعوّض الرؤوس في دالة الربح:']).concat(sortPts(v).map(w => `$P(${w[0]}, ${w[1]}) = ${o.p * w[0] + o.q * w[1]}$`)).concat([`أكبر ربح ممكن $= ${best}$ ريالًا.`]),
          verify: () => bruteOpt(g.cons, o.p, o.q, true) === best,
        };
      },
    },

    /* 6) صياغة دالة الهدف أو أحد القيود من مسألة */
    {
      id: 'lp-formulate', make() {
        const g = genMax4(36), cx = U.pick(CTX), o = genObjective(g.verts, true, 3, 9);
        const [, , L1, L2] = g.cons;
        const which = U.pick(['obj', 'c1', 'c2']);
        const head = `يُنتج مصنع ${cx.A} و${cx.B}. ليكن $x$ عدد ${cx.A} و $y$ عدد ${cx.B}. يبيّن الجدول عدد ساعات العمل اللازمة لإنتاج وحدة واحدة من كل منتج وعدد الساعات المتاحة في كل قسم. ربح ${cx.as} الواحد ${o.p} ${o.p <= 10 ? 'ريالات' : 'ريالًا'} وربح ${cx.bs} الواحدة ${o.q} ${o.q <= 10 ? 'ريالات' : 'ريالًا'}.`;
        if (which === 'obj') {
          const cands = [`P = ${U.expr([[o.q, 'x'], [o.p, 'y']])}`, `P = ${U.expr([[o.p, 'x'], [-o.q, 'y']])}`, `P = ${U.expr([[o.p, 'x'], [o.q, '']])}`, `P = ${o.p + o.q}(x + y)`];
          return {
            stem: `${head}\nما دالة الربح $P$ التي يُراد تعظيمها؟`, figure: hoursTable(cx, g),
            correct: `$P = ${U.expr([[o.p, 'x'], [o.q, 'y']])}$`, wrong: cands.map(c => `$${c}$`),
            solution: [`الربح من $x$ من ${cx.A} هو $${o.p}x$ والربح من $y$ من ${cx.B} هو $${o.q}y$.`, `دالة الربح: $P = ${U.expr([[o.p, 'x'], [o.q, 'y']])}$.`],
          };
        }
        const L = which === 'c1' ? L1 : L2, d = which === 'c1' ? cx.d1 : cx.d2;
        const cands = [{ a: L.b, b: L.a, c: L.c, op: '<=' }, { a: L.a, b: L.b, c: L.c, op: '>=' }, { a: (which === 'c1' ? L2 : L1).a, b: (which === 'c1' ? L2 : L1).b, c: L.c, op: '<=' }, { a: L.a, b: L.b, c: L.c, op: '<' }];
        return {
          stem: `${head}\nما القيد الذي يمثل ساعات العمل في ${d}؟`, figure: hoursTable(cx, g),
          correct: `$${consTex(L)}$`, wrong: cands.filter(c => consTex(c) !== consTex(L)).map(c => `$${consTex(c)}$`),
          solution: [`في ${d} تحتاج وحدة ${cx.as} إلى ${U.hours(L.a)} ووحدة ${cx.bs} إلى ${U.hours(L.b)}، إذن مجموع الساعات المستعملة $${U.expr([[L.a, 'x'], [L.b, 'y']])}$.`, `ولا يمكن أن يزيد على الساعات المتاحة $${L.c}$ فالقيد: $${consTex(L)}$.`],
        };
      },
    },

    /* 7) أي النقاط تقع داخل منطقة الحل الممكنة */
    {
      id: 'lp-feasible-point', make() {
        const g = genMax4(), cons = g.cons;
        const sat = [], negV = [], v1 = [], v2 = [];
        for (let x = -3; x <= 24; x++) for (let y = -3; y <= 24; y++) {
          const viol = cons.map((c, i) => G.holds(c, x, y) ? -1 : i).filter(i => i >= 0);
          if (!viol.length) sat.push([x, y]);
          else if (viol.every(i => i < 2)) negV.push([x, y]);
          else if (viol.length === 1 && viol[0] === 2) v1.push([x, y]);
          else if (viol.length === 1 && viol[0] === 3) v2.push([x, y]);
        }
        if (sat.length < 5 || !negV.length || !v1.length || !v2.length) return this.make();
        const good = U.pick(sat), bad = [U.pick(negV), U.pick(v1), U.pick(v2)];
        const line = p => `$(${p[0]}, ${p[1]})$: ` + cons.map((c, i) => `${G.holds(c, p[0], p[1]) ? '✓' : '✗'} $${consTex(c)}$`).join('، ') + (G.holdsAll(cons, p[0], p[1]) ? ' ⇐ نقطة ممكنة.' : ' ⇐ ليست ممكنة.');
        return {
          stem: `أي النقاط الآتية تقع داخل منطقة الحل الممكنة للنظام؟\n$$${U.sys(cons.map(consTex))}$$`,
          correct: `$(${good[0]}, ${good[1]})$`, wrong: bad.map(p => `$(${p[0]}, ${p[1]})$`),
          solution: ['النقطة تقع في منطقة الحل الممكنة إذا حققت جميع القيود (ومنها عدم السالبية):'].concat([good].concat(bad).map(line)),
          verify: () => G.holdsAll(cons, good[0], good[1]) && bad.every(p => !G.holdsAll(cons, p[0], p[1])),
        };
      },
    },

    /* 8) عبارة صحيحة عن البرمجة الخطية */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 9) عبارة خاطئة عن البرمجة الخطية */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
