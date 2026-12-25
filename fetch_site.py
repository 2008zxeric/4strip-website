#!/usr/bin/env python3
# 在服务器上运行：从 GitHub Pages 拉取新版官网静态文件
# v6：图片本地已存在且大小>0 时跳过下载（增量同步，境内拉图慢也不怕）；
#     单张图片失败不中断整批，结尾报告失败清单；主文件照常全量拉取。
import os, json, time, urllib.request, urllib.parse, concurrent.futures

BASE = 'https://2008zxeric.github.io/4strip-website'
ROOT = '/opt/4strip-new-site/public'
os.makedirs(ROOT + '/img', exist_ok=True)

MAIN = ['index.html', 'content.js', 'app.js', 'style.css', 'sw.js',
        'img/logo.svg', 'img/logo-white.webp', 'img/logo-color.png',
        'img/favicon.png', 'img/apple-touch-icon.png',
        'img/brand-company.webp', 'img/brand-laoyouji-v2.webp', 'img/brand-sijidou.webp', 'img/brand-qingyu.webp', 'img/qr-sijidou.webp',
        'img/qr-leling-wecom.png', 'img/qr-leling-mp.jpg', 'img/qr-leling-video.jpg', 'img/qr-sijidou-official.jpg', 'img/qr-sijidou-video.jpg', 'img/qr-sijidou-wecom.jpg', 'img/qinzi-banner-v2.webp',
        'img/qinzi-prod-banna-v1.webp', 'img/qinzi-prod-chongzuo-v1.webp', 'img/qinzi-prod-lingnan-v1.webp',
        'img/qinzi-prod-shimo-v1.webp', 'img/qinzi-prod-beijing-v1.webp', 'img/qinzi-prod-changbaishan-v1.webp',
        'img/touyun-banner-v1.webp', 'img/touyun-shuangshidong-v1.webp', 'img/touyun-kuwanmijing-v1.webp', 'img/touyun-jinuoshan-v1.webp',
        'img/touyun-shuangshi-1.svg', 'img/touyun-shuangshi-2.svg', 'img/touyun-shuangshi-3.svg', 'img/touyun-shuangshi-4.svg', 'img/touyun-shuangshi-5.svg', 'img/touyun-shuangshi-6.svg', 'img/touyun-jinuoshan-long.svg', 'img/touyun-jinuoshan-long-v2.svg',
        'img/mapping.json', 'img/zj-line-ningbo-xikou-v1.webp', 'img/zj-line-ningbo-zhoushan-v1.webp', 'img/zj-line-xikou-zhoushan-v1.webp', 'img/zj-line-3day-v1.webp', 'img/qr-wecom-xiaoshi.webp', 'invest/index.html']
STAMP = str(os.getpid())

def fetch(rel, cache_bust=False):
    url = BASE + '/' + urllib.parse.quote(rel) + ('?t=' + STAMP if cache_bust else '')
    data = urllib.request.urlopen(url, timeout=60).read()
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.part'
    with open(tmp, 'wb') as f:
        f.write(data)
    os.replace(tmp, path)  # 原子替换：中途断连不会留下半截文件
    return len(data)

def fetch_main(rel):
    # 境内到 GitHub Pages 偶发 ConnectionReset：主文件必须重试到成功
    last_err = None
    for attempt in range(6):
        try:
            return fetch(rel, cache_bust=True)
        except Exception as e:
            last_err = e
            print('main retry', rel, attempt + 1, e, flush=True)
            time.sleep(2 + attempt * 2)
    raise last_err

for rel in MAIN:
    print('main', rel, fetch_main(rel), flush=True)

# 占位：content.json 是后台发布产物，服务器上已有就绝不覆盖；缺失时补一份空 JSON 消除首页 404
if not os.path.isfile(ROOT + '/content.json'):
    print('main content.json', fetch_main('content.json'), '(空占位)', flush=True)

with open(ROOT + '/img/mapping.json', encoding='utf-8') as f:
    mapping = json.load(f)
images = sorted(set(mapping.values()))

def fetch_img(rel):
    rel = rel.lstrip('/')
    local = os.path.join(ROOT, rel)
    if os.path.isfile(local) and os.path.getsize(local) > 0:
        return ('skip', rel, os.path.getsize(local))
    last_err = None
    for attempt in range(3):
        try:
            return ('ok', rel, fetch(rel))
        except Exception as e:
            last_err = e
            if attempt < 2:
                time.sleep(1 + attempt)
    return ('fail', rel, str(last_err))

with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    results = list(ex.map(fetch_img, images))

ok = [r for r in results if r[0] == 'ok']
skip = [r for r in results if r[0] == 'skip']
fail = [r for r in results if r[0] == 'fail']
print('images total', len(results), 'downloaded', len(ok),
      'skipped-existing', len(skip), 'failed', len(fail),
      'bytes', sum(r[2] for r in ok), flush=True)
for _, rel, err in fail:
    print('FAILED', rel, err, flush=True)
print('DONE', flush=True)
