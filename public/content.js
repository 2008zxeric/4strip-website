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
      label: "业务架构", href: "#business",
      sub: [
        { label: "同业服务", href: "#business?brand=tongye" },
        { label: "目的地接待", href: "#business?brand=mudidi" },
        { label: "创新品牌", href: "#business?brand=chuangxin" },
        { label: "亲子品牌", href: "#business?brand=qinzi" },
        { label: "青年品牌", href: "#business?brand=qinnian" },
        { label: "乐龄品牌", href: "#business?brand=leling" },
        { label: "TGO部门", href: "#business?brand=tgo" }
      ]
    },
    {
      label: "新闻资讯", href: "#news",
      sub: [
        { label: "四季游资讯", href: "#news?cat=info" },
        { label: "四季荣誉", href: "#news?cat=honor" }
      ]
    },
    {
      label: "活动案例", href: "#cases",
      sub: [
        { label: "品牌活动", href: "#cases?cat=brand" },
        { label: "主题活动", href: "#cases?cat=theme" }
      ]
    },
    {
      label: "四季风采", href: "#moments",
      sub: [
        { label: "四季时光", href: "#moments?cat=time" },
        { label: "四季公益", href: "#moments?cat=charity" }
      ]
    },
    { label: "商务合作", href: "#cooperation" },
    { label: "联系我们", href: "#contact" }
  ],

  // 首页 Hero（大图轮播）
  hero: [
    { img: "img/4d322aeac7.webp", title: "山海之间 · 四季皆游", sub: "用温暖陪伴每一段旅程" },
    { img: "img/e4f39e4a33.webp", title: "全域旅游 · 目的地接待", sub: "贵州 · 四川 · 浙江 · 印度尼西亚（筹）· 入境业务部" },
    { img: "img/993674ef79.webp", title: "多元品牌 · 创新未来", sub: "亲子 · 青年 · 乐龄 · 出境 · 入境 全栈品牌矩阵" }
  ],
  heroCta: {
    primary: { label: "了解集团业务", href: "#business" },
    secondary: { label: "商务合作", href: "#cooperation" }
  },

  // 关于集团
  about: {
    introImage: "img/8bd6b9882e.webp",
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
      { year: "2021", text: "启程（私享家）/ 星期五行走课堂 / 宁波50强旅行社" },
      { year: "2022", text: "番小茄亲子 / 老友记 / 青遇 / 四川四季游成立，总部评为四星旅行社" },
      { year: "2023", text: "成立TGO部门，评选为浙江省百强、浙江省新锐旅行社" },
      { year: "2024", text: "成立印度尼西亚四季游，鄞州区十佳优秀旅行社、九元航空最佳合作商" }
    ],
    culture: [
      { k: "愿景", v: "做百年文旅品牌" },
      { k: "使命", v: "用温暖陪伴每一段旅程" },
      { k: "理念", v: "以人为本，做为社会创造价值的文旅企业" }
    ],
    // 组织架构（依据集团公开信息整理：总部 + 分公司 + 业务中心/品牌）
    org: [
      { group: "总部", items: ["浙江四季游文旅集团（宁波总部）"] },
      { group: "分公司", items: ["贵州四季游", "四川四季游", "浙江四季游", "印度尼西亚四季游（筹）"] },
      { group: "业务中心", items: ["同业服务中心", "目的地接待中心", "入境业务部 4Strip", "TGO 四季导行家"] },
      { group: "品牌矩阵", items: ["番小茄亲子旅行", "星期五行走课堂", "青遇青年社交旅行", "老友记俱乐部", "私享家高定旅行", "四季环旅", "四季行迹"] }
    ]
  },

  // 业务架构（img 使用无叠字的干净实拍图）
  business: [
    {
      id: "tongye", tier: "core", name: "同业服务", en: "WHOLESALE",
      desc: "国内 · 轻旅 · 出境",
      detail: "深耕十余年的旅游综合批发商，一手地接、航空、景区资源，与国航、东航、南航、长龙、多彩贵州、九元等长期战略合作。",
      img: "img/7d5b9809ca.webp"
    },
    {
      id: "mudidi", tier: "core", name: "目的地接待", en: "DESTINATION",
      desc: "贵州 · 四川 · 浙江 · 印度尼西亚（筹）· 入境业务部",
      detail: "贵州、四川、浙江三地分公司与印度尼西亚（筹）联动，并设入境业务部 4Strip，提供从资源直采到落地执行的一站式地接服务。",
      img: "img/db2811ba4c.webp"
    },
    {
      id: "chuangxin", tier: "brand", name: "创新品牌", en: "INNOVATION",
      desc: "四季行迹",
      detail: "以体验为导向，打造有温度的旅游产品与目的地运营。",
      img: "img/c433245db3.webp"
    },
    {
      id: "qinzi", tier: "brand", name: "亲子品牌", en: "FAMILY",
      desc: "番小茄 · 星期五行走课堂",
      detail: "跟着课本去旅行，在行走中打开孩子的世界。",
      img: "img/babcb93c80.webp"
    },
    {
      id: "qinnian", tier: "brand", name: "青年品牌", en: "YOUTH",
      desc: "青遇",
      detail: "青年社交旅行，让旅途成为相遇的起点。",
      img: "img/789226f40c.webp"
    },
    {
      id: "leling", tier: "brand", name: "乐龄品牌", en: "GOLDEN YEARS",
      desc: "老友记",
      detail: "老友记，老好玩儿——为乐龄朋友打造的高品质兴趣旅行俱乐部。",
      img: "img/ccaf860628.webp"
    },
    {
      id: "tgo", tier: "unit", name: "TGO部门", en: "TGO",
      desc: "四季导行家",
      detail: "Travel Genial Organizer，文旅产业链跨角色执行节点。",
      img: "img/e13703cf15.webp"
    }
  ],

  // 新闻资讯：cat = info（四季游资讯）/ honor（四季荣誉），链接到微信公众号原文
  news: [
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
    { cat: "theme", title: "一起来徒步 · 征服鄞江一线天", img: "img/c5ccb8cbdf.webp" },
    { cat: "brand", title: "绿墨春樱 沉石浮香", img: "img/c2feb9dab6.webp" },
    { cat: "brand", title: "温暖有光 · 3月女性高定私享会", img: "img/f74f450090.webp" },
    { cat: "theme", title: "在自然里，把「疯狂动物城」搬到生日派对", img: "img/2c02f3db3f.webp" }
  ],

  // 四季风采：photo = 现场照片墙；time（四季时光）/ charity（四季公益）为公众号文章
  moments: {
    photos: [
      { img: "img/cfbd47a775.webp", cap: "团队出行 · 撒欢向海 逐梦同行" },
      { img: "img/e13703cf15.webp", cap: "年度欢聚 · 一起走过的四季" },
      { img: "img/370eeb56ac.webp", cap: "团队拓展 · 挑战自我" },
      { img: "img/8bd6b9882e.webp", cap: "团队文化 · 长桌交流" },
      { img: "img/2c02f3db3f.webp", cap: "亲子公益课 · 走进社区" },
      { img: "img/3d6d00ad9e.webp", cap: "伙伴相聚 · 一桌热气腾腾" }
    ],
    time: [
      { title: "浙江四季游文旅集团第四季度生日会温馨上演", url: "https://mp.weixin.qq.com/s/SebteJEp_R7wHOx9ZJzNgQ" },
      { title: "赋能人才，驱动未来：浙江四季游文旅集团重磅投入打造学习型团队", url: "https://mp.weixin.qq.com/s/xQ1Z5SdB0bYn7Y78Zml2Fg" },
      { title: "凝聚共识，知行合一：我司成功举办价值观研讨会，深化「八要八不要」行为准则", url: "https://mp.weixin.qq.com/s/jF-07n-KBLSZPziynClE_A" },
      { title: "四季时光 | 2025第三季度生日会暨优秀员工颁奖礼温馨启幕", url: "https://mp.weixin.qq.com/s/0QNzbzd4cyitEQE81S4xcg" },
      { title: "四季时光 | 象山南铂度假酒店2天1晚的快乐之旅全攻略大放送！", url: "https://mp.weixin.qq.com/s/pD0s1QmebOW6fhXlaeEeeQ" },
      { title: "四季旅咖 | 芳香疗愈与手语咖啡 让温暖在指尖蔓延", url: "https://mp.weixin.qq.com/s/Wax1Sff2UPWu_SMG5_aT4g" },
      { title: "凝「新」聚力，扬帆起航 | 四季游第二季度新员工培训圆满举行", url: "https://mp.weixin.qq.com/s/EJgpBaaQG3lKKNiV0F_qEw" },
      { title: "【寻味元宵 · 暖春福利季】写字楼里的惊喜咖啡派对", url: "https://mp.weixin.qq.com/s/-xw9eYFCctiguTXez-gxMg" },
      { title: "2025开门红丨浙江四季游乘势而上开新局 开工大吉万事利", url: "https://mp.weixin.qq.com/s/sUYd2CeKh9UNL5rSBAfyEg" },
      { title: "浙江四季游文旅集团2025第一季度生日会 | 气氛温馨，惊喜连连！", url: "https://mp.weixin.qq.com/s/0FkOIvpxYf2heV5fTyfbzQ" },
      { title: "阅书海 读四季 看世界——「读书的乐趣与方法」首场主题读书会圆满举办", url: "https://mp.weixin.qq.com/s/LqiAcYr9ErVh7tEu2xeePA" },
      { title: "四季同行 · 共绘前程 | 四季游2024年中总结大会暨团建活动圆满结束", url: "https://mp.weixin.qq.com/s/Ru_oIP6A8UeOXkms1GbYwg" },
      { title: "四季游携手宁波城市学院拥抱新媒体", url: "https://mp.weixin.qq.com/s/Q14mlM3toS9fcwPixCc3Tw" }
    ],
    charity: [
      { title: "四季游旗下番小茄 & 星期五带着公益课进社区啦", url: "https://mp.weixin.qq.com/s/yP0FHnA26sdT9eGh-l1cFQ" }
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
        note: "无论是200人的企业年度出行，还是小众主题的深度体验，我们提供从资源对接到落地的一站式定制服务。"
      },
      {
        name: "异业合作", tag: "跨界共赢，放大品牌价值", tel: "15058013670",
        items: ["会员权益互通，品牌客户增值服务", "联合营销：文旅 + 健康 / 教育 / 体育等主题项目", "渠道共享：线上平台流量互换、线下场景植入"],
        note: "通过旅游产品赋能您的客户体验，我们与跨行业品牌携手创造增量价值。"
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
    address: "浙江省宁波市鄞州区广博国贸中心 19F06",
    hours: "周一至周五 8:40-17:30（需提前 1 天预约）",
    customerService: "https://work.weixin.qq.com/kfid/kfc3608c360a8609fa3"
  },

  // 法务文本（2026-12 重写，替换旧站模板商残留文案）
  legal: {
    statement: {
      title: "网站声明",
      updated: "2026-12-21",
      intro: "本网站（www.4strip.com 及 new.4strip.com，下称「本网站」）由浙江四季游文旅集团有限公司（下称「本公司」）运营。访问者在浏览或使用本网站前，请仔细阅读本声明；访问、浏览或使用本网站，即视为已阅读并同意本声明全部内容。",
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
          "「四季游」「番小茄」「青遇」「老友记」「四季环旅」「4Strip」「TGO」等名称与标识为本公司或关联主体所有，未经许可不得使用。"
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
