/* =====================================================================
   graph.js — الرسوم البيانية (SVG) وجداول الأشكال
   ---------------------------------------------------------------------
   وظيفة هذا الملف: يرسم المستوى الإحداثي، المستقيمات، التظليل،
   المنحنيات، النقاط، وخط الأعداد. المولّدات تستدعيه لعمل أسئلة مصورة.
   لا علاقة له بالواجهة أو قاعدة البيانات.
   ===================================================================== */
(function () {
  'use strict';
  const root = (typeof window !== 'undefined') ? window : globalThis;
  const G = {};
  let uid = 0;                       // رقم فريد لكل رسم حتى لا تتعارض معرّفات clipPath

  const COL = { grid: '#e8e6e0', axis: '#555', line: '#1f5fbf', shade: 'rgba(58,107,15,0.28)',
                curve: '#1f5fbf', point: '#c0392b', text: '#444' };

  /* ---------- هندسة: قص مضلع بنصف مستوى ----------
     نحتفظ بالنقاط التي تحقق  a·x + b·y  (op)  c
     نستخدمها لحساب منطقة حل نظام متباينات خطية. */
  G.clip = function (poly, a, b, c, op) {
    const sgn = (op === '<=' || op === '<') ? -1 : 1;
    const f = p => sgn * (a * p[0] + b * p[1] - c);
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const P = poly[i], Q = poly[(i + 1) % poly.length];
      const fp = f(P), fq = f(Q);
      if (fp >= 0) out.push(P);
      if ((fp >= 0) !== (fq >= 0)) {
        const t = fp / (fp - fq);
        out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]);
      }
    }
    return dedupe(out);
  };
  function dedupe(poly) {
    const out = [];
    for (const p of poly) {
      const q = out[out.length - 1];
      if (!q || Math.abs(q[0] - p[0]) > 1e-9 || Math.abs(q[1] - p[1]) > 1e-9) out.push(p);
    }
    if (out.length > 1) {
      const a = out[0], b = out[out.length - 1];
      if (Math.abs(a[0] - b[0]) < 1e-9 && Math.abs(a[1] - b[1]) < 1e-9) out.pop();
    }
    return out;
  }

  /* منطقة حل مجموعة قيود داخل مربع الرسم */
  G.region = function (cons, box) {
    let poly = [[box.xmin, box.ymin], [box.xmax, box.ymin], [box.xmax, box.ymax], [box.xmin, box.ymax]];
    for (const c of cons) poly = G.clip(poly, c.a, c.b, c.c, c.op);
    return poly;
  };

  /* هل النقطة (x,y) تحقق القيد؟ (يراعي < و ≤) */
  G.holds = function (c, x, y) {
    const v = c.a * x + c.b * y, e = 1e-9;
    switch (c.op) {
      case '<=': return v <= c.c + e;
      case '>=': return v >= c.c - e;
      case '<':  return v < c.c - e;
      case '>':  return v > c.c + e;
    }
    return false;
  };
  G.holdsAll = (cons, x, y) => cons.every(c => G.holds(c, x, y));

  /* مساحة مضلع (للتحقق من أن المنطقة ليست فارغة) */
  G.area = function (poly) {
    let s = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      s += p[0] * q[1] - q[0] * p[1];
    }
    return Math.abs(s) / 2;
  };

  /* ---------- رسم المستوى الإحداثي ----------
     o = { xmin,xmax,ymin,ymax, step, shade:[poly...], lines:[{a,b,c,dashed}],
           curves:[[[x,y],...]], segments:[{x1,y1,x2,y2,dashed}], points:[{x,y,open,label}] } */
  G.plot = function (o) {
    const Wd = o.w || 320, Ht = o.h || 320, pad = 24;
    const { xmin, xmax, ymin, ymax } = o;
    const step = o.step || 1;
    const sx = x => pad + (x - xmin) / (xmax - xmin) * (Wd - 2 * pad);
    const sy = y => Ht - pad - (y - ymin) / (ymax - ymin) * (Ht - 2 * pad);
    const id = 'cp' + (++uid);
    const f2 = v => Math.round(v * 100) / 100;
    let s = `<svg class="plot" viewBox="0 0 ${Wd} ${Ht}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label || 'رسم بياني'}">`;
    s += `<defs><clipPath id="${id}"><rect x="${pad}" y="${pad}" width="${Wd - 2 * pad}" height="${Ht - 2 * pad}"/></clipPath></defs>`;
    s += `<rect x="0" y="0" width="${Wd}" height="${Ht}" fill="#fff"/>`;

    // الشبكة
    for (let x = Math.ceil(xmin / step) * step; x <= xmax + 1e-9; x += step)
      s += `<line x1="${f2(sx(x))}" y1="${pad}" x2="${f2(sx(x))}" y2="${Ht - pad}" stroke="${COL.grid}" stroke-width="1"/>`;
    for (let y = Math.ceil(ymin / step) * step; y <= ymax + 1e-9; y += step)
      s += `<line x1="${pad}" y1="${f2(sy(y))}" x2="${Wd - pad}" y2="${f2(sy(y))}" stroke="${COL.grid}" stroke-width="1"/>`;

    // التظليل
    s += `<g clip-path="url(#${id})">`;
    for (const poly of (o.shade || [])) {
      if (poly.length < 3) continue;
      s += `<polygon points="${poly.map(p => f2(sx(p[0])) + ',' + f2(sy(p[1]))).join(' ')}" fill="${COL.shade}"/>`;
    }
    s += `</g>`;

    // المحوران
    const ax = Math.min(Math.max(0, xmin), xmax), ay = Math.min(Math.max(0, ymin), ymax);
    s += `<line x1="${pad}" y1="${f2(sy(ay))}" x2="${Wd - pad}" y2="${f2(sy(ay))}" stroke="${COL.axis}" stroke-width="1.6"/>`;
    s += `<line x1="${f2(sx(ax))}" y1="${pad}" x2="${f2(sx(ax))}" y2="${Ht - pad}" stroke="${COL.axis}" stroke-width="1.6"/>`;
    s += `<text x="${Wd - pad + 2}" y="${f2(sy(ay)) - 5}" font-size="12" fill="${COL.text}" font-style="italic">x</text>`;
    s += `<text x="${f2(sx(ax)) + 5}" y="${pad - 6}" font-size="12" fill="${COL.text}" font-style="italic">y</text>`;
    // الأرقام على المحورين
    const tstep = o.labelStep || step;
    for (let x = Math.ceil(xmin / tstep) * tstep; x <= xmax + 1e-9; x += tstep) {
      if (Math.abs(x) < 1e-9) continue;
      s += `<text x="${f2(sx(x))}" y="${Math.min(f2(sy(ay)) + 13, Ht - 6)}" font-size="10" text-anchor="middle" fill="${COL.text}">${x}</text>`;
    }
    for (let y = Math.ceil(ymin / tstep) * tstep; y <= ymax + 1e-9; y += tstep) {
      if (Math.abs(y) < 1e-9) continue;
      s += `<text x="${Math.max(f2(sx(ax)) - 4, 12)}" y="${f2(sy(y)) + 3.5}" font-size="10" text-anchor="end" fill="${COL.text}">${y}</text>`;
    }

    // المستقيمات والمنحنيات والقطع
    s += `<g clip-path="url(#${id})">`;
    for (const L of (o.lines || [])) {
      let p1, p2;
      if (Math.abs(L.b) > 1e-12) { p1 = [xmin - 1, (L.c - L.a * (xmin - 1)) / L.b]; p2 = [xmax + 1, (L.c - L.a * (xmax + 1)) / L.b]; }
      else { p1 = [L.c / L.a, ymin - 1]; p2 = [L.c / L.a, ymax + 1]; }
      s += `<line x1="${f2(sx(p1[0]))}" y1="${f2(sy(p1[1]))}" x2="${f2(sx(p2[0]))}" y2="${f2(sy(p2[1]))}" stroke="${L.color || COL.line}" stroke-width="2.4"${L.dashed ? ' stroke-dasharray="7 5"' : ''} stroke-linecap="round"/>`;
    }
    for (const C of (o.curves || [])) {
      s += `<polyline fill="none" stroke="${COL.curve}" stroke-width="2.4" stroke-linejoin="round" points="${C.map(p => f2(sx(p[0])) + ',' + f2(sy(p[1]))).join(' ')}"/>`;
    }
    for (const g of (o.segments || [])) {
      s += `<line x1="${f2(sx(g.x1))}" y1="${f2(sy(g.y1))}" x2="${f2(sx(g.x2))}" y2="${f2(sy(g.y2))}" stroke="${COL.curve}" stroke-width="2.4"${g.dashed ? ' stroke-dasharray="6 4"' : ''}/>`;
    }
    s += `</g>`;

    // النقاط
    for (const p of (o.points || [])) {
      s += `<circle cx="${f2(sx(p.x))}" cy="${f2(sy(p.y))}" r="${p.r || 4.2}" fill="${p.open ? '#fff' : (p.color || COL.point)}" stroke="${p.color || COL.point}" stroke-width="2"/>`;
      if (p.label) s += `<text x="${f2(sx(p.x)) + 7}" y="${f2(sy(p.y)) - 7}" font-size="12" fill="#222">${p.label}</text>`;
    }
    s += `</svg>`;
    return s;
  };

  /* منحنى دالة y=f(x) على مجال [x0,x1] */
  G.fnPts = function (f, x0, x1, n) {
    const pts = []; n = n || 120;
    for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; pts.push([x, f(x)]); }
    return pts;
  };

  /* ---------- خط الأعداد ----------
     segs: [{from, to, fromOpen, toOpen}] — استخدم -Infinity / Infinity للأشعة */
  G.numberLine = function (o) {
    const Wd = 340, Ht = 86, pad = 22, y0 = 48;
    const { min, max } = o;
    const sx = x => pad + (x - min) / (max - min) * (Wd - 2 * pad);
    const col = '#3a6b0f';
    let s = `<svg class="plot nline" viewBox="0 0 ${Wd} ${Ht}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="خط الأعداد"><rect width="${Wd}" height="${Ht}" fill="#fff"/>`;
    s += `<line x1="${pad - 8}" y1="${y0}" x2="${Wd - pad + 8}" y2="${y0}" stroke="#555" stroke-width="1.6"/>`;
    for (let x = min; x <= max; x++) {
      s += `<line x1="${sx(x)}" y1="${y0 - 5}" x2="${sx(x)}" y2="${y0 + 5}" stroke="#555"/>`;
      s += `<text x="${sx(x)}" y="${y0 + 20}" font-size="11" text-anchor="middle" fill="#444">${x}</text>`;
    }
    for (const g of o.segs) {
      const a = g.from === -Infinity ? pad - 8 : sx(g.from);
      const b = g.to === Infinity ? Wd - pad + 8 : sx(g.to);
      s += `<line x1="${a}" y1="${y0}" x2="${b}" y2="${y0}" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
      if (g.from !== -Infinity) s += `<circle cx="${a}" cy="${y0}" r="5.5" fill="${g.fromOpen ? '#fff' : col}" stroke="${col}" stroke-width="2.4"/>`;
      if (g.to !== Infinity) s += `<circle cx="${b}" cy="${y0}" r="5.5" fill="${g.toOpen ? '#fff' : col}" stroke="${col}" stroke-width="2.4"/>`;
    }
    return s + `</svg>`;
  };

  /* ---------- جدول (HTML) ----------
     rows: [['x', 1,2,3], ['y', 4,5,6]]   الخلية الأولى في كل صف عنوان.
     opts.head = true  → الصف الأول أيضًا صف عناوين (جدول بيانات بعناوين). */
  G.table = function (rows, opts) {
    opts = opts || {};
    const fmt = c => typeof c === 'number' ? String(c).replace('-', '−') : c;
    let h = '<table class="vtable"><tbody>';
    rows.forEach((r, ri) => {
      h += '<tr>' + r.map((c, i) => (i === 0 || (opts.head && ri === 0)) ? `<th>${fmt(c)}</th>` : `<td>${fmt(c)}</td>`).join('') + '</tr>';
    });
    return h + '</tbody></table>';
  };

  /* ---------- هندسة مساعدة ---------- */
  // هل النقطة داخل المضلع؟ (للنقاط غير الواقعة على الحدود)
  G.inPoly = function (poly, x, y) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  };

  // هل النقطة تحقق القيد بشرط غير صارم؟ (لحساب الرؤوس)
  function holdsLoose(c, x, y) {
    const v = c.a * x + c.b * y, e = 1e-9;
    return (c.op === '<=' || c.op === '<') ? v <= c.c + e : v >= c.c - e;
  }

  // نقطة تقاطع مستقيمين a1x+b1y=c1 و a2x+b2y=c2 (أو null إذا متوازيان)
  G.intersect = function (L1, L2) {
    const d = L1.a * L2.b - L2.a * L1.b;
    if (Math.abs(d) < 1e-12) return null;
    return [(L1.c * L2.b - L2.c * L1.b) / d, (L1.a * L2.c - L2.a * L1.c) / d];
  };

  // رؤوس منطقة حل نظام متباينات: كل تقاطع بين مستقيمين حدوديين يحقق كل القيود
  G.vertices = function (cons) {
    const pts = [];
    for (let i = 0; i < cons.length; i++) for (let j = i + 1; j < cons.length; j++) {
      const p = G.intersect(cons[i], cons[j]);
      if (!p) continue;
      p[0] = Math.round(p[0] * 1e9) / 1e9; p[1] = Math.round(p[1] * 1e9) / 1e9;
      if (cons.every(c => holdsLoose(c, p[0], p[1])) && !pts.some(q => Math.abs(q[0] - p[0]) < 1e-9 && Math.abs(q[1] - p[1]) < 1e-9)) pts.push(p);
    }
    if (pts.length > 2) {
      const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
      pts.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));
    }
    return pts;
  };

  // أقصى حد لقيمة تقريب أعداد الرؤوس: هل كل الإحداثيات أعداد صحيحة؟
  G.allInt = pts => pts.every(p => Math.abs(p[0] - Math.round(p[0])) < 1e-9 && Math.abs(p[1] - Math.round(p[1])) < 1e-9);

  root.MathGraph = G;
})();
