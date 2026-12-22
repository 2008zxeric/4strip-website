#!/usr/bin/env python3
# 在服务器上运行：从 GitHub Pages 拉取新版官网全部静态文件
import os, json, time, urllib.request, concurrent.futures

BASE = 'https://2008zxeric.github.io/4strip-website'
ROOT = '/opt/4strip-new-site/public'
os.makedirs(ROOT + '/img', exist_ok=True)

MAIN = ['index.html', 'content.js', 'app.js', 'style.css',
        'img/logo.svg', 'img/logo-white.webp', 'img/logo-color.png',
        'img/favicon.png', 'img/apple-touch-icon.png',
        'img/brand-company.webp', 'img/brand-laoyouji.webp',
        'img/mapping.json']
STAMP = str(os.getpid())

def fetch(rel, cache_bust=False):
    url = BASE + '/' + rel + ('?t=' + STAMP if cache_bust else '')
    data = urllib.request.urlopen(url, timeout=60).read()
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(data)
    return len(data)

for rel in MAIN:
    print('main', rel, fetch(rel, cache_bust=True), flush=True)

# 占位：content.json 是后台发布产物，服务器上已有就绝不覆盖；缺失时补一份空 JSON 消除首页 404
if not os.path.isfile(ROOT + '/content.json'):
    print('main content.json', fetch_main('content.json'), '(空占位)', flush=True)

with open(ROOT + '/img/mapping.json', encoding='utf-8') as f:
    mapping = json.load(f)
images = sorted(set(mapping.values()))

def fetch_img(rel):
    for attempt in range(3):
        try:
            return fetch(rel.lstrip('/'))
        except Exception:
            if attempt == 2:
                raise
            time.sleep(1 + attempt)

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    sizes = list(ex.map(fetch_img, images))

print('images', len(sizes), 'bytes', sum(sizes), flush=True)
print('DONE', flush=True)
