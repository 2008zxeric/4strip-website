#!/usr/bin/env bash
# 4strip 境内服务器自动同步 v2（带重试；之后 GitHub 推送即自动部署 new/admin）
set -e
cat > /usr/local/bin/4strip-autosync.sh <<'EOS'
#!/usr/bin/env bash
set -u
LOG=/var/log/4strip-autosync.log
exec >>"$LOG" 2>&1
echo "=== $(date '+%F %T') autosync start"
BASE="https://2008zxeric.github.io/4strip-website"
ROOT="/opt/4strip-new-site/public"
fetch_retry() { # url dest
  for i in 1 2 3 4 5; do
    curl -sL --max-time 90 -o "$2" "$1?t=$(date +%s)" && [ -s "$2" ] && return 0
    echo "retry $i: $1"; sleep 5
  done
  return 1
}
# 前台：比对 5 个主文件哈希，有变化才同步
CHANGED=0
for f in index.html content.js app.js style.css sw.js img/mapping.json invest/index.html; do
  R=$(curl -sL --max-time 60 --retry 3 "$BASE/$f?t=$(date +%s)" | md5sum | cut -d' ' -f1)
  L=$(md5sum "$ROOT/$f" 2>/dev/null | cut -d' ' -f1)
  [ "$R" != "$L" ] && { echo "front changed: $f"; CHANGED=1; }
done
if [ "$CHANGED" = 1 ]; then
  OK=1
  for f in index.html content.js app.js style.css sw.js fetch_site.py img/mapping.json invest/index.html img/logo.svg img/logo-white.webp img/logo-color.png img/favicon.png img/apple-touch-icon.png; do
    mkdir -p "$ROOT/$(dirname "$f")"
    fetch_retry "$BASE/$f" "$ROOT/$f" || { echo "FAILED $f"; OK=0; }
  done
  # 只补缺失图片，单张失败不中断
  python3 - <<'PY' || echo "image fill partial"
import json, os, urllib.request
root='/opt/4strip-new-site/public'
m=json.load(open(root+'/img/mapping.json'))
for r in sorted(set(m.values())):
    p=root+r
    if os.path.exists(p) and os.path.getsize(p)>0: continue
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for attempt in range(3):
        try:
            data=urllib.request.urlopen('https://2008zxeric.github.io/4strip-website'+r,timeout=60).read()
            open(p,'wb').write(data); print('img get',r,len(data)); break
        except Exception as e:
            print('img retry',r,e)
PY
  if [ "$OK" = 1 ]; then
    echo "front sync OK"
  else
    echo "front sync partial"
  fi
else
  echo "front unchanged"
fi
# 后台：tar md5 变化才更新
mkdir -p /tmp/admin_new
if fetch_retry "$BASE/4strip-admin-src.tar.gz" /tmp/admin.tar.gz.new; then
  NEW=$(md5sum /tmp/admin.tar.gz.new | cut -d' ' -f1)
  OLD=$(cat /tmp/admin.tar.gz.md5 2>/dev/null || echo none)
  if [ "$NEW" != "$OLD" ]; then
    echo "admin tar changed $OLD -> $NEW, updating"
    tar xzf /tmp/admin.tar.gz.new -C /tmp/admin_new --strip-components=1
    docker cp /tmp/admin_new/server.js 4strip-admin:/app/server.js
    docker cp /tmp/admin_new/public/. 4strip-admin:/app/public/
    docker restart 4strip-admin
    echo "$NEW" > /tmp/admin.tar.gz.md5
    sleep 2; curl -s --max-time 10 https://admin.4strip.com/api/health; echo
  else
    echo "admin unchanged"
  fi
fi
echo "=== $(date '+%F %T') autosync done"
EOS
chmod +x /usr/local/bin/4strip-autosync.sh
( crontab -l 2>/dev/null | grep -v 4strip-autosync ; echo "*/5 * * * * /usr/local/bin/4strip-autosync.sh" ) | crontab -
echo "installed v2. first run now:"; /usr/local/bin/4strip-autosync.sh; tail -25 /var/log/4strip-autosync.log
