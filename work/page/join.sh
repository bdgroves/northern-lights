#!/bin/sh
cd "$(dirname "$0")" && cat 1-gl.js 2-shaders.js 3-world.js 4-draw.js 5-ui.js > ../site/app.js && node --check ../site/app.js && python3 - <<'P'
s=open('index.src.html',encoding='utf-8').read(); a=open('about.html',encoding='utf-8').read(); open('../site/index.html','w',encoding='utf-8').write(s.replace('<!--ABOUT-->',a))
P
