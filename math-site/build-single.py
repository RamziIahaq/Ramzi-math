# build-single.py — يدمج الموقع كله في ملف واحد للمعاينة السريعة (صفحة مستقلة بلا ملفات خارجية)
# الاستعمال: python3 build-single.py out.html
import re, sys, base64, os
def rd(p): return open(p, encoding='utf-8').read()
# KaTeX: نضمّن الخطوط داخل الملف نفسه (data URI) لأن بعض المنصات تحجب الملفات الخارجية
kcss = rd('vendor/katex/katex.min.css')
def font(m):
    f = 'vendor/katex/fonts/' + m.group(1)
    return 'url(data:font/woff2;base64,' + base64.b64encode(open(f, 'rb').read()).decode() + ') format("woff2")'
kcss = re.sub(r'url\(fonts/([^)]+\.woff2)\)\s*format\("woff2"\)', font, kcss)
kcss = re.sub(r',\s*url\(fonts/[^)]+\)\s*format\("(woff|truetype)"\)', '', kcss)
css = rd('css/style.css')
src = rd('index.html')
body = re.search(r'<body>(.*)</body>', src, re.S).group(1)
body = re.sub(r'\s*<script[^>]*src=[^>]*></script>', '', body)       # نزيل وسوم السكربت الخارجية
scripts = ['vendor/katex/katex.min.js', 'vendor/katex/auto-render.min.js', 'js/config.js', 'js/engine.js', 'js/graph.js', 'js/curriculum.js', 'js/content.js', 'js/skills.js'] \
    + sorted('js/lessons/' + f for f in os.listdir('js/lessons') if f.endswith('.js')) + ['js/db.js', 'js/progress.js', 'js/app.js']
js = '<script>window.__MEM_ROUTE = true;</script>\n' + '\n'.join('<script>\n' + rd(p) + '\n</script>' for p in scripts)
out = ('<title>Math ثاني ثانوي</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n'
       '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">\n'
       '<style>\n' + kcss + '\n' + css + '\nhtml[dir]{direction:rtl}\n</style>\n<div dir="rtl">' + body + '</div>\n' + js + '\n')
open(sys.argv[1], 'w', encoding='utf-8').write(out)
print(len(out) // 1024, 'KB')
