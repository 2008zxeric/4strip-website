/* ============================================================
 * 四季游文旅集团官网 · 渲染与路由
 * 依赖 content.js 的 window.SITE_CONTENT（唯一内容源）
 * ============================================================ */
(function () {
  const C = window.SITE_CONTENT;
  const app = document.getElementById('app');
  const header = document.getElementById('header');
  const footer = document.getElementById('footer');

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 导航 ---------- */
  function renderNav() {
    const nav = document.getElementById('nav');
    nav.innerHTML = C.nav.map(n => `<a class="${n.sub ? 'has-sub' : ''}" href="${n.href}">${esc(n.label)}</a>`).join('');
    document.getElementById('navToggle').onclick = () => nav.classList.toggle('open');
    nav.querySelectorAll('a').forEach(a => a.onclick = () => nav.classList.remove('open'));
  }

  /* ---------- 页脚 ---------- */
  function renderFooter() {
    footer.innerHTML = `<div class="wrap">
      <div class="footer-top">
        <div class="footer-about">
          <div class="footer-brand"><img src="/img/logo.svg" alt="四季游"><span class="t">${esc(C.brand.name)}</span></div>
          <p style="font-size:13px;max-width:360px">${esc(C.brand.slogan)} · 创立于${C.brand.founded}年，总部位于${esc(C.brand.hq)}</p>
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
        <span>${esc(C.footer.icp)}</span>
        <span>${esc(C.footer.police)}</span>
        ${C.footer.links.map(l => `<a href="${l.url}">${esc(l.label)}</a>`).join('')}
      </div>
    </div>`;
  }

  /* ---------- 首页 ---------- */
  function home() {
    return `
    <section class="hero" id="hero">
      ${C.hero.map((s, i) => `<div class="hero-slide ${i === 0 ? 'active' : ''}" style="background-image:url('${s.img}')"></div>`).join('')}
      <div class="hero-inner">
        <h1>${esc(C.hero[0].title)}</h1>
        <p>${esc(C.brand.slogan)}</p>
      </div>
      <div class="hero-dots">${C.hero.map((_, i) => `<button class="${i === 0 ? 'active' : ''}" data-i="${i}"></button>`).join('')}</div>
      <div class="scroll-hint">SCROLL</div>
    </section>

    <section class="section" id="about">
      <div class="wrap">
        <div class="about-grid">
          <div class="about-visual">
            <img src="/img/4d322aeac7.webp" alt="四季游" loading="lazy">
            <div class="badge">${C.brand.founded} · ${esc(C.brand.hq)}</div>
          </div>
          <div class="about-copy">
            <div class="sec-head" style="text-align:left;margin-bottom:24px">
              <div class="en">ABOUT US</div><h2>集团介绍</h2><div class="bar" style="margin-left:0"></div>
            </div>
            <p class="lead">${esc(C.about.lead)}</p>
            <p>${esc(C.about.body)}</p>
            <p>${esc(C.about.brandMatrix)}</p>
            <a class="btn" href="#about-page" style="margin-top:14px">了解更多</a>
          </div>
        </div>
        <div class="stats-grid">
          ${C.about.stats.map(s => `<div class="stat"><div class="num">${esc(s.num)}</div><div class="label">${esc(s.label)}</div></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section alt" id="business">
      <div class="wrap">
        <div class="sec-head"><div class="en">BUSINESS</div><h2>业务架构</h2><div class="bar"></div><p>多元化品牌矩阵，覆盖旅游全产业链</p></div>
        <div class="biz-grid">
          ${C.business.map(b => `<div class="biz-card"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy"><div class="ov"></div><div class="txt"><h4>${esc(b.name)}</h4><div class="desc">${esc(b.desc)}</div><div class="detail">${esc(b.detail)}</div></div></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="section" id="news">
      <div class="wrap">
        <div class="sec-head"><div class="en">NEWS</div><h2>新闻中心</h2><div class="bar"></div></div>
        <div class="news-list">
          ${C.news.slice(0, 6).map(n => `<a class="news-item" href="${n.url}" target="_blank" rel="noopener"><span class="date">${esc(n.date)}</span><span class="title">${esc(n.title)}</span><span class="arrow">→</span></a>`).join('')}
        </div>
      </div>
    </section>

    <section class="section alt" id="cases">
      <div class="wrap">
        <div class="sec-head"><div class="en">CASE STUDY</div><h2>活动案例</h2><div class="bar"></div></div>
        <div class="case-grid">
          ${C.cases.map(c => `<div class="case-card"><div class="img"><img src="${c.img}" alt="${esc(c.title)}" loading="lazy"></div><div class="cap">${esc(c.title)}</div></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="cta-band">
      <div class="wrap">
        <h2>${esc(C.cooperation.lead)}</h2>
        <p>${esc(C.cooperation.body)}</p>
        <a class="btn" href="#contact">联系我们</a>
      </div>
    </section>`;
  }

  /* ---------- 集团介绍页 ---------- */
  function aboutPage() {
    return `
    <section class="page-hero"><div class="breadcrumb">首页 / 集团介绍</div><h1>集团介绍</h1><p>ABOUT SIJIYOU</p></section>
    <section class="section">
      <div class="wrap">
        <div class="about-grid">
          <div class="about-visual"><img src="/img/e4f39e4a33.webp" alt="四季游" loading="lazy"></div>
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
    </section>
    <section class="section alt">
      <div class="wrap">
        <div class="sec-head"><div class="en">MILESTONES</div><h2>荣誉历程</h2><div class="bar"></div></div>
        <div class="timeline">${C.about.timeline.map(t => `<div class="tl-item"><div class="year">${esc(t.year)}</div><div class="text">${esc(t.text)}</div></div>`).join('')}</div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <div class="sec-head"><div class="en">CULTURE</div><h2>企业文化</h2><div class="bar"></div></div>
        <div class="culture-grid">${C.about.culture.map(c => `<div class="culture-item"><div class="k">${esc(c.k)}</div><div class="v">${esc(c.v)}</div></div>`).join('')}</div>
      </div>
    </section>`;
  }

  /* ---------- 业务页 ---------- */
  function businessPage() {
    return `
    <section class="page-hero"><div class="breadcrumb">首页 / 业务架构</div><h1>业务架构</h1><p>BUSINESS LAYOUT</p></section>
    <section class="section">
      <div class="wrap">
        <div class="biz-grid">
          ${C.business.map(b => `<div class="biz-card"><img src="${b.img}" alt="${esc(b.name)}" loading="lazy"><div class="ov"></div><div class="txt"><h4>${esc(b.name)}</h4><div class="desc">${esc(b.desc)}</div><div class="detail">${esc(b.detail)}</div></div></div>`).join('')}
        </div>
      </div>
    </section>`;
  }

  /* ---------- 新闻页 ---------- */
  function newsPage() {
    return `
    <section class="page-hero"><div class="breadcrumb">首页 / 新闻资讯</div><h1>新闻资讯</h1><p>NEWS & INSIGHTS</p></section>
    <section class="section">
      <div class="wrap">
        <div class="news-list">
          ${C.news.map(n => `<a class="news-item" href="${n.url}" target="_blank" rel="noopener"><span class="date">${esc(n.date)}</span><span class="title">${esc(n.title)}</span><span class="arrow">→</span></a>`).join('')}
        </div>
      </div>
    </section>`;
  }

  /* ---------- 案例/风采页 ---------- */
  function casesPage() {
    return `
    <section class="page-hero"><div class="breadcrumb">首页 / 活动案例</div><h1>活动案例</h1><p>CASE STUDY</p></section>
    <section class="section">
      <div class="wrap">
        <div class="case-grid">${C.cases.map(c => `<div class="case-card"><div class="img"><img src="${c.img}" alt="${esc(c.title)}" loading="lazy"></div><div class="cap">${esc(c.title)}</div></div>`).join('')}</div>
      </div>
    </section>`;
  }

  /* ---------- 合作页 ---------- */
  function cooperationPage() {
    return `
    <section class="page-hero"><div class="breadcrumb">首页 / 商务合作</div><h1>商务合作</h1><p>COOPERATION</p></section>
    <section class="section">
      <div class="wrap" style="max-width:820px">
        <div class="about-copy"><h3>${esc(C.cooperation.lead)}</h3><p class="lead">${esc(C.cooperation.body)}</p></div>
        <div style="text-align:center;margin-top:40px"><a class="btn" href="#contact">成为合作伙伴</a></div>
      </div>
    </section>`;
  }

  /* ---------- 联系页 ---------- */
  function contactPage() {
    return `
    <section class="page-hero"><div class="breadcrumb">首页 / 联系我们</div><h1>联系我们</h1><p>CONTACT US</p></section>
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

  /* ---------- 路由 ---------- */
  const routes = {
    '#home': home, '#about': aboutPage, '#about-page': aboutPage,
    '#business': businessPage, '#news': newsPage, '#cases': casesPage,
    '#moments': casesPage, '#cooperation': cooperationPage, '#contact': contactPage,
    '#statement': () => simplePage('网站声明', 'STATEMENT', '本网站内容版权归四季游文旅集团所有，未经授权不得转载。'),
    '#privacy': () => simplePage('隐私政策', 'PRIVACY POLICY', '我们重视您的隐私保护，本网站仅收集必要的联系信息用于业务沟通。')
  };
  function simplePage(title, en, text) {
    return `<section class="page-hero"><div class="breadcrumb">首页 / ${esc(title)}</div><h1>${esc(title)}</h1><p>${en}</p></section><section class="section"><div class="wrap" style="max-width:820px"><p>${esc(text)}</p></div></section>`;
  }

  function render() {
    let hash = location.hash || '#home';
    const fn = routes[hash] || home;
    app.innerHTML = fn();
    window.scrollTo(0, 0);
    if (hash === '#home' || hash === '') initHero();
    // 导航高亮
    document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === hash));
  }

  /* ---------- Hero 轮播 ---------- */
  let heroTimer = null;
  function initHero() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.hero-dots button');
    const titles = C.hero;
    if (!slides.length) return;
    let i = 0;
    clearInterval(heroTimer);
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('active', k === i));
      dots.forEach((d, k) => d.classList.toggle('active', k === i));
      const h1 = document.querySelector('.hero-inner h1');
      const p = document.querySelector('.hero-inner p');
      if (h1) h1.textContent = titles[i].title;
      if (p) p.textContent = titles[i].sub;
    }
    dots.forEach((d, k) => d.onclick = () => go(k));
    heroTimer = setInterval(() => go(i + 1), 5000);
  }

  /* ---------- 滚动头部 ---------- */
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 40));

  renderNav();
  renderFooter();
  render();
  window.addEventListener('hashchange', render);
})();
