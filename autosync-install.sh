#!/usr/bin/env bash
# 4strip 境内服务器自动同步 v3（2026-12-25）
# 变化：后台不再靠二进制 tar 转达。admin 源码以文本形式发布在仓库
# public/admin-src/（GitHub Pages 同步），autosync 拉文本、比对哈希、
# docker cp 进后台容器并重启，健康检查失败自动回滚上一版。
# tar 通道保留为兜底（admin-src 拉不到时才用）。
# 安装：在服务器 WebShell 粘贴一行：
#   curl -sL https://2008zxeric.github.io/4strip-website/autosync-install.sh | bash
set -e
cat > /usr/local/bin/4strip-autosync.sh <<'EOS'
#!/usr/bin/env bash
set -u
LOG=/var/log/4strip-autosync.log
exec >>"$LOG" 2>&1
echo "=== $(date '+%F %T') autosync v3 start"
BASE="https://2008zxeric.github.io/4strip-website"
ROOT="/opt/4strip-new-site/public"
fetch_retry() { # url dest
  for i in 1 2 3 4 5; do
    curl -sL --max-time 90 -o "$2" "$1?t=$(date +%s)" && [ -s "$2" ] && return 0
    echo "retry $i: $1"; sleep 5
  done
  return 1
}
# 前台：比对主文件哈希，有变化才同步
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
  [ "$OK" = 1 ] && echo "front sync OK" || echo "front sync partial"
else
  echo "front unchanged"
fi
# 后台 v3：文本源码同步（public/admin-src/），无需 tar 转达
ADMIN_FILES="server.js public/admin.js public/admin.css public/index.html public/jsqr.js"
mkdir -p /tmp/admin_text_new/public /tmp/admin_prev/public
ADMIN_OK=1
for f in $ADMIN_FILES; do
  fetch_retry "$BASE/admin-src/$f" "/tmp/admin_text_new/$f" || { echo "admin-src FAILED $f"; ADMIN_OK=0; }
done
if [ "$ADMIN_OK" = 1 ] && grep -q "createServer" /tmp/admin_text_new/server.js && grep -q "cpw-overlay" /tmp/admin_text_new/public/admin.js; then
  NEW=$(cat /tmp/admin_text_new/server.js /tmp/admin_text_new/public/admin.js /tmp/admin_text_new/public/admin.css /tmp/admin_text_new/public/index.html /tmp/admin_text_new/public/jsqr.js | md5sum | cut -d' ' -f1)
  OLD=$(cat /tmp/admin-src.md5 2>/dev/null || echo none)
  if [ "$NEW" != "$OLD" ]; then
    echo "admin text changed $OLD -> $NEW, updating"
    docker cp 4strip-admin:/app/server.js /tmp/admin_prev/server.js 2>/dev/null || true
    docker cp 4strip-admin:/app/public/. /tmp/admin_prev/public/ 2>/dev/null || true
    docker cp /tmp/admin_text_new/server.js 4strip-admin:/app/server.js
    docker cp /tmp/admin_text_new/public/. 4strip-admin:/app/public/
    docker restart 4strip-admin
    sleep 3
    if curl -s --max-time 10 https://admin.4strip.com/api/health | grep -q '"ok":true'; then
      echo "$NEW" > /tmp/admin-src.md5
      echo "admin text update OK, health ok"
    else
      echo "admin health FAIL, rolling back"
      [ -s /tmp/admin_prev/server.js ] && docker cp /tmp/admin_prev/server.js 4strip-admin:/app/server.js
      docker cp /tmp/admin_prev/public/. 4strip-admin:/app/public/ 2>/dev/null || true
      docker restart 4strip-admin
      sleep 3; curl -s --max-time 10 https://admin.4strip.com/api/health; echo
    fi
  else
    echo "admin unchanged"
  fi
else
  echo "admin-src unavailable or sanity check failed, tar fallback"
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
      echo "admin tar unchanged"
    fi
  fi
fi
echo "=== $(date '+%F %T') autosync v3 done"
EOS
chmod +x /usr/local/bin/4strip-autosync.sh
( crontab -l 2>/dev/null | grep -v 4strip-autosync ; echo "*/5 * * * * /usr/local/bin/4strip-autosync.sh" ) | crontab -
echo "installed v3. first run now:"; /usr/local/bin/4strip-autosync.sh; tail -30 /var/log/4strip-autosync.log
