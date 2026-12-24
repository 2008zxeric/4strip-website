# 四季游官网（4strip-website 静态 SPA）

- 动手前先读 skill：`sijiyou-website` 和交接单 `../官网设计交接单-给Hermes-2026-12-21.md`（红线、变更台账、前后台全量事实）。
- 站点产物在 `public/`；改内容后必须同步升 `public/index.html` 里 3 处 `?v=YYYYMMDDx`。
- 陷阱：服务器上若存在 `content.json` 会覆盖 `content.js` —— 改内容两个源都要看。
- 红线：不动 www 解析 / 备案主体（浙ICP备2025176588号-1）/ 境内服务器容器；GitHub Pages 只做托管 + 海外预览；大改先报方案给 Eric 拍板。
- 措辞禁用「银发 / 适老 / 老年」统一「乐龄」；不新增旧站没有的未经证实事实。
