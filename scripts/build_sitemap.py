#!/usr/bin/env python3
"""Builds public/sitemap.xml: every page that has a canonical address and no
noindex tag. Run it after adding or removing a page:  python3 scripts/build_sitemap.py"""
import os, re
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
PUB = os.path.join(ROOT, 'public')
urls = []
for d, _, files in os.walk(PUB):
    for f in files:
        if not f.endswith('.html'): continue
        path = os.path.join(d, f)
        html = open(path, encoding='utf-8').read()
        if re.search(r'<meta name="robots" content="[^"]*noindex', html): continue
        m = re.search(r'<link rel="canonical" href="([^"]+)"', html)
        if not m: continue
        urls.append(m.group(1))
urls.sort(key=lambda u: (u.count('/'), u))
out = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u in urls:
    out.append(f'  <url><loc>{u}</loc></url>')
out.append('</urlset>')
open(os.path.join(PUB, 'sitemap.xml'), 'w').write('\n'.join(out) + '\n')
print(len(urls), 'pages in sitemap.xml')
