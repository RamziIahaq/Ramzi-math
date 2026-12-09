/* =====================================================================
   tests/preview.js — معاينة أسئلة حقيقية كنص (للمراجعة البشرية)
   التشغيل:  node tests/preview.js 1-4            (سؤال من كل قالب)
             node tests/preview.js 1-4 abs-solve 3  (3 أسئلة من قالب معيّن)
   ===================================================================== */
global.window = global;
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'js');
require(path.join(root, 'engine.js')); require(path.join(root, 'graph.js'));
for (const f of fs.readdirSync(path.join(root, 'lessons')).filter(f => f.endsWith('.js'))) require(path.join(root, 'lessons', f));
const E = window.MathEngine;
const lesson = process.argv[2], only = process.argv[3], count = parseInt(process.argv[4] || '1', 10);
const strip = s => String(s).startsWith('<svg') ? '[رسم]' : String(s).replace(/<table[\s\S]*?<\/table>/g, m => '[جدول: ' + m.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() + ']');
for (const tpl of E.templatesOf(lesson)) {
  if (only && tpl.id !== only) continue;
  for (let i = 0; i < count; i++) {
    const q = E.realize(tpl, null);
    console.log(`\n───── ${tpl.fullId} ─────`);
    console.log('س:', q.stem.replace(/\n/g, ' ⏎ '));
    if (q.figure) console.log('شكل:', strip(q.figure));
    q.options.forEach((o, k) => console.log(`  ${k === q.answer ? '✔' : ' '} ${'أبجد'[k]}) ${strip(o)}`));
    q.solution.forEach((s, k) => console.log(`   ${k + 1}. ${s}`));
  }
}
