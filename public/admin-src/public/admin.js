/* 四季游官网内容后台 · 通用内容编辑器（零依赖） */
(() => {
  const TOP_LABEL = {
    brand: '品牌信息', nav: '顶部导航', hero: '首页轮播', heroCta: '首屏按钮',
    about: '集团介绍', business: '业务架构', brandPages: '品牌详情页',
    news: '新闻资讯', cases: '活动案例', moments: '四季风采',
    partners: '合作伙伴', cooperation: '商务合作', contact: '联系我们', legal: '法务页', footer: '页脚'
  };
  const IMG_KEYS = new Set(['img', 'image', 'banner', 'photo', 'introImage', 'logo', 'src', 'qr']);
  const LABELS = {
    title: '标题', url: '链接地址', h: '小标题', label: '名称', cat: '分类', href: '跳转地址', date: '日期', logo: '品牌 Logo',
    p: '段落', img: '图片', sub: '副标题', list: '列表', k: '关键词', v: '内容', name: '名称',
    sections: '正文分段', en: '英文副标', lead: '导语', year: '年份', text: '文字内容', items: '条目',
    id: '标识', tier: '层级', desc: '简介', detail: '详细说明', banner: '头图', cap: '图片说明',
    num: '数值', group: '分组', tel: '电话', tag: '标签', note: '备注', photo: '照片', quotes: '引言',
    price: '价格（元，0=询价）', tagline: '卖点一句话', weappPath: '小程序页面路径', qr: '小程序码图', products: '产品预订（该品牌线路）',
    tags: '标签列表', weapp: '小程序拉起配置', ghId: '小程序原始 ID（gh_ 开头）', appId: '小程序 AppID',
    body: '正文', updated: '更新日期', intro: '开头', listTitle: '列表标题', nameEn: '英文名称',
    posters: '当季重点产品海报', section: '分区', featured: '本季首推', sort: '区域排序（可空）', fsort: '首推排序（可空）', createdAt: '录入日期', days: '天数', from: '出发地', qrBox: '二维码坐标',
    slogan: '品牌标语', founded: '成立年份', hq: '总部所在地', ext: '新窗口打开', primary: '主按钮',
    secondary: '次按钮', introImage: '简介配图', brandMatrix: '品牌矩阵', philosophy: '经营理念',
    stats: '核心数据', timeline: '发展历程', culture: '企业文化', org: '组织架构', photos: '风采照片',
    time: '四季时光', charity: '四季公益', tracks: '合作通道', mobile: '手机', email: '邮箱',
    address: '地址', hours: '工作时间', customerService: '客服链接', statement: '网站声明', privacy: '隐私政策',
    heroText: '头图文案', icp: 'ICP 备案号', police: '公安备案号', links: '链接列表',
    tongye: '同业服务', mudidi: '目的地接待', chuangxin: '创新品牌（四季行迹）', qinzi: '亲子品牌（番小茄）',
    qinnian: '青年品牌（青遇）', leling: '乐龄品牌（老友记）', tgo: 'TGO 部门（四季导行家）'
  };
  const READONLY = new Set(['id']);
  const SELECTS = { tier: ['core', 'brand', 'unit'], section: ['xinan', 'chuanyu', 'beifang', 'huanan', 'qinglv', 'qita'] };

  const state = { content: null, backups: [], preview: '', cur: null, dirty: false, me: null };
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    return e;
  };

  async function api(p, body, method) {
    const r = await fetch(p, (body || method)
      ? { method: method || 'POST', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }
      : { cache: 'no-store' });
    let j = {};
    try { j = await r.json(); } catch (_) {}
    if (!r.ok) throw Object.assign(new Error(j.error || ('HTTP ' + r.status)), { status: r.status, data: j });
    return j;
  }

  let toastTimer;
  function toast(msg, err) {
    const t = $('#toast');
    t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }
  const markDirty = (v = true) => {
    state.dirty = v; $('#dirty').hidden = !v;
    const b = $('#btnSave'); if (b) b.classList.toggle('dirty-pulse', v);
  };

  /* ---------- 取值 / 赋值 ---------- */
  const getAt = (path) => path.reduce((o, k) => o[k], state.content);
  const setAt = (path, v) => {
    if (!path.length) { state.content = v; return; }
    const parent = getAt(path.slice(0, -1)); parent[path[path.length - 1]] = v; markDirty();
  };

  /* ---------- 类型判断 ---------- */
  const isImage = (key, val) => typeof val === 'string' && /\.(webp|png|jpe?g|svg|gif|avif)$/i.test(val) && (IMG_KEYS.has(key) || /^img\//.test(val) || /^https?:/.test(val));
  const isLongText = (val) => typeof val === 'string' && (val.length > 90 || val.includes('\n'));
  const itemTitle = (it) => {
    if (it == null) return '';
    if (typeof it !== 'object') return String(it).slice(0, 40);
    const t = it.title || it.name || it.h || it.label || it.cap || it.k || it.group || it.year || it.sub || it.desc || it.title;
    if (t) return String(t).slice(0, 60);
    const k0 = Object.values(it)[0];
    return typeof k0 === 'string' ? k0.slice(0, 60) : '(项目)';
  };

  /* ---------- 图片上传（浏览器端压缩为 WebP） ---------- */
  function compress(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const MAX = 1600; let w = img.naturalWidth, hh = img.naturalHeight;
        if (w > MAX) { hh = Math.round(hh * MAX / w); w = MAX; }
        const c = document.createElement('canvas'); c.width = w; c.height = hh;
        c.getContext('2d').drawImage(img, 0, 0, w, hh);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/webp', 0.86));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('图片读取失败')); };
      img.src = url;
    });
  }

  /* ---------- 字段 ---------- */
  function field(key, val, path, label) {
    label = label || labelOf(key);
    if (READONLY.has(key)) return h('div', { class: 'field' }, h('label', { text: label }), h('span', { class: 'ro', text: String(val) }));
    if (isImage(key, val)) return imageField(key, val, path, label);

    const wrap = h('div', { class: 'field' }, h('label', { text: label }));

    if (typeof val === 'boolean') {
      wrap.append(h('select', { onchange: (e) => setAt(path, e.target.value === 'true') },
        h('option', { value: 'true', selected: val }, '是'),
        h('option', { value: 'false', selected: !val }, '否')));
    } else if (SELECTS[key]) {
      wrap.append(h('select', { onchange: (e) => setAt(path, e.target.value) },
        SELECTS[key].map(o => h('option', { value: o, selected: o === val }, o))));
    } else if (key === 'cat') {
      const opts = path.includes('news') ? ['info', 'honor'] : (path.includes('cases') ? ['brand', 'theme'] : [val]);
      wrap.append(h('select', { onchange: (e) => setAt(path, e.target.value) },
        opts.map(o => h('option', { value: o, selected: o === val }, o))));
    } else if (typeof val === 'number') {
      wrap.append(h('input', { type: 'number', value: val, oninput: (e) => setAt(path, Number(e.target.value) || 0) }));
    } else if (isLongText(val)) {
      const ta = h('textarea', { oninput: (e) => { setAt(path, e.target.value); autoGrow(e.target); } });
      ta.value = val || '';
      wrap.append(ta);
      requestAnimationFrame(() => autoGrow(ta));
    } else {
      wrap.append(h('input', { type: 'text', value: val == null ? '' : String(val), oninput: (e) => setAt(path, e.target.value) }));
    }
    return wrap;
  }
  function autoGrow(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(900, ta.scrollHeight + 4) + 'px'; }

  function imageField(key, val, path, label) {
    const preview = h('img', { src: val ? ('/site/' + val) : '', alt: '' });
    const fileInput = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return;
      toast('图片处理中…');
      try {
        const data = await compress(f);
        const r = await api('/api/upload', { data });
        setAt(path, r.url); preview.src = '/site/' + r.url; pathInput.value = r.url; toast('图片已上传并替换');
      } catch (err) { toast('上传失败：' + err.message, true); }
      e.target.value = '';
    } });
    const pathInput = h('input', { type: 'text', value: val || '', oninput: (e) => { setAt(path, e.target.value); preview.src = '/site/' + e.target.value; } });
    return h('div', { class: 'field' },
      h('label', { text: label || labelOf(key) }),
      h('div', { class: 'img-field' }, preview,
        h('div', { class: 'col' }, pathInput,
          h('div', { style: 'display:flex;gap:8px' },
            h('button', { class: 'btn sm', type: 'button', onclick: () => fileInput.click() }, '上传新图片'),
            h('span', { class: 'hint', style: 'font-size:12px;color:#6B7A8C;align-self:center' }, '自动压缩为 WebP')), fileInput)));
  }

  /* ---------- 递归渲染 ---------- */
  function renderValue(key, val, path, depth) {
    if (Array.isArray(val)) return renderArray(key, val, path, depth);
    if (val && typeof val === 'object') {
      const kids = Object.keys(val).map(k => renderValue(k, val[k], [...path, k], depth + 1));
      if (depth === 0) return h('div', { class: 'group' }, h('div', { class: 'gtitle', text: labelOf(key) }), kids);
      return h('div', { class: 'group' }, h('div', { class: 'gtitle', text: labelOf(key) }), kids);
    }
    return field(key, val, path, labelOf(key));
  }
  const labelOf = (k) => (k === '' ? '' : (LABELS[k] || k));

  function renderArray(key, arr, path, depth) {
    const head = h('div', { class: 'arr-head' },
      h('span', { class: 't', text: labelOf(key) }),
      h('span', { class: 'n', text: arr.length + ' 项' }),
      h('button', { class: 'btn sm', type: 'button', onclick: () => {
        const last = arr[arr.length - 1];
        let fresh;
        if (typeof last === 'string') fresh = '';
        else if (last && typeof last === 'object') fresh = JSON.parse(JSON.stringify(last));
        else fresh = '';
        arr.push(fresh); markDirty(); renderEditor();
      } }, '＋ 新增（复制末项）'));

    const items = arr.map((it, i) => {
      const headRow = h('div', { class: 'item-head' },
        h('span', { class: 'idx', text: '#' + (i + 1) }),
        h('span', { class: 'grow', text: itemTitle(it) }),
        h('span', { class: 'acts' },
          h('button', { class: 'btn sm', type: 'button', title: '上移', disabled: i === 0, onclick: () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; markDirty(); renderEditor(); } }, '↑'),
          h('button', { class: 'btn sm', type: 'button', title: '下移', disabled: i === arr.length - 1, onclick: () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; markDirty(); renderEditor(); } }, '↓'),
          h('button', { class: 'btn sm danger', type: 'button', title: '删除', onclick: () => { if (confirm('删除这一项？保存后才会正式生效。')) { arr.splice(i, 1); markDirty(); renderEditor(); } } }, '删除')));
      const innerPath = [...path, i];
      const body = (it && typeof it === 'object' && !Array.isArray(it))
        ? Object.keys(it).map(k => renderValue(k, it[k], [...innerPath, k], depth + 2))
        : field(key, it, innerPath, typeof it === 'string' ? '' : '值');
      return h('div', { class: 'item-card' }, headRow, body);
    });

    return h('div', { class: 'group' }, head, items.length ? items : h('div', { class: 'list-empty', text: '暂无内容，点右上「＋ 新增」添加。' }));
  }

  /* ---------- 侧栏 & 主编辑区 ---------- */
  const listKeys = () => Object.keys(state.content);
  /* ---------- v9 导航 URL 状态 20270102：#/ <cur> 与 state.cur 双向同步 ---------- */
  const NAV_KNOWN_CUR = ['__kb_dashboard', '__kb_search', '__kb_feed', '__kb_review', '__kb_qa', '__kb_contributors', '__kb_guide', '__users', '__kb_tokens', '__kb_jobs', '__kb_roster', '__kb_diag'];
  const NAV_MGMT_CUR = ['__users', '__kb_tokens', '__kb_jobs', '__kb_roster', '__kb_diag'];
  const NAV_REVIEW_CUR = ['__kb_review', '__kb_qa'];
  const curFromHash = () => {
    const m = String(location.hash || '').match(/^#\/(.+)$/);
    if (!m) return null;
    try { return decodeURIComponent(m[1]); } catch (e) { return null; }
  };
  const isKnownCur = (cur) => {
    if (!cur || typeof cur !== 'string') return false;
    if (NAV_MGMT_CUR.includes(cur)) return !!(state.me && state.me.admin);
    if (NAV_REVIEW_CUR.includes(cur)) return !!(state.me && (state.me.admin || (state.me.permissions || []).includes('review')));
    if (NAV_KNOWN_CUR.includes(cur)) return true;
    if (cur.startsWith('__posters:')) return cur.length > '__posters:'.length;
    return !!(state.content && cur in state.content);
  };
  const syncHashToCur = (cur) => {
    const t = '#/' + encodeURIComponent(cur);
    if (location.hash === t) return;
    try { history.pushState(null, '', t); } catch (e) { location.hash = t; }
  };
  const expandGroupsForCur = (cur) => {
    let groups;
    if (cur === '__kb_dashboard') groups = ['daily'];
    else if (String(cur || '').startsWith('__posters:')) groups = ['daily', 'posters'];
    else if (['__kb_search', '__kb_feed', '__kb_review', '__kb_qa', '__kb_contributors', '__kb_guide'].includes(cur)) groups = ['kb'];
    else if (NAV_MGMT_CUR.includes(cur)) groups = ['mgmt'];
    else groups = ['site'];
    try {
      const fold = JSON.parse(localStorage.getItem('kbSideFold') || '{}');
      groups.forEach(k => { fold[k] = true; });
      localStorage.setItem('kbSideFold', JSON.stringify(fold));
    } catch (e) {}
  };
  const applyHashNav = () => {
    if (!state.content) return;
    const cur = curFromHash();
    if (!cur || cur === state.cur || !isKnownCur(cur)) return;
    expandGroupsForCur(cur);
    if (cur.startsWith('__posters:')) { const bid = cur.slice('__posters:'.length); if (typeof myBrands === 'function' && myBrands().includes(bid)) posterState.brand = bid; }
    state.cur = cur; renderSide(); renderEditor();
  };
  window.addEventListener('hashchange', applyHashNav);
  window.addEventListener('popstate', applyHashNav);
  function renderSide() {
    const side = $('#side'); side.innerHTML = '';
    side.append(h('div', { class: 'side-brand' },
      h('img', { src: '/site/img/logo-white.webp', alt: '四季游' }),
      h('div', { class: 'sb-sub', text: '官网内容后台' }),
      h('div', { class: 'sb-slogan', text: (state.content.brand && state.content.brand.slogan) || '' })));
    /* 左侧导航分组折叠（Eric 20261229：知识审核放知识栏目下，不要别的栏目）：
     * 员工日常（看板/我的海报）/ 知识（索引/投喂/审核/问答/统计）/ 管理员管理 / 网站内容，功能不丢。
     * 审核队列、问答沉淀只对有审核权限者（含管理员）显示，普通员工不见。
     * 折叠规则：用户手动折叠/展开的记忆优先，当前页所在组只决定首次默认展开，
     * 绝不强制撑开；点子项导航时自动展开其所在组。 */
    let fold={}; try{fold=JSON.parse(localStorage.getItem('kbSideFold')||'{}')}catch(e){}
    const saveFold=()=>{try{localStorage.setItem('kbSideFold',JSON.stringify(fold))}catch(e){}};
    const canReview=!!(state.me&&(state.me.admin||(state.me.permissions||[]).includes('review')));
    const groupOfCur=(cur)=>{
      if(cur==='__kb_dashboard') return ['daily'];
      if(String(cur||'').startsWith('__posters:')) return ['daily','posters'];
      if(['__kb_search','__kb_feed','__kb_review','__kb_qa','__kb_contributors','__kb_guide'].includes(cur)) return ['kb'];
      if(['__users','__kb_tokens','__kb_jobs','__kb_roster','__kb_diag'].includes(cur)) return ['mgmt'];
      return ['site'];
    };
    const goCur=(cur)=>{ groupOfCur(cur).forEach(k=>{fold[k]=true}); saveFold();
      state.cur=cur; syncHashToCur(cur); renderSide(); renderEditor(); };
    const NAV_ICONS={
      dash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/></svg>',
      search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16 L20.5 20.5"/></svg>',
      feed:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 8.5 V15.5 M8.5 12 H15.5"/></svg>',
      review:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5 L11 15 L15.5 9.5"/></svg>',
      qa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-3.5-6.6 L20 5 Z"/><path d="M20 5 L20 12 L13 12"/></svg>',
      stats:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20 V10"/><path d="M10 20 V4"/><path d="M16 20 V13"/><path d="M21 20 H3"/></svg>',
      guide:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6c-1.8-1.5-4-2-7.5-2 v14 c3.5 0 5.7.5 7.5 2 c1.8-1.5 4-2 7.5-2 V4 c-3.5 0-5.7.5-7.5 2 Z"/><path d="M12 6 V20"/></svg>',
      users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.2 3.6-5 7-5 s6.2 1.8 7 5"/></svg>',
      key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="14" r="4.5"/><path d="M11.5 10.5 L20 2"/><path d="M16 6 L19.5 9.5"/><path d="M13.5 8.5 L16.5 11.5"/></svg>',
      compass:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5 L13.5 13.5 L8.5 15.5 L10.5 10.5 Z"/></svg>',
      people:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.6-2.9 2.8-4.5 5.5-4.5 s4.9 1.6 5.5 4.5"/><path d="M15.5 5.6a3.2 3.2 0 1 1 0 5.9"/><path d="M17.5 15.3c1.7.6 2.8 2 3.1 4.2"/></svg>',
      diag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12 H7 L9.5 5.5 L14 18.5 L16.5 12 H21"/></svg>',
      poster:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18 L10 12.5 L13.5 15.5 L16.5 12.5 L20 16"/></svg>',
      page:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5 H14.5 L19 8 V20.5 H6 Z"/><path d="M14.5 3.5 V8 H19"/><path d="M9 12.5 H16"/><path d="M9 16 H16"/></svg>'
    };
    const FOLD_CHEVRON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9 L12 15 L18 9"/></svg>';
    const navItem = (cur, icon, label, count) => { const el=h('a',
      { class: 'side-item' + (state.cur === cur ? ' active' : ''), href: '#/' + encodeURIComponent(cur),
        'aria-current': state.cur===cur ? 'page' : null,
        onclick: (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return; e.preventDefault(); goCur(cur); } },
      h('span', { class: 'no' }), h('span', { class: 'nm', text: label }),
      count ? h('span', { class: 'c', text: count }) : null);
      const _ic=el.querySelector('.no'); if(_ic && NAV_ICONS[icon]) _ic.innerHTML=NAV_ICONS[icon]; return el; };
    const groupHead=(key,label,count,active,defOpen)=>{
      const open=(key in fold)?!!fold[key]:(!!active||!!defOpen);
      const toggle=()=>{fold[key]=!open;saveFold();renderSide()};
      const el=h('button',{type:'button',class:'side-item side-fold side-group-head'+(active?' active':''),
        'aria-expanded':open?'true':'false','aria-label':label+(open?'，点击折叠':'，点击展开'),
        onclick:toggle},
        h('span',{class:'nm',text:label}),
        count?h('span',{class:'c',text:count}):null,h('span',{class:'fold-arrow'}));
      const _ar=el.querySelector('.fold-arrow'); if(_ar) _ar.innerHTML=FOLD_CHEVRON;
      side.append(el); return open;
    };
    const subItem=(cur,icon,label,count)=>{const el=navItem(cur,icon,label,count);el.classList.add('side-sub');side.append(el);return el};
    const brands=myBrands();
    const posterCount=(bid)=>{const biz=((state.content&&state.content.business)||[]).find(x=>x.id===bid);
      return (posterState.brand===bid&&posterState.list)?posterState.list.length:(biz&&Array.isArray(biz.posters)?biz.posters.length:0)};
    const totalPosters=brands.reduce((a,b)=>a+posterCount(b),0);
    const inPosters=String(state.cur||'').startsWith('__posters:');
    const inDaily=state.cur==='__kb_dashboard'||inPosters;
    if(groupHead('daily','员工日常','',inDaily,true)){
      subItem('__kb_dashboard','dash','工作台');
      if(groupHead('posters','我的海报',totalPosters+'张',inPosters,false)){
        brands.forEach((bid)=>{
          const n=posterCount(bid); const cur='__posters:'+bid;
          const go=()=>{
            if(posterState.brand!==bid){
              if(state.dirty&&!confirm('当前品牌有未发布的海报修改，切换品牌将放弃这些修改，确定？'))return;
              posterState.brand=bid;posterState.list=null;posterState.editing=-1;posterState.form=null;markDirty(false);
            }
            fold.daily=true;fold.posters=true;saveFold();state.cur=cur;syncHashToCur(cur);renderSide();renderEditor();
          };
          const _pel=h('a',{class:'side-item side-poster side-sub side-sub2'+(state.cur===cur?' active':''),href:'#/'+encodeURIComponent(cur),
              'aria-current':state.cur===cur?'page':null,
              onclick:(e)=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.button===1)return;e.preventDefault();go();}},
            h('span',{class:'no'}),
            h('span',{class:'nm',text:bid==='tongye'?'当季重点产品（同业主管）':(BRAND_LABEL[bid]||bid)+'海报'}),
            h('span',{class:'c',text:bid==='tongye'?n+'张':n+'/'+POSTER_LIMIT}));
          const _pic=_pel.querySelector('.no'); if(_pic) _pic.innerHTML=NAV_ICONS.poster;
          side.append(_pel);
        });
      }
    }
    const inKb=['__kb_search','__kb_feed','__kb_review','__kb_qa','__kb_contributors','__kb_guide'].includes(state.cur);
    if(groupHead('kb','知识库','',inKb,true)){
      subItem('__kb_search','search','知识索引');
      subItem('__kb_feed','feed','投喂');
      if(canReview){
        subItem('__kb_review','review','审核队列');
        subItem('__kb_qa','qa','问答沉淀');
      }
      subItem('__kb_contributors','stats','投喂统计');
      subItem('__kb_guide','guide','使用教程');
    }
    if(state.me&&state.me.admin){
      const inMgmt=['__users','__kb_tokens','__kb_jobs','__kb_roster','__kb_diag'].includes(state.cur);
      if(groupHead('mgmt','系统管理','',inMgmt,false)){
        subItem('__users','users','账号与管理范围');
        subItem('__kb_tokens','key','令牌签发（WorkBuddy）');
        subItem('__kb_jobs','compass','岗位映射（自动归类）');
        subItem('__kb_roster','people','员工名单导入·批量令牌');
        subItem('__kb_diag','diag','诊断与恢复');
      }
    }
    if(state.me&&(state.me.admin||state.me.site)){
      const keys=listKeys(); const inSite=keys.includes(state.cur);
      if(groupHead('site','网站内容',keys.length+'项',inSite,false)){
        keys.forEach((k)=>{
          const v=state.content[k];
          const c=Array.isArray(v)?v.length:(v&&typeof v==='object'?Object.keys(v).length:'');
          subItem(k,'page',TOP_LABEL[k]||k,c);
        });
      }
    }
    if(state.me){ const nm=state.me.name||state.me.username||''; const role=state.me.admin?'超级管理员':((state.me.permissions||[]).includes('review')?'审核员':'员工');
      side.append(h('div',{class:'side-user'},h('div',{class:'av',text:(nm||'?').slice(0,1).toUpperCase()}),h('div',{},h('div',{class:'un',text:nm}),h('div',{class:'ur',text:role})))); }
  }
  function renderOverview() {
    const box = $('#overview'); if (!box || !state.content) return;
    const C = state.content;
    const cards = [
      [(C.business || []).length, '业务与品牌'],
      [(C.news || []).length, '新闻资讯'],
      [(C.cases || []).length, '活动案例'],
      [state.backups.length, '历史备份（近 20）']
    ];
    box.innerHTML = '';
    cards.forEach(([n, t]) => box.append(h('div', { class: 'ov-card' },
      h('div', { class: 'n', text: n }), h('div', { class: 't', text: t }))));
  }
  function renderEditor() {
    const box = $('#editor'); box.innerHTML = ''; box.classList.toggle('kb-index-wide', state.cur==='__kb_search');
    box.classList.toggle('kb-wide', state.cur==='__kb_dashboard');
    document.body.classList.toggle('posters-only', postersOnly());
    document.body.classList.toggle('in-posters', String(state.cur || '').startsWith('__posters:'));
    const _ov=$('#overview'); if(_ov) _ov.style.display=(state.me&&(state.me.admin||state.me.site)&&state.cur&&!String(state.cur).startsWith('__'))?'':'none';
    const _bs = $('#btnSave'); if (_bs) _bs.textContent = String(state.cur || '').startsWith('__posters:') ? '保存并发布海报' : '保存并发布';
    if (postersOnly() && myBrands().length) {
      if (!String(state.cur || '').startsWith('__posters:')) state.cur = '__posters:' + myBrands()[0];
    }
    if (state.cur === '__kb_dashboard') { renderKbDashboard(box); return; }
    if (state.cur === '__kb_feed') { renderKbFeed(box); return; }
    if (state.cur === '__kb_search') { renderKbIndex(box); return; }
    if (state.cur === '__kb_contributors') { renderKbContributors(box); return; }
    if (state.cur === '__kb_guide') { renderKbGuide(box); return; }
    if (state.cur === '__kb_review') { renderKbReview(box); return; }
    if (state.cur === '__kb_diag') { renderKbDiag(box); return; }
    if (state.cur === '__kb_qa') { renderKbQa(box); return; }
    if (state.cur === '__users') { renderUsersPanel(box); return; }
    if (state.cur === '__kb_tokens') { renderKbTokens(box); return; }
    if (state.cur === '__kb_jobs') { renderKbJobProfiles(box); return; }
    if (state.cur === '__kb_roster') { renderKbRoster(box); return; }
    if (String(state.cur || '').startsWith('__posters:')) {
      const bid = state.cur.slice('__posters:'.length);
      if (myBrands().includes(bid) && posterState.brand !== bid) { posterState.brand = bid; posterState.list = null; posterState.editing = -1; posterState.form = null; }
      renderPosterPanel(box); return;
    }
    if (!state.cur || !(state.cur in state.content)) state.cur = listKeys()[0];
    const val = state.content[state.cur];
    box.append(h('div', { class: 'ed-top' },
      h('h2', { text: TOP_LABEL[state.cur] || state.cur }),
      h('span', { class: 'hint', text: '修改后点右上「保存并发布」——前台立即生效；误操作可在下方历史备份恢复。' })));
    const isContainer = val && typeof val === 'object';
    if (Array.isArray(val)) {
      box.append(renderArray(state.cur, val, [state.cur], 0));
    } else if (isContainer) {
      box.append(h('div', { class: 'group' }, Object.keys(val).map(k => renderValue(k, val[k], [state.cur, k], 1))));
    } else {
      box.append(h('div', { class: 'group' }, field(state.cur, val, [state.cur], TOP_LABEL[state.cur] || state.cur)));
    }
  }
  function renderBackups() {
    const ul = $('#backups'); ul.innerHTML = '';
    if (!state.backups.length) { ul.append(h('li', { text: '暂无备份' })); return; }
    state.backups.forEach(f => {
      ul.append(h('li', {}, h('span', { text: f }), h('button', { class: 'btn sm', type: 'button', onclick: async () => {
        if (!confirm('用这个备份覆盖当前内容？')) return;
        try { const r = await api('/api/restore', { file: f }); state.content = r.content; markDirty(false); renderSide(); renderEditor(); toast('已恢复该备份'); }
        catch (e) { toast('恢复失败：' + e.message, true); }
      } }, '恢复')));
    });
  }

  /* 口令小眼睛（Eric 20261225）：所有口令框右侧显隐切换，登录/改密/重置一致 */
  function pwEye(input) {
    const btn = h('button', { class: 'pw-eye', type: 'button', 'aria-label': '显示或隐藏口令', title: '显示/隐藏口令', text: '👁' });
    btn.addEventListener('click', () => { const show = input.type === 'password'; input.type = show ? 'text' : 'password'; btn.classList.toggle('on', show); input.focus(); });
    return h('div', { class: 'pw-wrap' }, input, btn);
  }
  /* 账号面板（Eric 20261228 账号体系重设计）：员工账号=邮箱前缀拼音+中文姓名，
   * 权限按类分组勾选：网站管理(site)/品牌一级/同业二级/通用管理(kb)；super(*) 仅 eric 不可勾改；
   * 旧编号账号迁移期保留、单独分组标注。新建员工初始口令与统一初始口令相同、首登强制改密。 */
  const SCOPE_GROUPS = () => [
    ['网站管理', [['site', '网站管理（全站对外图文保存，无账号/备份权）']]],
    ['品牌一级（管该品牌全部海报）', BRAND_ORDER.map(b => [b, BRAND_LABEL[b] || b])],
    ['同业二级（只管该分区海报）', POSTER_SECS.map(([k, label]) => ['tongye:' + k, label])],
    ['通用管理', [['kb', '知识库（投喂 / 查）']]],
  ];
  function scopeChecks(selected) {
    const checks = [];
    const wrap = h('div', {});
    SCOPE_GROUPS().forEach(([groupLabel, items]) => {
      const row = h('div', { style: 'margin:6px 0' },
        h('span', { class: 'hint', style: 'display:inline-block;min-width:210px;font-weight:600', text: groupLabel }));
      items.forEach(([val, label]) => {
        const c = h('input', { type: 'checkbox' }); c.checked = (selected || []).includes(val); checks.push([val, c]);
        row.append(h('label', { style: 'display:inline-flex;gap:6px;margin:4px 14px 4px 0;align-items:center' }, c, label));
      });
      wrap.append(row);
    });
    return { wrap, values: () => checks.filter(([, c]) => c.checked).map(([v]) => v) };
  }
  const PERM_LABELS = [['read','调取知识'],['submit','投喂知识'],['poster','海报管理'],['review','审核'],['site','网站管理']];
  function permChecks(selected) {
    const checks = [];
    const wrap = h('div', { style: 'margin:6px 0' },
      h('span', { class: 'hint', style: 'display:inline-block;min-width:210px;font-weight:600', text: '可用权限（复选）' }));
    PERM_LABELS.forEach(([val, label]) => {
      const base = val === 'read' || val === 'submit'; /* 全体双向基线，不可取消 */
      const c = h('input', { type: 'checkbox' }); c.checked = base || (selected || []).includes(val); c.disabled = base; checks.push([val, c]);
      wrap.append(h('label', { style: 'display:inline-flex;gap:6px;margin:4px 14px 4px 0;align-items:center' }, c, label + (base ? '（全员必选）' : val === 'poster' ? '（仅名单26人）' : '')));
    });
    return { wrap, values: () => checks.filter(([, c]) => c.checked).map(([v]) => v) };
  }
  async function renderUsersPanel(box) {
    box.append(h('div', { class: 'ed-top' }, h('h2', { text: '账号与管理范围' }),
      h('span', { class: 'hint', text: '员工用姓名拼音登录。勾选即授权，保存后该账号需重新登录。超级权限（*）仅 eric，不可勾选授予。' })));
    let data; try { data = await api('/api/users'); } catch (e) { box.append(h('p', { text: '载入失败：' + e.message })); return; }

    /* 新建员工表单（其余员工逐个建） */
    const nu = {};
    const mkInput = (key, label, placeholder) => {
      const input = h('input', { type: 'text', placeholder, style: 'padding:8px 10px;border:1px solid #d8c9a8;border-radius:8px;min-width:170px' });
      nu[key] = input;
      return h('label', { style: 'display:inline-flex;flex-direction:column;gap:4px;margin:4px 12px 4px 0' },
        h('span', { class: 'hint', text: label }), input);
    };
    const newScopes = scopeChecks(['kb']);
    const newPerms = permChecks(['read','submit']);
    const createBox = h('div', { class: 'group' },
      h('div', { class: 'gtitle', text: '＋ 新建员工账号' }),
      h('div', { style: 'display:flex;flex-wrap:wrap;align-items:end' },
        mkInput('username', '登录名（邮箱前缀拼音）', '如 zhangsan'),
        mkInput('name', '中文姓名', '如 张三'),
        mkInput('dept', '部门', '如 同业中心'),
        mkInput('role', '岗位', '如 计调 / 销售'),
        mkInput('email', '企业邮箱（可空）', '空=登录名@4strip.com')),
      newScopes.wrap, newPerms.wrap,
      h('div', { style: 'margin-top:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap' },
        h('button', { class: 'btn primary sm', type: 'button', onclick: async () => {
          const payload = { action: 'create', username: nu.username.value.trim().toLowerCase(), name: nu.name.value.trim(),
            dept: nu.dept.value.trim(), role: nu.role.value.trim(), email: nu.email.value.trim(), scopes: newScopes.values(), permissions: newPerms.values() };
          if (!payload.username || !payload.name) { toast('登录名和中文姓名必填', true); return; }
          try { const r = await api('/api/users', payload); toast(r.message || '已创建'); renderEditor(); }
          catch (e) { toast('新建失败：' + ((e.data && e.data.message) || e.message), true); }
        } }, '新建员工'),
        h('span', { class: 'hint', text: '初始口令与统一初始口令相同，首登强制改密；请私下告知本人，不要发群聊。' })));

    /* 批量重置非管理员统一初始口令（Eric 后台自设）：显示/隐藏 + 二次确认清单，排除管理员 */
    const batchTargets = data.users.filter(u => u.username !== 'eric' && !u.disabled && u.mustChange); /* 仅未改密员工 */
    const batchSkipped = data.users.filter(u => u.username === 'eric' || u.disabled || !u.mustChange);
    const bp1 = h('input', { type: 'password', placeholder: '至少 8 位，含字母和数字', autocomplete: 'new-password', 'aria-label': '新统一初始口令', style: 'padding:8px 10px;border:1px solid #d8c9a8;border-radius:8px;min-width:220px' });
    const bp2 = h('input', { type: 'password', placeholder: '再输入一次确认', autocomplete: 'new-password', 'aria-label': '确认新统一初始口令', style: 'padding:8px 10px;border:1px solid #d8c9a8;border-radius:8px;min-width:220px' });
    const batchBox = h('div', { class: 'group', style: 'border:2px solid #c8871a;background:#fff8e8' },
      h('div', { class: 'gtitle', text: '🔑 未改密员工批量重置初始口令（' + batchTargets.length + ' 人）' }),
      h('div', { class: 'hint', style: 'margin:2px 0 8px', text: '只重置待首次改密的未改密员工；已改密员工与 eric 不动，已停用账号跳过。输入指定初始口令后二次确认名单。重置后首登强制改密、旧会话失效、登录锁定清除；知识库令牌不变。口令只存哈希，明文不保存，请私下告知员工，不要发群聊。' }),
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:12px;align-items:end' },
        h('label', { style: 'display:inline-flex;flex-direction:column;gap:4px' }, h('span', { class: 'hint', text: '新统一初始口令' }), pwEye(bp1)),
        h('label', { style: 'display:inline-flex;flex-direction:column;gap:4px' }, h('span', { class: 'hint', text: '确认口令' }), pwEye(bp2)),
        h('button', { class: 'btn primary', type: 'button', style: 'font-size:16px;padding:12px 22px', onclick: () => {
          const pw = bp1.value;
          if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) { toast('统一初始口令至少 8 位，且要同时含字母和数字', true); return; }
          if (bp2.value !== pw) { toast('两次输入不一致', true); return; }
          const listText = batchTargets.map(u => '· ' + (u.name ? u.name + '（' + u.username + '）' : u.username)).join('\n');
          const skipText = batchSkipped.map(u => (u.name ? u.name + '（' + u.username + '）' : u.username) + (u.username === 'eric' ? '·eric' : u.disabled ? '·已停用' : '·已改密')).join('、') || '无';
          const err = h('p', { class: 'cpw-err', role: 'alert', hidden: true });
          const okBtn = h('button', { class: 'btn primary cpw-submit', type: 'submit', text: '确认重置 ' + batchTargets.length + ' 个账号' });
          const noBtn = h('button', { class: 'btn cpw-cancel', type: 'button', text: '取消' });
          const form = h('form', { class: 'cpw-card', autocomplete: 'off', novalidate: true, style: 'max-width:560px' },
            h('h1', { text: '二次确认：批量重置初始口令' }),
            h('p', { class: 'lc-sub', text: '以下 ' + batchTargets.length + ' 个未改密账号将被重置为指定初始口令，首登强制改密，旧会话立即失效，登录锁定清除，知识库令牌不变：' }),
            h('pre', { style: 'white-space:pre-wrap;max-height:240px;overflow:auto;background:#faf6ec;border:1px solid #e5d9bd;border-radius:8px;padding:10px;font-size:13px;line-height:1.7', text: listText }),
            h('p', { class: 'hint', text: '排除不动（已改密/eric/已停用）：' + skipText }),
            err,
            h('div', { class: 'cpw-actions' }, noBtn, okBtn));
          const overlay = h('div', { class: 'cpw-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': '批量重置二次确认' }, form);
          document.body.append(overlay); okBtn.focus();
          noBtn.addEventListener('click', () => overlay.remove());
          form.addEventListener('submit', async (e) => { e.preventDefault(); okBtn.disabled = true;
            try { const r = await api('/api/users', { action: 'batchResetInitialPassword', password: pw, confirmPassword: bp2.value });
              bp1.value = ''; bp2.value = ''; overlay.remove();
              toast(r.message || ('已重置 ' + r.resetCount + ' 个账号')); renderEditor(); }
            catch (e2) { okBtn.disabled = false; err.textContent = '重置失败：' + ((e2.data && e2.data.message) || e2.message); err.hidden = false; } });
        } }, '批量重置…')));

    box.append(batchBox); /* 金色批量框置顶，定义后挂载 */
    box.append(createBox);
    const staff = data.users.filter(u => !u.legacy);
    const legacy = []; /* 旧编号已退役，账号页不再显示 */
    const renderUser = (u) => {
      const isSuper = u.scopes.includes('*');
      const g = h('div', { class: 'group' });
      const title = u.legacy
        ? '旧编号账号 ' + u.username + (isSuper ? '（管理员）' : '') + ' · 迁移期保留'
        : (u.name ? u.name + '（' + u.username + '）' : u.username)
          + (u.username === 'eric' ? '（超级管理员）' : isSuper ? '（管理员）' : '');
      g.append(h('div', { class: 'gtitle', text: title + (u.mustChange ? ' · 待首次改密' : '') + (u.disabled ? ' · 已停用' : '') }));
      const meta = [u.dept, u.role, u.email].filter(Boolean).join(' · ');
      if (meta) g.append(h('div', { class: 'hint', style: 'margin:2px 0 6px', text: meta }));
      if (isSuper) g.append(h('div', { class: 'hint', style: 'margin:2px 0 6px', text: '超级权限（*）：' + (u.username === 'eric' ? '仅 eric 本人' : '迁移期旧管理员') + '，不可在此勾改；下方勾选为附加范围。' }));
      const sc = scopeChecks(u.scopes);
      const pc = permChecks(u.permissions);
      g.append(sc.wrap, pc.wrap);
      const dis = h('input', { type: 'checkbox' }); dis.checked = u.disabled;
      g.append(h('div', { style: 'margin-top:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap' },
        h('label', { style: 'display:inline-flex;gap:6px;align-items:center' }, dis, '停用'),
        h('button', { class: 'btn primary sm', type: 'button', onclick: async () => {
          const scopes = u.username === 'eric' ? ['*'] : (isSuper ? ['*', ...sc.values()] : sc.values());
          try { await api('/api/users', { username: u.username, scopes, permissions: pc.values(), disabled: dis.checked });
            toast((u.name || u.username) + ' 范围与权限已保存'); renderEditor(); } catch (e) { toast('保存失败：' + ((e.data && e.data.message) || e.message), true); }
        } }, '保存范围'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => {
          const input = h('input', { type: 'password', placeholder: '至少 8 位，含字母和数字', autocomplete: 'new-password', 'aria-label': '临时口令' });
          const err = h('p', { class: 'cpw-err', role: 'alert', hidden: true });
          const okBtn = h('button', { class: 'btn primary cpw-submit', type: 'submit', text: '确认重置' });
          const noBtn = h('button', { class: 'btn cpw-cancel', type: 'button', text: '取消' });
          const form = h('form', { class: 'cpw-card', autocomplete: 'off', novalidate: true },
            h('h1', { text: '重置 ' + (u.name || u.username) + ' 的口令' }),
            h('p', { class: 'lc-sub', text: '设置临时口令，本人首次登录强制改密。临时口令请私下告知本人，不要发群聊。' }),
            h('div', { class: 'cpw-field' }, h('label', { text: '临时口令' }), pwEye(input), err),
            h('div', { class: 'cpw-actions' }, noBtn, okBtn));
          const overlay = h('div', { class: 'cpw-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': '重置口令' }, form);
          document.body.append(overlay); input.focus();
          noBtn.addEventListener('click', () => overlay.remove());
          form.addEventListener('submit', async (e) => { e.preventDefault(); const tp = input.value;
            if (tp.length < 8 || !/[A-Za-z]/.test(tp) || !/[0-9]/.test(tp)) { err.textContent = '临时口令至少 8 位，且要同时含字母和数字。'; err.hidden = false; return; }
            okBtn.disabled = true;
            try { await api('/api/users', { username: u.username, resetPassword: tp }); toast('已重置，通知本人用临时口令登录改密'); overlay.remove(); }
            catch (e2) { okBtn.disabled = false; err.textContent = '重置失败：' + e2.message; err.hidden = false; } });
        } }, '重置口令')));
      listBox.append(g);
    };
    /* 筛选查找（Eric 20261228）：姓名/拼音/邮箱模糊 + 权限/激活/品牌筛选 + 计数 + 清除。
     * 只过滤下方账号列表，新建/批量重置/逐人保存重置等基本功能零丢失。 */
    const listBox = h('div', {});
    const fSearch = h('input', { type: 'search', placeholder: '搜姓名 / 拼音 / 邮箱，如 张三、zhangsan', 'aria-label': '搜索账号',
      style: 'padding:9px 12px;border:1px solid #d8c9a8;border-radius:8px;min-width:min(340px,90vw);flex:1' });
    const mkSelect = (label, opts) => {
      const sel = h('select', { 'aria-label': label, style: 'padding:9px 10px;border:1px solid #d8c9a8;border-radius:8px;background:#fff' },
        opts.map(([v, t]) => h('option', { value: v, text: t })));
      return { sel, wrap: h('label', { style: 'display:inline-flex;flex-direction:column;gap:4px' }, h('span', { class: 'hint', text: label }), sel) };
    };
    const fPerm = mkSelect('按权限', [['', '全部权限'], ...PERM_LABELS, ['admin', '管理员（*）']]);
    const fState = mkSelect('按激活状态', [['', '全部状态'], ['pending', '待首次改密'], ['active', '已激活'], ['disabled', '已停用']]);
    const fBrand = mkSelect('按品牌范围', [['', '全部品牌'], ...BRAND_ORDER.map(b => [b, BRAND_LABEL[b] || b]), ['kb', '通用管理（知识库）'], ['site', '网站管理']]);
    const fCount = h('span', { class: 'hint', role: 'status' });
    const matchUser = (u) => {
      const q = fSearch.value.trim().toLowerCase();
      if (q) {
        const hay = [u.name, u.username, u.email, u.dept, u.role].filter(Boolean).join(' ').toLowerCase();
        if (!q.split(/\s+/).every(tok => hay.includes(tok))) return false;
      }
      const perm = fPerm.sel.value;
      if (perm === 'admin' && !u.scopes.includes('*')) return false;
      if (perm && perm !== 'admin' && !(u.permissions || []).includes(perm)) return false;
      const st = fState.sel.value;
      if (st === 'pending' && (u.disabled || !u.mustChange)) return false;
      if (st === 'active' && (u.disabled || u.mustChange)) return false;
      if (st === 'disabled' && !u.disabled) return false;
      const br = fBrand.sel.value;
      if (br && !(u.scopes.includes(br) || u.scopes.some(sc => sc.startsWith(br + ':')) || u.scopes.includes('*'))) return false;
      return true;
    };
    const renderList = () => {
      listBox.textContent = '';
      const s2 = staff.filter(matchUser), l2 = legacy.filter(matchUser);
      fCount.textContent = '显示 ' + s2.length + ' / ' + data.users.length + ' 个账号';
      listBox.append(h('div', { class: 'ed-top', style: 'margin-top:18px' }, h('h2', { text: '员工账号（' + s2.length + '）' })));
      if (!s2.length) listBox.append(h('p', { class: 'hint', text: '没有符合筛选的员工账号，换个关键词或清除筛选。' }));
      s2.forEach(renderUser);
      if (legacy.length) {
        listBox.append(h('div', { class: 'ed-top', style: 'margin-top:18px' }, h('h2', { text: '旧编号账号（' + l2.length + ' · 迁移期保留）' }),
          h('span', { class: 'hint', text: '员工账号稳定后逐个停用旧编号，避免双账号长期并存。' })));
        if (!l2.length) listBox.append(h('p', { class: 'hint', text: '没有符合筛选的旧编号账号。' }));
        l2.forEach(renderUser);
      }
    };
    [fSearch].forEach(el => el.addEventListener('input', renderList));
    [fPerm.sel, fState.sel, fBrand.sel].forEach(el => el.addEventListener('change', renderList));
    box.append(h('div', { class: 'group', style: 'margin-top:14px' },
      h('div', { class: 'gtitle', text: '🔎 筛选查找账号' }),
      h('div', { style: 'display:flex;flex-wrap:wrap;gap:12px;align-items:end' },
        h('label', { style: 'display:inline-flex;flex-direction:column;gap:4px;flex:1;min-width:min(340px,90vw)' },
          h('span', { class: 'hint', text: '模糊搜索（姓名/拼音/邮箱）' }), fSearch),
        fPerm.wrap, fState.wrap, fBrand.wrap,
        h('button', { class: 'btn sm', type: 'button', onclick: () => {
          fSearch.value = ''; fPerm.sel.value = ''; fState.sel.value = ''; fBrand.sel.value = ''; renderList(); fSearch.focus();
        } }, '清除筛选'),
        fCount)));
    box.append(listBox);
    renderList();
  }
  /* 首次登录强制改密（表单版 20261225）：三框一次看清，逐框中文提示；
   * 取消 = 登出回登录页，不改密不能进后台。服务端仍验当前口令，语义不变。 */
  function forceChangePassword(username) {
    return new Promise((resolve) => {
      const fields = {};
      const mkField = (key, label, placeholder, autocomplete) => {
        const input = h('input', { type: 'password', placeholder, autocomplete, 'aria-label': label });
        const err = h('p', { class: 'cpw-err', role: 'alert', hidden: true });
        fields[key] = { input, err };
        return h('div', { class: 'cpw-field' }, h('label', { text: label }), pwEye(input), err);
      };
      const general = h('p', { class: 'cpw-general', role: 'alert', hidden: true });
      const submitBtn = h('button', { class: 'btn primary cpw-submit', type: 'submit', text: '确认修改口令' });
      const cancelBtn = h('button', { class: 'btn cpw-cancel', type: 'button', text: '取消并退出登录' });
      const form = h('form', { class: 'cpw-card', autocomplete: 'off', novalidate: true },
        h('div', { class: 'lc-kicker', text: 'FIRST LOGIN' }),
        h('h1', { text: '首次登录，请修改口令' }),
        h('p', { class: 'lc-sub', text: '账号 ' + (username || '') + '：改完才能进入后台。第一框填登录时用的初始口令，不是新设的。' }),
        mkField('old', '① 当前口令（初始口令）', '填登录时用的初始口令，不是新设的', 'current-password'),
        mkField('new', '② 新口令', '至少 8 位，含字母和数字', 'new-password'),
        mkField('confirm', '③ 确认新口令', '再输入一次新口令', 'new-password'),
        general,
        h('div', { class: 'cpw-actions' }, cancelBtn, submitBtn));
      const overlay = h('div', { class: 'cpw-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': '首次登录修改口令' }, form);
      document.body.append(overlay);
      const setErr = (key, text) => {
        const f = fields[key];
        f.err.textContent = text || ''; f.err.hidden = !text;
        f.input.classList.toggle('cpw-invalid', !!text);
        if (text) f.input.focus();
      };
      const clearErrs = () => { Object.keys(fields).forEach(k => setErr(k, '')); general.hidden = true; general.textContent = ''; };
      Object.values(fields).forEach(f => f.input.addEventListener('input', () => { f.err.hidden = true; f.input.classList.remove('cpw-invalid'); }));
      let done = false;
      const finish = (ok) => { if (done) return; done = true; document.removeEventListener('keydown', onKey, true); overlay.remove(); resolve(ok); };
      const onKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); finish(false); } };
      document.addEventListener('keydown', onKey, true);
      cancelBtn.addEventListener('click', () => finish(false));
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (submitBtn.disabled) return;
        clearErrs();
        const oldPw = fields.old.input.value, newPw = fields.new.input.value, confirmPw = fields.confirm.input.value;
        if (!oldPw) { setErr('old', '请填当前口令：就是登录时用的初始口令。'); return; }
        if (newPw.length < 8 || !/[A-Za-z]/.test(newPw) || !/[0-9]/.test(newPw)) { setErr('new', '新口令至少 8 位，且要同时含字母和数字。'); return; }
        if (newPw === oldPw) { setErr('new', '新口令不能和当前口令相同，请换一个。'); return; }
        if (confirmPw !== newPw) { setErr('confirm', '两次输入的新口令不一致，请重新输入。'); return; }
        submitBtn.disabled = true; cancelBtn.disabled = true; submitBtn.textContent = '修改中…';
        try {
          await api('/api/change-password', { oldPassword: oldPw, newPassword: newPw });
          toast('口令已修改'); finish(true);
        } catch (err) {
          submitBtn.disabled = false; cancelBtn.disabled = false; submitBtn.textContent = '确认修改口令';
          if (err.message === 'bad_old_password') setErr('old', '当前口令不对：请填登录时用的初始口令，不是新设的，也不要带空格。');
          else if (err.message === 'weak_password') setErr('new', '新口令至少 8 位，且要同时含字母和数字。');
          else if (err.message === 'same_password') setErr('new', '新口令不能和当前口令相同，请换一个。');
          else { general.textContent = '修改失败，请稍后重试；如仍失败，请联系管理员重置口令。'; general.hidden = false; }
        }
      });
      fields.old.input.focus();
    });
  }

  /* ---------- 知识共享库一期（Eric 20261225）----------
   * 员工导航四项：我的看板/投喂知识/查知识/我的海报；管理员加审核队列与账号；只进不出、无导出。 */
  const KB_CATS = ['产品知识','线路行程','价格政策','退改规则','集合交通','适老适童','销售话术','同业政策','内部流程','目的地见闻'];
  const KB_STATUS = { pending:'待审核', approved:'已入库', rejected:'已退回' };
  const kbState = { draft:null, fileData:'', fileName:'', editing:null };
  const kbBrandLabel = (b) => b==='all' ? '全公司通用' : (BRAND_LABEL[b]||b);
  function kbSuggest(text){
    const t = String(text||'');
    const dest = [['贵州','mudidi'],['云南','tongye'],['四川','tongye'],['重庆','tongye'],['潮汕','tongye'],['港澳','tongye'],['博物馆','museum'],['研学','qinzi'],['冬令营','qinzi'],['夏令营','qinzi'],['老人','leling'],['爸妈','leling'],['青年','qinnian'],['徒步','qinnian'],['旅伴','tgo'],['名师','museum']];
    const cats = [['退改','退改规则'],['退款','退改规则'],['集合','集合交通'],['交通','集合交通'],['价格','价格政策'],['结算','同业政策'],['话术','销售话术'],['行程','线路行程'],['适老','适老适童'],['适童','适老适童'],['流程','内部流程']];
    let brand='', category='';
    for(const [k,v] of dest) if(t.includes(k)){ brand=v; break; }
    for(const [k,v] of cats) if(t.includes(k)){ category=v; break; }
    return { brand, category };
  }
  const kbRelTime=(ts)=>{ const d=Date.now()-ts; if(d<3600e3) return Math.max(1,Math.round(d/60e3))+'分钟前'; if(d<86400e3) return Math.round(d/3600e3)+'小时前'; if(d<30*86400e3) return Math.round(d/86400e3)+'天前'; return Math.round(d/(30*86400e3))+'个月前'; };
  const kbFmtTime=(ts)=>{ const d=new Date(ts); const p2=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };

  /* 原件预览（审核保留格式/图片/表格）：作者本人或审核人员，服务端鉴权+审计，无下载入口 */
  async function kbPreviewFile(e){
    const overlay=h('div',{class:'cpw-overlay',role:'dialog','aria-modal':'true','aria-label':'原件预览'});
    const body=h('div',{style:'overflow:auto;max-height:72vh;padding:4px;line-height:1.8'});
    body.append(h('p',{class:'hint',text:'正在载入原件…'}));
    const close=h('button',{class:'btn primary',type:'button',onclick:()=>overlay.remove()},'关闭预览');
    overlay.append(h('div',{class:'cpw-card',style:'max-width:920px;width:94vw'},
      h('h1',{text:'原件预览 · '+(e.fileName||e.title)}),
      h('p',{class:'lc-sub',text:'保留原格式、图片与表格供审核核对；仅作者本人和审核人员可见，不提供下载。'}),
      body,h('div',{class:'cpw-actions'},close)));
    document.body.append(overlay);
    try{
      const res=await fetch('/api/kb/entries/'+e.id+'/preview-file',{credentials:'same-origin'});
      if(!res.ok){ const j=await res.json().catch(()=>({})); throw new Error(j.message||('载入失败 '+res.status)); }
      const blob=await res.blob(); const ext=(e.fileName.split('.').pop()||'').toLowerCase(); body.innerHTML='';
      if(/^(png|jpe?g|webp|gif)$/.test(ext)){ body.append(h('img',{src:URL.createObjectURL(blob),alt:e.fileName,style:'max-width:100%;height:auto;border-radius:10px'})); return; }
      if(ext==='pdf'){ body.append(h('iframe',{src:URL.createObjectURL(blob),title:e.fileName,style:'width:100%;height:68vh;border:1px solid #d8c9a8;border-radius:10px'})); return; }
      if(/^(txt|md|json|log)$/.test(ext)){ body.append(h('pre',{style:'white-space:pre-wrap;word-break:break-word',text:await blob.text()})); return; }
      if(ext==='csv'){ const rows=(await blob.text()).split(/\r?\n/).filter(Boolean).slice(0,300).map(r=>r.split(','));
        body.append(kbTable(rows)); return; }
      if(/^(docx|xlsx|pptx)$/.test(ext)){ await kbOfficePreview(blob,ext,body); return; }
      body.append(h('p',{class:'hint',text:'该格式暂不支持在线预览，请退回作者补充文字说明。'}));
    }catch(err){ body.innerHTML=''; body.append(h('p',{class:'cpw-err',text:err.message})); }
  }
  function kbTable(rows){
    const t=h('table',{style:'border-collapse:collapse;width:100%;font-size:13px'});
    rows.forEach((r,i)=>{ const tr=h('tr',{}); r.forEach(c=>tr.append(h(i?'td':'th',{style:'border:1px solid #d8c9a8;padding:6px 8px;text-align:left;vertical-align:top',text:c}))); t.append(tr); });
    return h('div',{style:'overflow:auto'},t);
  }
  async function kbUnzip(blob){
    const buf=new Uint8Array(await blob.arrayBuffer()); const dv=new DataView(buf.buffer); let eocd=-1;
    for(let i=buf.length-22;i>=0;i--){ if(dv.getUint32(i,true)===0x06054b50){eocd=i;break;} }
    if(eocd<0) throw new Error('文件不是有效的 Office 文档。');
    let off=dv.getUint32(eocd+16,true); const count=dv.getUint16(eocd+10,true); const files={};
    for(let n=0;n<count;n++){
      if(dv.getUint32(off,true)!==0x02014b50) break;
      const method=dv.getUint16(off+10,true),csize=dv.getUint32(off+20,true),nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true),lho=dv.getUint32(off+42,true);
      const fname=new TextDecoder().decode(buf.slice(off+46,off+46+nlen));
      const lnlen=dv.getUint16(lho+26,true),lelen=dv.getUint16(lho+28,true);
      const data=buf.slice(lho+30+lnlen+lelen,lho+30+lnlen+lelen+csize);
      let out=data;
      if(method===8){ out=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); }
      files[fname]=out; off+=46+nlen+elen+clen;
    }
    return files;
  }
  async function kbOfficePreview(blob,ext,body){
    const files=await kbUnzip(blob); const dec=b=>new TextDecoder().decode(b);
    const xmlDoc=name=>files[name]?new DOMParser().parseFromString(dec(files[name]),'text/xml'):null;
    const texts=node=>[...node.getElementsByTagName('*')].filter(x=>/(^|:)t$/.test(x.tagName)).map(x=>x.textContent).join('');
    const imgMime=n=>/\.png$/i.test(n)?'image/png':/\.jpe?g$/i.test(n)?'image/jpeg':/\.gif$/i.test(n)?'image/gif':'image/webp';
    const addImages=prefix=>{ Object.keys(files).filter(n=>n.startsWith(prefix)&&/\.(png|jpe?g|gif|webp)$/i.test(n)).slice(0,30).forEach(n=>{
      body.append(h('img',{src:URL.createObjectURL(new Blob([files[n]],{type:imgMime(n)})),alt:n,style:'max-width:100%;height:auto;display:block;margin:12px auto;border-radius:10px'})); }); };
    if(ext==='docx'){
      const doc=xmlDoc('word/document.xml'); if(!doc) throw new Error('Word 内容解析失败。');
      [...doc.getElementsByTagName('*')].forEach(node=>{
        if(/(^|:)tbl$/.test(node.tagName)){ const rows=[...node.getElementsByTagName('*')].filter(x=>/(^|:)tr$/.test(x.tagName)).map(tr=>[...tr.getElementsByTagName('*')].filter(x=>/(^|:)tc$/.test(x.tagName)).map(tc=>texts(tc)));
          if(rows.length) body.append(kbTable(rows)); }
      });
      [...doc.getElementsByTagName('*')].filter(x=>/(^|:)p$/.test(x.tagName)&&!x.closest('tbl')).forEach(p=>{ const t=texts(p).trim(); if(t) body.append(h('p',{text:t})); });
      addImages('word/media/'); return;
    }
    if(ext==='xlsx'){
      let shared=[]; const ss=xmlDoc('xl/sharedStrings.xml');
      if(ss) shared=[...ss.getElementsByTagName('*')].filter(x=>/(^|:)si$/.test(x.tagName)).map(si=>texts(si));
      Object.keys(files).filter(n=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort().forEach(name=>{
        body.append(h('h3',{text:'工作表 '+name.split('/').pop().replace('.xml','')}));
        const doc=xmlDoc(name); const rows=[...doc.getElementsByTagName('*')].filter(x=>/(^|:)row$/.test(x.tagName)).slice(0,300).map(row=>
          [...row.getElementsByTagName('*')].filter(x=>/(^|:)c$/.test(x.tagName)).map(c=>{ const v=[...c.getElementsByTagName('*')].find(x=>/(^|:)v$/.test(x.tagName)); const t=c.getAttribute('t');
            return t==='s'&&v?shared[Number(v.textContent)]||'':t==='inlineStr'?texts(c):v?v.textContent:''; }));
        body.append(kbTable(rows));
      });
      addImages('xl/media/'); return;
    }
    Object.keys(files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((x,y)=>x.localeCompare(y,undefined,{numeric:true})).forEach((name,i)=>{
      body.append(h('h3',{text:'第 '+(i+1)+' 页'}));
      const doc=xmlDoc(name); [...doc.getElementsByTagName('*')].filter(x=>/(^|:)p$/.test(x.tagName)).forEach(p=>{const t=texts(p).trim(); if(t) body.append(h('p',{text:t}));});
    });
    addImages('ppt/media/');
  }
  const isSuperAdmin=()=>!!(state.me&&state.me.superAdmin);
  function directDeleteBtn(e,after){
    return h('button',{class:'btn sm danger',type:'button',onclick:async()=>{
      const note=prompt('超级管理员直接删除《'+e.title+'》？\n软删留审计，审核队列诊断面板可恢复。删除原因（可空）','无用知识');
      if(note===null) return;
      if(!confirm('确认直接删除《'+e.title+'》？')) return;
      try{ const r=await api('/api/kb/entries/'+e.id+'/direct-delete',{note}); toast(r.message||'已直接删除'); (after||renderEditor)(); }
      catch(err){ toast('直接删除失败：'+err.message,true); }
    }},'🗑 直接删除（超管）');
  }
  function kbCard(e, opts={}){
    const meta = `${kbBrandLabel(e.brand)} · ${e.category} · ${KB_STATUS[e.status]||e.status} · 提交人 ${e.author} · 提交 ${kbFmtTime(e.createdAt)}（${kbRelTime(e.createdAt)}）`+(e.updatedAt&&e.updatedAt-e.createdAt>60e3?` · 更新 ${kbFmtTime(e.updatedAt)}`:'');
    const card = h('div',{class:'group kb-card'},
      h('div',{class:'gtitle',text:e.title}),
      h('p',{class:'hint',text:meta + (e.fileName?` · 附件 ${e.fileName}`:'')}),
      (opts.review&&e.risk)?h('p',{style:'margin:6px 0;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.6;background:'+(e.risk.level==='high'?'#fdecea;border:1px solid #e5a09a':e.risk.level==='low'?'#fff6e0;border:1px solid #e3cf8f':'#eaf6ec;border:1px solid #a8d5b0')},
        h('b',{text:'AI 预判断：'+e.risk.label}),
        e.risk.reasons&&e.risk.reasons.length?h('span',{text:'　'+e.risk.reasons.map(r=>'【'+r.tag+'】'+r.tip).join('；')}):h('span',{text:'　未命中常规风险规则。'}),
        h('span',{class:'hint',text:e.autoGate?(e.autoGate.ok?'（自动门已通过）':'（未自动入库：'+(e.autoGate.label||e.autoGate.reason)+'）'):'（无风险且过自动门将自动入库）'})):null,
      (opts.review&&e.standardCandidate)?h('p',{style:'margin:6px 0;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.6;background:#fff8e6;border:1px solid #e3c878'},
        h('b',{text:'⭐ 标准件命名候选：'}),
        h('span',{text:e.sensitivity==='secret'?'机密级不进集团标准件库（红线），通过后只普通入库。':(state.me&&state.me.admin?'管理员通过时可同步进集团标准件库，调用权重最高；同名旧版将自动退出。':'同步到集团标准件库仅管理员可以；审核员通过后只普通入库，请管理员再同步。')})):null,
      (opts.review&&e.dupHints&&e.dupHints.length)?h('p',{style:'margin:6px 0;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.6;background:#eef2fb;border:1px solid #b9c6e8'},
        h('b',{text:'♻ 重复/更新提示：'}),
        h('span',{text:e.dupHints.map(d=>`《${d.title}》（${KB_STATUS[d.status]||d.status}，${d.author}，${kbFmtTime(d.createdAt)}）— ${d.relation}`).join('；')})):null,
      h('p',{class:'hint',text:'核心信息（Markdown+元数据保存，省空间供 AI 调用；原件只预览不下载）：'+((e.coreInfo&&e.coreInfo.core)||e.summary||e.excerpt||'')}),
      h('p',{class:'kb-excerpt',style:'white-space:pre-wrap',text:(opts.full&&e.body)?e.body:(e.summary||e.excerpt)}),
      (e.tags&&e.tags.length)?h('p',{class:'kb-tags'},e.tags.map(t=>h('span',{class:'kb-chip',text:t}))):null,
      e.reviewNote?h('p',{class:'kb-note',text:'退回意见：'+e.reviewNote}):null,
      e.deletePending?h('p',{class:'kb-note',text:'🛑 删除申请待超级管理员审批：申请人 '+(e.deleteRequest.requestedBy||'')+'；批准前条目冻结，驳回恢复。桌面文件夹删除不会减少后台知识。'}):null);
    const row = h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;margin-top:8px'});
    let stdCb=null;
    if(opts.review && state.me&&state.me.admin && e.sensitivity!=='secret'){
      stdCb=h('input',{type:'checkbox',style:'width:20px;height:20px;cursor:pointer'});
      stdCb.checked=!!e.standardCandidate;
      row.append(h('label',{style:'display:inline-flex;gap:6px;align-items:center;padding:6px 10px;border:1px solid #e3c878;border-radius:10px;background:#fffaf0;cursor:pointer;font-size:13px'},
        stdCb,'通过时同步到集团标准件库'));
    }
    if(opts.mine){
      row.append(h('button',{class:'btn sm',type:'button',onclick:()=>{ kbState.editing=e; state.cur='__kb_feed'; renderSide(); renderEditor(); }},'修改'));
      if(!e.deletePending) row.append(h('button',{class:'btn sm danger',type:'button',onclick:async()=>{
        const note=prompt('申请删除这条知识？须超级管理员批准后才彻底删除；驳回将恢复。删除原因（可空）',''); if(note===null) return;
        try{ const r=await api('/api/kb/entries/'+e.id,{note},'DELETE'); toast(r.message||'删除申请已提交'); renderEditor(); }catch(err){ toast('删除申请失败：'+err.message,true); }
      }},'申请删除'));
    }
    if(isSuperAdmin()&&!e.deleted) row.append(directDeleteBtn(e));
    if(e.fileName&&(opts.review||opts.mine)) row.append(h('button',{class:'btn sm',type:'button',onclick:()=>kbPreviewFile(e)},'👁 预览原件'));
    if(opts.review){
      row.append(h('button',{class:'btn primary sm',type:'button',onclick:async()=>{
        if(e.risk&&e.risk.level==='high'&&!confirm('AI 预判断为「重要需关注」：'+(e.risk.reasons||[]).map(r=>r.tag).join('、')+'。确认已核对并通过入库？')) return;
        const high=e.risk&&e.risk.level==='high';
        try{ const r=await api('/api/kb/review',{id:e.id,action:'approve',confirmHigh:!!high,syncStandard:!!(stdCb&&stdCb.checked)}); toast(r.standardSynced?'已入库并同步集团标准件库，最高权重调用':'已入库，AI 可调用'); renderEditor(); }
        catch(err){ if(err.data&&err.data.error==='high_risk_confirm'&&confirm('含重要需关注条目，确认已核对并通过入库？')){
            try{ const r=await api('/api/kb/review',{id:e.id,action:'approve',confirmHigh:true,syncStandard:!!(stdCb&&stdCb.checked)}); toast(r.standardSynced?'已入库并同步集团标准件库':'已入库，AI 可调用'); renderEditor(); return; }catch(e2){ toast('审核失败：'+e2.message,true); return; } }
          toast('审核失败：'+err.message,true); }
      }},'通过入库'));
      row.append(h('button',{class:'btn sm danger',type:'button',onclick:async()=>{
        const note=prompt('退回意见（作者会看到）','请补充细节后重提'); if(note===null) return;
        try{ await api('/api/kb/review',{id:e.id,action:'reject',note}); toast('已退回修改'); renderEditor(); }catch(err){ toast('退回失败：'+err.message,true); }
      }},'退回修改'));
      row.append(h('button',{class:'btn sm danger',type:'button',onclick:async()=>{
        if(!confirm('不通过并申请删除这条？须超级管理员批准后才彻底删除，驳回将恢复待审。')) return;
        try{ await api('/api/kb/review',{id:e.id,action:'delete'}); toast('删除申请已提交，待超级管理员审批'); renderEditor(); }catch(err){ toast('删除申请失败：'+err.message,true); }
      }},'不通过·申请删除'));
    }
    if(row.children.length) card.append(row);
    return card;
  }
  async function renderKbDashboard(box){
    const hr=new Date().getHours();
    const greet=hr<6?'夜深了':hr<12?'上午好':hr<14?'中午好':hr<18?'下午好':'晚上好';
    const myName=(state.me&&(state.me.name||state.me.username))||'';
    const canReview=!!(state.me&&(state.me.admin||(state.me.permissions||[]).includes('review')));
    const go=(cur)=>()=>{ state.cur=cur; renderSide(); renderEditor(); };
    let d; try{ d=await api('/api/kb/dashboard'); }catch(e){ box.append(h('p',{text:'载入失败：'+e.message})); return; }
    const todo=[];
    if(d.todo.rejected) todo.push('退回待改 <b>'+d.todo.rejected+' 条</b>');
    if(canReview&&d.todo.reviewQueue) todo.push('待审核 <b>'+d.todo.reviewQueue+' 条</b>');
    const todoEl=h('div',{class:'todo'});
    todoEl.innerHTML=todo.length?('需要你处理：'+todo.join(' · ')):'今天没有待办。把经验投喂进来，或者去索引里查点什么。';
    const hero=h('div',{class:'dash-hero'},
      h('div',{class:'kick',text:'工作台 · 四季游 AI 知识库'}),
      h('h2',{text:greet+'，'+myName}),
      todoEl,
      h('div',{class:'cta-row'},
        h('button',{class:'btn primary',type:'button',onclick:go('__kb_feed')},'＋ 投喂知识'),
        canReview?h('button',{class:'btn',type:'button',onclick:go('__kb_review')},'审核队列'+(d.todo.reviewQueue?'（'+d.todo.reviewQueue+'）':'')):null,
        h('button',{class:'btn',type:'button',onclick:go('__kb_search')},'知识索引'),
        h('button',{class:'btn',type:'button',onclick:go('__kb_guide')},'使用教程')));
    box.append(hero);
    const statB=(n,t,gold)=>h('div',{class:'stat'+(gold?' gold':'')},h('div',{class:'n'},String(n)),h('div',{class:'t',text:t}));
    box.append(h('div',{class:'stat-strip big'},
      canReview?statB(d.todo.reviewQueue||0,'待审核 · 队列',1):statB(d.mine.pending||0,'我的 · 待审核',1),
      statB(d.mine.approved||0,'我的 · 已入库'),
      statB(d.mine.citeTotal||0,'我的知识 · 被引用（次）'),
      statB(d.todo.rejected||0,'退回待改 · 我的')));
    const tile=(ic,tt,ds,fn)=>h('button',{class:'qa-tile',type:'button',onclick:fn},
      h('span',{class:'ic',text:ic}),h('span',{},h('div',{class:'tt',text:tt}),h('div',{class:'ds',text:ds})));
    box.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'快捷入口'}),
      h('div',{class:'qa-grid'},
        tile('＋','投喂知识','文件拖进来就行，AI 帮你整理入库',go('__kb_feed')),
        tile('⌕','知识索引','查价格、集合点、标准件，先查齐再动手',go('__kb_search')),
        tile('📖','使用教程','三步装好 WorkBuddy 连接',go('__kb_guide')),
        tile('🏆','投喂统计','看看谁贡献最多',go('__kb_contributors')))));
    const cols=h('div',{class:'dash-cols'}); box.append(cols);
    const rankBox=h('div',{class:'group'},h('div',{class:'gtitle',text:'贡献榜'}));
    if(d.ranking&&d.ranking.length){ d.ranking.slice(0,5).forEach((r,i)=>rankBox.append(h('div',{class:'rank-row'},
      h('div',{class:'rk',text:String(i+1)}),
      h('div',{class:'r-main'},h('div',{class:'r-name',text:r.author}),h('div',{class:'r-meta',text:'入库 '+r.n+' 条 · 被引用 '+(r.cites||0)+' 次'}))))); }
    else rankBox.append(h('p',{class:'hint',text:'暂无数据。'}));
    cols.append(rankBox);
    if(canReview){
      const gapBox=h('div',{class:'group'},h('div',{class:'gtitle',text:'最近缺口 · 员工在问、库里还没有'}),h('p',{class:'hint',text:'载入中…'}));
      cols.append(gapBox);
      api('/api/kb/qa').then(r=>{
        gapBox.innerHTML=''; gapBox.append(h('div',{class:'gtitle',text:'最近缺口 · 员工在问、库里还没有'}));
        const gaps=(r&&r.gaps)||[];
        if(!gaps.length){ gapBox.append(h('p',{class:'hint',text:'暂无缺口。员工问到库里没有的，会自动出现在这里，次数越多越优先补。'})); return; }
        gaps.slice(0,6).forEach(g=>{ gapBox.append(h('div',{class:'gap-row'},
          h('div',{class:'g-main'},h('div',{class:'g-title',text:g.topic||''}),
            h('div',{class:'g-meta',text:(g.brandLabel||g.brand||'')+' · '+(g.category||'')+' · '+(g.userCount||0)+' 人问过 · 最近 '+new Date(g.lastAt).toLocaleDateString()})),
          h('span',{class:'g-count'},String(g.count||0),h('small',{text:' 次'})))); });
        gapBox.append(h('p',{class:'hint',text:'补齐对应知识或标准件后，缺口自动消榜。'}));
      }).catch(()=>{ gapBox.remove(); });
    }
    if(d.recent.length) box.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'我最近投喂的'}),
      d.recent.slice(0,3).map(e=>kbCard(e,{mine:true}))));
  }

  /* 投喂人汇总（Eric 20261228）：员工看自己，管理员看全员/部门/品牌，鼓励投喂。 */
  function renderKbGuide(box){
    box.append(h('div',{class:'ed-top'},h('h2',{text:'使用教程'}),
      h('span',{class:'hint',text:'装好只要三步。其它说明都折叠在最下面，装不上再点开细看。'})));
    const cardStyle='border:1px solid #e3d9c2;border-radius:14px;padding:16px 18px;margin:0 0 12px;background:#fffdf7';
    const step=(num,title,desc)=>h('div',{style:cardStyle},
      h('div',{style:'font-weight:700;font-size:16px;margin-bottom:6px',text:'第 '+num+' 步 · '+title}),
      h('div',{class:'hint',style:'line-height:1.7',text:desc}));
    box.append(step('1','登录后台，改好密码','你已经登录进来了，这一步就已经完成了 ✓。第一次登录时系统会要求你先改密码，按提示改好即可。你的账号就是姓名拼音（如 zhangsan），后面安装时也要填它。'));
    const s2=step('2','下载安装包，装好','先在下面生成你的专属令牌（只绑你本人，生成后立刻复制好）；再按你的电脑下载对应的包，解压后双击安装：Windows 双击「安装知识库.bat」，Mac 双击「Mac双击安装.command」。安装窗口里填姓名拼音、粘贴令牌、点确定；最后黑窗口出现「配置回读验证 OK」「MCP 握手验证 OK」两句，就是装好了。装过旧版的会自动更新，不用重填。');
    const tokBody=h('div',{class:'hint',text:'令牌状态加载中…'});
    s2.append(h('div',{style:'margin:12px 0 4px;font-weight:700',text:'我的令牌（安装时粘贴，只绑你本人）'}), tokBody);
    const dlRow=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px'});
    dlRow.append(h('a',{class:'btn primary',href:'/api/kb-guide/package-win',target:'_blank',rel:'noopener',text:'⬇ Windows 版安装包'}));
    dlRow.append(h('a',{class:'btn primary',href:'/api/kb-guide/package-mac',target:'_blank',rel:'noopener',text:'⬇ Mac 版安装包'}));
    s2.append(dlRow);
    box.append(s2);
    const showToken=(plain)=>{
      tokBody.textContent='';
      const inp=h('input',{readonly:'',value:plain,style:'width:100%;max-width:520px;padding:9px 11px;border:1px solid #d8c9a8;border-radius:10px;font-family:monospace'});
      const cp=h('button',{class:'btn sm primary',type:'button',onclick:async()=>{ try{ await navigator.clipboard.writeText(plain); toast('已复制，去安装程序里粘贴'); }catch(_){ inp.select(); try{document.execCommand('copy');}catch(__){} toast('已复制，去安装程序里粘贴'); } }},'复制令牌');
      tokBody.append(h('div',{style:'color:#b3261e;font-weight:700;margin-bottom:8px',text:'⚠ 只显示这一次：现在就复制，粘贴到安装程序里。关掉或刷新页面就再也看不到；丢了只能重新生成（旧的立即失效）。'}),
        h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center'},inp,cp));
    };
    const loadTok=async()=>{
      let r; try{ r=await api('/api/kb-guide/my-token'); }catch(e){ tokBody.textContent='令牌状态载入失败：'+e.message; return; }
      tokBody.textContent='';
      const st=!r.has?'尚未生成':(r.status==='bound'?('已绑定（最近使用：'+new Date(r.lastUsedAt).toLocaleString('zh-CN')+'）'):('未使用（已生成，等装好并在 WorkBuddy 里启用后会变「已绑定」）'));
      const btn=h('button',{class:'btn sm primary',type:'button',onclick:async()=>{
        if(r.has&&!confirm('重新生成会让旧令牌立即失效：已经装好的电脑要重新填新令牌。确定重新生成？'))return;
        btn.disabled=true;
        try{ const g=await api('/api/kb-guide/my-token',{}); showToken(g.token); toast('新令牌已生成，旧的已失效'); }
        catch(e){ toast('生成失败：'+e.message,true); btn.disabled=false; }
      }}, r.has?'重新生成令牌':'生成我的令牌');
      tokBody.append(h('div',{style:'margin-bottom:10px',text:'当前状态：'+st+(r.has?'。令牌明文只在生成时显示一次；安装时还没填过，就点「重新生成」拿一枚新的。':'。点按钮生成，再复制到安装程序里粘贴，不用等管理员分发。')}), btn);
    };
    loadTok();
    box.append(step('3','去 WorkBuddy 里启用','还没装 WorkBuddy 的先装上它（细看版教程里有说明），再回到这一步。完全退出 WorkBuddy 再重新打开 → 打开「连接器 / MCP 服务管理」→ 找到「4strip-kb」→ 点「信任 / 启用」，看到绿点就完成了。再把全局指令粘到 WorkBuddy 的设置里（详细安装教程里有全文，复制粘贴一次即可），新开一个对话问一句「知识库状态」，能答上来就全通了。'));
    const det=h('details',{style:'border:1px dashed #d8c9a8;border-radius:14px;padding:12px 18px;background:#fffef9'});
    det.append(h('summary',{style:'cursor:pointer;font-weight:700',text:'细看：详细教程（装不上、或想了解更多时再点开）'}));
    const links=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px'});
    links.append(h('a',{class:'btn',href:'/api/kb-guide/install',target:'_blank',rel:'noopener',text:'打开安装教程（图文版）'}));
    links.append(h('a',{class:'btn',href:'/api/kb-guide/usage',target:'_blank',rel:'noopener',text:'打开使用说明'}));
    det.append(links);
    det.append(h('div',{class:'hint',style:'margin-top:8px',text:'安装教程里有每一步的截图和常见坑对照表；使用说明讲装好之后日常怎么用：放文件、问问题、做交付前先查齐标准件。'}));
    box.append(det);
    box.append(h('div',{class:'hint',style:'margin-top:10px',text:'提示：下载与教程仅登录后台后可用，链接请勿外发。工具包版本 v0.7.0（2027-01-02）。'}));
  }
  async function renderKbContributors(box){
    const isAdmin=!!(state.me&&state.me.admin);
    box.append(h('div',{class:'ed-top'},h('h2',{text:'投喂统计'}),
      h('span',{class:'hint',text:isAdmin?'参与考核员工投喂汇总：提交、入库、待审、退回、引用、问答沉淀；零投喂也列出，方便提醒鼓励；超级管理员不参与考核、不列入。':'你的投喂成绩：提交、入库、待审、退回、引用、问答沉淀。'})));
    const rangeSel=h('select',{style:'padding:8px;border:1px solid #d8c9a8;border-radius:10px'},
      [['7d','近7天'],['30d','近30天'],['90d','近90天'],['year','今年'],['all','全部']].map(([v,t])=>h('option',{value:v,text:t})));
    rangeSel.value='30d';
    const deptSel=h('select',{style:'padding:8px;border:1px solid #d8c9a8;border-radius:10px'},h('option',{value:'',text:'全部部门'}));
    const brandSel=h('select',{style:'padding:8px;border:1px solid #d8c9a8;border-radius:10px'},
      h('option',{value:'',text:'全部品牌'}),[...BRAND_ORDER,'all'].map(b=>h('option',{value:b,text:kbBrandLabel(b)})));
    const out=h('div',{});
    const bar=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px'},rangeSel,isAdmin?deptSel:null,brandSel,
      h('button',{class:'btn sm primary',type:'button',onclick:()=>load()},'查询'));
    box.append(bar,out);
    const table=(heads,rows)=>h('div',{style:'overflow-x:auto'},h('table',{style:'width:100%;border-collapse:collapse;min-width:760px;font-size:14px'},
      h('thead',{},h('tr',{},heads.map(x=>h('th',{style:'text-align:left;padding:8px;border-bottom:2px solid #d8c9a8;white-space:nowrap',text:x})))),
      h('tbody',{},rows.length?rows:[h('tr',{},h('td',{colspan:String(heads.length),style:'padding:12px',text:'暂无数据'}))])));
    const td=(v,strong)=>h('td',{style:'padding:8px;border-bottom:1px solid #eee3cb;white-space:nowrap'+(strong?';font-weight:700':'')},String(v==null?'':v));
    async function load(){
      out.innerHTML=''; out.append(h('p',{class:'hint',text:'统计中…'}));
      const q=new URLSearchParams({range:rangeSel.value,brand:brandSel.value});
      if(isAdmin&&deptSel.value)q.set('dept',deptSel.value);
      let r; try{ r=await api('/api/kb/contributors?'+q.toString()); }
      catch(e){ out.innerHTML=''; out.append(h('p',{text:'载入失败：'+e.message})); return; }
      if(isAdmin&&deptSel.options.length<=1){ (r.departmentsAvailable||[]).forEach(d=>deptSel.append(h('option',{value:d,text:d}))); }
      const t=r.totals||{}; out.innerHTML='';
      out.append(h('div',{class:'group'},h('div',{class:'gtitle',text:isAdmin?'汇总':'我的成绩'}),
        h('p',{style:'font-size:16px;line-height:1.9',text:`${isAdmin?`参与 ${t.active||0}/${t.people||0} 人 · `:''}提交 ${t.submitted||0} · 入库 ${t.approved||0}（自动 ${t.autoApproved||0}/人工 ${t.manualApproved||0}）· 待审 ${t.pending||0} · 退回 ${t.rejected||0} · 被引用 ${t.cites||0} 次 · 问答入库 ${t.qaApproved||0}/${t.qaSubmitted||0} · output入库 ${t.outputApproved||0}/${t.outputSubmitted||0} · ⭐标准件入库 ${t.standardApproved||0}（标准件库共 ${(r.standardLib||{}).total||0} 条 · 候选待审 ${(r.standardLib||{}).pendingCandidates||0} · 标准件被引用 ${(r.standardLib||{}).cites||0} 次 · 过期 ${(r.standardLib||{}).expired||0} · 临期 ${(r.standardLib||{}).expiringSoon||0} · 疑似冲突 ${(r.standardLib||{}).conflicts||0}）`}),
        h('p',{class:'hint',text:(r.note||'')+' 贡献分=入库×10+引用×2+问答/output入库×5+待审×2，仅用于鼓励排行；考核看下方90天271表。'})));
      const rows=(r.rows||[]).map(x=>h('tr',{},
        td(x.rank<=3?['🥇','🥈','🥉'][x.rank-1]+' '+x.rank:x.rank,true),
        td(`${x.name}（${x.username}）`,true),td(x.dept||''),td(x.role||''),
        td(x.submitted),td(x.approved,true),td(x.pending),td(x.rejected),td(x.cites,true),
        td(`${x.qaApproved}/${x.qaSubmitted}`),td(`${x.outputApproved||0}/${x.outputSubmitted||0}`),
        td(x.approvalRate==null?'—':x.approvalRate+'%'),td(x.score,true),
        td((x.brandList||[]).map(b=>b.label+' '+b.n).join('、')||'—'),
        td(x.lastAt?new Date(x.lastAt).toLocaleDateString():'尚未投喂')));
      out.append(h('div',{class:'group'},h('div',{class:'gtitle',text:isAdmin?'投喂人排行':'我的明细'}),
        table(['名次','投喂人','部门','岗位','提交','入库','待审','退回','引用','问答入库/提交','output入库/提交','通过率','贡献分','品牌分布','最近投喂'],rows)));
      const rev=r.reviewers||{rows:[],totals:{}};
      if((rev.rows||[]).length){
        out.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'审批人统计（有效审批=审后仍入库）'}),
          h('p',{class:'hint',text:`本期审核 ${rev.totals.reviewed||0} · 有效审批 ${rev.totals.effectiveApproved||0} · 退回 ${rev.totals.rejected||0} · 不通过删除 ${rev.totals.deleted||0} · 其中系统自动 ${rev.totals.autoApproved||0}`}),
          table(['审批人','部门','审核总数','有效审批','人工通过','自动通过','退回','不通过删除','有效率','平均审核时长','最近审核'],
            rev.rows.map(x=>h('tr',{},td(`${x.name}（${x.username}）`,true),td(x.dept||''),td(x.reviewed),td(x.effectiveApproved,true),
              td(x.manualApproved),td(x.autoApproved),td(x.rejected),td(x.deleted),
              td(x.effectiveRate==null?'—':x.effectiveRate+'%'),td(x.avgHours==null?'—':x.avgHours+' 小时'),
              td(x.lastAt?new Date(x.lastAt).toLocaleDateString():'—'))))));
      }
      const as=r.assessment||{rows:[],quota:{},actual:{}};
      if((as.rows||[]).length){
        out.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'3个月考核 · 271分层（近90天）'}),
          h('p',{class:'hint',text:`${as.rubric||''} 配额 优秀${as.quota.excellent||0}/一般${as.quota.general||0}/待改进${as.quota.poor||0}，实际 优秀${as.actual.excellent||0}/一般${as.actual.general||0}/待改进${as.actual.poor||0}（共${as.people||0}人，不含eric及超级管理员周祥、孙华强）。`}),
          table(['名次','员工','部门','总分','分层','入库量30','质量20','引用价值25','持续15','沉淀10','入库','退回','引用','活跃周'],
            as.rows.map(x=>h('tr',{},td(x.rank,true),td(`${x.name}（${x.username}）`,true),td(x.dept||''),td(x.total,true),
              td(x.tier==='优秀'?'🌟 优秀':x.tier==='待改进'?'⚠️ 待改进':'一般',true),
              td(x.parts.qty),td(x.parts.quality),td(x.parts.value),td(x.parts.steady),td(x.parts.deposit),
              td(x.approved),td(x.rejected),td(x.cites),td(x.activeWeeks))))));
      }
      if(isAdmin&&(r.departments||[]).length){
        out.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'部门汇总'}),
          table(['部门','参与/人数','提交','入库','待审','退回','引用','问答入库'],
            r.departments.map(g=>h('tr',{},td(g.label,true),td(`${g.active}/${g.people}`),td(g.submitted),td(g.approved,true),td(g.pending),td(g.rejected),td(g.cites),td(g.qaApproved))))));
      }
      if((r.brands||[]).length){
        out.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'品牌汇总'}),
          table(['品牌','投喂人数','提交','入库','待审','退回','引用','问答入库'],
            r.brands.map(g=>h('tr',{},td(g.label,true),td(g.active),td(g.submitted),td(g.approved,true),td(g.pending),td(g.rejected),td(g.cites),td(g.qaApproved))))));
      }
      if(isAdmin&&(r.inactive||[]).length){
        out.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'本期尚未投喂（提醒鼓励）'}),
          h('p',{class:'hint',text:r.inactive.map(x=>`${x.name}（${x.dept}）`).join('、')})));
      }
    }
    load();
  }

  /* 文件文字提取（浏览器端零依赖）：txt/md/csv 直接读；docx/xlsx/pptx 解 zip 抽 XML 文字；pdf 抽文本流；图片靠文件名+可选补充 */
  async function kbExtractText(f){
    const name=f.name||'';
    try{
      if(/\.svg$/i.test(name)){ const t=await f.text(); const words=[...t.matchAll(/<(?:title|desc|text)[^>]*>([^<]+)</gi)].map(m=>m[1].trim()).filter(Boolean);
        return ('SVG图片（原件安全清洗后归档预览）'+(words.length?'\n图内文字：'+words.join(' / '):'')).slice(0,120000); }
      if(/\.(html|htm)$/i.test(name)) return (await f.text()).replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,120000);
      if(/\.(txt|md|markdown|csv|tsv|json|jsonl|xml|yaml|yml|toml|ini|cfg|log|css|js|ts|jsx|tsx|py|java|c|h|cpp|cs|go|rs|php|rb|sql|vue|drawio)$/i.test(name)||(f.type||'').startsWith('text/')) return (await f.text()).slice(0,120000);
      if(/\.zip$/i.test(name)){ const buf=new Uint8Array(await f.arrayBuffer()); const dv=new DataView(buf.buffer); let eocd=-1;
        for(let i=buf.length-22;i>=0;i--){ if(dv.getUint32(i,true)===0x06054b50){eocd=i;break;} }
        if(eocd>=0){ let off=dv.getUint32(eocd+16,true); const count=Math.min(dv.getUint16(eocd+10,true),500); const names=[];
          for(let n=0;n<count;n++){ if(dv.getUint32(off,true)!==0x02014b50) break; const nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true);
            names.push('- '+new TextDecoder().decode(buf.slice(off+46,off+46+nlen))); off+=46+nlen+elen+clen; }
          return ('压缩包清单（只索引清单，不解压、不执行）：\n'+names.join('\n')).slice(0,120000); } }
      if(/\.(docx|xlsx|pptx|odt|ods|odp|epub)$/i.test(name)){
        const buf=new Uint8Array(await f.arrayBuffer());
        const dv=new DataView(buf.buffer); let eocd=-1;
        for(let i=buf.length-22;i>=0;i--){ if(dv.getUint32(i,true)===0x06054b50){ eocd=i; break; } }
        if(eocd<0) return '';
        let off=dv.getUint32(eocd+16,true); const count=dv.getUint16(eocd+10,true); const parts=[];
        for(let n=0;n<count;n++){
          if(dv.getUint32(off,true)!==0x02014b50) break;
          const method=dv.getUint16(off+10,true), csize=dv.getUint32(off+20,true);
          const nlen=dv.getUint16(off+28,true), elen=dv.getUint16(off+30,true), clen=dv.getUint16(off+32,true);
          const lho=dv.getUint32(off+42,true);
          const fname=new TextDecoder().decode(buf.slice(off+46,off+46+nlen));
          if(/(document|sharedStrings|sheet\d+|slide\d+|content)\.xml$|\.(xhtml|html)$/.test(fname)&&csize<8*1024*1024){
            const lnlen=dv.getUint16(lho+26,true), lelen=dv.getUint16(lho+28,true);
            const data=buf.slice(lho+30+lnlen+lelen,lho+30+lnlen+lelen+csize);
            let xml='';
            if(method===0) xml=new TextDecoder().decode(data);
            else if(method===8&&window.DecompressionStream){
              const ds=new DecompressionStream('deflate-raw');
              xml=await new Response(new Blob([data]).stream().pipeThrough(ds)).text();
            }
            if(xml) parts.push(xml.replace(/<[^>]+>/g,' ').replace(/\s+/g,' '));
          }
          off+=46+nlen+elen+clen;
        }
        return parts.join('\n').slice(0,120000);
      }
      if(/\.pdf$/i.test(name)){
        const raw=await f.text();
        const strs=[...raw.matchAll(/\(([^()\\]{2,120})\)\s*Tj/g)].map(m=>m[1]);
        return strs.join(' ').slice(0,60000);
      }
    }catch(_){}
    return '';
  }
  function renderKbFeed(box){
    const ed=kbState.editing;
    box.append(h('div',{class:'ed-top'},h('h2',{text:ed?'修改这条知识':'投喂知识'}),
      h('span',{class:'hint',text:'拖进来就行——标题、分类、标签 AI 自动整理，你看一眼右侧概况，点确认。'})));
    const items=[]; // {fileName,fileData,text,sug}
    const confirmBox=h('div',{class:'group kb-confirm'});
    const submitBtn=h('button',{class:'btn primary kb-cta',type:'button',disabled:true,text:'确认提交'});
    const renderConfirm=()=>{
      confirmBox.innerHTML='';
      confirmBox.append(h('div',{class:'gtitle',text:'AI 已整理 · 请确认概况'}));
      if(!items.length){
        confirmBox.append(h('p',{class:'hint',text:'把文件拖到左边，或粘贴一段文字，这里会自动出现整理好的概况：标题、归到哪个品牌、什么类型、标签和摘要。没问题点下面确认，就进审核队列。'}));
        submitBtn.disabled=true; submitBtn.textContent='确认提交'; return;
      }
      items.forEach((it,idx)=>{
        const sg=it.sug||{};
        const brandSel=h('select',{class:'kb-mini-sel','aria-label':'品牌'},
          [...BRAND_ORDER,'all'].map(b=>h('option',{value:b,text:kbBrandLabel(b)})));
        brandSel.value=sg.brand||'all';
        const catSel=h('select',{class:'kb-mini-sel','aria-label':'类型'},
          KB_CATS.map(c=>h('option',{value:c,text:c})));
        catSel.value=sg.category||'产品知识';
        brandSel.addEventListener('change',()=>{ it.sug.brand=brandSel.value; });
        catSel.addEventListener('change',()=>{ it.sug.category=catSel.value; });
        confirmBox.append(h('div',{class:'kb-confirm-card'},
          h('div',{class:'kb-confirm-title',text:sg.title||it.fileName||'粘贴内容'}),
          it.fileName?h('p',{class:'hint',text:'文件：'+it.fileName}):null,
          h('p',{class:'kb-confirm-sum',text:sg.summary||'（附件内容，摘要待审核时补看）'}),
          (sg.tags&&sg.tags.length)?h('p',{class:'kb-tags'},sg.tags.map(t=>h('span',{class:'kb-chip',text:t}))):null,
          h('div',{class:'kb-confirm-row'},h('span',{class:'hint',text:'归类（不对可改）：'}),brandSel,catSel,
            h('button',{class:'btn sm danger',type:'button',onclick:()=>{items.splice(idx,1);renderConfirm();}},'移除'))));
      });
      submitBtn.disabled=false;
      submitBtn.textContent=ed?'确认保存，重新提交审核':`确认提交 ${items.length} 条，进审核队列`;
    };
    const analyze=async()=>{
      if(!items.length){ renderConfirm(); return; }
      confirmBox.innerHTML=''; confirmBox.append(h('p',{class:'hint',text:'AI 正在整理分类和摘要…'}));
      try{
        const r=await api('/api/kb/analyze',{items:items.map(it=>({fileName:it.fileName||'',text:(it.text||'').slice(0,20000)}))});
        items.forEach((it,i)=>{ it.sug=r.suggestions[i]||{}; });
      }catch(_){ items.forEach(it=>{ it.sug=it.sug||{brand:'all',category:'产品知识',tags:[],title:it.fileName||'粘贴内容',summary:(it.text||'').slice(0,140)}; }); }
      renderConfirm();
    };
    const kbCompressImage=async(f)=>{
      try{
        const bmp=await createImageBitmap(f);
        const scale=Math.min(1,1600/Math.max(bmp.width,bmp.height));
        if(scale>=1&&f.size<=800*1024) return f;
        const cv=document.createElement('canvas');
        cv.width=Math.round(bmp.width*scale); cv.height=Math.round(bmp.height*scale);
        cv.getContext('2d').drawImage(bmp,0,0,cv.width,cv.height);
        const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',0.82));
        if(!blob) return f;
        return new File([blob],f.name.replace(/\.[^.]+$/,'')+'.jpg',{type:'image/jpeg'});
      }catch(_){ return f; }
    };
    const addFiles=async(files)=>{
      let list=[...files];
      const videos=list.filter(f=>/^video\//.test(f.type)||/\.(mp4|mov|avi|mkv|webm|wmv|flv|m4v)$/i.test(f.name));
      if(videos.length){ toast('视频不收（空间有限）：请截关键画面成图片，或把要点写成文字。已跳过 '+videos.length+' 个视频',true); list=list.filter(f=>!videos.includes(f)); }
      const room=10-items.length;
      if(room<=0){ toast('单次最多 10 个，先确认提交这一批，再投下一批',true); return; }
      if(list.length>room){ toast(`单次最多 10 个，只收前 ${room} 个，其余分下一批`,true); list=list.slice(0,room); }
      let total=items.reduce((a,it)=>a+(it.size||0),0);
      for(let f of list){
        if(/^image\//.test(f.type)&&!/\.svg$/i.test(f.name)) f=await kbCompressImage(f);
        if(f.size>10*1024*1024){ toast(f.name+' 超过单个 10MB 上限，已跳过',true); continue; }
        if(total+f.size>50*1024*1024){ toast('单次总容量上限 50MB，'+f.name+' 已跳过，请分批',true); continue; }
        total+=f.size;
        const text=await kbExtractText(f);
        const fileData=await new Promise(res=>{ const rd=new FileReader(); rd.onload=()=>res(rd.result); rd.onerror=()=>res(''); rd.readAsDataURL(f); });
        items.push({fileName:f.name,fileData,text,size:f.size});
      }
      if(list.length) analyze();
    };
    const drop=h('div',{class:'kb-drop kb-drop-big',tabindex:'0'},
      h('div',{class:'kb-drop-icon',text:'⬇'}),
      h('div',{class:'kb-drop-main',text:'把文件拖到这里，或点这里选择'}),
      h('div',{class:'kb-drop-sub',text:'文档 / 表格 / 演示 / 图片含SVG / 文本代码 / 压缩包 / 音频 · 一次最多 10 个、总计 ≤50MB · 视频与可执行文件不收'}));
    const fileInput=h('input',{type:'file',hidden:true,multiple:true,
      accept:'.docx,.xlsx,.pptx,.pdf,.rtf,.odt,.ods,.odp,.epub,.csv,.tsv,.txt,.md,.json,.xml,.yaml,.yml,.html,.css,.js,.ts,.py,.log,.png,.jpg,.jpeg,.webp,.gif,.svg,.bmp,.ico,.avif,.tif,.tiff,.heic,.zip,.rar,.7z,.tar,.gz,.mp3,.wav,.m4a,.ogg,.flac'});
    drop.addEventListener('click',()=>fileInput.click());
    drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('over');});
    drop.addEventListener('dragleave',()=>drop.classList.remove('over'));
    drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');addFiles(e.dataTransfer.files);});
    fileInput.addEventListener('change',()=>{ addFiles(fileInput.files); fileInput.value=''; });
    const paste=h('textarea',{class:'kb-paste',rows:4,placeholder:'或者直接粘贴一段文字 / 图片到这里（Ctrl+V），粘贴完自动整理'});
    paste.addEventListener('paste',e=>{
      const files=[...(e.clipboardData?e.clipboardData.files:[])];
      if(files.length){ e.preventDefault(); addFiles(files); return; }
      setTimeout(()=>{ const t=paste.value.trim(); if(t){ items.push({fileName:'',fileData:'',text:t}); paste.value=''; analyze(); } },30);
    });
    submitBtn.addEventListener('click',async()=>{
      if(!items.length) return;
      submitBtn.disabled=true; submitBtn.textContent='提交中…';
      try{
        if(ed){
          const it=items[0];
          await api('/api/kb/entries/'+ed.id,{title:it.sug.title,body:it.text||ed.body,brand:it.sug.brand,category:it.sug.category,tags:it.sug.tags});
          kbState.editing=null; toast('已保存，等待重新审核');
        }else{
          const r=await api('/api/kb/entries',{items:items.map(it=>({fileName:it.fileName,fileData:it.fileData,
            body:it.text,title:it.sug.title,brand:it.sug.brand,category:it.sug.category,tags:it.sug.tags,summary:it.sug.summary}))});
          toast(`已提交 ${r.entries.length} 条，等待审核入库`);
        }
        state.cur='__kb_dashboard'; renderSide(); renderEditor();
      }catch(e){ submitBtn.disabled=false; renderConfirm(); toast('提交失败：'+(e.data&&e.data.message||e.message),true); }
    });
    if(ed){ items.push({fileName:ed.fileName||'',fileData:'',text:ed.body||ed.excerpt||'',
      sug:{title:ed.title,brand:ed.brand,category:ed.category,tags:ed.tags||[],summary:ed.summary||ed.excerpt||''}}); }
    box.append(h('div',{class:'kb-feed-grid'},
      h('div',{class:'kb-feed-left'},drop,fileInput,paste,
        h('p',{class:'hint',text:'不用填任何表格。原件只归档不外发（只进不出），审核通过后 AI 才能调用。'})),
      h('div',{class:'kb-feed-right'},confirmBox,
        h('div',{style:'display:flex;gap:8px'},submitBtn,
          ed?h('button',{class:'btn',type:'button',onclick:()=>{kbState.editing=null;state.cur='__kb_dashboard';renderSide();renderEditor();}},'取消'):null))));
    renderConfirm();
    const mineBox=h('div',{}); box.append(h('div',{class:'ed-top',style:'margin-top:26px'},h('h2',{text:'我的条目'})),mineBox);
    api('/api/kb/entries?mine=1').then(r=>{
      mineBox.innerHTML='';
      if(!r.entries.length) mineBox.append(h('p',{class:'hint',text:'暂无条目。'}));
      r.entries.forEach(e=>mineBox.append(kbCard(e,{mine:true,full:true})));
    }).catch(e=>{ mineBox.append(h('p',{text:'载入失败：'+e.message})); });
  }

  function renderKbDiag(box){
    box.append(h('div',{class:'ed-top'},h('div',{class:'kick',text:'系统管理 · 诊断'}),h('h2',{text:'诊断与恢复'}),
      h('span',{class:'hint',text:'删除审批、已删除条目恢复与操作审计，只对管理员开放。'})));
    if(!(state.me&&state.me.admin)){ box.append(h('div',{class:'empty-state',text:'仅管理员可访问。'})); return; }
    const stat=(n,t,gold)=>h('div',{class:'stat'+(gold?' gold':'')},h('div',{class:'n'},String(n),h('small',{text:'条'})),h('div',{class:'t',text:t}));
      const diagBox=h('div',{class:'group'},h('div',{class:'gtitle',text:'知识诊断 · 删除与恢复（仅管理员）'}),h('p',{class:'hint',text:'载入中…'}));
      box.append(diagBox);
      api('/api/kb/diagnostics').then(d=>{
        diagBox.innerHTML='';
        diagBox.append(h('div',{class:'gtitle',text:'知识诊断 · 删除与恢复（仅管理员）'}),
          h('div',{class:'stat-strip'},stat(d.total,'条目总计'),stat((d.deleteRequests||[]).length,'删除申请 · 待审批'),stat(d.deletedEntries.length,'已删除 · 可恢复'),stat(d.wangbinEntries.length,'王滨条目 · 含已删除',1)));
        const fmt=e=>`《${e.title}》 作者 ${e.author} · 状态 ${e.status}${e.deleted?' · 已删除':''}${e.deletedBy?' · 删除人 '+e.deletedBy:''}${e.deleteMode?'（'+e.deleteMode+'）':''}${e.reviewedBy?' · 审核人 '+e.reviewedBy:''}`;
        const stChip=e=>{ const m={approved:['ok','已通过'],rejected:['danger','已退回'],pending:['warn','待审核']}; const c=m[e.status]||['muted',String(e.status||'未知')];
          return h('span',{class:'chip '+c[0],text:c[1]}); };
        const rowCard=(e,actions)=>{ const row=h('div',{class:'row-card'},
          h('div',{class:'rc-main'},
            h('div',{class:'rc-title'},h('span',{text:'《'+e.title+'》'}),stChip(e),e.deleted?h('span',{class:'chip muted',text:'已删除'}):null),
            h('div',{class:'rc-meta',text:'作者 '+e.author+(e.reviewedBy?' · 审核人 '+e.reviewedBy:'')+(e.deletedBy?' · 删除人 '+e.deletedBy+(e.deleteMode?'（'+e.deleteMode+'）':''):'' )})));
          if(actions) row.append(h('div',{class:'rc-actions'},actions)); return row; };
        if(d.wangbinEntries.length){ diagBox.append(h('div',{class:'rc-label',text:'王滨条目 · 逐条'})); d.wangbinEntries.forEach(e=>diagBox.append(rowCard(e))); }
        (d.deleteRequests||[]).forEach(e=>{
          const req=e.deleteRequest||{};
          const row=h('div',{class:'row-card danger'},
            h('div',{class:'rc-main'},h('div',{class:'rc-title'},h('span',{text:'🛑 待审批删除'}),h('span',{class:'chip danger',text:'删除审批'})),
            h('div',{class:'rc-meta',text:fmt(e)+' · 申请人 '+(req.requestedBy||'')+(req.note?' · 原因 '+req.note:'')})));
          if(d.canApproveDelete){
            row.append(h('button',{class:'btn sm danger',type:'button',onclick:async()=>{ if(!confirm('批准彻底删除《'+e.title+'》？软删留审计，可恢复到待审核。'))return;
              try{ const r=await api('/api/kb/delete-requests/decide',{id:e.id,action:'approve'}); toast(r.message); renderEditor(); }catch(err){ toast('审批失败：'+err.message,true); } }},'批准删除'));
            row.append(h('button',{class:'btn sm primary',type:'button',onclick:async()=>{ const note=prompt('驳回删除申请，条目恢复原状态。驳回说明（可空）',''); if(note===null)return;
              try{ const r=await api('/api/kb/delete-requests/decide',{id:e.id,action:'reject',note}); toast(r.message); renderEditor(); }catch(err){ toast('审批失败：'+err.message,true); } }},'驳回并恢复'));
          } else row.append(h('span',{class:'hint',text:'仅超级管理员可审批'}));
          diagBox.append(row);
        });
        if(d.deletedEntries.length) diagBox.append(h('div',{class:'rc-label',text:'已删除 · 可恢复'}));
        d.deletedEntries.forEach(e=>{
          diagBox.append(rowCard(e,h('button',{class:'btn sm primary',type:'button',onclick:async()=>{ if(!confirm('恢复《'+e.title+'》到待审核？'))return;
              try{ const r=await api('/api/kb/diagnostics/restore',{id:e.id}); toast(r.message); renderEditor(); }catch(err){ toast('恢复失败：'+err.message,true); } }},'恢复到待审核')));
        });
        const kbAudit=(d.auditLines||[]).filter(x=>/kb (delete|review|update|restore|submit|auto-approve)/.test(x)).slice(-30);
        if(kbAudit.length) diagBox.append(h('pre',{class:'audit-log',text:kbAudit.join('\n')}));
      }).catch(e=>{ diagBox.append(h('p',{class:'hint',text:'诊断载入失败：'+e.message})); });
    
  }

  /* 知识索引（Eric 20261229 重构）：按官网业务架构固定书架 + 多维筛选。
   * 左=业务线/品牌（核心业务/品牌矩阵/集团支撑，空书架也显示）；右=类型/区域线路/时效/密级/来源。
   * 只看全公司已审核目录与摘要出处，无导出无下载；红线原则折叠置顶。 */
  function kbIndexGlassCss(){
    if(document.getElementById('kb-glass-css')) return;
    const st=document.createElement('style'); st.id='kb-glass-css';
    st.textContent=`
    .kb-dash{--kb-navy:#0b132b;--kb-navy2:#1c2541;--kb-gold:#c9a24b;--kb-cyan:#0e7c86}
    .kb-dash .kb-index-hero{background:linear-gradient(135deg,#0b132b 0%,#14304d 55%,#0e4a56 100%);border-radius:22px;padding:26px 28px;color:#fff;box-shadow:0 18px 44px rgba(11,19,43,.35);position:relative;overflow:hidden}
    .kb-dash .kb-index-hero:before{content:'';position:absolute;inset:0;background:radial-gradient(600px 220px at 85% -40%,rgba(212,175,55,.35),transparent 60%),radial-gradient(500px 200px at 0% 120%,rgba(0,232,252,.18),transparent 60%);pointer-events:none}
    .kb-dash .kb-index-hello{color:#fff;font-size:22px;font-weight:800;letter-spacing:.5px;position:relative}
    .kb-dash .kb-index-hint{color:rgba(255,255,255,.78);position:relative}
    .kb-dash .kb-index-search{position:relative;display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
    .kb-dash .kb-index-input{flex:1;min-width:220px;padding:14px 18px;border-radius:14px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);backdrop-filter:blur(14px);color:#fff;font-size:16px;outline:none}
    .kb-dash .kb-index-input::placeholder{color:rgba(255,255,255,.65)}
    .kb-dash .kb-index-input:focus{border-color:#d4af37;box-shadow:0 0 0 3px rgba(212,175,55,.35)}
    .kb-dash .kb-redline,.kb-dash .group,.kb-dash .kb-shelf,.kb-dash .kb-facets{background:rgba(255,255,255,.72);backdrop-filter:blur(16px) saturate(1.3);border:1px solid rgba(201,162,75,.35);border-radius:18px;box-shadow:0 10px 30px rgba(11,19,43,.10)}
    .kb-dash .kb-fchip{border-radius:999px;border:1px solid rgba(20,48,77,.18);background:rgba(255,255,255,.8);padding:6px 12px;cursor:pointer;transition:all .18s}
    .kb-dash .kb-fchip:hover{transform:translateY(-1px);border-color:#c9a24b}
    .kb-dash .kb-fchip.on{background:linear-gradient(135deg,#14304d,#0e4a56);color:#fff;border-color:#d4af37}
    .kb-dash .kb-fchip-n{opacity:.75;margin-left:5px;font-size:12px}
    .kb-dash .kb-book{background:rgba(255,255,255,.78);backdrop-filter:blur(14px);border:1px solid rgba(20,48,77,.12);border-radius:16px;margin:10px 0;overflow:hidden;transition:all .2s}
    .kb-dash .kb-book:hover{transform:translateY(-2px);box-shadow:0 14px 34px rgba(11,19,43,.16)}
    .kb-dash .kb-book.kb-standard{border:1.5px solid #d4af37;background:linear-gradient(135deg,rgba(255,248,230,.95),rgba(255,255,255,.85));box-shadow:0 12px 30px rgba(201,162,75,.25)}
    .kb-dash .kb-book-title{font-size:17px;font-weight:800;color:#10233f}
    .kb-dash .kb-keyline{color:#0e4a56;font-weight:700;margin:6px 0;line-height:1.6}
    .kb-dash .kb-keyline mark{background:rgba(212,175,55,.45);border-radius:4px;padding:0 2px}
    .kb-dash .kb-more-btn{margin-top:8px}
    .kb-dash .kb-fold-head{width:100%;text-align:left;background:none;border:none;cursor:pointer;font-weight:800;color:#14304d;padding:10px 4px;display:flex;justify-content:space-between;align-items:center;font-size:15px}
    .kb-dash .kb-group-head{margin:18px 0 4px;padding:10px 14px;border-radius:12px;background:linear-gradient(90deg,rgba(20,48,77,.92),rgba(14,74,86,.85));color:#fff;cursor:pointer;display:flex;justify-content:space-between;font-weight:800}
    .kb-dash .kb-ai-badge{display:inline-block;background:linear-gradient(135deg,#c9a24b,#d4af37);color:#1c2541;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:800;margin-left:8px}
    .kb-dash .group .kb-index-input{background:#fff;color:#10233f;border:1px solid rgba(20,48,77,.25)}
    .kb-dash .group .kb-index-input::placeholder{color:#8a94a6}
    .kb-dash .kb-facet-row{display:block}
    .kb-dash .kb-fold-head{white-space:nowrap}
    .kb-dash .kb-facets{padding:6px 14px}

    /* Gemini 重排 20261231b：单列筛选+固定标签列对齐，次要筛选收进更多筛选，8pt间距，层级 搜索>任务>红线>书架/筛选>卡片 */
    #editor.kb-index-wide{width:100%;max-width:none!important;margin:0;box-sizing:border-box}
    .kb-dash>*{box-sizing:border-box;min-width:0}
    .kb-dash .ed-top{margin:0 0 12px;align-items:baseline}
    .kb-dash .kb-index-hero,.kb-dash .kb-redline,.kb-dash .kb-task-box,.kb-dash .kb-index-layout{width:100%}
    .kb-dash .kb-index-hero{padding:18px 22px;border-radius:18px}
    .kb-dash .kb-index-hello{font-size:20px;line-height:1.35}
    .kb-dash .kb-index-hint{font-size:13px;line-height:1.55;margin:8px 0 0}
    .kb-dash .kb-index-search{flex-wrap:nowrap;align-items:stretch;margin-top:12px}
    .kb-dash .kb-index-input{min-width:0;padding:11px 16px;font-size:15px;border-radius:12px}
    .kb-dash .kb-index-search .btn{min-height:46px;white-space:nowrap}
    .kb-dash .kb-redline{margin:12px 0 0;padding:10px 16px;border-radius:14px}
    .kb-dash .kb-redline summary{font-size:13.5px;cursor:pointer}
    .kb-dash .kb-task-box{margin:12px 0 0!important;padding:16px 18px;border-radius:18px}
    .kb-dash .kb-task-box .gtitle{font-size:15px;margin:0 0 6px}
    .kb-dash .kb-task-box .hint{font-size:13px;line-height:1.55;margin:0 0 10px}
    .kb-dash .kb-index-layout{display:grid;grid-template-columns:252px minmax(0,1fr);gap:14px;align-items:start;margin-top:12px}
    .kb-dash .kb-shelf{position:sticky;top:92px;max-height:calc(100vh - 112px);overflow:auto;padding:14px 12px;border-radius:16px}
    .kb-dash .kb-shelf-title{font-size:15px;font-weight:800;color:#14304d}
    .kb-dash .kb-shelf-note{font-size:12px;line-height:1.55;color:#7a8494;margin:4px 0 10px}
    .kb-dash .kb-tree .kb-fold-head{padding:12px 4px 6px;font-size:12.5px;letter-spacing:.04em;color:#8a6d2f;justify-content:flex-start;gap:6px}
    .kb-dash .kb-tree-brand{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;text-align:left;padding:8px 10px;margin:2px 0;border:1px solid transparent;border-radius:10px;background:transparent;cursor:pointer;font:inherit}
    .kb-dash .kb-tree-brand:hover{background:rgba(20,48,77,.05)}
    .kb-dash .kb-tree-brand.on{background:linear-gradient(135deg,#14304d,#0e4a56);color:#fff}
    .kb-dash .kb-tree-main{min-width:0}
    .kb-dash .kb-tree-label{display:block;font-size:14px;font-weight:700;line-height:1.35}
    .kb-dash .kb-tree-sub{display:block;font-size:11.5px;line-height:1.4;opacity:.62;margin-top:1px}
    .kb-dash .kb-tree-n{flex:none;min-width:26px;text-align:center;font-size:12.5px;font-weight:700;font-variant-numeric:tabular-nums;padding:2px 7px;border-radius:999px;background:rgba(201,162,75,.16)}
    .kb-dash .kb-tree-brand.on .kb-tree-n{background:rgba(255,255,255,.18)}
    .kb-dash .kb-index-main{min-width:0}
    .kb-dash .kb-facets{display:block;padding:4px 16px;border-radius:16px}
    .kb-dash .kb-facet-row{display:grid;grid-template-columns:118px minmax(0,1fr);align-items:start;column-gap:12px;padding:8px 0;border-bottom:1px solid rgba(20,48,77,.07)}
    .kb-dash .kb-facet-row:last-child{border-bottom:none}
    .kb-dash .kb-facet-row .kb-fold-head{padding:5px 0;font-size:13.5px;justify-content:flex-start;gap:5px;white-space:nowrap}
    .kb-dash .kb-fold-toggle{font-size:11px;color:#a07c2c}
    .kb-dash .kb-filter-row{display:flex;gap:6px;flex-wrap:wrap;padding:0!important;align-items:center}
    .kb-dash .kb-fchip{padding:4px 11px;min-height:32px;font-size:13px;line-height:1.35}
    .kb-dash .kb-fchip-n{font-variant-numeric:tabular-nums}
    .kb-dash .kb-facet-more-head{width:100%;display:flex;align-items:center;gap:6px;padding:10px 0;background:none;border:none;cursor:pointer;font:inherit;font-size:13.5px;font-weight:800;color:#14304d;text-align:left}
    .kb-dash .kb-facet-more-n{font-size:12px;font-weight:700;color:#fff;background:#a07c2c;border-radius:999px;padding:1px 8px}
    .kb-dash .kb-facet-more-body{border-top:1px solid rgba(20,48,77,.07)}
    .kb-dash .kb-filter-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 4px}
    .kb-dash .kb-index-count{flex:1;min-width:220px;font-size:13.5px;color:#43536b}
    .kb-dash .kb-filter-bar .kb-mini-sel{min-height:34px}
    .kb-dash .kb-group-head{margin:14px 0 10px;padding:9px 14px;border-radius:10px;font-size:14px;align-items:center}
    .kb-dash .kb-card-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:12px;align-items:stretch}
    .kb-dash .kb-book{margin:0;height:100%;border-radius:14px}
    .kb-dash .kb-book-main{padding:14px 16px!important;min-width:0}
    .kb-dash .kb-book-title{font-size:16px;line-height:1.45}
    .kb-dash .kb-keyline{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13.5px;line-height:1.6;margin:6px 0 0}
    .kb-dash .kb-book-sum{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
    .kb-dash .kb-fchip:focus-visible,.kb-dash .kb-fold-head:focus-visible,.kb-dash .kb-tree-brand:focus-visible,.kb-dash .kb-facet-more-head:focus-visible{outline:2px solid #c9a24b;outline-offset:2px}
    @media(min-width:1500px){
      #editor.kb-index-wide{display:grid;grid-template-columns:minmax(0,1.32fr) minmax(430px,.88fr);column-gap:14px;align-items:stretch}
      #editor.kb-index-wide>.ed-top{grid-column:1/-1;grid-row:1}
      #editor.kb-index-wide>.kb-index-hero{grid-column:1;grid-row:2}
      #editor.kb-index-wide>.kb-task-box{grid-column:2;grid-row:2;margin:0!important}
      #editor.kb-index-wide>.kb-redline{grid-column:1/-1;grid-row:3}
      #editor.kb-index-wide>.kb-index-layout{grid-column:1/-1;grid-row:4}
    }
    @media(max-width:1180px){.kb-dash .kb-index-layout{grid-template-columns:232px minmax(0,1fr)}}
    @media(max-width:900px){
      .kb-dash .kb-index-layout{grid-template-columns:minmax(0,1fr)}
      .kb-dash .kb-shelf{position:static;max-height:none;overflow:visible}
      .kb-dash .kb-card-grid{grid-template-columns:minmax(0,1fr)}
      .kb-dash .kb-facet-row{grid-template-columns:96px minmax(0,1fr)}
    }
    @media(max-width:760px){
      .kb-dash .kb-index-hero{padding:16px}
      .kb-dash .kb-index-search{flex-wrap:wrap}
      .kb-dash .kb-index-input{flex:1 1 100%;min-width:0}
      .kb-dash .kb-facets{padding:2px 12px}
      .kb-dash .kb-facet-row{grid-template-columns:84px minmax(0,1fr);column-gap:8px}
      .kb-dash .kb-book-main{padding:13px 14px!important}
    }

    /* 科技感升级 20270102：英雄区网格光点/光晕、实时状态行、搜索联想下拉、标签行、骨架屏与淡入、卡片描边光 */
    .kb-dash .kb-index-hero:after{content:'';position:absolute;inset:0;pointer-events:none;
      background:
        radial-gradient(rgba(127,212,224,.20) 1px,transparent 1.6px),
        linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),
        linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);
      background-size:26px 26px,44px 44px,44px 44px;background-position:0 0,0 0,0 0}
    .kb-dash .kb-index-hero-main{position:relative;z-index:1}
    .kb-dash .kb-orb{z-index:1}
    .kb-dash .kb-orb:after{content:'';position:absolute;inset:-16px;border-radius:50%;pointer-events:none;
      background:radial-gradient(circle,rgba(228,200,138,.34) 0%,rgba(127,212,224,.12) 45%,transparent 70%);
      animation:kbHalo 3.6s ease-in-out infinite alternate}
    @keyframes kbHalo{from{opacity:.45}to{opacity:1}}
    .kb-dash .kb-orb-core{box-shadow:0 0 26px rgba(228,200,138,.65),0 0 54px rgba(127,212,224,.30);font-size:11.5px;letter-spacing:.08em;white-space:nowrap}
    .kb-dash .kb-index-input{transition:border-color .18s,box-shadow .18s,background .18s}
    .kb-dash .kb-index-input:focus{box-shadow:0 0 0 3px rgba(212,175,55,.35),0 0 22px rgba(127,212,224,.35)}
    .kb-dash .kb-hero-stats{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px;min-height:24px;position:relative}
    .kb-dash .kb-hstat{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:rgba(255,255,255,.88);
      background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.20);border-radius:999px;padding:3px 11px;backdrop-filter:blur(8px)}
    .kb-dash .kb-hstat b{color:#f3d98b;font-variant-numeric:tabular-nums;font-size:13.5px}
    .kb-dash .kb-hstat .kb-live-dot{width:7px;height:7px;border-radius:50%;background:#4ade80;box-shadow:0 0 8px rgba(74,222,128,.9);animation:kbHalo 1.8s ease-in-out infinite alternate}
    .kb-dash .kb-tagrow{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px;position:relative}
    .kb-dash .kb-tagrow-label{font-size:12px;color:rgba(255,255,255,.62);font-weight:700;letter-spacing:.04em}
    .kb-dash .kb-tagchip{border:1px solid rgba(255,255,255,.26);background:rgba(255,255,255,.10);color:rgba(255,255,255,.92);
      border-radius:999px;padding:4px 12px;font-size:12.5px;cursor:pointer;backdrop-filter:blur(8px);
      transition:transform .16s,border-color .16s,background .16s}
    .kb-dash .kb-tagchip:hover{transform:translateY(-1px);border-color:#d4af37;background:rgba(212,175,55,.16)}
    .kb-dash .kb-tagchip.kb-tag-gap{border-color:rgba(243,217,139,.45);color:#f7e3ac}
    .kb-dash .kb-tagchip .kb-tag-n{opacity:.75;font-size:11.5px;margin-left:4px;font-variant-numeric:tabular-nums}
    .kb-dash .kb-suggest{position:absolute;left:0;right:0;top:calc(100% + 8px);z-index:30;overflow:hidden;
      background:rgba(13,26,48,.92);backdrop-filter:blur(18px) saturate(1.4);border:1px solid rgba(212,175,55,.45);border-radius:14px;
      box-shadow:0 22px 48px rgba(4,10,24,.5);animation:kbFadeUp .18s ease both}
    .kb-dash .kb-suggest-item{display:flex;align-items:baseline;gap:10px;width:100%;text-align:left;padding:10px 14px;background:none;border:none;
      border-bottom:1px solid rgba(255,255,255,.07);cursor:pointer;font:inherit;color:#fff}
    .kb-dash .kb-suggest-item:last-child{border-bottom:none}
    .kb-dash .kb-suggest-item:hover,.kb-dash .kb-suggest-item.on{background:rgba(212,175,55,.16)}
    .kb-dash .kb-suggest-title{font-size:14.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .kb-dash .kb-suggest-meta{margin-left:auto;flex:none;font-size:12px;color:rgba(255,255,255,.62)}
    .kb-dash .kb-suggest-std{flex:none;font-size:11px;font-weight:800;color:#1c2541;background:linear-gradient(135deg,#c9a24b,#f3d98b);border-radius:999px;padding:1px 8px}
    @keyframes kbFadeUp{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
    .kb-dash .kb-book{animation:kbFadeUp .34s ease both}
    .kb-dash .kb-book:hover{border-color:rgba(201,162,75,.70);box-shadow:0 14px 34px rgba(11,19,43,.16),0 0 0 1px rgba(201,162,75,.35),0 0 18px rgba(201,162,75,.18)}
    .kb-dash .kb-book.kb-standard:hover{box-shadow:0 16px 36px rgba(201,162,75,.35),0 0 0 1px rgba(212,175,55,.5),0 0 22px rgba(212,175,55,.28)}
    .kb-dash .kb-group-head{animation:kbFadeUp .3s ease both}
    .kb-dash .kb-fchip.on{box-shadow:0 5px 16px rgba(14,74,86,.35)}
    .kb-dash .kb-index-results{transition:opacity .18s}
    .kb-dash .kb-index-results.kb-loading{opacity:.45}
    .kb-dash .kb-skel{border-radius:14px;border:1px solid rgba(20,48,77,.10);background:rgba(255,255,255,.65);padding:16px 18px;min-height:118px}
    .kb-dash .kb-skel-line{height:13px;border-radius:6px;background:linear-gradient(90deg,rgba(20,48,77,.10),rgba(20,48,77,.20),rgba(20,48,77,.10));margin:9px 0;animation:kbHalo 1.1s ease-in-out infinite alternate}
    .kb-dash .kb-skel-line.w40{width:40%}.kb-dash .kb-skel-line.w70{width:70%}.kb-dash .kb-skel-line.w90{width:90%}
    .kb-dash .kb-task-chip{display:inline-flex;align-items:center;gap:5px}
    .kb-dash .kb-task-ico{font-size:14px;line-height:1}
    .kb-dash .kb-task-out-loading{opacity:.55;transition:opacity .18s}
    .kb-dash .kb-task-box .btn.primary:disabled{opacity:.65;cursor:wait}
    @media(prefers-reduced-motion:reduce){
      .kb-dash .kb-book,.kb-dash .kb-group-head,.kb-dash .kb-suggest{animation:none}
      .kb-dash .kb-orb:after,.kb-dash .kb-hstat .kb-live-dot,.kb-dash .kb-skel-line{animation:none}
    }

    /* 简洁重构 20270102：浅色瘦身英雄区 + 统一折叠面板 + 三步引导 + 任务步骤引导
       （覆盖以上深色玻璃风样式，功能与数据逻辑不变；品牌色保留但克制：深绿 #173B33 点缀、金色强调、米白底） */
    #editor.kb-index-wide{display:block}
    .kb-dash .kb-index-hero{display:flex;gap:16px;align-items:flex-start;background:#FBFAF5;border:1px solid #E4DFD2;border-radius:20px;box-shadow:0 8px 24px rgba(23,59,51,.06);color:#1B2733;padding:20px 24px}
    .kb-dash .kb-index-hero:before,.kb-dash .kb-index-hero:after{display:none}
    .kb-dash .kb-orb{width:52px;height:52px;flex:none;animation:none;margin-top:2px}
    .kb-dash .kb-orb-ring{display:none}
    .kb-dash .kb-orb:after{display:none}
    .kb-dash .kb-orb-core{inset:0;font-size:10.5px;letter-spacing:.04em;box-shadow:0 4px 14px rgba(201,162,75,.35)}
    .kb-dash .kb-orb.listening .kb-orb-core{animation:kbPulse .9s ease-in-out infinite}
    .kb-dash .kb-index-hello{color:#173B33;font-size:19px}
    .kb-dash .kb-index-hint{color:#68788A;margin-top:10px}
    .kb-dash .kb-index-search{margin-top:12px}
    .kb-dash .kb-index-input{background:#fff;color:#1B2733;border:1.5px solid #DAD3BF;backdrop-filter:none}
    .kb-dash .kb-index-input::placeholder{color:#9AA5B1}
    .kb-dash .kb-index-input:focus{border-color:#C8A45C;box-shadow:0 0 0 4px rgba(200,164,92,.18)}
    .kb-dash .kb-mic{background:#fff;color:#173B33;border:1.5px solid #DAD3BF;min-height:46px}
    .kb-dash .kb-mic.listening{background:#c0392b;border-color:#c0392b;color:#fff}
    .kb-dash .kb-hero-stats{margin-top:12px}
    .kb-dash .kb-hstat{background:#fff;border-color:#E4DFD2;color:#43536b;backdrop-filter:none}
    .kb-dash .kb-hstat b{color:#173B33}
    .kb-dash .kb-hstat .kb-live-dot{box-shadow:none}
    .kb-dash .kb-tagrow-label{color:#8a94a6}
    .kb-dash .kb-tagchip{background:#fff;border-color:#E0D9C6;color:#43536b;backdrop-filter:none}
    .kb-dash .kb-tagchip:hover{border-color:#C8A45C;background:#FBF6E9}
    .kb-dash .kb-tagchip.kb-tag-gap{border-color:rgba(200,164,92,.55);color:#8a6d2f;background:#FFFBF0}
    .kb-dash .kb-suggest{background:#fff;border-color:rgba(200,164,92,.6);box-shadow:0 18px 40px rgba(23,59,51,.16);backdrop-filter:none}
    .kb-dash .kb-suggest-item{color:#1B2733;border-bottom-color:rgba(20,48,77,.07)}
    .kb-dash .kb-suggest-item:hover,.kb-dash .kb-suggest-item.on{background:rgba(200,164,92,.14)}
    .kb-dash .kb-suggest-meta{color:#8a94a6}
    /* 首屏三步引导 */
    .kb-dash .kb-guide{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}
    .kb-dash .kb-guide-step{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;color:#43536b;background:#fff;border:1px dashed rgba(23,59,51,.28);border-radius:999px;padding:4px 13px 4px 5px}
    .kb-dash .kb-guide-n{width:19px;height:19px;flex:none;border-radius:50%;background:#173B33;color:#fff;font-size:11.5px;font-weight:800;display:inline-flex;align-items:center;justify-content:center}
    .kb-dash .kb-guide-arrow{color:#b39b58;font-size:12px}
    .kb-dash .kb-guide-link{color:#173B33;font-weight:800;cursor:pointer;border-bottom:1.5px solid #C8A45C}
    .kb-dash .kb-guide-link:hover{color:#8a6d2f}
    /* 统一折叠面板：标题行 + 计数徽标 + 展开箭头，内容默认收起 */
    .kb-dash .kb-panel{background:#fff;border:1px solid #E4DFD2;border-radius:16px;margin-top:12px;overflow:hidden;box-shadow:0 6px 18px rgba(23,59,51,.05)}
    .kb-dash .kb-panel-head{width:100%;display:flex;align-items:center;gap:10px;padding:13px 18px;background:none;border:none;cursor:pointer;font:inherit;text-align:left;min-height:50px}
    .kb-dash .kb-panel-head:hover{background:#FBFAF5}
    .kb-dash .kb-panel-head:focus-visible{outline:2px solid #C8A45C;outline-offset:-2px}
    .kb-dash .kb-panel-title{font-size:15px;font-weight:800;color:#173B33;letter-spacing:.02em;white-space:nowrap}
    .kb-dash .kb-panel-badge{font-size:12px;font-weight:800;color:#8a6d2f;background:rgba(200,164,92,.18);border-radius:999px;padding:1px 9px;font-variant-numeric:tabular-nums;white-space:nowrap}
    .kb-dash .kb-panel-hint{font-size:12.5px;color:#8a94a6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .kb-dash .kb-panel-arrow{margin-left:auto;flex:none;color:#a07c2c;font-size:12px;transition:transform .2s}
    .kb-dash .kb-panel.open .kb-panel-arrow{transform:rotate(180deg)}
    .kb-dash .kb-panel-body{display:none;border-top:1px solid rgba(20,48,77,.07)}
    .kb-dash .kb-panel.open .kb-panel-body{display:block;animation:kbFadeUp .25s ease both}
    .kb-dash .kb-panel .kb-redline-list{margin:0;padding:14px 20px 16px 40px}
    .kb-dash .kb-panel .kb-task-box{background:transparent;border:none;box-shadow:none;backdrop-filter:none;border-radius:0;margin:0!important;padding:16px 18px}
    .kb-dash .kb-panel .kb-index-layout{margin-top:0;padding:14px 18px 18px}
    .kb-dash .kb-panel .kb-shelf{position:static;max-height:none;overflow:visible;background:transparent;border:none;box-shadow:none;backdrop-filter:none;border-radius:0;padding:2px 4px}
    .kb-dash .kb-panel .kb-facets{background:transparent;border:none;box-shadow:none;backdrop-filter:none;border-radius:0;padding:0}
    /* 一键成品步骤引导 */
    .kb-dash .kb-steps{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 12px}
    .kb-dash .kb-step{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:700;color:#8a94a6;transition:color .2s}
    .kb-dash .kb-step-n{width:20px;height:20px;flex:none;border-radius:50%;border:1.5px solid #D8CFB4;color:#a07c2c;display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;background:#fff;transition:background .2s,border-color .2s,color .2s}
    .kb-dash .kb-step.on{color:#173B33}
    .kb-dash .kb-step.on .kb-step-n{background:#173B33;border-color:#173B33;color:#fff}
    .kb-dash .kb-step-line{width:22px;height:1.5px;background:#E0D9C6;flex:none}
    @media(max-width:760px){.kb-dash .kb-index-hero{padding:16px}.kb-dash .kb-panel-hint{display:none}}
    @media(prefers-reduced-motion:reduce){.kb-dash .kb-panel.open .kb-panel-body{animation:none}.kb-dash .kb-panel-arrow,.kb-dash .kb-step,.kb-dash .kb-step-n{transition:none}}

    /* 液态玻璃正式版 20270102：令牌化落地 + 阅读优先收敛（覆盖以上展示版玻璃）
       原则：极光只在英雄区顶部局部、低饱和低对比；正文区近白底、深绿近黑字（WCAG AA 自觉）；
       玻璃靠 --rim 高光内环 + 静态渐变 + 双层柔影模拟，列表卡片禁用实时模糊（性能红线）；
       backdrop-filter 仅保留给顶栏（admin.css 既有）等悬浮层，本页元素一律清零。 */
    .kb-dash .kb-redline,.kb-dash .group,.kb-dash .kb-shelf,.kb-dash .kb-facets,.kb-dash .kb-book,
    .kb-dash .kb-hstat,.kb-dash .kb-tagchip,.kb-dash .kb-index-input,.kb-dash .kb-suggest{
      backdrop-filter:none;-webkit-backdrop-filter:none}
    /* 英雄区：近白玻璃面 + 顶部局部淡极光（金/青 10~16% 透明，不压文字对比） */
    .kb-dash .kb-index-hero{
      background:
        radial-gradient(560px 190px at 88% -30%,rgba(200,164,92,.16),transparent 60%),
        radial-gradient(480px 190px at -5% 135%,rgba(14,107,87,.10),transparent 60%),
        linear-gradient(180deg,#FFFFFF,#FBFAF5);
      box-shadow:var(--rim),var(--glass-shadow-lg)}
    /* 搜索胶囊（本页唯一主角）：强高光内环 + 悬浮柔影；聚焦叠加 Illumination 金色内发光 */
    .kb-dash .kb-index-input{box-shadow:var(--rim-strong),0 10px 26px -12px rgba(23,59,51,.28);
      transition:border-color .18s var(--ease-fluid),box-shadow .25s var(--ease-fluid)}
    .kb-dash .kb-index-input:focus{box-shadow:var(--rim-strong),0 0 0 4px rgba(200,164,92,.20),0 0 24px rgba(200,164,92,.22),0 12px 28px -12px rgba(23,59,51,.30)}
    .kb-dash .kb-mic{box-shadow:var(--rim),0 6px 16px -8px rgba(23,59,51,.25)}
    /* 玻璃球标识：静态球面高光（顶部亮点 + 底部暗影内衬），不用动画滤镜 */
    .kb-dash .kb-orb-core{box-shadow:inset 0 1px 1px rgba(255,255,255,.85),inset 0 -3px 5px rgba(122,90,20,.35),0 4px 14px rgba(201,162,75,.35)}
    /* 折叠面板：令牌玻璃面（近白不透明渐变保文字清晰） */
    .kb-dash .kb-panel{background:var(--glass-bg);box-shadow:var(--rim),var(--glass-shadow)}
    .kb-dash .kb-panel-head{transition:background .2s var(--ease-fluid)}
    .kb-dash .kb-panel-arrow{transition:transform .25s var(--ease-fluid)}
    /* 状态筹码与标签：细内环点缀，数字加粗承载关键信息（不靠细字重） */
    .kb-dash .kb-hstat{box-shadow:var(--rim)}
    .kb-dash .kb-hstat b{font-weight:800}
    .kb-dash .kb-tagchip{box-shadow:var(--rim)}
    .kb-dash .kb-fchip{box-shadow:var(--rim)}
    .kb-dash .kb-fchip.on{box-shadow:var(--rim-dark),0 5px 16px rgba(14,74,86,.35)}
    /* 结果卡片（大批量元素）：静态玻璃渐变 + rim + 双层柔影，零实时模糊；悬停仅加深阴影与描边光 */
    .kb-dash .kb-book{background:linear-gradient(165deg,rgba(255,255,255,.97),rgba(251,250,245,.93));
      box-shadow:var(--rim),var(--glass-shadow);transition:border-color .2s var(--ease-fluid),box-shadow .25s var(--ease-fluid),transform .25s var(--ease-fluid)}
    .kb-dash .kb-book:hover{box-shadow:var(--rim),var(--glass-shadow-lg),0 0 0 1px rgba(201,162,75,.35)}
    .kb-dash .kb-book.kb-standard{background:linear-gradient(150deg,rgba(255,248,230,.97),rgba(255,255,255,.94));
      box-shadow:var(--rim-strong),0 12px 30px -10px rgba(201,162,75,.35)}
    .kb-dash .kb-book.kb-standard:hover{box-shadow:var(--rim-strong),var(--glass-shadow-lg),0 0 0 1px rgba(212,175,55,.5)}
    /* 联想下拉（悬浮层）：纯白不透明保可读性，rim-strong + 大柔影收尾，不用模糊 */
    .kb-dash .kb-suggest{box-shadow:var(--rim-strong),var(--glass-shadow-lg)}
    /* 书架/筛选在面板内保持透明（面板已供玻璃面），仅补 rim 细节给筛选胶囊已选态 */
    .kb-dash .kb-tree-brand.on{box-shadow:var(--rim-dark)}
    .kb-dash .kb-skel{box-shadow:var(--rim),var(--glass-shadow)}
    @media(prefers-reduced-motion:reduce){.kb-dash .kb-book,.kb-dash .kb-index-input,.kb-dash .kb-panel-arrow{transition:none}}

    /* 美化版 20270102（以此为准）：结构回到线上骨架——英雄区 → 红线 details → 一键成品 .group → 双栏（左书架/右筛选+结果）；
       上一轮的纵向折叠面板阵列（.kb-panel 系列）随 DOM 撤销而闲置，不再命中。
       皮肤只取液态玻璃的质感语法：边缘高光内环（--rim 系列）+ 双层柔影 + 同心圆角 + 金/深绿克制点缀；
       近白干净底，无极光铺底、无折射滤镜、无实时模糊；英雄区深绿做薄做精；全局紧凑一档；正文对比与正式版一致。 */
    /* —— 英雄区：深绿薄底 + 细高光描边 + 紧凑排布 —— */
    .kb-dash .kb-index-hero{gap:14px;padding:14px 18px;border-radius:16px;color:#F6F1E6;
      background:radial-gradient(560px 200px at 92% -40%,rgba(200,164,92,.22),transparent 60%),linear-gradient(150deg,#173B33,#0E2A22);
      border:1px solid rgba(200,164,92,.38);
      box-shadow:inset 0 1px 0 rgba(255,255,255,.16),inset 0 0 0 1px rgba(255,255,255,.05),0 14px 32px -14px rgba(8,30,25,.45)}
    .kb-dash .kb-orb{width:46px;height:46px;margin-top:1px}
    .kb-dash .kb-orb-core{inset:0;font-size:10px;letter-spacing:.05em;color:#FFF8E8;
      background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.80),rgba(255,255,255,.10) 36%,transparent 54%),radial-gradient(circle at 50% 120%,rgba(232,205,138,.50),transparent 55%),linear-gradient(150deg,#D9B96A,#B08D45 60%,#8A6A2E);
      box-shadow:var(--rim-hero-strong),inset 0 -6px 10px rgba(90,64,14,.35),0 8px 18px -6px rgba(0,0,0,.5);
      text-shadow:0 1px 4px rgba(0,0,0,.35)}
    .kb-dash .kb-index-hello{font-size:17px;line-height:1.3;color:#FFFDF6}
    .kb-dash .kb-index-search{margin-top:9px}
    .kb-dash .kb-index-hero .kb-index-input{background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.30);color:#FFFDF6;
      box-shadow:var(--rim-hero);border-radius:11px;padding:10px 14px;font-size:14.5px;min-height:42px;backdrop-filter:none;-webkit-backdrop-filter:none}
    .kb-dash .kb-index-hero .kb-index-input::placeholder{color:rgba(246,241,230,.55)}
    .kb-dash .kb-index-hero .kb-index-input:focus{border-color:#E4C88A;box-shadow:var(--rim-hero),0 0 0 3px rgba(200,164,92,.28)}
    .kb-dash .kb-index-search .btn{min-height:42px}
    .kb-dash .kb-mic{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.30);color:#F6F1E6;box-shadow:var(--rim-hero)}
    .kb-dash .kb-mic.listening{background:#c0392b;border-color:#c0392b;color:#fff}
    .kb-dash .kb-index-hint{color:rgba(246,241,230,.66);font-size:12.5px;line-height:1.5;margin-top:8px}
    /* 英雄区内引导/状态/标签：深底透色小片 + rim-hero 细内环（零实时模糊） */
    .kb-dash .kb-guide{margin-top:9px;gap:6px}
    .kb-dash .kb-guide-step{background:rgba(255,255,255,.08);border:1px dashed rgba(255,255,255,.32);color:rgba(246,241,230,.88);
      box-shadow:var(--rim-hero);font-size:12px;padding:3px 11px 3px 4px}
    .kb-dash .kb-guide-n{background:linear-gradient(160deg,#F0DCA0,#C9A45C);color:#2A1F08;box-shadow:inset 0 1px 0 rgba(255,255,255,.8)}
    .kb-dash .kb-guide-arrow{color:rgba(232,205,138,.85)}
    .kb-dash .kb-guide-link{color:#F3D98B;border-bottom-color:#C9A45C}
    .kb-dash .kb-guide-link:hover{color:#E8CD8A}
    .kb-dash .kb-hero-stats{margin-top:9px}
    .kb-dash .kb-hstat{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.20);color:rgba(255,255,255,.88);
      box-shadow:var(--rim-hero);backdrop-filter:none;-webkit-backdrop-filter:none}
    .kb-dash .kb-hstat b{color:#F3D98B}
    .kb-dash .kb-hstat .kb-live-dot{box-shadow:0 0 8px rgba(74,222,128,.9)}
    .kb-dash .kb-tagrow{margin-top:8px}
    .kb-dash .kb-tagrow-label{color:rgba(255,255,255,.60)}
    .kb-dash .kb-tagchip{background:rgba(255,255,255,.09);border-color:rgba(255,255,255,.24);color:rgba(255,255,255,.92);
      box-shadow:var(--rim-hero);backdrop-filter:none;-webkit-backdrop-filter:none}
    .kb-dash .kb-tagchip:hover{border-color:#E4C88A;background:rgba(201,164,92,.18)}
    .kb-dash .kb-tagchip.kb-tag-gap{border-color:rgba(243,217,139,.45);color:#F7E3AC;background:rgba(255,255,255,.07)}
    /* —— 红线 details：令牌皮肤 —— */
    .kb-dash .kb-redline{background:var(--glass-bg);border:1px solid #E4DFD2;border-radius:14px;
      box-shadow:var(--rim),var(--glass-shadow);margin-top:10px;padding:8px 14px;backdrop-filter:none;-webkit-backdrop-filter:none}
    .kb-dash .kb-redline summary{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;color:#7A3E1D;cursor:pointer;list-style:none}
    .kb-dash .kb-redline summary::-webkit-details-marker{display:none}
    .kb-dash .kb-redline-list{margin:6px 0 4px;padding-left:22px;color:#5b3a26;line-height:1.75;font-size:13.5px}
    /* —— 一键成品：.group 通用皮肤 + 折叠标题行 —— */
    .kb-dash .kb-task-box{margin-top:10px!important;padding:13px 16px;border-radius:16px}
    .kb-dash .kb-task-head{width:100%;display:flex;align-items:center;gap:10px;background:none;border:none;cursor:pointer;
      font:inherit;text-align:left;padding:2px 0 8px;min-height:34px}
    .kb-dash .kb-task-head:focus-visible{outline:2px solid #C8A45C;outline-offset:2px}
    .kb-dash .kb-task-head-title{font-size:15px;font-weight:800;color:#173B33;white-space:nowrap}
    .kb-dash .kb-task-badge{font-size:12px;font-weight:800;color:#8a6d2f;background:rgba(200,164,92,.18);border-radius:999px;padding:1px 9px;white-space:nowrap}
    .kb-dash .kb-task-arrow{margin-left:auto;flex:none;color:#a07c2c;font-size:12px;transition:transform .25s var(--ease-fluid)}
    .kb-dash .kb-task-body{animation:kbFadeUp .25s ease both}
    .kb-dash .kb-steps{margin:2px 0 10px}
    /* —— 双栏：书架/筛选令牌皮肤 + 全局紧凑一档 —— */
    .kb-dash .kb-index-layout{gap:12px;margin-top:10px}
    .kb-dash .kb-shelf{background:var(--glass-bg);border:1px solid #E4DFD2;border-radius:14px;
      box-shadow:var(--rim),var(--glass-shadow);padding:12px 10px;backdrop-filter:none;-webkit-backdrop-filter:none}
    .kb-dash .kb-facets{background:var(--glass-bg);border:1px solid #E4DFD2;border-radius:14px;
      box-shadow:var(--rim),var(--glass-shadow);padding:4px 14px;backdrop-filter:none;-webkit-backdrop-filter:none}
    .kb-dash .kb-facet-row{padding:6px 0}
    .kb-dash .kb-fchip{min-height:28px;padding:3px 10px;font-size:12.5px}
    .kb-dash .kb-group-head{margin:10px 0 6px;padding:8px 12px}
    .kb-dash .kb-card-grid{gap:10px}
    .kb-dash .kb-book-main{padding:12px 14px!important}
    .kb-dash .kb-tree-brand{padding:6px 9px}
    .kb-dash .ed-top{margin-bottom:8px}
    @media(max-width:760px){.kb-dash .kb-index-hero{padding:12px 14px}.kb-dash .kb-orb{width:40px;height:40px}}
    @media(prefers-reduced-motion:reduce){.kb-dash .kb-task-body{animation:none}.kb-dash .kb-task-arrow{transition:none}}

    /* 磨砂玻璃 + 水滴加强 20270102（Zhou 直接要求，覆盖上方正式版/美化版的零模糊收敛）：
       本页结果卡与面板改半透磨砂——blur(8px) saturate(140%) 只挂卡片本体一层，子元素不叠加；
       页面底纹由 admin.css body 极淡品牌纹理供透射，正文深字对比不降。
       水滴为纯背景装饰层：结果卡右上角一颗主水滴（高光点+滴体+折射环+滴下微影）；
       英雄区保持深底，圆球 2 颗、搜索胶囊 2 颗小水滴高光，不遮文字。 */
    .kb-dash .kb-book{
      background-image:
        radial-gradient(circle at 35% 30%,rgba(255,255,255,.95) 0 2.5px,rgba(255,255,255,0) 5.5px),
        radial-gradient(circle at 50% 45%,rgba(255,255,255,.40) 0 9px,rgba(255,255,255,.12) 12.5px,rgba(23,59,51,.07) 15px,rgba(255,255,255,.32) 16.5px,rgba(255,255,255,0) 20px),
        radial-gradient(ellipse 62% 42% at 50% 90%,rgba(8,30,51,.10),rgba(8,30,51,0) 70%),
        linear-gradient(165deg,rgba(255,255,255,.82),rgba(251,250,245,.74));
      background-size:46px 46px,46px 46px,46px 46px,100% 100%;
      background-position:right 14px top 10px,right 14px top 10px,right 14px top 10px,0 0;
      background-repeat:no-repeat;
      -webkit-backdrop-filter:blur(8px) saturate(140%);backdrop-filter:blur(8px) saturate(140%)}
    .kb-dash .kb-book.kb-standard{
      background-image:
        radial-gradient(circle at 35% 30%,rgba(255,255,255,.95) 0 2.5px,rgba(255,255,255,0) 5.5px),
        radial-gradient(circle at 50% 45%,rgba(255,255,255,.40) 0 9px,rgba(255,255,255,.12) 12.5px,rgba(23,59,51,.07) 15px,rgba(255,255,255,.32) 16.5px,rgba(255,255,255,0) 20px),
        radial-gradient(ellipse 62% 42% at 50% 90%,rgba(8,30,51,.10),rgba(8,30,51,0) 70%),
        linear-gradient(150deg,rgba(255,248,230,.85),rgba(255,255,255,.76));
      background-size:46px 46px,46px 46px,46px 46px,100% 100%;
      background-position:right 14px top 10px,right 14px top 10px,right 14px top 10px,0 0;
      background-repeat:no-repeat;
      -webkit-backdrop-filter:blur(8px) saturate(140%);backdrop-filter:blur(8px) saturate(140%)}
    .kb-dash .group,.kb-dash .kb-shelf,.kb-dash .kb-facets,.kb-dash .kb-redline{
      background-image:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0) 46%),linear-gradient(165deg,rgba(255,255,255,.82),rgba(251,250,245,.74));
      -webkit-backdrop-filter:blur(8px) saturate(140%);backdrop-filter:blur(8px) saturate(140%)}
    /* 英雄区小水滴：圆球 2 颗（叠在原球面高光栈之上） */
    .kb-dash .kb-orb-core{
      background:
        radial-gradient(circle at 70% 22%,rgba(255,255,255,.95) 0 1.6px,rgba(255,255,255,.25) 3px,rgba(255,255,255,0) 4.6px),
        radial-gradient(circle at 83% 40%,rgba(255,255,255,.85) 0 1.1px,rgba(255,255,255,.20) 2.2px,rgba(255,255,255,0) 3.4px),
        radial-gradient(circle at 32% 26%,rgba(255,255,255,.80),rgba(255,255,255,.10) 36%,transparent 54%),
        radial-gradient(circle at 50% 120%,rgba(232,205,138,.50),transparent 55%),
        linear-gradient(150deg,#D9B96A,#B08D45 60%,#8A6A2E)}
    /* 搜索胶囊 2 颗小水滴（右端背景层，文字自左输入不冲突） */
    .kb-dash .kb-index-hero .kb-index-input{
      background-image:
        radial-gradient(circle at 50% 42%,rgba(255,255,255,.55) 0 3px,rgba(255,255,255,.14) 5px,rgba(255,255,255,.30) 6.5px,rgba(255,255,255,0) 8.5px),
        radial-gradient(circle at 50% 42%,rgba(255,255,255,.45) 0 2px,rgba(255,255,255,.12) 3.6px,rgba(255,255,255,.26) 4.8px,rgba(255,255,255,0) 6.6px);
      background-size:26px 26px,18px 18px;
      background-position:right 14px top 5px,right 42px top 13px;
      background-repeat:no-repeat}
    /* —— 查齐结果重构 20270102（Zhou 认可方案）：结论卡置顶/缺口框紧随/意图预规划折叠/材料分组折叠行/诚实空勾清单 —— */
    .kb-dash .kb-task-verdict{border-radius:14px;padding:12px 14px;margin:10px 0 8px;border:1px solid #E4DFD2;
      background-image:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,0) 46%),linear-gradient(165deg,rgba(255,255,255,.85),rgba(251,250,245,.78));
      box-shadow:var(--rim),var(--glass-shadow);
      -webkit-backdrop-filter:blur(8px) saturate(140%);backdrop-filter:blur(8px) saturate(140%)}
    .kb-dash .kb-task-verdict.ok{border-color:#9FC6B6}
    .kb-dash .kb-task-verdict.warn{border-color:#E0C98F}
    .kb-dash .kb-task-verdict-top{display:flex;align-items:baseline;gap:10px}
    .kb-dash .kb-task-verdict-recipe{font-size:15px;font-weight:800;color:#173B33}
    .kb-dash .kb-task-verdict-pct{font-size:30px;font-weight:800;line-height:1;color:#173B33}
    .kb-dash .kb-task-verdict.ok .kb-task-verdict-pct{color:#0E6B57}
    .kb-dash .kb-task-verdict.warn .kb-task-verdict-pct{color:#A07C2C}
    .kb-dash .kb-task-verdict-label{font-size:12.5px;color:#8A94A6;font-weight:700}
    .kb-dash .kb-task-bar{height:8px;border-radius:99px;background:rgba(23,59,51,.10);margin:8px 0;overflow:hidden}
    .kb-dash .kb-task-bar span{display:block;height:100%;border-radius:99px;background:#C8A45C;transition:width .3s var(--ease-fluid)}
    .kb-dash .kb-task-verdict.ok .kb-task-bar span{background:#0E6B57}
    .kb-dash .kb-task-verdict-line{font-size:14.5px;font-weight:700;color:#173B33;margin:2px 0 0;line-height:1.6}
    .kb-dash .kb-task-verdict.warn .kb-task-verdict-line{color:#7A5A14}
    .kb-dash .kb-task-verdict-note{margin:2px 0 0}
    .kb-dash .kb-task-gap{padding:10px 12px;border:1px solid #E5A09A;border-radius:12px;background:#FFF5F5;margin:0 0 8px}
    .kb-dash .kb-task-intent{border:1px solid #D8C9A8;border-radius:12px;background:#FFFAF0;padding:8px 12px;margin:0 0 8px}
    .kb-dash .kb-task-intent summary{cursor:pointer;font-weight:700;font-size:13.5px;color:#7A5A14;list-style:none}
    .kb-dash .kb-task-intent summary::-webkit-details-marker{display:none}
    .kb-dash .kb-task-intent summary::after{content:'▸';float:right;color:#A07C2C}
    .kb-dash .kb-task-intent[open] summary::after{content:'▾'}
    .kb-dash .kb-task-intent-body{margin-top:6px}
    .kb-dash .kb-task-group{border:1px solid #E4DFD2;border-radius:12px;background:rgba(255,255,255,.66);
      box-shadow:var(--rim);padding:7px 12px;margin:0 0 6px}
    .kb-dash .kb-task-group summary{display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;font-size:13.5px}
    .kb-dash .kb-task-group summary::-webkit-details-marker{display:none}
    .kb-dash .kb-task-gstat{width:19px;height:19px;flex:none;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:11.5px;font-weight:800;color:#fff}
    .kb-dash .kb-task-gstat.yes{background:#0E6B57}
    .kb-dash .kb-task-gstat.no{background:#C0392B}
    .kb-dash .kb-task-gname{font-weight:700;color:#173B33}
    .kb-dash .kb-task-group.lack .kb-task-gname{color:#A93226}
    .kb-dash .kb-task-gcount{margin-left:auto;font-size:12px;color:#8A94A6;font-weight:700}
    .kb-dash .kb-task-group summary::after{content:'▸';color:#A07C2C;font-size:12px}
    .kb-dash .kb-task-group[open] summary::after{content:'▾'}
    .kb-dash .kb-task-gbody{margin:4px 0 2px 27px}
    .kb-dash .kb-task-gbody .hint{margin:2px 0}
    .kb-dash .kb-task-checks{margin-top:10px}
    .kb-dash .kb-task-checks-head{display:flex;align-items:baseline;gap:8px;margin-bottom:2px}
    .kb-dash .kb-task-checkrow{display:flex;gap:8px;align-items:flex-start;margin:6px 0;cursor:pointer;font-size:13.5px}
    .kb-dash .kb-task-check{width:19px;height:19px;flex:none;margin:1px 0 0;accent-color:#0E6B57;cursor:pointer}
    `;
    document.head.append(st);
  }
  /* 美化版 20270102：折叠状态（模块级变量，页面内记忆，跨重渲染保留）——一键成品区 + 书架分组 */
  const kbIndexFoldState={task:true,shelf:{}};
  function renderKbIndex(box){
    kbIndexGlassCss(); box.classList.add('kb-dash');
    const st = { q:'', brand:'', category:'', typeGroup:'', region:'', sensitivity:'', source:'', library:'', standard:false,
      sort:'new', range:'all', facets:null, total:0, hits:0 };
    box.append(h('div',{class:'ed-top'},h('h2',{text:'知识索引'}),
      h('span',{class:'hint',text:'按业务书架翻，或用类型、区域、时效多维筛选；看摘要与出处。'})));

    const orb = h('div',{class:'kb-orb','aria-hidden':'true'},
      h('span',{class:'kb-orb-ring r1'}),h('span',{class:'kb-orb-ring r2'}),h('span',{class:'kb-orb-ring r3'}),
      h('span',{class:'kb-orb-core',text:'四季游'}));
    const input = h('input',{type:'search',class:'kb-index-input',placeholder:'想找什么？如：贵州集合点 / gz / 退改 / 老友记 价格'});
    const micBtn = h('button',{class:'btn kb-mic',type:'button','aria-label':'语音查找'},'🎙 说一句');
    /* 科技感升级：实时状态行 / 联想下拉 / 缺口与热门标签行（数据到位才显示） */
    const statsEl = h('div',{class:'kb-hero-stats','aria-live':'polite'});
    const tagRow = h('div',{class:'kb-tagrow',style:'display:none'});
    const suggest = h('div',{class:'kb-suggest',style:'display:none',role:'listbox','aria-label':'搜索联想'});
    let wantScroll=false;
    const goFeed=()=>{ state.cur='__kb_feed'; renderSide(); renderEditor(); };
    const guide=h('div',{class:'kb-guide','aria-label':'使用引导'},
      h('span',{class:'kb-guide-step'},h('span',{class:'kb-guide-n',text:'1'}),'先搜问题'),
      h('span',{class:'kb-guide-arrow','aria-hidden':'true',text:'→'}),
      h('span',{class:'kb-guide-step'},h('span',{class:'kb-guide-n',text:'2'}),'看出处，确认再引用'),
      h('span',{class:'kb-guide-arrow','aria-hidden':'true',text:'→'}),
      h('span',{class:'kb-guide-step'},h('span',{class:'kb-guide-n',text:'3'}),'没找到？',
        h('span',{class:'kb-guide-link',role:'button',tabindex:'0',text:'去投喂补上',
          onclick:goFeed,
          onkeydown:e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); goFeed(); } }})));
    box.append(h('div',{class:'kb-index-hero'}, orb,
      h('div',{class:'kb-index-hero-main'},
        h('div',{class:'kb-index-hello',text:'你好，我是四季游知识管家，想找什么尽管说'}),
        h('div',{class:'kb-index-search'}, input, micBtn,
          h('button',{class:'btn primary',type:'button',onclick:()=>{ wantScroll=true; run(); }},'查找'), suggest),
        guide,
        h('p',{class:'kb-index-hint',text:'AI模糊匹配：口语/别名/错别字都能找，如「带娃去贵州」「黔集合」「退钱」；拼音首字母也行。左侧业务书架，右侧多维筛选。'}),
        statsEl, tagRow)));

    /* 美化版：红线恢复线上 details 折叠结构（与已提交版本一致），铁律条文一字未动 */
    const red = h('details',{class:'kb-redline'},
      h('summary',{}, h('span',{class:'kb-redline-dot'}), '红线原则 · 知识引用与对外输出铁律（点开看）'),
      h('ul',{class:'kb-redline-list'},
        h('li',{text:'对外输出只能走已批准模板，员工不得任意对外发送随意内容；无批准模板，AI 拒绝生成。'}),
        h('li',{text:'价格、集合点、退改等事实只能引用已审核入库条目；查不到留空待确认，绝不编造。'}),
        h('li',{text:'索引只看目录、摘要与出处；知识原文与附件不导出、不下载（拍照不管，批量带走不行）。'}),
        h('li',{text:'机密级（成本/底价类）不进对外引用；内部级只供员工与同行按权限调用，公开级才可答客户。'}),
        h('li',{text:'引用知识生成出品时注明出处；铁律与普通知识冲突时，以铁律为准。铁律增删改需管理员批准留痕。'}),
        h('li',{text:'集团标准件库：命名含「标准件」提交，管理员审核时决定是否同步；标准件调用权重最高、冲突以标准件为准，机密级不进标准件库，同名新版替代旧版。'})));
    box.append(red);
    /* 任务一键成品：选任务类型/说一句，自动查标准件/规则/模板/素材/事实并出检查清单与缺口 */
    const taskBox=h('div',{class:'group kb-task-box'});
    const taskInput=h('input',{type:'text',class:'kb-index-input',placeholder:'一键成品：如 做一张贵州同业海报 / 写确认单 / 做报价单',style:'flex:1;min-width:220px'});
    const taskOut=h('div',{});
    /* 美化版保留：一键成品三步小提示（1选任务 → 2看清单 → 3开工，轻量不改结构），随查齐进度点亮 */
    const taskSteps=h('div',{class:'kb-steps','aria-label':'一键成品步骤'},
      h('span',{class:'kb-step on'},h('span',{class:'kb-step-n',text:'1'}),'选任务'),
      h('span',{class:'kb-step-line','aria-hidden':'true'}),
      h('span',{class:'kb-step'},h('span',{class:'kb-step-n',text:'2'}),'看就绪清单'),
      h('span',{class:'kb-step-line','aria-hidden':'true'}),
      h('span',{class:'kb-step'},h('span',{class:'kb-step-n',text:'3'}),'确认开工'));
    const setTaskStep=n=>{ [...taskSteps.querySelectorAll('.kb-step')].forEach((el,i)=>el.classList.toggle('on',i<n)); };
    const taskBtn=h('button',{class:'btn primary',type:'button',onclick:()=>runTask()},'一键查齐');
    const runTask=async()=>{
      const q=taskInput.value.trim(); if(!q){ toast('先写任务，如：做一张贵州海报',true); return; }
      setTaskStep(2);
      taskBtn.disabled=true; taskBtn.textContent='查齐中…'; taskOut.classList.add('kb-task-out-loading');
      taskOut.innerHTML=''; taskOut.append(h('p',{class:'hint',text:'正在按配方查标准件/规则/模板/素材/口径…'}));
      try{
        const r=await api('/api/kb/task-recipe?q='+encodeURIComponent(q));
        taskOut.innerHTML='';
        /* 查齐结果重构 20270102（Zhou 认可方案）：结论卡置顶 → 缺口框紧随 → 意图预规划折叠 → 材料分组折叠行 → 诚实空勾清单。
           只改呈现不改数据：字段全部来自服务端既有返回（readiness/blocked/missingItems/missing/groups/checklist），不臆造。 */
        const missItems=(r.missingItems&&r.missingItems.length)?r.missingItems:(r.missing||[]);
        const isBlocked=!!r.blocked;
        const readyPct=Math.max(0,Math.min(100,Number(r.readiness||0)));
        taskOut.append(h('div',{class:'kb-task-verdict '+(isBlocked?'warn':'ok')},
          h('div',{class:'kb-task-verdict-top'},
            h('span',{class:'kb-task-verdict-recipe',text:r.recipe?('【'+r.recipe.label+'】'):''}),
            h('span',{class:'kb-task-verdict-pct',text:readyPct+'%'}),
            h('span',{class:'kb-task-verdict-label',text:'就绪度'})),
          h('div',{class:'kb-task-bar'},h('span',{style:'width:'+readyPct+'%'})),
          h('p',{class:'kb-task-verdict-line',text:isBlocked
            ?('缺 '+missItems.length+' 项，先补齐再生成：'+missItems.map(m=>m.label).join('、'))
            :'材料齐备，可开工。'}),
          r.note?h('p',{class:'hint kb-task-verdict-note',text:r.note}):null));
        if((r.missing||[]).length) taskOut.append(h('div',{class:'kb-task-gap'},
          h('b',{text:'缺口补齐（已记知识缺口，可到问答沉淀派单）：'}),
          r.missing.map(m=>h('p',{class:'hint',text:'· 缺'+m.label+'：'+m.fix}))));
        if(r.intent) taskOut.append(h('details',{class:'kb-task-intent'},
          h('summary',{text:'意图预规划（点开看）'}),
          h('div',{class:'kb-task-intent-body'},
            h('p',{class:'hint',text:`主题 ${r.intent.theme} · 风格 ${r.intent.style} · 渠道 ${r.intent.channel} · 尺寸 ${r.intent.size} · 受众 ${r.intent.audience} · 意图 ${r.intent.intent}`}),
            (r.intent.assumptions||[]).length?h('p',{class:'hint',text:'默认假设：'+r.intent.assumptions.join('；')}):null,
            (r.intent.askOnly||[]).length?h('p',{class:'hint',text:'仅关键缺失才问：'+r.intent.askOnly.join('；')}):null,
            h('p',{class:'hint',text:'本机工具路径：'+(r.intent.toolPlan||[]).join(' → ')}),
            h('p',{class:'hint',text:'交付：'+(r.intent.deliverables||[]).join(' + ')+(r.efficiency?` · 一次查齐耗时 ${r.efficiency.contextMs}ms`:'' )}))));
        const gn={standard:'⭐ 集团标准件',rules:'规则铁律',templates:'已批准模板',assets:'品牌素材',facts:'事实口径'};
        const missGroups=new Set((r.missing||[]).map(m=>m.group));
        const missFix={}; (r.missing||[]).forEach(m=>{ missFix[m.group]=m.fix; });
        Object.entries(r.groups||{}).forEach(([g,list])=>{
          const lack=missGroups.has(g)||!list.length;
          const det=h('details',{class:'kb-task-group'+(lack?' lack':'')},
            h('summary',{},
              h('span',{class:'kb-task-gstat '+(lack?'no':'yes'),text:lack?'✗':'✓'}),
              h('span',{class:'kb-task-gname',text:(gn[g]||g)+(lack?'（缺）':'')}),
              h('span',{class:'kb-task-gcount',text:list.length+' 条'})),
            h('div',{class:'kb-task-gbody'},
              list.length?list.map(x=>h('p',{class:'hint',text:'《'+x.title+'》'}))
                :h('p',{class:'hint',text:missFix[g]||'（缺）'})));
          if(lack) det.open=true;
          taskOut.append(det);
        });
        taskOut.append(h('div',{class:'kb-task-checks'},
          h('div',{class:'kb-task-checks-head'},h('b',{text:'成品检查清单'}),
            h('span',{class:'hint',text:'交付前逐条核对'})),
          (r.checklist||[]).map(c=>{
            const cb=h('input',{type:'checkbox',class:'kb-task-check'});
            cb.checked=false; /* 诚实勾选：初始一律未勾选，不预打勾，纯前端状态不落库 */
            return h('label',{class:'kb-task-checkrow'},cb,h('span',{text:c.item}));
          })));
        setTaskStep(3);
      }catch(e){ setTaskStep(1); taskOut.innerHTML=''; taskOut.append(h('p',{text:'查询失败：'+e.message})); }
      finally{ taskBtn.disabled=false; taskBtn.textContent='一键查齐'; taskOut.classList.remove('kb-task-out-loading'); }
    };
    const taskIcons={'做一张贵州海报':'🖼️','写视频脚本':'🎬','做行程单':'🗺️','拟合同':'📄','写确认单':'✅','做报价单':'💰','做PPT':'📊','写通知文案':'✍️'};
    const taskChips=Object.keys(taskIcons).map(t=>
      h('button',{class:'btn sm kb-task-chip',type:'button',onclick:()=>{taskInput.value=t;runTask();}},
        h('span',{class:'kb-task-ico','aria-hidden':'true',text:taskIcons[t]}),t));
    /* 美化版：一键成品恢复线上 .group 直挂结构，标题行兼作折叠开关（默认展开，状态记 kbIndexFoldState.task） */
    const taskBody=h('div',{class:'kb-task-body'});
    const taskArrow=h('span',{class:'kb-task-arrow','aria-hidden':'true',text:kbIndexFoldState.task?'▾':'▸'});
    const taskHead=h('button',{class:'kb-task-head',type:'button','aria-expanded':kbIndexFoldState.task?'true':'false'},
      h('span',{class:'kb-task-head-title',text:'⚡ 任务一键成品 · 检查清单与缺口补齐'}),
      h('span',{class:'kb-task-badge',text:'8 个配方'}),
      taskArrow);
    taskBody.style.display=kbIndexFoldState.task?'block':'none';
    taskHead.addEventListener('click',()=>{ kbIndexFoldState.task=!kbIndexFoldState.task;
      taskBody.style.display=kbIndexFoldState.task?'block':'none';
      taskHead.setAttribute('aria-expanded',kbIndexFoldState.task?'true':'false');
      taskArrow.textContent=kbIndexFoldState.task?'▾':'▸'; });
    taskBody.append(taskSteps,
      h('p',{class:'hint',text:'员工只说任务：自动先查集团标准件（最高权重）、规则、模板、素材、口径，给就绪度、检查清单；缺什么自动记缺口派单补齐，不自创版式承诺价格。'}),
      h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center'},taskInput, taskBtn),
      h('div',{style:'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px'},taskChips),taskOut);
    taskBox.append(taskHead,taskBody);
    box.append(taskBox);

    const treeBox = h('div',{class:'kb-tree'});
    const facetBox = h('div',{class:'kb-facets'});
    const results = h('div',{class:'kb-index-results'});
    const countLine = h('div',{class:'kb-index-count',text:'正在翻书架…'});
    const sortSel = h('select',{class:'kb-mini-sel','aria-label':'排序'},
      h('option',{value:'new',text:'最新在前'}), h('option',{value:'old',text:'最早在前'}),
      h('option',{value:'cites',text:'被引用最多'}));
    sortSel.addEventListener('change',()=>{ st.sort=sortSel.value; run(); });
    const clearBtn = h('button',{class:'btn sm',type:'button',text:'清除全部筛选',onclick:()=>{
      Object.assign(st,{q:'',brand:'',category:'',typeGroup:'',region:'',sensitivity:'',source:'',library:'',standard:false,range:'all',sort:'new'});
      input.value=''; sortSel.value='new'; run(); }});
    /* 美化版：双栏布局恢复线上骨架（左业务书架 / 右筛选+结果），直接挂到页面，不再套折叠面板 */
    box.append(h('div',{class:'kb-index-layout'},
      h('aside',{class:'kb-shelf'},
        h('div',{class:'kb-shelf-title',text:'业务书架'}),
        h('p',{class:'kb-shelf-note',text:'按官网业务架构固定排列，暂无知识的书架也保留，方便看清缺口。'}),
        treeBox),
      h('section',{class:'kb-index-main'},
        facetBox,
        h('div',{class:'kb-filter-bar'}, countLine, sortSel, clearBtn),
        results)));

    const chip=(label,n,on,onclick,extra)=>h('button',
      {class:'kb-fchip'+(on?' on':'')+(extra?' '+extra:''),type:'button','aria-pressed':on?'true':'false',onclick},
      label, h('span',{class:'kb-fchip-n',text:String(n)}));
    const facetOpen={'集团标准件库':true,'同业5库':true,'知识类型':true,'区域 / 线路':true};
    const facetRow=(title,chips)=>{
      if(!chips.length) return null;
      const body=h('div',{class:'kb-filter-row'},chips);
      const head=h('button',{class:'kb-fold-head',type:'button','aria-expanded':facetOpen[title]?'true':'false','aria-label':title+'筛选展开收起'},
        h('span',{text:title}),h('span',{class:'kb-fold-toggle',text:facetOpen[title]?'▾':'▸'}));
      body.style.display=facetOpen[title]?'flex':'none';
      head.addEventListener('click',()=>{ facetOpen[title]=!facetOpen[title];
        body.style.display=facetOpen[title]?'flex':'none';
        head.setAttribute('aria-expanded',facetOpen[title]?'true':'false');
        head.lastChild.textContent=facetOpen[title]?'▾':'▸'; });
      return h('div',{class:'kb-facet-row'},head,body);
    };

    function renderTree(){
      treeBox.innerHTML='';
      const f=st.facets; if(!f) return;
      treeBox.append(h('button',{class:'kb-tree-brand kb-tree-all'+(!st.brand?' on':''),type:'button',
        'aria-pressed':!st.brand?'true':'false',
        onclick:()=>{ st.brand=''; run(); }},
        h('span',{class:'kb-tree-main'},h('span',{class:'kb-tree-label',text:'全部知识'}),
          h('span',{class:'kb-tree-sub',text:'全公司已入库'})),
        h('span',{class:'kb-tree-n',text:String(st.total)})));
      f.shelf.forEach((g,gi)=>{
        /* 美化版：书架分组可折叠，默认只展开第一组，展开状态页面内记忆（kbIndexFoldState.shelf） */
        if(kbIndexFoldState.shelf[g.label]===undefined) kbIndexFoldState.shelf[g.label]=(gi===0);
        const gOpen=kbIndexFoldState.shelf[g.label];
        const gHead=h('button',{class:'kb-fold-head',type:'button','aria-expanded':gOpen?'true':'false'},h('span',{text:g.label+'（'+g.total+'）'}),h('span',{text:gOpen?'▾':'▸'}));
        const gBody=h('div',{});
        gBody.style.display=gOpen?'block':'none';
        gHead.addEventListener('click',()=>{ const open=gBody.style.display!=='none';
          kbIndexFoldState.shelf[g.label]=!open;
          gBody.style.display=open?'none':'block'; gHead.lastChild.textContent=open?'▸':'▾';
          gHead.setAttribute('aria-expanded',open?'false':'true'); });
        treeBox.append(gHead,gBody);
        g.brands.forEach(b=>{
          treeBox.append(h('button',{class:'kb-tree-brand'+(st.brand===b.id?' on':'')+(b.total?'':' kb-tree-empty'),
            type:'button','aria-pressed':st.brand===b.id?'true':'false',
            onclick:()=>{ st.brand=st.brand===b.id?'':b.id; run(); }},
            h('span',{class:'kb-tree-main'},h('span',{class:'kb-tree-label',text:b.label}),
              h('span',{class:'kb-tree-sub',text:b.sub})),
            h('span',{class:'kb-tree-n',text:String(b.total)})));
        });
        [...treeBox.querySelectorAll(':scope > .kb-tree-brand')].forEach(el=>gBody.append(el));
      });
    }
    function renderFacets(){
      facetBox.innerHTML='';
      const f=st.facets; if(!f) return;
      /* 知识类型：大类 + 细类（细类跟随大类，未选大类时全显示） */
      const typeChips=[chip('全部类型',f.types.reduce((n,t)=>n+t.total,0),!st.typeGroup&&!st.category,
        ()=>{st.typeGroup='';st.category='';run();})];
      f.types.forEach(t=>typeChips.push(chip(t.label,t.total,st.typeGroup===t.id,
        ()=>{ st.typeGroup=st.typeGroup===t.id?'':t.id;
          if(st.category && !(t.cats||[]).includes(st.category)) st.category=''; run(); })));
      const cats=f.categories.filter(c=>!st.typeGroup||c.typeGroup===st.typeGroup);
      const catChips=cats.map(c=>chip(c.name,c.total,st.category===c.name,
        ()=>{ st.category=st.category===c.name?'':c.name;
          if(st.category) st.typeGroup=c.typeGroup; run(); },'kb-fchip-sub'));
      /* 区域/线路：只显示有知识的区域（未标注单列），计数可重叠 */
      const regionChips=[chip('全部区域',st.total,!st.region,()=>{st.region='';run();})];
      f.regions.filter(r=>r.total>0||st.region===r.name).forEach(r=>
        regionChips.push(chip(r.name,r.total,st.region===r.name,
          ()=>{st.region=st.region===r.name?'':r.name;run();})));
      const rangeDefs=[['all','全部时间'],['7d','近7天'],['30d','近30天'],['90d','近90天'],['year','今年'],['stale','超90天未更新']];
      const rangeChips=rangeDefs.map(([v,label])=>chip(label,(f.ranges||{})[v]||0,st.range===v,
        ()=>{st.range=v;run();},v==='stale'?'kb-fchip-warn':''));
      const sensChips=[chip('全部密级',st.total,!st.sensitivity,()=>{st.sensitivity='';run();})];
      f.sensitivities.forEach(x=>sensChips.push(chip(x.label,x.total,st.sensitivity===x.id,
        ()=>{st.sensitivity=st.sensitivity===x.id?'':x.id;run();})));
      const libChips=[chip('全部5库',st.total,!st.library,()=>{st.library='';run();})];
      (f.libraries||[]).forEach(x=>libChips.push(chip(x.label,x.total,st.library===x.id,
        ()=>{st.library=st.library===x.id?'':x.id;run();})));
      const sourceChips=[chip('全部来源',st.total,!st.source,()=>{st.source='';run();})];
      f.sources.forEach(x=>sourceChips.push(chip(x.label,x.total,st.source===x.id,
        ()=>{st.source=st.source===x.id?'':x.id;run();})));
      const stdChips=[chip('全部知识',st.total,!st.standard,()=>{st.standard=false;run();}),
        chip('⭐ 集团标准件',f.standardTotal||0,st.standard,()=>{st.standard=!st.standard;run();})];
      facetBox.append(
        facetRow('集团标准件库',stdChips),
        facetRow('同业5库',libChips),
        facetRow('知识类型',typeChips),
        facetRow('区域 / 线路',regionChips));
      /* 美化版：次级筛选（细类/时效/密级/来源）收进「更多筛选」折叠区，常用类型/区域留在外面；
         默认收起保持紧凑，已选时自动展开并计数 */
      const moreActive=[st.category,st.range!=='all'?st.range:'',st.sensitivity,st.source].filter(Boolean).length;
      if(facetOpen.__more===undefined) facetOpen.__more=false;
      const moreOpen=facetOpen.__more||moreActive>0;
      const moreBody=h('div',{class:'kb-facet-more-body'},
        facetRow('细类',catChips),
        facetRow('时效',rangeChips),
        facetRow('密级',sensChips),
        facetRow('来源',sourceChips));
      moreBody.style.display=moreOpen?'block':'none';
      const moreHead=h('button',{class:'kb-facet-more-head',type:'button','aria-expanded':moreOpen?'true':'false'},
        h('span',{text:'更多筛选'}),
        h('span',{class:'hint',text:'细类 · 时效 · 密级 · 来源'}),
        moreActive?h('span',{class:'kb-facet-more-n',text:'已选 '+moreActive}):null,
        h('span',{class:'kb-fold-toggle',text:moreOpen?'▾':'▸'}));
      moreHead.addEventListener('click',()=>{ facetOpen.__more=!moreOpen;
        moreBody.style.display=facetOpen.__more?'block':'none';
        moreHead.setAttribute('aria-expanded',facetOpen.__more?'true':'false');
        moreHead.lastChild.textContent=facetOpen.__more?'▾':'▸'; });
      facetBox.append(h('div',{class:'kb-facet-more'},moreHead,moreBody));
    }
    function indexCard(e){
      const d=new Date(e.updatedAt);
      const date=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      const badges=[e.standardLib?('⭐ 集团标准件 v'+((e.standardMeta||{}).version||1)+' · 责任人 '+((e.standardMeta||{}).owner||e.author)+((e.standardMeta||{}).expired?' · ⚠已过期勿用':(e.standardMeta||{}).expiringSoon?' · 临期'+(e.standardMeta||{}).daysLeft+'天':' · 最高权重')):null,e.libraryLabel,e.shelfGroupLabel,e.brandLabel,e.typeGroupLabel,e.category,
        ...(e.regions||[]),e.sensitivityLabel,e.sourceLabel,e.freshness].filter(Boolean);
      /* 关键字句：一句话说清这条知识干什么用 + 关键词，员工扫一眼决定点不点 */
      const kw=[...(e.regions||[]).filter(r=>r!=='未标注区域'),e.category,...(e.tags||[]).slice(0,3)].filter(Boolean);
      const sentence=String(e.summary||e.excerpt||'').replace(/\s+/g,' ').slice(0,90);
      const keyline=h('p',{class:'kb-keyline',text:(kw.length?kw.join(' · ')+'｜':'')+sentence+(sentence.length>=90?'…':'')});
      const more=h('div',{style:'display:none'},
          h('p',{class:'kb-tags'},badges.map(t=>h('span',{class:'kb-chip',text:t}))),
          h('p',{class:'kb-book-sum',text:e.summary||e.excerpt||''}),
          (e.tags&&e.tags.length)?h('p',{class:'kb-tags'},e.tags.map(t=>h('span',{class:'kb-chip kb-chip-tag',text:'#'+t}))):null,
          h('p',{class:'hint kb-book-meta',text:`出处：${e.brandLabel||kbBrandLabel(e.brand)} · ${e.category} · 作者 ${e.author} · ${date} · AI被引用 ${e.citeCount||0} 次`+(e.fileName?' · 附件 '+e.fileName+'（原件归档，不下载）':'')}));
      const moreBtn=h('button',{class:'btn sm kb-more-btn',type:'button','aria-expanded':'false',text:'点开更多 ▸'});
      moreBtn.addEventListener('click',()=>{ const open=more.style.display!=='none';
        more.style.display=open?'none':'block'; moreBtn.textContent=open?'点开更多 ▸':'收起 ▾';
        moreBtn.setAttribute('aria-expanded',open?'false':'true'); });
      if(e.standardLib){ more.style.display='block'; moreBtn.textContent='收起 ▾'; }
      return h('article',{class:'kb-book'+(e.standardLib?' kb-standard':'')},
        h('div',{class:'kb-book-spine kb-spine-'+(e.brand||'all')}),
        h('div',{class:'kb-book-main',style:'padding:16px 18px'},
          h('div',{class:'kb-book-title'}, e.title,
            e.standardLib?h('span',{class:'kb-ai-badge',text:'AI 优先调用'}):null,
            e.mine?h('span',{class:'kb-mine-badge',text:'我投喂的'}):null),
          keyline, more, moreBtn,
          h('div',{style:'margin-top:8px;display:flex;gap:8px;flex-wrap:wrap'},
            (state.me&&state.me.admin)?h('button',{class:'btn sm'+(e.standardLib?'':' primary'),type:'button',onclick:async()=>{
              if(e.standardLib&&!confirm('把《'+e.title+'》移出集团标准件库？条目本身保留，只是不再最高权重。'))return;
              let days=null;
              if(!e.standardLib){ const v=prompt('同步到集团标准件库：有效期天数（价格类建议90、退改180、模板logo 365）','365'); if(v===null)return; days=Number(v)||365; }
              try{ const r=await api('/api/kb/standard',{id:e.id,on:!e.standardLib,expiresDays:days}); toast(r.message); run(); }
              catch(err){ toast('标准件操作失败：'+((err.data&&err.data.message)||err.message),true); } }},
              e.standardLib?'移出标准件库':'⭐ 同步到标准件库'):null,
            isSuperAdmin()?directDeleteBtn(e,()=>run()):null)));
    }
    function activeSummary(){
      const f=st.facets; const parts=[];
      if(st.q) parts.push('「'+st.q+'」');
      if(st.brand&&f){ const b=f.shelf.flatMap(g=>g.brands).find(x=>x.id===st.brand); if(b) parts.push(b.label); }
      if(st.typeGroup&&f){ const t=f.types.find(x=>x.id===st.typeGroup); if(t) parts.push(t.label); }
      if(st.category) parts.push(st.category);
      if(st.region) parts.push(st.region);
      if(st.range!=='all') parts.push({ '7d':'近7天','30d':'近30天','90d':'近90天',year:'今年',stale:'超90天未更新'}[st.range]||st.range);
      if(st.sensitivity&&f){ const x=f.sensitivities.find(y=>y.id===st.sensitivity); if(x) parts.push(x.label); }
      if(st.source&&f){ const x=f.sources.find(y=>y.id===st.source); if(x) parts.push(x.label); }
      if(st.library&&f){ const x=(f.libraries||[]).find(y=>y.id===st.library); if(x) parts.push(x.label); }
      if(st.standard) parts.push('⭐ 集团标准件库');
      return parts;
    }
    /* 科技感升级：状态行 / 标签行 / 搜索联想（全部复用现有接口，不新增请求通道） */
    let pendingReview=null, gapList=null, tagsRendered=false;
    function updateStats(){
      statsEl.innerHTML='';
      if(!st.total&&!st.facets&&pendingReview===null) return;
      statsEl.append(h('span',{class:'kb-hstat'},h('span',{class:'kb-live-dot'}),'知识总量 ',h('b',{text:String(st.total||0)})));
      if(st.facets) statsEl.append(h('span',{class:'kb-hstat'},'⭐ 标准件 ',h('b',{text:String(st.facets.standardTotal||0)})));
      if(pendingReview) statsEl.append(h('span',{class:'kb-hstat'},'🕐 待审核 ',h('b',{text:String(pendingReview)})));
    }
    function renderTags(){
      if(gapList&&gapList.length){
        tagRow.innerHTML=''; tagRow.style.display='flex';
        tagRow.append(h('span',{class:'kb-tagrow-label',text:'最近缺口'}));
        gapList.slice(0,6).forEach(g=>{
          const c=h('button',{class:'kb-tagchip kb-tag-gap',type:'button'}, g.topic||'',
            h('span',{class:'kb-tag-n',text:'被问'+(g.count||0)+'次'}));
          c.addEventListener('click',()=>{ input.value=g.topic||''; input.focus(); run(); });
          tagRow.append(c); });
        tagsRendered=true; return;
      }
      if(tagsRendered||!st.facets) return;
      const brands=st.facets.shelf.flatMap(g=>g.brands).filter(b=>b.total>0)
        .sort((a,b)=>b.total-a.total).slice(0,5);
      if(!brands.length) return;
      tagRow.innerHTML=''; tagRow.style.display='flex';
      tagRow.append(h('span',{class:'kb-tagrow-label',text:'热门书架'}));
      brands.forEach(b=>{
        const c=h('button',{class:'kb-tagchip',type:'button'}, b.label,
          h('span',{class:'kb-tag-n',text:String(b.total)}));
        c.addEventListener('click',()=>{ st.brand=b.id; run(); });
        tagRow.append(c); });
      tagsRendered=true;
    }
    let sugEntries=[], sugActive=-1;
    function closeSuggest(){ suggest.style.display='none'; suggest.innerHTML=''; sugEntries=[]; sugActive=-1; }
    function markSuggest(){ [...suggest.children].forEach((el,i)=>el.classList.toggle('on',i===sugActive)); }
    function pickSuggest(e){ input.value=e.title; closeSuggest(); input.focus(); wantScroll=true; run(); }
    function renderSuggest(entries){
      if(document.activeElement!==input||!st.q){ closeSuggest(); return; }
      sugEntries=(entries||[]).slice(0,8); sugActive=-1; suggest.innerHTML='';
      if(!sugEntries.length){ suggest.style.display='none'; return; }
      sugEntries.forEach((e,i)=>{
        const meta=[e.typeGroupLabel||e.category,e.brandLabel,
          (e.regions||[]).filter(r=>r!=='未标注区域').join('/')].filter(Boolean).join(' · ');
        const item=h('button',{class:'kb-suggest-item',type:'button',role:'option'},
          e.standardLib?h('span',{class:'kb-suggest-std',text:'⭐ 标准件'}):null,
          h('span',{class:'kb-suggest-title',text:e.title}),
          h('span',{class:'kb-suggest-meta',text:meta}));
        item.addEventListener('mousedown',ev=>{ ev.preventDefault(); pickSuggest(e); });
        item.addEventListener('mouseenter',()=>{ sugActive=i; markSuggest(); });
        suggest.append(item);
      });
      suggest.style.display='block';
    }
    let timer=null;
    async function run(){
      st.q=input.value.trim();
      const qs=new URLSearchParams({q:st.q,brand:st.brand,category:st.category,typeGroup:st.typeGroup,
        region:st.region,sensitivity:st.sensitivity,source:st.source,library:st.library,standard:st.standard?'1':'',sort:st.sort,range:st.range});
      countLine.textContent='正在翻书架…';
      results.classList.add('kb-loading');
      if(!st.facets){ results.innerHTML=''; const sk=h('div',{class:'kb-card-grid'});
        for(let i=0;i<6;i++) sk.append(h('div',{class:'kb-skel'},
          h('div',{class:'kb-skel-line w40'}),h('div',{class:'kb-skel-line w90'}),h('div',{class:'kb-skel-line w70'})));
        results.append(sk); }
      try{
        const r=await api('/api/kb/index?'+qs.toString());
        st.facets=r.facets||null; st.total=r.total||0; st.hits=r.hits||0;
        renderTree(); renderFacets(); updateStats(); renderTags();
        const parts=activeSummary();
        countLine.textContent=(parts.length?parts.join(' · ')+'：':'')+`共 ${r.hits} 条已入库知识（全库 ${st.total} 条）`;
        results.innerHTML='';
        if(!r.entries.length) results.append(h('div',{class:'kb-index-empty'},
          st.q
            ? h('p',{text:'没找到「'+st.q+'」相关的已入库知识——这多半是一条知识缺口。换个说法再试（简称、拼音首字母、错别字都能找），或者把相关材料投喂进来，审核入库后大家就能搜到了。'})
            : h('p',{text: st.total? '这一格书架是空的——是知识缺口。换个筛选，或投喂一条补上。'
                                : '书架还空着——第一条知识等你投喂，审核入库后就会出现在这里。'}),
          h('div',{style:'display:flex;gap:8px;justify-content:center;flex-wrap:wrap'},
            h('button',{class:'btn',type:'button',text:'清除筛选',onclick:()=>clearBtn.click()}),
            h('button',{class:'btn primary',type:'button',text:'＋ 去投喂一条',
              onclick:()=>{ state.cur='__kb_feed'; renderSide(); renderEditor(); }}))));
        /* 结果按类型分组折叠，标准件组置顶，员工先看 AI 优先调用的那组 */
        const groups={}; const order=[];
        r.entries.forEach(e=>{ const g=e.standardLib?'⭐ 集团标准件 · AI优先调用':(e.typeGroupLabel||e.category||'其他知识');
          if(!groups[g]){groups[g]=[];order.push(g);} groups[g].push(e); });
        order.sort((a,b)=>(b.startsWith('⭐')-a.startsWith('⭐')));
        order.forEach(g=>{
          const body=h('div',{class:'kb-card-grid'});
          groups[g].forEach((e,i)=>{ const card=indexCard(e);
            card.style.animationDelay=Math.min(i*45,360)+'ms'; body.append(card); });
          const head=h('div',{class:'kb-group-head',role:'button',tabindex:'0','aria-expanded':'true'},
            h('span',{text:g}),h('span',{text:groups[g].length+' 条 ▾'}));
          const toggle=()=>{ const open=body.style.display!=='none';
            body.style.display=open?'none':'block';
            head.setAttribute('aria-expanded',open?'false':'true');
            head.lastChild.textContent=groups[g].length+' 条 '+(open?'▸':'▾'); body.style.display=open?'none':'grid'; };
          head.addEventListener('click',toggle);
          head.addEventListener('keydown',ev=>{ if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();toggle();} });
          results.append(head,body);
        });
        results.classList.remove('kb-loading');
        /* 简洁重构：浏览面板徽标同步总量；带关键词搜索时自动展开面板，显式查找（按钮/回车/点联想）再滚动定位 */
        browsePanel.badge.textContent='共 '+st.total+' 条'; browsePanel.badge.style.display='';
        if(st.q&&!browsePanel.isOpen()) browsePanel.setOpen(true);
        if(wantScroll){ wantScroll=false;
          setTimeout(()=>{ try{ results.scrollIntoView({behavior:'smooth',block:'start'}); }
            catch(_){ results.scrollIntoView(); } },80); }
        renderSuggest(r.entries);
      }catch(err){ results.classList.remove('kb-loading');
        if(results.querySelector('.kb-skel')) results.innerHTML='';
        countLine.textContent='查找失败：'+err.message; }
    }
    input.addEventListener('input',()=>{ clearTimeout(timer); timer=setTimeout(run,280); });
    input.addEventListener('keydown',e=>{
      if(suggest.style.display!=='none'&&sugEntries.length){
        if(e.key==='ArrowDown'){ e.preventDefault(); sugActive=Math.min(sugActive+1,sugEntries.length-1); markSuggest(); return; }
        if(e.key==='ArrowUp'){ e.preventDefault(); sugActive=Math.max(sugActive-1,-1); markSuggest(); return; }
        if(e.key==='Escape'){ closeSuggest(); return; }
        if(e.key==='Enter'&&sugActive>=0){ e.preventDefault(); pickSuggest(sugEntries[sugActive]); return; }
      }
      if(e.key==='Enter'){ wantScroll=true; run(); }
    });
    input.addEventListener('blur',()=>setTimeout(closeSuggest,160));

    micBtn.addEventListener('click',()=>{
      const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
      if(!SR){ toast('这个浏览器不支持语音查找，请打字查找（推荐 Chrome）',true); input.focus(); return; }
      const rec=new SR(); rec.lang='zh-CN'; rec.interimResults=true; rec.maxAlternatives=1;
      micBtn.classList.add('listening'); micBtn.textContent='● 正在听…说完自动查找';
      orb.classList.add('listening');
      rec.onresult=(ev)=>{ let t=''; for(const r of ev.results) t+=r[0].transcript;
        input.value=t.replace(/[。！？，、\s]+$/,''); if(ev.results[ev.results.length-1].isFinal) run(); };
      rec.onerror=(ev)=>{ toast(ev.error==='not-allowed'?'麦克风没授权，请在浏览器允许麦克风后再说':'没听清，再试一次或打字查找',true); };
      rec.onend=()=>{ micBtn.classList.remove('listening'); micBtn.textContent='🎙 说一句'; orb.classList.remove('listening'); };
      try{ rec.start(); }catch(_){ toast('语音启动失败，请打字查找',true); }
    });
    run();
    /* 状态行待审核数（dashboard.todo.reviewQueue，仅审核权限>0时才有值）与最近缺口（qa 接口限审核/管理员，失败静默） */
    api('/api/kb/dashboard').then(d=>{ const n=(d&&d.todo&&d.todo.reviewQueue)||0;
      if(n>0){ pendingReview=n; updateStats(); } }).catch(()=>{});
    api('/api/kb/qa').then(r=>{ if(r&&r.gaps&&r.gaps.length){ gapList=r.gaps; renderTags(); } }).catch(()=>{});
  }
  async function renderKbReview(box){
    box.append(h('div',{class:'ed-top'},h('div',{class:'kick',text:'知识 · 审核'}),h('h2',{text:'审核队列'}),
      h('div',{class:'lg-chips'},
        h('span',{class:'lg-chip'},h('span',{class:'dot g'}),'无风险 · 过门槛自动通过'),
        h('span',{class:'lg-chip'},h('span',{class:'dot y'}),'风险较小 · 批量人工确认'),
        h('span',{class:'lg-chip'},h('span',{class:'dot r'}),'重要 · 逐条审')),
      h('span',{class:'hint',text:'退回 = 改后重提。删除须超级管理员批准才彻底删除（软删可恢复）；桌面文件夹清理不会减少后台知识。'})));
    let r; try{ r=await api('/api/kb/queue'); }catch(e){ box.append(h('p',{text:'载入失败：'+e.message})); return; }
    const stat=(n,t,gold)=>h('div',{class:'stat'+(gold?' gold':'')},h('div',{class:'n'},String(n),h('small',{text:'条'})),h('div',{class:'t',text:t}));
    const autoBar=h('div',{class:'tool-bar ok'},
      h('div',{class:'stat-strip'},stat(r.autoEligible||0,'存量待审 · 可自动通过'),stat(r.autoApproved||0,'已自动入库 · 可回滚'),stat(r.standardCandidates||0,'标准件候选 · 待审',1),stat(r.standardTotal||0,'标准件库 · 现有',1)),
      h('div',{class:'tb-actions'},
      h('button',{class:'btn sm primary',type:'button',onclick:async()=>{ if(!confirm('一键通过全部🟢无风险且过安全门槛的存量条目？机密/重复/output/问答候选不会自动通过。'))return;
        try{ const res=await api('/api/kb/review/auto-approve',{}); toast(res.message); renderEditor(); }catch(e){ toast('自动通过失败：'+e.message,true); } }},'一键通过无风险存量'),
      h('button',{class:'btn sm',type:'button',onclick:async()=>{ if(!confirm('把全部已自动入库条目回滚到待审核？'))return;
        try{ const res=await api('/api/kb/review/rollback-auto',{}); toast(res.message); renderEditor(); }catch(e){ toast('回滚失败：'+e.message,true); } }},'回滚自动通过'),(state.me&&state.me.admin)?h('button',{class:'btn sm',type:'button',onclick:async()=>{ if(!confirm('把官网各频道已发布的海报登记为「标准件-海报样稿」候选？登记后仍需在审核队列通过并同步标准件库才生效。'))return; try{ const r=await api('/api/kb/sync-site-posters',{}); toast('官网海报同步：新增候选 '+(r.created||0)+' 条，跳过 '+(r.skipped||0)+' 条'); renderEditor(); }catch(e){ toast('同步失败：'+e.message,true); } }},'同步官网海报为样稿候选'):null));
    box.append(autoBar);
    if(state.me&&state.me.admin){ box.append(h('div',{class:'tool-bar'},h('span',{class:'hint',text:'删除审批、已删除恢复与审计日志已独立成页：'}),h('div',{class:'tb-actions'},h('button',{class:'btn sm',type:'button',onclick:()=>{ state.cur='__kb_diag'; renderSide(); renderEditor(); }},'前往诊断与恢复 →')))); }
    if(!r.entries.length){ box.append(h('div',{class:'empty-state',text:'队列为空，没有待审核条目。'})); return; }
    const counts=r.riskCounts||{high:0,low:0,none:0};
    const selected=new Set(); let riskF='all', authorF='all', sortBy='risk', sourceF='all';
    const listBox=h('div',{}); const batchBar=h('div',{class:'tool-bar'});
    const selInfo=h('span',{class:'hint',text:'未勾选'});
    const refreshSel=()=>{ selInfo.textContent=selected.size?`已勾选 ${selected.size} 条`:'未勾选（勾选卡片左上角可批量审核）'; };
    const batch=async(action)=>{
      const ids=[...selected]; if(!ids.length){ toast('先勾选条目',true); return; }
      let note='';
      if(action==='reject'){ note=prompt('退回意见（作者会看到，批量共用）','请补充细节后重提'); if(note===null) return; }
      if(action==='delete'&&!confirm(`不通过并申请删除勾选的 ${ids.length} 条？须超级管理员批准后才彻底删除。`)) return;
      const doCall=async(confirmHigh)=>api('/api/kb/review',{ids,action,note,confirmHigh,syncStandardCandidates:!!(batchStdCb&&batchStdCb.checked)});
      try{ const res=await doCall(false); toast(`完成 ${res.done} 条`+(res.failed?`，失败 ${res.failed} 条（多为自审限制）`:'')); renderEditor(); }
      catch(err){
        if(err.data&&err.data.error==='high_risk_confirm'){
          const list=(err.data.high||[]).map(x=>'《'+x.title+'》').join('、');
          if(confirm('勾选中含重要需关注：'+list+'。确认已逐条核对，批量通过？')){
            try{ const res=await doCall(true); toast(`完成 ${res.done} 条`); renderEditor(); }catch(e2){ toast('批量失败：'+e2.message,true); }
          }
        } else toast('批量失败：'+err.message,true);
      }
    };
    let batchStdCb=null;
    if(state.me&&state.me.admin){ batchStdCb=h('input',{type:'checkbox',style:'width:20px;height:20px;cursor:pointer'}); batchStdCb.checked=true; }
    batchBar.append(selInfo,
      batchStdCb?h('label',{style:'display:inline-flex;gap:6px;align-items:center;font-size:13px;cursor:pointer'},batchStdCb,'批量通过时同步标准件命名条目到集团标准件库（仅管理员）'):h('span',{class:'hint',text:'标准件同步仅管理员可以，审核员批量通过只普通入库'}),
      h('button',{class:'btn primary sm',type:'button',onclick:()=>batch('approve')},'批量通过入库'),
      h('button',{class:'btn sm',type:'button',onclick:()=>batch('reject')},'批量退回修改'),
      h('button',{class:'btn sm danger',type:'button',onclick:()=>batch('delete')},'批量申请删除'),
      h('button',{class:'btn sm',type:'button',onclick:()=>{ visible().forEach(e=>selected.add(e.id)); draw(); }},'勾选当前列表'),
      h('button',{class:'btn sm',type:'button',onclick:()=>{ visible().filter(e=>e.risk&&e.risk.level==='none').forEach(e=>selected.add(e.id)); draw(); }},'只勾无风险'),
      h('button',{class:'btn sm',type:'button',onclick:()=>{ selected.clear(); draw(); }},'清空勾选'));
    const authors=[...new Set(r.entries.map(e=>e.author))];
    const authorSel=h('select',{style:'padding:8px;border:1px solid #d8c9a8;border-radius:10px',onchange:()=>{ authorF=authorSel.value; draw(); }},
      h('option',{value:'all'},'全部提交人'),...authors.map(a=>h('option',{value:a},'提交人 '+a)));
    const sortSel=h('select',{style:'padding:8px;border:1px solid #d8c9a8;border-radius:10px',onchange:()=>{ sortBy=sortSel.value; draw(); }},
      h('option',{value:'risk'},'排序：风险优先'),h('option',{value:'new'},'排序：最新提交'),h('option',{value:'old'},'排序：最早提交（先审积压）'));
    const filters=[['all','全部 '+r.entries.length],['high','🔴 重要需关注 '+counts.high],['low','🟡 风险较小 '+counts.low],['none','🟢 无风险 '+counts.none]];
    const bar=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0'});
    const visible=()=>{ let list=r.entries.filter(e=>(riskF==='all'||(e.risk&&e.risk.level===riskF))&&(authorF==='all'||e.author===authorF)&&(sourceF==='all'||(sourceF==='qa'?String(e.source||'').startsWith('qa-'):sourceF==='output'?e.source==='output':!String(e.source||'').startsWith('qa-')&&e.source!=='output')));
      const rank={high:0,low:1,none:2};
      if(sortBy==='new') list=[...list].sort((a,b)=>b.createdAt-a.createdAt);
      else if(sortBy==='old') list=[...list].sort((a,b)=>a.createdAt-b.createdAt);
      else list=[...list].sort((a,b)=>(rank[a.risk.level]-rank[b.risk.level])||(a.createdAt-b.createdAt));
      return list; };
    const draw=()=>{ listBox.innerHTML=''; const list=visible();
      if(!list.length) listBox.append(h('p',{class:'hint',text:'当前筛选下没有待审核条目。'}));
      list.forEach(e=>{
        const wrap=h('div',{style:'display:flex;gap:10px;align-items:flex-start'});
        const cb=h('input',{type:'checkbox',style:'width:22px;height:22px;margin-top:14px;flex:none;cursor:pointer'});
        cb.checked=selected.has(e.id);
        cb.addEventListener('change',()=>{ cb.checked?selected.add(e.id):selected.delete(e.id); refreshSel(); });
        const card=kbCard(e,{review:true,full:true}); card.style.flex='1';
        wrap.append(cb,card); listBox.append(wrap);
      });
      [...bar.querySelectorAll('button')].forEach((b,i)=>{ b.className='btn sm'+(filters[i][0]===riskF?' primary':''); });
      refreshSel(); };
    filters.forEach(([f,label])=>bar.append(h('button',{class:'btn sm',type:'button',onclick:()=>{ riskF=f; draw(); }},label)));
    const sourceSel=h('select',{style:'padding:8px;border:1px solid #d8c9a8;border-radius:10px',onchange:()=>{ sourceF=sourceSel.value; draw(); }},h('option',{value:'all'},'全部来源'),h('option',{value:'qa'},'问答沉淀'),h('option',{value:'output'},'output成果'),h('option',{value:'file'},'文件/后台投喂')); bar.append(authorSel,sourceSel,sortSel);
    box.append(bar,batchBar,listBox); draw();
  }


  async function renderKbQa(box){
    box.append(h('div',{class:'ed-top'},h('h2',{text:'问答沉淀'}),
      h('span',{class:'hint',text:'员工在 WorkBuddy 正常提问：查不到记缺口，纠正/记住生成候选卡，审核通过才入库。只记脱敏主题，不存完整聊天。'})));
    let r; try{ r=await api('/api/kb/qa'); }catch(e){ box.append(h('p',{text:'载入失败：'+e.message})); return; }
    const st=r.stats||{};
    box.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'沉淀概览'}),
      h('p',{class:'hint',text:`开放缺口 ${st.openGaps||0} 个（累计提问 ${st.gapAsks||0} 次） · 待审核候选卡 ${st.pendingCandidates||0} 张 · 已入库问答知识 ${st.approvedQa||0} 条`})));
    const wk=r.weekly||{};
    const wkBox=h('div',{class:'group'},h('div',{class:'gtitle',text:'近7天周报 · 高频聚类'}),
      h('p',{class:'hint',text:`开放缺口 ${wk.openGaps||0} 个（提问 ${wk.gapAsks||0} 次，未派单 ${wk.unassigned||0}） · 问答候选 ${wk.qaSubmitted||0} 张（待审 ${wk.qaPending||0} / 入库 ${wk.qaApproved||0}）`}));
    (wk.clusters||[]).forEach(c=>wkBox.append(h('div',{class:'item-card'},
      h('div',{style:'font-weight:700',text:`${c.brandLabel} / ${c.category} · 提问 ${c.asks} 次 · ${c.gaps} 个缺口 · ${c.userCount} 人 · 未派单 ${c.unassigned}`}),
      h('p',{class:'hint',text:'高频主题：'+(c.topics||[]).join('；')}))));
    if((wk.topContributors||[]).length) wkBox.append(h('p',{class:'hint',
      text:'本周贡献前列：'+wk.topContributors.map((x,i)=>`${i+1}.${x.name} 入库${x.approved}/引用${x.cites}`).join('　')}));
    box.append(wkBox);
    const gapBox=h('div',{class:'group'},h('div',{class:'gtitle',text:'知识缺口（查不到的问题）'}));
    if(!r.gaps.length) gapBox.append(h('p',{class:'hint',text:'暂无缺口。员工问到库里没有的问题，会自动出现在这里。'}));
    r.gaps.forEach(g=>{
      gapBox.append(h('div',{class:'item-card'},
        h('div',{style:'font-weight:700'},g.topic),
        h('p',{class:'hint',text:`${g.brandLabel||g.brand} / ${g.category} · 被问 ${g.count} 次 · ${g.userCount} 人 · 最近 ${new Date(g.lastAt).toLocaleString()}${g.jobTitle?' · 建议岗位：'+g.jobTitle:''}${g.assignee?' · 已派单：'+(g.assigneeName||g.assignee):' · 未派单'}`}),
        h('div',{style:'display:flex;gap:8px;flex-wrap:wrap'},
          h('button',{class:'btn sm primary',type:'button',onclick:()=>{state.cur='__kb_feed';renderSide();renderEditor();}},'去投喂补齐'),
          h('button',{class:'btn sm',type:'button',onclick:async()=>{
            const who=prompt('派给谁补齐？填员工姓名拼音（如 zhangsan），留空取消派单',g.assignee||'');
            if(who===null)return;
            try{ await api('/api/kb/qa/gap',{id:g.id,assignee:who.trim()}); toast(who.trim()?'已派单':'已取消派单'); renderEditor(); }
            catch(e){ toast('派单失败：'+((e.data&&e.data.message)||e.message),true); }
          }},g.assignee?'改派':'派单'),
          h('button',{class:'btn sm',type:'button',onclick:async()=>{await api('/api/kb/qa/gap',{id:g.id,status:'resolved'});toast('缺口已标记补齐');renderEditor();}},'标记已补齐'),
          h('button',{class:'btn sm danger',type:'button',onclick:async()=>{await api('/api/kb/qa/gap',{id:g.id,status:'dismissed'});toast('缺口已忽略');renderEditor();}},'忽略'))));
    });
    box.append(gapBox);
    const candBox=h('div',{class:'group'},h('div',{class:'gtitle',text:'候选知识卡（纠正 / 记住）'}));
    if(!r.candidates.length) candBox.append(h('p',{class:'hint',text:'暂无候选卡。员工纠正答案或说「记住这个」后，会生成在这里并进入审核队列。'}));
    r.candidates.forEach(e=>{
      candBox.append(h('div',{class:'item-card'},
        h('div',{style:'font-weight:700'},e.title),
        h('p',{class:'hint',text:`来源：${e.source==='qa-remember'?'记住这个':'问答纠正'} · 提交人 ${e.author} · ${e.sensitivity==='secret'?'🔴 机密候选':'内部'} · ${e.risk?e.risk.label:''}`}),
        e.qaQuery?h('p',{class:'hint',text:'原问题（脱敏）：'+e.qaQuery}):null,
        h('p',{},e.summary||e.excerpt||''),
        h('button',{class:'btn sm primary',type:'button',onclick:()=>{state.cur='__kb_review';renderSide();renderEditor();}},'去审核队列处理')));
    });
    box.append(candBox);
  }


  /* 令牌签发（Eric 20261228 本机 WorkBuddy 试点）：管理员可见；明文只显示一次可复制，不经聊天 */
  async function renderKbTokens(box){
    box.append(h('div',{class:'ed-top'},h('h2',{text:'令牌签发（WorkBuddy 等 AI 工具）'}),
      h('span',{class:'hint',text:'令牌绑定员工账号、首期90天；单人令牌到期前30天正常使用会自动延90天，员工无感不用换配置，最长1年须重新生成轮换。明文只显示一次，不要发聊天/群。'})));
    const nameIn=h('input',{type:'text',value:'WorkBuddy试点-'+(state.me?state.me.username:''),style:'width:100%;padding:10px;border:1px solid #d8c9a8;border-radius:10px'});
    const usersIn=h('input',{type:'text',value:state.me?state.me.username:'',style:'width:100%;padding:10px;border:1px solid #d8c9a8;border-radius:10px'});
    const submitIn=h('input',{type:'checkbox',checked:true,disabled:true,style:'width:20px;height:20px;vertical-align:middle'});
    const posterIn=h('input',{type:'checkbox',style:'width:20px;height:20px;vertical-align:middle'});
    const daysIn=h('input',{type:'number',value:'90',min:'1',max:'365',style:'width:100%;padding:10px;border:1px solid #d8c9a8;border-radius:10px'});
    const out=h('div',{});
    const issueBtn=h('button',{class:'btn',type:'button',onclick:async()=>{
      const users=usersIn.value.split(/[,，\s]+/).filter(Boolean);
      if(!users.length){toast('请填写绑定账号',true);return;}
      issueBtn.disabled=true; issueBtn.textContent='签发中…';
      try{
        const scopes=['read','submit',...(posterIn.checked?['poster']:[])]; /* 默认双向，服务端仍强制补齐并校验 poster 名单 */
        const r=await api('/api/kb/tokens',{name:nameIn.value.trim()||'WorkBuddy试点',users,days:Number(daysIn.value)||90,scopes});
        out.innerHTML='';
        const tokIn=h('input',{type:'text',readonly:true,value:r.token,style:'width:100%;padding:12px;border:2px solid #b8860b;border-radius:10px;font-family:monospace;font-size:15px;background:#fff8e6'});
        const copyBtn=h('button',{class:'btn',type:'button',onclick:async()=>{
          try{await navigator.clipboard.writeText(r.token);toast('已复制令牌，去粘贴到 WorkBuddy 配置');}
          catch(_){tokIn.select();document.execCommand('copy');toast('已复制令牌');}
        }},'📋 复制令牌');
        out.append(h('div',{class:'group'},
          h('div',{class:'gtitle',text:'⚠ 令牌明文只显示这一次，关掉页面就看不到了'}),
          tokIn,
          h('p',{class:'hint',text:'权限：'+(r.scopes||scopes).join(' + ')+'（调取+投喂双向'+((r.scopes||[]).includes('poster')?'，含海报发布进待发布队列、本人确认后上线':'，无海报发布')+'）；绑定账号：'+users.join('、')+'；有效期 '+(Number(daysIn.value)||90)+' 天。'+(r.note||'')+' 复制后粘贴到本机 mcp.json 的 KB_SERVICE_TOKEN，KB_USER 填 '+users[0]+'。员工须先登录 admin.4strip.com 首次改密激活，再刷新投喂。不要发聊天/群。'}),
          copyBtn));
        toast('签发成功');
        loadList();
      }catch(e){toast('签发失败：'+(e.data&&e.data.message||e.message),true);}
      issueBtn.disabled=false; issueBtn.textContent='签发令牌';
    }},'签发令牌');
    box.append(h('div',{class:'group'},
      h('div',{class:'gtitle',text:'签发新令牌'}),
      h('label',{class:'hint',text:'名称'}),nameIn,
      h('label',{class:'hint',text:'绑定员工账号（多个用逗号分隔，试点填你自己的账号）'}),usersIn,
      h('label',{class:'hint',text:'有效天数'}),daysIn,
      h('label',{style:'display:block;margin-top:12px'},submitIn,' 调取+投喂双向（read+submit，全员默认必选）：直接提问调取 + 桌面「四季游AI知识库」文件夹刷新投喂进待审核，不再签只读令牌'),
      h('label',{style:'display:block;margin-top:8px;cursor:pointer'},posterIn,' 允许 WorkBuddy 海报发布（poster，仅名单26人）：勾选后服务端按账号名单校验，不在名单自动不给 poster、但调取+投喂照常签发；海报进待发布队列、本人确认后上线，删除不开放'),
      h('div',{style:'margin-top:12px'},issueBtn)));

    const KB_PROJECT_INSTRUCTION=['你是四季游员工助手。本项目所有对话遵守：',
      '1. 凡涉及公司业务知识的问题（产品、行程、集合点、价格口径、政策、岗位资料、目的地信息等），必须先调用 4strip-kb 的 kb_search 工具检索四季游官网后台知识库，再回答。不要先查 ima、腾讯文档、本地资料库或凭记忆回答；这些只能在 kb_search 无结果且我明确同意时补充。',
      '2. 回答只依据 kb_search 返回的已审核摘要，并注明出处（条目标题/来源）。工具返回未检索到，就如实说「知识库中未检索到已审核的相关条目」，不要编造、不要拿其他来源冒充公司口径。',
      '3. 价格、余位、集合点等事实只引用工具返回内容；摘要里没有的细节说「摘要未注明，需查原文/问负责人」，不要推测补全。',
      '4. 我说「刷新知识库」时，运行本机命令 node ~/4strip-kb/kb-folder-sync.js sync --yes，把桌面「知识库」文件夹的新增/变更材料上传官网后台待审核，并汇报新建待审核/重复跳过/失败数量。只扫桌面「知识库」文件夹，不扫其他位置，不读取或显示令牌。',
      '5. 我说「知识库状态」时，调用 kb_status 并汇报。',
      '6. 答案不对时，引导我直接纠正；我纠正或补充事实后，调用 kb_feedback 提交候选知识卡（不要直接当正式知识）。我说「记住这个」时调用 kb_remember。查不到时如实说明，系统已记缺口，不要编造。'].join('\n');
    box.append(h('div',{class:'group'},
      h('div',{class:'gtitle',text:'员工 3 步上手（管理员照此交付）'}),
      h('p',{class:'hint',text:'① 管理员签发双向令牌（poster 仅名单26人）一对一交付；存量令牌已自动补 submit，不用换令牌。② 员工先用姓名拼音账号登录 admin.4strip.com，初始口令首登改密激活。③ 运行安装包粘贴令牌一次，重启 WorkBuddy 信任 4strip-kb，建「四季游」项目粘贴项目指令。之后文件放桌面「四季游AI知识库」说「刷新知识库」投喂，项目里直接问调取。未改密时刷新会提示先激活，令牌保留不用重签。'}),
      h('button',{class:'btn',type:'button',onclick:async()=>{
        try{await navigator.clipboard.writeText(KB_PROJECT_INSTRUCTION);toast('项目指令已复制，去 WorkBuddy 项目指令粘贴');}
        catch(_){toast('复制失败，请手动复制',true);}
      }},'📋 一键复制项目指令（默认调取）')));
    box.append(out);
    const listBox=h('div',{});
    box.append(listBox);
    async function loadList(){
      listBox.innerHTML='';
      let r; try{r=await api('/api/kb/tokens');}catch(e){listBox.append(h('p',{text:'列表载入失败：'+e.message}));return;}
      listBox.append(h('div',{class:'gtitle',text:'已签发令牌（不含明文）'}));
      if(r.audit){
        const repaired=(r.audit.repaired||[]).slice(-8).map(x=>(x.users||[]).join('、')+' '+(x.before||[]).join('+')+'→'+(x.after||[]).join('+')).join('；');
        listBox.append(h('p',{class:'hint',text:'Scope 审计：有效令牌 '+r.audit.activeTokens+' 枚；缺 submit 账号 '+(r.audit.missingSubmitUsers.length?r.audit.missingSubmitUsers.join('、'):'无（全体双向）')+'；poster 令牌 '+r.audit.posterTokenCount+' 枚，账号 '+(r.audit.posterUsers.length?r.audit.posterUsers.join('、'):'无')+'。存量补齐不换令牌'+(repaired?'，最近修复：'+repaired:'')+'。'}));
      }
      if(!r.tokens.length) listBox.append(h('p',{class:'hint',text:'还没有签发过令牌。'}));
      r.tokens.slice().reverse().forEach(t=>{
        const exp=t.expiresAt?new Date(t.expiresAt).toLocaleDateString('zh-CN'):'长期'; const maxExp=t.maxExpiresAt?new Date(t.maxExpiresAt).toLocaleDateString('zh-CN'):''; const lastUse=t.lastUsedAt?('已绑定 · '+new Date(t.lastUsedAt).toLocaleDateString('zh-CN')):'未使用';
        listBox.append(h('div',{class:'group'},
          h('div',{text:(t.disabled?'⛔ 已吊销 · ':'✅ 有效 · ')+t.name+'（'+((t.scopes||['read']).join('+'))+'，绑定 '+(t.users||[]).join('、')+'，到期 '+exp+(t.autoRenew?'，自动续期开':'，不自动续期')+(maxExp?'，最长至 '+maxExp:'')+'，已续 '+(t.renewCount||0)+' 次，状态 '+lastUse+'）'}),
          t.disabled?null:h('button',{class:'btn sm',type:'button',onclick:async()=>{
            if(!confirm('吊销这枚令牌？用它的工具会立即断开。'))return;
            try{await api('/api/kb/tokens/'+t.id+'/revoke',{});toast('已吊销');loadList();}
            catch(e){toast('吊销失败：'+e.message,true);}
          }},'吊销')));
      });
    }
    loadList();
  }



  /* 名单导入·批量令牌（Eric 20261228 确认33人）：预填名单可改，导入权限/岗位后一键生成令牌，
   * 明文只显示一次，导出分发清单逐人私发，不经聊天。 */
  const KB_ROSTER_33=[["王成琳", "wangchenglin", "同业中心", "计调-四川", "tongye:chuanyu,kb", "tongye", "四川,川渝", "read,submit,poster"], ["欧阳莉平", "ouyangliping", "同业中心", "计调-四川/西昌", "tongye:chuanyu,kb", "tongye", "四川,西昌,川渝", "read,submit,poster"], ["胡丽清", "huliqing", "同业中心", "计调-重庆/东北/北京", "tongye:chuanyu,tongye:beifang,kb", "tongye", "重庆,东北,北京", "read,submit,poster"], ["陈琦", "chenqi", "同业中心", "计调-重庆/东北/北京", "tongye:chuanyu,tongye:beifang,kb", "tongye", "重庆,东北,北京", "read,submit,poster"], ["胡蓓芬", "hubeifen", "同业中心", "计调-云南/贵州", "tongye:xinan,kb", "tongye", "云南,贵州,西南", "read,submit,poster"], ["朱丽萍", "zhuliping", "同业中心", "计调-新疆/贵州", "tongye:xinan,tongye:beifang,kb", "tongye", "新疆,贵州", "read,submit,poster"], ["蔡永波", "caiyongbo", "同业中心", "计调-新疆/贵州", "tongye:xinan,tongye:beifang,kb", "tongye", "新疆,贵州", "read,submit,poster"], ["方佩峰", "fangpeifeng", "同业中心", "计调-贵州散客", "tongye:xinan,kb", "tongye", "贵州,西南", "read,submit,poster"], ["张运婷", "zhangyunshu", "同业中心", "计调-四川/西昌", "tongye:chuanyu,kb", "tongye", "四川,西昌,川渝", "read,submit,poster"], ["方凯玲", "fangkailing1", "同业中心", "计调-广东/西北", "tongye:huanan,tongye:beifang,kb", "tongye", "广东,西北,华南", "read,submit,poster"], ["王滨", "wangbin", "同业中心", "同业主管", "tongye,kb", "tongye", "同业", "read,submit,poster,review"], ["孙华兴", "sunhuaxing", "同业中心", "销售", "kb", "tongye", "销售", "read,submit"], ["张运藤", "zhangyunteng", "同业中心", "销售", "kb", "tongye", "销售", "read,submit"], ["肖利松", "xiaolisong", "同业中心", "销售", "kb", "tongye", "销售", "read,submit"], ["郑勇", "zhengyong", "同业中心", "销售", "kb", "tongye", "销售", "read,submit"], ["吴迪", "wudi", "新质文旅", "博物馆", "museum,kb", "museum", "博物馆", "read,submit,poster"], ["施磊杰", "shileijie", "新质文旅", "目的地地接", "mudidi,kb", "mudidi", "目的地", "read,submit,poster"], ["王燕萍", "wangyanping", "新质文旅", "新质文旅主管", "mudidi,museum,leling,qinzi,kb", "all", "新质文旅", "read,submit,poster,review"], ["戴思乐", "daisile", "品宣部", "品宣", "site,kb", "all", "品宣", "read,submit,poster,site"], ["胡佳雯", "hujiawen", "品宣部", "品宣", "site,kb", "all", "品宣", "read,submit,poster,site"], ["赵洁遥", "zhaojieyao", "财务部", "财务", "kb", "all", "财务", "read,submit"], ["俞意君", "yuyijun", "财务部", "财务", "kb", "all", "财务", "read,submit"], ["周涛", "zhoutao", "人事行政部", "人事行政", "kb", "all", "人事行政", "read,submit"], ["张倩倩", "zhangqianqian", "新质文旅", "老友记", "leling,kb", "leling", "老友记,乐龄", "read,submit,poster"], ["苏玟嘉", "suwenjia", "新质文旅", "老友记", "leling,kb", "leling", "老友记,乐龄", "read,submit,poster"], ["周祥", "zhouxiang", "总经办", "超级管理员", "*", "all", "管理", "read,submit,poster,review,site"], ["孙华强", "sunhuaqiang", "总经办", "超级管理员", "*", "all", "管理", "read,submit,poster,review,site"], ["汪露晨", "wangluchen", "新质文旅", "启程亲子", "qinzi,kb", "qinzi", "亲子", "read,submit,poster"], ["张玲玲", "zhanglingling", "新质文旅", "启程亲子", "qinzi,kb", "qinzi", "亲子", "read,submit,poster"], ["赵周燕", "zhaozhouyan", "春夏秋冬", "春夏秋冬", "kb", "all", "春夏秋冬", "read,submit,poster"], ["高鹰飞", "gaoyingfei", "春夏秋冬", "春夏秋冬", "kb", "all", "春夏秋冬", "read,submit,poster"], ["朱伶臻", "zhulingzhen", "春夏秋冬", "春夏秋冬", "kb", "all", "春夏秋冬", "read,submit,poster"], ["陈律翼", "chenlyuyi", "投资与运作", "投运", "touyun,kb", "touyun", "投运", "read,submit,poster"]];
  function renderKbRoster(box){
    box.append(h('div',{class:'ed-top'},h('h2',{text:'员工名单导入 · 批量令牌（33人）'}),
      h('span',{class:'hint',text:'33人全体调取+投喂双向（read+submit），poster 仅名单26人；存量令牌自动补 submit 不换令牌（已有令牌保留）。顺序：①导入权限与岗位 ②一键批量生成33枚令牌 ③导出分发清单逐人私发。员工先首登改密激活再刷新。令牌明文只显示一次，不要发聊天/群。'})));
    const csv=KB_ROSTER_33.map(r=>r.join('|')).join('\n');
    const ta=h('textarea',{style:'width:100%;min-height:340px;padding:12px;border:1px solid #d8c9a8;border-radius:10px;font-family:monospace;font-size:12px;line-height:1.7'});
    ta.value=csv;
    const out=h('div',{});
    const parse=()=>ta.value.split(/\n/).map(x=>x.trim()).filter(Boolean).map(line=>{
      const c=line.split('|').map(x=>x.trim());
      return {name:c[0],username:c[1],dept:c[2],role:c[3],jobTitle:c[3],
        scopes:(c[4]||'').split(',').filter(Boolean),brand:c[5]||'all',
        tags:(c[6]||'').split(',').filter(Boolean),permissions:(c[7]||'').split(',').filter(Boolean)};
    });
    const importBtn=h('button',{class:'btn',type:'button',onclick:async()=>{
      const rows=parse();
      if(!confirm('导入 '+rows.length+' 人权限与岗位映射？缺失账号自动建（首登强制改密），已有账号不动口令。'))return;
      importBtn.disabled=true;
      try{ const r=await api('/api/kb/roster/import',{rows});
        out.innerHTML=''; out.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'① 导入完成：成功 '+r.done+'/'+r.total+'（新建账号 '+r.created+'，更新 '+r.updated+'）'}),
          h('p',{class:'hint',text:'下一步点「② 一键批量生成令牌」。'})));
        toast('名单导入完成');
      }catch(e){toast('导入失败：'+(e.data&&e.data.message||e.message),true);}
      importBtn.disabled=false;
    }},'① 导入权限与岗位（33人）');
    const genBtn=h('button',{class:'btn',type:'button',onclick:async()=>{
      const people=parse().map(r=>({username:r.username,name:r.name}));
      if(!confirm('一键生成 '+people.length+' 枚令牌？明文只显示一次，请当场导出分发清单。已有有效令牌的人会自动跳过。'))return;
      genBtn.disabled=true; genBtn.textContent='生成中…';
      try{ const r=await api('/api/kb/tokens/batch',{people,days:90});
        out.innerHTML='';
        const lines=['姓名,账号,令牌,权限,到期'];
        const tbl=h('div',{});
        r.people.forEach(p=>{
          if(p.ok){ lines.push([p.name,p.username,p.token,p.scopes.join('+'),new Date(p.expiresAt).toLocaleDateString('zh-CN')].join(','));
            tbl.append(h('p',{style:'font-family:monospace;font-size:12px;word-break:break-all',text:p.name+'（'+p.username+'） '+p.token+'  ['+p.scopes.join('+')+']'}));
          } else tbl.append(h('p',{class:'hint',text:'跳过 '+p.name+'（'+p.username+'）：'+(p.message||p.error)}));
        });
        const dl=h('button',{class:'btn',type:'button',onclick:()=>{
          const blob=new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'});
          const a=document.createElement('a'); a.href=URL.createObjectURL(blob);
          a.download='四季游AI知识库-令牌分发清单.csv'; a.click(); URL.revokeObjectURL(a.href);
        }},'③ 导出分发清单 CSV（逐人私发，勿群发）');
        out.append(h('div',{class:'group'},
          h('div',{class:'gtitle',text:'⚠ 已生成 '+r.done+' 枚，跳过/失败 '+r.failed+'。明文只显示这一次，关页面就看不到了'}),
          dl, tbl,
          h('p',{class:'hint',text:'分发：每人只发本人那一行令牌+员工教程；员工双击安装粘贴一次。丢了吊销重签。'})));
        toast('批量令牌已生成，请立即导出清单');
      }catch(e){toast('生成失败：'+(e.data&&e.data.message||e.message),true);}
      genBtn.disabled=false; genBtn.textContent='② 一键批量生成33枚令牌';
    }},'② 一键批量生成33枚令牌');
    /* 单人生成/重新生成令牌（Eric 20261228）：每人行内两按钮；重新生成先吊销旧的再发新，
     * 旧令牌立即失效，员工需用新令牌重跑安装。明文只显示一次。 */
    const oneOut=h('div',{});
    const rosterStatus=h('p',{class:'hint',text:'正在逐个核对33人账号与令牌状态…'});
    const rowStatus={};
    const oneList=h('div',{});
    KB_ROSTER_33.forEach(r=>{
      const makeBtn=(regen,label)=>{
        const btn=h('button',{class:'btn',type:'button',onclick:async()=>{
          const msg=regen
            ? '为 '+r[0]+'（'+r[1]+'）重新生成令牌？\n\n⚠ 他/她现在的旧令牌将立即失效，WorkBuddy 里旧配置马上不能用，必须用新令牌重跑安装。\n新令牌明文只显示一次，请当场复制私发本人。'
            : '为 '+r[0]+'（'+r[1]+'）生成一枚令牌？明文只显示一次，请当场复制私发本人。已有有效令牌会提示跳过（换新请点「重新生成」）。';
          if(!confirm(msg))return;
          btn.disabled=true; btn.textContent=regen?'重新生成中…':'生成中…';
          try{ const res=await api('/api/kb/tokens/batch',{people:[{username:r[1],name:r[0]}],days:90,regenerate:regen});
            const p=res.people[0]; oneOut.innerHTML='';
            if(p.ok){
              const ta2=h('textarea',{style:'width:100%;padding:10px;border:2px solid #d9a441;border-radius:10px;font-family:monospace;font-size:13px;word-break:break-all'}); ta2.value=p.token; ta2.readOnly=true;
              oneOut.append(h('div',{class:'group',style:'border:3px solid #d9a441;background:#fff8e8'},
                h('div',{class:'gtitle',text:'⚠ '+p.name+'（'+p.username+'）'+(regen?'新令牌已生成，旧令牌已吊销失效':'令牌已生成')+'，只显示这一次 ['+p.scopes.join('+')+'] 到期 '+new Date(p.expiresAt).toLocaleDateString('zh-CN')}),
                ta2,
                h('p',{class:'hint',text:regen?'请私发本人用新令牌重跑安装；旧配置已不能用。':'复制后私发本人，勿群发。'}),
                h('button',{class:'btn',type:'button',onclick:async()=>{try{await navigator.clipboard.writeText(p.token);toast('已复制，私发 '+p.name+' 本人，勿群发');}catch(_){ta2.select();document.execCommand('copy');toast('已复制');}}},'📋 复制令牌（私发本人）')));
              toast(r[0]+(regen?' 新令牌已生成，旧的已失效':' 令牌已生成')+'，请立即复制'); oneOut.scrollIntoView({behavior:'smooth',block:'center'}); ta2.focus(); ta2.select();
            } else {
              oneOut.append(h('div',{class:'group',style:'border:2px solid #c0392b;background:#fdf0ee'},h('p',{class:'hint',text:r[0]+'：'+(p.message||p.error||'生成失败')}))); oneOut.scrollIntoView({behavior:'smooth',block:'center'});
            }
          }catch(e){toast('生成失败：'+(e.data&&e.data.message||e.message),true);}
          btn.disabled=false; btn.textContent=label;
        }},label);
        return btn;
      };
      oneList.append(h('div',{style:'display:flex;justify-content:space-between;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #efe6d2;flex-wrap:wrap'},
        h('span',{},r[0]+'（'+r[1]+'）· '+r[2]+' · '+r[3]+' · read+submit'+(r[7].split(',').includes('poster')?'+poster':'')+' ',rowStatus[r[1]]=h('span',{class:'hint',text:'核对中…'})),
        h('span',{style:'display:flex;gap:8px'},makeBtn(false,'生成令牌'),makeBtn(true,'重新生成'))));
    });
    box.append(h('div',{class:'group'},
      h('div',{class:'gtitle',text:'单人生成 / 重新生成令牌'}),
      h('p',{class:'hint',text:'每人默认 read+submit 双向，行内标注 poster 者另含海报（共26人）。「生成令牌」没有时发第一枚，已有会跳过且存量已自动补 submit、不用换；「重新生成」才吊销旧令牌换新。明文只显示一次，复制后私发本人。账号已按33人名单自动补齐，可直接生成；改权限/岗位后再点①导入。'}),
      rosterStatus,oneOut,oneList));
    api('/api/kb/roster/status').then(r=>{
      rosterStatus.textContent='33人核对：账号可用 '+r.exists+'/'+r.total+'，已有有效令牌 '+r.withToken+' 人'+(r.missing.length?'；缺失/停用：'+r.missing.join('、'):'；无缺失账号')+'。';
      r.people.forEach(x=>{ if(rowStatus[x.username]) rowStatus[x.username].textContent=x.exists&&!x.disabled?('✓账号已建'+(x.mustChange?'·待首登改密':'·已激活')+'·'+(x.activeTokens?'已有令牌':'未发令牌')):'✗账号缺失/停用'; });
    }).catch(e=>{rosterStatus.textContent='33人状态核对失败：'+(e.data&&e.data.message||e.message);});
    box.append(h('div',{class:'group'},
      h('div',{class:'gtitle',text:'预填名单（姓名|账号|部门|岗位|范围|品牌|标签|权限，可改）'}),
      ta,
      h('p',{class:'hint',text:'账号=企业邮箱前缀拼音；周祥 zhouxiang/孙华强 sunhuaqiang 为管理员；旧编号已退役；春夏秋冬暂通用范围，品牌定后在账号页改。张运婷账号沿用 zhangyunshu。'}),
      h('div',{style:'display:flex;gap:10px;flex-wrap:wrap;margin-top:12px'},importBtn,genBtn)));
    box.append(out);
  }

  /* 岗位映射（Eric 20261228）：员工→岗位默认归类，文件夹自动投喂优先按岗位归类 */
  async function renderKbJobProfiles(box){
    box.append(h('div',{class:'ed-top'},h('h2',{text:'岗位映射（自动投喂归类）'}),
      h('span',{class:'hint',text:'如员工03是贵州岗位：品牌选目的地接待、标签填贵州，他桌面「知识库」文件夹自动上传的材料默认归到贵州下，优先于 AI 猜测。'})));
    const inp=(v,ph)=>h('input',{type:'text',value:v||'',placeholder:ph||'',style:'width:100%;padding:10px;border:1px solid #d8c9a8;border-radius:10px'});
    const userIn=inp('','如 03'), jobIn=inp('','如 贵州岗位'), tagsIn=inp('','如 贵州,集合交通（逗号分隔）');
    const brandSel=h('select',{style:'width:100%;padding:10px;border:1px solid #d8c9a8;border-radius:10px'},
      h('option',{value:'',text:'（不指定品牌，AI 归类）'}),
      Object.keys(BRAND_LABEL).map(k=>h('option',{value:k,text:BRAND_LABEL[k]})));
    const catSel=h('select',{style:'width:100%;padding:10px;border:1px solid #d8c9a8;border-radius:10px'},
      h('option',{value:'',text:'（不指定类型，AI 归类）'}),
      KB_CATS.map(c=>h('option',{value:c,text:c})));
    const saveBtn=h('button',{class:'btn',type:'button',onclick:async()=>{
      const username=userIn.value.trim(); if(!username){toast('请填写员工账号',true);return;}
      saveBtn.disabled=true;
      try{ await api('/api/kb/job-profiles',{username,jobTitle:jobIn.value.trim(),brand:brandSel.value,category:catSel.value,
        tags:tagsIn.value.split(/[,，\s]+/).filter(Boolean)}); toast('岗位映射已保存'); loadList(); }
      catch(e){ toast('保存失败：'+(e.data&&e.data.message||e.message),true); }
      saveBtn.disabled=false;
    }},'保存岗位映射');
    box.append(h('div',{class:'group'},h('div',{class:'gtitle',text:'新增 / 修改岗位映射'}),
      h('label',{class:'hint',text:'员工账号'}),userIn,
      h('label',{class:'hint',text:'岗位名称'}),jobIn,
      h('label',{class:'hint',text:'默认品牌'}),brandSel,
      h('label',{class:'hint',text:'默认知识类型'}),catSel,
      h('label',{class:'hint',text:'默认标签'}),tagsIn,
      h('div',{style:'margin-top:12px'},saveBtn)));
    const listBox=h('div',{}); box.append(listBox);
    async function loadList(){
      listBox.innerHTML='';
      let r; try{r=await api('/api/kb/job-profiles');}catch(e){listBox.append(h('p',{text:'列表载入失败：'+e.message}));return;}
      listBox.append(h('div',{class:'gtitle',text:'现有岗位映射'}));
      const names=Object.keys(r.profiles||{});
      if(!names.length) listBox.append(h('p',{class:'hint',text:'还没有岗位映射。'}));
      names.sort().forEach(u=>{ const pr=r.profiles[u];
        listBox.append(h('div',{class:'group'},
          h('div',{text:u+' · '+(pr.jobTitle||'（未命名岗位）')+' → '+(pr.brand?kbBrandLabel(pr.brand):'AI归类')+(pr.category?' / '+pr.category:'')+((pr.tags&&pr.tags.length)?' · 标签 '+pr.tags.join('、'):'')}),
          h('button',{class:'btn sm',type:'button',onclick:()=>{userIn.value=u;jobIn.value=pr.jobTitle||'';brandSel.value=pr.brand||'';catSel.value=pr.category||'';tagsIn.value=(pr.tags||[]).join(',');window.scrollTo(0,0);}},'编辑'),
          h('button',{class:'btn sm danger',type:'button',onclick:async()=>{
            if(!confirm('删除 '+u+' 的岗位映射？'))return;
            try{await api('/api/kb/job-profiles',{username:u,remove:true});toast('已删除');loadList();}
            catch(e){toast('删除失败：'+e.message,true);}
          }},'删除')));
      });
    }
    loadList();
  }

  /* ---------- 当季重点产品海报面板（20261225o） ----------
   * 入口：侧栏「品牌海报」分组下逐品牌入口（管理员全部、员工只见授权品牌）；员工专用链接 admin.4strip.com/#posters
   * （登录后只显示海报页——界面级限权：现有后台为单口令、无角色系统，
   *   同一口令去掉 #posters 仍可进入全站编辑，真正的分权需后续加角色账号。）
   * 数据：business.<brand>.posters[]（同业区域分区，其它品牌 section='all' 全部海报 + featured 本季首推）。发布时以线上最新 content 为底合并海报后
   * 走现有 /api/save（自动备份 + 写 content.json），避免旧快照覆盖全站新内容。 */
  const POSTER_SECS = [
    ['xinan', '西南主推（云南·贵州）'], ['chuanyu', '川渝主推（四川·重庆）'],
    ['beifang', '北方主推（北方·西北冰雪）'], ['huanan', '华南主推（广东·港澳·潮汕）'],
    ['qinglv', '四季轻旅（汽车·高铁·海岛）'], ['qita', '其它主推（汇总·公告）']
  ];
  const posterState = { list: null, owners: null, base: null, editing: -1, form: null, loading: false, brand: 'tongye', featQuery: '', listQuery: '' };
  /* 海报上限（Eric 20261225）：每板块（分区 / 本季首推）最多 20 张，满额新增须先删旧或编辑现有更换；服务端同样强制校验。 */
  const POSTER_LIMIT = 20;
  const secLabel = (k) => k === 'featured' ? '本季首推' : k === 'all' ? '全部海报' : ((POSTER_SECS.find(([x]) => x === k) || [k, k])[1]);
  /* 海报模糊搜索（Eric 20261225：海报近百张时快速找）：标题/分区子串 + 空格多关键词 + 拼音首字母（常用字表，如 cs=潮汕、xn=西南） */
  const PY_INITIAL = (() => {
    const groups = {
      a:'阿安澳鞍', b:'巴白百班包宝保北贝本边宾滨冰波博', c:'长昌常潮车陈成城程池赤崇重春纯慈村错',
      d:'大带丹岛道德登迪地第滇店东洞都独度端敦', e:'峨恩尔二', f:'发法凡防房飞肥分丰风佛福府富',
      g:'干甘港高格个根工公宫古谷故关观光广归桂国果', h:'哈海汉杭好合和河荷黑衡红湖沪花华怀淮欢黄惠火',
      j:'机吉极集济家嘉江姜疆交角教阶街金津京景九酒局', k:'开凯康科克客空孔昆',
      l:'拉来兰蓝览老乐雷丽里理立丽连莲凉辽林临灵陵龙隆庐鲁陆旅绿罗洛',
      m:'马买麦满曼梅美门蒙梦米密绵民明名鸣摩漠木慕', n:'纳南南京宁波宁农',
      o:'欧', p:'攀盘平坡普', q:'七期齐奇骑千前钱桥青清庆秋泉全',
      r:'然热人仁日荣融如瑞', s:'三沙山汕陕商上绍深神沈生盛圣诗十石时市世双水顺四松苏宿',
      t:'台太泰唐天田铁通同铜土团屯', w:'万湾玩晚王望威微温文乌无五武雾',
      x:'西希溪喜戏夏仙先香湘祥翔小校新星行兴杏秀雪寻', y:'雅亚烟延盐阳杨洋瑶药野叶夜一宜遗义艺易银英营永优游有友右于鱼渔余玉元园原远月云运',
      z:'张章长招赵哲浙真镇正之知直中州周洲珠竹筑庄子自宗走祖最'
    };
    const m = {};
    Object.entries(groups).forEach(([k, chars]) => { for (const ch of chars) if (!(ch in m)) m[ch] = k; });
    return m;
  })();
  const pyInitials = (s) => [...String(s || '')].map(ch => PY_INITIAL[ch] || (/[a-z0-9]/i.test(ch) ? ch.toLowerCase() : '')).join('');
  const posterHaystack = (p) => {
    const text = [p.title, secLabel(p.section), ACCOUNT_MAP.sectionShort[p.section] || '', p.section, p.days, p.from,
      p.featured ? '首推 本季首推 featured' : ''].filter(Boolean).join(' ');
    return (text + ' ' + pyInitials(p.title) + ' ' + pyInitials(secLabel(p.section))).toLowerCase();
  };
  const posterMatch = (p, query) => {
    const tokens = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) return true;
    const hay = posterHaystack(p);
    return tokens.every(t => hay.includes(t));
  };
  /* 搜索框：输入即过滤 DOM（不整页重渲染、不丢焦点）；计数显示匹配/总数，已勾选标识保留在卡片上 */
  function posterSearchBox(placeholder, initial, onQuery) {
    const input = h('input', { type: 'search', class: 'poster-search-input', placeholder, value: initial || '',
      oninput: (e) => onQuery(e.target.value) });
    const clear = h('button', { class: 'btn sm', type: 'button', text: '清空',
      onclick: () => { input.value = ''; onQuery(''); input.focus(); } });
    const count = h('span', { class: 'poster-search-count' });
    const box = h('div', { class: 'poster-search' }, input, clear, count);
    box._count = count; box._input = input;
    return box;
  }
  function posterOverLimit(list) {
    const counts = {};
    (list || []).forEach(p => { if (!p) return; const s = p.section || 'qita'; counts[s] = (counts[s] || 0) + 1; if (p.featured) counts.featured = (counts.featured || 0) + 1; });
    for (const [sec, n] of Object.entries(counts)) if (n > POSTER_LIMIT) return { section: sec, count: n };
    return null;
  }
  const BRAND_LABEL = { tongye:'同业服务', mudidi:'目的地接待', qinzi:'亲子品牌', qinnian:'青年品牌', leling:'乐龄品牌', museum:'博物馆精讲', touyun:'投资与运作部', tgo:'TGO部门' };
  const BRAND_ORDER = ['tongye', 'qinzi', 'mudidi', 'qinnian', 'leling', 'museum', 'touyun', 'tgo'];
  /* 账号编号映射（可配置）：登录下拉与各海报页「谁管」标注都从这里生成。
     Eric 确认新编号后只改这里的编号值（服务端账号改名另行同步），不要在别处写死编号。 */
  const ACCOUNT_MAP = {
    admins: ['17', '18'], /* eric 超级管理员：下拉/列表隐藏，手动输入登录 */
    brands: { tongye: '01', qinzi: '02', mudidi: '03', qinnian: '04', leling: '05', museum: '06', touyun: '07', tgo: '08' },
    sections: { xinan: '11', chuanyu: '12', beifang: '13', huanan: '14', qinglv: '15', qita: '16' },
    sectionShort: { xinan: '西南', chuanyu: '川渝', beifang: '北方', huanan: '华南', qinglv: '四季轻旅', qita: '其它' }
  };
  const brandAccount = (bid) => ACCOUNT_MAP.brands[bid] || '';
  const brandOwnerTag = (bid) => bid === 'tongye' ? '同业主管 · 含当季首推' : '品牌管理';
  const sectionOwnerTag = (key) => ACCOUNT_MAP.sections[key] ? '分区管理' : '';
  const myBrands = () => {
    if (!state.me || state.me.admin || state.me.site) return BRAND_ORDER.slice();
    const mine = new Set(state.me.scopes.map(x => x.split(':')[0]));
    return BRAND_ORDER.filter(b => mine.has(b));
  };
  // 分区按品牌：同业用区域分区；其它品牌统一「全部海报」，不让员工选同业分区
  const brandSections = (bid) => bid === 'tongye' ? POSTER_SECS : [['all', '全部海报（当季重点产品）']];
  const mySections = () => {
    if (posterState.brand !== 'tongye') return brandSections(posterState.brand);
    if (!state.me || state.me.admin || state.me.site) return POSTER_SECS;
    const secs = state.me.scopes.filter(x=>x.startsWith('tongye:')).map(x=>x.split(':')[1]);
    return secs.length && !state.me.scopes.includes('tongye') ? POSTER_SECS.filter(([k])=>secs.includes(k)) : POSTER_SECS;
  };
  const postersOnly = () => location.hash === '#posters';

  async function fetchFreshBase() {
    try {
      const r = await fetch('/site/content.json', { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); if (j && j.brand) return j; }
    } catch (_) {}
    const r2 = await fetch('/site/content.js', { cache: 'no-store' });
    const text = await r2.text();
    const fakeWindow = {};
    new Function('window', text)(fakeWindow);
    if (!fakeWindow.SITE_CONTENT) throw new Error('线上 content.js 读取失败');
    return fakeWindow.SITE_CONTENT;
  }
  const tongyeOf = (base) => (base.business || []).find(x => x.id === posterState.brand);
  async function loadPosters(force) {
    if (posterState.list && !force) return;
    if (posterState.loading) return;
    posterState.loading = true;
    try {
      posterState.base = await fetchFreshBase();
      const t = tongyeOf(posterState.base);
      posterState.list = JSON.parse(JSON.stringify((t && t.posters) || []));
      posterState.owners = JSON.parse(JSON.stringify((t && t.sectionOwners) || {}));
    } catch (e) {
      toast('海报载入失败：' + e.message, true);
      posterState.list = posterState.list || [];
    } finally { posterState.loading = false; }
  }
  async function publishPosters() {
    if (!posterState.list) return;
    const over = posterOverLimit(posterState.list);
    if (over) { toast(`「${secLabel(over.section)}」已有 ${over.count} 张，超过上限 ${POSTER_LIMIT} 张：请先删除旧海报，或编辑现有海报更换，再发布。`, true); return; }
    toast('发布中…');
    try {
      const base = await fetchFreshBase();
      const t = tongyeOf(base);
      if (!t) throw new Error('线上内容里找不到该品牌');
      t.posters = posterState.list;
      if (posterState.owners) t.sectionOwners = posterState.owners;
      const r = await api('/api/save', { content: base });
      state.content = base; posterState.base = base;
      markDirty(false);
      toast('海报已发布 ' + new Date(r.savedAt).toLocaleTimeString() + '，前台刷新即生效');
      const st = await api('/api/state'); state.backups = st.backups || []; renderBackups(); renderSide();
    } catch (e) { toast('发布失败：' + e.message, true); }
  }

  /* 二维码自动识别：BarcodeDetector（Chrome/Edge）优先，jsQR CDN 兜底，识别不到手动框选 */
  async function detectQr(file, imgEl) {
    try {
      if ('BarcodeDetector' in window) {
        const det = new BarcodeDetector({ formats: ['qr_code'] });
        const bmp = await createImageBitmap(file);
        const codes = await det.detect(bmp);
        if (codes.length) {
          const bb = codes[0].boundingBox;
          return { x: bb.x / bmp.width, y: bb.y / bmp.height, w: bb.width / bmp.width, h: bb.height / bmp.height };
        }
      }
    } catch (_) {}
    try {
      if (!window.jsQR) {
        await new Promise((resolve, reject) => {
          const s = document.createElement('script');
          s.src = 'jsqr.js'; // 内嵌 jsQR（Apache-2.0），不依赖外网 CDN
          s.onload = resolve; s.onerror = reject;
          document.head.appendChild(s);
        });
      }
      const W = 900, H = Math.round(W * imgEl.naturalHeight / imgEl.naturalWidth);
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d'); ctx.drawImage(imgEl, 0, 0, W, H);
      // 全图 + 上/中/下分段扫描（长海报二维码占比小，分段更易识别）
      const windows = [[0, H], [0, Math.ceil(H * 0.45)], [Math.floor(H * 0.3), Math.ceil(H * 0.45)], [Math.floor(H * 0.58), H - Math.floor(H * 0.58)]];
      for (const [y0, hh] of windows) {
        if (hh < 60) continue;
        const data = ctx.getImageData(0, y0, W, hh);
        const code = window.jsQR(data.data, W, hh);
        if (code && code.location) {
          const pts = [code.location.topLeftCorner, code.location.topRightCorner, code.location.bottomRightCorner, code.location.bottomLeftCorner];
          const xs = pts.map(p => p.x), ys = pts.map(p => p.y + y0);
          return { x: Math.min(...xs) / W, y: Math.min(...ys) / H, w: (Math.max(...xs) - Math.min(...xs)) / W, h: (Math.max(...ys) - Math.min(...ys)) / H };
        }
      }
    } catch (_) {}
    return null;
  }
  const roundBox = (b) => b ? { x: +b.x.toFixed(4), y: +b.y.toFixed(4), w: +b.w.toFixed(4), h: +b.h.toFixed(4) } : null;

  function blankPoster() {
    return { title: '', img: '', section: (mySections()[0]||['xinan'])[0], featured: false, sort: null, fsort: null,
      createdAt: new Date().toISOString().slice(0, 10), price: 0, days: '', from: '', qrBox: null };
  }
  function renderPosterPanel(box) {
    const brands = myBrands();
    if (!brands.includes(posterState.brand)) posterState.brand = brands[0] || 'tongye';
    const brandSel = h('select', { onchange: (e) => { posterState.brand = e.target.value; state.cur = '__posters:' + posterState.brand; posterState.list = null; posterState.editing = -1; posterState.form = null; posterState.featQuery = ''; posterState.listQuery = ''; renderSide(); renderEditor(); } },
      brands.map(b => { const o = h('option', { value: b, text: BRAND_LABEL[b] || b }); if (b === posterState.brand) o.selected = true; return o; }));
    box.append(h('div', { class: 'ed-top' },
      h('h2', { text: posterState.brand === 'tongye' ? `当季重点产品（${brandAccount('tongye')} 同业主管 · 含当季首推）` : '品牌海报 · ' + (BRAND_LABEL[posterState.brand] || posterState.brand) + '（' + brandOwnerTag(posterState.brand) + '）' }), brandSel,
      h('span', { class: 'hint', text: `每板块上限 ${POSTER_LIMIT} 张（含本季首推${posterState.brand === 'tongye' ? '，由 ' + brandAccount('tongye') + ' 同业主管管理，分区账号不管首推' : ''}），满额新增须先删旧或编辑现有更换。只能管理授权范围内的品牌/分区（服务端强制）。改完点「保存并发布海报」。` }),
      h('a', { class: 'btn sm', href: 'https://www.4strip.com/#brand?id=' + posterState.brand, target: '_blank', rel: 'noopener', text: '打开前台品牌页确认 ↗' })));
    if (!posterState.list) {
      box.append(h('div', { class: 'group' }, h('p', { class: 'list-empty', text: '海报载入中…' })));
      loadPosters().then(() => { if (String(state.cur || '').startsWith('__posters:')) renderEditor(); renderSide(); });
      return;
    }
    const list = posterState.list;

    /* --- 本季首推勾选墙（Eric 20261225：01 从各分区已提供海报里勾选进首推，最快） --- */
    const canFeatured = posterState.brand === 'tongye' && state.me && (state.me.admin || state.me.site || (state.me.scopes || []).includes('tongye'));
    if (canFeatured) {
      const feat = list.filter(p => p.featured);
      const fsortKey = (a, b) => {
        const ha = a.fsort != null && a.fsort !== '', hb = b.fsort != null && b.fsort !== '';
        if (ha && hb) return Number(a.fsort) - Number(b.fsort);
        if (ha) return -1; if (hb) return 1;
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      };
      const moveFeatured = (item, dir) => {
        const items = list.filter(p => p.featured).sort(fsortKey);
        const i = items.indexOf(item), j = i + dir;
        if (j < 0 || j >= items.length) return;
        items.forEach((p, k) => { p.fsort = k + 1; });
        [items[i].fsort, items[j].fsort] = [items[j].fsort, items[i].fsort];
        markDirty(); renderEditor();
      };
      const wall = h('div', { class: 'group feat-wall', id: 'featWall' },
        h('div', { class: 'gtitle', text: `★ 本季首推勾选（${brandAccount('tongye')} 同业主管）：从各分区海报里勾选，勾上即进首推` }),
        h('p', { class: 'hint', style: 'margin:0 0 10px;color:#68788A;font-size:13px',
          text: `已选 ${feat.length}/${POSTER_LIMIT} 张（目标至少 10 张${feat.length < 10 ? '，还差 ' + (10 - feat.length) + ' 张' : '，已达标'}）。分区没有合适海报时，用下方「新增海报」自己加，首推选「是」直接进首推。勾选/排序后点底部「保存并发布海报」生效。` }));
      if (!list.length) wall.append(h('p', { class: 'list-empty', text: '同业还没有任何海报，先让各分区录入，或用下方新增表单自己加。' }));
      const grid = h('div', { class: 'feat-grid' });
      const featEmpty = h('p', { class: 'list-empty', text: '没有匹配的海报，换个关键词或清空搜索。' });
      featEmpty.hidden = true;
      const applyFeatFilter = () => {
        let shown = 0;
        grid.querySelectorAll('.feat-card').forEach(card => {
          const hit = posterMatch(card._poster, posterState.featQuery);
          card.style.display = hit ? '' : 'none';
          if (hit) shown++;
        });
        featEmpty.hidden = shown > 0 || !list.length;
        featSearch._count.textContent = posterState.featQuery.trim()
          ? `匹配 ${shown}/${list.length} 张 · 已选首推 ${list.filter(x => x.featured).length}/${POSTER_LIMIT}`
          : `共 ${list.length} 张`;
      };
      const featSearch = posterSearchBox('搜索海报：标题 / 分区 / 拼音首字母，如 潮汕、西南、cs、xn，可空格加多词',
        posterState.featQuery, (q) => { posterState.featQuery = q; applyFeatFilter(); });
      wall.append(featSearch);
      list.slice().sort((a, b) => String(a.section).localeCompare(String(b.section))).forEach((p) => {
        const cb = h('input', { type: 'checkbox', onchange: (e) => {
          if (e.target.checked && list.filter(x => x.featured).length >= POSTER_LIMIT) {
            e.target.checked = false; toast(`本季首推已满 ${POSTER_LIMIT} 张，先取消一张再勾`, true); return;
          }
          p.featured = e.target.checked;
          if (p.featured && (p.fsort == null || p.fsort === '')) p.fsort = list.filter(x => x.featured).length;
          markDirty(); renderEditor();
        } });
        cb.checked = !!p.featured;
        const card = h('label', { class: 'feat-card' + (p.featured ? ' on' : '') },
          h('img', { src: '/site/' + p.img, alt: '', loading: 'lazy' }),
          h('div', { class: 'feat-card-main' },
            h('div', { class: 'feat-card-title', text: p.title }),
            h('div', { class: 'feat-card-meta', text: secLabel(p.section) + (p.featured ? ' · 首推排序 ' + (p.fsort == null ? '空' : p.fsort) : '') })),
          h('span', { class: 'feat-check' }, cb, h('span', { text: p.featured ? '已进首推' : '进首推' })),
          p.featured ? h('span', { class: 'acts' },
            h('button', { class: 'btn sm', type: 'button', title: '首推上移', onclick: (e) => { e.preventDefault(); moveFeatured(p, -1); } }, '↑'),
            h('button', { class: 'btn sm', type: 'button', title: '首推下移', onclick: (e) => { e.preventDefault(); moveFeatured(p, 1); } }, '↓')) : null);
        card._poster = p;
        grid.append(card);
      });
      wall.append(grid, featEmpty);
      applyFeatFilter();
      box.append(wall);
      if (posterState.gotoFeatured) { posterState.gotoFeatured = false; setTimeout(() => { const el = document.getElementById('featWall'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); }
    }
    /* --- 录入/编辑表单 --- */
    const f = posterState.form || blankPoster();
    posterState.form = f;
    const formBox = h('div', { class: 'group poster-form' });
    formBox.append(h('div', { class: 'gtitle', text: posterState.editing >= 0 ? '编辑海报：' + (f.title || '') : '新增海报' }));
    const previewWrap = h('div', { class: 'poster-preview' });
    const previewImg = h('img', { src: f.img ? '/site/' + f.img : '', alt: '' });
    const qrOverlay = h('div', { class: 'poster-qrbox' });
    const drawQr = () => {
      if (f.qrBox) {
        qrOverlay.hidden = false;
        qrOverlay.style.left = (f.qrBox.x * 100) + '%';
        qrOverlay.style.top = (f.qrBox.y * 100) + '%';
        qrOverlay.style.width = (f.qrBox.w * 100) + '%';
        qrOverlay.style.height = (f.qrBox.h * 100) + '%';
      } else qrOverlay.hidden = true;
      qrStatus.textContent = f.qrBox
        ? '已标记二维码（点开海报先放大二维码方便扫码）；在图上拖拽可重新框选'
        : '未标记二维码（点开看全图）；上传后自动识别，也可在图上拖拽框选';
    };
    previewWrap.append(previewImg, qrOverlay);
    /* 手动框选 */
    let dragStart = null;
    previewWrap.addEventListener('pointerdown', (e) => {
      if (!f.img) return;
      const r = previewImg.getBoundingClientRect();
      dragStart = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
      previewWrap.setPointerCapture(e.pointerId);
    });
    previewWrap.addEventListener('pointermove', (e) => {
      if (!dragStart) return;
      const r = previewImg.getBoundingClientRect();
      const cx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const cy = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      f.qrBox = roundBox({ x: Math.min(dragStart.x, cx), y: Math.min(dragStart.y, cy),
        w: Math.abs(cx - dragStart.x), h: Math.abs(cy - dragStart.y) });
      drawQr();
    });
    previewWrap.addEventListener('pointerup', () => {
      if (f.qrBox && (f.qrBox.w < 0.02 || f.qrBox.h < 0.01)) f.qrBox = null;
      dragStart = null; drawQr();
    });
    previewWrap.addEventListener('dragover', (e) => { e.preventDefault(); previewWrap.classList.add('drag-over'); });
    previewWrap.addEventListener('dragleave', () => previewWrap.classList.remove('drag-over'));
    previewWrap.addEventListener('drop', (e) => {
      e.preventDefault(); previewWrap.classList.remove('drag-over');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file || !/^image\//.test(file.type)) { toast('请拖入图片文件', true); return; }
      const dt = new DataTransfer(); dt.items.add(file); fileInput.files = dt.files;
      fileInput.dispatchEvent(new Event('change'));
    });
    const qrStatus = h('span', { class: 'hint', style: 'font-size:12.5px;color:#68788A' });
    const fileInput = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => {
      const file = e.target.files[0]; if (!file) return;
      toast('海报处理中…');
      try {
        const url = URL.createObjectURL(file);
        const tmp = new Image();
        await new Promise((res, rej) => { tmp.onload = res; tmp.onerror = rej; tmp.src = url; });
        const MAXW = 1000;
        const w = Math.min(MAXW, tmp.naturalWidth), hh = Math.round(tmp.naturalHeight * w / tmp.naturalWidth);
        const c = document.createElement('canvas'); c.width = w; c.height = hh;
        c.getContext('2d').drawImage(tmp, 0, 0, w, hh);
        const data = c.toDataURL('image/webp', 0.86);
        const r = await api('/api/upload', { data });
        f.img = r.url; previewImg.src = '/site/' + r.url; imgPath.value = r.url;
        toast('海报已上传，正在识别二维码…');
        const found = await detectQr(file, tmp);
        f.qrBox = roundBox(found);
        drawQr();
        toast(found ? '已自动识别并标记二维码' : '未识别到二维码，可在图上拖拽框选（无二维码不用框）');
        URL.revokeObjectURL(url);
      } catch (err) { toast('上传失败：' + err.message, true); }
      e.target.value = '';
    } });
    const imgPath = h('input', { type: 'text', value: f.img || '', placeholder: '上传后自动填入，也可粘贴已有图片路径', oninput: (e) => { f.img = e.target.value.trim(); previewImg.src = f.img ? '/site/' + f.img : ''; } });
    const textField = (label, key, ph) => h('div', { class: 'field' }, h('label', { text: label }),
      h('input', { type: 'text', value: f[key] == null ? '' : String(f[key]), placeholder: ph || '', oninput: (e) => { f[key] = e.target.value; } }));
    const numField = (label, key, ph) => h('div', { class: 'field' }, h('label', { text: label }),
      h('input', { type: 'number', value: f[key] == null ? '' : f[key], placeholder: ph || '', oninput: (e) => { f[key] = e.target.value === '' ? null : Number(e.target.value); } }));
    formBox.append(
      h('div', { class: 'poster-form-grid' },
        h('div', { class: 'poster-form-left' },
          previewWrap, qrStatus,
          h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' },
            h('button', { class: 'btn sm primary', type: 'button', onclick: () => fileInput.click() }, '上传海报图（也可拖到左侧框）'),
            h('button', { class: 'btn sm', type: 'button', onclick: () => { f.qrBox = null; drawQr(); } }, '清除二维码标记'),
            fileInput),
          h('div', { class: 'field', style: 'margin-top:12px' }, h('label', { text: '图片路径' }), imgPath)),
        h('div', { class: 'poster-form-right' },
          textField('标题（必填）', 'title', '如：万人游潮汕'),
          h('div', { class: 'field' }, h('label', { text: '分区' }),
            h('select', { onchange: (e) => { f.section = e.target.value; } },
              mySections().map(([k, label]) => h('option', { value: k, selected: f.section === k }, label)))),
          h('div', { class: 'field' }, h('label', { text: posterState.brand === 'tongye' ? `本季首推（由 ${brandAccount('tongye')} 同业主管管理；精选位，与区域区重复出现）` : `本季首推（由 ${brandAccount(posterState.brand)} 管理；精选位，在全部海报上方单独成段）` }),
            h('select', { onchange: (e) => { f.featured = e.target.value === 'true'; } },
              h('option', { value: 'false', selected: !f.featured }, '否'),
              h('option', { value: 'true', selected: !!f.featured }, '是，进本季首推'))),
          h('div', { class: 'poster-form-2col' },
            numField(posterState.brand === 'tongye' ? '区域排序（可空，小在前）' : '排序（可空，小在前）', 'sort', '空=新录入在前'),
            numField('首推排序（可空）', 'fsort', '空=新录入在前')),
          h('div', { class: 'poster-form-2col' },
            numField('起价（元/人，0=详询）', 'price'),
            textField('天数', 'days', '如：双飞5日')),
          textField('出发地', 'from', '如：宁波双飞（海报未写可留空）'),
          h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' },
            h('button', { class: 'btn primary', type: 'button', onclick: () => {
              if (!f.title.trim()) { toast('先填标题', true); return; }
              if (!f.img) { toast('先上传海报图', true); return; }
              const item = JSON.parse(JSON.stringify(f));
              item.price = Number(item.price) || 0;
              const prospective = list.slice();
              if (posterState.editing >= 0) prospective[posterState.editing] = item; else prospective.push(item);
              const over = posterOverLimit(prospective);
              if (over) { toast(`「${secLabel(over.section)}」已满 ${POSTER_LIMIT} 张，不能再新增：请先删除一张旧海报，或编辑现有海报更换图片/标题。`, true); return; }
              if (posterState.editing >= 0) list[posterState.editing] = item; else list.push(item);
              posterState.editing = -1; posterState.form = blankPoster();
              markDirty(); renderEditor(); renderSide();
              toast('已加入列表，点「保存并发布海报」正式上线');
            } }, posterState.editing >= 0 ? '保存修改到列表' : '加入列表'),
            posterState.editing >= 0
              ? h('button', { class: 'btn', type: 'button', onclick: () => { posterState.editing = -1; posterState.form = blankPoster(); renderEditor(); } }, '取消编辑')
              : null))));
    box.append(formBox);
    drawQr();
    /* --- 列表（按分区分组） --- */
    const sortKey = (a, b) => {
      const ha = a.sort != null && a.sort !== '', hb = b.sort != null && b.sort !== '';
      if (ha && hb) return Number(a.sort) - Number(b.sort);
      if (ha) return -1; if (hb) return 1;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    };
    const moveInSection = (item, dir) => {
      const secItems = (posterState.brand === 'tongye' ? list.filter(p => p.section === item.section) : list.slice()).sort(sortKey);
      const i = secItems.indexOf(item), j = i + dir;
      if (j < 0 || j >= secItems.length) return;
      secItems.forEach((p, k) => { p.sort = k + 1; });
      const a = secItems[i], bb = secItems[j];
      [a.sort, bb.sort] = [bb.sort, a.sort];
      markDirty(); renderEditor();
    };
    /* --- 分区负责人企业微信 --- */
    if (!posterState.owners) posterState.owners = {};
    const ownerBox = h('div', { class: 'group' },
      h('div', { class: 'gtitle', text: posterState.brand === 'tongye'
        ? '分区负责人企业微信（显示在各分区标题旁，与产品报名码不同）'
        : '品牌负责人企业微信（录入后显示在海报区标题旁，与产品报名码不同；不录入则前台不显示）' }));
    (posterState.brand === 'tongye' ? POSTER_SECS : [['all', (BRAND_LABEL[posterState.brand] || '') + '负责人']]).forEach(([key, label]) => {
      const o = posterState.owners[key] || (posterState.owners[key] = { name: '', role: '', qr: '' });
      const qrImg = h('img', { src: o.qr ? '/site/' + o.qr : '', alt: '', class: 'owner-qr-img' });
      const qrFile = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => {
        const file = e.target.files[0]; if (!file) return;
        toast('企微码处理中…');
        try {
          const url = URL.createObjectURL(file);
          const tmp = new Image();
          await new Promise((res, rej) => { tmp.onload = res; tmp.onerror = rej; tmp.src = url; });
          const w = Math.min(600, tmp.naturalWidth), hh = Math.round(tmp.naturalHeight * w / tmp.naturalWidth);
          const c = document.createElement('canvas'); c.width = w; c.height = hh;
          c.getContext('2d').drawImage(tmp, 0, 0, w, hh);
          const r = await api('/api/upload', { data: c.toDataURL('image/webp', 0.92) });
          o.qr = r.url; qrImg.src = '/site/' + r.url; markDirty();
          toast(label + '负责人企微码已上传，发布后生效');
          URL.revokeObjectURL(url);
        } catch (err) { toast('上传失败：' + err.message, true); }
        e.target.value = '';
      } });
      ownerBox.append(h('div', { class: 'owner-row' },
        h('div', { class: 'owner-sec', text: label + (posterState.brand === 'tongye' && sectionOwnerTag(key) ? ' · ' + sectionOwnerTag(key) : posterState.brand !== 'tongye' ? ' · ' + brandOwnerTag(posterState.brand) : '') }),
        qrImg,
        h('div', { class: 'owner-fields' },
          h('input', { type: 'text', value: o.name || '', placeholder: '负责人姓名', oninput: (e) => { o.name = e.target.value; markDirty(); } }),
          h('input', { type: 'text', value: o.role || '', placeholder: '职务，如：西南区负责人', oninput: (e) => { o.role = e.target.value; markDirty(); } })),
        h('span', { class: 'acts' },
          h('button', { class: 'btn sm', type: 'button', onclick: () => qrFile.click() }, o.qr ? '换企微码' : '上传企微码'),
          o.qr ? h('button', { class: 'btn sm danger', type: 'button', onclick: () => { o.qr = ''; markDirty(); renderEditor(); } }, '清除') : null,
          qrFile)));
    });
    box.append(ownerBox);
    /* 海报列表搜索（各品牌一致：海报多时快速找；过滤只隐藏行，分区无匹配时整组隐藏） */
    const listGroups = [];
    const applyListFilter = () => {
      let shown = 0;
      listGroups.forEach(group => {
        let gShown = 0;
        group.querySelectorAll('.poster-row').forEach(row => {
          const hit = posterMatch(row._poster, posterState.listQuery);
          row.style.display = hit ? '' : 'none';
          if (hit) { shown++; gShown++; }
        });
        group.style.display = (!posterState.listQuery.trim() || gShown > 0) ? '' : 'none';
      });
      listSearch._count.textContent = posterState.listQuery.trim() ? `匹配 ${shown}/${list.length} 张` : `共 ${list.length} 张`;
    };
    const listSearch = posterSearchBox('搜索本品牌海报：标题 / 分区 / 拼音首字母，可空格加多词',
      posterState.listQuery, (q) => { posterState.listQuery = q; applyListFilter(); });
    box.append(h('div', { class: 'group poster-list-search' },
      h('div', { class: 'gtitle', text: '海报列表' }), listSearch));
    brandSections(posterState.brand).forEach(([key, label]) => {
      const items = (key === 'all' ? list.slice() : list.filter(p => p.section === key)).sort(sortKey);
      const group = h('div', { class: 'group' },
        h('div', { class: 'arr-head' }, h('span', { class: 't', text: label + (posterState.brand === 'tongye' && sectionOwnerTag(key) ? ' · ' + sectionOwnerTag(key) : posterState.brand !== 'tongye' ? ' · ' + brandOwnerTag(posterState.brand) : '') }),
          h('span', { class: 'n', text: items.length + '/' + POSTER_LIMIT + ' 张' + (items.length >= POSTER_LIMIT ? '（已满，新增须先删旧或编辑更换）' : '') + (items.length > 6 ? '（前台先显示排序前 6 张，其余折叠展开）' : '') })));
      if (!items.length) group.append(h('p', { class: 'list-empty', text: '暂无海报，前台该区自动隐藏。' }));
      items.forEach((p) => {
        const idx = list.indexOf(p);
        const row = h('div', { class: 'poster-row' },
          h('img', { src: '/site/' + p.img, alt: '', loading: 'lazy' }),
          h('div', { class: 'poster-row-main' },
            h('div', { class: 'poster-row-title', text: p.title }),
            h('div', { class: 'poster-row-meta', text: [
              p.featured ? '★ 本季首推' : '', p.qrBox ? '有二维码' : '无二维码',
              Number(p.price) > 0 ? '¥' + p.price + ' 起/人' : '价格详询',
              p.days || '', p.from || '',
              '排序 ' + (p.sort == null ? '空' : p.sort) + (p.featured ? ' / 首推 ' + (p.fsort == null ? '空' : p.fsort) : '')
            ].filter(Boolean).join(' · ') })),
          h('span', { class: 'acts' },
            h('button', { class: 'btn sm', type: 'button', title: '上移', onclick: () => moveInSection(p, -1) }, '↑'),
            h('button', { class: 'btn sm', type: 'button', title: '下移', onclick: () => moveInSection(p, 1) }, '↓'),
            h('button', { class: 'btn sm', type: 'button', onclick: () => {
              posterState.editing = idx;
              posterState.form = JSON.parse(JSON.stringify(Object.assign(blankPoster(), p)));
              renderEditor();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } }, '编辑'),
            h('button', { class: 'btn sm danger', type: 'button', onclick: () => {
              if (confirm('删除海报「' + p.title + '」？发布后前台即消失。')) {
                list.splice(idx, 1); posterState.editing = -1; posterState.form = blankPoster();
                markDirty(); renderEditor(); renderSide();
              }
            } }, '删除')));
        row._poster = p;
        group.append(row);
      });
      listGroups.push(group);
      box.append(group);
    });
    applyListFilter();
    box.append(h('div', { class: 'group poster-publish' },
      h('p', { class: 'hint', style: 'margin:0 0 12px;color:#68788A;font-size:13px',
        text: `每板块上限 ${POSTER_LIMIT} 张，本季首推现 ${list.filter(p => p.featured).length}/${POSTER_LIMIT} 张；超限服务端会拒绝保存。发布沿用现有链路：自动备份上一版 → 写入 content.json → 前台立即生效。员工专用入口：admin.4strip.com/#posters（登录后只见本页）。` }),
      h('button', { class: 'btn primary', type: 'button', onclick: publishPosters }, '保存并发布海报'),
      h('button', { class: 'btn', type: 'button', style: 'margin-left:8px', onclick: async () => {
        if (state.dirty && !confirm('有未发布的修改，确定放弃并重新载入线上版本？')) return;
        posterState.list = null; posterState.editing = -1; posterState.form = blankPoster();
        markDirty(false); renderEditor();
      } }, '放弃修改，重新载入')));
  }

  /* ---------- 启动 / 登录 ---------- */
  async function boot() {
    const st = await api('/api/state');
    state.content = st.content; state.backups = st.backups || []; state.preview = st.preview || ''; state.me = st.me || null;
    if (state.me && !state.me.admin) { state.cur = '__kb_dashboard'; posterState.brand = myBrands()[0] || 'tongye'; const bk = document.querySelector('.backups'); if (bk) bk.hidden = true; }
    markDirty(false);
    document.body.classList.remove('login-mode');
    $('#app').hidden = false;
    const pl = $('#previewLink'); pl.href = state.preview;
    if (postersOnly() && myBrands().length) { state.cur = '__posters:' + myBrands()[0]; posterState.brand = myBrands()[0]; }
    else {
      const hc = curFromHash();
      if (hc && isKnownCur(hc)) { state.cur = hc; expandGroupsForCur(hc); if (hc.startsWith('__posters:')) { const bid = hc.slice('__posters:'.length); if (myBrands().includes(bid)) posterState.brand = bid; } }
      else if (!state.cur || !(state.cur in state.content)) state.cur = '__kb_dashboard'; // 登录直达我的看板（Eric 20261225）
    }
    renderSide(); renderOverview(); renderEditor(); renderBackups();
    loadPosters().then(() => renderSide());
  }

  // 登录页部门下拉：选中自动填账号（只填账号，口令仍由本人输入）；手动改账号时下拉同步/清空
  const pwEyeBtn = $('#pwEye');
  if (pwEyeBtn) pwEyeBtn.addEventListener('click', () => { const inp = $('#pw'); const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; pwEyeBtn.classList.toggle('on', show); inp.focus(); });
  const unSelect = $('#unSelect');
  if (unSelect) {
    // 选项由 ACCOUNT_MAP 生成（编号可配置，换号只改映射）；只显示部门与账号，不含任何口令信息
    const mkGroup = (label, entries) => {
      const g = document.createElement('optgroup'); g.label = label;
      entries.forEach(([value, text]) => { const o = document.createElement('option'); o.value = value; o.textContent = text; g.append(o); });
      unSelect.append(g);
    };
    /* 旧编号已退役：登录页不再提供旧编号下拉，一律姓名拼音（也可输中文姓名） */
    unSelect.hidden = true;
    unSelect.addEventListener('change', () => {
      if (unSelect.value) { $('#un').value = unSelect.value; $('#pw').focus(); }
    });
    $('#un').addEventListener('input', () => {
      const v = $('#un').value.trim();
      unSelect.value = [...unSelect.options].some(o => o.value === v) ? v : '';
    });
  }

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('#loginMsg'); msg.textContent = '';
    try {
      const lr = await api('/api/login', { username: $('#un').value.trim(), password: $('#pw').value });
      $('#pw').value = '';
      if (lr.mustChange) { const ok = await forceChangePassword(lr.name ? lr.name + '（' + lr.username + '）' : (lr.username || $('#un').value.trim())); if (!ok) { await api('/api/logout', {}); msg.textContent = '须先改密才能进入后台。'; return; } }
      await boot();
    } catch (err) {
      if (err.status === 503) msg.textContent = '后台还没设置口令：服务器上先运行 `node server.js passwd`。';
      else if (err.status === 429) msg.textContent = '失败次数过多，请 ' + Math.ceil((err.data.retryIn || 900) / 60) + ' 分钟后再试。';
      else if (err.data && err.data.error === 'pinyin_only' || err.data.error === 'legacy_retired') msg.textContent = err.data.message;
      else if (err.status === 401) msg.textContent = '口令不对' + (err.data.left ? '，还可试 ' + err.data.left + ' 次' : '');
      else msg.textContent = '登录失败：' + err.message;
    }
  });
  $('#btnSave').addEventListener('click', async () => {
    if (String(state.cur || '').startsWith('__posters:')) { publishPosters(); return; }
    toast('发布中…');
    try { const r = await api('/api/save', { content: state.content }); markDirty(false); toast('已发布 ' + new Date(r.savedAt).toLocaleTimeString()); const st = await api('/api/state'); state.backups = st.backups || []; renderBackups(); renderOverview(); }
    catch (e) { toast('发布失败：' + e.message, true); }
  });
  $('#btnReload').addEventListener('click', async () => {
    if (state.dirty && !confirm('有未发布的修改，确定放弃并重新载入？')) return;
    try { await boot(); toast('已重新载入'); } catch (e) { toast(e.message, true); }
  });
  $('#btnLogout').addEventListener('click', async () => {
    await api('/api/logout', {});
    document.body.classList.add('login-mode'); $('#app').hidden = true; state.content = null;
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); $('#btnSave').click(); }
  });

  (async () => {
    try { await boot(); }
    catch (err) {
      if (err.status !== 401) $('#loginMsg').textContent = '无法连接后台：' + err.message;
    }
  })();
})();
