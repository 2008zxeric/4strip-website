#!/usr/bin/env bash
# 4strip 境内服务器自动同步（一次性安装，之后 GitHub 推送即自动部署 new/admin）
# 原理：服务器每 5 分钟从 GitHub Pages 拉取；前台 fetch_site.py 幂等同步；
# 后台 tar 包 md5 变化才 docker cp 更新并重启。www/备案/其他容器完全不碰。
set -e
cat > /usr/local/bin/4strip-autosync.sh <<'EOS'
#!/usr/bin/env bash
set -u
LOG=/var/log/4strip-autosync.log
exec >>"$LOG" 2>&1
echo "=== $(date '+%F %T') autosync start"
# 前台：先比对 5 个主文件哈希，有变化才跑 fetch_site.py 全量同步（含图片）
CHANGED=0
for f in index.html content.js app.js style.css img/mapping.json; do
  R=$(curl -sL --max-time 30 "https://2008zxeric.github.io/4strip-website/$f?t=$(date +%s)" | md5sum | cut -d' ' -f1)
  L=$(md5sum "/opt/4strip-new-site/public/$f" 2>/dev/null | cut -d' ' -f1)
  [ "$R" != "$L" ] && { echo "front changed: $f"; CHANGED=1; }
done
if [ "$CHANGED" = 1 ]; then
  curl -sL --max-time 60 -o /tmp/fetch.py "https://2008zxeric.github.io/4strip-website/fetch_site.py?t=$(date +%s)" && python3 /tmp/fetch.py || echo "front sync failed"
else
  echo "front unchanged"
fi
# 后台：tar md5 变化才更新
mkdir -p /tmp/admin_new
if curl -sL --max-time 60 -o /tmp/admin.tar.gz.new "https://2008zxeric.github.io/4strip-website/4strip-admin-src.tar.gz?t=$(date +%s)"; then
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
echo "installed. crontab:"; crontab -l | grep 4strip
echo "first run now:"; /usr/local/bin/4strip-autosync.sh; tail -20 /var/log/4strip-autosync.log
