/* أداة مختصرة لبناء دروس أولى ثانوي */
(function () {
  const E = window.MathEngine, U = E.U;
  window.LESSON_CONTENT = window.LESSON_CONTENT || {}; window.SKILLS = window.SKILLS || {};
  window.A1 = {
    // fn ترجع [السؤال, الناتج, خطوة الحل]
    num: (id, fn) => ({ id, make() { const [stem, v, why] = fn(U); return { stem, correct: `$${v}$`, wrong: U.sample(U.uniq([v + 1, v - 1, v + 2, v * 2, v + 10, v + 5, v + 3].filter(x => x !== v && x > 0)), 3).map(x => `$${x}$`), solution: [why, `الناتج: $${v}$.`] }; } }),
    // items: [السؤال, الصحيح, [ثلاثة خطأ]]
    bank: (id, items) => ({ id, items, make() { const [stem, correct, wrong] = U.pick(items); return { stem, correct, wrong, solution: ['ارجع لقاعدة الدرس.', `الإجابة: ${correct}`] }; } }),
    add(id, tpls, c, names) {
      const pool = tpls.flatMap(t => t.items || []);
      if (pool.length) {   // قالب «أي إجابة صحيحة؟» من بنك الدرس
        const line = (it, a) => `${it[0]} ← ${a}`;
        tpls = tpls.concat({ id: 'true-statement', make() { const c = U.pick(pool), bad = pool.flatMap(it => it[2].map(w => line(it, w))); return { stem: 'أي سؤال مما يلي إجابته صحيحة؟', correct: line(c, c[1]), wrong: U.sample(bad, 3), solution: [`الصحيح: ${line(c, c[1])}`] }; } });
        names = names.concat('تمييز الإجابة الصحيحة');
      }
      E.register(id, tpls);
      window.LESSON_CONTENT[id] = { fundamentals: c.f, summary: c.s, sections: [{ h: 'القاعدة وطريقة الحل', ul: c.s }], examples: c.x.map(([q, a], i) => ({ lv: i + 1, q, steps: a })) };
      tpls.forEach((t, i) => { window.SKILLS[id + ':' + t.id] = { name: names[i], cause: 'خلط في القاعدة أو في الحساب.', tip: c.s[0] }; });
    },
  };
})();
