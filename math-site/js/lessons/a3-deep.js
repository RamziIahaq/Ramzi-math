/* تعميق أولى ثانوي: الفصل 3 المثلثات المتطابقة */
(function () {
  const E = window.MathEngine, U = E.U, N = v => `$${v}$`;
  const T = (id, fn) => ({ id, make() { const [stem, correct, wrong, why, figure] = fn(); return { stem, correct, wrong, solution: why, figure: figure || '' }; } });
  const num = (stem, v, why, fig) => [stem, N(v), U.sample(U.uniq([v + 1, v - 1, v + 2, v * 2, v + 5, v + 10, v + 3].filter(x => x !== v && x > 0)), 3).map(N), why, fig];
  const TRI = () => U.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]);
  function deepen(id, tpls, ul, ex, names) {
    E.register(id, E.templatesOf(id).concat(tpls));
    const c = window.LESSON_CONTENT[id];
    c.sections = c.sections.concat([{ h: 'خطوات الحل', ul }]);
    c.examples = c.examples.concat(ex.map(([q, a], i) => ({ lv: i + 2, q, steps: [a] })));
    tpls.forEach((t, i) => { window.SKILLS[id + ':' + t.id] = { name: names[i], cause: 'لم تُطبَّق قاعدة الدرس على المطلوب.', tip: ul[0] }; });
  }
  // رسم مثلثين متطابقين بعلامات: ticks [[الضلع، العدد]]، arcs [رؤوس]
  const V = [[70, 30], [20, 130], [130, 130]], un = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  function marks(dx, ticks, arcs) {
    const P = i => [V[i][0] + dx, V[i][1]]; let s = `<path d="M${P(0)}L${P(1)}L${P(2)}Z"/>`;
    ticks.forEach(([k, n]) => { const a = P(k), b = P((k + 1) % 3), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = un(a, b); for (let j = 0; j < n; j++) { const o = (j - (n - 1) / 2) * 6, c = [m[0] + u[0] * o, m[1] + u[1] * o]; s += `<path d="M${(c[0] - u[1] * 7).toFixed(1)} ${(c[1] + u[0] * 7).toFixed(1)}L${(c[0] + u[1] * 7).toFixed(1)} ${(c[1] - u[0] * 7).toFixed(1)}"/>`; } });
    arcs.forEach(v => { const p = P(v), a = un(p, P((v + 1) % 3)), b = un(p, P((v + 2) % 3)), m = un([0, 0], [a[0] + b[0], a[1] + b[1]]); s += `<path d="M${(p[0] + a[0] * 18).toFixed(1)} ${(p[1] + a[1] * 18).toFixed(1)}Q${(p[0] + m[0] * 26).toFixed(1)} ${(p[1] + m[1] * 26).toFixed(1)} ${(p[0] + b[0] * 18).toFixed(1)} ${(p[1] + b[1] * 18).toFixed(1)}"/>`; });
    return s;
  }
  const two = (ticks, arcs) => `<svg viewBox="0 0 300 150" direction="ltr" style="width:min(100%,320px)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${marks(0, ticks, arcs)}${marks(150, ticks, arcs)}</svg>`;
  const POST = ['SSS', 'SAS', 'ASA', 'AAS'];
  const figT = kinds => () => { const k = U.pick(kinds), v = U.int(0, 2), u = (v + 1) % 3, w = (v + 2) % 3; let t, a; if (k === 0) { t = [[0, 1], [1, 2], [2, 3]]; a = []; } else if (k === 1) { t = [[v, 1], [w, 2]]; a = [v]; } else if (k === 2) { t = [[u, 1]]; a = [u, w]; } else { t = [[U.pick([v, w]), 1]]; a = [u, w]; } const [X, Y] = U.pick([['ABC', 'DEF'], ['PQR', 'XYZ'], ['KLM', 'NOS'], ['UVW', 'GHJ'], ['ABC', 'PQR']]); return [`في الشكل المثلثان $\\triangle ${X}$ و $\\triangle ${Y}$ فيهما العناصر المتطابقة الموضحة بالعلامات. ما حالة التطابق؟`, POST[k], POST.filter((_, i) => i !== k), [`حالة ${POST[k]}.`], two(t, a)]; };
  const enough = (good, bad) => () => { const k = U.int(0, 1), L = U.sample(['A', 'B', 'C'], 3); const G = [['ثلاثة أضلاع متناظرة متطابقة', 'تكفي (SSS)'], ['ضلعان والزاوية المحصورة بينهما', 'تكفي (SAS)'], ['زاويتان والضلع المحصور بينهما', 'تكفي (ASA)'], ['زاويتان وضلع غير محصور', 'تكفي (AAS)']].filter((_, i) => good.includes(i)), B = [['ضلعان وزاوية غير محصورة بينهما', 'لا تكفي (SSA)'], ['ثلاث زوايا متناظرة متطابقة', 'لا تكفي (AAA)']], [q, c] = U.pick(k ? G : B); const [X, Y] = U.pick([['ABC', 'DEF'], ['PQR', 'XYZ'], ['KLM', 'NOS'], ['UVW', 'GHJ'], ['ABC', 'PQR']]); return [`هل تكفي المعطيات التالية لإثبات تطابق المثلثين $\\triangle ${X}$ و $\\triangle ${Y}$: ${q}؟`, c, ['تكفي (SSS)', 'تكفي (SAS)', 'لا تكفي (SSA)', 'لا تكفي (AAA)', 'تكفي (ASA)'].filter(x => x !== c).slice(0, 3), ['نقارن مع حالات التطابق الأربع.']]; };
  const iso = '<svg viewBox="0 0 300 160" direction="ltr" style="width:min(100%,320px)" fill="none" stroke="currentColor" stroke-width="2"><path d="M150 20L50 140H250ZM150 20V140M150 126h14v14M92 74l12 8M208 74l-12 8"/><g fill="currentColor" stroke="none" font-size="15" text-anchor="middle"><text x="150" y="14">A</text><text x="38" y="150">B</text><text x="262" y="150">C</text><text x="150" y="156">D</text></g></svg>';

  deepen('a3-1', [
    T('angtype', () => { let a, b, c; do { a = U.int(25, 80); b = U.int(25, 80); c = 180 - a - b; } while (c === 90 || a === 90 || b === 90); const k = c > 90 ? 2 : 0, T3 = ['حاد الزوايا', 'قائم الزاوية', 'منفرج الزاوية']; return [`مثلث زاويتان فيه $${a}^\\circ$ و $${b}^\\circ$. ما تصنيفه بالزوايا؟`, T3[k], T3.filter((_, i) => i !== k).concat('متطابق الأضلاع').slice(0, 3), [`الزاوية الثالثة $${c}^\\circ$.`]]; }),
    T('sidetype', () => { const k = U.int(0, 2), a = U.int(5, 15), s = k === 0 ? [a, a, a] : k === 1 ? [a, a, a + U.int(1, 4)] : [a, a + 2, a + 5], T3 = ['متطابق الأضلاع', 'متطابق الضلعين', 'مختلف الأضلاع']; return [`مثلث أطوال أضلاعه $${s.join(', ')}$. ما تصنيفه بالأضلاع؟`, T3[k], T3.filter((_, i) => i !== k).concat('قائم الزاوية'), [`نقارن الأضلاع.`]]; }),
    T('isox', () => { const x = U.int(2, 15), a = U.int(3, 6), c = U.int(1, 2), b = U.int(1, 9), d = (a - c) * x + b; return num(`مثلث متطابق الضلعين، ساقاه $(${a}x + ${b})$ و $(${c === 1 ? '' : c}x + ${d})$. ما قيمة $x$؟`, x, ['الساقان متساويتان.']); }),
    T('eqside', () => { const s = U.int(3, 30); return num(`مثلث متطابق الأضلاع محيطه $${3 * s}$. ما طول ضلعه؟`, s, [`$${3 * s} \\div 3$.`]); }),
  ], ['صنّف بالزوايا: أكبر زاوية، وبالأضلاع: عدد الأضلاع المتساوية.', 'متطابق الأضلاع: الأضلاع الثلاثة متساوية.'], [['زوايا $100, 40, 40$؟', 'منفرج الزاوية.'], ['أضلاع $6, 6, 9$؟', 'متطابق الضلعين.']], ['التصنيف بالزوايا', 'التصنيف بالأضلاع', 'معادلة ساقين', 'ضلع بالمحيط']);

  deepen('a3-2', [
    T('extx', () => { const x = U.int(5, 25), c = U.int(2, 4), d = U.int(2, 4), e = U.int(1, 9); return num(`زاوية خارجية في مثلث قياسها $${(c + d) * x + e}^\\circ$ والزاويتان الداخليتان البعيدتان $(${c}x)^\\circ$ و $(${d}x + ${e})^\\circ$. ما قيمة $x$؟`, x, ['الخارجية تساوي مجموع البعيدتين.']); }),
    T('rightac', () => { const a = U.int(10, 80); return num(`مثلث قائم الزاوية فيه زاوية حادة $${a}^\\circ$. ما قياس الحادة الأخرى؟`, 90 - a, ['الحادتان متتامتان.']); }),
    T('ratio3', () => { const [p, q, r] = U.pick([[1, 2, 3], [2, 3, 4], [3, 4, 5], [1, 4, 5], [2, 3, 5], [1, 2, 6], [3, 3, 4], [2, 2, 5], [1, 3, 5], [4, 5, 6], [1, 5, 6]]), s = p + q + r; return num(`نسبة زوايا مثلث $${p} : ${q} : ${r}$. ما قياس أكبر زاوية بالدرجات؟`, 180 * r / s, [`مجموع الأجزاء $${s}$.`]); }),
    T('ext360', () => { const a = U.int(100, 150), b = U.int(100, 150); return num(`قياس زاويتين خارجيتين لمثلث (واحدة عند كل رأس) $${a}^\\circ$ و $${b}^\\circ$. ما قياس الخارجية الثالثة؟`, 360 - a - b, ['مجموع الخارجيات $360^\\circ$.']); }),
  ], ['مجموع الداخلية $180^\\circ$ والخارجية تساوي البعيدتين.', 'مجموع الخارجيات $360^\\circ$.'], [['خارجية $120$ وبعيدة $50$؟', 'الأخرى $70$.'], ['نسبة $1:1:2$؟', 'أكبر $90$.']], ['معادلة الخارجية', 'الزاوية الحادة الأخرى', 'نسبة الزوايا', 'مجموع الخارجيات']);

  deepen('a3-3', [
    T('perimc', () => { const [a, b, c] = U.sample([5, 6, 7, 8, 9, 10, 11, 12], 3); return num(`$\\triangle ABC \\cong \\triangle DEF$ حيث $AB = ${a}$ و $BC = ${b}$ و $DF = ${c}$. ما محيط $\\triangle DEF$ ؟`, a + b + c, [`$AC = DF = ${c}$ والمحيط يساوي محيط $ABC$.`]); }),
    T('anglec', () => { const a = U.int(30, 70), b = U.int(30, 70); return num(`$\\triangle ABC \\cong \\triangle DEF$ و $m\\angle A = ${a}^\\circ$ و $m\\angle E = ${b}^\\circ$. ما $m\\angle F$ بالدرجات؟`, 180 - a - b, [`$m\\angle B = ${b}$ وبالتالي $m\\angle C = m\\angle F$.`]); }),
    T('stmt', () => { const S = [['$\\angle A \\cong \\angle D$', 1], ['$\\angle B \\cong \\angle E$', 1], ['$\\angle C \\cong \\angle F$', 1], ['$\\overline{AB} \\cong \\overline{DE}$', 1], ['$\\overline{BC} \\cong \\overline{EF}$', 1], ['$\\overline{AC} \\cong \\overline{DF}$', 1], ['$\\angle A \\cong \\angle E$', 0], ['$\\angle B \\cong \\angle F$', 0], ['$\\overline{AB} \\cong \\overline{EF}$', 0], ['$\\overline{BC} \\cong \\overline{DF}$', 0], ['$\\angle C \\cong \\angle D$', 0], ['$\\overline{AC} \\cong \\overline{DE}$', 0]], g = S.filter(x => x[1]), b = S.filter(x => !x[1]); return ['إذا كان $\\triangle ABC \\cong \\triangle DEF$ فأي عبارة صحيحة؟', U.pick(g)[0], U.sample(b, 3).map(x => x[0]), ['التناظر بحسب ترتيب الرؤوس.']]; }),
    T('reorder', () => { const P = [[1, 2, 0], [2, 0, 1], [0, 2, 1], [1, 0, 2], [2, 1, 0]], r = U.pick(P), r2 = U.pick(P.filter(x => x !== r)), f = (o, X) => o.map(i => X[i]).join(''), eq = (a, b) => `$\\triangle ${a} \\cong \\triangle ${b}$`; return ['$\\triangle ABC \\cong \\triangle PQR$. أي عبارة تكتب التطابق بصورة صحيحة أخرى؟', eq(f(r, 'ABC'), f(r, 'PQR')), [eq(f(r, 'ABC'), 'PQR'), eq(f(r, 'ABC'), f(r2, 'PQR')), eq('ABC', f(r, 'PQR'))], ['نبدّل ترتيب الرؤوس في الطرفين بالطريقة نفسها.']]; }),
  ], ['رؤوس المثلثين تُكتب بترتيب التناظر.', 'المحيطان متساويان.', 'الزاوية الثالثة من مجموع $180^\\circ$.'], [['$ABC \\cong DEF$، $AB = 7$، $DE$؟', '$7$.'], ['$m\\angle A = 50$ و $m\\angle E = 60$، $m\\angle F$؟', '$70$.']], ['محيط مثلث متطابق', 'زاوية مناظرة', 'عبارة تطابق صحيحة', 'إعادة ترتيب الرؤوس']);

  deepen('a3-4', [
    T('fig', figT([0, 1])),
    T('enough', enough([0, 1], [])),
    T('shared', () => { const [a, b, c, d] = U.sample(['A', 'B', 'C', 'D', 'E', 'F', 'K', 'M'], 4); return [`في الشكل المثلثان $\\triangle ${a}${b}${c}$ و $\\triangle ${d}${b}${c}$ يشتركان في الضلع $\\overline{${b}${c}}$، و $${a}${b} = ${d}${b}$ و $${a}${c} = ${d}${c}$. ما حالة تطابقهما؟`, 'SSS', ['SAS', 'ASA', 'AAS'], ['الضلع المشترك متطابق مع نفسه (الانعكاس).']]; }),
    T('solve-k', () => { const x = U.int(2, 15), c = U.int(2, 4), a = c + U.int(1, 3), b = U.int(1, 9), d = (a - c) * x + b; return num(`لإثبات تطابق مثلثين بـ SAS يلزم $${a}x + ${b} = ${c}x + ${d}$ لضلعين متناظرين. ما قيمة $x$؟`, x, ['نساوي الضلعين.']); }),
  ], ['SSS: ثلاثة أضلاع، SAS: ضلعان والمحصورة.', 'SSA لا تكفي، و AAA لا تكفي.', 'الضلع المشترك متطابق مع نفسه.'], [['ضلعان وزاوية غير محصورة؟', 'لا تكفي.'], ['ضلع مشترك وضلعان متطابقان؟', 'SSS.']], ['قراءة العلامات', 'كفاية المعطيات', 'ضلع مشترك', 'معادلة الأضلاع']);

  deepen('a3-5', [
    T('fig', figT([2, 3])),
    T('enough', enough([2, 3], [])),
    T('shared', () => { const [a, b, c, d] = U.sample(['A', 'B', 'C', 'D', 'E', 'F', 'K', 'M'], 4); return [`المثلثان $\\triangle ${a}${b}${c}$ و $\\triangle ${d}${b}${c}$ يشتركان في $\\overline{${b}${c}}$، و $\\angle ${a}${b}${c} \\cong \\angle ${d}${b}${c}$ و $\\angle ${a}${c}${b} \\cong \\angle ${d}${c}${b}$. ما حالة التطابق؟`, 'ASA', ['SSS', 'SAS', 'AAS'], ['الضلع المشترك محصور بين الزاويتين.']]; }),
    T('solve-ang', () => { const x = U.int(8, 30), c = U.int(2, 4), a = c + U.int(1, 3), b = U.int(1, 9), d = (a - c) * x + b; return num(`في إثبات التطابق بـ ASA: $m\\angle 1 = (${a}x + ${b})^\\circ$ و $m\\angle 2 = (${c}x + ${d})^\\circ$ متناظرتان. ما قيمة $x$؟`, x, ['الزاويتان المتناظرتان متطابقتان.']); }),
  ], ['ASA: الضلع بين الزاويتين، AAS: الضلع غير محصور.', 'ثلاث زوايا (AAA) لا تكفي.'], [['زاويتان وضلع غير محصور؟', 'AAS.'], ['ضلع مشترك بين زاويتين متطابقتين؟', 'ASA.']], ['قراءة العلامات', 'كفاية المعطيات', 'ضلع مشترك', 'معادلة الزوايا']);

  deepen('a3-6', [
    T('isox', () => { const x = U.int(2, 15), c = U.int(2, 4), a = c + U.int(1, 3), b = U.int(1, 9), d = (a - c) * x + b; return num(`مثلث متطابق الضلعين، زاويتا قاعدته $(${a}x + ${b})^\\circ$ و $(${c}x + ${d})^\\circ$. ما قيمة $x$؟`, x, ['زاويتا القاعدة متطابقتان.']); }),
    T('apex', () => { let x, a, b, c; do { x = U.int(5, 20); a = U.int(2, 4); b = U.int(2, 4); c = (180 - (a + 2 * b) * x) / 2; } while (!Number.isInteger(c) || c < 1); return num(`زاوية رأس مثلث متطابق الضلعين $(${a}x)^\\circ$ وزاويتا قاعدته $(${b}x + ${c})^\\circ$ لكل منهما. ما قيمة $x$؟`, x, ['مجموع الزوايا $180^\\circ$.']); }),
    T('perim', () => { const l = U.int(5, 25), b = U.int(3, 2 * l - 1); return num(`مثلث متطابق الضلعين محيطه $${2 * l + b}$ وطول ساقه $${l}$. ما طول قاعدته؟`, b, [`$${2 * l + b} - 2 \\times ${l}$.`]); }),
    T('bisbase', () => { const k = U.int(3, 40); return num(`في $\\triangle ABC$ المتطابق الضلعين ($AB = AC$)، $\\overline{AD}$ عمود من الرأس على $\\overline{BC}$ و $BC = ${2 * k}$. ما طول $BD$؟`, k, ['العمود من الرأس ينصف القاعدة.'], iso); }),
  ], ['زاويتا القاعدة متطابقتان في المتطابق الضلعين.', 'العمود من الرأس ينصف القاعدة وزاوية الرأس.', 'مجموع زوايا المثلث $180^\\circ$.'], [['رأس $50$؟ القاعدة؟', '$65$ لكل منهما.'], ['$BC = 12$، $BD$؟', '$6$.']], ['زاويتا القاعدة', 'معادلة الرأس والقاعدة', 'القاعدة بالمحيط', 'نصف القاعدة']);

  deepen('a3-7', [
    T('legc', () => { const [a, b, c] = TRI(); return num(`رؤوس مثلث $(0, 0)$ و $(${2 * a}, 0)$ و $(${a}, ${b})$. ما طول كل من الضلعين المتساويين؟`, c, [`$\\sqrt{${a}^2 + ${b}^2} = ${c}$.`]); }),
    T('midseg', () => { const [a, b, c] = TRI(); return num(`رؤوس مثلث $(0, 0)$ و $(${2 * a}, 0)$ و $(0, ${2 * b})$. ما طول القطعة الواصلة بين منتصفي الضلعين اللذين يخرجان من نقطة الأصل؟`, c, [`المنتصفان $(${a}, 0)$ و $(0, ${b})$.`, `$\\sqrt{${a}^2 + ${b}^2} = ${c}$.`]); }),
    T('areac', () => { const a = U.int(2, 12) * 2, b = U.int(2, 12); return num(`ما مساحة المثلث الذي رؤوسه $(0, 0)$ و $(${a}, 0)$ و $(0, ${b})$؟`, a * b / 2, ['نصف القاعدة في الارتفاع.']); }),
    T('place', () => { const a = U.int(2, 9), b = U.int(2, 9); return [`ضع مثلثًا متطابق الضلعين قاعدته $${2 * a}$ بحيث تقع القاعدة على محور $x$ ومنتصفها الأصل. ما إحداثيات رأسه إذا كان ارتفاعه $${b}$؟`, `$(0, ${b})$`, [`$(${a}, ${b})$`, `$(${b}, 0)$`, `$(0, ${a})$`], ['الرأس فوق منتصف القاعدة.']]; }),
  ], ['ضع أحد الرؤوس في الأصل وضلعًا على المحور.', 'استعمل قانون المسافة للأطوال والميل للتعامد.', 'المنتصف متوسط الإحداثيات.'], [['$(0,0)$ و $(6,0)$ و $(0,8)$ المساحة؟', '$24$.'], ['طول $(0,0)$ إلى $(3,4)$؟', '$5$.']], ['طول الساق', 'القطعة بين منتصفين', 'مساحة بالإحداثيات', 'وضع الشكل']);
})();
