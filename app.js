/* ============================================================
 * 四季游文旅集团官网 · 渲染与路由
 * 依赖 content.js 的 window.SITE_CONTENT（唯一内容源）
 * 路由：hash 形式 #page 或 #page?key=value
 *   例：#about?sec=history / #news?cat=honor / #business?brand=leling
 * ============================================================ */
(function () {
  const C = window.SITE_CONTENT;
  const app = document.getElementById('app');
  const header = document.getElementById('header');
  const footer = document.getElementById('footer');

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* 品牌统一图像源（20261226a）：首页矩阵/业务卡/品牌页“其他品牌”/翻转层一律取品牌页头图 banner，
     保证与频道（品牌页）内头图一致；无 banner 时回退 b.img。 */
  const brandImg = (b) => (((C.brandPages || {})[b.id] || {}).banner) || b.img;
  const telHref = (v) => { const d = String(v).replace(/[^\d]/g, ''); const m = d.match(/1[3-9]\d{9}/); return 'tel:' + (m && d.length > 11 ? m[0] : d); };
  const mailHref = (src) => 'mailto:' + C.contact.email + '?subject=' + encodeURIComponent(T('官网咨询', 'Website enquiry') + (src ? ' · ' + src : ''));

  /* ---------- 中英双语层（v6） ----------
   * 中文原文以 content.js / 后台 content.json 为唯一来源，英文为覆盖层：
   * 界面文案用 T(中文, English)，内容文案按 href/id/下标查 EN 字典。
   * 后台改中文不影响英文层结构；新闻/案例/风采标题为活动专名，保留中文。 */
  let LANG = 'zh';
  try { LANG = localStorage.getItem('sijiyou-lang') === 'en' ? 'en' : 'zh'; } catch (e) {}
  const EN = () => LANG === 'en';
  const T = (zh, en) => (EN() ? en : zh);
  const GROUP_EN = 'Zhejiang Sijiyou Culture & Tourism Group';
  const SLOGAN_EN = 'Warmth on Every Journey';

  const NAV_EN = {
    '#home': 'Home', '#about': 'About Us', '#about?sec=intro': 'Profile',
    '#about?sec=history': 'Milestones', '#about?sec=culture': 'Culture', '#about?sec=org': 'Organization',
    '#business': 'Business Platform', '#brand?id=tongye': 'Travel Wholesale', '#brand?id=mudidi': 'Destination Services',
    '#brand?id=qinzi': 'Family Brand', '#brand?id=qinnian': 'Youth Brand',
    '#brand?id=leling': 'Golden Years Brand', '#brand?id=museum': 'Museum Talks', '#brand?id=tgo': 'TGO Division',
    '#news': 'News', '#news?cat=info': 'Company News', '#news?cat=honor': 'Honors & Awards',
    '#cases': 'Case Studies', '#cases?cat=brand': 'Brand Campaigns', '#cases?cat=theme': 'Themed Events',
    '#moments': 'Moments', '#moments?cat=time': 'Good Times', '#moments?cat=charity': 'Public Welfare',
    '#cooperation': 'Partnerships', 'https://invest.4strip.com': 'Investment & Operations', '#brand?id=touyun': 'Investment & Operations', '#contact': 'Contact'
  };
  const navText = (n) => (EN() && NAV_EN[n.href]) || n.label;

  const HERO_EN = [
    { title: 'Between Mountains & Sea · Travel in Every Season', sub: SLOGAN_EN },
    { title: 'Nationwide Travel · Destination Services', sub: 'Guizhou · Sichuan · Zhejiang · Inbound Division' },
    { title: 'Diverse Brands · An Innovative Future', sub: 'Family · Youth · Golden Years · Outbound · Inbound — one complete brand portfolio' }
  ];
  const heroText = (i) => (EN() && HERO_EN[i]) ? HERO_EN[i] : C.hero[i];

  const ABOUT_EN = {
    lead: 'Founded in 2013 and headquartered in Ningbo, Zhejiang, Sijiyou Culture & Tourism Group has grown over more than a decade into a fully integrated tourism group spanning investment, design and operations, all-for-one tourism planning, destination services and travel product wholesale.',
    body: 'Today the group employs nearly 200 people, with branch companies in Guizhou and Sichuan, and has been honored as a Four-Star Travel Agency and one of the Top 100 Travel Agencies in Zhejiang Province. Our vision is to build a century-old culture and tourism brand, accompanying every journey with warm, heartfelt service.',
    brandMatrix: 'Our brand portfolio includes Beans Journey family travel, Qingyu youth social travel, Sijiangjia bespoke travel and the Laoyouji Club, alongside Sijihuanlv outbound wholesale and 4Strip, our inbound destination brand based in Chengdu — serving every segment of the travel market with precision.',
    philosophy: 'Guided by a people-first philosophy and a commitment to creating value for society, we combine digital, intelligent management with service that is both standardized and personal — quality, delivered consistently.'
  };
  const STATS_EN = ['Founded in Ningbo, Zhejiang', 'Travel professionals', 'Destination branches', 'Honors & credentials'];
  const CULTURE_EN = [
    { k: 'VISION', v: 'A century-old culture & tourism brand' },
    { k: 'MISSION', v: SLOGAN_EN },
    { k: 'PHILOSOPHY', v: 'People first — creating value for society' }
  ];
  const ORG_EN = [
    { group: 'Headquarters', items: ['Zhejiang Sijiyou Culture & Tourism Group (Ningbo HQ)'] },
    { group: 'Branch Companies', items: ['Sijiyou Guizhou', 'Sijiyou Sichuan', 'Sijiyou Zhejiang', 'Sijiyou Zhejiang'] },
    { group: 'Business Centers', items: ['Travel Wholesale Center', 'Destination Services Center', 'Inbound Division · 4Strip', 'TGO Tour Companions'] },
    { group: 'Brand Portfolio', items: ['Beans Journey', 'Friday Walking Classroom', 'Qingyu Youth Social Travel', 'Laoyouji Club', 'Sijiangjia Bespoke Travel', 'Sijihuanlv Outbound'] }
  ];

  const BIZ_EN = {
    tongye: { name: 'Travel Wholesale', desc: 'Domestic · Light Travel',
      detail: 'A travel wholesaler refined over more than a decade, with first-hand destination, airline and scenic-area resources and long-term strategic partnerships with Air China, China Eastern, China Southern, Loong Air, Colorful Guizhou Airlines, 9 Air and more.' },
    mudidi: { name: 'Destination Services', desc: 'Guizhou · Sichuan · Zhejiang · Inbound Division',
      detail: 'Branch companies in Guizhou, Sichuan and Zhejiang work in concert — with Indonesia in preparation — alongside our 4Strip inbound division, delivering one-stop destination services from direct resource sourcing to on-the-ground execution.' },
    qinzi: { name: 'Family Brand', desc: 'Beans Journey · Friday Walking Classroom',
      detail: 'Travel with the textbook — opening up a child\u2019s world, one journey at a time.' },
    qinnian: { name: 'Youth Brand', desc: 'Qingyu',
      detail: 'Social travel for the young, where every journey becomes the start of a meeting.' },
    leling: { name: 'Golden Years Brand', desc: 'Laoyouji Club',
      detail: 'Laoyouji — great fun with old friends: a quality interest-travel club created for golden-years travellers.' },
    museum: { name: 'Museum Talks', desc: 'Two hours, one museum, the whole story of Ningbo',
      detail: 'Not just taking guests into a museum \u2014 telling them seven thousand years of Ningbo. Small-group expert talks, one storyline per venue, opening for booking through 2027.' },
    tgo: { name: 'TGO Division', desc: 'Sijiyou Tour Companions',
      detail: 'Travel Genial Organizer — the cross-role execution node of the culture & tourism value chain.' },
    touyun: { name: 'Signature Investment Projects', desc: 'From the canyons and caves of Guizhou to the rainforest camps of Xishuangbanna',
      detail: 'The destinations the group invests in and operates — with funding, brand, TGO services and channel traffic, walking every project from zero to one.' }
  };
  const bizText = (b, k) => (EN() && BIZ_EN[b.id] && BIZ_EN[b.id][k]) || b[k];

  /* ---------- 品牌独立入口（小程序等） ----------
   * 每个品牌页 Hero 下方第一屏的入口标志卡，数据驱动、与 content.js 解耦，
   * 后台 content.json 覆盖内容时入口区照常工作。
   * 【上线一个入口只需两步】
   *   1. 把小程序码图片放进 public/img/（建议正方形 PNG/WebP，如 img/qr-leling.webp，
   *      并在 public/img/mapping.json 加一条映射，境内同步才会带上新图）；
   *   2. 把下面对应品牌的 qr 填图片路径、link 填小程序链接、status 改 'live'。
   * 字段示例：
   *   leling: { name: '老友记老好玩儿', nameEn: 'Laoyouji · Great Fun with Old Friends',
   *             slogan: '老友记，老好玩儿', sloganEn: 'Great fun, with old friends',
   *             qr: 'img/qr-leling.webp', link: 'https://…小程序链接…',
   *             status: 'live', accent: '#B5502A', featured: true }
   * qr 为空显示设计占位（不画假二维码）；link 为空按钮为「入口筹备中」禁用态。 */
  const BRAND_ENTRANCES = {
    tongye:   { name: '同业产品目录', nameEn: 'Travel Wholesale Catalogue',
                slogan: '完整产品目录 · 实时更新', sloganEn: 'Full product catalogue · Always current',
                qr: 'img/qr-tongye-catalog-v1.png', link: 'https://C202009011123138340425666.szwego.com/static/index.html?link_type=scan_follow&follow_code=C202009011123138340425666&wsxc_app=wx877eef35efdc2df0', catalog: true, miniLink: '#小程序://微商相册/qOwoRNd56Kkk4gk', status: 'live', accent: '#BFA05F',
                eyebrow: '业务入口', eyebrowTag: '产品目录', eyebrowTagEn: 'Catalogue',
                note: '全部线路与产品都在目录里：微信扫码打开，价格、班期与余位以目录实时信息为准；收客对接找下方专线顾问。',
                noteEn: 'Every route and product is in the catalogue — scan with WeChat to open; prices, schedules and availability there are always current.',
                hint: '微信扫一扫，打开完整产品目录', hintEn: 'Scan with WeChat to open the full catalogue',
                qrCap: '微信扫码 · 产品目录', qrCapEn: 'Scan · Product Catalogue' },
    mudidi:   { name: '目的地接待独立入口', nameEn: 'Destination Services Portal',
                slogan: '贵州 · 四川 · 浙江 · 入境业务部', sloganEn: 'Guizhou · Sichuan · Zhejiang · Inbound Division',
                qr: '', link: '', status: 'soon', accent: '#0A8AC0', hideEntrance: true, // Eric 2026-12-28 先隐藏占位入口卡
                connectTitle: '与目的地接待团队直接联系', connectTitleEn: 'Talk to our destination team directly',
                connectSub: '扫码添加企业微信客服，咨询地接线路、报价与落地接待；小程序、公众号、视频号将陆续开放。',
                connectSubEn: 'Scan to reach our WeCom support for routes, quotes and ground handling. Mini Program, Official Account and Video Channel are coming soon.',
                wecom: { status: 'live', label: '目的地接待 · 客服', qr: 'img/qr-wecom-xiaoshi.webp',
                         note: '扫码添加企业微信客服，聊聊地接线路、报价与落地接待。',
                         noteEn: 'Scan to add our WeCom support about local reception routes, quotes and ground handling.' } },
    qinzi:    { name: '四季豆亲子', nameEn: 'Beans Journey',
                slogan: '带上课本去旅行', sloganEn: 'Travel with the textbook',
                qr: 'img/qr-sijidou-v2.png', link: '', status: 'live', accent: '#6E8F4E',
                /* 品牌直连（公众号 / 视频号 / 品牌顾问微信）：素材到位已点亮。
                 * kind:'personal' 表示二维码是顾问个人微信（文案写「微信联系」而非「企业微信联系」）。
                 * 配了 wecom 的品牌页才会出现「品牌直连」区。 */
                wecom: { status: 'live', kind: 'personal', label: '亲子品牌顾问', qr: 'img/qr-sijidou-wecom.jpg', link: '',
                         note: '扫码添加亲子品牌顾问，聊聊课程、营地和亲子定制。',
                         noteEn: 'Scan to add our family travel advisor about classes, camps and tailor-made trips.' },
                channels: {
                  official: { status: 'live', name: '四季豆亲子', qr: 'img/qr-sijidou-official.jpg', link: '' },
                  video:    { status: 'live', name: '四季豆亲子游学', qr: 'img/qr-sijidou-video.jpg', link: '' }
                } },
    qinnian:  { name: '青遇独立入口', nameEn: 'Qingyu Portal',
                slogan: '好玩，才好遇见', sloganEn: 'Fun is better together',
                qr: '', link: '', status: 'soon', accent: '#0566A8' },
    leling:   { name: '老友记老好玩儿', nameEn: 'Laoyouji · Great Fun with Old Friends',
                slogan: '老友记，老好玩儿', sloganEn: 'Great fun, with old friends',
                qr: 'img/qr-laoyouji.jpg', link: '#小程序://老友记好玩/qtzghwVtEjnjT1A', status: 'live', accent: '#B23A5E', featured: true,
                wecom: { status: 'live', label: '乐龄品牌顾问', qr: 'img/qr-leling-wecom.png',
                         link: 'https://work.weixin.qq.com/kfid/kfc65c16b1c2d6a598a',
                         note: '添加乐龄品牌顾问，聊聊线路、团期和老友活动。',
                         noteEn: 'Chat with our golden-years advisor about routes, departure dates and club events.' },
                channels: {
                  official: { status: 'live', name: '老友记', qr: 'img/qr-leling-mp.jpg',
                              link: 'https://mp.weixin.qq.com/s/E1XrFABbcY-YdNf5bq7rBQ' },
                  video:    { status: 'live', name: '老友会客厅.', qr: 'img/qr-leling-video.jpg',
                              link: 'https://weixin.qq.com/sph/AmiuSUHAu' }
                } },
    museum:   { name: '博物馆精讲', nameEn: 'Museum Talks',
                slogan: '把宁波的七千年，讲给他听', sloganEn: 'Seven thousand years of Ningbo, told well',
                qr: '', link: '', status: 'soon', accent: '#9A6B2F' },
    tgo:      { name: '四季导行家独立入口', nameEn: 'TGO Tour Companions Portal',
                slogan: '友善 · 专业 · 陪伴每一段旅程', sloganEn: 'Friendly, professional companions for every journey',
                qr: '', link: '', status: 'soon', accent: '#8A6D3B' },
    touyun:   { name: '投资与运作部', nameEn: 'Investment & Operations',
                slogan: '峡谷 · 溶洞 · 雨林', sloganEn: 'Canyons · Caves · Rainforest',
                qr: '', link: '', status: 'soon', accent: '#B07C3A', hideEntrance: true,
                connectTitle: '联系投运项目团队', connectTitleEn: 'Talk to our projects team on WeCom',
                connectSub: '项目考察、合作与投资，添加企业微信直接沟通。二维码筹备中，素材到位即点亮。',
                connectSubEn: 'Reach our projects contact directly on WeCom for site visits, partnerships and investment — QR coming soon.',
                /* 联系人企业微信：素材到位后把 wecom.status 改 live、填 qr（或 link）即点亮。 */
                wecom: { status: 'soon', label: '投运项目合作联系人', qr: '', link: '',
                         note: '添加投运项目合作联系人，聊聊项目考察、合作与投资。',
                         noteEn: 'Add our investment-projects contact to talk visits, partnerships and investment.' },
                channels: {
                  mini: false,
                  official: { status: 'soon', name: '四季游文旅集团' },
                  video:    { status: 'soon', name: '四季游文旅集团' }
                } }
  };

  function brandEntrance(b) {
    const e = BRAND_ENTRANCES[b.id];
    if (!e || e.hideEntrance) return '';
    const live = e.status === 'live' && (e.qr || e.link);
    const name = T(e.name, e.nameEn || e.name);
    const qrBox = e.qr
      ? (e.catalog
        ? `<button type="button" class="be-qr-btn" data-catalog-qr aria-label="${T('点开放大产品目录二维码','Tap to enlarge catalogue QR code')}"><img class="be-qr-img" src="${esc(e.qr)}" alt="${esc(name)} ${T('二维码', 'QR code')}" loading="lazy"></button>`
        : `<img class="be-qr-img" src="${esc(e.qr)}" alt="${esc(name)} ${T('小程序码', 'Mini Program QR code')}" loading="lazy">`)
      : `<span class="be-qr-ph" aria-hidden="true">
           <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
             <path d="M6 22V10a4 4 0 0 1 4-4h12M42 6h12a4 4 0 0 1 4 4v12M58 42v12a4 4 0 0 1-4 4H42M22 58H10a4 4 0 0 1-4-4V42"/>
             <path d="M32 20l9 12-9 12-9-12z" fill="currentColor" stroke="none" opacity=".85"/>
           </svg>
         </span>`;
    const action = e.catalog && e.link
      ? `<a class="btn be-btn" href="${esc(e.link)}" target="_blank" rel="noopener">${T('打开产品目录', 'Open Catalogue')} <i aria-hidden="true">→</i></a>`
      : e.link
      ? `<button type="button" class="btn be-btn" data-mini-link="${esc(e.link)}">${T('打开小程序', 'Open Mini Program')} <i aria-hidden="true">→</i></button>`
      : (live ? '' : `<span class="btn be-btn is-disabled" aria-disabled="true">${T('入口筹备中', 'Coming Soon')}</span>`);
    return `<aside id="channel-entrance" class="brand-entrance rv${e.featured ? ' is-featured' : ''}${live ? ' is-live' : ' is-soon'}" style="--accent:${esc(e.accent || '#C8A45C')}" aria-label="${esc(name)}">
        <div class="be-copy">
          <div class="be-eyebrow"><span>${T('业务入口', 'Business Entrance')}</span><em>${T(e.eyebrowTag || '微信小程序', e.eyebrowTagEn || 'WeChat Mini Program')}</em></div>
          <h3 class="be-name">${esc(name)}</h3>
          <p class="be-slogan">${esc(T(e.slogan, e.sloganEn || e.slogan))}</p>
          <p class="be-note">${live
            ? T(e.note || '订购与报名在小程序完成：扫码进入，产品与班期以小程序实时信息为准。', e.noteEn || 'Booking happens in the mini program — scan to enter; products and schedules there are always current.')
            : T('品牌专属小程序正在筹备，活动与服务入口将在这里开放，敬请期待。', 'The brand\u2019s Mini Program is in preparation — events and services will open here soon.')}</p>
          <div class="be-actions">${action}
            <span class="be-hint">${e.qr ? T(e.hint || '微信扫一扫，即可进入', e.hintEn || 'Scan with WeChat to enter') : T('在微信中搜索小程序名，也可找到我们', 'Search the Mini Program name in WeChat to find us')}</span>
          </div>
        </div>
        <div class="be-qr">
          <div class="be-qr-frame">${qrBox}</div>
          <span class="be-qr-cap">${e.qr ? T(e.qrCap || '微信扫码进入', e.qrCapEn || 'Scan with WeChat') : T('小程序码即将上线', 'QR code coming soon')}</span>
        </div>
      </aside>`;
  }

  /* ---------- 品牌直连（品牌自己的微信入口） ----------
   * 只对 BRAND_ENTRANCES 里配了 wecom 的品牌渲染；先上亲子、乐龄。
   * 拿不到真码时显示设计占位，绝不画假二维码；公众号/视频号按钮点击打开占位说明。
   * 与官网统一的联系页分开：这里只讲本品牌，不用「客服」二字。 */
  const BC_ICON = {
    mini: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 8.5a5.5 5.5 0 1 1 0 11"/><path d="M15 4.5a5.5 5.5 0 1 1 0 11"/><path d="M8 12h4M14 12h2"/></svg>`,
    official: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 9h8M8 12h5"/></svg>`,
    video: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z"/></svg>`,
    wecom: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3H8l-4 3V6Z"/><path d="M10 9h8a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3h-3"/></svg>`
  };

  function brandConnect(b) {
    const e = BRAND_ENTRANCES[b.id];
    if (!e || !e.wecom) return '';
    const w = e.wecom;
    const ch = e.channels || {};
    const brand = T(e.name, e.nameEn || e.name);
    const wlive = w.status === 'live' && (w.qr || w.link);
    const wLabel = w.label || T('品牌顾问', 'Brand Advisor');
    const wNote = w.note ? T(w.note, w.noteEn || w.note)
      : T('添加本品牌顾问，一对一咨询。', 'Chat one-to-one with this brand\u2019s advisor.');
    const wPersonal = w.kind === 'personal';
    const wTitle = wPersonal ? T('微信联系', 'WeChat Contact') : T('企业微信联系', 'WeCom Contact');
    const wHint = wlive
      ? (w.link
        ? T('微信扫码或点开，直接联系 ' + wLabel, 'Scan with WeChat or click to chat with ' + wLabel)
        : T('微信扫码，添加 ' + wLabel, 'Scan with WeChat to add ' + wLabel))
      : T('二维码筹备中，先看本品牌其他入口', 'QR coming soon — explore this brand\u2019s channels');
    const wAction = w.link
      ? `<a class="bc-btn" href="${esc(w.link)}" target="_blank" rel="noopener">${T('点开对话', 'Open chat')} <i aria-hidden="true">→</i></a>`
      : (w.qr
        ? `<button type="button" class="bc-btn" data-brand-channel="wecom" data-brand-id="${esc(b.id)}">${wPersonal ? T('查看微信二维码', 'Show WeChat QR') : T('查看企业微信二维码', 'Show WeCom QR')} <i aria-hidden="true">→</i></button>`
        : `<button type="button" class="bc-btn is-soft" data-brand-channel="wecom" data-brand-id="${esc(b.id)}">${T('了解开通进度', 'See what’s coming')} <i aria-hidden="true">→</i></button>`);
    const wBadge = wlive ? T('已开通', 'Available') : T('筹备中', 'Coming soon');
    const wQr = w.qr
      ? `<img src="${esc(w.qr)}" alt="${esc(brand)} ${wPersonal ? T('微信二维码', 'WeChat QR code') : T('企业微信二维码', 'WeCom QR code')}" loading="lazy">`
      : `<span class="bc-qr-ph" aria-hidden="true">${BC_ICON.wecom}<em>${T('二维码<br>筹备中', 'QR<br>coming soon')}</em></span>`;
    const channelCard = (key, label, name, data) => {
      const live = data && data.status === 'live' && (data.qr || data.link);
      return `<button type="button" class="bc-channel${live ? ' is-live' : ' is-soon'}" data-brand-channel="${key}" data-brand-id="${esc(b.id)}" aria-label="${esc(brand)} ${esc(label)} ${live ? T('已开通', 'available') : T('筹备中', 'coming soon')}">
          <span class="bc-ch-ic" aria-hidden="true">${BC_ICON[key] || ''}</span>
          <span class="bc-ch-copy"><b>${esc(label)}</b><em>${esc(name || brand)}</em></span>
          <span class="bc-ch-state">${live ? T('已开通', 'Live') : T('筹备中', 'Soon')}</span>
          <span class="bc-ch-arrow" aria-hidden="true">→</span>
        </button>`;
    };
    const official = ch.official || { status: 'soon', name: brand };
    const video = ch.video || { status: 'soon', name: brand };
    const mini = { status: e.status, qr: e.qr, link: e.link };
    const miniOn = ch.mini !== false;
    const cTitle = e.connectTitle ? T(e.connectTitle, e.connectTitleEn || e.connectTitle)
      : T(brand + ' · 官方微信入口', brand + ' \u00b7 Official WeChat');
    const cSub = e.connectSub ? T(e.connectSub, e.connectSubEn || e.connectSub)
      : (wPersonal
        ? T('小程序、公众号、视频号与顾问微信，扫码即可直达。', 'Mini Program, Official Account, Video Channel and advisor WeChat — one scan away.')
        : T('小程序、公众号、视频号与企业微信客服，扫码即可直达。', 'Mini Program, Official Account, Video Channel and WeCom support — one scan away.'));
    return `<section id="brand-connect" class="brand-connect rv${wlive ? ' is-live' : ' is-soon'}" style="--accent:${esc(e.accent || '#B23A5E')}" data-brand-id="${esc(b.id)}" aria-label="${T('官方微信', 'Official WeChat')}">
        <div class="bc-head">
          <div class="bc-kicker"><span>OFFICIAL WECHAT</span><em>${T('官方微信', 'Official WeChat')}</em></div>
          <h3>${esc(cTitle)}</h3>
          <p>${esc(cSub)}</p>
        </div>
        <div class="bc-grid">
          <article class="bc-wecom${wlive ? ' is-live' : ' is-soon'}">
            <div class="bc-wecom-copy">
              <div class="bc-label"><span class="bc-seal" aria-hidden="true">${BC_ICON.wecom}</span><span>${wPersonal ? T('本品牌微信联系', 'This Brand on WeChat') : T('本品牌企业微信', 'This Brand\u2019s WeCom')}</span><em>${wBadge}</em></div>
              <h4><span class="bc-wecom-brand">${esc(brand)}</span><span class="bc-wecom-act">${wTitle}</span></h4>
              <p>${esc(wNote)}</p>
              <div class="bc-actions">${wAction}<span class="bc-hint">${esc(wHint)}</span></div>
            </div>
            <button type="button" class="bc-wecom-qr" data-brand-channel="wecom" data-brand-id="${esc(b.id)}" aria-label="${esc(wPersonal ? T('查看微信二维码', 'Show WeChat QR') : T('查看企业微信二维码', 'Show WeCom QR'))}">${wQr}</button>
          </article>
          <div class="bc-channels" role="group" aria-label="${T('品牌渠道', 'Brand channels')}">
            ${miniOn ? channelCard('mini', T('小程序', 'Mini Program'), brand, mini) : ''}
            ${channelCard('official', T('公众号', 'Official Account'), official.name || brand, official)}
            ${channelCard('video', T('视频号', 'Video Channel'), video.name || brand, video)}
          </div>
        </div>
        <p class="bc-foot">${T('以上均为该品牌官方微信入口；集团总机、邮箱等联系方式请见「联系我们」。', 'These are the brand\u2019s official WeChat channels; group phone and email are listed under Contact.')}</p>
      </section>`;
  }

  function closeBrandContact() {
    const m = document.getElementById('bcMask');
    if (!m) return;
    m.classList.remove('show');
    setTimeout(() => m.remove(), 180);
  }

  function openBrandContact(b, key) {
    const e = BRAND_ENTRANCES[b.id];
    if (!e) return;
    const brand = T(e.name, e.nameEn || e.name);
    const wcKey = (e.wecom && e.wecom.kind === 'personal') ? T('微信联系', 'WeChat Contact') : T('企业微信联系', 'WeCom Contact');
    const label = key === 'wecom' ? wcKey
      : key === 'mini' ? T('小程序', 'Mini Program')
      : key === 'official' ? T('公众号', 'Official Account')
      : T('视频号', 'Video Channel');
    const d = key === 'wecom' ? (e.wecom || {})
      : key === 'mini' ? { status: e.status, qr: e.qr, link: e.link }
      : ((e.channels || {})[key] || { status: 'soon' });
    const live = d.status === 'live' && (d.qr || d.link);
    const qrBox = live && d.qr
      ? `<img class="bc-modal-qr" src="${esc(d.qr)}" alt="${esc(brand)} ${esc(label)} ${T('二维码', 'QR code')}">`
      : `<div class="bc-qr-ph is-large" aria-hidden="true">${BC_ICON[key] || BC_ICON.wecom}<em>${T('二维码<br>筹备中', 'QR<br>coming soon')}</em></div>`;
    let tip;
    if (live) {
      const actZh = key === 'wecom' ? '添加' + (e.wecom.label || T('品牌顾问', '品牌顾问'))
        : key === 'mini' ? '进入小程序'
        : key === 'official' ? '关注公众号' : '关注视频号';
      const actEn = key === 'wecom' ? 'add ' + (e.wecom.label || 'the brand advisor')
        : key === 'mini' ? 'open the Mini Program'
        : key === 'official' ? 'follow the Official Account' : 'follow the Video Channel';
      tip = isWx
        ? T('长按识别二维码，' + actZh, 'Press and hold the QR code to ' + actEn)
        : T('打开微信扫一扫，' + actZh, 'Open WeChat Scan to ' + actEn);
    } else {
      tip = T('该入口正在筹备中，二维码到位后会在这里开放。', 'This channel is being prepared — its QR code will open here soon.');
    }
    const w = e.wecom || {};
    const wlive = w.status === 'live' && (w.qr || w.link);
    const extra = [];
    if (key === 'wecom' && live && d.link) extra.push(`<a class="bc-btn" href="${esc(d.link)}" target="_blank" rel="noopener">${T('点开对话', 'Open chat')}</a>`);
    if (key === 'mini' && d.link) extra.push(`<button type="button" class="bc-btn" data-mini-link="${esc(d.link)}">${T('打开小程序', 'Open Mini Program')}</button>`);
    if (key === 'official' && live && d.link) extra.push(`<a class="bc-btn" href="${esc(d.link)}" target="_blank" rel="noopener">${T('阅读公众号文章', 'Read the article')}</a>`);
    if (key === 'video' && live && d.link) extra.push(`<a class="bc-btn" href="${esc(d.link)}" target="_blank" rel="noopener">${T('打开视频号', 'Open Video Channel')}</a>`);
    if (key !== 'wecom' && !live && wlive) extra.push(`<button type="button" class="bc-btn" data-brand-channel="wecom" data-brand-id="${esc(b.id)}">${T('加本品牌企业微信', 'Add brand WeCom')}</button>`);
    const old = document.getElementById('bcMask');
    if (old) old.remove();
    const mask = document.createElement('div');
    mask.id = 'bcMask';
    mask.className = 'bc-mask';
    mask.style.setProperty('--accent', e.accent || '#B23A5E');
    mask.innerHTML = `<div class="bc-modal" role="dialog" aria-modal="true" aria-labelledby="bcTitle">
        <button type="button" class="bc-close" data-bc-close aria-label="${T('关闭', 'Close')}">×</button>
        <div class="bc-kicker"><span>${key === 'wecom' ? 'BRAND WECOM' : 'BRAND CHANNEL'}</span><em>${T('品牌直连', 'Brand Direct')}</em></div>
        <h3 id="bcTitle">${esc(brand)} · ${esc(label)}</h3>
        <div class="bc-stage">${qrBox}</div>
        <p class="bc-tip">${esc(tip)}</p>
        <div class="bc-modal-actions">${extra.join('')}<button type="button" class="bc-ghost" data-bc-close>${T('关闭', 'Close')}</button></div>
      </div>`;
    document.body.appendChild(mask);
    requestAnimationFrame(() => mask.classList.add('show'));
    const closeOnMask = (ev) => { if (ev.target === mask) closeBrandContact(); };
    mask.addEventListener('click', closeOnMask);
  }

  /* ---------- 四季游服务平台（集团唯一主入口 · 筹备预告） ----------
   * Eric 愿景：官网是所有子品牌展示与业务订单的唯一主入口；
   * 各品牌小程序码陆续点亮（见上方 BRAND_ENTRANCES），自建服务平台随后上线。
   * 【平台上线只需一步】把 status 改 'live'、url 填平台地址，
   * 预告带自动变真入口（徽章「已上线」、按钮「进入服务平台」），无需改模板。
   * 与 content.js 解耦，后台 content.json 覆盖内容时预告带照常工作。 */
  const PLATFORM = {
    status: 'soon',            // 'soon' 筹备预告 / 'live' 已上线
    url: '',                   // 平台地址（上线时填，如 https://service.4strip.com/）
    name: '四季游服务平台', nameEn: 'Sijiyou Service Platform',
    slogan: '一站预订 · 全品牌订单 —— 一个入口，走遍四季',
    sloganEn: 'One entrance for every brand \u2014 bookings and orders, all in one place',
    tags: [
      ['行程预订', 'Trip Booking'],
      ['品牌订单', 'Brand Orders'],
      ['会员服务', 'Member Services']
    ]
  };

  function platformTeaser() {
    const e = PLATFORM;
    const live = e.status === 'live' && e.url;
    const action = live
      ? `<a class="btn platform-btn" href="${esc(e.url)}" target="_blank" rel="noopener">${T('进入服务平台', 'Enter the Platform')} <i aria-hidden="true">\u2192</i></a>`
      : `<a class="btn platform-btn" href="#contact">${T('敬请期待', 'Coming Soon')} <i aria-hidden="true">\u00b7</i> ${T('先聊聊', 'Talk to Us')}</a>`;
    return `<aside class="platform-teaser rv${live ? ' is-live' : ' is-soon'}" aria-label="${esc(T(e.name, e.nameEn))}">
        <div class="pt-seal" aria-hidden="true"><span>${live ? T('开', 'Go') : T('筹', 'Soon')}</span></div>
        <div class="pt-copy">
          <div class="pt-eyebrow"><span>SIJIYOU SERVICE PLATFORM</span><em>${live ? T('已上线 · Now Open', 'Now Open') : T('筹 · Opening Soon', 'Opening Soon')}</em></div>
          <h3 class="pt-name">${esc(T(e.name, e.nameEn))}</h3>
          <p class="pt-slogan">${esc(T(e.slogan, e.sloganEn))}</p>
          <div class="pt-tags">${e.tags.map(t => `<span class="pt-tag"><i aria-hidden="true"></i>${esc(T(t[0], t[1]))}${live ? '' : `<small>${T('筹备中', 'in preparation')}</small>`}</span>`).join('')}</div>
        </div>
        <div class="pt-action">${action}
          <span class="pt-hint">${live
            ? T('全品牌预订与订单，一个入口完成', 'Every brand, one entrance')
            : T('平台上线前，预订与合作请先联系我们', 'Until launch, reach us via Contact')}</span>
        </div>
      </aside>`;
  }

  const BRAND_LEAD_EN = {
    qinzi: 'Beans Journey is part of Zhejiang Sijiyou Culture & Tourism Group. We walk alongside more families, writing one warm and empowering growth story after another. The Friday Walking Classroom moves the classroom into nature and the city, so children \u201clearn by doing\u201d together.',
    qinnian: 'Qingyu — looking forward to every meeting. \u201cFun is better together!\u201d We create and witness the encounters of youth through experience, entertainment and friendly competition: joyful, relaxed, trend-setting events led by seasoned young TGOs, so every young traveller steps into the happy world of Qingyu.',
    leling: 'The Laoyouji Life Club is created for the golden-years friends of Ningbo. Whether you have already begun retired life or are preparing for its next chapter, a rich calendar of activities is waiting for you here.',
    museum: 'Two hours, one museum, the whole story of Ningbo. Museum Talks is our new 2027 program: small groups, one storyline per venue and course-grade scripts \u2014 clear for families, deep for golden-years travellers, on-theme for corporate and study groups.',
    tgo: 'Sijiyou Tour Companions Co., Ltd. is a fast-growing subsidiary in which the group invests heavily, offering friendly, professional travel-companion services to diverse clients. Our pioneering TGO (Travel Gentle Organizer) concept rebuilds trust in travel agencies — making the value of our service visible through the people who deliver it.',
    touyun: 'Sijiyou Culture & Tourism Group invests in and operates destinations across China — from the karst caves of Xingyi to a canyon adventure park in Guiyang and a rainforest camp in Xishuangbanna — walking every project from zero to one with funding, brand, TGO services and channel traffic.'
  };
  const BRAND_SEC_EN = {
    '浙江同业服务 · 国内': 'Zhejiang Wholesale · Domestic', '浙江同业服务 · 出境': 'Zhejiang Wholesale · Outbound',
    '浙江同业服务 · 轻旅': 'Zhejiang Wholesale · Light Travel',
    '目的地接待 · 浙江四季游': 'Destination Services · Zhejiang', '目的地接待 · 贵州四季游': 'Destination Services · Guizhou',
    '目的地接待 · 四川四季游': 'Destination Services · Sichuan', '目的地接待 · 印度尼西亚四季游': 'Destination Services · Indonesia',
    '目的地接待 · 四季游入境业务部': 'Destination Services · Inbound Division',
    '浙江四季游': 'Zhejiang Sijiyou', '贵州四季游': 'Guizhou Sijiyou',
    '四川四季游': 'Sichuan Sijiyou', '入境业务部 4Strip': 'Inbound Division 4Strip',
    '我们的价值观': 'Our Values',
    '品牌主张': 'Brand Proposition', '品牌特色': 'Brand Features', '四大产品': 'Four Product Lines',
    '活动亮点': 'Event Highlights', '三大定制': 'Three Signature Programs',
    '关于老友记': 'About Laoyouji', '经营理念': 'Our Philosophy',
    'TGO 标签的含义': 'What TGO Means', '释义 & 定位': 'Definition & Positioning',
    '四大场馆 · 四条主线': 'Four Venues, Four Storylines', '适合谁': 'Who It Is For', '我们的讲法': 'How We Tell It',
    '派遣服务': 'Dispatch Services', '旅行社服务': 'Travel Agency Services',
    '运营合作': 'Operations Partnerships', '商务合作': 'Business Partnerships',
    '我们如何陪跑一个项目': 'How We Walk With a Project'
  };

  const COOP_EN = {
    lead: 'Partnerships | Every Connection Creates New Value for Travel',
    body: 'In a fast-changing travel market, we believe true success grows from win-win partnership. From bespoke experiences and cross-industry resources to supply-chain optimization, we bring more than a decade of industry depth to become your most reliable travel partner.',
    tracks: [
      { name: 'Bespoke Services', tag: 'Tailor-made travel solutions for you',
        items: ['Corporate retreats & bespoke group travel', 'Conferences and events, end to end', 'In-depth programs for study tours, families and golden-years groups', 'Rare-resource access — island weddings, private jets and more'],
        note: 'From a 200-person annual company trip to a niche themed escape, we deliver one-stop bespoke service from resource matching to on-the-ground execution.' },
      { name: 'Cross-Industry Partnerships', tag: 'Win together across industries, amplify brand value',
        items: ['Shared membership benefits and client value-added services', 'Joint marketing: culture & tourism with health, education, sports and more', 'Shared channels — online traffic exchange and offline scene placement'],
        note: 'We empower your client experience with travel products, creating incremental value together with cross-industry brands.' },
      { name: 'Supplier Partnerships', tag: 'Building a quality travel ecosystem together',
        items: ['Destination operators, hotel groups and transport providers', 'Signature experience suppliers — intangible heritage crafts, local cuisine and more'],
        note: 'We select partners rigorously. Suppliers who pass qualification review join our priority recommendation list and receive annual strategic partnership training.' }
    ]
  };


  /* ---------- hash 解析 ---------- */
  function parseHash() {
    const raw = (location.hash || '#home').replace(/^#/, '');
    const [p, qs] = raw.split('?');
    const q = {};
    (qs || '').split('&').filter(Boolean).forEach(kv => {
      const i = kv.indexOf('=');
      const k = i < 0 ? kv : kv.slice(0, i);
      const v = i < 0 ? '' : kv.slice(i + 1);
      q[decodeURIComponent(k)] = decodeURIComponent(v);
    });
    return { path: p || 'home', q };
  }

  /* ---------- 顶部导航 ---------- */
  function renderNav() {
    const nav = document.getElementById('nav');
    nav.innerHTML = C.nav.filter(n => !n.hidden).map((n, ni) => { const no = '<i class="nav-no" aria-hidden="true">0' + (ni + 1) + '</i>';
      if (!n.sub || !n.sub.length) {
        const attr = n.ext ? ' target="_blank" rel="noopener" class="ext"' : '';
        return `<li class="nav-item"><a href="${n.href}"${attr}>${no}${esc(navText(n))}${n.ext ? '<i class="ext-mark">↗</i>' : ''}</a></li>`;
      }
      const subPalette = ['#0566A8', '#B23A5E', '#6E8F4E', '#8A6D3B', '#0A8AC0', '#B5502A', '#5B6ABF'];
      return `<li class="nav-item has-sub">
        <a href="${n.href}" class="sub-toggle">${no}${esc(navText(n))}<i class="caret"></i></a>
        <ul class="submenu"><span class="sub-drop" aria-hidden="true"></span>${n.sub.map((s, i) => {
          const bid = (String(s.href).match(/[?&]id=([\w-]+)/) || [])[1];
          const accent = (bid && BRAND_ENTRANCES[bid] && BRAND_ENTRANCES[bid].accent) || subPalette[i % subPalette.length];
          return `<li style="--sub-accent:${accent}"><a href="${s.href}"><span class="sub-dot" aria-hidden="true"></span>${s.logo ? `<span class="sub-logo-chip"><img class="sub-logo" src="${esc(s.logo)}" alt=""></span>` : ''}<span class="sub-label">${esc(navText(s))}</span><span class="sub-arrow" aria-hidden="true">›</span></a></li>`;
        }).join('')}</ul>
      </li>`;
    }).join('');

    // 移动端：点击父级文字展开二级菜单（同时保留跳转能力：第一次点击展开）
    nav.querySelectorAll('.has-sub > .sub-toggle').forEach(a => {
      a.addEventListener('click', (e) => {
        if (window.innerWidth <= 1024) {
          const li = a.parentElement;
          if (!li.classList.contains('open')) { e.preventDefault(); li.classList.add('open'); }
        }
      });
    });

    const toggle = document.getElementById('navToggle');
    toggle.onclick = () => {
      const open = nav.classList.toggle('open');
      toggle.classList.toggle('active', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? T('关闭菜单', 'Close menu') : T('打开菜单', 'Open menu'));
    };
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      if (!a.classList.contains('sub-toggle')) {
        nav.classList.remove('open');
        const t = document.getElementById('navToggle');
        t.classList.remove('active'); t.setAttribute('aria-expanded', 'false');
      }
    }));

    /* 下拉水滴：液态胶囊在菜单项间平滑滑动跟随 hover/焦点/当前项 */
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    nav.querySelectorAll('.submenu').forEach(menu => {
      const drop = menu.querySelector('.sub-drop'); if (!drop) return;
      const move = (a) => {
        if (!a) { drop.classList.remove('on'); return; }
        const li = a.parentElement;
        drop.style.height = a.offsetHeight + 'px';
        drop.style.transform = `translateY(${li.offsetTop}px)`;
        drop.style.setProperty('--drop-accent', li.style.getPropertyValue('--sub-accent') || '#0A8AC0');
        if (!drop.classList.contains('on')) { drop.classList.add('on'); return; }
        if (!reduced) { drop.classList.remove('stretch'); void drop.offsetWidth; drop.classList.add('stretch'); }
      };
      menu.querySelectorAll('a').forEach(a => {
        a.addEventListener('mouseenter', () => move(a));
        a.addEventListener('focus', () => move(a));
      });
      menu.addEventListener('mouseleave', () => move(menu.querySelector('a.active')));
      menu.addEventListener('focusout', (e) => { if (!menu.contains(e.relatedTarget)) move(menu.querySelector('a.active')); });
    });
  }

  /* ---------- 页脚 ---------- */

  /* ---------- 惊喜层 v7.4：今日四季 · 分享四季 · 山海迷路 ---------- */
  // 24 节气近似日期（月,日），足够做主题氛围；季节按节气归属
  const SOLAR_TERMS = [
    [1,5,'小寒','Minor Cold','winter'],[1,20,'大寒','Major Cold','winter'],
    [2,4,'立春','Start of Spring','spring'],[2,19,'雨水','Rain Water','spring'],
    [3,5,'惊蛰','Awakening of Insects','spring'],[3,20,'春分','Spring Equinox','spring'],
    [4,4,'清明','Pure Brightness','spring'],[4,20,'谷雨','Grain Rain','spring'],
    [5,5,'立夏','Start of Summer','summer'],[5,21,'小满','Grain Buds','summer'],
    [6,5,'芒种','Grain in Ear','summer'],[6,21,'夏至','Summer Solstice','summer'],
    [7,7,'小暑','Minor Heat','summer'],[7,22,'大暑','Major Heat','summer'],
    [8,7,'立秋','Start of Autumn','autumn'],[8,23,'处暑','End of Heat','autumn'],
    [9,7,'白露','White Dew','autumn'],[9,22,'秋分','Autumn Equinox','autumn'],
    [10,8,'寒露','Cold Dew','autumn'],[10,23,'霜降','Frost Descent','autumn'],
    [11,7,'立冬','Start of Winter','winter'],[11,22,'小雪','Minor Snow','winter'],
    [12,7,'大雪','Major Snow','winter'],[12,21,'冬至','Winter Solstice','winter']
  ];
  const SEASON_META = {
    spring:{ zh:'春', en:'Spring', greet:'春山可望，宜出发', greetEn:'Spring hills are calling' },
    summer:{ zh:'夏', en:'Summer', greet:'夏海生风，宜远行', greetEn:'Summer seas, open roads' },
    autumn:{ zh:'秋', en:'Autumn', greet:'秋光正好，宜同行', greetEn:'Autumn light, good company' },
    winter:{ zh:'冬', en:'Winter', greet:'冬藏蓄力，待春归', greetEn:'Winter rests, spring returns' }
  };
  function todaySeason(d) {
    d = d || new Date();
    const m = d.getMonth() + 1, day = d.getDate();
    let cur = SOLAR_TERMS[SOLAR_TERMS.length - 1];
    for (const t of SOLAR_TERMS) { if (m > t[0] || (m === t[0] && day >= t[1])) cur = t; }
    return { term: cur[2], termEn: cur[3], season: cur[4], meta: SEASON_META[cur[4]] };
  }
  let seasonPreview = null;
  function applySeason() {
    const info = todaySeason();
    const season = seasonPreview || info.season;
    document.documentElement.setAttribute('data-season', season);
    return info;
  }
  function seasonSignHtml() {
    const info = todaySeason();
    const meta = SEASON_META[seasonPreview || info.season];
    const label = EN()
      ? `Today · ${info.termEn} — ${meta.greetEn}`
      : `今日 · ${info.term} — ${meta.greet}`;
    return `<button type="button" class="season-sign" data-season-cycle title="${T('点一点，预览四季', 'Tap to preview the seasons')}" aria-label="${esc(label)}">
      <span class="ss-dot" aria-hidden="true"></span><span>${esc(label)}</span><span class="ss-hint">${T('点一点看四季', 'tap for seasons')}</span></button>
      <button type="button" class="season-share" data-share-season>${T('分享四季', 'Share')} ↗</button>`;
  }
  document.addEventListener('click', function (ev) {
    const cyc = ev.target.closest && ev.target.closest('[data-season-cycle]');
    if (cyc) {
      const order = ['spring','summer','autumn','winter'];
      const cur = seasonPreview || todaySeason().season;
      seasonPreview = order[(order.indexOf(cur) + 1) % 4];
      applySeason(); renderFooter();
      const meta = SEASON_META[seasonPreview];
      toast(T(`已切换到${meta.zh}季预览 · ${meta.greet}`, `${meta.en} preview · ${meta.greetEn}`));
      return;
    }
    const sh = ev.target.closest && ev.target.closest('[data-share-season]');
    if (sh) {
      const info = todaySeason();
      const url = location.origin + location.pathname + location.hash;
      const text = EN()
        ? `${info.termEn} · ${info.meta.greetEn} — Zhejiang Sijiyou Culture & Tourism Group. Warmth on Every Journey.`
        : `今日${info.term}，${info.meta.greet}。浙江四季游文旅集团 · 用温暖陪伴每一段旅程。`;
      if (navigator.share) { navigator.share({ title: document.title, text, url }).catch(() => {}); return; }
      const done = () => toast(T('分享文案已复制，去粘贴给朋友吧', 'Share text copied'));
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + url).then(done, done);
      else done();
    }
  });
  function notFoundPage() {
    return `<section class="section notfound"><div class="wrap">
      <div class="nf-season" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
      <p class="nf-code">404</p>
      <h1>${T('山海之间，暂时迷路', 'Lost between mountains and sea')}</h1>
      <p>${T('这一页不在四季的版图里。别担心，旅程从这里重新出发。', 'This page is not on our map of the four seasons. Your journey can restart from here.')}</p>
      <div class="nf-actions"><a class="btn" href="#home">${T('回到首页', 'Back Home')}</a><a class="btn ghost dark" href="#business">${T('看看业务平台', 'Explore Business')}</a></div>
    </div></section>`;
  }

  function renderFooter() {
    footer.innerHTML = `<div class="footer-giant" aria-hidden="true">SIJIYOU<span>四季游</span></div><div class="season-sign-row">${seasonSignHtml()}</div><div class="wrap">
      <div class="footer-top">
        <div class="footer-about">
          <div class="footer-brand"><img src="img/logo-white-v2.png" alt="${T('四季游', 'Sijiyou')}" width="176" height="42"><span class="t">${esc(T(C.brand.name, GROUP_EN))}</span></div>
          <p>${EN() ? `${SLOGAN_EN} · Founded in ${C.brand.founded}, headquartered in Ningbo, Zhejiang` : `${esc(C.brand.slogan)} · 创立于${C.brand.founded}年，总部位于${esc(C.brand.hq)}`}</p>
        </div>
        <div class="footer-nav">
          <h4>${T('快速导航', 'Quick Links')}</h4>
          ${C.nav.slice(1, 5).map(n => `<a href="${n.href}">${esc(navText(n))}</a>`).join('')}
          <a href="#statement">${T('网站声明', 'Site Statement')}</a>
          <a href="#privacy">${T('隐私政策', 'Privacy Policy')}</a>
        </div>
        <div class="footer-contact">
          <h4>${T('公司合作', 'Group Contact')}</h4>
          <p>${T('电话', 'Tel')} <a class="foot-link" href="${telHref(C.contact.tel)}">${esc(C.contact.tel)}</a></p>
          <p>${T('邮箱', 'Email')} <a class="foot-link" href="${mailHref()}">${esc(C.contact.email)}</a></p>
          <p>${T('地址', 'Address')} ${esc(T(C.contact.address, '19F06, Guangbo Guomao Center, Yinzhou District, Ningbo, Zhejiang'))}</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${EN() ? GROUP_EN + '. All rights reserved.' : esc(C.brand.name) + ' 版权所有'}</span>
        <span><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">${esc(C.footer.icp)}</a></span>
        <span>${esc(C.footer.police)}</span>
        ${C.footer.links.map(l => `<a href="${l.url}"${/^https?:/.test(l.url) ? ' target="_blank" rel="noopener"' : ''}>${esc(T(l.label, NAV_EN[l.url] || (l.url === '#statement' ? 'Site Statement' : l.url === '#privacy' ? 'Privacy Policy' : l.label)))}</a>`).join('')}
      </div>
    </div>`;
  }

  /* ---------- 复用片段 ---------- */
  const splitCh = (t) => [...String(t)].map((c,i)=>`<span class="ch" style="--i:${i}">${esc(c)}</span>`).join('');
  const secHead = (en, zh, sub, idx, enTitle, enSub) => `<div class="sec-head rv" data-en="${esc(en)}"><div class="en">${idx ? `<span class="idx">${idx}</span>` : ''}${esc(en)}</div><h2 aria-label="${esc(T(zh, enTitle || zh))}">${splitCh(T(zh, enTitle || zh))}</h2><div class="bar"></div>${sub ? `<p>${esc(T(sub, enSub || sub))}</p>` : ''}</div>`;

  const bizCard = (b) => `<article class="biz-card rv flip-card" id="brand-${b.id}" data-flip="brand" data-id="${b.id}" tabindex="0" role="button" aria-label="${esc(bizText(b,'name'))}">
      <div class="biz-media"><img src="${esc(brandImg(b))}" alt="${esc(bizText(b, 'name'))}" loading="lazy"></div>
      <span class="biz-en">${esc(b.en)}</span>
      ${b.logo ? `<span class="biz-tag"><img src="${esc(b.logo)}" alt="" width="64" height="26"></span>` : ''}
      <div class="biz-body">
        <h4><a href="#brand?id=${b.id}">${esc(bizText(b, 'name'))}</a></h4>
        <div class="desc">${esc(bizText(b, 'desc'))}</div>
        <div class="detail">${esc(bizText(b, 'detail'))}</div>
        <span class="brand-enter">${T('进入品牌页', 'Explore')} <i>→</i></span>
      </div>
    </article>`;

  const coreCard = (b) => `<article class="core-card rv flip-card" id="brand-${b.id}" data-flip="brand" data-id="${b.id}" tabindex="0" role="button" aria-label="${esc(bizText(b,'name'))}">
      <div class="core-media"><img src="${esc(brandImg(b))}" alt="${esc(bizText(b, 'name'))}" loading="lazy"></div>
      <span class="biz-en">${esc(b.en)}</span>
      <div class="core-body">
        <h4><a href="#brand?id=${b.id}">${esc(bizText(b, 'name'))}</a></h4>
        <div class="desc">${esc(bizText(b, 'desc'))}</div>
        <p class="detail">${esc(bizText(b, 'detail'))}</p>
        <span class="brand-enter">${T('进入品牌页', 'Explore')} <i>→</i></span>
      </div>
    </article>`;

  const unitCard = (b) => `<article class="unit-card rv flip-card" id="brand-${b.id}" data-flip="brand" data-id="${b.id}" tabindex="0" role="button" aria-label="${esc(bizText(b,'name'))}">
      <div class="unit-media"><img src="${esc(brandImg(b))}" alt="${esc(bizText(b, 'name'))}" loading="lazy"></div>
      <span class="biz-en">${esc(b.en)} · ${T('执行部门', 'OPERATIONS')}</span>
      <div class="unit-body">
        <h4><a href="#brand?id=${b.id}">${esc(bizText(b, 'name'))}</a></h4>
        <div class="desc">${esc(bizText(b, 'desc'))}</div>
        <p class="detail">${esc(bizText(b, 'detail'))}</p>
        <span class="brand-enter">${T('进入品牌页', 'Explore')} <i>→</i></span>
      </div>
    </article>`;

  const bizBlocks = () => {
    const core = C.business.filter(b => b.tier === 'core');
    const brand = C.business.filter(b => b.tier === 'brand');
    const unit = C.business.filter(b => b.tier === 'unit');
    return `<div class="biz-tier-label"><span>${T('一 · 核心业务', 'I · Core Business')}</span></div>
      <div class="biz-core">${core.map(coreCard).join('')}</div>
      <div class="biz-tier-label"><span>${T('二 · 品牌矩阵', 'II · Brand Portfolio')}</span></div>
      <div class="biz-row">${brand.map(bizCard).join('')}</div>
      ${unit.map(unitCard).join('')}`;
  };

  const newsItem = (n) => {
    const d = String(n.date || '').split('-');
    const dateHtml = d.length === 3
      ? `<span class="date"><b>${esc(d[2])}</b><span>${esc(d[0])}.${esc(d[1])}</span></span>`
      : `<span class="date"><span>${esc(n.date)}</span></span>`;
    return `<a class="news-item" href="${n.url}" target="_blank" rel="noopener">
      ${dateHtml}
      <span class="title">${esc(n.title)}</span>
      <span class="arrow">→</span></a>`;
  };

  const caseCard = (c) => `<figure class="case-card rv flip-card" data-flip="case" data-img="${esc(c.img)}" data-title="${esc(c.title)}" data-cat="${c.cat}" tabindex="0" role="button" aria-label="${esc(c.title)}"><div class="img"><img src="${c.img}" alt="${esc(c.title)}" loading="lazy"><span class="case-tag">${c.cat === 'brand' ? T('品牌活动', 'Brand Campaign') : T('主题活动', 'Themed Event')}</span></div><figcaption class="cap">${esc(c.title)}</figcaption></figure>`;

  const tabs = (items, active) => `<div class="tabs liquid-tabs"><span class="liquid-pill" aria-hidden="true"></span>${items.map(t => `<a class="tab ${t.key === active ? 'active' : ''}" href="${t.href}">${esc(t.label)}</a>`).join('')}</div>`;

  const pageHero = (crumb, title, en) => `<section class="page-hero" data-en="${esc(en)}"><div class="wrap">
      <div class="breadcrumb">${T('首页', 'Home')} / ${esc(crumb)}</div>
      <h1>${esc(title)}</h1><p>${esc(en)}</p>
    </div></section>`;


  const partnersWall = () => (C.partners && C.partners.length) ? `
    <section class="section partners-sec" id="partners">
      <div class="wrap">
        ${secHead('PARTNERS', '合作伙伴', null, null, 'Our Partners')}
        <div class="partners-grid">${C.partners.map(p => `<figure class="partner-card rv"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy"></figure>`).join('')}</div>
      </div>
    </section>` : '';

  /* ---------- 首页 ---------- */
  function home() {
    return `
    <section class="hero" id="hero"><div class="hero-glow" aria-hidden="true"><i></i><i></i><i></i></div><div class="hero-ripple" aria-hidden="true"></div>
      ${C.hero.map((s, i) => { const small = s.img.replace('-1600.webp', '-900.webp'); const hasSmall = small !== s.img;
        return `<div class="hero-slide ${i === 0 ? 'active' : ''}"${s.lqip ? ` style="background-image:url(${s.lqip})"` : ''}><img alt="" onload="this.classList.add('loaded')" ${i === 0 ? `src="${s.img}" ${hasSmall ? `srcset="${small} 900w, ${s.img} 1600w" sizes="100vw"` : ''} fetchpriority="high"` : `data-src="${s.img}" ${hasSmall ? `data-srcset="${small} 900w, ${s.img} 1600w" data-sizes="100vw"` : ''}`}></div>`; }).join('')}
      <div class="hero-inner"><div class="hero-glass">
        <div class="hero-eyebrow">${esc(C.brand.nameEn)}</div>
        <h1>${esc(heroText(0).title)}</h1>
        <p>${esc(heroText(0).sub)}</p>
        <div class="hero-cta">
          <a class="btn" href="${C.heroCta.primary.href}">${esc(T(C.heroCta.primary.label, 'Explore Our Business'))} →</a>
          <a class="btn ghost" href="${C.heroCta.secondary.href}">${esc(T(C.heroCta.secondary.label, 'Partner With Us'))}</a>
        </div>
      </div></div>
      <div class="hero-side" aria-hidden="true">${T('山海之间 · 四季皆游', 'MOUNTAINS · SEA · FOUR SEASONS')}</div>
      <div class="hero-controls">
        <span class="hero-count"><b id="heroCur">01</b> / ${String(C.hero.length).padStart(2, '0')}</span>
        <div class="hero-dots">${C.hero.map((_, i) => `<button class="${i === 0 ? 'active' : ''}" data-i="${i}" aria-label="${T('第', 'Slide ')}${i + 1}${T('张', '')}"></button>`).join('')}</div>
      </div>
      <ul class="hero-trust">
        <li>${EN() ? `Founded ${C.brand.founded} · Ningbo, Zhejiang` : `${C.brand.founded} 年创立 · 浙江宁波`}</li>
        <li>${T('浙江省百强旅行社', 'Top 100 Travel Agencies in Zhejiang')}</li>
        <li>${T('四星级品质旅行社', 'Four-Star Quality Travel Agency')}</li>
        <li>${T('200+ 专业团队', '200+ Travel Professionals')}</li>
      </ul>
    </section>

    <section class="section" id="about">
      <div class="wrap">
        <div class="about-grid">
          <div class="about-visual rv">
            <img src="${C.about.introImage}" alt="${T('四季游文旅集团 · 山海之间', 'Sijiyou Group · Between Mountains & Sea')}" loading="lazy">
            <div class="badge">${C.brand.founded} · ${esc(T(C.brand.hq, 'Ningbo, Zhejiang'))}</div>
          </div>
          <div class="about-copy rv">
            <div class="sec-head" data-en="ABOUT" style="margin-bottom:26px">
              <div class="en"><span class="idx">01</span>ABOUT US</div><h2>${T('集团介绍', 'About the Group')}</h2><div class="bar"></div>
            </div>
            <p class="lead">${esc(T(C.about.lead, ABOUT_EN.lead))}</p>
            <p>${esc(T(C.about.body, ABOUT_EN.body))}</p>
            <p>${esc(T(C.about.brandMatrix, ABOUT_EN.brandMatrix))}</p>
            <a class="btn" href="#about" style="margin-top:14px">${T('了解更多', 'Learn More')}</a>
          </div>
        </div>
        <div class="stats-grid rv">
          ${C.about.stats.map((s, i) => `<div class="stat"><div class="num" data-count="${esc(s.num)}">${esc(s.num)}</div><div class="label">${esc(T(s.label, STATS_EN[i] || s.label))}</div><div class="stat-season" aria-hidden="true">${[0,1,2,3].map(k=>`<i class="${k===i%4?'on s'+k:''}"></i>`).join('')}</div></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="brand-rail-sec" aria-label="${T('品牌矩阵','Brand Portfolio')}">
      <div class="rail-head"><span>${T('拖动探索 · 品牌矩阵','Drag to explore · Brand Portfolio')}</span><i></i></div>
      <div class="brand-rail" id="brandRail">${C.business.map(b=>`<a class="rail-chip" style="--accent:${(BRAND_ENTRANCES[b.id]||{}).accent||'#C8A45C'}" href="#brand?id=${b.id}"><img class="rail-img" src="${esc(brandImg(b))}" alt="" loading="lazy" draggable="false"><span class="rail-shade" aria-hidden="true"></span><span class="rail-text"><b>${esc(bizText(b,'name'))}</b><span>${esc(b.en)}</span><em>${esc(bizText(b,'desc'))}</em></span></a>`).join('')}</div>
    </section>
    <div class="wave-sep" aria-hidden="true"><svg viewBox="0 0 1440 90" preserveAspectRatio="none"><path d="M0,55 C240,95 480,10 720,45 C960,80 1200,15 1440,50 L1440,90 L0,90 Z"/></svg></div>
    <section class="section dark" id="business">
      <div class="wrap">
        ${secHead('BUSINESS PLATFORM', '业务平台', '核心业务 + 品牌矩阵 + 执行部门，覆盖旅游全产业链', '02', 'Business Platform', 'Core business, brand portfolio and operations division — covering the entire travel value chain')}
        ${bizBlocks()}
      </div>
    </section>

    <section class="section" id="news">
      <div class="wrap">
        ${secHead('NEWS', '新闻中心', null, '03', 'Newsroom')}
        ${(() => { const a = C.news.filter(n => n.cat === 'info'); const f = a[0];
          return `<a class="news-feature rv" href="${f.url}" target="_blank" rel="noopener">
            <span class="nf-tag">${T('最新动态', 'Latest')}</span>
            <h3>${esc(f.title)}</h3>
            <span class="nf-meta">${esc(f.date)} · ${T('阅读原文', 'Read the story')} →</span>
          </a>
          <div class="news-list">${a.slice(1, 6).map(newsItem).join('')}</div>`; })()}
        <div class="more-row"><a class="link-more" href="#news">${T('查看全部资讯', 'View All News')} →</a><a class="link-more" href="#news?cat=honor">${T('四季荣誉', 'Honors & Awards')} →</a></div>
      </div>
    </section>

    <section class="section alt" id="cases">
      <div class="wrap">
        ${secHead('CASE STUDY', '活动案例', null, '04', 'Case Studies')}
        <div class="case-grid">${C.cases.map(caseCard).join('')}</div>
        <div class="more-row"><a class="link-more" href="#cooperation?cat=brand">${T('查看全部案例', 'View All Cases')} →</a></div>
      </div>
    </section>

    <section class="section" id="moments">
      <div class="wrap">
        ${secHead('MOMENTS', '四季风采', '一起走过的四季，是四季游最珍贵的风景', '05', 'Moments', 'The seasons we have travelled together are our most treasured scenery')}
        <div class="photo-wall home">
          ${C.moments.photos.filter(p => p.img !== C.about.introImage && !C.cases.some(c => c.img === p.img) && !C.business.some(b => brandImg(b) === p.img || b.img === p.img)).slice(0, 4).map(p => `<figure class="photo rv flip-card" data-flip="photo" data-img="${esc(p.img)}" data-title="${esc(p.cap)}" tabindex="0" role="button" aria-label="${esc(p.cap)}"><img src="${p.img}" alt="${esc(p.cap)}" loading="lazy"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')}
        </div>
        <div class="more-row"><a class="link-more" href="#news?cat=time">${T('四季时光', 'Good Times')} →</a><a class="link-more" href="#news?cat=charity">${T('四季公益', 'Public Welfare')} →</a></div>
        ${platformTeaser()}
      </div>
    </section>

    ${partnersWall()}
    <section class="cta-band">
      <div class="wrap">
        <h2>${esc(T(C.cooperation.lead, COOP_EN.lead))}</h2>
        <p>${esc(T(C.cooperation.body, COOP_EN.body))}</p>
        <a class="btn" href="#cooperation">${T('商务合作', 'Partner With Us')}</a>
      </div>
    </section>`;
  }

  /* ---------- 集团介绍页 ---------- */
  function aboutPage(q) {
    const defs = [
      ['intro', '四季游简介', 'PROFILE', 'Profile'],
      ['history', '荣誉历程', 'MILESTONES', 'Milestones'],
      ['culture', '企业文化', 'CULTURE', 'Culture'],
      ['org', '组织架构', 'ORGANIZATION', 'Organization']
    ];
    const cur = defs.find(d => d[0] === q.sec);
    const tabBar = tabs(defs.map(d => ({ key: d[0], label: T(d[1], d[3]), href: '#about?sec=' + d[0] })), q.sec || '');
    const blocks = {
      intro: `<section class="section" id="intro">
      <div class="wrap">
        <div class="about-grid">
          <figure class="about-visual rv"><img src="${C.about.introImage}" alt="${T('四季游文旅集团 · 山海之间', 'Sijiyou Group · Between Mountains & Sea')}" loading="lazy"><figcaption>${T('山海之间 · 四季皆游', 'Between mountains & sea · Every season, a journey')}</figcaption></figure>
          <div class="about-copy rv">
            <h3>${T('四季游文旅集团', GROUP_EN)}</h3>
            <p class="lead dropcap">${esc(T(C.about.lead, ABOUT_EN.lead))}</p>
            <p>${esc(T(C.about.body, ABOUT_EN.body))}</p>
            <blockquote class="about-quote">${T('用温暖陪伴每一段旅程', 'Warmth on Every Journey')}</blockquote>
            <p>${esc(T(C.about.brandMatrix, ABOUT_EN.brandMatrix))}</p>
            <p>${esc(T(C.about.philosophy, ABOUT_EN.philosophy))}</p>
          </div>
        </div>
        <div class="stats-grid">${C.about.stats.map((s, i) => `<div class="stat"><div class="num">${esc(s.num)}</div><div class="label">${esc(T(s.label, STATS_EN[i] || s.label))}</div></div>`).join('')}</div>
      </div>
    </section>`,
      history: `<section class="section alt" id="history">
      <div class="wrap">
        ${secHead('MILESTONES', '荣誉历程', null, null, 'Milestones')}
        <div class="timeline" id="tlDyn"><div class="tl-rail" aria-hidden="true"><i class="tl-progress"></i></div>${C.about.timeline.map((t, i) => `<div class="tl-item ${i % 2 ? 'right' : 'left'}"><span class="tl-dot" aria-hidden="true"></span><div class="tl-card"><div class="year">${esc(t.year)}</div><div class="text">${esc(t.text)}</div></div></div>`).join('')}</div>
      </div>
    </section>`,
      culture: `<section class="section" id="culture">
      <div class="wrap">
        ${secHead('CULTURE', '企业文化', null, null, 'Culture')}
        <figure class="about-band rv"><img src="img/8bd6b9882e-opt.webp" alt="${T('团队文化 · 长桌交流', 'Team culture')}" loading="lazy"><figcaption>${T('团队文化 · 长桌交流', 'Team culture · Long-table conversations')}</figcaption></figure>
        <div class="culture-grid">${C.about.culture.map((c, i) => `<div class="culture-item"><div class="k">${esc(T(c.k, (CULTURE_EN[i] || {}).k || c.k))}</div><div class="v">${esc(T(c.v, (CULTURE_EN[i] || {}).v || c.v))}</div></div>`).join('')}</div>
      </div>
    </section>`,
      org: `<section class="section alt" id="org">
      <div class="wrap">
        ${secHead('ORGANIZATION', '组织架构', '总部 + 分公司 + 业务中心 + 品牌矩阵', null, 'Organization', 'Headquarters + branches + business centers + brand portfolio')}
        <div class="org-top rv"><span class="org-seal" aria-hidden="true">${T('总', 'HQ')}</span><div><b>${T('浙江四季游文旅集团', GROUP_EN)}</b><small>${T('宁波总部 · 2013', 'Ningbo HQ · Since 2013')}</small></div></div>
        <div class="org-grid">
          ${C.about.org.map((o, gi) => `<div class="org-col rv"><div class="org-head"><i aria-hidden="true">${String(gi + 1).padStart(2, '0')}</i>${esc(T(o.group, (ORG_EN[gi] || {}).group || o.group))}</div><ul>${o.items.map((it, ii) => `<li>${esc(T(it, ((ORG_EN[gi] || {}).items || [])[ii] || it))}</li>`).join('')}</ul></div>`).join('')}
        </div>
      </div>
    </section>`
    };
    if (cur) {
      return `
    ${pageHero(T('集团介绍', 'About Us') + ' / ' + T(cur[1], cur[3]), T(cur[1], cur[3]), cur[2])}
    <section class="section"><div class="wrap">${tabBar}</div></section>
    ${blocks[cur[0]]}`;
    }
    return `
    ${pageHero(T('集团介绍', 'About Us'), T('集团介绍', 'About the Group'), 'ABOUT SIJIYOU')}
    <section class="section"><div class="wrap">${tabBar}</div></section>
    ${defs.map(d => blocks[d[0]]).join('')}`;
  }

  /* ---------- 业务页 ---------- */
  function businessPage(q) {
    return `
    ${pageHero(T('业务平台', 'Business Platform'), T('业务平台', 'Business Platform'), 'BUSINESS PLATFORM')}
    <section class="section dark">
      <div class="wrap">
        ${bizBlocks()}
      </div>
    </section>`;
  }

  /* ---------- 新闻页 ---------- */
  function newsPage(q) {
    const cat = q.cat || 'info';
    const tabBar = tabs([
      { key: 'info', label: T('四季游资讯', 'Company News'), href: '#news?cat=info' },
      { key: 'honor', label: T('四季荣誉', 'Honors & Awards'), href: '#news?cat=honor' },
      { key: 'time', label: T('四季时光', 'Good Times'), href: '#news?cat=time' },
      { key: 'charity', label: T('四季公益', 'Public Welfare'), href: '#news?cat=charity' }
    ], cat);
    const metas = {
      info: [T('四季游资讯', 'Company News'), 'NEWS & INSIGHTS'],
      honor: [T('四季荣誉', 'Honors & Awards'), 'HONORS & AWARDS'],
      time: [T('四季时光', 'Good Times'), 'GOOD TIMES'],
      charity: [T('四季公益', 'Public Welfare'), 'PUBLIC WELFARE']
    };
    const meta = metas[cat] || metas.info;
    const hero = q.cat
      ? pageHero(T('新闻资讯', 'News') + ' / ' + meta[0], meta[0], meta[1])
      : pageHero(T('新闻资讯', 'News'), T('新闻资讯', 'News & Insights'), 'NEWS & INSIGHTS');
    // 20261225g 四季风采并入新闻资讯：时光 / 公益两个标签沿用照片墙 + 公众号文章列表
    if (cat === 'time' || cat === 'charity') {
      const posts = cat === 'charity' ? C.moments.charity : C.moments.time;
      return `
    ${hero}
    <section class="section">
      <div class="wrap">
        ${tabBar}
        <div class="photo-wall">
          ${C.moments.photos.map(p => `<figure class="photo rv flip-card" data-flip="photo" data-img="${esc(p.img)}" data-title="${esc(p.cap)}" tabindex="0" role="button" aria-label="${esc(p.cap)}"><img src="${p.img}" alt="${esc(p.cap)}" loading="lazy"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')}
        </div>
        <div class="news-list" style="margin-top:36px">
          ${posts.map(p => `<a class="news-item" href="${p.url}" target="_blank" rel="noopener"><span class="title">${esc(p.title)}</span><span class="arrow">→</span></a>`).join('')}
        </div>
      </div>
    </section>`;
    }
    const list = C.news.filter(n => n.cat === cat);
    return `
    ${hero}
    <section class="section">
      <div class="wrap">
        ${tabBar}
        ${(() => { const f = list[0]; const rest = list.slice(1); const head = rest.slice(0, 4); const tail = rest.slice(4);
          return `<a class="news-feature rv" href="${f.url}" target="_blank" rel="noopener">
            <span class="nf-tag">${T('最新动态', 'Latest')}</span>
            <h3>${esc(f.title)}</h3>
            <span class="nf-meta">${esc(f.date)} · ${T('阅读原文', 'Read the story')} →</span>
          </a>
          <div class="news-list">${head.map(newsItem).join('')}</div>
          ${tail.length ? `<div class="news-fold" hidden><div class="news-list">${tail.map(newsItem).join('')}</div></div>
          <div class="more-row"><button type="button" class="link-more news-toggle" data-news-toggle aria-expanded="false">${T('展开全部', 'Show All')}（${T('共', '')} ${list.length} ${T('条', 'stories')}）⌄</button></div>` : ''}`; })()}
      </div>
    </section>`;
  }

  /* ---------- 案例页（20261225g 已并入商务合作，旧路由转交） ---------- */
  function casesPage(q) {
    return cooperationPage({ cat: q && q.cat ? q.cat : 'brand', _fromCases: true });
  }

  /* ---------- 四季风采（20261225g 已并入新闻资讯，旧路由转交） ---------- */
  function momentsPage(q) {
    return newsPage({ cat: q && q.cat ? q.cat : 'time' });
  }

  /* ---------- 合作页（20261225g：合作方向 + 品牌活动 / 主题活动案例，原活动案例并入） ---------- */
  function cooperationPage(q) {
    const cat = (q && q.cat) || 'all';
    const isCase = cat === 'brand' || cat === 'theme';
    const tabBar = tabs([
      { key: 'all', label: T('合作方向', 'How We Partner'), href: '#cooperation' },
      { key: 'brand', label: T('品牌活动', 'Brand Campaigns'), href: '#cooperation?cat=brand' },
      { key: 'theme', label: T('主题活动', 'Themed Events'), href: '#cooperation?cat=theme' }
    ], cat);
    const label = cat === 'brand' ? T('品牌活动', 'Brand Campaigns') : (cat === 'theme' ? T('主题活动', 'Themed Events') : T('合作方向', 'How We Partner'));
    const hero = isCase
      ? pageHero(T('商务合作', 'Partnerships') + ' / ' + label, label, cat === 'brand' ? 'BRAND CAMPAIGNS' : 'THEME EVENTS')
      : pageHero(T('商务合作', 'Partnerships'), T('商务合作', 'Partner With Us'), 'COOPERATION');
    if (isCase) {
      const list = C.cases.filter(c => c.cat === cat);
      return `
    ${hero}
    <section class="section">
      <div class="wrap">
        ${tabBar}
        <div class="case-grid${list.length <= 2 ? ' few' : ''}">${list.map(caseCard).join('')}</div>
        <div style="text-align:center;margin-top:40px"><a class="btn" href="#cooperation">${T('查看合作方向', 'How We Partner')} →</a> <a class="btn ghost dark" href="#contact">${T('联系我们', 'Contact Us')}</a></div>
      </div>
    </section>`;
    }
    return `
    ${hero}
    <section class="section">
      <div class="wrap" style="max-width:980px">
        ${tabBar}
        <div class="coop-lead">
          <h3>${esc(T(C.cooperation.lead, COOP_EN.lead))}</h3>
          <p class="lead">${esc(T(C.cooperation.body, COOP_EN.body))}</p>
        </div>
        <div class="coop-grid">
          ${C.cooperation.tracks.map((t, ti) => { const e = COOP_EN.tracks[ti] || {}; return `<article class="coop-card">
            <h4>${esc(T(t.name, e.name || t.name))}</h4>
            <div class="tag">${esc(T(t.tag, e.tag || t.tag))}</div>
            <ul>${t.items.map((it, ii) => `<li>${esc(T(it, (e.items || [])[ii] || it))}</li>`).join('')}</ul>
            <p class="note">${esc(T(t.note, e.note || t.note))}</p>
            <div class="tel">${T('专线', 'Direct line')} <b>${esc(t.tel)}</b></div>
          </article>`; }).join('')}
        </div>
        <div style="text-align:center;margin-top:40px"><a class="btn" href="#contact">${T('联系我们', 'Contact Us')}</a> <a class="btn ghost dark" href="#cooperation?cat=brand">${T('看看我们做过的活动', 'See Our Case Studies')} →</a></div>
      </div>
    </section>
    ${partnersWall()}`;
  }

  /* ---------- 联系页 ---------- */
  function contactPage() {
    return `
    ${pageHero(T('联系我们', 'Contact'), T('联系我们', 'Contact Us'), 'CONTACT US')}
    <section class="section">
      <div class="wrap">
        <p class="lead contact-intro">${esc(T(C.contact.intro || '', 'Partners, clients and media friends — we look forward to hearing from you.'))}</p>
        <div class="contact-grid">
          <a class="contact-card action" href="${telHref(C.contact.tel)}" aria-label="${T('拨打咨询电话','Call enquiries')} ${esc(C.contact.tel)}"><h4>${T('咨询电话', 'ENQUIRIES')}</h4><p><b>${esc(C.contact.tel)}</b></p><p>${T('产品咨询 9:00-18:00', 'Product enquiries 9:00-18:00')}</p><span class="cc-hint">${T('点开拨打','Tap to call')} →</span></a>
          <a class="contact-card action" href="${telHref(C.contact.mobile)}" aria-label="${T('拨打商务合作电话','Call partnerships')}"><h4>${T('商务合作', 'PARTNERSHIPS')}</h4><p><b>${esc(T(C.contact.mobile, '13586607995 (Mr. Wang, partnerships — 24-hour response)'))}</b></p><span class="cc-hint">${T('点开拨打','Tap to call')} →</span></a>
          <a class="contact-card action" href="${mailHref()}" aria-label="${T('发送邮件','Send email')} ${esc(C.contact.email)}"><h4>${T('电子邮箱', 'EMAIL')}</h4><p><b>${esc(C.contact.email)}</b></p>${C.contact.email2 ? `<p>${esc(C.contact.email2)}</p>` : ''}<span class="cc-hint">${T('点开写信','Tap to write')} →</span></a>
          <div class="contact-card"><h4>${T('总部地址', 'HEAD OFFICE')}</h4><p><b>${esc(T(C.contact.address, '19F06, Guangbo Guomao Center, Yinzhou District, Ningbo, Zhejiang'))}</b></p><p>${esc(T(C.contact.visit || '', 'Visit our head office or regional offices by appointment:'))}</p><p>${T('开放时间：', 'Hours: ')}${esc(T(C.contact.hours, 'Mon-Fri 8:40-17:30 (please book one day ahead)'))}</p></div>
        </div>
        <div class="cs-row"><a class="btn cs-btn" href="${C.contact.customerService}" target="_blank" rel="noopener"><span class="cs-dot" aria-hidden="true"></span>${T('在线客服咨询', 'Online Customer Service')}<span class="cs-sub">${T('企业微信 · 点开即聊','WeChat Work · Tap to chat')}</span></a></div>
      </div>
    </section>`;
  }

  /* ---------- 法务页 ---------- */
  function legalPage(key) {
    const L = C.legal[key];
    return `
    ${pageHero(T(L.title, key === 'privacy' ? 'Privacy Policy' : 'Site Statement'), T(L.title, key === 'privacy' ? 'Privacy Policy' : 'Site Statement'), key === 'privacy' ? 'PRIVACY POLICY' : 'STATEMENT')}
    <section class="section">
      <div class="wrap legal">
        <p class="legal-meta">${T('更新日期：', 'Last updated: ')}${esc(L.updated)}　|　${T('浙江四季游文旅集团有限公司', 'Zhejiang Sijiyou Culture & Tourism Group Co., Ltd.')}</p>
        <p class="legal-intro">${esc(L.intro)}</p>
        ${L.sections.map(s => `<h3>${esc(s.h)}</h3>${s.p.map(p => `<p>${esc(p)}</p>`).join('')}`).join('')}
        <div class="legal-foot">${T('如对本声明 / 隐私政策有任何疑问，请联系：', 'Questions about this statement / privacy policy? Contact us: ')}<a class="foot-link dark" href="${mailHref()}">${esc(C.contact.email)}</a>　<a class="foot-link dark" href="${telHref(C.contact.tel)}">${esc(C.contact.tel)}</a></div>
      </div>
    </section>`;
  }

  /* ---------- 品牌详情页 ---------- */
  function brandPage(q) {
    const id = q.id || 'tongye';
    const b = C.business.find(x => x.id === id) || C.business[0];
    const pg = (C.brandPages || {})[b.id] || {};
    const others = C.business.filter(x => x.id !== b.id);
    const isProj = Array.isArray(b.projects) && b.projects.length > 0;
    const isTy = b.id === 'touyun';
    const isMd = b.id === 'mudidi'; // 目的地接待杂志风（20261225j，与产品详情页一致）
    const isTongyePosters = b.id === 'tongye' && Array.isArray(b.posters) && b.posters.length > 0; // 产品上移首屏（Eric 20261225）

    // 20261225f 目的地接待：四个子公司各成一段（编号 + 名称 + 文字 + 该段产品网格），不再折叠
    const inlineProd = !!pg.inlineProducts;
    const firstGridSi = inlineProd ? pg.sections.findIndex(s => s.groupKey && (b.products || []).some(t => t.group === s.groupKey)) : -1;
    const secGrid = (sec, si) => {
      if (!inlineProd || !sec.groupKey) return '';
      const items = (b.products || []).filter(t => t.group === sec.groupKey);
      if (!items.length) return '';
      return `<div class="brand-sec-grid"${si === firstGridSi ? ' id="channel-products"' : ''}><div class="tour-grid${items.length <= 2 ? ' few' : ''}" data-product-grid="${b.id}-${esc(sec.groupKey)}">${items.map((t) => prodCard(t, { brand: b.id, idx: (b.products || []).indexOf(t) }, b)).join('')}</div></div>`;
    };
    const quotes = pg.sections ? pg.sections.map((sec, si) => {
      // 同业品牌段精简：首段露出，其余折叠展开，产品尽早露出（原文不删）
      const ps = sec.p || [];
      const tail = `${ps.slice(1).map(t => `<p>${esc(t)}</p>`).join('')}
        ${sec.listTitle ? `<div class="brand-list-title">${esc(sec.listTitle)}</div>` : ''}
        ${sec.list ? `<ul class="brand-list">${sec.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`;
      const bodyHtml = b.id === 'tongye' && (ps.length > 1 || sec.list)
        ? `${ps.slice(0, 1).map(t => `<p>${esc(t)}</p>`).join('')}<details class="tongye-more"><summary>${T('展开介绍', 'Read more')}</summary>${tail}</details>`
        : `${ps.map(t => `<p>${esc(t)}</p>`).join('')}${tail.replace(ps.slice(1).map(t => `<p>${esc(t)}</p>`).join(''), '')}`;
      return `
      <section class="brand-sec${sec.groupKey && inlineProd ? ' has-products' : ''}">
        ${sec.h ? `<h3>${esc(T(sec.h, BRAND_SEC_EN[sec.h] || sec.h))}</h3>` : ''}
        ${sec.sub ? `<p class="brand-sub">${esc(sec.sub)}</p>` : ''}
        ${(sec.quotes || []).map(x => `<div class="brand-quote"><span class="k">${esc(x.k)}</span><span class="v">${esc(x.v)}</span></div>`).join('')}
        ${bodyHtml}
        ${secGrid(sec, si)}
      </section>`;
    }).join('') : '';

    const ht = EN() ? { en: b.en, title: bizText(b, 'name') + ' · ' + bizText(b, 'desc'), sub: bizText(b, 'detail') } : (pg.heroText || { en: b.en, title: b.name, sub: b.desc });
    return `<section class="brand-hero${pg.heroText ? ' is-text' : ''} hero-${b.id}${isTy ? ' is-touyun' : ''}${isMd ? ' is-mudidi-hero' : ''}">
        <img src="${pg.banner || b.img}" alt="${esc(bizText(b, 'name'))} · ${esc(bizText(b, 'desc'))}"${pg.heroPos ? ` style="object-position:${pg.heroPos}"` : ''}>
        <div class="brand-crumb"><div class="wrap">
          <a href="#home">${T('首页', 'Home')}</a><i>/</i><a href="#business">${T('业务平台', 'Business Platform')}</a><i>/</i><em>${esc(bizText(b, 'name'))}</em>
        </div></div>
        <div class="brand-hero-txt"><div class="wrap">
          ${b.logo ? `<span class="brand-mark"><img src="${esc(b.logo)}" alt="${esc(bizText(b, 'name'))} logo"></span>` : ''}
          <span class="en">${esc(ht.en)}</span>
          <h2>${esc(ht.title)}</h2>
          <p>${esc(ht.sub)}</p>
          ${isTy ? `<div class="ty-hero-meta rv">
            <div><b>03</b><span>${T('代表项目', 'Signature Projects')}</span></div>
            <div><b>02</b><span>${T('省份布局 · 贵州 / 云南', 'Guizhou / Yunnan')}</span></div>
            <div><b>0→1</b><span>${T('陪跑全程', 'Zero to One, Together')}</span></div>
          </div>` : ''}
        </div></div>
        ${isMd ? `<div class="md-vert" aria-hidden="true">${T('书藏古今 · 民国故里 · 海天佛国', 'BOOKS · HOMELAND · SEA OF BUDDHA')}</div>
        <div class="md-credit">${T('封面 · 四明山丹山石壁', 'Cover · Siming Mountains')} <span>Photo: Siyuwj / Wikimedia Commons · CC BY-SA 4.0</span></div>
        <div class="md-issue" aria-hidden="true">VOL. 04 — DESTINATION</div>` : ''}
        ${isTy ? `<div class="ty-vert" aria-hidden="true">${T('峡谷 · 溶洞 · 雨林', 'CANYONS · CAVES · RAINFOREST')}</div>
        <div class="ty-scrollhint" aria-hidden="true">${T('向下探索', 'EXPLORE')}</div>` : ''}
      </section>
      <section class="section brand-body${isTy ? ' is-touyun-body' : ''}${isMd ? ' is-mudidi' : ''}${b.id === 'tongye' ? ' is-tongye-body' : ''}"><div class="wrap brand-wrap${isTy ? ' ty-wrap' : '' }">
        <h1 class="sr-only">${esc(bizText(b, 'name'))} · ${esc(bizText(b, 'desc'))}</h1>
        <nav class="channel-steps" aria-label="${T('频道导航','Channel guide')}">
          <a href="#brand?id=${b.id}" data-scroll-to="channel-intro"><b>01</b>${T('品牌介绍','About the Brand')}</a>
          ${isProj
            ? `<a href="#brand?id=${b.id}" data-scroll-to="brand-connect"><b>02</b>${T('企业微信联系','WeCom Contact')}</a>
               <a href="#brand?id=${b.id}" data-scroll-to="channel-projects"><b>03</b>${T('代表项目','Projects')}</a>
               <a href="/invest/" data-inv-guide target="_blank" rel="noopener"><b>04</b>${T('完整指南','Full Guide')}</a>`
            : `${(BRAND_ENTRANCES[b.id]||{}).hideEntrance ? '' : `<a href="#brand?id=${b.id}" data-scroll-to="channel-entrance"><b>02</b>${T('业务入口','Business Entrance')}</a>`}
               <a href="#brand?id=${b.id}" data-scroll-to="channel-products"><b>${(BRAND_ENTRANCES[b.id]||{}).hideEntrance ? '02' : '03'}</b>${Array.isArray(b.posters) && b.posters.length ? T('当季重点产品','Season Highlights') : T('产品展示','Products')}</a>`}
        </nav>
        ${brandEntrance(b)}
        ${brandConnect(b)}
        <div id="channel-intro" class="channel-anchor"></div>
        ${isTy ? `<div class="ty-kicker rv">01 · ${T('品牌介绍', 'ABOUT')}</div>
        <h2 class="ty-big rv">${T('不只是投资，<br>是陪一个目的地长大。', 'More than investment —<br>we grow a destination, together.')}</h2>` : ''}
        ${pg.lead ? `<p class="brand-lead">${esc(T(pg.lead, BRAND_LEAD_EN[b.id] || pg.lead))}</p>` : `<p class="brand-lead">${esc(bizText(b, 'detail'))}</p>`}
        ${isMd ? `<div class="md-strip rv">
          <div><b>04</b><span>${T('接待团队 · 浙江 / 贵州 / 四川 / 入境','Teams · Zhejiang / Guizhou / Sichuan / Inbound')}</span></div>
          <div><b>2–6</b><span>${T('人小包团 · 一家一车','Guests · One Car per Family')}</span></div>
          <div><b>${T('天天','Daily')}</b><span>${T('发班 · 酒店门口集合','Departures · Hotel Pickup')}</span></div>
          <div><b>EST. 2013</b><span>${T('源于宁波 · 深耕长三角','From Ningbo · Yangtze Delta')}</span></div>
        </div>` : ''}
        ${pg.photo ? `<figure class="brand-photo"><img src="${pg.photo}" alt="${esc(bizText(b, 'name'))}" loading="lazy"></figure>` : ''}
        ${b.id === 'tongye' ? `<div class="tongye-secs">${quotes}</div>` : quotes}
      </div></section>
      ${inlineProd ? brandPostersSection(b) : brandProductsSection(b)}
      ${brandProjects(b)}
      <section class="section${isTy ? ' is-touyun-cta' : ''}"><div class="wrap brand-wrap${isTy ? ' ty-wrap' : ''}">
        ${isTy ? `<div class="ty-kicker rv">04 · ${T('企业微信联系', 'WECOM CONTACT')}</div>
        <h2 class="ty-big rv">${T('有项目，想一起做大？', 'Have a project? Let’s grow it together.')}</h2>
        <p class="ty-cta-p rv">${T('联系投运项目团队：项目考察、合作与投资，添加企业微信直接沟通。二维码筹备中，素材到位即点亮。', 'Talk to our projects team on WeCom for site visits, partnerships and investment — QR coming soon.')}</p>` : ''}
        <div class="brand-actions">
          ${isProj ? `<a class="btn ghost dark" href="/invest/" data-inv-guide target="_blank" rel="noopener">${T('查看完整投资指南', 'Full Investment Guide')} <i aria-hidden="true">↗</i></a>` : ''}
        </div>
      </div></section>
      <section class="section alt${isTy ? ' is-touyun-more' : '' }"><div class="wrap">
        ${secHead('MORE BRANDS', '其他业务与品牌', `其余 ${others.length} 个业务与品牌 · 一条完整的旅游产业链`, null, 'More of Our Business & Brands', `${others.length} more businesses and brands — one complete travel value chain`)}
        <div class="brand-more">${others.map(x => `<a class="brand-more-card" href="#brand?id=${x.id}">
            <img src="${esc(brandImg(x))}" alt="${esc(bizText(x, 'name'))}" loading="lazy">
            <span class="bm-en">${esc(x.en)}</span>
            <span class="bm-txt"><strong>${esc(bizText(x, 'name'))}</strong>
            <em>${esc(bizText(x, 'desc'))}</em></span>
          </a>`).join('')}</div>
      </div></section>
      <section class="section brand-coop-final"><div class="wrap brand-wrap"><div class="brand-actions">
          <div class="brand-coop-strip"><span>${T('集团商务合作 · 公司合作', 'Group partnerships')}</span>
          <a class="btn" href="#cooperation">${T('集团商务合作', 'Partner With Us')}</a>
          <a class="btn ghost dark" href="#contact">${T('公司合作', 'Group Contact')}</a></div>
        </div></div></section>
      ${isTy ? `<nav class="ty-chapters" aria-label="${T('章节导航', 'Chapters')}">
        <a href="#brand?id=touyun" data-scroll-to="channel-intro" data-ty-ch="channel-intro" aria-label="${T('品牌介绍', 'About')}"><i></i></a>
        <a href="#brand?id=touyun" data-scroll-to="ty-p1" data-ty-ch="ty-p1" aria-label="${T('双狮洞', 'Shuangshi Cave')}"><i></i></a>
        <a href="#brand?id=touyun" data-scroll-to="ty-p2" data-ty-ch="ty-p2" aria-label="${T('酷玩秘境', 'Kuwan Secret Realm')}"><i></i></a>
        <a href="#brand?id=touyun" data-scroll-to="ty-p3" data-ty-ch="ty-p3" aria-label="${T('基诺山', 'Jinuo Mountain')}"><i></i></a>
        <a href="#brand?id=touyun" data-scroll-to="ty-guide" data-ty-ch="ty-guide" aria-label="${T('投资指南', 'Investment Guide')}"><i></i></a>
        <a href="#brand?id=touyun" data-scroll-to="brand-connect" data-ty-ch="brand-connect" aria-label="${T('企业微信联系', 'WeCom Contact')}"><i></i></a>
      </nav>` : ''}`;
  }

  /* ---------- 品牌页产品预订（URL Link 拉起小程序 + 小程序码兜底） ---------- */
  const isWx = /MicroMessenger/i.test(navigator.userAgent);
  const WX_API_BASE = 'https://admin.4strip.com';
  const wxReady = (t) => !!(t && t.weappPath && !/REPLACE_WITH/i.test(t.weappPath));

  function prodCard(t, i, b) {
    const hasPrice = Number(t.price) > 0;
    const price = t.qrCard ? T('微信扫码', 'Scan in WeChat') : (hasPrice ? '¥' + t.price : T('价格详询', 'Ask for price'));
    const tags = (t.tags || []).map(x => `<span class="tour-tag">${esc(x)}</span>`).join('');
    const ent = b ? BRAND_ENTRANCES[b.id] : null;
    const advisorLive = !!(ent && ent.wecom && ent.wecom.status === 'live' && (ent.wecom.qr || ent.wecom.link));
    const miniReady = !!(b && b.weapp && b.weapp.appId && wxReady(t));
    const cta = (b && b.id === 'mudidi' && !t.qrCard)
      ? `<a class="btn-book" href="#product?brand=mudidi&idx=${i.idx}">${T('查看', 'View')}</a>`
      : miniReady
      ? `<button class="btn-book" type="button" data-brand="${i.brand}" data-idx="${i.idx}">${T('去小程序订购', 'Book in Mini Program')}</button>`
      : (t.cta === 'wecom' && b && advisorLive
        ? `<button class="btn-book" type="button" data-brand-channel="wecom" data-brand-id="${esc(b.id)}">${t.qrCard ? T('查看二维码', 'Show QR code') : T('联系品牌顾问', 'Talk to the Brand Advisor')}</button>`
        : ent && ent.status === 'live'
          ? `<button class="btn-book" type="button" data-scroll-to="channel-entrance">${T('微信扫码订购', 'Scan WeChat to Book')}</button>`
          : `<a class="btn-book" href="#contact">${T('咨询预订', 'Enquire to Book')}</a>`);
    return `
    <article class="tour-card rv${t.poster ? ' is-poster' : ''}${t.qrCard ? ' is-qr' : ''}">
      <div class="tour-img"><img src="${esc(t.img)}" alt="${esc(t.title)}" loading="lazy"></div>
      <div class="tour-body">
        <h3 class="tour-title">${esc(t.title)}</h3>
        ${t.tagline ? `<p class="tour-tagline">${esc(t.tagline)}</p>` : ''}
        ${tags ? `<div class="tour-tags">${tags}</div>` : ''}
        <div class="tour-foot">
          <span class="tour-price">${price}<i>${hasPrice ? T(' 起/人', ' / person') : ''}</i></span>
          ${cta}
        </div>
      </div>
    </article>`;
  }

  // 频道「产品展示」：官网只展示，订购回小程序/咨询。
  // 同步接口：content.js 给品牌填 productsFeed（JSON 数组或 {products:[...]}，
  // 字段 title/tagline/tags/img/price/weappPath）后，本区自动以接口数据为准，
  // 接口不可用时回退到 content.js 的展示清单，不会出现空白。
  /* ---------- 品牌页「代表项目」（投运代表项目：图片为主的富信息项目卡；预留 video 字段，后期换短视频直接生效） ---------- */
  function brandProjects(b) {
    const list = b.projects || [];
    if (!list.length) return '';
    if (b.id === 'touyun') return touyunProjects(b);
    const ent = BRAND_ENTRANCES[b.id] || {};
    const cards = list.map((p, i) => {
      const name = T(p.name, p.nameEn || p.name);
      const loc = T(p.loc, p.locEn || p.loc);
      const sub = T(p.sub, p.subEn || p.sub);
      const desc = T(p.desc, p.descEn || p.desc);
      const tags = (EN() ? (p.tagsEn || p.tags) : p.tags) || [];
      const points = (EN() ? (p.pointsEn || p.points) : p.points) || [];
      const idx = String(i + 1).padStart(2, '0');
      const media = p.video
        ? `<video class="proj-video" src="${esc(p.video)}" poster="${esc(p.img)}" controls playsinline preload="metadata"></video>`
        : `<a class="proj-zoom" href="${esc(p.img)}" data-zoom="${esc(name)}${loc ? ' · ' + esc(loc) : ''}" aria-label="${T('放大查看大图', 'Enlarge photo')}"><img src="${esc(p.img)}" alt="${esc(name)} · ${esc(sub)}" loading="lazy"><span class="zoom-ic" aria-hidden="true">⤢<b>${T('看大图', 'Zoom')}</b></span></a>`;
      return `<article class="proj-card rv${i % 2 ? ' is-alt' : ''}" style="--accent:${esc(ent.accent || 'var(--gold)')}">
        <figure class="proj-media">
          ${media}
          <span class="proj-idx">${idx}</span>
          <figcaption class="proj-loc">${esc(loc)}</figcaption>
        </figure>
        <div class="proj-body">
          ${p.nameEn ? `<span class="proj-en">${esc(p.nameEn)}</span>` : ''}
          <h3>${esc(name)}</h3>
          <p class="proj-sub">${esc(sub)}</p>
          <p class="proj-desc">${esc(desc)}</p>
          ${tags.length ? `<div class="proj-tags">${tags.map(x => `<span class="proj-tag">${esc(x)}</span>`).join('')}</div>` : ''}
          ${points.length ? `<ul class="proj-points">${points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        </div>
      </article>`;
    }).join('');
    return `<section class="section brand-projects" id="channel-projects"><div class="wrap">
        ${secHead('PROJECTS', '代表项目', '每一个都在真实运营 — 更多项目陆续加入', null, 'Signature Projects', 'All in live operation — with more to come')}
        <div class="proj-list">${cards}</div>
        <p class="proj-more">${T('更多投运项目陆续加入中，欢迎联系洽谈合作。', 'More projects are joining soon — reach out to talk partnership.')}</p>
        <div class="guide-banner rv">
          <div class="guide-pages" aria-hidden="true"><b>27</b><em>${T('页', 'PAGES')}</em></div>
          <div class="guide-txt">
            <span class="guide-en">STRATEGIC INVESTMENT GUIDE</span>
            <h3>${T('《战略投资合作指南》完整版', 'Strategic Investment Guide · Full Edition')}</h3>
            <p>${T('集团基本面 · 行业与投资平台 · 产业布局与项目 · 合作与团队', 'Group overview · Industry & investment platform · Portfolio & projects · Partnership & team')}</p>
          </div>
          <a class="btn guide-btn" href="/invest/" data-inv-guide target="_blank" rel="noopener">${T('打开完整指南', 'Open the Guide')} <i aria-hidden="true">↗</i></a>
        </div>
      </div></section>`;
  }


  /* 投运专属：全幅项目章节 + 双狮洞画册 + 基诺山长卷 + 投资指南书本（20261224i，Eric 确认 v3 样张）
   * 内容全部取自 content.js projects 原文与 Eric 素材；灯箱/企微/指南回落/中英切换沿用全站逻辑。 */
  function touyunProjects(b) {
    const gal = [
      ['img/touyun-shuangshi-1.svg', '挑战双狮洞', 'Challenge Shuangshi Cave'],
      ['img/touyun-shuangshi-2.svg', '洞中洞天 · 暗河倒影', 'Underground river reflections'],
      ['img/touyun-shuangshi-3.svg', '溶洞深处的冥想室', 'The meditation chamber'],
      ['img/touyun-shuangshi-4.svg', '光影盛宴', 'Light through the skylight'],
      ['img/touyun-shuangshi-5.svg', '洞内飞拉达', 'Cave via ferrata'],
      ['img/touyun-shuangshi-6.svg', '洞穴桨板', 'Cave paddle-boarding']
    ];
    const chapters = b.projects.map((p, i) => {
      const name = T(p.name, p.nameEn || p.name);
      const loc = T(p.loc, p.locEn || p.loc);
      const sub = T(p.sub, p.subEn || p.sub);
      const desc = T(p.desc, p.descEn || p.desc);
      const tags = (EN() ? (p.tagsEn || p.tags) : p.tags) || [];
      const points = (EN() ? (p.pointsEn || p.points) : p.points) || [];
      const idx = String(i + 1).padStart(2, '0');
      const extra = i === 0 ? `
        <div class="ty-gallery rv"><h5>${T('双狮洞 · 探洞画册（素材精选）', 'SHUANGSHI CAVE · GALLERY')}</h5>
          <div class="ty-gal">${gal.map(g => `<figure><a class="proj-zoom ty-gal-zoom" href="${g[0]}" data-zoom="${esc(T(g[1], g[2]))}" aria-label="${T('放大查看大图', 'Enlarge photo')}"><img src="${g[0]}" alt="${esc(T(g[1], g[2]))}" loading="lazy"></a><figcaption>${esc(T(g[1], g[2]))}</figcaption></figure>`).join('')}</div>
        </div>` : (i === 2 ? `
        <div class="ty-longwrap rv">
          <div class="ty-phone" role="region" aria-label="${T('基诺山探秘雨林完整长图，上下滑动阅读', 'Jinuo Mountain rainforest long poster, scroll to read')}">
            <div class="ty-phone-scroll" tabindex="0"><img src="img/touyun-jinuo-longhd-1.svg" alt="" ><img src="img/touyun-jinuo-longhd-2.svg" alt="" loading="lazy"><img src="img/touyun-jinuo-longhd-3.svg" alt="" loading="lazy"><img src="img/touyun-jinuo-longhd-4.svg" alt="" loading="lazy"><img src="img/touyun-jinuo-longhd-5.svg" alt="" loading="lazy"><img src="img/touyun-jinuo-longhd-6.svg" alt="" loading="lazy"><img src="img/touyun-jinuo-longhd-7.svg" alt="" loading="lazy"><img src="img/touyun-jinuo-longhd-8.svg" alt="" loading="lazy"></div>
          </div>
          <div><div class="ty-kicker">${T('基诺山 · 完整长卷', 'JINUO MOUNTAIN · THE FULL STORY')}</div>
            <h3 class="ty-big">${T('一卷看完<br>雨林的一天。', 'A day in the rainforest,<br>in one scroll.')}</h3>
            <p class="ty-long-p">${T('找路体验、核心玩法、项目亮点、怎么去——完整长图装进手机框，上下滑动慢慢看，和游客在微信里读到的完全一致，这次是高清原图。', 'The route, the signature moments, the highlights and how to get there — the full poster in a phone frame, scroll slowly, exactly as guests read it, now in high resolution.')}</p>
            <div class="ty-tags">${[T('雨林穿越','Rainforest trek'), T('绞杀榕攀爬','Strangler-fig climb'), T('雨林大餐','Rainforest feast'), T('宠物友好','Pet-friendly'), T('100% 出片','100% photogenic')].map(x => `<i>${esc(x)}</i>`).join('')}</div>
          </div>
        </div>
` : '');
      return `<article class="ty-proj" id="ty-p${i + 1}">
        <div class="ty-ph">
          <a class="proj-zoom ty-zoom" href="${esc(p.img)}" data-zoom="${esc(name)}${loc ? ' · ' + esc(loc) : ''}" aria-label="${T('放大查看大图', 'Enlarge photo')}"><img src="${esc(p.img)}" alt="${esc(name)} · ${esc(sub)}" loading="lazy"><span class="zoom-ic" aria-hidden="true">⤢<b>${T('看大图', 'Zoom')}</b></span></a>
          <div class="ty-cap rv"><div class="ty-num" aria-hidden="true">${idx}</div>
            <div><div class="ty-loc">${esc(loc)}</div><h3>${esc(name)}</h3><div class="ty-sub">${esc(sub)}</div></div></div>
        </div>
        <div class="wrap ty-wrap ty-body rv">
          <div><p>${esc(desc)}</p>
            ${tags.length ? `<div class="ty-tags">${tags.map(x => `<i>${esc(x)}</i>`).join('')}</div>` : ''}</div>
          ${points.length ? `<ul class="ty-points">${points.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        </div>
        ${extra ? `<div class="wrap ty-wrap">${extra}</div>` : ''}
      </article>`;
    }).join('');
    return `<section class="section brand-projects is-touyun-projects" id="channel-projects">
      <div class="wrap ty-wrap">${secHead('PROJECTS', '代表项目', '每一个都在真实运营 — 更多项目陆续加入', null, 'Signature Projects', 'All in live operation — with more to come')}</div>
      ${chapters}
      <div class="wrap ty-wrap">
        <p class="proj-more">${T('更多投运项目陆续加入中，欢迎联系洽谈合作。', 'More projects are joining soon — reach out to talk partnership.')}</p>
      </div>
      <section class="ty-guide" id="ty-guide"><div class="wrap ty-wrap ty-guide-grid">
        <div><div class="ty-kicker">${T('完整投资指南', 'FULL INVESTMENT GUIDE')}</div>
          <h3 class="ty-big">${T('先读完这本书，<br>再决定同行。', 'Read the book first,<br>then decide to join us.')}</h3>
          <p class="ty-guide-p">${T('集团布局、代表项目、陪跑方式与合作路径，收进一册。把鼠标放上去，封面会为你打开——点击书本，翻开完整指南。', 'Our portfolio, signature projects, how we partner and how to work with us — bound in one volume. Hover to open the cover; click the book for the full guide.')}</p>
          <ul class="ty-toc">
            <li><span>${T('集团与布局', 'The Group & Portfolio')}</span><b>01</b></li>
            <li><span>${T('代表项目 · 峡谷 / 溶洞 / 雨林', 'Signature Projects · Canyon / Cave / Rainforest')}</span><b>02</b></li>
            <li><span>${T('陪跑方式 · 资金 / 品牌 / TGO / 渠道', 'How We Partner · Capital / Brand / TGO / Channels')}</span><b>03</b></li>
            <li><span>${T('合作路径与联系', 'Partnership & Contact')}</span><b>04</b></li>
          </ul></div>
        <div class="ty-bookscene rv">
          <a class="ty-book" href="/invest/" data-inv-guide target="_blank" rel="noopener" aria-label="${T('打开完整投资指南', 'Open the full investment guide')}">
            <div class="ty-pages" aria-hidden="true"></div>
            <div class="ty-inside">${T('峡谷 · 溶洞 · 雨林<br>从贵州到西双版纳<br><br>不只是投资，<br>是陪一个目的地长大。', 'Canyons · Caves · Rainforest<br>From Guizhou to Xishuangbanna<br><br>More than investment —<br>we grow a destination, together.')}</div>
            <div class="ty-cover"><div class="ty-ribbon" aria-hidden="true"></div>
              <div class="ty-b-eyebrow">INVESTMENT GUIDE</div>
              <div class="ty-b-title">${T('完整<br>投资指南', 'Investment<br>Guide')}</div>
              <div class="ty-b-sub">${T('四季游文旅集团', 'SIJIYOU GROUP')}</div>
              <div class="ty-seal" aria-hidden="true">${T('投运<br>之印', 'SEAL')}</div>
            </div>
          </a><div class="ty-bookshadow" aria-hidden="true"></div>
        </div>
      </div></section>
    </section>`;
  }

  /* ---------- 各品牌「当季重点产品」海报墙（20261225o 同业，20261225 泛化全品牌） ----------
   * 数据：business.<brand>.posters[]（后台逐品牌海报入口维护，content.json 发布覆盖）。
   * 同业区域分区；其它品牌本季首推（featured）+ 全部海报两段，无首推则单段。
   * 分区：01 本季首推（featured 精选，与区域区重复出现）→ 西南/川渝/北方/华南/其它；
   * 空区隐藏，有几个显几个，每区最多显示 8 张，超出折叠点「展开」（20261228b 由 6 扩到 8）。
   * 同业联系人（20261228b）：business.tongye.contacts 按 sections 挂到各分区标题下，
   * 销售 4 人 + 统筹王滨在海报区后单独成段；点联系人二维码放大灯箱扫码。
   * 排序：sort（首推 fsort）升序优先，空值按 createdAt 新→旧。
   * 交互：无二维码点开全图灯箱；有二维码点开先放大二维码方便扫，灯箱内可切全图。 */
  const POSTER_SECTIONS = [
    { key: 'featured', no: '01', zh: '本季首推', en: 'SEASON PICKS', sub: '精选海报 · 点开看全图，带二维码的自动放大方便扫码', subEn: 'Season picks — tap for the full poster; QR posters zoom to the code' },
    { key: 'xinan', no: '02', zh: '西南主推', en: 'SOUTHWEST', sub: '云南 · 贵州', subEn: 'Yunnan · Guizhou' },
    { key: 'chuanyu', no: '03', zh: '川渝主推', en: 'SICHUAN · CHONGQING', sub: '四川 · 重庆', subEn: 'Sichuan · Chongqing' },
    { key: 'beifang', no: '04', zh: '北方主推', en: 'NORTH', sub: '北方 · 西北冰雪', subEn: 'North · Northwest winter' },
    { key: 'huanan', no: '05', zh: '华南主推', en: 'SOUTH CHINA', sub: '广东 · 港澳 · 潮汕', subEn: 'Guangdong · Hong Kong & Macao · Chaoshan' },
    { key: 'qinglv', no: '06', zh: '四季轻旅', en: 'LIGHT TRAVEL', sub: '汽车线 · 高铁线 · 海岛线', subEn: 'Coach · High-speed rail · Island routes' },
    { key: 'qita', no: '07', zh: '其它主推', en: 'MORE', sub: '汇总与航线公告', subEn: 'Collections & route news' }
  ];
  const POSTER_FOLD = 8;
  const posterSort = (key) => (a, b) => {
    const sa = a[key], sb = b[key];
    const ha = sa !== null && sa !== undefined && sa !== '' && !isNaN(Number(sa));
    const hb = sb !== null && sb !== undefined && sb !== '' && !isNaN(Number(sb));
    if (ha && hb) return Number(sa) - Number(sb);
    if (ha) return -1;
    if (hb) return 1;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  };
  function posterCard(p, secKey, idx, folded, brandId) {
    const meta = [p.days, p.from].filter(Boolean).join(' · ');
    const price = Number(p.price) > 0
      ? `<span class="poster-price">¥${Number(p.price).toLocaleString('zh-CN')}<i>${T(' 起/人', ' / person')}</i></span>`
      : `<span class="poster-price is-ask">${T('价格详询', 'Ask for price')}</span>`;
    return `<article class="poster-card rv${folded ? ' is-folded is-hidden-fold' : ''}" data-poster-brand="${brandId || 'tongye'}" data-poster-sec="${secKey}" data-poster-idx="${idx}" tabindex="0" role="button"
        aria-label="${esc(p.title)}，${p.qrBox ? T('点图片看全图，点文字区放大二维码扫码', 'tap image for full poster, tap text to zoom QR code') : T('点开看全图', 'tap to view full poster')}">
      <div class="poster-img"><img src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy">
        ${p.qrBox ? `<span class="poster-badge is-qr">${T('扫码报名', 'Scan to book')}</span>` : ''}
        ${secKey !== 'featured' && p.featured ? `<span class="poster-badge is-feat">${T('本季首推', 'Season pick')}</span>` : ''}
      </div>
      <div class="poster-body">
        <h3>${esc(p.title)}</h3>
        ${meta ? `<p class="poster-meta">${esc(meta)}</p>` : ''}
        <div class="poster-foot">${price}<span class="poster-open">${p.qrBox ? T('点文字扫码', 'Tap text to scan') : T('看全图', 'Full poster')} <i aria-hidden="true">⤢</i></span></div>
        <p class="poster-hint">${p.qrBox ? T('点图看全图 · 点文字扫码咨询', 'Tap image: full poster · Tap text: scan to enquire') : T('点图看全图 · 可缩放', 'Tap image: full poster · pinch to zoom')}</p>
      </div>
    </article>`;
  }
  /* 同业中心对接联系人卡（20261228b）：小二维码 + 姓名/岗位/负责范围/邮箱，
     点二维码放大灯箱扫码（tyQrBox，复用 poster-box 的深底样式自写）。
     手机号码不公开，数据层也不存。 */
  const TY_SHORT={'王成琳':'四川台州','欧阳莉平':'四川宁波','张运树':'四川散客','胡丽清':'东北北京团队','陈琦':'东北北京散客','朱丽萍':'贵州·新疆团队','蔡永波':'贵州·新疆散客','胡蓓芬':'云南贵州','方佩峰':'贵州散客','方凯玲':'广东西北','王滨':'同业统筹','肖利松':'台州销售','孙华兴':'鄞奉象宁舟','张运藤':'江慈余绍','郑勇':'海北镇'};
  function contactCard(c) {
    return `<button type="button" class="ty-chip${c.group === 'lead' ? ' is-lead' : ''}" data-ty-qr="${esc(c.qr)}" data-ty-name="${esc(c.name)}"
      data-ty-role="${esc(c.dept ? c.dept + ' · ' + c.role : c.role)}" data-ty-note="${esc(c.note || '')}" data-ty-email="${esc(c.email || '')}" data-ty-phone="${esc(c.phone || '')}"
      aria-label="${esc(c.name)}${c.note ? '，' + esc(c.note) : ''}，${T('点开扫码加企业微信', 'tap to scan WeCom QR')}">
      <b>${esc(c.name)}</b><span>${esc(TY_SHORT[c.name]||c.note||'')}</span><em class="ty-chip-cta">${T('扫码联系','Scan')}</em><i aria-hidden="true">›</i>
    </button>`;
  }
  const contactsOf = (b) => (Array.isArray(b.contacts) ? b.contacts.filter(c => c && c.name && c.qr) : []);
  function contactsRow(b, secKey) {
    const list = contactsOf(b).filter(c => Array.isArray(c.sections) && c.sections.includes(secKey));
    if (!list.length) return '';
    return `<div class="ty-contacts-head">${T('专线顾问 · 直接对接', 'ROUTE ADVISORS')}<span class="ty-contacts-hint">${T('点姓名扫码加企微 · 含电话邮箱','Tap a name to scan & contact')}</span></div><div class="ty-contacts" aria-label="${T('专线顾问 · 直接对接', 'Route advisors')}">${list.map(contactCard).join('')}</div>`;
  }
  /* 海报区后「同业中心销售对接」：销售按负责区域 + 王滨统筹卡 */
  function salesContactsSection(b) {
    const all = contactsOf(b);
    const sales = all.filter(c => c.group === 'sales');
    const lead = all.filter(c => c.group === 'lead');
    if (!sales.length && !lead.length) return '';
    return `<div class="poster-sec ty-sales" id="poster-sec-sales">
      <div class="poster-sec-head rv"><b>08</b><h3>${T('专线顾问 · 区域销售对接', 'Route Advisors · Regional Sales')}</h3><span>${T('按所在区域找销售 · 点二维码扫码加企业微信', 'Find your regional sales contact — tap a QR code to scan')}</span></div>
      <div class="ty-contacts ty-contacts-sales">${sales.map(contactCard).join('')}${lead.map(contactCard).join('')}</div>
    </div>`;
  }
  function brandPostersSection(b) {
    const all = (b.posters || []).filter(p => p && p.img && p.title);
    if (!all.length) return '';
    const secs = b.id === 'tongye' ? POSTER_SECTIONS : [
      { key: 'featured', no: '01', zh: '本季首推', en: 'SEASON PICKS', sub: '精选海报 · 点开看全图，带二维码的自动放大方便扫码', subEn: 'Season picks — tap for the full poster; QR posters zoom to the code' },
      { key: 'all', no: '02', zh: '全部海报', en: 'ALL POSTERS', sub: '当季重点产品', subEn: 'Season highlights' }
    ];
    const groups = secs.map(sec => {
      const items = sec.key === 'featured'
        ? all.filter(p => p.featured).sort(posterSort('fsort'))
        : sec.key === 'all'
          ? all.slice().sort(posterSort('sort'))
          : all.filter(p => p.section === sec.key).sort(posterSort('sort'));
      return { sec, items };
    }).filter(g => g.items.length);
    // 无首推时全部海报单段呈现，编号归 01
    if (b.id !== 'tongye' && groups.length === 1) groups[0].sec = Object.assign({}, groups[0].sec, { no: '01' });
    if (!groups.length) return '';
    // 网格列数按可见张数自适应，填满行宽不留空格（6 张=3 列两行，8 张=4 列两行…）
    const colsFor = (n) => ({ 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 3, 7: 4, 8: 4, 9: 3, 10: 5, 11: 4, 12: 4 }[n] || 4);
    const owners = b.sectionOwners || {};
    const hasContacts = contactsOf(b).length > 0;
    const ownerCard = (sec) => {
      if (hasContacts) return ''; // 已有对接联系人卡，旧 sectionOwners 占位卡不再显示
      const o = owners[sec.key] || {};
      const regional = b.id === 'tongye' && ['xinan', 'chuanyu', 'beifang', 'huanan', 'qinglv'].includes(sec.key);
      if (!regional && !o.qr && !o.name) return '';
      if (b.id !== 'tongye' && sec.key !== 'all') return '';
      if (o.qr) return `<div class="poster-owner">
          <img src="${esc(o.qr)}" alt="${esc(T(sec.zh, sec.en))} ${T('负责人企业微信二维码', 'owner WeCom QR code')}" loading="lazy">
          <div class="poster-owner-txt"><b>${esc(o.name || T(sec.zh + '负责人', 'Section owner'))}</b>
          <span>${esc(o.role || T(sec.zh + '负责人', ''))}</span>
          <em>${T('扫码加企业微信 · 直接对接', 'Scan to add on WeCom')}</em></div>
        </div>`;
      return `<div class="poster-owner is-empty">
          <div class="poster-owner-slot" aria-hidden="true">${T('企微码', 'QR')}</div>
          <div class="poster-owner-txt"><b>${esc(o.name || T(sec.zh + '负责人', 'Section owner'))}</b>
          <span>${esc(o.role || T('企业微信码待录入', 'WeCom QR coming soon'))}</span>
          <em>${T('负责人直连 · 筹备中', 'Direct contact · soon')}</em></div>
        </div>`;
    };
    const html = groups.map(({ sec, items }) => {
      const visible = Math.min(items.length, POSTER_FOLD);
      const rest = items.length - visible;
      return `<div class="poster-sec" id="poster-sec-${sec.key}" data-poster-group="${sec.key}">
        <div class="poster-sec-head rv"><b>${sec.no}</b><h3>${T(sec.zh, sec.en)}</h3><span>${T(sec.sub, sec.subEn)}</span><em>${items.length} ${T('张', 'posters')}</em>${ownerCard(sec)}</div>
        ${contactsRow(b, sec.key)}
        <div class="poster-grid" style="--poster-cols:${colsFor(visible)}" data-cols-fold="${colsFor(visible)}" data-cols-all="${colsFor(items.length)}">${items.map((p, i) => posterCard(p, sec.key, i, i >= POSTER_FOLD, b.id)).join('')}</div>
        ${rest > 0 ? `<button type="button" class="poster-expand" data-poster-expand="${sec.key}" aria-expanded="false">${T('展开其余 ' + rest + ' 张', 'Show ' + rest + ' more')} <i aria-hidden="true">↓</i></button>` : ''}
      </div>`;
    }).join('');
    const anchors = b.id === 'tongye' && groups.length > 1
      ? `<nav class="poster-anchors" aria-label="${T('海报分区导航', 'Poster section navigation')}">${groups.map(({ sec, items }) =>
          `<button type="button" class="poster-anchor-chip" data-poster-anchor="${sec.key}">${T(sec.zh, sec.en)}<em>${items.length} ${T('张', '')}</em></button>`).join('')}${
          contactsOf(b).some(c => c.group === 'sales') ? `<button type="button" class="poster-anchor-chip is-sales" data-poster-anchor="sales">${T('专线顾问', 'Advisors')}</button>` : ''}</nav>`
      : '';
    return `<section class="section alt brand-prods poster-wall" id="channel-products"><div class="wrap">
      ${secHead('SEASON PICKS', '当季重点产品', '当季主推海报一览，价格为起价；点开海报看全图，带二维码的自动放大方便扫码报名', null, 'Season Highlights', 'This season’s featured posters — prices are starting prices; tap a poster for the full image, QR posters zoom straight to the code')}
      ${anchors}
      ${html}
      ${b.id === 'tongye' ? salesContactsSection(b) : ''}
      <p class="poster-note">${b.id === 'tongye' ? T('海报价格与班期以报名时确认为准；收客与线路对接请找上方专线顾问，集团商务合作见页脚「公司合作」。', 'Prices and schedules are confirmed at booking; for routes contact the advisors above, for group partnerships see Group Contact in the footer.') : T('海报价格与班期以报名时确认为准；报名与咨询请扫海报二维码或联系品牌顾问。', 'Prices and schedules are confirmed at booking; scan the poster QR code or contact the brand advisor to enquire.')}</p>
    </div></section>`;
  }

  /* 海报灯箱：回弹入场；有码先放大二维码（qrBox 裁切），可切全图；左右滑/方向键切换同区海报 */
  (function posterBox() {
    let box = null, list = [], at = 0, mode = 'full';
    let zoom = { scale: 1, x: 0, y: 0 };
    const ensure = () => {
      if (box) return;
      box = document.createElement('div');
      box.className = 'poster-box';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.innerHTML = '<figure class="pb-fig"><div class="pb-stage"><img alt=""></div><figcaption></figcaption></figure>'
        + '<button type="button" class="pb-x" aria-label="' + T('关闭', 'Close') + '">×</button>'
        + '<div class="pb-tools"><button type="button" class="pb-toggle"></button></div>'
        + '<div class="pb-nav"><button type="button" class="pb-prev" aria-label="' + T('上一张', 'Previous') + '">‹</button>'
        + '<span class="pb-num"></span>'
        + '<button type="button" class="pb-next" aria-label="' + T('下一张', 'Next') + '">›</button></div>';
      document.body.appendChild(box);
      box.querySelector('.pb-x').addEventListener('click', close);
      box.querySelector('.pb-prev').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
      box.querySelector('.pb-next').addEventListener('click', (e) => { e.stopPropagation(); step(1); });
      box.querySelector('.pb-toggle').addEventListener('click', (e) => {
        e.stopPropagation();
        mode = mode === 'qr' ? 'full' : 'qr';
        show();
      });
      box.addEventListener('click', (e) => {
        if (e.target === box || e.target.classList.contains('pb-fig') || e.target.tagName === 'FIGCAPTION') close();
        // 再点图片返回（回弹关闭）；全图未放大时延迟判定，避免与双击缩放冲突
        if (e.target.tagName === 'IMG' && e.target.closest('.pb-stage')) {
          if (mode === 'qr') close();
          else if (zoom.scale <= 1.05) {
            clearTimeout(box._tapTimer);
            box._tapTimer = setTimeout(close, 280);
          }
        }
      });
      let sx = 0, sy = 0;
      box.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
      box.addEventListener('touchend', (e) => {
        if (mode !== 'full' || zoom.scale > 1.05) return; // 放大时滑动用于平移，不切图
        const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
      }, { passive: true });
      /* 全图缩放：滚轮/捏合/双击缩放，拖动平移（海报无论尺寸点开完整显示） */
      const stageEl = () => box.querySelector('.pb-stage');
      const applyZoom = () => {
        const img = box.querySelector('.pb-stage img');
        if (img && mode === 'full') img.style.transform = `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`;
        const st = stageEl(); if (st) st.classList.toggle('is-zoomed', zoom.scale > 1.05);
      };
      const zoomAt = (cx, cy, factor) => {
        if (mode !== 'full') return;
        const st = stageEl(); if (!st) return;
        const r = st.getBoundingClientRect();
        const px = cx - (r.left + r.width / 2), py = cy - (r.top + r.height / 2);
        const next = Math.min(6, Math.max(1, zoom.scale * factor));
        const k = next / zoom.scale;
        zoom.x = px - (px - zoom.x) * k;
        zoom.y = py - (py - zoom.y) * k;
        zoom.scale = next;
        if (zoom.scale <= 1.001) { zoom.scale = 1; zoom.x = 0; zoom.y = 0; }
        applyZoom();
      };
      box.addEventListener('wheel', (e) => {
        if (mode !== 'full') return;
        e.preventDefault();
        zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.18 : 1 / 1.18);
      }, { passive: false });
      box.addEventListener('dblclick', (e) => {
        clearTimeout(box._tapTimer);
        if (mode !== 'full') return;
        if (zoom.scale > 1.05) { zoom = { scale: 1, x: 0, y: 0 }; applyZoom(); }
        else zoomAt(e.clientX, e.clientY, 2.6);
      });
      const pointers = new Map();
      let pinchDist = 0, dragMoved = false;
      box.addEventListener('pointerdown', (e) => {
        if (mode !== 'full' || e.target.closest('button')) return;
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        dragMoved = false;
        if (pointers.size === 2) {
          const pts = [...pointers.values()];
          pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
      });
      box.addEventListener('pointermove', (e) => {
        if (mode !== 'full' || !pointers.has(e.pointerId)) return;
        const prev = pointers.get(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
          const pts = [...pointers.values()];
          const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (pinchDist > 0) zoomAt((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2, d / pinchDist);
          pinchDist = d; dragMoved = true;
        } else if (zoom.scale > 1.05) {
          zoom.x += e.clientX - prev.x; zoom.y += e.clientY - prev.y;
          if (Math.abs(e.clientX - prev.x) + Math.abs(e.clientY - prev.y) > 2) dragMoved = true;
          applyZoom();
        }
      });
      const endPointer = (e) => { pointers.delete(e.pointerId); pinchDist = 0; };
      box.addEventListener('pointerup', endPointer);
      box.addEventListener('pointercancel', endPointer);
      box.addEventListener('click', (e) => { if (dragMoved) { e.stopPropagation(); dragMoved = false; } }, true);
    };
    const show = () => {
      const p = list[at]; if (!p) return;
      const stage = box.querySelector('.pb-stage');
      const img = stage.querySelector('img');
      const cap = box.querySelector('figcaption');
      const toggle = box.querySelector('.pb-toggle');
      const meta = [p.days, p.from, Number(p.price) > 0 ? '¥' + Number(p.price).toLocaleString('zh-CN') + T(' 起/人', ' / person') : ''].filter(Boolean).join(' · ');
      img.src = p.img; img.alt = p.title;
      box.classList.toggle('multi', list.length > 1);
      box.querySelector('.pb-num').textContent = (at + 1) + ' / ' + list.length;
      const fig = box.querySelector('.pb-fig');
      fig.classList.remove('pb-pop'); void fig.offsetWidth; fig.classList.add('pb-pop');
      if (mode === 'qr' && p.qrBox) {
        const q = p.qrBox;
        const W = Math.min(window.innerWidth * 0.92, 520);
        const H = Math.min(window.innerHeight * 0.72, W * 1.05);
        stage.className = 'pb-stage is-qr';
        stage.style.width = W + 'px'; stage.style.height = H + 'px';
        // 以二维码为中心放大（留白边方便扫码）：图宽按 qr 宽占比反推，再平移到二维码居中
        const imgW = (W * 0.86) / Math.max(q.w, 0.02);
        img.style.width = imgW + 'px'; img.style.height = 'auto'; img.style.maxWidth = 'none'; img.style.maxHeight = 'none';
        const place = () => {
          if (!img.naturalWidth) return;
          const imgH = imgW * img.naturalHeight / img.naturalWidth;
          const cx = (q.x + q.w / 2) * imgW, cy = (q.y + q.h / 2) * imgH;
          img.style.transform = `translate(${W / 2 - cx}px, ${H / 2 - cy}px)`;
        };
        img.onload = place;
        place();
        cap.textContent = T('扫码报名 · ', 'Scan to book · ') + p.title + (meta ? ' · ' + meta : '') + T(' · 再点返回 · 左上可切全图', ' · Tap again to return');
        toggle.textContent = T('看全图', 'Full poster');
        toggle.hidden = false;
      } else {
        mode = 'full';
        stage.className = 'pb-stage is-full';
        stage.style.width = ''; stage.style.height = '';
        zoom = { scale: 1, x: 0, y: 0 };
        img.style.width = ''; img.style.height = ''; img.style.maxWidth = ''; img.style.maxHeight = ''; img.style.transform = '';
        cap.textContent = p.title + (meta ? ' · ' + meta : '') + (p.qrBox ? '' : T(' · 本海报无二维码', ' · No QR on this poster')) + T(' · 再点图片返回 · 双击/捏合缩放', ' · Tap image to return · Double-tap/pinch to zoom');
        toggle.textContent = T('放大二维码', 'Zoom QR code');
        toggle.hidden = !p.qrBox;
      }
    };
    const step = (d) => { if (!list.length) return; at = (at + d + list.length) % list.length; mode = list[at].qrBox ? 'qr' : 'full'; show(); };
    const close = () => { if (!box) return; box.classList.remove('open'); document.documentElement.style.overflow = ''; };
    const openFrom = (card, wantMode) => {
      const b = C.business.find(x => x.id === (card.getAttribute('data-poster-brand') || 'tongye'));
      const all = ((b && b.posters) || []).filter(p => p && p.img && p.title);
      const secKey = card.getAttribute('data-poster-sec');
      list = secKey === 'featured'
        ? all.filter(p => p.featured).sort(posterSort('fsort'))
        : secKey === 'all'
          ? all.slice().sort(posterSort('sort'))
          : all.filter(p => p.section === secKey).sort(posterSort('sort'));
      at = Math.min(Number(card.getAttribute('data-poster-idx')) || 0, Math.max(0, list.length - 1));
      // 点图片区→全图；点文字区→有码放大二维码，无码同全图（Eric 定版交互）
      mode = wantMode === 'qr' && list[at] && list[at].qrBox ? 'qr' : 'full';
      ensure(); show();
      box.classList.add('open');
      document.documentElement.style.overflow = 'hidden';
    };
    document.addEventListener('click', (e) => {
      const exp = e.target.closest && e.target.closest('[data-poster-expand]');
      if (exp) {
        const group = exp.closest('.poster-sec');
        const grid = group && group.querySelector('.poster-grid');
        const folded = group ? [...group.querySelectorAll('.poster-card.is-folded')] : [];
        if (grid && folded.length) {
          const opening = folded[0].classList.contains('is-hidden-fold');
          folded.forEach(c => c.classList.toggle('is-hidden-fold', !opening));
          grid.style.setProperty('--poster-cols', opening ? grid.dataset.colsAll : grid.dataset.colsFold);
          exp.setAttribute('aria-expanded', String(opening));
          exp.innerHTML = opening
            ? T('收起', 'Show less') + ' <i aria-hidden="true">↑</i>'
            : T('展开其余 ' + folded.length + ' 张', 'Show ' + folded.length + ' more') + ' <i aria-hidden="true">↓</i>';
          if (opening) initReveal();
        }
        return;
      }
      const card = e.target.closest && e.target.closest('.poster-card');
      if (card) openFrom(card, e.target.closest('.poster-body') ? 'qr' : 'full');
    });
    document.addEventListener('keydown', (e) => {
      if (box && box.classList.contains('open')) {
        if (e.key === 'Escape') close();
        else if (e.key === 'ArrowRight') step(1);
        else if (e.key === 'ArrowLeft') step(-1);
        return;
      }
      const card = e.target.closest && e.target.closest('.poster-card');
      if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openFrom(card); }
    });
  })();

  /* 联系人二维码放大灯箱 + 分区锚点导航（20261228b） */
  (function tyQrBox() {
    let box = null;
    const close = () => { if (box) { box.classList.remove('open'); document.documentElement.style.overflow = ''; } };
    const ensure = () => {
      if (box) return box;
      box = document.createElement('div');
      box.className = 'ty-qr-box';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.innerHTML = '<figure class="ty-qr-fig"><img alt=""><figcaption></figcaption></figure>'
        + '<button type="button" class="pb-x" aria-label="' + T('关闭', 'Close') + '">×</button>';
      document.body.appendChild(box);
      box.querySelector('.pb-x').addEventListener('click', close);
      box.addEventListener('click', (e) => { if (e.target === box || e.target.tagName === 'FIGCAPTION') close(); });
      return box;
    };
    document.addEventListener('click', (e) => {
      const chip = e.target.closest && e.target.closest('[data-poster-anchor]');
      if (chip) {
        const target = document.getElementById('poster-sec-' + chip.getAttribute('data-poster-anchor'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const btn = e.target.closest && e.target.closest('[data-ty-qr]');
      if (!btn) return;
      const b = ensure();
      const name = btn.getAttribute('data-ty-name') || '';
      const img = b.querySelector('img');
      img.src = btn.getAttribute('data-ty-qr');
      img.alt = name + T(' 企业微信二维码', ' WeCom QR code');
      const lines = [name + (btn.getAttribute('data-ty-role') ? ' · ' + btn.getAttribute('data-ty-role') : ''),
        btn.getAttribute('data-ty-note') || '',
        '',
        T('长按或扫码添加企业微信 · 点空白处返回', 'Scan to add on WeCom · tap outside to close')].filter(Boolean);
      const em = btn.getAttribute('data-ty-email') || ''; const ph = btn.getAttribute('data-ty-phone') || ''; const phLinks = ph.split('/').map(p=>p.trim()).filter(Boolean).map(p=>'<a class="ty-qr-tel" href="tel:'+esc(p)+'">☎ '+esc(p)+'</a>').join('');
      b.querySelector('figcaption').innerHTML = lines.map((t, i) => i === 0 ? '<b>' + esc(t) + '</b>' : '<span>' + esc(t) + '</span>').join('') + phLinks + (em ? '<a class="ty-qr-mail" href="mailto:' + esc(em) + '">' + esc(em) + '</a>' : '');
      b.classList.add('open');
      document.documentElement.style.overflow = 'hidden';
      b.querySelector('.pb-x').focus();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && box && box.classList.contains('open')) close();
    });
  })();

  function brandProductsSection(b) {
    const postersHtml = (Array.isArray(b.posters) && b.posters.length) ? brandPostersSection(b) : '';
    if (b.id === 'tongye' && postersHtml) return postersHtml;
    const list = b.products || [];
    if (!list.length && !b.productsFeed) return postersHtml;
    const ent = BRAND_ENTRANCES[b.id];
    const live = ent && ent.status === 'live';
    const wname = (b.weapp && b.weapp.name) || (ent && ent.name) || b.name;
    const subZh = live
      ? `产品与班期在「${wname}」小程序持续更新，官网同步展示；订购与支付请进入小程序`
      : '产品线一览，订购与定制请联系我们；小程序入口开通后将在上方业务入口点亮';
    const subEn = live
      ? `Products and schedules update in the \u201c${wname}\u201d mini program and are mirrored here; booking and payment happen in the mini program`
      : 'Our product lines at a glance \u2014 contact us to book or customize; the mini program entrance above lights up when it opens';
    // 20261225b 分组展示：产品带 group 字段时按 group 分块（同 group 连续归一块），各块单独小标题
    const hasGroup = list.some(t => t.group);
    let gridHtml;
    if (hasGroup) {
      const groups = [];
      list.forEach((t) => {
        const gname = t.group || '';
        let g = groups.find(x => x.name === gname);
        if (!g) { g = { name: gname, items: [] }; groups.push(g); }
        g.items.push(t);
      });
      // 20261225e groupFold：首个分组完整展示（浙江地接 6 宫格），其余分组默认折叠，点击展开
      gridHtml = groups.map((g, gi) => {
        const inner = `<div class="tour-grid${g.items.length <= 2 ? ' few' : ''}" data-product-grid="${b.id}${gi ? '-' + gi : ''}">${g.items.map((t) => prodCard(t, { brand: b.id, idx: list.indexOf(t) }, b)).join('')}</div>`;
        if (b.groupFold && gi > 0) {
          return `
      <details class="prod-group is-fold">
        <summary class="prod-group-title"><span>${esc(g.name)}</span><em class="pg-count">${T(g.items.length + ' 条线路', g.items.length + ' product' + (g.items.length > 1 ? 's' : ''))}</em><em class="pg-toggle" aria-hidden="true"></em></summary>
        ${inner}
      </details>`;
        }
        return `
      <div class="prod-group">
        ${g.name ? `<h3 class="prod-group-title">${esc(g.name)}</h3>` : ''}
        ${inner}
      </div>`;
      }).join('');
    } else {
      gridHtml = `<div class="tour-grid${list.length <= 2 ? ' few' : ''}" data-product-grid="${b.id}">${list.map((t, idx) => prodCard(t, { brand: b.id, idx }, b)).join('')}</div>`;
    }
    return postersHtml + `
    <section class="section alt brand-prods"${postersHtml ? '' : ' id="channel-products"'}><div class="wrap">
      ${secHead('PRODUCTS', '产品展示', subZh, null, 'Products', subEn)}
      ${gridHtml}
      <p class="prod-sync-note" data-sync-note="${b.id}" hidden></p>
    </div></section>`;
  }

  function initProductFeed(path, q) {
    if (path !== 'brand') return;
    const b = C.business.find(x => x.id === (q.id || 'tongye'));
    if (!b || !b.productsFeed) return;
    const grid = document.querySelector('[data-product-grid="' + b.id + '"]');
    const note = document.querySelector('[data-sync-note="' + b.id + '"]');
    if (!grid) return;
    fetch(b.productsFeed, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
      const list = Array.isArray(j) ? j : (j && j.products);
      if (!list || !list.length) return;
      b.products = list;
      grid.className = 'tour-grid' + (list.length <= 2 ? ' few' : '');
      grid.innerHTML = list.map((t, idx) => prodCard(t, { brand: b.id, idx }, b)).join('');
      if (note) { note.hidden = false; note.textContent = T('已同步自小程序产品库', 'Synced from the mini program catalogue'); }
      initReveal();
    }).catch(() => {});
  }

  function closeBookMask() {
    const m = document.getElementById('bookMask');
    if (m) m.remove();
  }

  function copyText(text, done) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
    } else fallbackCopy(text, done);
  }
  function fallbackCopy(text, done) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
      if (done) done();
    } catch (_) {}
  }

  function openBookModal(t, b, idx) {
    closeBookMask();
    const weapp = (b && b.weapp) || {};
    const wname = weapp.name || T('小程序', 'mini program');
    const ready = wxReady(t) && !!weapp.appId;
    const mask = document.createElement('div');
    mask.className = 'book-mask';
    mask.id = 'bookMask';
    const qrSrc = t.qr ? t.qr : (ready ? WX_API_BASE + '/api/wx/qrcode?brand=' + encodeURIComponent(b.id) + '&idx=' + idx : '');
    mask.innerHTML = `
      <div class="book-modal" role="dialog" aria-modal="true">
        <button class="book-close" type="button" aria-label="关闭">×</button>
        <h3>${esc(t.title)}</h3>
        <div class="book-qr-wrap"${qrSrc ? '' : ' hidden'}><img class="book-qr" src="${esc(qrSrc)}" alt="小程序码"></div>
        <p class="book-tip">${ready ? T('正在拉起「' + wname + '」小程序…', 'Opening the “' + wname + '” mini program…') : T('该线路正在上架中，请稍后在微信搜索小程序「' + wname + '」查看', 'This trip is being set up. Please search for the “' + wname + '” mini program in WeChat later.')}</p>
        <div class="book-actions" hidden>
          <button class="btn-book wide book-open" type="button">${T('打开小程序', 'Open mini program')}</button>
          <button class="book-copy" type="button">${T('复制链接', 'Copy link')}</button>
        </div>
      </div>`;
    const tip = mask.querySelector('.book-tip');
    const actions = mask.querySelector('.book-actions');
    const openBtn = mask.querySelector('.book-open');
    const copyBtn = mask.querySelector('.book-copy');
    const qrWrap = mask.querySelector('.book-qr-wrap');
    const qrImg = mask.querySelector('.book-qr');
    if (qrImg) qrImg.addEventListener('error', () => { qrWrap.hidden = true; });
    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.classList.contains('book-close')) closeBookMask();
    });
    document.body.append(mask);
    if (!ready) return;
    const showFallback = () => {
      if (t.qr || (qrImg && qrImg.complete && qrImg.naturalWidth > 0)) {
        tip.textContent = T('请用微信「扫一扫」或长按识别上方小程序码完成报名', 'Scan or long-press the mini program code in WeChat to register.');
      } else {
        qrWrap.hidden = true;
        tip.textContent = T('请打开微信，搜索小程序「' + wname + '」完成报名', 'Open WeChat and search for the “' + wname + '” mini program to register.');
      }
    };
    fetch(WX_API_BASE + '/api/wx/urllink', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brand: b.id, idx: idx })
    }).then(r => r.json().catch(() => null)).then(j => {
      if (!j || !j.ok || !j.url) return showFallback();
      const url = j.url;
      if (isWx) { tip.textContent = T('正在打开小程序…', 'Opening mini program…'); location.href = url; return; }
      actions.hidden = false;
      openBtn.onclick = () => { location.href = url; };
      copyBtn.onclick = () => copyText(url, () => { copyBtn.textContent = T('已复制链接', 'Link copied'); });
      tip.textContent = T('微信扫码，或点击「打开小程序」/ 复制链接到微信打开', 'Scan in WeChat, or tap “Open mini program” / copy the link into WeChat.');
    }).catch(showFallback);
  }

  // 报名按钮事件委托（路由重渲染后无需重绑）；产品归属品牌，按品牌取各自的小程序配置
  document.addEventListener('click', (e) => {
    const sc = e.target.closest('[data-scroll-to]');
    if (sc) {
      const target = document.getElementById(sc.dataset.scrollTo);
      if (target) { e.preventDefault(); window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 86, behavior: 'smooth' }); }
      return;
    }
    const el = e.target.closest('.btn-book');
    if (!el) return;
    if (el.hasAttribute('data-brand-channel')) return; // 品牌顾问按钮走下方品牌直连弹层
    const brand = (C.business || []).find(x => x.id === el.dataset.brand);
    const idx = Number(el.dataset.idx);
    const t = brand && (brand.products || [])[idx];
    if (t) { e.preventDefault(); openBookModal(t, brand, idx); }
  });

  /* ---------- 路由 ---------- */

  /* ---------- 产品详情页（20261225j：目的地接待，杂志风+携程结构，仅展示无订购） ----------
     idx1-4 专属真实行程数据，源自 Eric 提供的 4 份行程 docx（方案A/B/C 与 3天2晚），
     温馨提示已改客户向口吻；站内价格以 content.js 为准，本页不改价。 */
  const PD_CITY = (start, tianyi) => ({ h: '书藏古今 · 宁波市内一日', stay: '宿：宁波市区', nodes: [
    [start, '集合出发', '在您入住的酒店门口集合，商务车接团，开启宁波一日。'],
    [tianyi, '天一阁 · 月湖景区（约 70–90 分钟）', '亚洲现存最古老的私家藏书楼，明代范钦所建。游览宝书楼、天一池、尊经阁、明州碑林、秦氏支祠；出西门即入月湖，十洲烟柳，是宁波老城的文脉所在。'],
    ['10:30', '宁波博物馆（约 60 分钟 · 免费需预约）', '普利兹克奖建筑师王澍代表作，百万片旧砖瓦砌成的「瓦爿墙」本身就是展品。常设展《东方神舟》《阿拉老宁波》，一小时读懂宁波七千年。9:00–17:00 开放（16:00 停止入馆），周一闭馆，须提前实名预约。'],
    ['11:50', '中餐', '品尝宁波本地风味，稍事休整。'],
    ['13:10', '东钱湖 · 小普陀景区（约 90 分钟）', '浙江第一大淡水湖的精华段：陶公堤 → 月波书楼 → 水上观音（10 米雪花白花岗岩立像）→ 霞屿禅寺 → 补陀洞天（南宋石窟）→ 圆融广场（电影《长江七号》取景地）。'],
    ['15:00', '可选加游 · 韩岭老街 / 南塘老街', '韩岭是千年水乡古街；或回市区逛南塘老街，尝油赞子、缸鸭狗汤圆等宁波小吃。'],
    ['17:00', '返回市区 · 入住酒店', '晚餐自理，可选天一广场、老外滩或南塘老街商圈，早些休整。']
  ]});
  const PD_XIKOU = (first, last) => ({ h: '民国故里 · 奉化溪口一日', stay: '车程约 40km / 1h', nodes: [
    ...(first ? [['08:00', '赴奉化溪口（车程约 1 小时）', '从宁波市区出发，前往中国近代史名人故里——溪口。']] : [['07:40', '酒店早餐 · 退房', '早餐后办理退房，大件行李随车，轻装出游；08:00 发车赴奉化溪口。']]),
    ['09:00', '乘景区环保车上雪窦山', '雪窦山核心区统一换乘景区环保车（联票已含景交）。山路弯多，易晕车的朋友请提前半小时服药；山上比山下低 3–5℃，请备一件薄外套。'],
    ['09:30', '雪窦山景区（约 120 分钟）', '中国佛教五大名山、弥勒道场：妙高台别墅（蒋宋故居，海拔约 396 米）→ 晏坐石 → 千丈岩瀑布（落差 186 米）→ 张学良幽禁处 → 雪窦寺弥勒殿 → 将军楠 → 露天弥勒大佛（高 56.74 米，全球最高坐姿弥勒铜像）。'],
    ['11:50', '溪口风味中餐（约 60 分钟）', '奉化芋艿头、溪口牛肉干面、千层饼、雪窦山素面、溪口白虾，都是当地招牌。'],
    ['13:10', '溪口蒋氏故居景区（约 120 分钟）', '武岭门 → 三里老街 → 文昌阁（宋美龄下榻处）→ 武岭中学 → 小洋房（蒋经国读书处）→ 丰镐房 → 玉泰盐铺（蒋介石出生地），一条老街读完一段近代史。'],
    ['15:20', '三里老街自由活动 · 伴手礼', '现烤千层饼最值得带，另有芋艿头、水蜜桃制品、油焖笋。'],
    last
  ]});
  const PD_PUTUO = (variant) => ({ h: '海天佛国 · 普陀山祈福一日', stay: '车程约 100km / 1.5–2h', nodes: [
    ['07:40', '酒店早餐 · 早出发', '在酒店门口集合出发，行李随车。'],
    ['08:00', '经甬舟跨海大桥赴朱家尖（1.5–2 小时）', '走甬舟高速 G9211，穿越金塘大桥、西堠门大桥，海上行车视野极佳；抵朱家尖蜈蚣峙码头登船。'],
    ['10:00', '乘船登岛（航程约 15 分钟）', '凭身份证原件刷证登船，晴日可在甲板上远望洛迦山卧佛轮廓。'],
    [variant === '3day' ? '10:40' : '10:20', '西天景区（约 60–90 分钟）', '观音古洞（杨枝观音像、「二十五圆通」群像）→ 二龟听法石 → 磐陀石（天下第一石）→ 梅福庵（摸佛脚沾福气）→ 心字石。体力有限的长者可在观音古洞、心字石等平缓处休整，不必强登全程。'],
    [variant === '3day' ? '12:30' : '11:30', '岛上中餐（约 60 分钟）', '寺院素斋或岛上团队桌餐，具体以确认方案为准。'],
    [variant === '3day' ? '13:50' : '12:50', '普济禅寺（约 45 分钟）', '普陀山主刹：海印池 → 御碑亭 → 八大殿 →「活大殿」圆通宝殿，在中国第一个正身毗卢观音前为自己与亲人祈福求平安。'],
    [variant === '3day' ? '15:00' : '14:00', '紫竹林 · 南海观音（约 60 分钟）', '不肯去观音院（普陀开山祖庙）→ 潮音洞 → 33 米露天南海观音大佛面朝大海，是全团必拍的合影点。'],
    [variant === '3day' ? '16:20' : '15:20', '步行至客运码头 · 乘船出岛', '乘船返回朱家尖，原车接站返回宁波。'],
    variant === '3day'
      ? ['18:00', '返回市区 · 入住原酒店', '晚餐自理，可选老外滩、舟宿夜江；行李无需搬动，直接回房休整。']
      : ['18:00', '抵宁波 · 结束愉快行程', '约 18:00 抵宁波原集合点散团；建议订 19:00 以后的返程班次。']
  ]});
  const PD_DETAIL = {
    1: { imgs: [['img/pd-tianyi-v1.svg','天一阁','center'],['img/pd-mile-v1.svg','雪窦山弥勒大佛','center 42%'],['img/pd-jiang-v1.svg','蒋氏故居小洋房','center 40%']], days: '2 天 1 晚', stay: '宁波市区 1 晚', drive: '最长车程约 40km / 1h', end: 'Day 2 约 17:00 抵宁波散团',
      intro: '两天一主题，周末短途首选：第一天读宁波的书香与湖光，第二天走进溪口的民国故里与雪窦山弥勒道场。Day 2 下午散团，不占用第三日。',
      highlights: [
        ['书藏古今', '天一阁藏书楼、王澍的宁波博物馆、东钱湖小普陀——一天读懂宁波七千年文脉。'],
        ['民国故里', '雪窦山弥勒大佛与蒋氏故居三里老街，山水与近代史在同一天展开。'],
        ['一家一车', '2–6 人小包团，7 座商务车全程跟随，酒店门口集合，天天发班。']],
      itin: [PD_CITY('08:30', '08:50'), PD_XIKOU(false, ['16:00', '返回宁波 · 结束愉快行程', '约 17:00 抵达宁波，原集合点散团；建议订 19:00 以后的返程班次。'])],
      notes: ['请携带身份证原件，溪口两景区为实名加人脸识别入园，16:30 停止入园。',
        '宁波博物馆周一全天闭馆、天一阁周一上午闭馆（13:30 开馆）；如行程含周一，我们会提前与您确认调整顺序。',
        '雪窦山上比山下低 3–5℃，请备薄外套与舒适平底鞋；易晕车的朋友请提前半小时服药。',
        'Day 2 早餐后退房，大件行李随车；约 17:00 抵宁波散团，建议订 19:00 以后的返程班次。'] },
    2: { imgs: [['img/pd-tianyi-v1.svg','天一阁','center'],['img/pd-guanyin-v1.svg','普陀山南海观音','center 62%'],['img/pd-yuelai-v1.svg','普陀山越来越好石刻','center']], days: '2 天 1 晚', stay: '宁波市区 1 晚', drive: '最长车程约 100km / 1.5–2h', end: 'Day 2 约 18:00 抵宁波散团',
      intro: '两天一主题，周末短途首选：第一天读宁波的书香与湖光，第二天跨海登普陀山，在海天佛国祈福求平安。Day 2 下午散团，不占用第三日。',
      highlights: [
        ['书藏古今', '天一阁藏书楼、王澍的宁波博物馆、东钱湖小普陀——一天读懂宁波七千年文脉。'],
        ['海天佛国', '西天景区、普济禅寺、紫竹林南海观音，普陀山精华一日走完。'],
        ['一家一车', '2–6 人小包团，7 座商务车全程跟随，酒店门口集合，天天发班。']],
      itin: [PD_CITY('08:30', '08:50'), PD_PUTUO('2day')],
      notes: ['请携带身份证原件，普陀山登岛须刷证；门票为实名分时预约，请提前确认出行名单。',
        '岛上寺院香花券只收现金（普济寺、紫竹林、南海观音合计约 21 元/人），请自备 50 元以内零钞。',
        '普陀山步行量大且多台阶，建议穿舒适平底鞋；寺院区域请勿大声喧哗、不对佛像正面拍照。',
        '宁波博物馆周一全天闭馆、天一阁周一上午闭馆（13:30 开馆）；如行程含周一，我们会提前与您确认调整顺序。',
        '遇大风等天气普陀山可能调整船班，届时以景区公告为准，我们会提前与您沟通替代安排。',
        'Day 2 约 18:00 抵宁波散团，建议订 19:00 以后的返程班次。'] },
    3: { imgs: [['img/pd-mile-v1.svg','雪窦山弥勒大佛','center 42%'],['img/pd-guanyin-v1.svg','普陀山南海观音','center 62%'],['img/pd-jiang-v1.svg','蒋氏故居小洋房','center 40%']], days: '2 天 1 晚', stay: '宁波市区 1 晚', drive: '最长车程约 100km / 1.5–2h', end: 'Day 2 约 18:00 抵宁波散团',
      intro: '两天一主题，周末短途首选：第一天走进溪口民国故里与雪窦山，第二天跨海登普陀山祈福。两天均不受周一闭馆影响，排期更从容。',
      highlights: [
        ['民国故里', '雪窦山弥勒大佛与蒋氏故居三里老街，山水与近代史在同一天展开。'],
        ['海天佛国', '西天景区、普济禅寺、紫竹林南海观音，普陀山精华一日走完。'],
        ['一家一车', '2–6 人小包团，7 座商务车全程跟随，酒店门口集合，天天发班。']],
      itin: [PD_XIKOU(true, ['16:00', '返回宁波 · 入住酒店', '约 17:00 抵市区入住，早些休整；请提前备好次日零钞与平底鞋。']), PD_PUTUO('2day')],
      notes: ['请携带身份证原件：溪口两景区为实名加人脸识别入园（16:30 停止入园），普陀山登岛须刷证，门票为实名分时预约。',
        '岛上寺院香花券只收现金（普济寺、紫竹林、南海观音合计约 21 元/人），请自备 50 元以内零钞。',
        '雪窦山上比山下低 3–5℃，请备薄外套；普陀山步行量大且多台阶，建议舒适平底鞋，寺院区域请勿大声喧哗、不对佛像正面拍照。',
        '遇大风等天气普陀山可能调整船班，届时以景区公告为准，我们会提前与您沟通替代安排。',
        'Day 2 约 18:00 抵宁波散团，建议订 19:00 以后的返程班次。'] },
    4: { imgs: [['img/pd-qinshi-v1.svg','天一阁秦氏支祠','center'],['img/pd-guanyin-v1.svg','普陀山南海观音','center 62%'],['img/pd-mile-v1.svg','雪窦山弥勒大佛','center 42%']], days: '3 天 2 晚', stay: '宁波市区连住 2 晚', drive: '最长车程约 100km / 1.5–2h', end: 'Day 3 约 17:00 抵宁波散团',
      intro: '宁波深度三日：书藏古今、海天佛国、民国故里三大主题一次走完。连住宁波市区两晚不挪窝，行李不必每日搬动，节奏从容。',
      highlights: [
        ['三大主题一次走完', '天一阁与东钱湖、普陀山祈福、溪口雪窦山——宁波最值得去的地方都在这三天里。'],
        ['连住不挪窝', '宁波市区同一酒店连住 2 晚，含双早；去普陀山那天行李留在房间，回房即休整。'],
        ['一家一车', '2–6 人小包团，7 座商务车全程跟随，酒店门口集合，天天发班。']],
      itin: [PD_CITY('09:00', '09:20'), PD_PUTUO('3day'), PD_XIKOU(false, ['16:00', '乘车返回宁波 · 散团', '约 17:00 抵达宁波，原集合点散团，结束愉快行程；建议订 19:00 以后的返程班次。'])],
      notes: ['请携带身份证原件：普陀山登岛须刷证（门票实名分时预约），溪口两景区为实名加人脸识别入园（16:30 停止入园）。',
        '岛上寺院香花券只收现金（合计约 21 元/人），请自备 50 元以内零钞；普陀山步行量大且多台阶，建议舒适平底鞋，寺院区域请勿大声喧哗、不对佛像正面拍照。',
        '宁波博物馆周一全天闭馆、天一阁周一上午闭馆（13:30 开馆）；如行程含周一，我们会提前与您确认调整三日顺序，普陀与溪口不受周一影响。',
        '雪窦山上比山下低 3–5℃，请备薄外套；易晕车的朋友请提前半小时服药，雨天请穿防滑鞋。',
        '遇大风等天气普陀山可能调整船班，届时以景区公告为准，我们会提前与您沟通替代安排。',
        '标准双人房含双早，单人出行需补房差；Day 3 约 17:00 抵宁波散团，建议订 19:00 以后的返程班次。'] }
  };
  function productPage(q) {
    const b = C.business.find(x => x.id === (q.brand || 'mudidi')) || C.business.find(x => x.id === 'mudidi');
    const list = b.products || [];
    const idx = Math.min(Math.max(parseInt(q.idx, 10) || 0, 0), list.length - 1);
    const t = list[idx] || {};
    const pg = (C.brandPages || {})[b.id] || {};
    const sec = (pg.sections || []).find(s => s.groupKey && s.groupKey === t.group) || {};
    const parts = String(t.tagline || '').split('|').map(s => s.trim()).filter(Boolean);
    const route = parts[0] || t.tagline || '';
    const facts = parts.slice(1);
    const d = (b.id === 'mudidi') ? PD_DETAIL[idx] : null;
    const gallery = (d && d.imgs)
      ? d.imgs.map(x => ({ src: x[0], alt: x[1], pos: x[2] })).concat([{ src: 'img/md-dongqian-v2.svg', alt: T('东钱湖','Dongqian Lake'), pos: 'center 58%' }])
      : [t.img, pg.banner || b.img, 'img/hero-sea-b2-1600.webp'].filter((v, i, a) => v && a.indexOf(v) === i).map(src => ({ src, alt: t.title, pos: 'center' }));
    const others = list.map((x, i) => ({ x, i })).filter(o => o.i !== idx && !o.x.qrCard && PD_DETAIL[o.i]).slice(0, 3);
    const highlights = d ? d.highlights.map(x => ({ h: x[0], p: x[1] })) : [
      { h: T('行程脉络', 'The Route'), p: route || bizText(b, 'detail') },
      { h: T('出行方式', 'How You Travel'), p: facts.join(' · ') || T('资源直采到落地执行，一站式地接服务。', 'From direct sourcing to on-the-ground execution, one-stop destination service.') },
      { h: T('所属团队', 'The Team'), p: (sec.h || bizText(b, 'name')) + (sec.sub ? ' · ' + sec.sub : '') }
    ];
    const itinHtml = d
      ? d.itin.map((day, di) => `<div class="pd-day"><b>D${di + 1}</b><div>
          <h3>${esc(day.h)}</h3><p class="pd-stay">${esc(day.stay)}</p>
          <ol class="pd-timeline">${day.nodes.map(n => `<li><time>${esc(n[0])}</time><div><strong>${esc(n[1])}</strong><p>${esc(n[2])}</p></div></li>`).join('')}</ol>
        </div></div>`).join('')
      : `<div class="pd-day"><b>D1</b><div><h3>${esc(t.title)}</h3><p>${esc(t.tagline || '')}</p></div></div>`;
    const stayHtml = d ? `<section class="pd-sec"><div class="pd-num">03 · STAY &amp; TRANSPORT</div><h2>${T('住宿 · 交通 · 用餐','Stay, Transport & Meals')}</h2>
        <div class="pd-grid3">
          <div class="pd-card"><b>${T('住宿','Stay')}</b>${esc(d.stay)}，建议天一广场 / 月湖 / 鄞州万达商圈，兼顾次日早出方向；标准双人房，单人出行补房差。</div>
          <div class="pd-card"><b>${T('交通','Transport')}</b>7 座商务车全程跟随，酒店门口集合；${esc(d.drive)}。${d.itin.some(x => x.h.includes('普陀')) ? '普陀山经朱家尖蜈蚣峙码头乘船登岛，航程约 15 分钟。' : ''}${d.itin.some(x => x.h.includes('溪口')) ? '雪窦山核心区换乘景区环保车，联票已含景交。' : ''}</div>
          <div class="pd-card"><b>${T('用餐','Meals')}</b>行程含每日中餐节点${idx === 4 ? '与酒店双早' : ''}，晚餐自理，可选天一广场、老外滩、南塘老街商圈；具体餐标以确认方案为准。</div>
        </div></section>` : '';
    const notes = d ? d.notes : [T('页面为产品展示，不设在线订购','Showcase only — no online booking'), T('行程可按团队需求调整','Itinerary can be tailored to your group'), T('最终方案以品牌顾问确认为准','Final plan confirmed with our advisor')];
    return `<section class="pd-wrap"><div class="wrap">
      <nav class="pd-crumb"><a href="#home">${T('首页','Home')}</a><i>/</i><a href="#business">${T('业务平台','Business Platform')}</a><i>/</i><a href="#brand?id=${b.id}">${esc(bizText(b,'name'))}</a><i>/</i><em>${T('产品详情','Product Detail')}</em></nav>
      <div class="pd-gallery">
        <figure class="pd-main"><img src="${esc(gallery[0].src)}" alt="${esc(gallery[0].alt)}" style="object-position:${esc(gallery[0].pos)}"><figcaption><b>${esc(gallery[0].alt)}</b><span>${esc(b.en)} · ${esc(t.group || bizText(b,'name'))}</span></figcaption></figure>
        <div class="pd-side">${gallery.slice(1).map(g => `<figure><img src="${esc(g.src)}" alt="${esc(g.alt)}" loading="lazy" style="object-position:${esc(g.pos)}"></figure>`).join('')}</div>
      </div>
      <div class="pd-route" aria-hidden="true"><span>${T('宁波','Ningbo')}</span><i></i><span>${T('溪口','Xikou')}</span><i></i><span>${T('普陀山','Putuo')}</span></div>
      <div class="pd-head">
        <div>
          <div class="pd-eyebrow">FEATURED JOURNEY · ${T('精选产品展示','Featured Product')}</div>
          <h1>${esc(t.title)}</h1>
          <p class="pd-sub">${esc(d ? d.intro : (t.tagline || bizText(b,'detail')))}</p>
          <div class="pd-tags">${(t.tags || []).map(x => `<span>${esc(x)}</span>`).join('')}${d ? `<span>${esc(d.days)}</span><span>${esc(d.stay)}</span>` : ''}</div>
        </div>
        <aside class="pd-panel"><h3>${T('产品概览','Overview')}</h3>
          <div class="pd-row"><span>${T('所属业务','Business')}</span><b>${esc(bizText(b,'name'))}</b></div>
          <div class="pd-row"><span>${T('服务团队','Team')}</span><b>${esc(sec.h || bizText(b,'name'))}</b></div>
          ${d ? `<div class="pd-row"><span>${T('行程天数','Duration')}</span><b>${esc(d.days)}</b></div>
          <div class="pd-row"><span>${T('住宿','Stay')}</span><b>${esc(d.stay)}</b></div>
          <div class="pd-row"><span>${T('交通','Transport')}</span><b>7 座商务车 · 一家一车</b></div>
          <div class="pd-row"><span>${T('散团','Ends')}</span><b>${esc(d.end)}</b></div>` : ''}
          ${Number(t.price) > 0 ? `<div class="pd-row"><span>${T('参考价','From')}</span><b>¥${t.price} ${T('起/人','/ person')}</b></div>` : ''}
          <div class="pd-row"><span>${T('展示状态','Status')}</span><b>${T('仅展示','Showcase only')}</b></div>
          <p class="pd-note">${T('本页为产品展示，不设在线订购。具体行程、团期与报价以品牌顾问确认方案为准。','This page is a showcase only — no online booking. Itinerary, dates and pricing are confirmed with our advisor.')}</p>
          <a class="pd-back" href="#brand?id=${b.id}">${T('返回目的地接待','Back to Destination Services')}</a>
        </aside>
      </div>
      <section class="pd-sec"><div class="pd-num">01 · HIGHLIGHTS</div><h2>${T('产品亮点','Highlights')}</h2>
        <div class="pd-grid3">${highlights.map(x => `<div class="pd-card"><b>${esc(x.h)}</b>${esc(x.p)}</div>`).join('')}</div></section>
      <section class="pd-sec"><div class="pd-num">02 · ITINERARY</div><h2>${T('每日行程','Day by Day')}</h2>
        ${itinHtml}
        ${d ? `<p class="pd-fineprint">行程所列时间为参考安排，实际以出团当日景区公告与确认方案为准；景点开放与船班可能因天气等原因调整。</p>` : ''}</section>
      ${stayHtml}
      <section class="pd-sec"><div class="pd-num">${d ? '04' : '03'} · INCLUDED &amp; NOTES</div><h2>${T('服务包含与温馨提示','Included & Please Note')}</h2>
        <div class="pd-two"><div><b>${T('服务包含','Included')}</b><ul>
          <li>${T('目的地资源统筹与落地执行','Destination resources and on-the-ground execution')}</li>
          <li>${T('专业导览与团队协调','Expert guiding and team coordination')}</li>
          ${facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>
        <div><b>${T('温馨提示','Please Note')}</b><ul>
          ${notes.map(n => `<li>${esc(n)}</li>`).join('')}
          <li>${T('本页仅作产品展示，不设在线订购；最终方案以品牌顾问确认为准。','Showcase only — no online booking; final plan confirmed with our advisor.')}</li></ul></div></div></section>
      ${others.length ? `<section class="pd-sec"><div class="pd-num">${d ? '05' : '04'} · MORE</div><h2>${T('更多目的地产品','More Destinations')}</h2>
        <div class="pd-grid3">${others.map(o => `<a class="pd-more" href="#product?brand=${b.id}&idx=${o.i}"><img src="${esc(o.x.img)}" alt="${esc(o.x.title)}" loading="lazy"><b>${esc(o.x.title)}</b><span>${esc(o.x.tagline || '')}</span></a>`).join('')}</div></section>` : ''}
      <p class="pd-credit">${T('图片：东钱湖 Photo: 西安兵马俑 / Wikimedia Commons · CC BY-SA 4.0；其余为四季游资料图。','Dongqian Lake photo: Wikimedia Commons, CC BY-SA 4.0; other images from Sijiyou archives.')}</p>
      <div class="pd-foot">${T('用温暖陪伴每一段旅程','Warmth on Every Journey')} · SIJIYOU</div>
    </div></section>`;
  }

  const routes = {
    home: home,
    about: aboutPage,
    business: businessPage,
    brand: brandPage,
    product: productPage,
    news: newsPage,
    cases: casesPage,
    moments: momentsPage,
    cooperation: cooperationPage,
    contact: contactPage,
    statement: () => legalPage('statement'),
    privacy: () => legalPage('privacy')
  };

  const TITLES = { home: '', product: '产品详情', about: '集团介绍', business: '业务平台', news: '新闻资讯', cases: '活动案例', moments: '四季风采', cooperation: '商务合作', contact: '联系我们', statement: '网站声明', privacy: '隐私政策' };
  const TITLES_EN = { home: '', product: 'Product Detail', about: 'About Us', business: 'Business Platform', news: 'News', cases: 'Case Studies', moments: 'Moments', cooperation: 'Partnerships', contact: 'Contact', statement: 'Site Statement', privacy: 'Privacy Policy' };
  function initTimeline() {
    const tl = document.getElementById('tlDyn'); if (!tl) return;
    const prog = tl.querySelector('.tl-progress');
    const items = [...tl.querySelectorAll('.tl-item')];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('on')); if (prog) prog.style.height = '100%'; return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .35 });
    items.forEach(el => io.observe(el));
    let ticking = false;
    const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false;
      const r = tl.getBoundingClientRect(); const vh = window.innerHeight || 800;
      const p = Math.min(1, Math.max(0, (vh * .72 - r.top) / Math.max(1, r.height)));
      if (prog) prog.style.height = (p * 100).toFixed(1) + '%';
      let cur = null; items.forEach(el => { if (el.getBoundingClientRect().top < vh * .72) cur = el; });
      items.forEach(el => el.classList.toggle('cur', el === cur));
    }); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }
  function initReveal() {
    const els = app.querySelectorAll('.rv');
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      els.forEach(el => el.classList.add('in')); return;
    }
    document.documentElement.classList.add('js-rv');
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  }



  /* 投运专属：章节圆点高亮（视差由全站 scroll 监听统一处理 .ty-ph img） */
  function initTouyun() {
    const links = [...app.querySelectorAll('.ty-chapters a')];
    if (!links.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.dataset.tyCh === e.target.id));
    }), { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(a => { const el = document.getElementById(a.dataset.tyCh); if (el) io.observe(el); });
  }

  // 品牌直连：打开本品牌渠道弹层（小程序码 / 公众号 / 视频号 / 企业微信）
  document.addEventListener('click', function (ev) {
    var closer = ev.target.closest && ev.target.closest('[data-bc-close]');
    if (closer) { closeBrandContact(); return; }
    var channel = ev.target.closest && ev.target.closest('[data-brand-channel]');
    if (!channel) return;
    var bid = channel.getAttribute('data-brand-id');
    var b = C.business.find(function (x) { return x.id === bid; });
    if (!b) return;
    openBrandContact(b, channel.getAttribute('data-brand-channel'));
  });

  // 产品目录码：点开放大 + 打开/复制链接（Eric 2026-12-28）
  document.addEventListener('click', function (ev) {
    var copyBtn = ev.target.closest && ev.target.closest('[data-copy-link]');
    if (copyBtn) {
      var link = copyBtn.getAttribute('data-copy-link');
      var done = function () { toast(T('产品目录链接已复制', 'Catalogue link copied')); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, function(){ fallbackCopy(link); done(); });
      else { fallbackCopy(link); done(); }
      return;
    }
    var t = ev.target.closest && ev.target.closest('[data-catalog-qr]');
    if (!t) return;
    var e = BRAND_ENTRANCES.tongye;
    var old = document.getElementById('bcMask'); if (old) old.remove();
    var mask = document.createElement('div');
    mask.id = 'bcMask'; mask.className = 'bc-mask';
    mask.style.setProperty('--accent', e.accent || '#BFA05F');
    mask.innerHTML = `<div class="bc-modal" role="dialog" aria-modal="true" aria-labelledby="bcTitle">
        <button type="button" class="bc-close" data-bc-close aria-label="${T('关闭','Close')}">×</button>
        <div class="bc-kicker"><span>PRODUCT CATALOGUE</span><em>${T('产品目录','Catalogue')}</em></div>
        <h3 id="bcTitle">${T('同业产品目录','Travel Wholesale Catalogue')}</h3>
        <div class="bc-stage"><img class="bc-modal-qr" src="${esc(e.qr)}" alt="${T('同业产品目录二维码','Catalogue QR code')}"></div>
        <p class="bc-tip">${T('长按保存或微信扫码打开；复制小程序链接粘贴到微信也可打开','Press and hold to save, or scan with WeChat')}</p>
        <div class="bc-modal-actions"><a class="bc-btn" href="${esc(e.link)}" target="_blank" rel="noopener">${T('打开产品目录','Open Catalogue')}</a><button type="button" class="bc-ghost" data-copy-link="${esc(e.miniLink || e.link)}">${T('复制小程序链接','Copy mini-program link')}</button><button type="button" class="bc-ghost" data-bc-close>${T('关闭','Close')}</button></div>
      </div>`;
    document.body.appendChild(mask);
    requestAnimationFrame(function(){ mask.classList.add('show'); });
    mask.addEventListener('click', function(e2){ if (e2.target === mask) closeBrandContact(); });
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea'); ta.value = text; ta.style.position='fixed'; ta.style.opacity='0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (err) {}
    ta.remove();
  }

  // 小程序入口：微信内直接跳；普通浏览器复制链接+提示扫码（#小程序:// 协议浏览器无法打开）
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mini-link]');
    if (!b) return;
    var link = b.getAttribute('data-mini-link');
    if (/MicroMessenger/i.test(navigator.userAgent)) { location.href = link; return; }
    var done = function () { toast(T('链接已复制，请在微信中打开；或用微信扫码', 'Link copied — open it in WeChat, or scan the QR code')); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, done);
    else done();
  });
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'mini-toast'; t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 400); }, 3200);
  }


  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-news-toggle]');
    if (!b) return;
    var fold = b.closest('.wrap').querySelector('.news-fold');
    if (!fold) return;
    var open = fold.hidden;
    fold.hidden = !open;
    b.setAttribute('aria-expanded', String(open));
    b.innerHTML = open ? T('收起', 'Show Less') + ' ⌃' : T('展开全部', 'Show All') + ' ⌄';
    if (open) fold.querySelectorAll('.news-item').forEach(function (el, i) { el.style.animationDelay = (i * 45) + 'ms'; el.classList.add('fold-in'); });
  });

  function render() {
    const { path, q } = parseHash();
    const fn = routes[path] || (path ? notFoundPage : home);
    app.innerHTML = fn(q);
    app.classList.remove('route-in'); void app.offsetWidth; app.classList.add('route-in');
    const bb = C.business.find(x => x.id === (q.id || 'tongye'));
    const bt = path === 'brand' ? (bb ? bizText(bb, 'name') : T('业务平台', 'Business Platform')) : T(TITLES[path], TITLES_EN[path]);
    document.title = EN() ? (bt ? `${bt} · Sijiyou Group` : `${GROUP_EN} · ${SLOGAN_EN}`)
                           : (bt ? `${bt} · 四季游文旅集团` : '四季游文旅集团 · 用温暖陪伴每一段旅程');
    hookImages();
    document.querySelectorAll('.bottom-bar a').forEach(a => {
      const t = (a.getAttribute('href') || '').replace(/^#/, '');
      a.classList.toggle('active', t === path || (path === 'brand' && t === 'business'));
    });
    initReveal(); initTimeline(); initV7(); updateConvBar(path, q); initProductFeed(path, q); initTouyun();
    // 导航高亮（一级）
    document.querySelectorAll('#nav > .nav-item').forEach(li => {
      const a = li.querySelector('a');
      const target = (a.getAttribute('href') || '').replace(/^#/, '').split('?')[0];
      const cur = (path === 'brand' || path === 'product') ? 'business' : path;
      li.classList.toggle('active', target === cur);
    });
    // 二级高亮
    document.querySelectorAll('#nav .submenu a').forEach(a => {
      const h = a.getAttribute('href');
      a.classList.toggle('active', h === location.hash);
    });

    if (path === 'home') { initHero(); window.scrollTo(0, 0); }
    else if (q.sec && path !== 'about') {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(q.sec);
        if (el) window.scrollTo({ top: el.offsetTop - 74, behavior: 'smooth' });
      });
    } else if (q.brand) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById('brand-' + q.brand);
        if (el) {
          el.classList.add('focus');
          window.scrollTo({ top: el.offsetTop - 140, behavior: 'smooth' });
        }
      });
    } else window.scrollTo(0, 0);
  }

  /* ---------- Hero 轮播 ---------- */
  let heroTimer = null;
  function initHero() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dots button');
    if (!slides.length) return;
    slides.forEach(sl => { const im = sl.querySelector('img'); if (im && im.complete && im.naturalWidth) im.classList.add('loaded'); });
    let i = 0;
    clearInterval(heroTimer);
    function loadSlide(k) { const img = slides[k] && slides[k].querySelector('img[data-src]');
      if (img) { if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.sizes = img.dataset.sizes || '100vw'; } img.src = img.dataset.src; img.removeAttribute('data-src'); } }
    function go(n) {
      i = (n + slides.length) % slides.length; loadSlide(i); loadSlide((i + 1) % slides.length);
      slides.forEach((s, k) => s.classList.toggle('active', k === i));
      const rip=document.querySelector('.hero-ripple'); if(rip&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){rip.classList.remove('go');void rip.offsetWidth;rip.classList.add('go');}
      dots.forEach((d, k) => d.classList.toggle('active', k === i));
      const cur = document.getElementById('heroCur');
      if (cur) cur.textContent = String(i + 1).padStart(2, '0');
      const inner = document.querySelector('.hero-inner');
      const h1 = document.querySelector('.hero-inner h1');
      const p = document.querySelector('.hero-inner p');
      if (inner && h1 && p) {
        inner.classList.add('swap');
        setTimeout(() => { h1.textContent = heroText(i).title; p.textContent = heroText(i).sub; inner.classList.remove('swap'); }, 320);
      }
    }
    dots.forEach((d, k) => d.onclick = () => { go(k); reset(); });
    const heroEl=document.getElementById('hero'); let tx=null;
    if(heroEl){heroEl.addEventListener('touchstart',e=>{tx=e.touches[0].clientX},{passive:true});
      heroEl.addEventListener('touchend',e=>{if(tx===null)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>48){go(i+(dx<0?1:-1));reset();}},{passive:true});}
    function reset() {
      clearInterval(heroTimer);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      heroTimer = setInterval(() => { if (!document.hidden) go(i + 1); }, 6500);
    }
    reset();
    // 首屏只下第一张 Hero，其余空闲时再预取（轮播 6.5s，足够）
    const idle = window.requestIdleCallback || (cb => setTimeout(cb, 1800));
    idle(() => slides.forEach((_, k) => loadSlide(k)), { timeout: 3500 });
  }


  /* ---------- v7 山海流光：玻璃 / 水滴 / FLIP / 滚动叙事 ---------- */
  const REDUCED = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let flipState = null;
  function ensureFlip() {
    let ov = document.getElementById('flipOverlay');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'flipOverlay'; ov.className = 'flip-overlay'; ov.hidden = true;
    ov.innerHTML = `<div class="flip-backdrop" data-close></div>
      <div class="flip-panel" role="dialog" aria-modal="true" aria-label="">
        <button type="button" class="flip-close" data-close aria-label="${T('关闭','Close')}">×</button>
        <button type="button" class="flip-nav flip-prev" data-nav="-1" aria-label="${T('上一张','Previous')}">‹</button>
        <button type="button" class="flip-nav flip-next" data-nav="1" aria-label="${T('下一张','Next')}">›</button>
        <div class="flip-media"><img alt=""></div>
        <div class="flip-count" aria-live="polite"></div>
        <div class="flip-body"><div class="flip-en"></div><h3></h3><p class="flip-desc"></p><p class="flip-detail"></p><div class="flip-actions"></div></div>
      </div>`;
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      const nav = e.target.closest('[data-nav]');
      if (nav) { stepFlip(+nav.dataset.nav); return; }
      if (e.target.closest('[data-close]') || e.target.closest('.flip-media img')) closeFlip();
    });
    let tx = null;
    ov.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
    ov.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 48) stepFlip(dx < 0 ? 1 : -1); }, { passive: true });
    document.addEventListener('keydown', e => {
      if (!flipState) return;
      if (e.key === 'Escape') closeFlip();
      if (e.key === 'ArrowRight') stepFlip(1);
      if (e.key === 'ArrowLeft') stepFlip(-1);
    });
    return ov;
  }
  function flipData(el) {
    if (el.dataset.flip === 'brand') {
      const b = C.business.find(x => x.id === el.dataset.id); if (!b) return null;
      const ent = BRAND_ENTRANCES[b.id];
      return { img: brandImg(b), en: b.en, title: bizText(b,'name'), desc: bizText(b,'desc'), detail: bizText(b,'detail'),
        actions: `<a class="btn" href="#brand?id=${b.id}">${T('进入品牌页','Explore Brand')} →</a>` +
          (ent && ent.status === 'live' ? `<span class="flip-qr"><img src="${esc(ent.qr)}" alt="${esc(T(ent.name,ent.nameEn))}"><small>${T('微信扫码进入小程序','Scan with WeChat')}</small></span>` : '') };
    }
    return { img: el.dataset.img, en: el.dataset.flip === 'case' ? (el.dataset.cat === 'brand' ? T('品牌活动','Brand Campaign') : T('主题活动','Themed Event')) : T('四季风采','Moments'),
      title: el.dataset.title || '', desc: '', detail: '', actions: '' };
  }
  function openFlip(el) {
    const d = flipData(el); if (!d) return;
    const ov = ensureFlip(), panel = ov.querySelector('.flip-panel');
    ov.querySelector('.flip-media img').src = d.img;
    ov.querySelector('.flip-media img').alt = d.title;
    ov.querySelector('.flip-en').textContent = d.en;
    ov.querySelector('h3').textContent = d.title;
    ov.querySelector('.flip-desc').textContent = d.desc;
    ov.querySelector('.flip-detail').textContent = d.detail;
    ov.querySelector('.flip-actions').innerHTML = d.actions;
    panel.setAttribute('aria-label', d.title);
    const r = el.getBoundingClientRect();
    const group = el.dataset.flip === 'brand' ? [el] : [...document.querySelectorAll('.flip-card[data-flip="' + el.dataset.flip + '"]')];
    flipState = { el, rect: r, prevFocus: document.activeElement, group, idx: Math.max(0, group.indexOf(el)) };
    updateFlipNav(ov);
    ov.hidden = false; document.body.classList.add('flip-open');
    if (!REDUCED() && r.width && panel.animate) {
      const pr = panel.getBoundingClientRect();
      const dx = r.left + r.width/2 - (pr.left + pr.width/2), dy = r.top + r.height/2 - (pr.top + pr.height/2);
      const sc = Math.max(.18, Math.min(r.width/pr.width, r.height/pr.height));
      panel.animate([
        { transform: `translate(${dx}px,${dy}px) scale(${sc})`, borderRadius: '28px', opacity: .65 },
        { transform: 'translate(0,0) scale(1)', borderRadius: '30px', opacity: 1 }
      ], { duration: 560, easing: 'cubic-bezier(.22,.9,.26,1)' });
    }
    ov.querySelector('.flip-close').focus();
  }
  function updateFlipNav(ov) {
    const multi = flipState && flipState.group.length > 1;
    ov.querySelectorAll('.flip-nav').forEach(b => b.hidden = !multi);
    ov.querySelector('.flip-count').textContent = multi ? (flipState.idx + 1) + ' / ' + flipState.group.length : '';
  }
  function stepFlip(dir) {
    if (!flipState || flipState.group.length < 2) return;
    flipState.idx = (flipState.idx + dir + flipState.group.length) % flipState.group.length;
    const el = flipState.group[flipState.idx]; flipState.el = el;
    const d = flipData(el); if (!d) return;
    const ov = ensureFlip();
    const img = ov.querySelector('.flip-media img');
    img.src = d.img; img.alt = d.title;
    ov.querySelector('.flip-en').textContent = d.en;
    ov.querySelector('h3').textContent = d.title;
    ov.querySelector('.flip-desc').textContent = d.desc;
    ov.querySelector('.flip-detail').textContent = d.detail;
    ov.querySelector('.flip-actions').innerHTML = d.actions;
    if (!REDUCED() && img.animate) img.animate([{ opacity: .25, transform: 'scale(1.035)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.22,.9,.26,1)' });
    updateFlipNav(ov);
  }
  function closeFlip() {
    if (!flipState) return;
    const ov = document.getElementById('flipOverlay'), panel = ov.querySelector('.flip-panel');
    const { el, prevFocus } = flipState; flipState = null;
    const done = () => { ov.hidden = true; document.body.classList.remove('flip-open'); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    if (REDUCED() || !el.isConnected || !panel.animate) { done(); return; }
    const r = el.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    const dx = r.left + r.width/2 - (pr.left + pr.width/2), dy = r.top + r.height/2 - (pr.top + pr.height/2);
    const sc = Math.max(.18, Math.min(r.width/pr.width, r.height/pr.height));
    const anim = panel.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) scale(${sc})`, opacity: .55 }
    ], { duration: 460, easing: 'cubic-bezier(.5,0,.3,1)' });
    if (anim && anim.finished) anim.finished.then(done).catch(done); else setTimeout(done, 480);
  }
  function liquidPills(scope) {
    scope.querySelectorAll('.liquid-tabs').forEach(tabsEl => {
      const pill = tabsEl.querySelector('.liquid-pill'); if (!pill) return;
      const move = (a) => { if (!a) return;
        pill.style.width = a.offsetWidth + 'px';
        pill.style.transform = `translateX(${a.offsetLeft}px)`;
        pill.classList.remove('stretch'); void pill.offsetWidth; pill.classList.add('stretch'); };
      move(tabsEl.querySelector('.tab.active') || tabsEl.querySelector('.tab'));
      tabsEl.querySelectorAll('.tab').forEach(a => {
        a.addEventListener('mouseenter', () => move(a));
        a.addEventListener('focus', () => move(a));
      });
      tabsEl.addEventListener('mouseleave', () => move(tabsEl.querySelector('.tab.active')));
    });
  }
  function navDrop() {
    const nav = document.getElementById('nav'); if (!nav) return;
    let drop = nav.querySelector('.nav-drop');
    if (!drop) { drop = document.createElement('span'); drop.className = 'nav-drop'; drop.setAttribute('aria-hidden','true'); nav.appendChild(drop); }
    const move = (li) => { if (!li || window.innerWidth <= 1024) { drop.style.opacity = 0; return; }
      drop.style.opacity = 1; drop.style.width = li.offsetWidth + 'px';
      drop.style.transform = `translateX(${li.offsetLeft}px)`;
      drop.classList.remove('stretch'); void drop.offsetWidth; drop.classList.add('stretch'); };
    const active = () => nav.querySelector('.nav-item.active');
    requestAnimationFrame(() => move(active()));
    nav.querySelectorAll('.nav-item').forEach(li => {
      li.addEventListener('mouseenter', () => move(li));
      li.addEventListener('focusin', () => move(li));
    });
    nav.addEventListener('mouseleave', () => move(active()));
  }
  function counters() {
    app.querySelectorAll('.num[data-count]').forEach(el => {
      const raw = el.dataset.count, m = String(raw).match(/([\d.]+)/); if (!m || REDUCED()) return;
      const target = parseFloat(m[1]), suffix = raw.replace(m[1], ''), dec = (m[1].split('.')[1] || '').length;
      const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.disconnect();
        const t0 = performance.now();
        const step = (t) => { const p = Math.min(1, (t - t0) / 1400), ease = 1 - Math.pow(1 - p, 3);
          el.textContent = (target * ease).toFixed(dec) + suffix; if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }), { threshold: .4 });
      io.observe(el);
    });
  }
  function dragRail() {
    const rail = document.getElementById('brandRail'); if (!rail) return;
    let down = false, sx = 0, sl = 0, vel = 0, lx = 0, moved = false;
    rail.addEventListener('pointerdown', e => { down = true; moved = false; sx = lx = e.clientX; sl = rail.scrollLeft; vel = 0; rail.classList.add('dragging'); });
    rail.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx;
      if (Math.abs(dx) > 6) moved = true; vel = e.clientX - lx; lx = e.clientX; rail.scrollLeft = sl - dx; });
    const up = () => { if (!down) return; down = false; rail.classList.remove('dragging');
      if (REDUCED()) return; let v = -vel * 1.6;
      const glide = () => { if (Math.abs(v) < .4) return; rail.scrollLeft += v; v *= .94; requestAnimationFrame(glide); };
      requestAnimationFrame(glide); };
    rail.addEventListener('pointerup', up); rail.addEventListener('pointercancel', up);
    rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }
  function initV7() {
    document.body.classList.add('v7');
    app.querySelectorAll('[data-flip]').forEach(el => {
      el.addEventListener('click', e => { if (e.target.closest('a')) return; openFlip(el); });
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFlip(el); } });
    });
    liquidPills(app); navDrop(); counters(); dragRail(); spotlight(); magnetic(); introSplash();
    /* 3D 倾斜（桌面指针）+ Hero 光标光晕 */
    if (!REDUCED() && window.matchMedia('(hover:hover)').matches) {
      app.querySelectorAll('.flip-card').forEach(card => {
        card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
          card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-7px) scale(1.015)`; });
        card.addEventListener('pointerleave', () => { card.style.transform = ''; });
      });
      const hero = app.querySelector('.hero');
      if (hero) { const aura = document.createElement('div'); aura.className = 'hero-aura'; hero.appendChild(aura);
        hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect();
          aura.style.left = (e.clientX - r.left) + 'px'; aura.style.top = (e.clientY - r.top) + 'px'; }); }
    }
    app.querySelectorAll('.btn,.tab,.lang-btn').forEach(b => b.addEventListener('pointerdown', e => {
      if (REDUCED()) return;
      const r = b.getBoundingClientRect(), rip = document.createElement('span'); rip.className = 'btn-ripple';
      const d = Math.max(r.width, r.height) * 2;
      rip.style.width = rip.style.height = d + 'px';
      rip.style.left = (e.clientX - r.left - d/2) + 'px'; rip.style.top = (e.clientY - r.top - d/2) + 'px';
      b.appendChild(rip); setTimeout(() => rip.remove(), 700);
    }));
  }
  /* v7.1 主流高级手法：光标聚光 / 磁吸按钮 / 开场仪式 */
  function spotlight() {
    if (REDUCED() || !window.matchMedia('(hover:hover)').matches) return;
    app.querySelectorAll('.flip-card,.rail-chip,.news-feature,.be-card').forEach(el => {
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); if (!r.width) return;
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
    });
  }
  function magnetic() {
    if (REDUCED() || !window.matchMedia('(hover:hover)').matches) return;
    app.querySelectorAll('.btn').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); if (!r.width) return;
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        b.style.transform = `translate(${x * 10}px,${y * 7 - 3}px) scale(1.03)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }
  /* 每日首次开场：画笔描绘波纹 → 官方 logo → 中英文 → 飞回页眉（≤3s，可跳过） */
  let introDone = false;
  function introSplash() {
    if (introDone || REDUCED()) return; introDone = true;
    let force = /[?&]intro=1\b/.test(location.search);
    try { force = force || sessionStorage.getItem('sijiyou-intro-force') === '1'; } catch (e) {}
    const today = new Date(); const key = today.getFullYear() + '-' + (today.getMonth()+1) + '-' + today.getDate();
    try {
      if (!force && localStorage.getItem('sijiyou-intro-date') === key) return;
      localStorage.setItem('sijiyou-intro-date', key);
    } catch (e) {}
    /* 官方 logo 几何（实测 upload.png）：四象限螺旋，每象限 5 条同心弧共 20 条；
       圆心 TL(638,355) TR(903,355) BL(638,976) BR(903,976)，半径 62/146/230/314/397，线宽 26，圆头；
       左红 #B23A5E 右蓝 #0A7CB4（官方渐变取中值），与官方图叠加验证重合 */
    const quad = [
      { cx:638, cy:355, mx:1, my:1, c:'#B23A5E' }, { cx:903, cy:355, mx:-1, my:1, c:'#0A7CB4' },
      { cx:638, cy:976, mx:1, my:-1, c:'#A23457' }, { cx:903, cy:976, mx:-1, my:-1, c:'#086FA8' }];
    const radii = [62,146,230,314,397]; const ends = [46,78,88,84,64];
    let arcIdx = 0; const pathList = [];
    radii.forEach((r,i) => {
      const a1 = (-104 - 8.5*i) * Math.PI/180, a2 = ends[i] * Math.PI/180;
      quad.forEach(q => {
        const sx = q.cx + q.mx*r*Math.cos(a1), sy = q.cy + q.my*r*Math.sin(a1);
        const ex = q.cx + q.mx*r*Math.cos(a2), ey = q.cy + q.my*r*Math.sin(a2);
        const large = (ends[i] - (-104 - 8.5*i)) > 180 ? 0 : 1; /* 跨度=360-(end-start) */
        const sweep = (q.mx*q.my > 0) ? 0 : 1;
        const d = `M${sx.toFixed(1)} ${sy.toFixed(1)} A${r} ${r} 0 ${large} ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        const delay = i*110;
        pathList.push(`<path id="ia${arcIdx}" class="intro-arc" pathLength="100" stroke="${q.c}" style="animation-delay:${delay}ms" d="${d}"/>` +
          `<circle class="intro-pen" r="15" fill="${q.c}"><animateMotion dur="0.7s" begin="${delay}ms" fill="freeze"><mpath href="#ia${arcIdx}"/></animateMotion>` +
          `<animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.12;.82;1" dur="0.7s" begin="${delay}ms" fill="freeze"/></circle>`);
        arcIdx++;
      });
    });
    const paths = pathList.join('');
    const zh = '四季游文旅集团'.split('').map((c,i) => `<span style="animation-delay:${1080+i*65}ms">${c}</span>`).join('');
    const d = document.createElement('div');
    d.className = 'intro-splash intro-daily'; d.setAttribute('aria-hidden','true');
    d.innerHTML = `<div class="intro-stage">
        <div class="intro-logo-wrap">
          <svg class="intro-draw" viewBox="200 60 1140 1215" aria-hidden="true">${paths}</svg>
          <img class="intro-official" src="img/logo-official-alpha-v2.png" alt="">
        </div>
        <div class="intro-name">${zh}</div>
        <div class="intro-en">ZHEJIANG SIJIYOU CULTURE &amp; TOURISM GROUP</div>
        <div class="intro-line"><i></i></div>
        <div class="intro-skip">${T('轻触跳过','Tap to skip')}</div>
      </div>`;
    document.body.appendChild(d);
    document.body.classList.add('intro-playing');
    let finished = false; const timers = [];
    const cleanup = () => {
      timers.forEach(clearTimeout);
      document.removeEventListener('pointerdown', skip, true);
      document.removeEventListener('keydown', skip, true);
      d.remove(); document.body.classList.remove('intro-playing');
    };
    const finish = (fly) => {
      if (finished) return; finished = true;
      const stage = d.querySelector('.intro-stage');
      const target = document.querySelector('.brand-logo');
      if (fly && target && stage.animate) {
        const r = stage.getBoundingClientRect(), t = target.getBoundingClientRect();
        const dx = t.left + t.width/2 - (r.left + r.width/2);
        const dy = t.top + t.height/2 - (r.top + r.height/2);
        const sc = Math.max(.12, t.width / r.width);
        stage.animate([
          { transform:'translate(0,0) scale(1)', opacity:1 },
          { transform:`translate(${dx}px,${dy}px) scale(${sc})`, opacity:.15 }
        ], { duration:620, easing:'cubic-bezier(.6,0,.25,1)', fill:'forwards' });
        d.classList.add('out');
        document.body.classList.add('intro-reveal');
        timers.push(setTimeout(() => { cleanup(); document.body.classList.remove('intro-reveal'); }, 660));
      } else {
        d.classList.add('out');
        timers.push(setTimeout(cleanup, 260));
      }
    };
    const skip = () => finish(false);
    document.addEventListener('pointerdown', skip, true);
    document.addEventListener('keydown', skip, true);
    timers.push(setTimeout(() => finish(true), 2280));
  }
  /* 轻视差：Hero 图与集团图随滚动微移 */
  let parTick = false;
  window.addEventListener('scroll', () => {
    if (parTick || REDUCED()) return; parTick = true;
    requestAnimationFrame(() => { parTick = false; const y = window.scrollY;
      document.querySelectorAll('.hero-slide.active').forEach(el => { if (y < window.innerHeight) el.style.translate = `0 ${y * .18}px`; });
      document.querySelectorAll('.about-visual img,.brand-hero img,.ty-ph img').forEach(img => {
        const r = img.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) img.style.translate = `0 ${(r.top + r.height/2 - window.innerHeight/2) * -.04}px`;
      });
    });
  }, { passive: true });

  /* ---------- 语言切换 / 底部栏 / 页眉文案 ---------- */
  const BOTTOM_EN = { '#home': 'Home', '#business': 'Business', '#cooperation': 'Partner', '#contact': 'Contact' };
  const BOTTOM_ZH = { '#home': '首页', '#business': '业务', '#cooperation': '合作', '#contact': '联系' };
  function applyLangChrome() {
    document.documentElement.lang = EN() ? 'en' : 'zh-CN';
    document.querySelectorAll('.bottom-bar a').forEach(a => {
      const h = a.getAttribute('href');
      const label = EN() ? BOTTOM_EN[h] : BOTTOM_ZH[h];
      if (label && a.lastChild) a.lastChild.textContent = label;
    });
    const bb = document.querySelector('.bottom-bar');
    if (bb) bb.setAttribute('aria-label', T('快捷导航', 'Quick navigation'));
    const nav = document.getElementById('nav');
    if (nav) nav.setAttribute('aria-label', T('主导航', 'Main navigation'));
    const brand = document.querySelector('.brand');
    if (brand) brand.setAttribute('aria-label', T('四季游文旅集团首页', 'Sijiyou Group home'));
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', EN()
      ? 'Founded in 2013 and headquartered in Ningbo, Zhejiang, Zhejiang Sijiyou Culture & Tourism Group is a fully integrated tourism group spanning investment, design and operations, all-for-one tourism planning, destination services and travel product wholesale.'
      : '四季游文旅集团成立于2013年，总部位于浙江宁波，涵盖产业投资设计运营、全域旅游规划设计、目的地接待及旅游资源产品批发的一体化全生态链文旅集团。');
    document.querySelectorAll('.lang-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === LANG);
      b.setAttribute('aria-pressed', String(b.dataset.lang === LANG));
    });
    renderQuickContact(); applyFont();
    const top = document.getElementById('toTop');
    if (top) top.setAttribute('aria-label', T('回到顶部', 'Back to top'));
  }

  /* ---------- v8.8 品牌页转化条：滚过 Hero 后出现，咨询/电话/小程序一触达 ---------- */
  let convDismissed = false;
  try { convDismissed = sessionStorage.getItem('sijiyou-conv-off') === '1'; } catch (e) {}
  function updateConvBar(path, q) {
    let bar = document.getElementById('convBar');
    const onBrand = path === 'brand';
    document.body.classList.toggle('is-brand', onBrand);
    if (onBrand) {
      const qc = document.getElementById('quickContact');
      if (qc) { qc.classList.remove('open'); const qb = qc.querySelector('.qc-main'); if (qb) qb.setAttribute('aria-expanded', 'false'); }
    }
    const b = path === 'brand' ? C.business.find(x => x.id === (q.id || 'tongye')) : null;
    document.body.classList.toggle('has-conv', !!b && !convDismissed);
    if (!b || convDismissed) { if (bar) bar.classList.remove('show'); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'convBar'; bar.className = 'conv-bar'; document.body.appendChild(bar); }
    const ent = BRAND_ENTRANCES[b.id];
    const live = ent && ent.status === 'live' && (ent.qr || ent.link);
    const hasWecom = !!(ent && ent.wecom);
    const name = bizText(b, 'name');
    bar.style.setProperty('--accent', (ent && ent.accent) || '#C8A45C');
    bar.setAttribute('aria-label', T(name + ' 品牌入口', name + ' brand contact'));
    bar.classList.add('collapsed');
    bar.innerHTML = `
      <button type="button" class="conv-toggle" aria-expanded="false" aria-label="${T('展开咨询入口','Expand contact')}"><span class="conv-dot" aria-hidden="true"></span>${T('咨询','Contact')} ›</button>
      <div class="conv-txt"><b>${esc(name)}</b><span>${esc(bizText(b, 'desc'))}</span></div>
      <div class="conv-actions">
        ${live ? `<button type="button" class="conv-btn is-mini" data-conv-mini>${T('小程序报名', 'Mini Program')}</button>` : ''}
        ${hasWecom
          ? `<button type="button" class="conv-btn is-main" data-conv-wecom>${T('品牌企微', 'Brand WeCom')}</button>`
          : `<a class="conv-btn is-main" href="${C.contact.customerService}" target="_blank" rel="noopener" data-conv-src="${esc(b.id)}">${T('集团官网客服', 'Group Support')}</a>`}
      </div>
      <button type="button" class="conv-close" aria-label="${T('关闭咨询条', 'Dismiss')}">×</button>`;
    bar.querySelector('.conv-toggle').addEventListener('click', () => {
      const open = bar.classList.toggle('collapsed') === false;
      bar.querySelector('.conv-toggle').setAttribute('aria-expanded', String(open));
    });
    bar.querySelector('.conv-close').addEventListener('click', () => {
      convDismissed = true;
      try { sessionStorage.setItem('sijiyou-conv-off', '1'); } catch (e) {}
      bar.classList.remove('show'); document.body.classList.remove('has-conv');
    });
    const mini = bar.querySelector('[data-conv-mini]');
    if (mini) mini.addEventListener('click', () => {
      const el = document.querySelector('.brand-entrance');
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: 'smooth' });
    });
    const wbtn = bar.querySelector('[data-conv-wecom]');
    if (wbtn) wbtn.addEventListener('click', () => {
      const w = ent.wecom || {};
      if (w.status === 'live' && (w.qr || w.link)) { openBrandContact(b, 'wecom'); return; }
      const el = document.getElementById('brand-connect');
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: 'smooth' });
    });
    onConvScroll();
  }
  function onConvScroll() {
    const bar = document.getElementById('convBar');
    if (!bar || convDismissed || !document.body.classList.contains('has-conv')) return;
    const y = window.scrollY, vh = window.innerHeight || 800;
    const nearEnd = y + vh > document.documentElement.scrollHeight - 460;
    bar.classList.toggle('show', y > 520 && !nearEnd);
  }
  let convTick = false;
  window.addEventListener('scroll', () => {
    if (convTick) return; convTick = true;
    requestAnimationFrame(() => { convTick = false; onConvScroll(); });
  }, { passive: true });

  /* ---------- v8.8 字号切换：标准 / 大 / 特大（乐龄友好，记住选择） ---------- */
  function applyFont() {
    const lv = document.documentElement.dataset.font || '0';
    const btn = document.getElementById('fontToggle');
    if (btn) {
      btn.innerHTML = 'A' + (lv === '1' ? '<sup>+</sup>' : lv === '2' ? '<sup>++</sup>' : '');
      btn.setAttribute('aria-label', T('字号大小：', 'Text size: ') + T(['标准', '大', '特大'][+lv] || '标准', ['Standard', 'Large', 'Extra large'][+lv] || 'Standard'));
      btn.classList.toggle('on', lv !== '0');
    }
  }
  (function fontToggle() {
    const btn = document.getElementById('fontToggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const cur = +(document.documentElement.dataset.font || '0');
      const next = String((cur + 1) % 3);
      document.documentElement.dataset.font = next;
      try { localStorage.setItem('sijiyou-font', next); } catch (e) {}
      applyFont();
      toast(T(['字号：标准', '字号：大', '字号：特大'][+next], ['Text size: Standard', 'Text size: Large', 'Text size: Extra large'][+next]));
    });
    applyFont();
  })();

  function renderQuickContact() {
    let qc = document.getElementById('quickContact');
    const open = qc && qc.classList.contains('open');
    if (!qc) { qc = document.createElement('div'); qc.id = 'quickContact'; qc.className = 'quick-contact'; document.body.appendChild(qc); }
    qc.innerHTML = `
      <div class="qc-actions" role="group" aria-label="${T('快捷联系','Quick contact')}">
        <a class="qc-item" href="${C.contact.customerService}" target="_blank" rel="noopener"><span>${T('官网客服','Website Support')}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z"/></svg></i></a>
        <a class="qc-item" href="${telHref(C.contact.tel)}"><span>${T('拨打电话','Call us')}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h4l1.5 4.5L8 10.5a13 13 0 0 0 5.5 5.5l2-2.5L20 15v4a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 3 6.2 2 2 0 0 1 5 4Z"/></svg></i></a>
        <a class="qc-item" href="${mailHref()}"><span>${T('发送邮件','Email us')}</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg></i></a>
      </div>
      <button type="button" class="qc-main" aria-expanded="${open ? 'true' : 'false'}" aria-label="${T('快捷联系：客服、电话、邮箱','Quick contact: service, phone, email')}">
        <span class="cs-dot" aria-hidden="true"></span>${T('联系','Contact')}
      </button>`;
    qc.classList.toggle('open', !!open);
    qc.querySelector('.qc-main').addEventListener('click', () => {
      const now = qc.classList.toggle('open');
      qc.querySelector('.qc-main').setAttribute('aria-expanded', String(now));
    });
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeBrandContact(); const qc = document.getElementById('quickContact'); if (qc) { qc.classList.remove('open'); const b = qc.querySelector('.qc-main'); if (b) b.setAttribute('aria-expanded','false'); } } });
  function setLang(lang) {
    if (lang === LANG) return;
    LANG = lang;
    try { localStorage.setItem('sijiyou-lang', LANG); } catch (e) {}
    const y = window.scrollY;
    applyLangChrome(); renderNav(); renderFooter(); render();
    window.scrollTo(0, y);
  }
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------- 图片淡入（加载完成才显形，避免半图/抖动） ---------- */
  function hookImages() {
    document.documentElement.classList.add('js-img');
    app.querySelectorAll('img[loading="lazy"]').forEach(img => {
      if (img.complete && img.naturalWidth) img.classList.add('loaded');
      else {
        img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
        img.addEventListener('error', () => img.classList.add('loaded'), { once: true });
      }
    });
    setTimeout(() => app.querySelectorAll('img[loading="lazy"]:not(.loaded)').forEach(i => i.classList.add('loaded')), 1600);
  }

  /* ---------- 滚动头部 + 进度条 + 回到顶部 ---------- */
  const progress = document.getElementById('scrollProgress');
  const toTop = document.getElementById('toTop');
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  let scrollTick = false;
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
    if (scrollTick) return; scrollTick = true;
    requestAnimationFrame(() => {
      scrollTick = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      if (toTop) toTop.classList.toggle('show', window.scrollY > 640);
    });
  }, { passive: true });

  /* 内容加载：若同目录存在 content.json（后台发布产物），覆盖内置 content.js */
  const start = () => { applySeason(); applyLangChrome(); renderNav(); renderFooter(); render(); window.addEventListener('hashchange', render); };
  // 先用内置 content 立即渲染（不等 content.json 的往返/404），后台覆盖到达后再无刷新重渲染
  start();
  if (window.fetch) fetch('content.json', { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : null))
    .then(j => { if (j && j.brand) { Object.keys(j).forEach(k => { window.SITE_CONTENT[k] = j[k]; });
      const y = window.scrollY; renderNav(); renderFooter(); render(); window.scrollTo(0, y); } })
    .catch(() => {});
  // Service Worker：重复访问秒开；版本随发布递增，旧缓存自动清（见 sw.js）
  /* ---------- 代表项目：点主图看大图（灯箱） ---------- */
  (function zoomBox() {
    let box = null, img = null, cap = null, num = null;
    let list = [], at = 0;
    const ensure = () => {
      if (box) return;
      box = document.createElement('div');
      box.className = 'zoom-box';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>'
        + '<button type="button" class="zoom-x" aria-label="关闭">×</button>'
        + '<button type="button" class="zoom-rot" aria-label="旋转查看">↻ ' + T('旋转看图', 'Rotate') + '</button>'
        + '<div class="zoom-nav"><button type="button" class="zoom-prev" aria-label="上一张">‹</button>'
        + '<span class="zoom-num"></span>'
        + '<button type="button" class="zoom-next" aria-label="下一张">›</button></div>';
      document.body.appendChild(box);
      img = box.querySelector('img'); cap = box.querySelector('figcaption'); num = box.querySelector('.zoom-num');
      box.querySelector('.zoom-x').addEventListener('click', close);
      box.querySelector('.zoom-prev').addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
      box.querySelector('.zoom-next').addEventListener('click', (e) => { e.stopPropagation(); step(1); });
      box.querySelector('.zoom-rot').addEventListener('click', (e) => { e.stopPropagation(); box.classList.toggle('rot'); });
      box.addEventListener('click', (e) => { if (e.target === box || e.target.tagName === 'FIGURE' || e.target.tagName === 'FIGCAPTION') close(); });
      // 触摸端：左右滑动切换
      let sx = 0, sy = 0, moved = false;
      box.addEventListener('touchstart', (e) => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; moved = false; }, { passive: true });
      box.addEventListener('touchend', (e) => {
        const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) { step(dx < 0 ? 1 : -1); moved = true; }
      }, { passive: true });
    };
    const show = () => {
      const it = list[at]; if (!it) return;
      img.src = it.src; img.alt = it.t || '';
      cap.textContent = it.t || ''; cap.style.display = it.t ? '' : 'none';
      num.textContent = (at + 1) + ' / ' + list.length;
      box.classList.toggle('multi', list.length > 1);
      box.classList.remove('rot');
    };
    const step = (d) => { if (!list.length) return; at = (at + d + list.length) % list.length; show(); };
    const close = () => { if (!box) return; box.classList.remove('open', 'rot'); document.documentElement.style.overflow = ''; };
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a.proj-zoom');
      if (!a) return;
      e.preventDefault();
      ensure();
      list = [...document.querySelectorAll('a.proj-zoom')].map(n => ({ src: n.getAttribute('href'), t: n.getAttribute('data-zoom') }));
      at = Math.max(0, list.findIndex(n => n.src === a.getAttribute('href')));
      show();
      box.classList.add('open');
      document.documentElement.style.overflow = 'hidden';
    });
    document.addEventListener('keydown', (e) => {
      if (!box || !box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    });
  })();

  /* ---------- 投资指南入口：站内 /invest/ 未就绪时自动回落到 invest.4strip.com ---------- */
  (function invGuide() {
    const root = document.documentElement;
    const probe = new Image();
    probe.onload = () => { root.dataset.invok = '1'; };
    probe.src = '/invest/photos/bg-cave.jpg';
    document.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[data-inv-guide]');
      if (!a || root.dataset.invok === '1') return;
      e.preventDefault();
      window.open('https://invest.4strip.com/', '_blank', 'noopener');
    });
  })();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  /* ---------- 后台入口：长按 logo 3 秒 → 登录页（仅内部知道） ---------- */
  const ADMIN_LOGIN = 'https://admin.4strip.com/';
  const HOLD_MS = 3000;
  (function holdLogo() {
    const logo = document.querySelector('.brand');
    if (!logo) return;
    let timer = null, fired = false;
    const start = (e) => {
      if (e.type === 'pointerdown' && e.button !== 0) return;
      fired = false;
      logo.classList.add('holding');
      timer = setTimeout(() => {
        fired = true; logo.classList.remove('holding');
        if (navigator.vibrate) { try { navigator.vibrate(30); } catch (_) {} }
        window.location.href = ADMIN_LOGIN;
      }, HOLD_MS);
    };
    const stop = () => { clearTimeout(timer); timer = null; logo.classList.remove('holding'); };
    logo.addEventListener('pointerdown', start);
    logo.addEventListener('pointerup', stop);
    logo.addEventListener('pointerleave', stop);
    logo.addEventListener('pointercancel', stop);
    logo.addEventListener('contextmenu', (e) => e.preventDefault());
    logo.addEventListener('click', (e) => { if (fired) { e.preventDefault(); fired = false; } });
  })();
})();
