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
    nav.innerHTML = C.nav.map(n => {
      if (!n.sub || !n.sub.length) {
        const attr = n.ext ? ' target="_blank" rel="noopener" class="ext"' : '';
        return `<li class="nav-item"><a href="${n.href}"${attr}>${esc(n.label)}${n.ext ? '<i class="ext-mark">↗</i>' : ''}</a></li>`;
      }
      return `<li class="nav-item has-sub">
        <a href="${n.href}" class="sub-toggle">${esc(n.label)}<i class="caret"></i></a>
        <ul class="submenu">${n.sub.map(s => `<li><a href="${s.href}">${s.logo ? `<img class="sub-logo" src="${esc(s.logo)}" alt="" width="20" height="20">` : ''}${esc(s.label)}</a></li>`).join('')}</ul>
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
      toggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
    };
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      if (!a.classList.contains('sub-toggle')) {
        nav.classList.remove('open');
        const t = document.getElementById('navToggle');
        t.classList.remove('active'); t.setAttribute('aria-expanded', 'false');
      }
    }));
  }

  /* ---------- 页脚 ---------- */
  function renderFooter() {
    footer.innerHTML = `<div class="wrap">
      <div class="footer-top">
        <div class="footer-about">
          <div class="footer-brand"><img src="img/logo-white.webp" alt="四季游" width="176" height="42"><span class="t">${esc(C.brand.name)}</span></div>
          <p>${esc(C.brand.slogan)} · 创立于${C.brand.founded}年，总部位于${esc(C.brand.hq)}</p>
        </div>
        <div class="footer-nav">
          <h4>快速导航</h4>
          ${C.nav.slice(1, 5).map(n => `<a href="${n.href}">${esc(n.label)}</a>`).join('')}
          <a href="#statement">网站声明</a>
          <a href="#privacy">隐私政策</a>
        </div>
        <div class="footer-contact">
          <h4>联系我们</h4>
          <p>电话 ${esc(C.contact.tel)}</p>
          <p>邮箱 ${esc(C.contact.email)}</p>
          <p>地址 ${esc(C.contact.address)}</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(C.brand.name)} 版权所有</span>
        <span><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">${esc(C.footer.icp)}</a></span>
        <span>${esc(C.footer.police)}</span>
        ${C.footer.links.map(l => `<a href="${l.url}"${/^https?:/.test(l.url) ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)}</a>`).join('')}
      </div>
    </div>`;
  }

  /* ---------- 复用片段 ---------- */
  const secHead = (en, zh, sub, idx) => `<div class="sec-head rv" data-en="${esc(en)}"><div class="en">${idx ? `<span class="idx">${idx}</span>` : ''}${esc(en)}</div><h2>${esc(zh)}</h2><div class="bar"></div>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;

  const bizCard = (b) => `<article class="biz-card rv" id="brand-${b.id}">
      <div class="biz-media"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy"></div>
      <span class="biz-en">${esc(b.en)}</span>
      <div class="biz-body">
        <h4><a href="#brand?id=${b.id}">${esc(b.name)}</a></h4>
        <div class="desc">${esc(b.desc)}</div>
        <div class="detail">${esc(b.detail)}</div>
        <span class="brand-enter">进入品牌页 <i>→</i></span>
      </div>
    </article>`;

  const coreCard = (b) => `<article class="core-card rv" id="brand-${b.id}">
      <div class="core-media"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy"></div>
      <span class="biz-en">${esc(b.en)}</span>
      <div class="core-body">
        <h4><a href="#brand?id=${b.id}">${esc(b.name)}</a></h4>
        <div class="desc">${esc(b.desc)}</div>
        <p class="detail">${esc(b.detail)}</p>
        <span class="brand-enter">进入品牌页 <i>→</i></span>
      </div>
    </article>`;

  const unitCard = (b) => `<article class="unit-card rv" id="brand-${b.id}">
      <div class="unit-media"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy"></div>
      <span class="biz-en">${esc(b.en)} · 执行部门</span>
      <div class="unit-body">
        <h4><a href="#brand?id=${b.id}">${esc(b.name)}</a></h4>
        <div class="desc">${esc(b.desc)}</div>
        <p class="detail">${esc(b.detail)}</p>
        <span class="brand-enter">进入品牌页 <i>→</i></span>
      </div>
    </article>`;

  const bizBlocks = () => {
    const core = C.business.filter(b => b.tier === 'core');
    const brand = C.business.filter(b => b.tier === 'brand');
    const unit = C.business.filter(b => b.tier === 'unit');
    return `<div class="biz-tier-label"><span>一 · 核心业务</span></div>
      <div class="biz-core">${core.map(coreCard).join('')}</div>
      <div class="biz-tier-label"><span>二 · 品牌矩阵</span></div>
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

  const caseCard = (c) => `<figure class="case-card rv"><div class="img"><img src="${c.img}" alt="${esc(c.title)}" loading="lazy"><span class="case-tag">${c.cat === 'brand' ? '品牌活动' : '主题活动'}</span></div><figcaption class="cap">${esc(c.title)}</figcaption></figure>`;

  const tabs = (items, active) => `<div class="tabs">${items.map(t => `<a class="tab ${t.key === active ? 'active' : ''}" href="${t.href}">${esc(t.label)}</a>`).join('')}</div>`;

  const pageHero = (crumb, title, en) => `<section class="page-hero" data-en="${esc(en)}"><div class="wrap">
      <div class="breadcrumb">首页 / ${esc(crumb)}</div>
      <h1>${esc(title)}</h1><p>${esc(en)}</p>
    </div></section>`;

  /* ---------- 首页 ---------- */
  function home() {
    return `
    <section class="hero" id="hero">
      ${C.hero.map((s, i) => `<div class="hero-slide ${i === 0 ? 'active' : ''}" style="background-image:url('${s.img}')"></div>`).join('')}
      <div class="hero-inner">
        <div class="hero-eyebrow">${esc(C.brand.nameEn)}</div>
        <h1>${esc(C.hero[0].title)}</h1>
        <p>${esc(C.hero[0].sub)}</p>
        <div class="hero-cta">
          <a class="btn" href="${C.heroCta.primary.href}">${esc(C.heroCta.primary.label)} →</a>
          <a class="btn ghost" href="${C.heroCta.secondary.href}">${esc(C.heroCta.secondary.label)}</a>
        </div>
      </div>
      <div class="hero-side" aria-hidden="true">山海之间 · 四季皆游</div>
      <div class="hero-controls">
        <span class="hero-count"><b id="heroCur">01</b> / ${String(C.hero.length).padStart(2, '0')}</span>
        <div class="hero-dots">${C.hero.map((_, i) => `<button class="${i === 0 ? 'active' : ''}" data-i="${i}" aria-label="第${i + 1}张"></button>`).join('')}</div>
      </div>
      <ul class="hero-trust">
        <li>${C.brand.founded} 年创立 · 浙江宁波</li>
        <li>浙江省百强旅行社</li>
        <li>四星级品质旅行社</li>
        <li>200+ 专业团队</li>
      </ul>
    </section>

    <section class="section" id="about">
      <div class="wrap">
        <div class="about-grid">
          <div class="about-visual rv">
            <img src="${C.about.introImage}" alt="四季游文旅集团 · 山海之间" loading="lazy">
            <div class="badge">${C.brand.founded} · ${esc(C.brand.hq)}</div>
          </div>
          <div class="about-copy rv">
            <div class="sec-head" data-en="ABOUT" style="margin-bottom:26px">
              <div class="en"><span class="idx">01</span>ABOUT US</div><h2>集团介绍</h2><div class="bar"></div>
            </div>
            <p class="lead">${esc(C.about.lead)}</p>
            <p>${esc(C.about.body)}</p>
            <p>${esc(C.about.brandMatrix)}</p>
            <a class="btn" href="#about" style="margin-top:14px">了解更多</a>
          </div>
        </div>
        <div class="stats-grid rv">
          ${C.about.stats.map(s => `<div class="stat"><div class="num">${esc(s.num)}</div><div class="label">${esc(s.label)}</div></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section dark" id="business">
      <div class="wrap">
        ${secHead('BUSINESS', '业务架构', '核心业务 + 品牌矩阵 + 执行部门，覆盖旅游全产业链', '02')}
        ${bizBlocks()}
      </div>
    </section>

    <section class="section" id="news">
      <div class="wrap">
        ${secHead('NEWS', '新闻中心', null, '03')}
        ${(() => { const a = C.news.filter(n => n.cat === 'info'); const f = a[0];
          return `<a class="news-feature rv" href="${f.url}" target="_blank" rel="noopener">
            <span class="nf-tag">最新动态</span>
            <h3>${esc(f.title)}</h3>
            <span class="nf-meta">${esc(f.date)} · 阅读原文 →</span>
          </a>
          <div class="news-list">${a.slice(1, 6).map(newsItem).join('')}</div>`; })()}
        <div class="more-row"><a class="link-more" href="#news">查看全部资讯 →</a><a class="link-more" href="#news?cat=honor">四季荣誉 →</a></div>
      </div>
    </section>

    <section class="section alt" id="cases">
      <div class="wrap">
        ${secHead('CASE STUDY', '活动案例', null, '04')}
        <div class="case-grid">${C.cases.map(caseCard).join('')}</div>
        <div class="more-row"><a class="link-more" href="#cases">查看全部案例 →</a></div>
      </div>
    </section>

    <section class="section" id="moments">
      <div class="wrap">
        ${secHead('MOMENTS', '四季风采', '一起走过的四季，是四季游最珍贵的风景', '05')}
        <div class="photo-wall home">
          ${C.moments.photos.filter(p => p.img !== C.about.introImage && !C.cases.some(c => c.img === p.img) && !C.business.some(b => b.img === p.img)).slice(0, 4).map(p => `<figure class="photo rv"><img src="${p.img}" alt="${esc(p.cap)}" loading="lazy"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')}
        </div>
        <div class="more-row"><a class="link-more" href="#moments">四季时光 →</a><a class="link-more" href="#moments?cat=charity">四季公益 →</a></div>
      </div>
    </section>

    <section class="cta-band">
      <div class="wrap">
        <h2>${esc(C.cooperation.lead)}</h2>
        <p>${esc(C.cooperation.body)}</p>
        <a class="btn" href="#cooperation">商务合作</a>
      </div>
    </section>`;
  }

  /* ---------- 集团介绍页 ---------- */
  function aboutPage(q) {
    const defs = [
      ['intro', '四季游简介', 'PROFILE'],
      ['history', '荣誉历程', 'MILESTONES'],
      ['culture', '企业文化', 'CULTURE'],
      ['org', '组织架构', 'ORGANIZATION']
    ];
    const cur = defs.find(d => d[0] === q.sec);
    const tabBar = tabs(defs.map(d => ({ key: d[0], label: d[1], href: '#about?sec=' + d[0] })), q.sec || '');
    const blocks = {
      intro: `<section class="section" id="intro">
      <div class="wrap">
        <div class="about-grid">
          <div class="about-visual"><img src="${C.about.introImage}" alt="四季游文旅集团 · 山海之间" loading="lazy"></div>
          <div class="about-copy">
            <h3>四季游文旅集团</h3>
            <p class="lead">${esc(C.about.lead)}</p>
            <p>${esc(C.about.body)}</p>
            <p>${esc(C.about.brandMatrix)}</p>
            <p>${esc(C.about.philosophy)}</p>
          </div>
        </div>
        <div class="stats-grid">${C.about.stats.map(s => `<div class="stat"><div class="num">${esc(s.num)}</div><div class="label">${esc(s.label)}</div></div>`).join('')}</div>
      </div>
    </section>`,
      history: `<section class="section alt" id="history">
      <div class="wrap">
        ${secHead('MILESTONES', '荣誉历程')}
        <div class="timeline">${C.about.timeline.map(t => `<div class="tl-item"><div class="year">${esc(t.year)}</div><div class="text">${esc(t.text)}</div></div>`).join('')}</div>
      </div>
    </section>`,
      culture: `<section class="section" id="culture">
      <div class="wrap">
        ${secHead('CULTURE', '企业文化')}
        <div class="culture-grid">${C.about.culture.map(c => `<div class="culture-item"><div class="k">${esc(c.k)}</div><div class="v">${esc(c.v)}</div></div>`).join('')}</div>
      </div>
    </section>`,
      org: `<section class="section alt" id="org">
      <div class="wrap">
        ${secHead('ORGANIZATION', '组织架构', '总部 + 分公司 + 业务中心 + 品牌矩阵')}
        <div class="org-grid">
          ${C.about.org.map(o => `<div class="org-col"><div class="org-head">${esc(o.group)}</div><ul>${o.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}
        </div>
      </div>
    </section>`
    };
    if (cur) {
      return `
    ${pageHero('集团介绍 / ' + cur[1], cur[1], cur[2])}
    <section class="section"><div class="wrap">${tabBar}</div></section>
    ${blocks[cur[0]]}`;
    }
    return `
    ${pageHero('集团介绍', '集团介绍', 'ABOUT SIJIYOU')}
    <section class="section"><div class="wrap">${tabBar}</div></section>
    ${defs.map(d => blocks[d[0]]).join('')}`;
  }

  /* ---------- 业务页 ---------- */
  function businessPage(q) {
    return `
    ${pageHero('业务架构', '业务架构', 'BUSINESS')}
    <section class="section dark">
      <div class="wrap">
        ${bizBlocks()}
      </div>
    </section>`;
  }

  /* ---------- 新闻页 ---------- */
  function newsPage(q) {
    const cat = q.cat || 'info';
    const list = C.news.filter(n => n.cat === cat);
    const tabBar = tabs([
      { key: 'info', label: '四季游资讯', href: '#news?cat=info' },
      { key: 'honor', label: '四季荣誉', href: '#news?cat=honor' }
    ], cat);
    const label = cat === 'honor' ? '四季荣誉' : '四季游资讯';
    return `
    ${q.cat ? pageHero('新闻资讯 / ' + label, label, cat === 'honor' ? 'HONORS & AWARDS' : 'NEWS & INSIGHTS') : pageHero('新闻资讯', '新闻资讯', 'NEWS & INSIGHTS')}
    <section class="section">
      <div class="wrap">
        ${tabBar}
        <div class="news-list">${list.map(newsItem).join('')}</div>
      </div>
    </section>`;
  }

  /* ---------- 案例页 ---------- */
  function casesPage(q) {
    const cat = q.cat || 'all';
    const list = cat === 'all' ? C.cases : C.cases.filter(c => c.cat === cat);
    const tabBar = tabs([
      { key: 'all', label: '全部案例', href: '#cases' },
      { key: 'brand', label: '品牌活动', href: '#cases?cat=brand' },
      { key: 'theme', label: '主题活动', href: '#cases?cat=theme' }
    ], cat);
    const label = cat === 'brand' ? '品牌活动' : (cat === 'theme' ? '主题活动' : '活动案例');
    return `
    ${q.cat ? pageHero('活动案例 / ' + label, label, cat === 'brand' ? 'BRAND CAMPAIGNS' : 'THEME EVENTS') : pageHero('活动案例', '活动案例', 'CASE STUDY')}
    <section class="section">
      <div class="wrap">
        ${tabBar}
        <div class="case-grid${list.length <= 2 ? ' few' : ''}">${list.map(caseCard).join('')}</div>
      </div>
    </section>`;
  }

  /* ---------- 四季风采 ---------- */
  function momentsPage(q) {
    const cat = q.cat || 'time';
    const tabBar = tabs([
      { key: 'time', label: '四季时光', href: '#moments?cat=time' },
      { key: 'charity', label: '四季公益', href: '#moments?cat=charity' }
    ], cat);
    const posts = cat === 'charity' ? C.moments.charity : C.moments.time;
    const label = cat === 'charity' ? '四季公益' : '四季时光';
    return `
    ${q.cat ? pageHero('四季风采 / ' + label, label, cat === 'charity' ? 'PUBLIC WELFARE' : 'GOOD TIMES') : pageHero('四季风采', '四季风采', 'MOMENTS OF SIJIYOU')}
    <section class="section">
      <div class="wrap">
        ${tabBar}
        <div class="photo-wall">
          ${C.moments.photos.map(p => `<figure class="photo rv"><img src="${p.img}" alt="${esc(p.cap)}" loading="lazy"><figcaption>${esc(p.cap)}</figcaption></figure>`).join('')}
        </div>
        <div class="news-list" style="margin-top:36px">
          ${posts.map(p => `<a class="news-item" href="${p.url}" target="_blank" rel="noopener"><span class="title">${esc(p.title)}</span><span class="arrow">→</span></a>`).join('')}
        </div>
      </div>
    </section>`;
  }

  /* ---------- 合作页 ---------- */
  function cooperationPage() {
    return `
    ${pageHero('商务合作', '商务合作', 'COOPERATION')}
    <section class="section">
      <div class="wrap" style="max-width:980px">
        <div class="coop-lead">
          <h3>${esc(C.cooperation.lead)}</h3>
          <p class="lead">${esc(C.cooperation.body)}</p>
        </div>
        <div class="coop-grid">
          ${C.cooperation.tracks.map(t => `<article class="coop-card">
            <h4>${esc(t.name)}</h4>
            <div class="tag">${esc(t.tag)}</div>
            <ul>${t.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
            <p class="note">${esc(t.note)}</p>
            <div class="tel">专线 <b>${esc(t.tel)}</b></div>
          </article>`).join('')}
        </div>
        <div style="text-align:center;margin-top:40px"><a class="btn" href="#contact">联系我们</a></div>
      </div>
    </section>`;
  }

  /* ---------- 联系页 ---------- */
  function contactPage() {
    return `
    ${pageHero('联系我们', '联系我们', 'CONTACT US')}
    <section class="section">
      <div class="wrap">
        <div class="contact-grid">
          <div class="contact-card"><h4>咨询电话</h4><p><b>${esc(C.contact.tel)}</b></p><p>产品咨询 9:00-18:00</p></div>
          <div class="contact-card"><h4>商务合作</h4><p><b>${esc(C.contact.mobile)}</b></p></div>
          <div class="contact-card"><h4>电子邮箱</h4><p><b>${esc(C.contact.email)}</b></p></div>
          <div class="contact-card"><h4>总部地址</h4><p><b>${esc(C.contact.address)}</b></p><p>开放时间：${esc(C.contact.hours)}</p></div>
        </div>
        <div style="text-align:center;margin-top:36px"><a class="btn" href="${C.contact.customerService}" target="_blank" rel="noopener">在线客服咨询</a></div>
      </div>
    </section>`;
  }

  /* ---------- 法务页 ---------- */
  function legalPage(key) {
    const L = C.legal[key];
    return `
    ${pageHero(L.title, L.title, key === 'privacy' ? 'PRIVACY POLICY' : 'STATEMENT')}
    <section class="section">
      <div class="wrap legal">
        <p class="legal-meta">更新日期：${esc(L.updated)}　|　浙江四季游文旅集团有限公司</p>
        <p class="legal-intro">${esc(L.intro)}</p>
        ${L.sections.map(s => `<h3>${esc(s.h)}</h3>${s.p.map(p => `<p>${esc(p)}</p>`).join('')}`).join('')}
        <div class="legal-foot">如对本声明 / 隐私政策有任何疑问，请联系：${esc(C.contact.email)}　${esc(C.contact.tel)}</div>
      </div>
    </section>`;
  }

  /* ---------- 品牌详情页 ---------- */
  function brandPage(q) {
    const id = q.id || 'tongye';
    const b = C.business.find(x => x.id === id) || C.business[0];
    const pg = (C.brandPages || {})[b.id] || {};
    const others = C.business.filter(x => x.id !== b.id);

    const quotes = pg.sections ? pg.sections.map(sec => `
      <section class="brand-sec">
        ${sec.h ? `<h3>${esc(sec.h)}</h3>` : ''}
        ${sec.sub ? `<p class="brand-sub">${esc(sec.sub)}</p>` : ''}
        ${(sec.quotes || []).map(x => `<div class="brand-quote"><span class="k">${esc(x.k)}</span><span class="v">${esc(x.v)}</span></div>`).join('')}
        ${(sec.p || []).map(t => `<p>${esc(t)}</p>`).join('')}
        ${sec.listTitle ? `<div class="brand-list-title">${esc(sec.listTitle)}</div>` : ''}
        ${sec.list ? `<ul class="brand-list">${sec.list.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      </section>`).join('') : '';

    const ht = pg.heroText || { en: b.en, title: b.name, sub: b.desc };
    return `<section class="brand-hero${pg.heroText ? ' is-text' : ''}">
        <img src="${pg.banner || b.img}" alt="${esc(b.name)} · ${esc(b.desc)}">
        <div class="brand-crumb"><div class="wrap">
          <a href="#home">首页</a><i>/</i><a href="#business">业务架构</a><i>/</i><em>${esc(b.name)}</em>
        </div></div>
        <div class="brand-hero-txt"><div class="wrap">
          <span class="en">${esc(ht.en)}</span>
          <h2>${esc(ht.title)}</h2>
          <p>${esc(ht.sub)}</p>
        </div></div>
      </section>
      <section class="section brand-body"><div class="wrap brand-wrap">
        <h1 class="sr-only">${esc(b.name)} · ${esc(b.desc)}</h1>
        ${pg.lead ? `<p class="brand-lead">${esc(pg.lead)}</p>` : `<p class="brand-lead">${esc(b.detail)}</p>`}
        ${pg.photo ? `<figure class="brand-photo"><img src="${pg.photo}" alt="${esc(b.name)}" loading="lazy"></figure>` : ''}
        ${quotes}
      </div></section>
      ${brandProductsSection(b)}
      <section class="section"><div class="wrap brand-wrap">
        <div class="brand-actions">
          <a class="btn" href="#cooperation">商务合作</a>
          <a class="btn ghost dark" href="#contact">联系我们</a>
        </div>
      </div></section>
      <section class="section alt"><div class="wrap">
        ${secHead('MORE BRANDS', '其他业务与品牌', `其余 ${others.length} 个业务与品牌 · 一条完整的旅游产业链`)}
        <div class="brand-more">${others.map(x => `<a class="brand-more-card" href="#brand?id=${x.id}">
            <img src="${x.img}" alt="${esc(x.name)}" loading="lazy">
            <span class="bm-en">${esc(x.en)}</span>
            <span class="bm-txt"><strong>${esc(x.name)}</strong>
            <em>${esc(x.desc)}</em></span>
          </a>`).join('')}</div>
      </div></section>`;
  }

  /* ---------- 路由 ---------- */
  /* ---------- 品牌页产品预订（拉起各品牌自己的小程序） ---------- */
  const isWx = /MicroMessenger/i.test(navigator.userAgent);

  function prodCard(t, i) {
    const hasPrice = Number(t.price) > 0;
    const price = hasPrice ? '¥' + t.price : '价格详询';
    const tags = (t.tags || []).map(x => `<span class="tour-tag">${esc(x)}</span>`).join('');
    return `
    <article class="tour-card rv">
      <div class="tour-img"><img src="${t.img}" alt="${esc(t.title)}" loading="lazy"></div>
      <div class="tour-body">
        <h3 class="tour-title">${esc(t.title)}</h3>
        ${t.tagline ? `<p class="tour-tagline">${esc(t.tagline)}</p>` : ''}
        ${tags ? `<div class="tour-tags">${tags}</div>` : ''}
        <div class="tour-foot">
          <span class="tour-price">${price}<i>${hasPrice ? ' 起/人' : ''}</i></span>
          <button class="btn-book" type="button" data-brand="${i.brand}" data-prod="${i.idx}">立即报名</button>
        </div>
      </div>
    </article>`;
  }

  // 品牌页内嵌「产品预订」区块（products 为空则不渲染）
  function brandProductsSection(b) {
    const list = b.products || [];
    if (!list.length) return '';
    const wname = (b.weapp && b.weapp.name) || b.name;
    return `
    <section class="section alt brand-prods"><div class="wrap">
      ${secHead('BOOK ONLINE', '产品预订', `点击「立即报名」，直达「${esc(wname)}」小程序完成报名与支付`)}
      <div class="tour-grid${list.length <= 2 ? ' few' : ''}">${list.map((t, idx) => prodCard(t, { brand: b.id, idx })).join('')}</div>
    </div></section>`;
  }

  function closeBookMask() {
    const m = document.getElementById('bookMask');
    if (m) m.remove();
  }

  function openBookModal(t, weapp) {
    closeBookMask();
    weapp = weapp || {};
    const mask = document.createElement('div');
    mask.className = 'book-mask';
    mask.id = 'bookMask';
    mask.innerHTML = `
      <div class="book-modal" role="dialog" aria-modal="true">
        <button class="book-close" type="button" aria-label="关闭">×</button>
        <h3>${esc(t.title)}</h3>
        ${t.qr ? `<img class="book-qr" src="${t.qr}" alt="小程序报名二维码">` : ''}
        <p class="book-tip">${t.qr ? '微信「扫一扫」或长按识别上方二维码，直达小程序报名' : '请在微信中搜索小程序「' + esc(weapp.name || '') + '」完成报名'}</p>
        <div class="book-launch"></div>
      </div>`;
    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.classList.contains('book-close')) closeBookMask();
    });
    document.body.append(mask);
    // 微信内：注入开放标签直接拉起（需 ghId + 签名后端就绪；未就绪自动降级为二维码/搜索引导）
    if (isWx && weapp.ghId && t.weappPath && window.wx) {
      ensureWxConfig(weapp).then(() => {
        try {
          wx.ready(() => {
            const el = document.createElement('wx-open-launch-weapp');
            el.setAttribute('username', weapp.ghId);
            el.setAttribute('appid', weapp.appId || '');
            el.setAttribute('path', t.weappPath || '');
            el.innerHTML = '<scr' + 'ipt type="text/wxbrowser-template"><button class="btn-book wide" type="button">进入小程序报名</button></scr' + 'ipt>';
            mask.querySelector('.book-launch').append(el);
          });
        } catch (_) {}
      }).catch(() => {});
    }
  }

  // 报名按钮事件委托（路由重渲染后无需重绑）；产品归属品牌，按品牌取各自的小程序配置
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.btn-book');
    if (!b) return;
    const brand = C.business.find(x => x.id === b.dataset.brand);
    const t = brand && (brand.products || [])[Number(b.dataset.prod)];
    if (t) { e.preventDefault(); openBookModal(t, brand.weapp); }
  });

  // 微信 JS-SDK 签名（按需懒加载：点报名时对目标小程序 appId 取签名；失败静默降级为二维码/搜索引导）
  const wxCfgCache = {};
  function ensureWxConfig(weapp) {
    const appId = weapp.appId || '';
    if (!isWx || !weapp.ghId || !appId || !window.wx) return Promise.reject(new Error('weapp-not-ready'));
    if (wxCfgCache[appId]) return wxCfgCache[appId];
    wxCfgCache[appId] = new Promise((resolve, reject) => {
      fetch('/wxjssdk-sign?appId=' + encodeURIComponent(appId) + '&url=' + encodeURIComponent(location.href.split('#')[0]), { cache: 'no-store' })
        .then(r => r.ok ? r.json() : Promise.reject(new Error('sign-' + r.status)))
        .then(s => {
          if (!s || !s.signature) return reject(new Error('no-signature'));
          wx.config({
            debug: false,
            appId: s.appId || appId,
            timestamp: s.timestamp,
            nonceStr: s.nonceStr,
            signature: s.signature,
            jsApiList: [],
            openTagList: ['wx-open-launch-weapp']
          });
          wx.error(() => { delete wxCfgCache[appId]; });
          resolve();
        })
        .catch(reject);
    });
    return wxCfgCache[appId];
  }

  const routes = {
    home: home,
    about: aboutPage,
    business: businessPage,
    brand: brandPage,
    news: newsPage,
    cases: casesPage,
    moments: momentsPage,
    cooperation: cooperationPage,
    contact: contactPage,
    statement: () => legalPage('statement'),
    privacy: () => legalPage('privacy')
  };

  const TITLES = { home: '', about: '集团介绍', business: '业务架构', news: '新闻资讯', cases: '活动案例', moments: '四季风采', cooperation: '商务合作', contact: '联系我们', statement: '网站声明', privacy: '隐私政策' };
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

  function render() {
    const { path, q } = parseHash();
    const fn = routes[path] || home;
    app.innerHTML = fn(q);
    const bt = path === 'brand' ? ((C.business.find(x => x.id === (q.id || 'tongye')) || {}).name || '业务架构') : TITLES[path];
    document.title = bt ? `${bt} · 四季游文旅集团` : '四季游文旅集团 · 用温暖陪伴每一段旅程';
    document.querySelectorAll('.bottom-bar a').forEach(a => {
      const t = (a.getAttribute('href') || '').replace(/^#/, '');
      a.classList.toggle('active', t === path || (path === 'brand' && t === 'business'));
    });
    initReveal();
    // 导航高亮（一级）
    document.querySelectorAll('#nav > .nav-item').forEach(li => {
      const a = li.querySelector('a');
      const target = (a.getAttribute('href') || '').replace(/^#/, '').split('?')[0];
      const cur = (path === 'brand') ? 'business' : path;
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
    let i = 0;
    clearInterval(heroTimer);
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('active', k === i));
      dots.forEach((d, k) => d.classList.toggle('active', k === i));
      const cur = document.getElementById('heroCur');
      if (cur) cur.textContent = String(i + 1).padStart(2, '0');
      const inner = document.querySelector('.hero-inner');
      const h1 = document.querySelector('.hero-inner h1');
      const p = document.querySelector('.hero-inner p');
      if (inner && h1 && p) {
        inner.classList.add('swap');
        setTimeout(() => { h1.textContent = C.hero[i].title; p.textContent = C.hero[i].sub; inner.classList.remove('swap'); }, 320);
      }
    }
    dots.forEach((d, k) => d.onclick = () => { go(k); reset(); });
    function reset() {
      clearInterval(heroTimer);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      heroTimer = setInterval(() => { if (!document.hidden) go(i + 1); }, 6500);
    }
    reset();
  }

  /* ---------- 滚动头部 ---------- */
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 40));

  /* 内容加载：若同目录存在 content.json（后台发布产物），覆盖内置 content.js */
  const start = () => { renderNav(); renderFooter(); render(); window.addEventListener('hashchange', render); };
  fetch('content.json', { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : null))
    .then(j => { if (j && j.brand) Object.keys(j).forEach(k => { window.SITE_CONTENT[k] = j[k]; }); })
    .catch(() => {})
    .finally(start);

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
