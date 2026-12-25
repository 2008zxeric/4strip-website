# 4strip-admin · 四季游官网内容后台

零依赖 Node（≥18）单文件服务 + 纯前端编辑器。**本目录不含任何口令/密钥**（口令只以 scrypt 哈希存在 `data/auth.json`，由部署人在服务器上交互设置）。

## 本地试跑（已验证）
```bash
cd admin
node server.js init            # 从 ../site/public/content.js 生成 data/content.json
node server.js passwd          # 交互设置管理员口令（≥10 位，不回显）
SITE_DIR=../site/public PORT=8787 node server.js
# 打开 http://127.0.0.1:8787/ 登录；前台预览另开 http://127.0.0.1:8123/
```

## 它做什么
- 侧栏 14 个模块（品牌信息 / 顶部导航 / 首页轮播 / 首屏按钮 / 集团介绍 / 业务架构 / 新闻资讯 / 活动案例 / 四季风采 / 商务合作 / 联系我们 / 法务页 / 品牌详情页 / 页脚），全部字段中文标签、可增删排序、可传图（浏览器端压成 WebP 长边 ≤1600）、可改文案。
- 「保存并发布」→ 自动备份上一版到 `data/backups/`（保留 60 份）→ 原子写入 `SITE_DIR/content.json`。前台 `app.js` 启动时 `fetch('content.json')`，存在即覆盖内置 `content.js`；不存在（如 GitHub Pages 预览）则照旧用 `content.js`。
- 历史备份可一键恢复（恢复前会再存一份 `pre-restore`）。
- 安全：scrypt 口令 + HMAC 会话 Cookie（HttpOnly/SameSite Lax/12h，`COOKIE_SECURE=1` 时加 Secure）、同 IP 连错 5 次锁 15 分钟、上传仅接受 webp/png/jpeg（≤12MB，文件名取内容哈希）、静态预览路径做了目录穿越校验、`data/audit.log` 记录登录与发布。

## 服务器部署（境内 124.221.208.196，**不碰现有容器与 www**）
1. **DNS**：新增 `admin` A 记录 → `124.221.208.196`（TTL 600）。不动 www/其他记录。
2. **上传代码**：把本目录（不含 `data/`）传到服务器 `/opt/4strip-admin/`，例如：
   ```bash
   scp 4strip-admin-src.tar.gz root@124.221.208.196:/opt/ && ssh root@124.221.208.196 'cd /opt && mkdir -p 4strip-admin && tar xzf 4strip-admin-src.tar.gz -C 4strip-admin'
   ```
3. **建镜像并设口令**（口令只在这里输入，不进文件/仓库/聊天）：
   ```bash
   cd /opt/4strip-admin && docker build -t 4strip-admin .
   docker run --rm -it -v /opt/4strip-admin/data:/app/data 4strip-admin node server.js passwd
   ```
4. **启动**（`/opt/4strip-new-site/public` 换成 new 站实际的静态目录；容器只监听宿主机回环）：
   ```bash
   docker run -d --name 4strip-admin --restart unless-stopped \
     -p 127.0.0.1:8787:8787 \
     -v /opt/4strip-admin/data:/app/data \
     -v /opt/4strip-new-site/public:/site \
     -e SITE_DIR=/site -e PREVIEW_URL=https://new.4strip.com/ -e COOKIE_SECURE=1 \
     4strip-admin
   ```
5. **NPM 反代**：新增 Proxy Host `admin.4strip.com` → `http://127.0.0.1:8787`，申请 SSL（同 new 站方式），开启强制 HTTPS。建议再在 NPM 加 Basic Auth 或 IP 白名单做纵深防御。
6. 验证：`curl -s https://admin.4strip.com/api/health` 返回 `{"ok":true,...}`；浏览器打开登录首页 → 改一处文案 → 保存 → 刷新 `https://new.4strip.com/` 看是否生效。
7. 官网 logo **长按 3 秒**（已上线）会跳到 `https://admin.4strip.com/`，因此第 1 步 DNS 做完后这个入口才可用。

## 回滚
- 内容：后台「历史备份 → 恢复」，或服务器 `cp data/backups/<file>.json data/content.json && cp data/content.json /site/content.json`。
- 彻底停用后台：`docker rm -f 4strip-admin`；前台自动回退到 `content.js`（`content.json` 还在就删掉 `/site/content.json`）。

## 已知边界
- 只做**内容管理**，不含用户/订单；老友记业务后台（`lyj.4strip.com`）与奖金系统（`bonus.4strip.com`）仍各走各的，后续再并入 `/lyj/`、`/bonus/`（方案 P2）。
- 当前单管理员口令（Eric 拍板不要 TOTP）。
- GitHub Pages 预览不接后台（后台写的是服务器本地文件）；发布线上以 `new.4strip.com` / 切 www 后的站点为准。

## 官网报名入口：URL Link + 小程序码

- 凭证只放服务器，不进仓库：新建 `/opt/4strip-admin/data/wx.json`（`chmod 600`），内容 `{"appId":"wx9561ccfb728f7597","appSecret":"小程序 AppSecret"}`；或给容器加环境变量 `WX_APPID` / `WX_APPSECRET`。改完无需重启（每次请求现读）。
- `POST /api/wx/urllink {brand, idx}`：公开接口，按已发布产品的 `weappPath` 实时生成 URL Link（微信规则：单链接仅 1 个用户、最长 30 天，所以不落库；同 IP 10 分钟 40 次限流）。
- `GET /api/wx/qrcode?brand=&idx=`：公开接口，生成/缓存小程序码 PNG 到 `data/wx-cache/`（同 IP 10 分钟 80 次限流）。
- 小程序须已有线上正式版（无线上版会报 85079），`weappPath` 须为真实已发布页面路径（占位 `REPLACE_WITH_*` 会被拒绝）。

## 各品牌海报面板（20261225o 同业，20261225 泛化全品牌）
- 侧栏最前「品牌海报」分组下逐品牌入口：同业服务/亲子品牌/目的地接待/青年品牌/乐龄品牌/博物馆精讲/投资与运作部/TGO部门海报，带当前张数；管理员看全部，员工只看授权品牌（01A-01F 只看同业且只管本区，服务端强制）。员工专用入口 `https://admin.4strip.com/#posters`。
- 录入：上传海报（浏览器压缩 WebP 宽≤1000）→ 二维码自动识别（BarcodeDetector 优先，内嵌 jsQR 兜底）预填标记，可拖拽框选/清除 → 标题/分区/首推/排序（可空）/起价/天数/出发地 → 加入列表 → 保存并发布。分区按品牌：同业用西南/川渝/北方/华南/四季轻旅/其它，其它品牌统一「全部海报」（section=all），员工不用选同业分区。
- 数据 `business.<brand>.posters[]`，每板块上限 20 张（含本季首推）服务端强制，满额更换不累积。发布以线上最新 content 为底合并后走 `/api/save`，避免旧快照覆盖全站。
- 前台：各品牌页 03 区有海报时显示海报墙（同业区域分区；其它品牌本季首推+全部海报两段，无首推单段），点图看全图回弹、点文字弹二维码；无海报保持原产品展示，有海报时原产品卡保留在海报墙下方（同业除外，沿用原样）。负责人企微卡：同业分区卡原样，其它品牌录入后才显示，不录入不显示、不画假码。
- 部署：autosync v3 起后台源码以文本发布在仓库 `public/admin-src/`，服务器每 5 分钟拉取比对哈希、docker cp+重启、健康检查失败回滚；不再需要二进制 tar 转达。v3 安装（服务器 WebShell 一行）：`curl -sL https://2008zxeric.github.io/4strip-website/autosync-install.sh | bash`。tar 通道保留为兜底。

## 账号与管理范围（20261225）
- 管理员 `eric` 全站；员工 `001`同业 `002`亲子 `003`目的地 `004`青年 `005`乐龄 `006`博物馆 `007`投运 `008`TGO，`009/010` 预留未授权；同业分区 `01A`西南 `01B`川渝 `01C`北方 `01D`华南 `01E`四季轻旅 `01F`其它。
- 初始口令由 Eric 线下告知（本文不记录），只存 scrypt 哈希种子；员工首次登录强制改密（页面内表单：当前口令/新口令/确认新口令三框，逐框中文提示；新口令≥8位含字母+数字且不能与当前口令相同），取消改密即登出，改密前其它接口 403。
- 服务端局部合并保存：普通账号只能改授权品牌/分区的 posters 与 sectionOwners，越界字段丢弃；恢复备份/账号管理仅管理员。
- 管理员在后台「账号与管理范围」勾选扩大/收回范围、停用、重置临时口令；变更后该账号旧会话立即失效。
- 账号数据存服务器 `data/users.json`（0600），不进仓库。

## 内容合并（20261225：后台与前台一致）
- 前台 `content.js`（GitHub/autosync）永远是底；`data/content.json` 只是后台快照，`data/content-meta.json` 记录保存时的 content.js 哈希与海报 overlay（后台上传/改过的海报 + 删除墓碑）。
- 打开后台时若 content.js 已更新（哈希不一致或旧快照无 meta），自动以新版为底 rebase：新图/新文案生效，仅叠加后台海报与非空负责人企微卡，旧快照先备份到 `data/backups/`（pre-rebase）；前台 `content.json` 若曾被后台发布覆盖，同步回写 rebase 版，仍是 `{}` 占位则不动。
- 保存时若页面打开后 content.js 又更新，服务端以新版为底合并并返回 `rebased:true`，不把旧快照整站覆盖回前台。恢复备份同样 rebase，不整站回滚。
- 注意：GitHub 更新 content.js 后，前台若已被后台发布版覆盖，需首次打开后台触发 rebase 回写；从未后台保存过时前台 `content.json` 为 `{}`，直接用 content.js。
