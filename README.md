# 四季游文旅集团官网（新版）

现代化静态官网，2026-12-21 重建。深青蓝品牌色 + 全响应式 + WebP 图片（322MB → 16MB）。

## 🤖 AI 管理指南（重要）

**全站内容只需改一个文件：`content.js`**

| 想改什么 | 改哪里 |
|---|---|
| 公司名称、slogan | `content.brand` |
| 导航菜单 | `content.nav` |
| 首页轮播大图 | `content.hero` |
| 集团介绍、荣誉历程、企业文化 | `content.about` |
| 业务架构（7个品牌） | `content.business` |
| 新闻资讯 | `content.news` |
| 活动案例 | `content.cases` |
| 商务合作、联系方式 | `content.cooperation` / `content.contact` |
| 页脚备案信息 | `content.footer` |

改完 `content.js` 后：
1. 本地刷新即可看到效果
2. 部署时把整个 `public/` 目录上传到服务器（或静态托管）

**不需要改**：`index.html`（结构）、`app.js`（渲染逻辑）、`style.css`（样式）。

## 📁 目录结构

```
public/
├── index.html       # 页面骨架
├── content.js       # ★ 内容数据源（AI 改这里）
├── app.js           # 渲染 + 路由
├── style.css        # 样式
└── img/             # 139 张 WebP 图片（已压缩）
    ├── logo.svg     # 四季游 logo
    └── mapping.json # 原始图片路径 → WebP 映射表
```

## 🚀 部署

静态站，无需 PHP/数据库。任选其一：

**方案 A：覆盖现有 new 站容器**
```bash
# 把 public/ 整个目录内容上传到服务器 /opt/4strip/www-new/
# NPM 把 new.4strip.com 反代到静态服务即可
```

**方案 B：CloudBase 静态托管**
```bash
# 上传 public/ 目录到云开发静态托管
```

## 📝 内容编辑示例

添加一条新闻：在 `content.js` 的 `news` 数组开头加：
```js
{ title: "新闻标题", date: "2026-12-21", url: "https://mp.weixin.qq.com/s/xxx" }
```

更换首页大图：在 `hero` 数组改 `img` 字段，指向 `img/` 下的 WebP 文件。

## 🎨 设计系统

- 主色：深青蓝 `#12395B`
- 强调色：鎏金 `#C8A45C`
- 背景：米白 `#F7F8FA`
- 字体：PingFang SC / Microsoft YaHei
- 响应式断点：1024px（平板）、640px（手机）
