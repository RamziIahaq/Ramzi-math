/* =====================================================================
   lessons/2-1.js — مولّد أسئلة الدرس 2-1: مقدمة في المصفوفات
   ---------------------------------------------------------------------
   يغطي: رتبة المصفوفة، العنصر ومكانه (a_ij)، عدد العناصر، أنواع المصفوفات
   (صف، عمود، مربعة، صفرية)، تنظيم البيانات في مصفوفة، والمصفوفات المتساوية.
   ===================================================================== */
(function () {
  const E = window.MathEngine, U = E.U, M = U.mat;
  const ord = (r, c) => `${r} \\times ${c}`;

  /* مصفوفة عناصرها مختلفة (حتى لا يلتبس مكان العنصر) */
  function distinctMat(r, c, lo, hi) {
    const pool = []; for (let v = lo; v <= hi; v++) pool.push(v);
    const s = U.sample(pool, r * c);
    return Array.from({ length: r }, (_, i) => s.slice(i * c, i * c + c));
  }

  const TRUE_ST = [
    ['رتبة المصفوفة تُكتب على الصورة (عدد الصفوف) × (عدد الأعمدة).', 'هذا هو تعريف رتبة المصفوفة.'],
    ['المصفوفة المربعة عدد صفوفها يساوي عدد أعمدتها.', 'مثل المصفوفة التي رتبتها $3 \\times 3$.'],
    ['المصفوفة التي رتبتها $1 \\times 4$ هي مصفوفة صف.', 'لأن لها صفًا واحدًا فقط.'],
    ['المصفوفة التي رتبتها $3 \\times 1$ هي مصفوفة عمود.', 'لأن لها عمودًا واحدًا فقط.'],
    ['جميع عناصر المصفوفة الصفرية تساوي صفرًا.', 'هذا هو تعريف المصفوفة الصفرية.'],
    ['تتساوى مصفوفتان إذا تساوت رتبتاهما وتساوت عناصرهما المتناظرة.', 'يلزم الشرطان معًا.'],
    ['العنصر $a_{23}$ يقع في الصف الثاني والعمود الثالث.', 'الرمز $a_{ij}$ يعني الصف $i$ والعمود $j$.'],
    ['عدد عناصر مصفوفة رتبتها $2 \\times 5$ يساوي $10$.', 'عدد العناصر = $2 \\times 5 = 10$.'],
  ];
  const FALSE_ST = [
    ['المصفوفة التي لها صفان وثلاثة أعمدة رتبتها $3 \\times 2$.', 'رتبتها $2 \\times 3$ لأن عدد الصفوف يُكتب أولًا.'],
    ['العنصر $a_{23}$ يقع في الصف الثالث والعمود الثاني.', 'يقع في الصف الثاني والعمود الثالث.'],
    ['المصفوفة التي رتبتها $1 \\times 4$ هي مصفوفة عمود.', 'هي مصفوفة صف لأن لها صفًا واحدًا.'],
    ['كل مصفوفة مربعة هي مصفوفة صفرية.', 'المربعة قد تحتوي عناصر غير صفرية.'],
    ['عدد عناصر مصفوفة رتبتها $2 \\times 5$ يساوي $7$.', 'عدد العناصر يساوي حاصل الضرب $2 \\times 5 = 10$ وليس المجموع.'],
    ['تتساوى المصفوفتان $\\begin{bmatrix} 1 & 2 \\end{bmatrix}$ و $\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}$.', 'رتبتاهما مختلفتان ($1 \\times 2$ و $2 \\times 1$) فلا تتساويان.'],
    ['المصفوفة الصفرية تحتوي عنصرًا واحدًا على الأقل لا يساوي صفرًا.', 'كل عناصر المصفوفة الصفرية أصفار.'],
    ['يمكن أن تتساوى مصفوفتان رتبتاهما مختلفتان.', 'تساوي المصفوفتين يتطلب تساوي الرتبتين أولًا.'],
  ];

  E.register('2-1', [

    /* 1) رتبة المصفوفة من شكلها */
    {
      id: 'order', make() {
        let r, c; do { r = U.int(1, 4); c = U.int(1, 4); } while (r * c < 2);
        const A = U.matRand(r, c, -9, 9);
        const cands = [ord(c, r), ord(r, r), ord(c, c), `${r * c} \\times 1`, `1 \\times ${r * c}`, ord(r, c + 1), ord(r + 1, c)];
        const wrong = U.uniq(cands.filter(t => t !== ord(r, c))).map(t => `$${t}$`);
        return {
          stem: `ما رتبة المصفوفة $A = ${M(A)}$ ؟`,
          correct: `$${ord(r, c)}$`, wrong,
          solution: [`رتبة المصفوفة = عدد الصفوف $\\times$ عدد الأعمدة.`, `عدد الصفوف $${r}$ وعدد الأعمدة $${c}$.`, `إذن الرتبة $${ord(r, c)}$.`],
          verify: () => A.length === r && A.every(row => row.length === c),
        };
      },
    },

    /* 2) قيمة عنصر a_ij */
    {
      id: 'element', make() {
        const r = U.int(2, 4), c = U.int(2, 4), A = distinctMat(r, c, -9, 9), i = U.int(1, r), j = U.int(1, c);
        const flat = A.reduce((s, row) => s.concat(row), []), v = flat[(i - 1) * c + (j - 1)];
        const cands = [];
        if (j <= r && i <= c) cands.push(A[j - 1][i - 1]);
        if (j < c) cands.push(A[i - 1][j]);
        if (i < r) cands.push(A[i][j - 1]);
        if (j > 1) cands.push(A[i - 1][j - 2]);
        if (i > 1) cands.push(A[i - 2][j - 1]);
        cands.push(-v);
        const wrong = U.uniq(cands.concat(U.sample(flat, 4)).filter(x => x !== v)).map(String);
        return {
          stem: `في المصفوفة $A = ${M(A)}$ ما قيمة العنصر $a_{${i}${j}}$ ؟`,
          correct: `${v}`, wrong,
          solution: [`الرمز $a_{${i}${j}}$ يعني العنصر الواقع في الصف $${i}$ والعمود $${j}$.`, `نعدّ $${i}$ من الصفوف من الأعلى، ثم $${j}$ من الأعمدة من اليسار.`, `إذن $a_{${i}${j}} = ${v}$.`],
          verify: () => flat[(i - 1) * c + (j - 1)] === A[i - 1][j - 1],
        };
      },
    },

    /* 3) مكان عنصر معطى */
    {
      id: 'locate', make() {
        const r = U.int(2, 4), c = U.int(2, 4), A = distinctMat(r, c, -9, 9), i = U.int(1, r), j = U.int(1, c), v = A[i - 1][j - 1];
        const t = (a, b) => `الصف ${a}، العمود ${b}`;
        const cands = [[j, i], [i, j % c + 1], [i % r + 1, j], [i % r + 1, j % c + 1]];
        const wrong = U.uniq(cands.filter(p => !(p[0] === i && p[1] === j)).map(p => t(p[0], p[1])));
        return {
          stem: `في المصفوفة $A = ${M(A)}$ أين يقع العنصر $${v}$ ؟`,
          correct: t(i, j), wrong,
          solution: [`نبحث عن العنصر $${v}$ داخل المصفوفة: يقع في الصف رقم $${i}$ (نعدّ من الأعلى).`, `ويقع في العمود رقم $${j}$ (نعدّ من اليسار).`, `إذن هو العنصر $a_{${i}${j}}$.`],
          verify: () => A[i - 1][j - 1] === v && A.flat().indexOf(v) === (i - 1) * c + (j - 1),
        };
      },
    },

    /* 4) عدد عناصر المصفوفة */
    {
      id: 'count', make() {
        const m = U.int(2, 5), n = U.int(2, 5), asWords = U.pick([true, false]);
        const wrong = U.uniq([m + n, m * n + m, m * n - n, m * n + 1, (m + 1) * n, m * (n + 1), 2 * (m + n)].filter(x => x !== m * n)).map(String);
        return {
          stem: asWords ? `مصفوفة لها $${m}$ من الصفوف و $${n}$ من الأعمدة. كم عدد عناصرها؟` : `ما عدد عناصر المصفوفة التي رتبتها $${ord(m, n)}$ ؟`,
          correct: `${m * n}`, wrong,
          solution: [`في كل صف يوجد $${n}$ عناصر، وعدد الصفوف $${m}$.`, `عدد العناصر $= ${m} \\times ${n} = ${m * n}$ (حاصل ضرب الصفوف في الأعمدة وليس مجموعهما).`],
          verify: () => { let k = 0; for (let a = 0; a < m; a++) for (let b = 0; b < n; b++) k++; return k === m * n; },
        };
      },
    },

    /* 5) نوع المصفوفة */
    {
      id: 'type', make() {
        const names = { row: 'مصفوفة صف', col: 'مصفوفة عمود', sq: 'مصفوفة مربعة', zero: 'مصفوفة صفرية' };
        const kind = U.pick(['row', 'col', 'sq', 'zero']);
        let A, why;
        const nzMat = (r, c) => Array.from({ length: r }, () => Array.from({ length: c }, () => U.nz(-9, 9)));
        if (kind === 'row') { const c = U.int(2, 4); A = nzMat(1, c); why = `للمصفوفة صف واحد فقط (رتبتها $${ord(1, c)}$) فهي مصفوفة صف.`; }
        else if (kind === 'col') { const r = U.int(2, 4); A = nzMat(r, 1); why = `للمصفوفة عمود واحد فقط (رتبتها $${ord(r, 1)}$) فهي مصفوفة عمود.`; }
        else if (kind === 'sq') { const n = U.int(2, 3); A = nzMat(n, n); why = `عدد الصفوف يساوي عدد الأعمدة ($${n}$) فهي مصفوفة مربعة.`; }
        else { const [r, c] = U.pick([[2, 3], [3, 2], [2, 4], [4, 2], [3, 4]]); A = Array.from({ length: r }, () => Array(c).fill(0)); why = `جميع عناصرها أصفار فهي مصفوفة صفرية.`; }
        return {
          stem: `ما نوع المصفوفة $${M(A)}$ ؟`,
          correct: names[kind], wrong: Object.keys(names).filter(k => k !== kind).map(k => names[k]),
          solution: [`ننظر إلى رتبة المصفوفة وإلى عناصرها.`, why],
          verify: () => kind === 'row' ? A.length === 1 && A[0].length > 1 : kind === 'col' ? A[0].length === 1 && A.length > 1 : kind === 'sq' ? A.length === A[0].length && A.length > 1 : A.every(row => row.every(v => v === 0)) && A.length !== A[0].length,
        };
      },
    },

    /* 6) تنظيم بيانات في مصفوفة: رتبتها */
    {
      id: 'word-order', make() {
        const m = U.int(2, 5), n = U.int(2, 5), flip = U.pick([true, false]);
        const r = flip ? n : m, c = flip ? m : n;
        const rowsAre = flip ? 'الفروع' : 'المنتجات', colsAre = flip ? 'المنتجات' : 'الفروع';
        const wrong = U.uniq([ord(c, r), ord(r, r), ord(c, c), `${m + n} \\times 1`, ord(r + 1, c)].filter(t => t !== ord(r, c))).map(t => `$${t}$`);
        return {
          stem: `يبيع متجر منتجات عددها $${m}$ في فروع عددها $${n}$. نُظّمت المبيعات في مصفوفة تمثل صفوفها ${rowsAre} وتمثل أعمدتها ${colsAre}. ما رتبة المصفوفة؟`,
          correct: `$${ord(r, c)}$`, wrong,
          solution: [`عدد الصفوف = عدد ${rowsAre} $= ${r}$.`, `عدد الأعمدة = عدد ${colsAre} $= ${c}$.`, `الرتبة $${ord(r, c)}$ (الصفوف أولًا ثم الأعمدة).`],
          verify: () => (flip ? n : m) === r && (flip ? m : n) === c,
        };
      },
    },

    /* 7) مصفوفتان متساويتان: إيجاد مجهول */
    {
      id: 'equal-find', make() {
        const x = U.nz(-6, 6), y = U.nz(-6, 6), a1 = U.pick([1, 2, 3, -1, -2]), b1 = U.int(-5, 5), a2 = U.pick([1, 2, 3, -1, -2]), b2 = U.int(-5, 5);
        const p = U.int(-9, 9), q = U.int(-9, 9), swap = U.pick([true, false]), ask = U.pick(['x', 'y']);
        const ex = U.lin(a1, b1, 'x'), ey = U.lin(a2, b2, 'y'), vx = a1 * x + b1, vy = a2 * y + b2;
        const A = swap ? [[p, ex], [ey, q]] : [[ex, p], [q, ey]], B = swap ? [[p, vx], [vy, q]] : [[vx, p], [q, vy]];
        const val = ask === 'x' ? x : y, a = ask === 'x' ? a1 : a2, b = ask === 'x' ? b1 : b2, v = ask === 'x' ? vx : vy;
        const cands = U.near(val, [x + y, (v + b) / a, (v - b) * a, ask === 'x' ? y : x]).filter(Number.isInteger);
        return {
          stem: `إذا كانت $${M(A)} = ${M(B)}$ فأوجد قيمة $${ask}$.`,
          correct: `${val}`, wrong: cands.map(String),
          solution: [`المصفوفتان متساويتان، فالعناصر المتناظرة متساوية.`, `من العنصرين المتناظرين الحاويين على $${ask}$: $${ask === 'x' ? ex : ey} = ${v}$.`, `$${U.expr([[a, ask]])} = ${v - b}$ ، إذن $${ask} = ${val}$.`],
          verify: () => a1 * x + b1 === vx && a2 * y + b2 === vy && (ask === 'x' ? a1 * val + b1 === vx : a2 * val + b2 === vy),
        };
      },
    },

    /* 8) مصفوفتان متساويتان: نظام من معادلتين */
    {
      id: 'equal-pair', make() {
        const x = U.nz(-6, 6), y = U.nz(-6, 6), p = U.int(-9, 9), q = U.int(-9, 9);
        const A = [['x + y', p], [q, 'x - y']], B = [[x + y, p], [q, x - y]];
        const cands = [[y, x], [-x, y], [x, -y], [x + y, x - y], [x + 1, y], [x, y + 1], [x - y, x + y]]
          .filter(c => !(c[0] === x && c[1] === y)).map(c => `$x = ${c[0]},\\ y = ${c[1]}$`);
        return {
          stem: `إذا كانت $${M(A)} = ${M(B)}$ فأوجد قيمتي $x$ و $y$.`,
          correct: `$x = ${x},\\ y = ${y}$`, wrong: U.uniq(cands),
          solution: [`العناصر المتناظرة متساوية، فنحصل على: $x + y = ${x + y}$ و $x - y = ${x - y}$.`, `بجمع المعادلتين: $2x = ${2 * x}$ ، إذن $x = ${x}$.`, `نعوّض في $x + y = ${x + y}$ فنجد $y = ${y}$.`],
          verify: () => x + y === B[0][0] && x - y === B[1][1],
        };
      },
    },

    /* 9) عبارة صحيحة */
    { id: 'true-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, true); } },

    /* 10) عبارة خاطئة */
    { id: 'false-statement', make() { return E.statementQ(TRUE_ST, FALSE_ST, false); } },
  ]);
})();
