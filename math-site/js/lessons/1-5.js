/* =====================================================================
   lessons/1-5.js — مولّد أسئلة الدرس 1-5: حل أنظمة المتباينات الخطية بيانيًا
   ---------------------------------------------------------------------
   يغطي: اختبار نقطة في نظام، قراءة النظام من الرسم، اختيار الرسم المناسب
   للنظام، رأس منطقة الحل (تقاطع الخطين)، شكل منطقة الحل، أنظمة لا حل لها،
   أنظمة فيها قيمة مطلقة، وصياغة نظام من مسألة لفظية.
   القيد = {a,b,c,op} ومعناه a·x + b·y op c
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, G = window.MathGraph;
  const BOX = { xmin: -6, xmax: 6, ymin: -6, ymax: 6 };
  const opT = U.opTex;

  /* نص قيد: بصيغة الميل (b=1) أو رأسي x op c (b=0) أو قياسي */
  const consTex = c => c.b === 1 ? `y ${opT(c.op)} ${U.expr([[-c.a, 'x'], [c.c, '']])}`
    : (c.b === 0 ? `x ${opT(c.op)} ${c.c / c.a}` : `${U.expr([[c.a, 'x'], [c.b, 'y']])} ${opT(c.op)} ${c.c}`);
  const sysTex = cons => U.sys(cons.map(consTex));
  const inlineSys = cons => cons.map(c => `$${consTex(c)}$`).join(' و ');

  /* رسم نظام: خطوط (متقطعة للصارمة) + تظليل منطقة الحل */
  function drawSystem(cons, w) {
    return G.plot(Object.assign({ w: w || 320, h: w || 320, step: 1, labelStep: (w && w < 200) ? 3 : 2, label: 'تمثيل نظام متباينات' }, BOX, {
      lines: cons.map(c => ({ a: c.a, b: c.b, c: c.c, dashed: U.isStrict(c.op) })),
      shade: [G.region(cons, BOX)],
    }));
  }
  /* هل التظليل يطابق النظام؟ (اختبار نقاط صحيحة بعيدة عن الحدود) */
  function shadeMatches(cons) {
    const poly = G.region(cons, BOX);
    for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) {
      if (cons.some(c => Math.abs(c.a * x + c.b * y - c.c) < 1e-9)) continue;
      if (G.inPoly(poly, x, y) !== G.holdsAll(cons, x, y)) return false;
    }
    return true;
  }
  const area = cons => G.area(G.region(cons, BOX));

  /* نظام عشوائي من مستقيمين متقاطعين في نقطة صحيحة (+ قيد ثالث أحيانًا) */
  function genSystem(withThird) {
    for (let t = 0; t < 1000; t++) {
      const m1 = U.pick([-2, -1, 1, 2]), m2 = U.pick([-2, -1, 1, 2]);
      if (m1 === m2) continue;
      const x0 = U.int(-3, 3), y0 = U.int(-3, 3);
      const k1 = y0 - m1 * x0, k2 = y0 - m2 * x0;
      if (Math.abs(k1) > 5 || Math.abs(k2) > 5) continue;
      const op = () => U.pick(['<=', '>=', '<', '>', '<=', '>=']);
      const cons = [{ a: -m1, b: 1, c: k1, op: op() }, { a: -m2, b: 1, c: k2, op: op() }];
      if (withThird) {
        const v = U.int(-4, 4);
        cons.push(U.pick([true, false]) ? { a: 1, b: 0, c: v, op: U.pick(['<=', '>=']) } : { a: 0, b: 1, c: v, op: U.pick(['<=', '>=']) });
        if (cons[2].b === 1) cons[2].a = 0;
      }
      const ar = area(cons);
      if (ar < 6 || ar > 100) continue;
      return { cons, x0, y0 };
    }
    return genSystem(false);
  }

  /* نسخ مغايرة (خاطئة) من نظام: عكس اتجاه، تغيير الصرامة، تغيير إشارة الثابت */
  function sysVariants(cons) {
    const out = [];
    cons.forEach((c, i) => {
      const rep = nc => cons.map((d, j) => j === i ? nc : d);
      out.push(rep(Object.assign({}, c, { op: U.flipOp(c.op) })));
      out.push(rep(Object.assign({}, c, { op: U.flipStrict(c.op) })));
      if (c.c !== 0) out.push(rep(Object.assign({}, c, { c: -c.c })));
    });
    return out;
  }
  const keyOf = cons => cons.map(c => [c.a, c.b, c.c, c.op].join(',')).join('|');

  /* نص حالة نقطة بالنسبة لقيود النظام */
  const stateLine = (cons, p) => `$(${p[0]}, ${p[1]})$: ` + cons.map((c, i) => `${G.holds(c, p[0], p[1]) ? '✓' : '✗'} المتباينة ${i + 1}`).join('، ') + (G.holdsAll(cons, p[0], p[1]) ? ' ⇐ حل للنظام.' : ' ⇐ ليست حلًا (لم تتحقق كل المتباينات).');

  /* ----- نظام مسألة: صنف المنطقة ----- */
  const BIG = { xmin: -30, xmax: 30, ymin: -30, ymax: 30 };
  function regionKind(cons) {
    const poly = G.region(cons, BIG);
    if (poly.length < 3 || G.area(poly) < 1e-6) return 'none';
    if (poly.some(p => Math.abs(p[0]) >= 30 - 1e-6 || Math.abs(p[1]) >= 30 - 1e-6)) return 'unbounded';
    return poly.length === 3 ? 'triangle' : (poly.length === 4 ? 'rect' : 'other');
  }

  E.register('1-5', [

    /* 1) أي نقطة حل للنظام؟ */
    {
      id: 'system-point', make() {
        const { cons } = genSystem(U.pick([true, false]));
        const sat = [], part = [], other = [];
        for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) {
          const k = cons.filter(c => G.holds(c, x, y)).length;
          if (k === cons.length) sat.push([x, y]); else if (k === cons.length - 1) part.push([x, y]); else other.push([x, y]);
        }
        if (sat.length < 3 || part.length < 3) return this.make();
        const good = U.pick(sat);
        const bad = U.sample(part, Math.min(3, part.length));
        while (bad.length < 3) bad.push(U.pick(other));
        const ok = U.uniq(bad.map(p => `(${p[0]},${p[1]})`)).length === 3;
        if (!ok) return this.make();
        return {
          stem: `أي النقاط الآتية تمثل حلًا لنظام المتباينات؟\n$$${sysTex(cons)}$$`,
          correct: `$(${good[0]}, ${good[1]})$`, wrong: bad.map(p => `$(${p[0]}, ${p[1]})$`),
          solution: ['الحل يجب أن يحقق جميع متباينات النظام في الوقت نفسه. نختبر كل نقطة:'].concat([good].concat(bad).map(p => stateLine(cons, p))),
          verify: () => G.holdsAll(cons, good[0], good[1]) && bad.every(p => !G.holdsAll(cons, p[0], p[1])),
        };
      },
    },

    /* 2) قراءة النظام من الرسم */
    {
      id: 'graph-to-system', make() {
        const { cons } = genSystem(U.pick([true, false]));
        const seen = new Set([keyOf(cons)]), wrongs = [];
        for (const v of U.shuffle(sysVariants(cons))) { if (seen.has(keyOf(v)) || area(v) < 0.5) continue; seen.add(keyOf(v)); wrongs.push(v); if (wrongs.length === 3) break; }
        if (wrongs.length < 3) return this.make();
        return {
          stem: 'أي أنظمة المتباينات الآتية يمثله التمثيل البياني المرسوم؟',
          figure: drawSystem(cons),
          correct: inlineSys(cons), wrong: wrongs.map(inlineSys),
          solution: [
            'نحلل كل خط على حدة: نقرأ معادلته، ثم نحدد هل هو متصل أم متقطع، ثم اتجاه التظليل بالنسبة له.',
          ].concat(cons.map((c, i) => `الخط ${i + 1}: ${U.isStrict(c.op) ? 'متقطع (صارم)' : 'متصل (غير صارم)'}، ومنطقة الحل تقع ${c.b === 0 ? (G.holds(c, c.c / c.a + 10, 0) ? 'يمين' : 'يسار') + ' الخط' : (G.holds(c, 0, 1000) ? 'أعلى' : 'أسفل') + ' الخط'} فالمتباينة $${consTex(c)}$.`))
            .concat(['منطقة الحل هي المنطقة المظللة المشتركة بين جميع المتباينات.']),
          verify: () => shadeMatches(cons),
        };
      },
    },

    /* 3) اختيار الرسم المناسب للنظام (الخيارات رسوم) */
    {
      id: 'system-to-graph', make() {
        const { cons } = genSystem(false);
        const seen = new Set([keyOf(cons)]), wrongs = [];
        for (const v of U.shuffle(sysVariants(cons))) { if (seen.has(keyOf(v)) || area(v) < 0.5) continue; seen.add(keyOf(v)); wrongs.push(v); if (wrongs.length === 3) break; }
        if (wrongs.length < 3) return this.make();
        const W = 190;
        return {
          stem: `أي التمثيلات البيانية الآتية يمثل حل النظام؟\n$$${sysTex(cons)}$$`,
          correct: drawSystem(cons, W), wrong: wrongs.map(w => drawSystem(w, W)),
          solution: ['نمثل كل متباينة على حدة ثم نأخذ المنطقة المشتركة.'].concat(cons.map((c, i) => `المتباينة ${i + 1} $${consTex(c)}$: الخط ${U.isStrict(c.op) ? 'متقطع' : 'متصل'} والتظليل ${(G.holds(c, 0, 1000)) ? 'أعلى' : 'أسفل'} الخط.`)).concat(['الرسم الذي يوافق نوع الخطين واتجاه التظليل معًا هو الصحيح.']),
          verify: () => shadeMatches(cons),
        };
      },
    },

    /* 4) رأس منطقة الحل = نقطة تقاطع الخطين الحدوديين */
    {
      id: 'vertex', make() {
        let m1, m2, x0, y0, k1, k2;
        do { m1 = U.pick([-3, -2, -1, 1, 2, 3]); m2 = U.pick([-3, -2, -1, 1, 2, 3]); x0 = U.nz(-5, 5); y0 = U.nz(-6, 6); } while (m1 === m2 || x0 === y0 || Math.abs(m1 * x0 + (y0 - m1 * x0)) > 20);
        k1 = y0 - m1 * x0; k2 = y0 - m2 * x0;
        if (Math.abs(k1) > 12 || Math.abs(k2) > 12) return this.make();
        const cons = [{ a: -m1, b: 1, c: k1, op: U.pick(['<=', '>=']) }, { a: -m2, b: 1, c: k2, op: U.pick(['<=', '>=']) }];
        const cands = [[y0, x0], [-x0, y0], [x0, -y0], [x0 + 1, y0], [x0, y0 + 1]];
        return {
          stem: `ما إحداثيا رأس منطقة حل نظام المتباينات الآتي (نقطة تقاطع المستقيمين الحدوديين)؟\n$$${sysTex(cons)}$$`,
          correct: `$(${x0}, ${y0})$`, wrong: cands.filter(p => !(p[0] === x0 && p[1] === y0)).map(p => `$(${p[0]}, ${p[1]})$`),
          solution: [
            `الرأس هو تقاطع المستقيمين $y = ${U.expr([[m1, 'x'], [k1, '']])}$ و $y = ${U.expr([[m2, 'x'], [k2, '']])}$.`,
            `نساوي قيمتي $y$: $${U.expr([[m1, 'x'], [k1, '']])} = ${U.expr([[m2, 'x'], [k2, '']])}$.`,
            `ومنه $${U.expr([[m1 - m2, 'x']])} = ${k2 - k1}$ فيكون $x = ${x0}$.`,
            `نعوّض في إحدى المعادلتين: $y = ${U.expr([[m1, `(${x0})`], [k1, '']])} = ${y0}$.`,
            `الرأس: $(${x0}, ${y0})$.`,
          ],
          verify: () => m1 * x0 + k1 === y0 && m2 * x0 + k2 === y0,
        };
      },
    },

    /* 5) شكل منطقة الحل */
    {
      id: 'region-shape', make() {
        const kind = U.pick(['triangle', 'rect', 'unbounded', 'none']);
        let cons;
        if (kind === 'triangle') {
          const sx = U.pick([1, -1]), sy = U.pick([1, -1]), P = U.int(-3, 3), Q = U.int(-3, 3), R = P + Q + U.int(2, 5);
          cons = [
            sx === 1 ? { a: 1, b: 0, c: P, op: '>=' } : { a: 1, b: 0, c: -P, op: '<=' },
            sy === 1 ? { a: 0, b: 1, c: Q, op: '>=' } : { a: 0, b: 1, c: -Q, op: '<=' },
            { a: sx, b: sy, c: R, op: '<=' },
          ];
        } else if (kind === 'rect') {
          const a = U.int(-5, 0), b = a + U.int(2, 5), c = U.int(-5, 0), d = c + U.int(2, 5);
          cons = [{ a: 1, b: 0, c: a, op: '>=' }, { a: 1, b: 0, c: b, op: '<=' }, { a: 0, b: 1, c: c, op: '>=' }, { a: 0, b: 1, c: d, op: '<=' }];
        } else if (kind === 'unbounded') {
          if (U.pick([true, false])) { const p = U.int(-4, 4), q = U.int(-4, 4), sx = U.pick(['<=', '>=']), sy = U.pick(['<=', '>=']); cons = [{ a: 1, b: 0, c: p, op: sx }, { a: 0, b: 1, c: q, op: sy }]; }
          else { const m1 = U.pick([-2, -1, 1, 2]); let m2; do { m2 = U.pick([-2, -1, 1, 2]); } while (m2 === m1); const o = U.pick(['<=', '>=']); cons = [{ a: -m1, b: 1, c: U.int(-4, 4), op: o }, { a: -m2, b: 1, c: U.int(-4, 4), op: o }]; }
        } else {
          const m = U.pick([-2, -1, 1, 2]), k2 = U.int(-4, 2), k1 = k2 + U.int(1, 4);
          cons = [{ a: -m, b: 1, c: k1, op: '>=' }, { a: -m, b: 1, c: k2, op: '<=' }];
        }
        const names = { triangle: 'مثلث', rect: 'مستطيل', unbounded: 'منطقة غير محدودة', none: 'لا يوجد حل (المنطقة خالية)' };
        const kinds = ['triangle', 'rect', 'unbounded', 'none'];
        const why = {
          triangle: ['ثلاثة خطوط حدودية تحيط بمنطقة مغلقة.', 'المنطقة المشتركة محدودة بثلاثة أضلاع فهي مثلث.'],
          rect: ['خطان رأسيان وخطان أفقيان يحيطان بالمنطقة.', 'المنطقة المشتركة مستطيل.'],
          unbounded: ['المنطقة المشتركة تمتد إلى ما لا نهاية في اتجاه واحد على الأقل ولا يحيط بها مضلع مغلق.', 'إذن منطقة الحل غير محدودة.'],
          none: ['المتباينتان تُظلّلان جهتين لا تتقاطعان (المستقيمان متوازيان والتظليل في اتجاهين متعاكسين دون أن يلتقيا).', 'لا توجد نقطة تحقق المتباينتين معًا، فلا يوجد حل.'],
        };
        return {
          stem: `ما شكل منطقة حل النظام الآتي؟\n$$${sysTex(cons)}$$`,
          correct: names[kind], wrong: kinds.filter(k => k !== kind).map(k => names[k]),
          solution: ['نمثل كل متباينة ونحدد المنطقة المشتركة بينها:'].concat(why[kind]),
          verify: () => regionKind(cons) === kind,
        };
      },
    },

    /* 6) أنظمة لا حل لها */
    {
      id: 'no-solution', make() {
        const m = U.pick([-2, -1, 1, 2, 3]);
        const sys = (k1, o1, k2, o2) => [{ a: -m, b: 1, c: k1, op: o1 }, { a: -m, b: 1, c: k2, op: o2 }];
        const feasible = cons => { for (let x = -20; x <= 20; x += 0.5) for (let y = -60; y <= 60; y += 0.5) if (G.holdsAll(cons, x, y)) return true; return false; };
        const base = U.int(-4, 3);
        const empty = U.pick([sys(base + U.int(1, 4), '>=', base, '<='), sys(base, '>', base, '<'), sys(base, '>', base, '<=')]);
        const oks = [sys(base, '>=', base + U.int(1, 4), '<='), sys(base, '>=', base, '<='), sys(base - U.int(1, 3), '>', base + U.int(0, 3), '<')];
        const strip = sys(base - 1, '>=', base + 2, '<=');
        const goods = U.sample(oks.concat([strip]), 3);
        return {
          stem: 'أي أنظمة المتباينات الآتية ليس له حل؟',
          correct: inlineSys(empty), wrong: goods.map(inlineSys),
          solution: [
            'المتباينتان في كل نظام لهما الميل نفسه، أي أن خطيهما الحدوديين متوازيان.',
            'يوجد حل إذا وُجدت منطقة مشتركة بين التظليلين (شريط بين الخطين أو الخط نفسه إذا كانت المتباينتان غير صارمتين).',
            `النظام ${inlineSys(empty)}: التظليل الأول فوق الخط الأول والثاني تحت الخط الثاني، والخط الأول ${empty[0].c > empty[1].c ? 'يقع أعلى الخط الثاني' : 'ينطبق على الخط الثاني مع وجود متباينة صارمة'}، فلا توجد منطقة مشتركة وبالتالي لا يوجد حل.`,
            'أما بقية الأنظمة فتوجد نقاط تحقق متباينتيها معًا.',
          ],
          verify: () => !feasible(empty) && goods.every(feasible),
        };
      },
    },

    /* 7) رؤوس منطقة حل نظام فيه قيمة مطلقة */
    {
      id: 'abs-system-vertices', make() {
        const h = U.int(-3, 3), p = U.int(-3, 1), q = p + U.int(2, 4), w = q - p;
        const tex = `y \\ge |x ${h === 0 ? '' : (h > 0 ? `- ${h}` : `+ ${-h}`)}| ${p === 0 ? '' : (p > 0 ? `+ ${p}` : `- ${-p}`)}`;
        const mk = (hh, ww, pp, qq) => [[hh - ww, qq], [hh, pp], [hh + ww, qq]];
        const good = mk(h, w, p, q);
        const cands = [mk(-h, w, p, q), mk(h, q, p, q), mk(h, p + q, p, q), [[h, q], [h - w, p], [h + w, p]], mk(h, w, -p, q)].filter(s => JSON.stringify(s) !== JSON.stringify(good) && s.every(pt => pt.every(Number.isInteger)) && new Set(s.map(pt => pt.join())).size === 3);
        const txt = s => `$${U.pts(s)}$`;
        const f = x => Math.abs(x - h) + p;
        return {
          stem: `ما رؤوس منطقة حل النظام الآتي؟\n$$${U.sys([tex, `y \\le ${q}`])}$$`,
          correct: txt(good), wrong: cands.map(txt),
          solution: [
            `رأس الخط $y = |x ${h === 0 ? '' : (h > 0 ? `- ${h}` : `+ ${-h}`)}| ${p === 0 ? '' : (p > 0 ? `+ ${p}` : `- ${-p}`)}$ هو $(${h}, ${p})$.`,
            `نقاط تقاطعه مع $y = ${q}$: نضع $|x ${h === 0 ? '' : (h > 0 ? `- ${h}` : `+ ${-h}`)}| ${p === 0 ? '' : (p > 0 ? `+ ${p}` : `- ${-p}`)} = ${q}$ فيكون $|x ${h === 0 ? '' : (h > 0 ? `- ${h}` : `+ ${-h}`)}| = ${w}$ ومنه $x = ${h - w}$ أو $x = ${h + w}$.`,
            `الرؤوس: $${U.pts(good)}$.`,
          ],
          verify: () => good.every(pt => pt[1] >= f(pt[0]) - 1e-9 && pt[1] <= q + 1e-9 && (Math.abs(pt[1] - f(pt[0])) < 1e-9 || pt[1] === q)) && f(good[0][0]) === q && f(good[2][0]) === q,
        };
      },
    },

    /* 8) صياغة نظام من مسألة لفظية */
    {
      id: 'word-to-system', make() {
        const a = U.int(3, 9); let b; do { b = U.int(3, 9); } while (b === a);
        const c = U.int(30, 90), m = U.int(2, 6);
        const who = U.pick(['نورة', 'عبدالله', 'ريم', 'فهد']);
        const good = [{ a, b, c, op: '<=' }, { a: 1, b: 0, c: m, op: '>=' }];
        const std = c0 => `${U.expr([[c0.a, 'x'], [c0.b, 'y']])} ${opT(c0.op)} ${c0.c}`;
        const mkTex = cs => cs.map(c0 => `$${c0.b === 0 ? `x ${opT(c0.op)} ${c0.c}` : std(c0)}$`).join(' و ');
        const wrongs = [
          [{ a, b, c, op: '>=' }, good[1]], [{ a, b, c, op: '<=' }, { a: 1, b: 0, c: m, op: '<=' }], [{ a: b, b: a, c, op: '<=' }, good[1]], [{ a, b, c, op: '<=' }, { a: 0, b: 1, c: m, op: '>=' }],
        ];
        return {
          stem: `تريد ${who} شراء $x$ من الأقلام سعر القلم ${U.riyal(a)} و $y$ من الدفاتر سعر الدفتر ${U.riyal(b)}، على ألا يزيد المبلغ الذي تدفعه عن $${c}$ ريالًا، وعلى أن تشتري ما لا يقل عن $${m}$ أقلام. أي نظام متباينات يمثل الموقف؟`,
          correct: mkTex(good), wrong: wrongs.map(mkTex),
          solution: [
            `ثمن المشتريات $${a}x + ${b}y$، وبما أنه «لا يزيد عن $${c}$» فالمتباينة الأولى $${a}x + ${b}y \\le ${c}$.`,
            `عدد الأقلام «لا يقل عن $${m}$» فالمتباينة الثانية $x \\ge ${m}$.`,
            `النظام: ${mkTex(good)}.`,
          ],
        };
      },
    },
  ]);
})();
