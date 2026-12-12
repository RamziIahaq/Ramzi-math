/* تعميق ثالث ثانوي: الفصل 3 المتطابقات والمعادلات المثلثية */
(function () {
  const E = window.MathEngine, U = E.U, N = v => `$${v}$`;
  const T = (id, fn) => ({ id, make() { const [stem, correct, wrong, why] = fn(); return { stem, correct, wrong, solution: why }; } });
  const num = (stem, v, why) => [stem, N(v), U.sample(U.uniq([v + 1, v - 1, v + 2, v * 2, v + 5, v + 10, v + 3].filter(x => x !== v && x > 0)), 3).map(N), why];
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const fr = (n, d) => { const g = gcd(n, d), p = n / g, q = d / g; return q === 1 ? `$${p}$` : `$${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}$`; };
  const TRI = () => { const [a, b, c] = U.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]]); return U.pick([[a, b, c], [b, a, c]]); };
  const TRS = () => { const [a, b, c] = U.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]); return U.pick([[a, b, c], [b, a, c]]); };
  const ac = 'إذا كانت $\\theta$ حادة و';
  function deepen(id, tpls, ul, ex, names) {
    E.register(id, E.templatesOf(id).concat(tpls));
    const c = window.LESSON_CONTENT[id];
    c.sections = c.sections.concat([{ h: 'خطوات الحل', ul }]);
    c.examples = c.examples.concat(ex.map(([q, a], i) => ({ lv: i + 2, q, steps: [a] })));
    tpls.forEach((t, i) => { window.SKILLS[id + ':' + t.id] = { name: names[i], cause: 'لم تُطبَّق قاعدة الدرس على المطلوب.', tip: ul[0] }; });
  }

  deepen('b3-1', [
    T('sec', () => { const [a, b, c] = TRI(); return [`${ac} $\\cos \\theta = \\frac{${b}}{${c}}$ فما $\\sec \\theta$ ؟`, fr(c, b), [fr(b, c), fr(c, a), fr(a, c)], ['$\\sec \\theta = \\frac{1}{\\cos \\theta}$.']]; }),
    T('csc', () => { const [a, b, c] = TRI(); return [`${ac} $\\sin \\theta = \\frac{${a}}{${c}}$ فما $\\csc \\theta$ ؟`, fr(c, a), [fr(a, c), fr(c, b), fr(b, a)], ['$\\csc \\theta = \\frac{1}{\\sin \\theta}$.']]; }),
    T('cot', () => { const [a, b, c] = TRI(); return [`${ac} $\\sin \\theta = \\frac{${a}}{${c}}$ فما $\\cot \\theta$ ؟`, fr(b, a), [fr(a, b), fr(c, a), fr(a, c)], [`$\\cos \\theta = \\frac{${b}}{${c}}$ ثم $\\cot \\theta = \\frac{\\cos \\theta}{\\sin \\theta}$.`]]; }),
    T('sintan', () => { const [a, b, c] = TRI(); return [`${ac} $\\tan \\theta = \\frac{${a}}{${b}}$ فما $\\sin \\theta$ ؟`, fr(a, c), [fr(b, c), fr(a, b), fr(c, a)], [`الوتر $\\sqrt{${a}^2 + ${b}^2} = ${c}$.`]]; }),
  ], ['$\\sec = \\frac{1}{\\cos}$ و $\\csc = \\frac{1}{\\sin}$ و $\\cot = \\frac{1}{\\tan}$.', 'ارسم مثلثًا قائمًا من النسبة المعطاة.'], [['$\\sin \\theta = \\frac{3}{5}$، $\\cot \\theta$؟', '$\\frac{4}{3}$.'], ['$\\tan \\theta = \\frac{5}{12}$، $\\sin \\theta$؟', '$\\frac{5}{13}$.']], ['قاطع الزاوية', 'قاطع التمام', 'ظل التمام', 'الجيب من الظل']);

  deepen('b3-2', [
    T('expsq', () => { const k = U.int(2, 40); return num(`بسّط: $${k}[(\\sin \\theta + \\cos \\theta)^2 - 2 \\sin \\theta \\cos \\theta]$`, k, ['$\\sin^2 + \\cos^2 = 1$.']); }),
    T('conj', () => { const k = U.int(2, 40); return num(`بسّط: $${k} \\cdot \\frac{(1 - \\cos \\theta)(1 + \\cos \\theta)}{\\sin^2 \\theta}$`, k, ['البسط $= 1 - \\cos^2 \\theta = \\sin^2 \\theta$.']); }),
    T('sectan', () => { const k = U.int(2, 40); return num(`بسّط: $${k}(\\sec \\theta - \\tan \\theta)(\\sec \\theta + \\tan \\theta)$`, k, ['$\\sec^2 - \\tan^2 = 1$.']); }),
    T('tancot', () => { const k = U.int(2, 40); return num(`بسّط: $\\tan \\theta \\cot \\theta + ${k}$`, k + 1, ['$\\tan \\theta \\cot \\theta = 1$.']); }),
  ], ['حوّل إلى $\\sin$ و $\\cos$ عند التعثر.', 'استعمل فرق المربعين.', 'اختصر المتطابقات الثلاث الأساسية.'], [['$(1 - \\sin \\theta)(1 + \\sin \\theta)$؟', '$\\cos^2 \\theta$.'], ['$\\sec^2 \\theta - \\tan^2 \\theta$؟', '$1$.']], ['مربع المجموع', 'فرق المربعين', 'القاطع والظل', 'الظل وظل التمام']);

  deepen('b3-3', [
    T('sindiff', () => { const b = U.int(5, 35), a = b + U.int(5, 40); return num(`$\\sin ${a}^\\circ \\cos ${b}^\\circ - \\cos ${a}^\\circ \\sin ${b}^\\circ = \\sin x^\\circ$ حيث $x$ حادة. ما $x$؟`, a - b, ['صيغة جيب الفرق.']); }),
    T('cosdiffv', () => { const [a, b, c] = TRS(), [d, e, f] = TRS(); return [`إذا كانت $A, B$ حادتين و $\\sin A = \\frac{${a}}{${c}}$ و $\\sin B = \\frac{${d}}{${f}}$ فما $\\cos (A - B)$ ؟`, fr(b * e + a * d, c * f), [fr(b * e - a * d, c * f), fr(a * e + b * d, c * f), fr(a * d, c * f)], [`$\\cos A = \\frac{${b}}{${c}}$ و $\\cos B = \\frac{${e}}{${f}}$.`, '$\\cos (A - B) = \\cos A \\cos B + \\sin A \\sin B$.']]; }),
    T('sinsumv', () => { const [a, b, c] = TRS(), [d, e, f] = TRS(); return [`إذا كانت $A, B$ حادتين و $\\sin A = \\frac{${a}}{${c}}$ و $\\sin B = \\frac{${d}}{${f}}$ فما $\\sin (A + B)$ ؟`, fr(a * e + b * d, c * f), [fr(a * e - b * d, c * f), fr(b * e + a * d, c * f), fr(a * d, c * f)], ['$\\sin (A + B) = \\sin A \\cos B + \\cos A \\sin B$.']]; }),
    T('tansum', () => { const p = U.int(2, 6), q = U.int(2, 6); return [`إذا كان $\\tan A = \\frac{1}{${p}}$ و $\\tan B = \\frac{1}{${q}}$ فما $\\tan (A + B)$ ؟`, fr(p + q, p * q - 1), [fr(p + q, p * q + 1), fr(p * q - 1, p + q), fr(1, p + q)], ['$\\tan (A + B) = \\frac{\\tan A + \\tan B}{1 - \\tan A \\tan B}$.']]; }),
  ], ['احسب $\\cos$ من $\\sin$ للزوايا الحادة.', 'اختر صيغة المجموع أو الفرق المناسبة.', 'اختصر الكسر الناتج.'], [['$\\sin 50 \\cos 20 - \\cos 50 \\sin 20$؟', '$\\sin 30^\\circ = \\frac{1}{2}$.'], ['$\\tan A = \\frac{1}{2}$، $\\tan B = \\frac{1}{3}$؟', '$\\tan (A + B) = 1$.']], ['جيب الفرق', 'جيب تمام الفرق بقيم', 'جيب المجموع بقيم', 'ظل المجموع']);

  deepen('b3-4', [
    T('cos2b', () => { const [a, b, c] = TRI(); return [`${ac} $\\cos \\theta = \\frac{${b}}{${c}}$ فما $\\cos 2\\theta$ ؟`, fr(2 * b * b - c * c, c * c), [fr(c * c - 2 * b * b, c * c), fr(2 * b, c), fr(b * b - 2 * a * a, c * c)], ['$\\cos 2\\theta = 2\\cos^2 \\theta - 1$.']]; }),
    T('tan2', () => { const p = U.int(2, 9); return [`إذا كان $\\tan \\theta = \\frac{1}{${p}}$ فما $\\tan 2\\theta$ ؟`, fr(2 * p, p * p - 1), [fr(2, p), fr(2 * p, p * p + 1), fr(p * p - 1, 2 * p)], ['$\\tan 2\\theta = \\frac{2 \\tan \\theta}{1 - \\tan^2 \\theta}$.']]; }),
    T('sinhalf', () => { const [m, n] = U.pick([[1, 2], [1, 3], [1, 4], [3, 5], [1, 5], [2, 3]]); return [`إذا كان $\\cos \\theta = \\frac{${m}}{${n}}$ فما $\\sin^2 \\frac{\\theta}{2}$ ؟`, fr(n - m, 2 * n), U.sample(U.uniq([fr(n + m, 2 * n), fr(n - m, n), fr(m, 2 * n), fr(n + m, n), fr(m, n)].filter(x => x !== fr(n - m, 2 * n))), 3), ['$\\sin^2 \\frac{\\theta}{2} = \\frac{1 - \\cos \\theta}{2}$.']]; }),
    T('dbl', () => { const x = U.int(5, 44); return num(`$\\cos^2 ${x}^\\circ - \\sin^2 ${x}^\\circ = \\cos y^\\circ$. ما $y$؟`, 2 * x, ['$\\cos 2x = \\cos^2 x - \\sin^2 x$.']); }),
  ], ['اختر صيغة $\\cos 2\\theta$ المناسبة لما هو معطى.', '$\\tan 2\\theta = \\frac{2 \\tan \\theta}{1 - \\tan^2 \\theta}$.', 'نصف الزاوية: $\\sin^2 \\frac{\\theta}{2} = \\frac{1 - \\cos \\theta}{2}$.'], [['$\\cos \\theta = \\frac{3}{5}$، $\\cos 2\\theta$؟', '$-\\frac{7}{25}$.'], ['$\\tan \\theta = \\frac{1}{2}$، $\\tan 2\\theta$؟', '$\\frac{4}{3}$.']], ['جيب تمام الضعف بقيمة', 'ظل الضعف', 'نصف الزاوية', 'تحديد ضعف الزاوية']);

  const SOL = [['\\sin x = 1', 1], ['\\cos x = -1', 1], ['\\sin x = \\frac{1}{2}', 2], ['\\tan x = 1', 2], ['\\cos x = \\frac{1}{2}', 2], ['\\sin x = \\frac{3}{2}', 0], ['\\cos x = 0', 2], ['\\sin x = 0', 2], ['\\sin x = -1', 1], ['\\cos x = 2', 0]];
  const AN = [['\\sin x = \\frac{1}{2}', 30], ['\\cos x = \\frac{1}{2}', 60], ['\\tan x = 1', 45], ['\\sin x = \\frac{\\sqrt{3}}{2}', 60], ['\\cos x = \\frac{\\sqrt{3}}{2}', 30], ['\\tan x = \\sqrt{3}', 60], ['\\sin x = \\frac{\\sqrt{2}}{2}', 45]];
  deepen('b3-5', [
    T('count', () => { const [e, n] = U.pick(SOL); return [`كم حلًا للمعادلة $${e}$ في الفترة $[0^\\circ, 360^\\circ)$ ؟`, N(n), [0, 1, 2, 3, 4].filter(v => v !== n).slice(0, 3).map(N), ['نحدد الزوايا في الدورة الواحدة.']]; }),
    T('small', () => { const [e, a] = U.pick(AN); const w = [30, 45, 60, 90, 15].filter(v => v !== a).slice(0, 3); return [`ما أصغر حل موجب للمعادلة $${e}$ بالدرجات؟`, `$${a}^\\circ$`, w.map(v => `$${v}^\\circ$`), ['من قيم الزوايا الخاصة.']]; }),
    T('coskx', () => { const k = U.pick([2, 3, 4, 5, 6, 10, 12, 15, 20, 30]); return num(`ما أصغر حل موجب بالدرجات للمعادلة $\\cos ${k}x = \\frac{1}{2}$ ؟`, 60 / k, [`$${k}x = 60^\\circ$.`]); }),
    T('sinkx', () => { const k = U.pick([2, 3, 5, 6, 10, 15, 30]); return num(`ما أصغر حل موجب بالدرجات للمعادلة $\\sin ${k}x = \\frac{1}{2}$ ؟`, 30 / k, [`$${k}x = 30^\\circ$.`]); }),
  ], ['اعزل الدالة المثلثية أولًا.', 'اجمع حلول الربع الأول والربع الذي يشاركه الإشارة.', 'للمضاعف $kx$: قسّم الزاوية على $k$.'], [['$\\sin x = \\frac{1}{2}$ في $[0, 360)$؟', '$30^\\circ$ و $150^\\circ$.'], ['$\\cos 2x = \\frac{1}{2}$ أصغر موجب؟', '$30^\\circ$.']], ['عدد الحلول', 'أصغر حل', 'ضعف الزاوية بجيب التمام', 'ضعف الزاوية بالجيب']);
})();
