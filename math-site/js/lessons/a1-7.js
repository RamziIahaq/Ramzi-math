/* 1-7: إثبات علاقات بين القطع المستقيمة */
(function () {
  const A = window.A1, P = ['خاصية الانعكاس', 'خاصية التماثل', 'خاصية التعدي', 'مسلمة جمع القطع المستقيمة'];
  const q = (s, k) => [`ما المبرر: ${s}؟`, P[k], P.filter((_, i) => i !== k)];
  A.add('a1-7', [
    A.num('sum', U => { const a = U.int(3, 30), b = U.int(3, 30); return [`$B$ بين $A$ و $C$، و $AB = ${a}$ و $BC = ${b}$. ما طول $AC$؟`, a + b, '$AC = AB + BC$.']; }),
    A.num('part', U => { const a = U.int(3, 30), b = U.int(3, 30); return [`$B$ بين $A$ و $C$، و $AC = ${a + b}$ و $AB = ${a}$. ما طول $BC$؟`, b, '$BC = AC - AB$.']; }),
    A.num('solve', U => { const x = U.int(2, 12), a = U.int(2, 5), b = U.int(1, 9), c = U.int(1, 9); return [`$B$ بين $A$ و $C$، و $AB = ${a}x$ و $BC = x + ${b}$ و $AC = ${(a + 1) * x + b}$. ما قيمة $x$؟`, x, 'نجمع الجزأين ونساويهما بالكل.']; }),
    A.bank('why', [q('$\\overline{AB} \\cong \\overline{AB}$', 0), q('$\\overline{XY} \\cong \\overline{XY}$', 0), q('إذا $\\overline{AB} \\cong \\overline{CD}$ فإن $\\overline{CD} \\cong \\overline{AB}$', 1), q('إذا $\\overline{AB} \\cong \\overline{CD}$ و $\\overline{CD} \\cong \\overline{EF}$ فإن $\\overline{AB} \\cong \\overline{EF}$', 2), q('إذا كانت $B$ بين $A$ و $C$ فإن $AB + BC = AC$', 3), q('إذا كانت $N$ بين $M$ و $P$ فإن $MN + NP = MP$', 3), q('إذا $\\overline{PQ} \\cong \\overline{RS}$ فإن $\\overline{RS} \\cong \\overline{PQ}$', 1), q('إذا $AB = CD$ و $CD = 5$ فإن $AB = 5$', 2)]),
  ], { f: ['طول القطعة المستقيمة والتطابق.'], s: ['إذا كانت $B$ بين $A$ و $C$ فإن $AB + BC = AC$.', 'القطع المتطابقة متساوية في الطول.', 'تطابق القطع انعكاسي ومتماثل ومتعدٍّ.'], x: [['$AB = 4$ و $BC = 6$، فما $AC$؟', ['$AC = 10$.']], ['$AC = 15$ و $AB = 7$، فما $BC$؟', ['$15 - 7 = 8$.']], ['$AB = 2x$ و $BC = x + 1$ و $AC = 13$.', ['$3x + 1 = 13$.', '$x = 4$.']]] }, ['جمع القطع', 'إيجاد جزء', 'معادلة القطع', 'مبررات التطابق']);
})();
