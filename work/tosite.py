"""Copy the finished page into the repo root, with the share card, the canonical address and analytics."""
import hashlib,re,shutil,sys
from pathlib import Path
A,B=Path('/home/claude/ice/site'),Path(sys.argv[1]); URL='https://brooksgroves.com/northern-lights/'
for f in A.iterdir(): shutil.copy(f,B/f.name)
shutil.copy('/home/claude/ice/og-1.jpg',B/'og-1.jpg'); s=(B/'index.html').read_text(encoding='utf-8'); d=re.search(r'<meta name="description" content="([^"]+)">',s).group(1)
og=f'''<link rel="canonical" href="{URL}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Brooks Groves">
<meta property="og:title" content="The Night the Sky Moved: Iceland, March 1, 2017">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{URL}">
<meta property="og:image" content="{URL}og-1.jpg">
<meta property="og:image:width" content="1600">
<meta property="og:image:height" content="900">
<meta property="og:image:alt" content="Two people hand in hand in the snow, looking up at green and pink northern lights, with town lights glowing orange behind a hill">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{URL}og-1.jpg">
'''
a='<meta name="theme-color"'; assert s.count(a)==1; s=s.replace(a,og+a); js=(B/'app.js').read_text(encoding='utf-8'); v=hashlib.sha1(b''.join(f.read_bytes() for f in sorted(A.iterdir()) if f.name!='index.html')).hexdigest()[:8]
# every file carries the version, so nobody mixes an old picture with a new page
js="window.__V='?v=%s';\n"%v+js; (B/'app.js').write_text(js,encoding='utf-8'); a='src="app.js"'; assert s.count(a)==1; s=s.replace(a,f'src="app.js?v={v}"')
an="""<!-- ANALYTICS:START --><script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "6735f78105644b35a5b026c6e3c2b72a"}'></script><!-- ANALYTICS:END -->\n"""
assert s.count('</body>')==1; s=s.replace('</body>',an+'</body>'); (B/'index.html').write_text(s,encoding='utf-8'); (B/'.nojekyll').write_text(''); print('site',sum(f.stat().st_size for f in B.iterdir() if f.is_file())//1024,'KB',v)
