/* رسومات توضيحية لأسئلة الهندسة (أولى ثانوي) — ليست بمقياس رسم */
(function () {
  const E = window.MathEngine;
  const svg = b => `<svg viewBox="0 0 300 170" direction="ltr" style="width:min(100%,320px)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">${b}</svg>`;
  const T = (x, y, s) => `<text x="${x}" y="${y}" fill="currentColor" stroke="none" font-size="15" text-anchor="middle">${s}</text>`;
  const P = d => `<path d="${d}"/>`, dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3.5" fill="currentColor"/>`;
  const dash = d => `<path d="${d}" stroke-dasharray="5 5"/>`;
  const tri = (n = ['A', 'B', 'C']) => P('M150 25L50 140H250Z') + T(150, 18, n[0]) + T(36, 150, n[1]) + T(264, 150, n[2]);
  const iso = tri() + P('M92 77l14 10M208 77l-14 10');
  const equi = iso + P('M150 132v16');
  const two = P('M70 35L20 135H130Z M220 35L170 135H280Z') + ['A', 'B', 'C'].map((c, i) => T([70, 12, 138][i], [26, 152, 152][i], c)).join('') + ['D', 'E', 'F'].map((c, i) => T([220, 162, 288][i], [26, 152, 152][i], c)).join('');
  const cross = par => P('M25 55H275M25 120H275M90 160L205 12') + (par ? P('M235 49l9 6l-9 6M235 114l9 6l-9 6') : '')
    + [[153, 47], [196, 47], [143, 72], [173, 72], [102, 112], [146, 112], [92, 138], [122, 138]].map((p, i) => T(p[0], p[1], i + 1)).join('');
  const seg = m => P('M30 90H270') + dot(30, 90) + dot(270, 90) + dot(m ? 150 : 120, 90) + T(30, 120, 'A') + T(m ? 150 : 120, 120, m ? 'M' : 'B') + T(270, 120, m ? 'B' : 'C') + (m ? P('M90 82v16M210 82v16') : '');
  const F = {
    linear: P('M25 130H275M150 130L210 30') + T(120, 112, '1') + T(195, 115, '2'),
    right: P('M70 20V140H260M70 140L210 35M70 122h18v18') + T(95, 70, '1') + T(150, 120, '2'),
    vert: P('M50 25L250 145M250 25L50 145') + T(90, 90, '1') + T(210, 90, '2'),
    perp: P('M50 135H250M150 20V150M150 120h15v15M95 128v14M205 128v14') + dash('M150 45L50 135M150 45L250 135') + dot(150, 45) + T(165, 42, 'P') + T(40, 155, 'A') + T(260, 155, 'B'),
    bis: P('M40 90L260 20M40 90L260 160') + dash('M40 90H270') + dot(170, 90) + dash('M170 90L158 52M170 90L158 128'),
    median: tri() + P('M150 25V140') + dot(150, 102) + T(166, 104, 'G') + T(150, 160, 'D'),
    ext: P('M150 25L60 135H280M150 25L210 135'),
    point: P('M25 130H275M150 130h14v-14h-14') + dash('M150 45V130') + dot(150, 45) + T(165, 42, 'P'),
    lines: P('M85 15V155M215 15V155') + dash('M85 85H215') + P('M85 85h13v-13h-13'),
    right3: P('M60 140H250L60 30Z M60 124h16v16') + T(45, 160, '(0,0)'),
    coord: P('M20 140H280M60 160V15') + P('M60 140L150 35L240 140') + dot(60, 140) + dot(240, 140),
  };
  const MAP = {
    'a1-5': { mid: seg(1), half: seg(1) }, 'a1-7': { sum: seg(0), part: seg(0), solve: seg(0) },
    'a1-8': { supp: F.linear, comp: F.right, vert: F.vert },
    'a2-1': { pair: cross(0), linear: F.linear }, 'a2-2': { corr: cross(1), cons: cross(1), solve: cross(1), solve2: cross(1) },
    'a2-3': { eq: cross(0), sup: cross(0), need: cross(0), why: cross(0) }, 'a2-6': { point: F.point, parallel: F.lines },
    'a3-1': { equi: equi, per: iso }, 'a3-2': { third: tri(), ext: F.ext, ratio: tri() },
    'a3-3': { side: two, solve: two, corr: two }, 'a3-4': { side: two, angle: two }, 'a3-5': { side: two, angle: two },
    'a3-6': { base: iso, vertex: iso, equi: equi }, 'a3-7': { len: F.right3, apex: F.coord },
    'a4-1': { perp: F.perp, bis: F.bis }, 'a4-2': { two: F.median, one: F.median, whole: F.median },
    'a4-3': { ext: F.ext, long: tri(), big: tri() }, 'a4-5': { max: tri(), min: tri(), count: tri() }, 'a4-6': { sas: two, lim: two },
  };
  Object.entries(MAP).forEach(([l, m]) => E.templatesOf(l).forEach(t => {
    if (!m[t.id]) return;
    const make = t.make; t.make = function () { const q = make.apply(this, arguments); q.figure = svg(m[t.id]); return q; };
  }));
})();
