/* ============================================================
 * 四季游文旅集团官网 · 内容数据源（单一真源）
 * ------------------------------------------------------------
 * AI 管理说明：
 * 1. 全站文字、图片、品牌、新闻、联系方式都在这个文件里。
 * 2. 修改后只需替换本文件，无需改动 index.html / app.js / style.css。
 * 3. img 字段使用 site/public/img/ 下的 WebP 文件（见 mapping.json）。
 * 4. 日期格式统一 YYYY-MM-DD。
 * ============================================================ */
window.SITE_CONTENT = {
  brand: {
    name: "四季游文旅集团",
    nameEn: "SIJIYOU CULTURE & TOURISM GROUP",
    slogan: "用温暖陪伴每一段旅程",
    founded: 2013,
    hq: "浙江·宁波"
  },

  // 顶部导航
  nav: [
    { label: "首页", href: "#home" },
    { label: "集团介绍", href: "#about", sub: ["四季游简介", "荣誉历程", "企业文化", "组织架构"] },
    { label: "业务架构", href: "#business", sub: ["同业服务", "目的地接待", "创新品牌", "亲子品牌", "青年品牌", "银发品牌", "TGO部门"] },
    { label: "新闻资讯", href: "#news", sub: ["四季游资讯", "四季荣誉"] },
    { label: "活动案例", href: "#cases", sub: ["品牌活动", "主题活动"] },
    { label: "四季风采", href: "#moments", sub: ["四季时光", "四季公益"] },
    { label: "商务合作", href: "#cooperation" },
    { label: "联系我们", href: "#contact" }
  ],

  // 首页 Hero（大图轮播）
  hero: [
    { img: "/img/4d322aeac7.webp", title: "山海之间 · 四季皆游", sub: "用温暖陪伴每一段旅程" },
    { img: "/img/e4f39e4a33.webp", title: "全域旅游 · 目的地接待", sub: "贵州·四川·浙江·印度尼西亚（筹）·入境业务部" },
    { img: "/img/b5ecf0702d.webp", title: "多元品牌 · 创新未来", sub: "亲子·青年·乐龄·出境·入境 全栈品牌矩阵" }
  ],

  // 关于集团
  about: {
    lead: "四季游文旅集团成立于2013年，总部坐落于浙江宁波，历经十余年发展，现已成长为涵盖产业投资设计运营、全域旅游规划设计、目的地接待及旅游资源产品批发的一体化全生态链文旅集团。",
    body: "目前集团拥有近200名员工，设有贵州、四川分公司，荣获浙江省四星级旅行社、浙江省百强旅行社等多项荣誉。我们的愿景是「做百年文旅品牌」，致力于用温暖的服务陪伴每一段旅程。",
    brandMatrix: "集团旗下拥有多元品牌矩阵：番小茄亲子旅行、青遇青年社交旅行、私享家高定旅行、老友记俱乐部等；同时拥有四季环旅出境旅游批发品牌及以成都为港口的西南入境旅游接待品牌 4Strip，精准服务旅游行业细分市场。",
    philosophy: "公司秉持「以人为本，为社会创造价值」的经营理念，通过数字化与智能化管理，为客户提供标准化与个性化并行的高品质服务。",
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
      { year: "2021", text: "启程（私享家）/星期五行走课堂/宁波50强旅行社" },
      { year: "2022", text: "番小茄亲子/老友记/青遇/四川四季游成立，总部评为四星旅行社" },
      { year: "2023", text: "成立TGO部门，评选为浙江省百强、浙江省新锐旅行社" },
      { year: "2024", text: "成立印度尼西亚四季游，鄞州区十佳优秀旅行社、九元航空最佳合作商" }
    ],
    culture: [
      { k: "愿景", v: "做百年文旅品牌" },
      { k: "使命", v: "用温暖陪伴每一段旅程" },
      { k: "理念", v: "以人为本，做为社会创造价值的文旅企业" }
    ]
  },

  // 业务架构
  business: [
    { name: "同业服务", desc: "国内·轻旅·出境", detail: "深耕十余年的旅游综合批发商，一手地接、航空、景区资源，与国航、东航、南航、长龙、多彩贵州、九元等长期战略合作。", img: "/img/3a52bcaee0.webp" },
    { name: "目的地接待", desc: "贵州·四川·浙江·印度尼西亚（筹）·入境业务部", detail: "覆盖国内热门目的地与西南入境市场，提供一站式地接服务。", img: "/img/9ff073b17b.webp" },
    { name: "创新品牌", desc: "四季行迹", detail: "以体验为导向，打造有温度的旅游产品与目的地运营。", img: "/img/623704cf9c.webp" },
    { name: "亲子品牌", desc: "番小茄·星期五行走课堂", detail: "跟着课本去旅行，在行走中打开孩子的世界。", img: "/img/7723d0c31b.webp" },
    { name: "青年品牌", desc: "青遇", detail: "青年社交旅行，让旅途成为相遇的起点。", img: "/img/41c3a4c9ee.webp" },
    { name: "银发品牌", desc: "老友记", detail: "老友记，老好玩儿——为乐龄朋友打造的高品质兴趣旅行俱乐部。", img: "/img/62081d86bc.webp" },
    { name: "TGO部门", desc: "四季导行家", detail: "Travel Genial Organizer，文旅产业链跨角色执行节点。", img: "/img/c9217b3602.webp" }
  ],

  // 新闻资讯（链接到微信公众号原文）
  news: [
    { title: "简讯 | 鄞州区政协文体新闻组、首南履职小组莅临四季游文旅集团调研指导", date: "2026-04-22", url: "https://mp.weixin.qq.com/s/_3-tOUSA_SChp-RpMOqZpQ" },
    { title: "喜报｜孙华强荣获2025年度鄞州区经济发展贡献突出个人", date: "2026-04-21", url: "https://mp.weixin.qq.com/s/8zJ72w7sOw3r3w4f7QO4jw" },
    { title: "王燕萍荣膺「宁波文旅推荐官」，助力新春系列活动", date: "2026-04-21", url: "https://mp.weixin.qq.com/s/JWx7Dce9jwgGfmSODcStaw" },
    { title: "简讯 | 市委改革办常务副主任刘兴景赴集团调研走访", date: "2026-04-21", url: "https://mp.weixin.qq.com/s/8zJ72w7sOw3r3w4f7QO4jw" },
    { title: "逐光山水间，聚力启新程——兴义三天两晚团建暨年会圆满落幕", date: "2026-04-21", url: "https://mp.weixin.qq.com/s/S4b5-2hl3foIknsl7oJKgQ" },
    { title: "四季游文旅集团连获殊荣：摘得2025「文旅焕新奖」", date: "2026-01-07", url: "https://mp.weixin.qq.com/s/R5tsj65y6wh0srks00vkQQ" },
    { title: "盐源县招商推介会成功举行，助力泸沽湖文旅发展", date: "2025-09-17", url: "https://mp.weixin.qq.com/s/Vn0Pq-vyxPS5ceJZJ4N5rA" },
    { title: "铭记抗战精神 共鉴阅兵荣光", date: "2025-09-03", url: "https://mp.weixin.qq.com/s/l2hvgASpMsishaNlvwn3dw" },
    { title: "山海相连新篇章：宁波-遵义直飞航线盛大启航", date: "2025-07-25", url: "https://mp.weixin.qq.com/s/eYP7M8txfmWweHjWa7UaVw" },
    { title: "宁波-吐鲁番首航圆满启幕：一场「被珍视」的新疆之旅", date: "2025-06-23", url: "https://mp.weixin.qq.com/s/M_qrCi0L40NI2W_ra5U6Lw" }
  ],

  // 活动案例
  cases: [
    { title: "一起来徒步 · 征服鄞江一线天", img: "/img/c5ccb8cbdf.webp" },
    { title: "绿墨春樱 沉石浮香", img: "/img/c2feb9dab6.webp" },
    { title: "温暖有光 · 3月女性高定私享会", img: "/img/f74f450090.webp" },
    { title: "在自然里，把「疯狂动物城」搬到生日派对", img: "/img/2c02f3db3f.webp" }
  ],

  // 商务合作
  cooperation: {
    lead: "商业合作 | 让每一次连接都创造旅行业新价值",
    body: "在快速变化的旅行市场中，我们始终相信——真正的成功源于共赢的合作。无论是定制独特体验、跨界资源整合，还是供应链优化，我们都愿以十余年深耕行业的积淀，成为您最可靠的旅业伙伴。"
  },

  // 联系我们
  contact: {
    tel: "0574-88377163",
    mobile: "13586607995（王先生，商务合作 24 小时响应）",
    email: "sunhuaqiang@4strip.com",
    address: "浙江省宁波市鄞州区广博国贸中心 19F06",
    hours: "周一至周五 8:40-17:30（需提前 1 天预约）",
    customerService: "https://work.weixin.qq.com/kfid/kfc3608c360a8609fa3"
  },

  // 页脚
  footer: {
    icp: "浙ICP备2025176588号-1",
    police: "浙公网安备33021202000871号",
    links: [
      { label: "投资运营", url: "https://invest.4strip.com" },
      { label: "网站声明", url: "#statement" },
      { label: "隐私政策", url: "#privacy" }
    ]
  }
};
