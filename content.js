/* ============================================================
 * 四季游文旅集团官网 · 内容数据源（单一真源）
 * ------------------------------------------------------------
 * AI 管理说明：
 * 1. 全站文字、图片、品牌、新闻、联系方式都在这个文件里。
 * 2. 修改后只需替换本文件，无需改动 index.html / app.js / style.css。
 * 3. 图片路径一律用相对路径（img/xxx.webp），这样根域名部署与
 *    GitHub Pages 子路径预览（/4strip-website/）都能正常显示。
 * 4. 日期格式统一 YYYY-MM-DD。
 * 5. 品牌措辞：禁用「银发 / 适老 / 老年」，统一用「乐龄」；老友记 slogan「老友记 老好玩儿」。
 * ============================================================ */
window.SITE_CONTENT = {
  brand: {
    name: "四季游文旅集团",
    nameEn: "SIJIYOU CULTURE & TOURISM GROUP",
    slogan: "用温暖陪伴每一段旅程",
    founded: 2013,
    hq: "浙江·宁波"
  },

  // 顶部导航（sub 为二级下拉菜单，href 可带筛选参数，如 #news?cat=honor）
  nav: [
    { label: "首页", href: "#home" },
    {
      label: "集团介绍", href: "#about",
      sub: [
        { label: "四季游简介", href: "#about?sec=intro" },
        { label: "荣誉历程", href: "#about?sec=history" },
        { label: "企业文化", href: "#about?sec=culture" },
        { label: "组织架构", href: "#about?sec=org" }
      ]
    },
    {
      label: "业务平台", href: "#business",
      sub: [
        { label: "同业服务", href: "#brand?id=tongye", logo: "img/logo-official-alpha-v2.png" },
        { label: "目的地接待", href: "#brand?id=mudidi", logo: "img/logo-official-alpha-v2.png" },
        { label: "亲子品牌", href: "#brand?id=qinzi", logo: "img/brand-sijidou-v2.png" },
        { label: "青年品牌", href: "#brand?id=qinnian", logo: "img/brand-qingyu-v2.png" },
        { label: "乐龄品牌", href: "#brand?id=leling", logo: "img/brand-laoyouji-v4.png" },
        { label: "博物馆精讲", href: "#brand?id=museum", logo: "img/brand-museum-v1.png" },
        { label: "TGO部门", href: "#brand?id=tgo", logo: "img/logo-official-alpha-v2.png" },
        { label: "投资与运作部", href: "#brand?id=touyun", logo: "img/logo-official-alpha-v2.png" }
      ]
    },
    {
      label: "新闻资讯", href: "#news",
      sub: [
        { label: "四季游资讯", href: "#news?cat=info" },
        { label: "四季荣誉", href: "#news?cat=honor" },
        { label: "四季时光", href: "#news?cat=time" },
        { label: "四季公益", href: "#news?cat=charity" }
      ]
    },
    {
      label: "商务合作", href: "#cooperation",
      sub: [
        { label: "合作方向", href: "#cooperation" },
        { label: "品牌活动", href: "#cooperation?cat=brand" },
        { label: "主题活动", href: "#cooperation?cat=theme" }
      ]
    },
    { label: "投资与运作", href: "#brand?id=touyun", hidden: true },
    { label: "联系我们", href: "#contact" }
  ],

  // 首页 Hero（大图轮播）
  hero: [
    { img: "img/hero-sea-b2-1600.webp", lqip: "data:image/webp;base64,UklGRsgAAABXRUJQVlA4ILwAAACQBQCdASoYAA8APrVInkmnJCKhMAgA4BaJbACdIE36z5/8WtK7S3xqkOj329c/aRbPYHUpAAD+VbzVyGO+/71XwyVM0fbwiklXqzdt5rGmK0Of35JVzxBuatwnXPCKmblr03rTNrvVbtXtVty8j5cxNDkaBv/Om8ibufU42zWAhHRz2cttrwm/ldGpWkOejFCSx95EbS5Z38CQoKlWXLzyjsNDdMUOR7/RVOW/zKZmVG9i2d15c709oQAAAA==", title: "山海之间 · 四季皆游", sub: "用温暖陪伴每一段旅程" },
    { img: "img/hero-mountain-b2-1600.webp", lqip: "data:image/webp;base64,UklGRtQAAABXRUJQVlA4IMgAAADQBACdASoYAA8APrVInkmnJCKhMAgA4BaJZQCdMoAvQTOIsWYxOJ07/+LWyZjMAADOKFaOS26jlIF+dh7DkcbG/FMS1ZXsuDLUhelgJrTQMhbISk9LJYnWpuIuUcX7JbJUFE2XG7kdPZ+vlX32K043KwTxku9zBJ4sU/x72rtOeYyUhUKYGzZypG8lbpg0FJwPtDcjs1IBQ6kkqjpF5pA4414xONyybV5gOw6jsLipTwB6b/z6Sp0vXh/F/Wd5nDSCRm1sgYo8AA==", title: "全域旅游 · 目的地接待", sub: "贵州 · 四川 · 浙江 · 入境业务部" },
    { img: "img/hero-sky-c2-1600.webp", lqip: "data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAABQBACdASoYAA8APrVKn0onJCKhsAgA4BaJbACdMoMlsn/AbPRQZModGhJgAP72MEUxDgsaOzsS2oI1Ft84Qtj1ZrtVP3EsGCfpAYlnP5AY5x9l180XZCY3PQXv9RbJ1rhwhwzW1E2KHhkseQiQE256CG3z3OIgrlPitcOEAAA=", title: "多元品牌 · 创新未来", sub: "亲子 · 青年 · 乐龄 · 出境 · 入境 全栈品牌矩阵" }
  ],
  heroCta: {
    primary: { label: "了解集团业务", href: "#business" },
    secondary: { label: "商务合作", href: "#cooperation" }
  },

  // 关于集团
  about: {
    introImage: "img/about-sea-group-opt.webp",
    lead: "四季游文旅集团成立于2013年，总部坐落于浙江宁波，历经十余年发展，现已成长为涵盖产业投资设计运营、全域旅游规划设计、目的地接待及旅游资源产品批发的一体化全生态链文旅集团。",
    body: "目前集团拥有近200名员工，设有贵州、四川分公司，荣获浙江省四星级旅行社、浙江省百强旅行社等多项荣誉。我们的愿景是「做百年文旅品牌」，致力于用温暖的服务陪伴每一段旅程。",
    brandMatrix: "集团旗下拥有多元品牌矩阵：四季豆亲子、青遇青年社交旅行、私享家高定旅行、老友记俱乐部等；同时拥有四季环旅出境旅游批发品牌及以成都为港口的西南入境旅游接待品牌 4Strip，以满足不同客户的多样化需求，精准服务旅游行业细分市场。",
    philosophy: "公司秉持「以人为本，为社会创造价值」的经营理念，通过数字化与智能化管理，为客户提供标准化与个性化并行的高品质服务。凭借专业团队与创新思维，四季游将持续引领文旅行业潮流，实现更高的价值。",
    stats: [
      { num: "2013", label: "创立于浙江宁波" },
      { num: "200+", label: "专业团队成员" },
      { num: "6+", label: "目的地分公司" },
      { num: "100+", label: "荣誉与资质" }
    ],
    timeline: [
      { year: "2013", text: "总部成立于浙江" },
      { year: "2017", text: "贵州四季游成立" },
      { year: "2019", text: "公司营收突破亿元" },
      { year: "2021", text: "启程（私享家）/ 星期五行走课堂 / 宁波50强旅行社" },
      { year: "2022", text: "四季豆亲子 / 老友记 / 青遇 / 四川四季游成立，总部评为四星旅行社" },
      { year: "2023", text: "成立TGO部门，评选为浙江省百强、浙江省新锐旅行社" },
      { year: "2024", text: "鄞州区十佳优秀旅行社、九元航空最佳合作商" },
      { year: "2025", text: "正式成立集团公司、获「宁波文旅推荐官」与「文旅焕新奖」" },
      { year: "2026", text: "企业投资多个文旅运营项目，董事长当选鄞州区政协委员（区工商联执委、首南商会理事）" },
      { year: "2027", text: "新征程" }
    ],
    culture: [
      { k: "愿景", v: "做百年文旅品牌" },
      { k: "使命", v: "用温暖陪伴每一段旅程" },
      { k: "理念", v: "以人为本，做为社会创造价值的文旅企业" }
    ],
    // 组织架构（依据集团公开信息整理：总部 + 分公司 + 业务中心/品牌）
    org: [
      { group: "总部", items: ["浙江四季游文旅集团（宁波总部）"] },
      { group: "分公司", items: ["贵州四季游", "四川四季游", "浙江四季游"] },
      { group: "业务中心", items: ["同业服务中心", "目的地接待中心", "入境业务部 4Strip", "TGO 四季导行家"] },
      { group: "品牌矩阵", items: ["四季豆亲子", "星期五行走课堂", "青遇青年社交旅行", "老友记俱乐部", "私享家高定旅行", "四季环旅"] }
    ]
  },

  // 业务平台（img 使用无叠字的干净实拍图）
  business: [
    {
      id: "tongye", tier: "core", name: "同业服务", en: "WHOLESALE",
      logo: "img/logo-official-alpha-v2.png",
      desc: "国内 · 轻旅",
      detail: "深耕十余年的旅游综合批发商，一手地接、航空、景区资源，与国航、东航、南航、长龙、多彩贵州、九元等长期战略合作。",
      img: "img/7d5b9809ca.webp",
      products: [
        { title: "国内同业批发", tagline: "贵州出发，扩展四川、重庆、新疆、西藏、云南等国内目的地", tags: ["同业", "一手资源"], img: "img/7d5b9809ca.webp", price: 0 },
        { title: "四季轻旅", tagline: "汽车线 · 高铁线 · 海岛线，华东与舟山全域接待", tags: ["轻旅", "天天发"], img: "img/c433245db3.webp", price: 0 }
      ],
      // 当季重点产品海报（20261225p）：section 分区 / featured 进本季首推（与区域区重复出现）
      // sort 区域排序、fsort 首推排序（均可空：空按 createdAt 新→旧）；price 为起价（元/人，0=不显示）
      // qrBox 二维码归一化坐标 {x,y,w,h}，null=无二维码（点开看全图；有码点开先放大二维码）
      // 后台「当季重点产品海报」面板维护本数组，发布后以 content.json 覆盖为准。
      // 各分区负责人企业微信（后台海报面板录入：姓名/职务/企微码图；空=前台显示待录入占位，不画假码）
      sectionOwners: {
        xinan: { name: "", role: "", qr: "" },
        chuanyu: { name: "", role: "", qr: "" },
        beifang: { name: "", role: "", qr: "" },
        huanan: { name: "", role: "", qr: "" },
        qinglv: { name: "", role: "", qr: "" }
      },
      // 同业中心对接联系人（20261228b）：sections 决定出现在哪个海报分区标题下（可多区重复出现）；
      // group: jidiao 计调 / lead 统筹 / sales 销售（销售区在海报区后单独成段）。
      // 公开姓名/岗位/部门/邮箱/企业微信二维码/公司发放手机号（Eric 2026-12-28确认公开）。
      contacts: [
        { name: "王成琳", role: "团队计调", dept: "同业中心计调", group: "jidiao", email: "wangchenglin@4strip.com", phone: "15990232630", qr: "img/qr-ty-wangchenglin.jpg", sections: ["chuanyu"], note: "四川 · 台州出港（含义乌市场）" },
        { name: "欧阳莉平", role: "团队计调", dept: "同业中心计调", group: "jidiao", email: "ouyangliping@4strip.com", phone: "13957434869", qr: "img/qr-ty-ouyangliping.jpg", sections: ["chuanyu"], note: "四川 · 宁波团队+散客 / 西昌项目" },
        { name: "张运树", role: "散客计调", dept: "同业中心计调", group: "jidiao", email: "zhangyunshu@4strip.com", phone: "17855850241", qr: "img/qr-ty-zhangyunshu.jpg", sections: ["chuanyu"], note: "四川 · 宁波散客 / 西昌项目" },
        { name: "胡丽清", role: "团队计调", dept: "同业中心计调", group: "jidiao", email: "huliqing@4strip.com", phone: "13586624399", qr: "img/qr-ty-huliqing.jpg", sections: ["chuanyu", "beifang"], note: "重庆团队 / 东北 · 北京团队" },
        { name: "陈琦", role: "散客计调", dept: "同业中心计调", group: "jidiao", email: "chenqi@4strip.com", phone: "13456119063", qr: "img/qr-ty-chenqi.jpg", sections: ["chuanyu", "beifang"], note: "重庆散客 / 东北 · 北京散客" },
        { name: "朱丽萍", role: "团队计调", dept: "同业中心计调", group: "jidiao", email: "zhuliping@4strip.com", phone: "13884496432", qr: "img/qr-ty-zhuliping.jpg", sections: ["xinan", "beifang"], note: "贵州台州出港 · 宁波团队 / 新疆团队" },
        { name: "蔡永波", role: "散客计调", dept: "同业中心计调", group: "jidiao", email: "caiyongbo@4strip.com", phone: "15168563214", qr: "img/qr-ty-caiyongbo.jpg", sections: ["xinan", "beifang"], note: "贵州台州 · 宁波散客 / 新疆散客" },
        { name: "胡蓓芬", role: "团队计调", dept: "同业中心计调", group: "jidiao", email: "hubeifen@4strip.com", phone: "17855850429/13957406615", qr: "img/qr-ty-hubeifen.jpg", sections: ["xinan"], note: "云南 / 贵州团队" },
        { name: "方佩峰", role: "散客计调", dept: "同业中心计调", group: "jidiao", email: "fangpeifeng@4strip.com", phone: "13345981885", qr: "img/qr-ty-fangpeifeng.jpg", sections: ["xinan"], note: "贵州 · 宁波散客" },
        { name: "方凯玲", role: "团散计调", dept: "同业中心计调", group: "jidiao", email: "fangkailing1@4strip.com", phone: "17855856664", qr: "img/qr-ty-fangkailing1.jpg", sections: ["huanan", "beifang"], note: "广东 / 西北" },
        { name: "王滨", role: "浙江公司副总经理 / 同业中心统筹", dept: "浙江公司 · 同业中心", group: "lead", email: "wangbin@4strip.com", phone: "13586607995", qr: "img/qr-ty-wangbin.jpg", sections: ["featured", "qita", "qinglv"], note: "同业中心统筹" },
        { name: "肖利松", role: "部门主管", dept: "同业中心销售", group: "sales", email: "xiaolisong@4strip.com", phone: "15325580218", qr: "img/qr-ty-xiaolisong.jpg", sections: [], note: "台州区域销售" },
        { name: "孙华兴", role: "业务主管", dept: "同业中心销售", group: "sales", email: "sunhuaxing@4strip.com", phone: "13777002179", qr: "img/qr-ty-sunhuaxing.jpg", sections: [], note: "鄞州 · 奉化 · 象山 · 宁海 · 舟山" },
        { name: "张运藤", role: "业务员", dept: "同业中心销售", group: "sales", email: "zhangyunteng@4strip.com", phone: "17855850423", qr: "img/qr-ty-zhangyunteng.jpg", sections: [], note: "江北 · 慈溪 · 余姚 · 绍兴" },
        { name: "郑勇", role: "业务主管", dept: "同业中心销售", group: "sales", email: "zhengyong@4strip.com", phone: "13905742370", qr: "img/qr-ty-zhengyong.jpg", sections: [], note: "海曙 · 北仑 · 镇海" }
      ],
      posters: [
        { title: "祥羊迎春 · 福满乾坤", img: "img/tongye-poster-cover-v1.svg", section: "qita", featured: true, sort: 1, fsort: 1, createdAt: "2026-12-25", price: 0, days: "2027 春节产品汇总", from: "", qrBox: { x: 0.4038, y: 0.4789, w: 0.2088, h: 0.1233 } },
        { title: "万人游潮汕", img: "img/tongye-poster-chaoshan-v1.svg", section: "huanan", featured: true, sort: 1, fsort: 2, createdAt: "2026-12-25", price: 1690, days: "5日", from: "宁波动车往返厦门", qrBox: { x: 0.7612, y: 0.6224, w: 0.1425, h: 0.0728 } },
        { title: "遇见腾冲", img: "img/tongye-poster-tengchong-v1.svg", section: "xinan", featured: true, sort: 1, fsort: 3, createdAt: "2026-12-25", price: 2990, days: "双飞6日", from: "宁波双飞", qrBox: { x: 0.7825, y: 0.5226, w: 0.1238, h: 0.0461 } },
        { title: "爆款港澳六城", img: "img/tongye-poster-gangao-v1.svg", section: "huanan", featured: true, sort: 2, fsort: 4, createdAt: "2026-12-25", price: 2490, days: "双飞5日", from: "宁波双飞 · 惠州进出", qrBox: null },
        { title: "宁波—乐山直飞首航", img: "img/tongye-poster-leshan-v1.svg", section: "chuanyu", featured: true, sort: 3, fsort: 5, createdAt: "2026-12-25", price: 0, days: "1月22日盛大首航", from: "宁波直飞", qrBox: null },
        { title: "出发！去贵州过年", img: "img/tongye-poster-guizhou-gonyear-v1.svg", section: "xinan", featured: true, sort: 3, fsort: 6, createdAt: "2026-12-25", price: 5390, days: "纯玩5日 · 春节限定", from: "", qrBox: { x: 0.7475, y: 0.8696, w: 0.1362, h: 0.0635 } },
        { title: "三阳开泰 · 天府贺岁", img: "img/tongye-poster-sanyang-v1.svg", section: "chuanyu", featured: true, sort: 1, fsort: 7, createdAt: "2026-12-25", price: 6390, days: "4晚5天", from: "", qrBox: null },
        { title: "雪遇喀伊 · 新疆", img: "img/tongye-poster-xueyu-v1.svg", section: "beifang", featured: true, sort: 1, fsort: 8, createdAt: "2026-12-25", price: 5990, days: "9晚10日", from: "乌鲁木齐起止", qrBox: { x: 0.0675, y: 0.9215, w: 0.1163, h: 0.0531 } },
        { title: "九点贵州 HELLO 2027", img: "img/tongye-poster-jiudian-guizhou-v1.svg", section: "xinan", featured: false, sort: 2, fsort: null, createdAt: "2026-12-25", price: 4790, days: "5日", from: "", qrBox: { x: 0.8062, y: 0.3691, w: 0.1125, h: 0.0371 } },
        { title: "蜀童行 · 成都春节亲子", img: "img/tongye-poster-shutong-v1.svg", section: "chuanyu", featured: false, sort: 2, fsort: null, createdAt: "2026-12-25", price: 5690, days: "双飞6天5晚", from: "", qrBox: null },
        { title: "冰湖逐橙 · 北疆双湖", img: "img/tongye-poster-binghu-v1.svg", section: "beifang", featured: false, sort: 2, fsort: null, createdAt: "2026-12-25", price: 4090, days: "7晚8日", from: "乌鲁木齐起止", qrBox: { x: 0.0675, y: 0.9215, w: 0.1175, h: 0.0525 } },
        { title: "久居喀禾 · 阿勒泰", img: "img/tongye-poster-jiuju-v1.svg", section: "beifang", featured: false, sort: 3, fsort: null, createdAt: "2026-12-25", price: 3990, days: "5晚6日", from: "阿勒泰起止", qrBox: { x: 0.0688, y: 0.9221, w: 0.1125, h: 0.0519 } },
        { title: "雪境双栖 · 北疆双湖", img: "img/tongye-poster-xuejing-v1.svg", section: "beifang", featured: false, sort: 4, fsort: null, createdAt: "2026-12-25", price: 4590, days: "7晚8日", from: "乌鲁木齐起止", qrBox: { x: 0.0675, y: 0.9209, w: 0.1162, h: 0.0558 } }
      ]
    },
    {
      id: "mudidi", tier: "core", name: "目的地接待", en: "DESTINATION",
      logo: "img/logo-official-alpha-v2.png",
      desc: "贵州 · 四川 · 浙江 · 入境业务部",
      detail: "贵州、四川、浙江三地分公司联动，并设入境业务部 4Strip，提供从资源直采到落地执行的一站式地接服务。",
      img: "img/db2811ba4c-opt.webp",
      products: [
        { group: "浙江地接 · 浙江四季游", title: "浙江目的地接待", tagline: "研学、亲子、商旅、海岛，长三角一站式地接", tags: ["浙江", "地接"], img: "img/mudidi-banner-v2.webp", price: 0 },
        { group: "浙江地接 · 浙江四季游", title: "书藏古今 · 民国故里", tagline: "宁波 + 溪口 | 2 日游 · 2-6 人小包团 · 一家一车 · 天天发班 | 4 人立减 400 元、6 人立减 600 元", tags: ["浙江地接", "2日游", "小包团"], img: "img/zj-line-ningbo-xikou-v1.webp", price: 1480, cta: "wecom" },
        { group: "浙江地接 · 浙江四季游", title: "书藏古今 · 海天佛国", tagline: "宁波 + 舟山 | 2 日游 · 2-6 人小包团 · 一家一车 · 天天发班 | 4 人立减 400 元、6 人立减 600 元", tags: ["浙江地接", "2日游", "小包团"], img: "img/zj-line-ningbo-zhoushan-v1.webp", price: 1480, cta: "wecom" },
        { group: "浙江地接 · 浙江四季游", title: "民国故里 · 海天佛国", tagline: "溪口 + 舟山 | 2 日游 · 2-6 人小包团 · 一家一车 · 天天发班 | 4 人立减 400 元、6 人立减 600 元", tags: ["浙江地接", "2日游", "小包团"], img: "img/zj-line-xikou-zhoushan-v1.webp", price: 1680, cta: "wecom" },
        { group: "浙江地接 · 浙江四季游", title: "书藏古今 · 民国故里 · 海天佛国", tagline: "溪口 + 舟山 + 宁波 | 3 日游 · 2-6 人小包团 · 一家一车 · 天天发班 | 4 人立减 400 元、6 人立减 800 元", tags: ["浙江地接", "3日游", "小包团"], img: "img/zj-line-3day-v1.webp", price: 2380, cta: "wecom" },
        { group: "浙江地接 · 浙江四季游", title: "浙江地接 · 企业微信客服", tagline: "扫码添加企业微信客服，聊聊线路、报价与落地接待", tags: ["浙江地接", "扫码咨询"], img: "img/qr-wecom-xiaoshi.webp", price: 0, qrCard: true, cta: "wecom" },
        { group: "贵州地接 · 贵州四季游", title: "贵州目的地接待", tagline: "深度游、红培、康养，贵州接待量排名前十的地接团队", tags: ["贵州", "地接"], img: "img/db2811ba4c-opt.webp", price: 0 },
        { group: "四川地接 · 四川四季游", title: "四川目的地接待", tagline: "全川及西南线路地接，每团定制、品质线路", tags: ["四川", "地接"], img: "img/c2feb9dab6.webp", price: 0 },
        { group: "入境业务部 · 4Strip", title: "入境业务部 4Strip", tagline: "四时中国，风景不同——向全球客户介绍中国旅行", tags: ["入境", "4Strip"], img: "img/c5ccb8cbdf.webp", price: 0 }
      ]
    },
    {
      id: "qinzi", tier: "brand", name: "亲子品牌", en: "FAMILY",
      logo: "img/brand-sijidou-v2.png",
      desc: "四季豆亲子 · 星期五行走课堂",
      detail: "跟着课本去旅行，在行走中打开孩子的世界。",
      img: "img/babcb93c80-opt.webp",
      // 2026-12-23 按 ERIC 提供替换为冬令营海报线路（6 条）：竖版海报 poster:true，价格显「价格详询」，
      // cta:"wecom" → 卡片按钮改「联系品牌顾问」直接拉起品牌直连的顾问微信码。
      products: [
        { title: "西双版纳-雨林秘境", tagline: "亲子旅程 | 雨林徒步 | 探秘野象谷 | 打卡星光夜市 | 探访曼听御花园", tags: ["四季豆冬令营", "西双版纳"], img: "img/qinzi-prod-banna-v1.webp", price: 0, poster: true, cta: "wecom" },
        { title: "崇左秘境-北海追鲸", tagline: "亲子旅程 | 山水牧歌 | 伏那秘境 | 德天瀑布 | 观察白头叶猴", tags: ["四季豆冬令营", "崇左"], img: "img/qinzi-prod-chongzuo-v1.webp", price: 0, poster: true, cta: "wecom" },
        { title: "惹味岭南-年味天花板", tagline: "亲子旅程 | 守护烧鹅 | 祖庙醒狮 | 龙舟划水 | 长隆乐园嗨翻天 | 过个闹腾年", tags: ["四季豆冬令营", "佛山"], img: "img/qinzi-prod-lingnan-v1.webp", price: 0, poster: true, cta: "wecom" },
        { title: "童趣沙漠", tagline: "亲子旅程 | 贺兰山追踪 | 西夏陵探秘 | 回族非遗手作 | 沙漠星星酒店 | 趣玩沙坡头", tags: ["四季豆冬令营", "宁夏"], img: "img/qinzi-prod-shimo-v1.webp", price: 0, poster: true, cta: "wecom" },
        { title: "魔法北京-环球版本", tagline: "亲子旅程 | 环球嗨体验 | 阅览世界文化遗产 | 走进清北 | 胡同文化体验 | 京味特色美食", tags: ["四季豆冬令营", "北京"], img: "img/qinzi-prod-beijing-v1.webp", price: 0, poster: true, cta: "wecom" },
        { title: "雪境之巅-顶奢长白山", tagline: "亲子旅程 | 铛铛车漫游“小首尔” | 一站式玩转冰雪 | 长白山北坡深度游", tags: ["四季豆冬令营", "长白山"], img: "img/qinzi-prod-changbaishan-v1.webp", price: 0, poster: true, cta: "wecom" }
      ],
      weapp: { name: "四季豆亲子", appId: "", ghId: "" }, productsFeed: "" // 小程序产品同步接口（JSON），填上后官网产品展示自动同步
    },
    {
      id: "qinnian", tier: "brand", name: "青年品牌", en: "YOUTH",
      logo: "img/brand-qingyu-v2.png",
      desc: "青遇",
      detail: "青年社交旅行，让旅途成为相遇的起点。",
      img: "img/789226f40c.webp",
      products: [
        { title: "青年活动定制", tagline: "班级团建 / 社团团建 / 粉丝见面会 / 市集 / 音乐节", tags: ["青遇", "活动"], img: "img/41c3a4c9ee.webp", price: 0 },
        { title: "青年短途旅行", tagline: "两天一夜周边游，酒店 + 定制产品", tags: ["青遇", "短途"], img: "img/789226f40c.webp", price: 0 },
        { title: "青年户外定制", tagline: "彩虹跑 / 城市定向 / 徒步 / 攀岩 / 桨板 / 骑行 / 溯溪", tags: ["青遇", "户外"], img: "img/c433245db3.webp", price: 0 }
      ]
    },
    {
      id: "leling", tier: "brand", name: "乐龄品牌", en: "GOLDEN YEARS",
      logo: "img/brand-laoyouji-v4.png",
      desc: "老友记",
      detail: "老友记，老好玩儿——为乐龄朋友打造的高品质兴趣旅行俱乐部。",
      img: "img/ccaf860628.webp",
      weapp: { name: "老友记老好玩", appId: "wx9561ccfb728f7597", ghId: "" }, productsFeed: "", // 小程序产品同步接口（JSON），填上后官网产品展示自动同步
      products: [
        { title: "文化沙龙与主题讲座", tagline: "定期举办文化沙龙、主题艺术讲座与文艺活动", tags: ["老友记", "活动"], img: "img/ccaf860628.webp", price: 0 },
        { title: "国内外文化旅游", tagline: "为老朋友定制组织国内外文化旅游，专业生活管家全程跟踪", tags: ["老友记", "出游"], img: "img/c5ccb8cbdf.webp", price: 0 },
        { title: "旅居养生服务", tagline: "中高端商务酒店或度假型酒店，欢迎仪式与升级晚宴", tags: ["老友记", "旅居"], img: "img/c2feb9dab6.webp", price: 0 }
      ]
    },
    {
      id: "museum", tier: "brand", name: "博物馆精讲", en: "MUSEUM TALKS",
      logo: "img/brand-museum-v1.png",
      desc: "两小时，把一座博物馆讲成一部宁波史",
      detail: "不是带客人进馆，而是把宁波的七千年，讲给他听。小团精讲，一馆一主线，2027 年陆续开放预约。",
      img: "img/museum-talk-v1.webp",
      products: [
        { title: "宁波博物馆 · 城市与海丝", tagline: "瓦爿墙建筑 → 河姆渡文化 → 越窑青瓷 → 海上丝路", tags: ["精讲", "散客主力"], img: "img/museum-talk-v1.webp", price: 0 },
        { title: "天一阁博物院 · 藏书与书香", tagline: "范钦与藏书智慧 · 450 年藏书传奇 · 碑林与园林", tags: ["精讲", "文化深度"], img: "img/1e777e72ef.webp", price: 0 },
        { title: "河姆渡遗址博物馆 · 七千年前的江南", tagline: "稻作起源 · 干栏式建筑榫卯 · 双鸟朝阳", tags: ["精讲", "研学旗舰"], img: "img/c433245db3.webp", price: 0 },
        { title: "宁波帮博物馆 · 商帮与家国", tagline: "宁波帮群像 · 创业史 · 桑梓情，企业与党建定制", tags: ["精讲", "B 端定制"], img: "img/3a52bcaee0.webp", price: 0 },
        { title: "宁波一日史 · 三馆联线", tagline: "文明 — 藏书 — 城市 — 商帮，可单独听，也可串成一日", tags: ["联线", "定制"], img: "img/about-sea-group-opt.webp", price: 0 }
      ]
    },
    {
      id: "touyun", tier: "brand", name: "投资与运作部", en: "INVESTMENT & OPERATIONS",
      desc: "从贵州的峡谷与溶洞，到西双版纳的雨林营地",
      detail: "集团投资运营的代表性文旅目的地 — 以资金、品牌、TGO 服务与渠道流量，陪项目从 0 到 1。",
      img: "img/touyun-banner-v1.webp",
      projects: [
        {
          name: "双狮洞", nameEn: "Shuangshi Cave", loc: "贵州 · 兴义", locEn: "Xingyi, Guizhou",
          img: "img/touyun-shuangshidong-v1.webp",
          sub: "兴义唯一开放的瀑布化石洞", subEn: "The only open waterfall-and-fossil cave in Xingyi",
          desc: "位于贵州兴义仓更镇戈厂村，紧邻泥凼石林，与万峰林、万峰湖相依。双层洞体：上层旱洞观光，下层静水暗河可划桨板；天然天窗与洞穴瀑布的光影，被称作亿万年时光雕琢的地质画廊。",
          descEn: "In Gechang Village, Xingyi, Guizhou — beside the Nidang Stone Forest, Wanfeng Forest and Wanfeng Lake. Two levels: a dry upper gallery to explore and a still underground river below for paddle-boarding, with natural skylights and a cave waterfall.",
          tags: ["洞穴徒步", "洞内飞拉达", "洞穴桨板"], tagsEn: ["Cave trekking", "Cave via ferrata", "Cave paddle-boarding"],
          points: ["贵州兴义 · 仓更镇戈厂村，紧邻泥凼石林", "上层旱洞 + 下层静水暗河，天然天窗与洞穴瀑布", "全程 1.5 公里，洞内平缓，6–8 岁以上孩子可参与", "不设人工炫彩灯光，只有头灯与自然光"],
          pointsEn: ["Gechang Village, Xingyi, Guizhou — beside the Nidang Stone Forest", "Dry upper gallery and a still underground river, with skylights and a cave waterfall", "A 1.5 km gentle route, suitable for children aged 6–8 and up", "No artificial lighting — headlamps and natural light only"]
        },
        {
          name: "酷玩秘境", nameEn: "Kuwan Secret Realm", loc: "贵州 · 贵阳", locEn: "Guiyang, Guizhou",
          img: "img/touyun-kuwanmijing-v1.webp",
          sub: "全国玩法最丰富的峡谷探险公园", subEn: "China’s richest canyon adventure park",
          desc: "2026 年 7 月正式开业，由平台联合发起人任鹏团队主导，集团提供资金、品牌、TGO 服务与渠道流量赋能。三条线路适合不同人群，配套洞瀑咖啡馆、茶歇台与摆渡车。",
          descEn: "Opened in July 2026, led by co-founder Ren Peng’s team, with group funding, brand, TGO services and channel traffic. Three routes suit every level, with a waterfall café, tea decks and shuttle service.",
          tags: ["空中探秘线", "飞索溯溪线", "峡谷大环线"], tagsEn: ["Sky Line", "Zipline & Stream Line", "Grand Loop"],
          points: ["三条线路：20 / 15 / 25 个体验节点，从亲子到硬核玩家", "空中探秘线：不湿身，4–5 小时；飞索溯溪线：湿身，约 4 小时", "峡谷征途 · 大环线：一票通玩，7–8 小时，公园王牌", "108 米、150 米、170 米钢缆横渡，跳潭、彩虹瀑布、皮划艇返程"],
          pointsEn: ["Three routes with 20 / 15 / 25 stations, from family-friendly to hardcore", "Sky Line stays dry (4–5 h); Zipline & Stream Line gets you wet (about 4 h)", "Grand Loop: one ticket for everything, 7–8 hours — the signature route", "108 m, 150 m and 170 m cable traverses, cliff jumps, rainbow waterfall and a kayak return"]
        },
        {
          name: "基诺山 56 号雨林徒步", nameEn: "Jinuo Mountain · Rainforest Trek No. 56", loc: "云南 · 西双版纳", locEn: "Xishuangbanna, Yunnan",
          img: "img/touyun-jinuoshan-v1.webp",
          sub: "雨林唤醒计划 · 基诺山徒步线", subEn: "Rainforest Wake-up Plan · Jinuo Mountain Trail",
          desc: "基诺山 56 号营地，西双版纳出游首选。景洪出发约 1 小时，全程 4–5 小时：绞杀榕攀爬、树冠秋千、溯溪、雨林大宴、高空滑索，平均气温 24°。本地基诺族向导全程陪同。",
          descEn: "Camp No. 56 on Jinuo Mountain, about an hour from Jinghong. The 4–5 hour route climbs strangler figs, swings in the canopy, wades up streams and ends with a rainforest feast at an average 24°C, led by local Jinuo guides.",
          tags: ["绞杀榕攀爬", "树冠秋千", "雨林大宴"], tagsEn: ["Strangler-fig climb", "Canopy swing", "Rainforest feast"],
          points: ["云南西双版纳 · 基诺山 56 号营地，景洪出发约 1 小时", "全程 4–5 小时，平均气温 24°", "基诺族向导全程陪同，接送 + 向导 + 雨林大餐全含", "3–65 岁可参与，宠物友好，可独立成团"],
          pointsEn: ["Camp No. 56, Jinuo Mountain, Xishuangbanna — about 1 hour from Jinghong", "4–5 hours in total, average temperature 24°C", "Local Jinuo guides throughout; pickup, guiding and the rainforest feast included", "Ages 3–65 welcome; pet-friendly and available for private groups"]
        }
      ]
    },
    {
      id: "tgo", tier: "unit", name: "TGO部门", en: "TGO",
      logo: "img/logo-official-alpha-v2.png",
      desc: "四季导行家",
      detail: "Travel Genial Organizer，文旅产业链跨角色执行节点。",
      img: "img/e13703cf15-opt.webp",
      products: [
        { title: "翻译讲解", tagline: "多语种翻译和讲解服务", tags: ["TGO", "讲解"], img: "img/c9217b3602.webp", price: 0 },
        { title: "政府与会务接待", tagline: "专业接待政府考察团与各类会议活动", tags: ["TGO", "接待"], img: "img/e13703cf15-opt.webp", price: 0 },
        { title: "专业类派遣", tagline: "根据客户需求派遣专业人员，提供定制化服务", tags: ["TGO", "派遣"], img: "img/c433245db3.webp", price: 0 }
      ]
    }
  ],

  // 新闻资讯：cat = info（四季游资讯）/ honor（四季荣誉），链接到微信公众号原文
  news: [
    { cat: "info", title: "喜报｜热烈祝贺四季游文旅集团董事长孙华强当选区政协委员、区工商联执委、首南商会理事", date: "2026-12-21", url: "https://mp.weixin.qq.com/s/Td2pSqAHANL1Hd2ZlIwZpw" },
    { cat: "info", title: "向实而行，向心生长 ——浙江四季游文旅集团有限公司第四届战略会议", date: "2026-12-14", url: "https://mp.weixin.qq.com/s/zQQCxM5yx0-wdqy0neNZzw" },
    { cat: "info", title: "简讯 | 鄞州区政协文体新闻组、首南履职小组莅临四季游文旅集团调研指导", date: "2026-04-22", url: "https://mp.weixin.qq.com/s/_3-tOUSA_SChp-RpMOqZpQ" },
    { cat: "info", title: "简讯 | 宁波市委改革办常务副主任、市营商环境建设局局长刘兴景赴浙江四季游文旅集团调研走访", date: "2026-04-21", url: "https://mp.weixin.qq.com/s/8zJ72w7sOw3r3w4f7QO4jw" },
    { cat: "info", title: "逐光山水间，聚力启新程——浙江四季游文旅集团兴义三天两晚团建暨年会圆满落幕", date: "2026-04-21", url: "https://mp.weixin.qq.com/s/S4b5-2hl3foIknsl7oJKgQ" },
    { cat: "info", title: "盐源县招商推介会成功举行 浙江四季游文旅集团助力泸沽湖文旅发展", date: "2025-09-17", url: "https://mp.weixin.qq.com/s/Vn0Pq-vyxPS5ceJZJ4N5rA" },
    { cat: "info", title: "铭记抗战精神 共鉴阅兵荣光", date: "2025-09-03", url: "https://mp.weixin.qq.com/s/l2hvgASpMsishaNlvwn3dw" },
    { cat: "info", title: "四季游文旅集团参加宁波市深化定向招工式「共富工坊」建设推进会", date: "2025-08-26", url: "https://mp.weixin.qq.com/s/nI2gCgY_-FWataYGQ3bG4Q" },
    { cat: "info", title: "余姚「共富工坊」代表走进四季游文旅集团 农文旅融合共绘增收新图景", date: "2025-08-14", url: "https://mp.weixin.qq.com/s/E7ukusiOYuCJSdj6E5k14A" },
    { cat: "info", title: "山海相连新篇章：宁波-遵义直飞航线盛大启航", date: "2025-07-25", url: "https://mp.weixin.qq.com/s/eYP7M8txfmWweHjWa7UaVw" },
    { cat: "info", title: "沈敏专题调研楼宇经济发展工作", date: "2025-06-25", url: "https://mp.weixin.qq.com/s/V2HZHcKe9jzzz1xnvHwnnw" },
    { cat: "info", title: "宁波-吐鲁番首航圆满启幕：一场「被珍视」的新疆之旅", date: "2025-06-23", url: "https://mp.weixin.qq.com/s/M_qrCi0L40NI2W_ra5U6Lw" },
    { cat: "info", title: "四季资讯 | 「番」山越岭 · 「疆」湖相约 新疆暑期旅游热势来袭", date: "2025-06-03", url: "https://mp.weixin.qq.com/s/ptnZlCD-CqHvE7iBYbG9Xw" },
    { cat: "info", title: "热烈庆贺宁波-吐鲁番 | 九元航空航线首航成功", date: "2025-04-16", url: "https://mp.weixin.qq.com/s/mChr7eWX4Z4HPyt8mA5FQA" },
    { cat: "info", title: "共赴奔跑之约 四季旅咖助力2025奉化马拉松", date: "2025-03-22", url: "https://mp.weixin.qq.com/s/41vijehFqAPxfbnKrZn56w" },
    { cat: "info", title: "「家门口」的老年大学成立 跟着四季文化班游四季", date: "2025-02-20", url: "https://mp.weixin.qq.com/s/VGNv4oJmHcjbBUgvWHR55g" },
    { cat: "info", title: "首届跟着课本去旅行行业联盟省级运营中心负责人会议暨行业联盟筹备会议顺利召开", date: "2024-09-26", url: "https://mp.weixin.qq.com/s/v2UjOqJjWOEu4wAxav55OA" },

    { cat: "honor", title: "喜报｜四季游文旅集团孙华强荣获2025年度鄞州区经济发展贡献突出个人", date: "2026-04-21", url: "https://mp.weixin.qq.com/s/n28osd4dBbJcoo2UNSSFIA" },
    { cat: "honor", title: "喜报｜四季游文旅集团王燕萍荣膺「宁波文旅推荐官」，倾情助力「来宁波，过大年」新春系列活动", date: "2026-04-21", url: "https://mp.weixin.qq.com/s/Xd5KnuxUacPemKqehDGVDw" },
    { cat: "honor", title: "四季游文旅集团连获殊荣：摘得2025「文旅焕新奖」 孙华强荣获先进个人称号", date: "2026-01-07", url: "https://mp.weixin.qq.com/s/mBOJI4RgP-bScB5iA26iLQ" },
    { cat: "honor", title: "喜报 | 恭喜浙江四季游荣膺2024年度「浙江省百强」「宁波市50强」旅行社称号", date: "2025-07-08", url: "https://mp.weixin.qq.com/s/ZiF7shDtzcs8N7jdhLICCw" },
    { cat: "honor", title: "喜报 | 恭喜浙江四季游荣膺「四星级品质旅行社」", date: "2025-04-16", url: "https://mp.weixin.qq.com/s/Sg-ClbefM62c4_XH8slFSQ" },
    { cat: "honor", title: "喜报｜浙江四季游荣获2023浙江省百强旅行社！", date: "2025-04-16", url: "https://mp.weixin.qq.com/s/SxsANsFCJaiwACaitRxjCg" },
    { cat: "honor", title: "喜报 | 恭喜浙江四季游荣膺「宁波市五十强旅行社」「宁波市新锐旅行社」荣誉", date: "2025-04-16", url: "https://mp.weixin.qq.com/s/9yetUpbmn79uL30KepA0ww" },
    { cat: "honor", title: "荣耀时刻 | 浙江四季游荣膺鄞州区旅游协会十佳旅行社称号", date: "2025-04-16", url: "https://mp.weixin.qq.com/s/4XEnX6q-qtUEiTgv4Yc-NQ" },
    { cat: "honor", title: "荣耀时刻 | 浙江四季游荣膺九元航空最佳合作商", date: "2025-02-19", url: "https://mp.weixin.qq.com/s/XYXHU1Y3-Kwr0sxkCchx8Q" },
    { cat: "honor", title: "创新联合 | 文体旅同心共拓 绘就美好生活新画卷", date: "2025-02-19", url: "https://mp.weixin.qq.com/s/Z98YxkClD6yBeJNipotqFg" }
  ],

  // 活动案例：cat = brand（品牌活动）/ theme（主题活动）
  cases: [
    { cat: "theme", title: "一起来徒步 · 征服鄞江一线天", img: "img/c5ccb8cbdf-opt.webp" },
    { cat: "brand", title: "绿墨春樱 沉石浮香", img: "img/c2feb9dab6.webp" },
    { cat: "brand", title: "温暖有光 · 3月女性高定私享会", img: "img/f74f450090-opt.webp" },
    { cat: "theme", title: "在自然里，把「疯狂动物城」搬到生日派对！", img: "img/2c02f3db3f.webp" },
    { cat: "theme", title: "“梅”好时光，“爸”气一夏", img: "img/3d6d00ad9e.webp" },
    { cat: "brand", title: "互动有礼 | 2025！宁波直飞新疆，５小时直达“人间仙境”！三秒内，你想到了新疆的哪里？", img: "img/ec3f6385ce.webp" }
  ],

  // 四季风采：photo = 现场照片墙；time（四季时光）/ charity（四季公益）为公众号文章
  moments: {
    photos: [
      { img: "img/cfbd47a775.webp", cap: "团队出行 · 撒欢向海 逐梦同行" },
      { img: "img/e13703cf15-opt.webp", cap: "年度欢聚 · 一起走过的四季" },
      { img: "img/370eeb56ac-opt.webp", cap: "团队拓展 · 挑战自我" },
      { img: "img/8bd6b9882e-opt.webp", cap: "团队文化 · 长桌交流" },
      { img: "img/2c02f3db3f.webp", cap: "亲子公益课 · 走进社区" },
      { img: "img/3d6d00ad9e.webp", cap: "伙伴相聚 · 一桌热气腾腾" }
    ],
    time: [
      { title: "浙江四季游文旅集团第四季度生日会温馨上演", url: "https://mp.weixin.qq.com/s/SebteJEp_R7wHOx9ZJzNgQ" },
      { title: "赋能人才，驱动未来：浙江四季游文旅集团重磅投入打造学习型团队", url: "https://mp.weixin.qq.com/s/xQ1Z5SdB0bYn7Y78Zml2Fg" },
      { title: "凝聚共识，知行合一：我司成功举办价值观研讨会，深化「八要八不要」行为准则", url: "https://mp.weixin.qq.com/s/jF-07n-KBLSZPziynClE_A" },
      { title: "四季时光|2025第三季度生日会暨优秀员工颁奖礼温馨启幕", url: "https://mp.weixin.qq.com/s/0QNzbzd4cyitEQE81S4xcg" },
      { title: "四季时光 | 象山南铂度假酒店2天1晚的快乐之旅全攻略大放送！", url: "https://mp.weixin.qq.com/s/pD0s1QmebOW6fhXlaeEeeQ" },
      { title: "四季旅咖 | 芳香疗愈与手语咖啡 让温暖在指尖蔓延", url: "https://mp.weixin.qq.com/s/Wax1Sff2UPWu_SMG5_aT4g" },
      { title: "凝『新』聚力，扬帆起航 | 四季游第二季度新员工培训圆满举行", url: "https://mp.weixin.qq.com/s/EJgpBaaQG3lKKNiV0F_qEw" },
      { title: "【寻味元宵·暖春福利季】写字楼里的惊喜咖啡派对，三大玩法解锁你的春日好运气！", url: "https://mp.weixin.qq.com/s/-xw9eYFCctiguTXez-gxMg" },
      { title: "2025开门红丨浙江四季游乘势而上开新局 开工大吉万事利", url: "https://mp.weixin.qq.com/s/sUYd2CeKh9UNL5rSBAfyEg" },
      { title: "浙江四季游文旅集团2025第一季度生日会 | 气氛温馨，惊喜连连！", url: "https://mp.weixin.qq.com/s/0FkOIvpxYf2heV5fTyfbzQ" },
      { title: "阅书海 读四季 看世界——浙江四季游文旅集团“读书的乐趣与方法”首场主题读书会圆满举办", url: "https://mp.weixin.qq.com/s/LqiAcYr9ErVh7tEu2xeePA" },
      { title: "四季同行·共绘前程 | 四季游2024年中总结大会暨团建活动圆满结束", url: "https://mp.weixin.qq.com/s/Ru_oIP6A8UeOXkms1GbYwg" },
      { title: "四季游携手宁波城市学院拥抱新媒体", url: "https://mp.weixin.qq.com/s/Q14mlM3toS9fcwPixCc3Tw" },
      { title: "四季游第四季度生日派对 | 共庆生辰 共创辉煌", url: "https://mp.weixin.qq.com/s/fzmfIYkua20oWfWxYB-8Sw" },
      { title: "四季游春日盛典：共庆生日，共铸辉煌", url: "https://mp.weixin.qq.com/s/N5rL-gYwRvY8RHcZv_hIRg" }
    ],
    charity: [
      { title: "四季游旗下四季豆亲子 & 星期五带着公益课进社区啦", url: "https://mp.weixin.qq.com/s/yP0FHnA26sdT9eGh-l1cFQ" }
    ]
  },

  // 商务合作
  cooperation: {
    lead: "商业合作 | 让每一次连接都创造旅行业新价值",
    body: "在快速变化的旅行市场中，我们始终相信——真正的成功源于共赢的合作。无论是定制独特体验、跨界资源整合，还是供应链优化，我们都愿以十余年深耕行业的积淀，成为您最可靠的旅业伙伴。",
    tracks: [
      {
        name: "服务定制", tag: "为您打造专属旅游解决方案", tel: "13586689329",
        items: ["企业团建 / 旅游定制", "会展 / 活动全流程服务", "主题游学、亲子、乐龄群体深度产品开发", "稀缺资源对接（海岛婚礼、私人飞机等高端定制）"],
        note: "无论是200人的企业年度出行，还是小众主题的深度体验，我们提供从资源对接到落地的一站式定制服务。提交您的需求表单，24小时内即可获得专员专属方案。"
      },
      {
        name: "异业合作", tag: "跨界共赢，放大品牌价值", tel: "15058013670",
        items: ["会员权益互通，品牌客户增值服务", "联合营销：文旅 + 健康 / 教育 / 体育等主题项目", "渠道共享：线上平台流量互换、线下场景植入"],
        note: "通过旅游产品赋能您的客户体验！我们与跨行业品牌携手创造增量价值，竭诚欢迎国内外客户光临垂询。"
      },
      {
        name: "供应商合作", tag: "共建优质旅游生态链", tel: "15058013670",
        items: ["目的地地接社 / 酒店集团 / 交通服务商", "特色体验供应商（非遗手作、在地美食等）"],
        note: "我们坚持严选合作伙伴，通过资质审核的供应商将进入优先推荐名单，并享受年度战略合作培训支持。"
      }
    ]
  },

  // 联系我们
  contact: {
    tel: "0574-88377163",
    mobile: "13586607995（王先生，商务合作 24 小时响应）",
    email: "sunhuaqiang@4strip.com",
    email2: "sjy@4strip.com",
    intro: "无论您是合作伙伴、客户还是媒体朋友，我们都期待与您高效沟通！",
    visit: "欢迎预约来访我们的总部或各地办事处：",
    address: "浙江省宁波市鄞州区广博国贸中心 19F06",
    hours: "周一至周五 8:40-17:30（需提前 1 天预约）",
    customerService: "https://work.weixin.qq.com/kfid/kfc7da9057eeb363997"
  },

  // 法务文本（2026-12 重写，替换旧站模板商残留文案）
  legal: {
    statement: {
      title: "网站声明",
      updated: "2026-12-21",
      intro: "本网站（www.4strip.com，下称「本网站」）由浙江四季游文旅集团有限公司（下称「本公司」）运营。访问者在浏览或使用本网站前，请仔细阅读本声明；访问、浏览或使用本网站，即视为已阅读并同意本声明全部内容。",
      sections: [
        { h: "一、内容与版权", p: [
          "本网站所载的文字、图片、版面设计、图表、标识等内容，除特别注明外，版权均归本公司或相关权利人所有。",
          "未经本公司或权利人书面许可，任何单位或个人不得以复制、转载、镜像、链接等方式将本网站内容用于商业用途。"
        ] },
        { h: "二、使用规范", p: [
          "访问者使用本网站应遵守中华人民共和国法律法规及公序良俗，不得利用本网站从事任何违法、侵权或干扰网站正常运行的行为。",
          "不得以任何方式攻击、破解、抓取本网站数据，或干扰本网站及其相关服务的正常提供。"
        ] },
        { h: "三、信息与免责", p: [
          "本网站展示的产品、线路、价格、活动等信息以实际情况及签署的正式合同为准，不构成要约。",
          "本网站可能包含指向第三方网站的链接，相关网站的内容由该第三方负责，本公司不对其准确性、合法性承担责任。",
          "因不可抗力、网络故障、第三方服务中断等导致的服务中断或数据损失，本公司将在合理范围内协助处理，但不承担由此产生的间接损失。"
        ] },
        { h: "四、商标与标识", p: [
          "「四季游」「四季豆亲子」「青遇」「老友记」「四季环旅」「4Strip」「TGO」等名称与标识为本公司或关联主体所有，未经许可不得使用。"
        ] },
        { h: "五、声明更新与解释", p: [
          "本公司有权根据法律法规或业务需要更新本声明，更新后在本网站公布即生效。",
          "本声明的最终解释权归浙江四季游文旅集团有限公司所有。"
        ] },
        { h: "六、侵权处理", p: [
          "如您认为本网站内容侵犯了您的合法权益，请通过本页面底部的联系方式告知我们，并提供权利证明，我们将在核实后及时处理。"
        ] }
      ]
    },
    privacy: {
      title: "隐私政策",
      updated: "2026-12-21",
      intro: "浙江四季游文旅集团有限公司重视您的个人信息与隐私保护。本政策说明我们如何收集、使用、存储和保护您在使用本网站时提供的个人信息。",
      sections: [
        { h: "一、我们收集的信息", p: [
          "您主动提供的信息：通过咨询电话、邮箱、企业微信客服或合作表单提交的姓名、联系方式、公司名称、需求说明等。",
          "访问过程中自动记录的信息：为保障网站安全与优化体验，服务器可能记录访问时间、IP 地址、浏览器类型、访问页面等日志信息。"
        ] },
        { h: "二、信息的使用", p: [
          "我们仅将上述信息用于回复咨询、提供报价与方案、履行合同、改进网站体验及依法履行法定义务。",
          "未经您的同意，我们不会将您的个人信息用于与上述目的无关的其他用途。"
        ] },
        { h: "三、Cookie 与统计", p: [
          "本网站可能使用必要的 Cookie 或本地存储以保障页面正常显示与访问统计。您可在浏览器中清除或禁用 Cookie，但部分功能可能受到影响。",
          "本网站不将 Cookie 信息用于向您推送商业广告。"
        ] },
        { h: "四、信息的共享与披露", p: [
          "我们不会出售您的个人信息。除为履行合同所必需（如目的地接待、票务、酒店等合作服务商）或法律法规另有规定外，我们不会向第三方提供您的个人信息。",
          "在政府机关、司法机关依法要求时，我们将在法律规定的范围内提供必要信息。"
        ] },
        { h: "五、信息的存储与保护", p: [
          "您的信息存储于中华人民共和国境内的服务器，存储期限为实现收集目的所必需的最短时间。",
          "我们采取访问控制、权限管理、传输加密等合理措施保护您的个人信息安全。"
        ] },
        { h: "六、您的权利", p: [
          "您有权查阅、更正、删除您提供的个人信息，或撤回授权同意。请通过本页面底部的联系方式与我们联系，我们将在核实身份后及时处理。"
        ] },
        { h: "七、未成年人保护", p: [
          "本网站主要面向企业与成年用户。未成年人使用本网站服务，应事先取得监护人同意。"
        ] },
        { h: "八、政策更新", p: [
          "本政策可能根据法律法规或业务变化更新，更新后在本网站公布即生效，建议您定期查阅。"
        ] }
      ]
    }
  },

  // 品牌详情页（每个业务/品牌一页；文本沿用旧站品牌页原文，仅措辞规范化）
  brandPages: {
    tongye: {
      banner: "img/hero-mountain-b2-1600.webp", heroPos: "center 62%",
      sections: [
        { h: "浙江同业服务 · 国内", sub: "做最有实力的旅游综合批发商！", p: [
          "一个在传统旅游行业深耕了十余年的企业，我们拥有专业的从业人员。从销售到计调到TGO，一站式全陪伴的服务让您的旅途无后顾之忧。",
          "同业批发中心从贵州这一单一目的出发，近年来先后扩展到四川、重庆、新疆、西藏、云南、甘肃、青海、宁夏、北京、东北等国内知名旅游目的地。我们拥有一手的地接资源、航空资源、景区资源，为您的旅途保驾护航！清晰的市场与客户定位，四季游已经成为宁波市场上异军突起且具有实力与影响力的综合批发商。与多家航空公司（国航、东航、南航、长龙、多彩贵州、九元等）长期保持战略合作。"
        ] },
        { h: "浙江同业服务 · 轻旅", sub: "让目的地旅游更加美好！用心去做服务，用口碑做市场！", p: [
          "公司逐步展开10小时高铁范围圈的城市之间旅游互通，实现多条线路天天发，全面扩大了客源市场以及增加了客户粘度。海岛线旅游业务范围接待半径扩大，从原本朱家尖/桃花岛地区现已扩展到舟山全域接待。全面加深目的地旅游资源端的把控力度，实现资源渠道双建设。",
          "公司组建TGO团队，为中老年客群设计符合身心健康与兴趣爱好的文娱旅游产品，如文化古迹游、健康养生游、温泉疗养游等。提供不同程度的行程选择，在旅途安排上确保充实与休闲。欢迎旅游业的同行们前来咨询和交流，共同开发旅游线路、共享资源，携手合作，共发展！"
        ], listTitle: "四季轻旅 · 产品分类", list: [
          "汽车线：华东地区部分景区及康养基地资源",
          "高铁线：华东、福建、安徽、江西等全境地接",
          "海岛线：嵊泗、枸杞、东极、桃花、六横等舟山区域海岛"
        ] }
      ]
    },
    mudidi: {
      banner: "img/md-simingshan-v3.svg", heroPos: "center 42%",
      inlineProducts: true,
      sections: [
        { h: "浙江四季游", groupKey: "浙江地接 · 浙江四季游", sub: "“从四季到一生的陪伴”", p: [
          "源于宁波，深耕长三角，浙江四季游作为浙江四星旅游社、省百强企业，一直致力于开发以研学、亲子、商旅、海岛为核心的产品，承接浙江及周边地区的地接业务。",
          "我们秉承着“用心做旅游”和“多对一”全程贴心服务的宗旨，为客户提供兼具创意、资源、态度和经验的旅游服务。让客户享受高效、专属的旅途和出行服务。"
        ], listTitle: "产品系列", list: [
          "亲子研学：《浙东唐诗之旅》/《诗意江南生命之旅》/上海杭州高校研学旅行",
          "商务旅行：华为、阿里巴巴、吉利汽车、北仑港等大厂商务考察学习",
          "海岛旅行：《象山海岛非遗之旅》《舟山海洋文化之旅》产品系列",
          "小包团地接：2-6 人小包团、一家一车、天天发班 —— 《书藏古今 民国故里》宁波+溪口 2 日、《书藏古今 海天佛国》宁波+舟山 2 日、《民国故里 海天佛国》溪口+舟山 2 日、《书藏古今 民国故里 海天佛国》溪口+舟山+宁波 3 日（司机兼向导，不进景区讲解）"
        ] },
        { h: "贵州四季游", groupKey: "贵州地接 · 贵州四季游", sub: "“四季游，全年精彩不停歇”", p: [
          "贵州多彩四季游国际旅游有限公司成立于2018年，作为专业的贵州地接，是贵州接待量排名前十的旅行社之一。公司下设疗休养公司以及红培、会议、研学公司，开发了一系列深度游、红培、康养等细分主题旅游产品特色产品。",
          "贵州多彩四季游——力求为您打造最体贴最有温度的贵州旅行，力求一年四季推出有特色有创新的贵州旅行产品，也希望四季游能成为游客朋友们身边最专业，最靠谱的旅行专家。"
        ] },
        { h: "四川四季游", groupKey: "四川地接 · 四川四季游", sub: "“信心源自实力，细心追求完美”", p: [
          "四川多彩四季游旅游有限公司成立于2022年年底，拥有完善的地接团队、品质线路和精致产品。业务涵盖全川及西南多条旅游线路地接服务、旅游咨询服务、旅游项目规划、票务代理、会议会展服务等各项旅游业务。",
          "公司以“专业服务”“每团定制”为特色，以“高品质”“强标准”“赞体验”为发展目标，以全心服务、悉心策划、注重特色为经营理念，立志在满足顾客需求的基础上追求卓越、精益求精，并且不断持续加大经营投入，迅速发展了一批训练有素、经验丰富、服务热情的高素质操作团队和高素质导游队伍，与全川各地的酒店、餐厅、车队、景区建立了良好的合作关系与业务往来，使各类旅游产品更加完善，力争为游客提供可靠周到、品质优良的全方位旅游服务。"
        ] },
        { h: "入境业务部 4Strip", groupKey: "入境业务部 · 4Strip", sub: "“品牌 4strip 四季行游 · 传递中国文化”", p: [
          "四季游旅行社入境业务部，依托在西南地区沉淀的深厚资源，凭借强大的运营操控能力，以“四时中国，风景不同”为主线，致力于向全球客户介绍并提供美好的中国旅行服务，打造独一无二、深入细致的优质旅游体验。",
          "我们以匠心独运的态度，精心雕琢每一条旅游线路，线路涵盖四川、西藏、云南、贵州、陕西、甘肃等地区，确保游客能尽情领略这些地方造化钟神秀的自然美景，深度感受源远流长的丰富文化。",
          "在接待服务上，我们秉持标准化的接待流程，坚持高标准服务，并具备灵活应变能力，满足不同游客的个性化需求。让每一位来自世界各国的游客，都能在旅途中收获一段刻骨铭心的美好回忆。"
        ] }
      ]
    },
    qinzi: {
      banner: "img/qinzi-banner-v2.webp",
      lead: "四季豆亲子游，隶属于浙江四季游文旅集团。致力于陪伴更多的家庭，一起书写一段段温暖而有力量的成长故事。星期五行走课堂：把课堂搬进自然与城市，带着孩子们一起“伴”而“学”。",
      sections: [
        { h: "品牌主张", list: [
          "品牌理念：要让每一个家庭都能享受到最美好的旅行，打造一个属于父母和孩子们共同分享的旅行体验",
          "品牌目标：让家庭重新认识彼此，重拾彼此的身心，重拾对生活的热爱",
          "品牌优势：拥有专业定制师、10余年旅游从业者、金牌旅行顾问以及优秀的团队创造力和服务水准",
          "品牌特色：高质量亲子旅行专家，让每个家庭放下手机，拥抱自然，让家庭重新认识彼此，亲子共修"
        ] },
        { h: "品牌特色", list: [
          "健全资质｜隶属于浙江四季游文旅集团旗下，秉承着“用心做旅游”的宗旨，“多对一”全程贴心服务于客户",
          "课程设计｜原创精品课程200+，国内外先进户外教育理念与资源相结合，所有课程均经过多次、反复的开发、修改与迭代",
          "专业导师｜均具备儿童发展心理学、早期教育等相关专业资质，平均拥有3-5年以上亲子领域一线执行经验，实现专业陪伴",
          "摄影跟拍｜均具备3年以上儿童&亲子摄影经验，擅长捕捉孩子无拘无束的笑容和亲子互动的温情时刻",
          "出行保障｜“安全感”做满细节，活动全程为每一位孩子&家长配备双重保险加持"
        ] },
        { h: "四大产品", list: [
          "周末研学｜半日/单日营 · 博物馆研学 · 自然教育 · PBL课程 · 山野徒步 · 沉浸式剧本杀",
          "长线研学｜冬夏令营 · 春秋长假 · 主题游学",
          "短途研学｜特色周边游 · 轻旅游 · 主题游学",
          "定制活动｜生日主题定制 · 班级研学定制 · 毕业成长礼 · 定制游学"
        ] }
      ]
    },
    qinnian: {
      banner: "img/41c3a4c9ee.webp",
      photo: "img/789226f40c.webp",
      lead: "青遇，期待每一次相遇。“好玩，就要在一起！”我们致力于创造与见证青春里的每一次相遇。以体验、娱乐、竞赛等方式，打造有趣、轻松、新潮的创意性青年活动，强调自由、快乐、想象力；拥有丰富活动经验的青年TGO，用一个个新奇有趣的主题活动，陪伴每一位青年走进属于青遇的欢乐世界。",
      sections: [
        { h: "活动亮点", list: [
          "松弛感：客户即伙伴，重视消费者的感受，打造舒服的相处模式",
          "原生感：注重产品创新，推出具有个性的新品，展示独特的设计理念",
          "日常感：深入消费者生活，做被看见、有存在感的品牌",
          "社交感：邀请消费者、KOL共同参与产品测评体验，实现品牌产品的共建",
          "氛围感：特定和具体的生活场景，打造年轻人理想的“娱乐生活方式”"
        ] },
        { h: "三大定制", list: [
          "青年活动定制：班级团建 / 社团团建 / 粉丝见面会 / 市集项目 / 音乐节",
          "青年短途旅行：两天一夜周边游 / 酒店 + 定制产品",
          "青年户外定制：彩虹跑 / 城市定向追逐战 / 徒步 / 攀岩 / 桨板 / 骑行 / 溯溪"
        ] }
      ]
    },
    leling: {
      banner: "img/ccaf860628.webp",
      heroText: { en: "GOLDEN YEARS", title: "乐龄品牌 · 老友记", sub: "老友记，老好玩儿 —— 为乐龄朋友打造的高品质兴趣旅行俱乐部" },
      lead: "【老友记生活俱乐部】专为宁波乐龄朋友倾心打造，无论您是已经开启退休生活，还是正在筹备迎接人生的新阶段，这里都有丰富多彩的活动等您参与。",
      sections: [
        { h: "关于老友记", p: [
          "俱乐部定期举办各类文化沙龙、主题艺术讲座、大小型文艺比赛等，并为老朋友们定制组织各种国内外文化旅游及提供优质旅居养生服务。",
          "如今，大多数乐龄朋友有着较为宽裕的可自由支配时间，也具备相应的经济实力去拥抱多元的生活体验。老友记生活俱乐部由此应运而生，致力于为每一位会员朋友打造一个温馨、活力、充满乐趣的“颐乐天地”，让退休后的时光同样精彩无限！"
        ] },
        { h: "经营理念", quotes: [
          { k: "愿景", v: "打造乐龄文化旅游第一品牌" },
          { k: "宗旨", v: "用心去做服务，用口碑做市场" },
          { k: "理念", v: "出行是形式，开心才是目的" }
        ], list: [
          "专业生活管家服务全程跟踪",
          "选用中高端商务酒店或度假型酒店",
          "特别安排欢迎仪式、升级欢迎晚宴",
          "亲测目的地线路，让活动安排更合理"
        ] }
      ]
    },
    museum: {
      banner: "img/museum-talk-v1.webp",
      heroText: { en: "MUSEUM TALKS", title: "博物馆精讲", sub: "不是带客人进馆，而是把宁波的七千年，讲给他听" },
      lead: "两小时，把一座博物馆讲成一部宁波史。博物馆精讲是四季游 2027 年推出的新业务：小团制、一馆一主线、课程化讲稿，让亲子家庭听得懂、乐龄朋友听得深、企业与研学团队有主题、有落点。",
      sections: [
        { h: "四大场馆 · 四条主线", list: [
          "宁波博物馆｜城市与海丝：王澍「瓦爿墙」建筑 · 河姆渡文化展 · 越窑青瓷 · 海上丝路",
          "天一阁博物院｜藏书与书香：范钦与藏书智慧 · 450 年藏书传奇 · 碑林与园林",
          "河姆渡遗址博物馆｜七千年前的江南：稻作起源 · 干栏式建筑榫卯 · 双鸟朝阳",
          "宁波帮博物馆｜商帮与家国：宁波帮群像 · 创业史 · 桑梓情",
          "文明 — 藏书 — 城市 — 商帮：可单独听，也可串成「宁波一日史」三馆联线"
        ] },
        { h: "适合谁", list: [
          "亲子家庭：6–12 岁孩子的家长，要「孩子听得懂」",
          "乐龄团队：讲得深、走得慢",
          "企业党建 / 团建：有主题、有落点",
          "研学机构 / 学校：课程化、有手册",
          "外地深度自由行：本地人视角"
        ] },
        { h: "我们的讲法", p: [
          "每馆一条主线、一套课程化讲稿、一个体验收尾；小团制，每团不超过 20 人，精讲约 1.5–2 小时。讲稿与高校老师共研，史实有据；讲师经培训认证后上岗，统一话术口径与服务规范。"
        ], list: [
          "2027 年陆续开放预约：先做深四大场馆，再逐季加厚产品线",
          "后续点位：保国寺 · 慈城古县城 · 上林湖越窑 · 老外滩 Citywalk"
        ] }
      ]
    },
    tgo: {
      banner: "img/tgo-banner-ai.webp",
      photo: "img/c433245db3.webp",
      lead: "四季“导行家”文旅服务有限公司，是四季文旅集团重点投资、并且发展迅速的子公司。致力于为多元化的客户群体提供“亲切、友好、专业”的旅行伙伴服务！通过对优质文旅资源的投资及运营，为优秀的导游、领队、研学旅行师、教练等一线文旅服务人员提供良好、共生的发展平台。我们创造性地提出了国内领先的 TGO（Travel Gentle Organizer）理念，重塑公众对旅行社的信任，让我们的服务价值通过服务的“人”来显而易见。",
      sections: [
        { h: "TGO 标签的含义", p: [
          "贴有“TGO”标签的文旅产品，意味着已通过四季游文旅严格的产品和服务双预检，用户可以放心地准备迎接再一次美好的旅程或文旅服务的委托。"
        ] },
        { h: "释义 & 定位", quotes: [
          { k: "释义", v: "卓越的旅行服务，借由热忱贴心的旅行伙伴，以最直观的方式呈现于您的旅途之中" },
          { k: "定位", v: "我们致力于让每一位热情且专业的旅行伙伴，为您精心打造每一段洋溢着欢乐的非凡旅程" }
        ] },
        { h: "派遣服务", list: [
          "翻译讲解：为游客提供多语种翻译和讲解服务",
          "政府接待：专业接待政府考察团，确保行程顺利进行",
          "会务接待：组织和接待各类会议活动，提供全方位支持",
          "专业类派遣：根据客户需求派遣专业人员，提供定制化服务"
        ] },
        { h: "旅行社服务", list: [
          "星评：为旅游企业提供星级评定咨询服务",
          "招标：承接各类旅游项目招标代理业务",
          "大型团队接待执行：组织和执行大型团队旅游活动，确保高效运作"
        ] },
        { h: "运营合作", list: [
          "乡村振兴：参与并推动乡村旅游发展项目，助力乡村经济振兴",
          "度假民宿：开发和运营高端度假民宿，为客户提供独特的住宿体验",
          "景区营地：规划和管理景区营地项目，提升景区综合服务能力"
        ] },
        { h: "商务合作", list: [
          "商务代言：与企业合作开展商务代言活动，提升品牌影响力",
          "广告投放：为企业提供精准的广告投放策略，提升市场竞争力"
        ] }
      ]
    },
    touyun: {
      banner: "img/touyun-banner-v1.webp",
      lead: "四季游文旅集团以投资运营深度参与文旅目的地建设：从贵州兴义的喀斯特溶洞，到贵阳的峡谷探险公园，再到西双版纳的雨林营地，集团以资金、品牌、TGO 服务与渠道流量，陪项目从 0 到 1，共同成长。",
      sections: [
        { h: "我们如何陪跑一个项目", list: [
          "资金投入：集团直接投资，与创始团队共担共享",
          "品牌赋能：纳入集团品牌矩阵，共享品牌影响力",
          "TGO 服务：输出全流程服务标准与运营体系",
          "渠道流量：依托集团品牌矩阵与同业渠道持续导流"
        ] }
      ]
    }
  },

  // 合作伙伴（旧站首页 logo 墙，21 家；管理员可增删）
  partners: [
    { name: "多彩贵州航空", img: "img/partner-01.webp" },
    { name: "中国东方航空", img: "img/partner-02.webp" },
    { name: "长龙航空", img: "img/partner-03.webp" },
    { name: "中国平安", img: "img/partner-04.webp" },
    { name: "中国人寿", img: "img/partner-05.webp" },
    { name: "中宏保险", img: "img/partner-06.webp" },
    { name: "成都航空", img: "img/partner-07.webp" },
    { name: "中国南方航空", img: "img/partner-08.webp" },
    { name: "海南航空", img: "img/partner-09.webp" },
    { name: "中国民生银行", img: "img/partner-10.webp" },
    { name: "有容基业", img: "img/partner-11.webp" },
    { name: "SSSC 容创有容", img: "img/partner-12.webp" },
    { name: "九元航空", img: "img/partner-13.webp" },
    { name: "CYTS 中青旅", img: "img/partner-14.webp" },
    { name: "宁波中国青旅", img: "img/partner-15.webp" },
    { name: "开元酒店集团", img: "img/partner-16.webp" },
    { name: "LA VILLA", img: "img/partner-17.webp" },
    { name: "天宫庄园", img: "img/partner-18.webp" },
    { name: "跟着课本去旅行", img: "img/partner-19.webp" },
    { name: "新华行走课堂", img: "img/partner-20.webp" },
    { name: "行游天下", img: "img/partner-21.webp" }
  ],

  // 页脚
  footer: {
    icp: "浙ICP备2025176588号-1",
    police: "浙公网安备33021202000871号",
    links: [
      { label: "投资与运作部", url: "#brand?id=touyun" },
      { label: "网站声明", url: "#statement" },
      { label: "隐私政策", url: "#privacy" }
    ]
  }
};
