#!/usr/bin/env node
/* ============================================================
 * 四季游官网内容后台 · admin.4strip.com
 * 零依赖 Node（>=18），单文件服务：
 *   node server.js passwd   # 交互设置管理员口令（只存 scrypt 哈希）
 *   node server.js init     # 从 content.js 生成 data/content.json
 *   node server.js          # 启动（默认 127.0.0.1:8787）
 * 环境变量：PORT / HOST / SITE_DIR（静态站 public 目录）/ PREVIEW_URL
 * 说明：本文件不包含任何口令或密钥；首次启动自动生成 data/secret。
 * ============================================================ */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');

const ROOT = __dirname;
const DATA = path.join(ROOT, 'data');
const BACKUPS = path.join(DATA, 'backups');
const SITE_DIR = process.env.SITE_DIR || path.resolve(ROOT, '..', 'site', 'public');
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const PREVIEW_URL = process.env.PREVIEW_URL || 'http://127.0.0.1:8123/';
const AUTH_FILE = path.join(DATA, 'auth.json');
const USERS_FILE = path.join(DATA, 'users.json');
/* 初始账号种子：仅 scrypt 哈希（无明文）。首次启动写入 data/users.json，之后以该文件为准，改密/调范围都存那里。 */
const SEED_USERS = {"01":{"salt":"c7396f1f48af2970236976979e00f0e6","hash":"eed9b7e8eb44344ed91ea3ce81a54ce0fedb0e2f426239e7b1b1bd9a618868f3caafe71fec3373527494aeb6c37d99bfdfca89c8694033312294c29f7e0f2b48","scopes":["tongye"],"mustChange":true,"disabled":false,"ver":1},"02":{"salt":"40157edc4759f9d47cd4fe5ad24be3c5","hash":"312ab1e04f72d121f6fa0417174978b39bf8ae82a334b85ab17cd4f1e2e726240a6a3b4eb4a3b0c7e440c84096bfd78b536fc8129bb57ed8f88be7d4401c807e","scopes":["qinzi"],"mustChange":true,"disabled":false,"ver":1},"03":{"salt":"584b11549fcc7cba85e230279b861440","hash":"633e4ffa39bb2f05c45729fa94f966248c050d04c6f331d3fd0b8a9a5a7d4ce384fd5b1cfb469d64b2941864b342c68e6411649b0df9d4a346b585b2b166140b","scopes":["mudidi"],"mustChange":true,"disabled":false,"ver":1},"04":{"salt":"309dbf48a01f00e409471dd234e29ed6","hash":"a49bff00441c7f63b2d02f16a8b49ca37764ac4a848347ae798c22217568d39c20a1985e2bc29b697ef9f1a7ddfa2dd620709b6556e6be8b891529daa53f78fc","scopes":["qinnian"],"mustChange":true,"disabled":false,"ver":1},"05":{"salt":"0b4e3f51d8f12022cdae888aed0b49a2","hash":"2c8639008e4705d313e9bf534b64c27b70f0149b954b59f06d95c830f7f08ee78ad9d618594c270301f823784a00e9485412fae05d1e468efcb9a2215534b7d3","scopes":["leling"],"mustChange":true,"disabled":false,"ver":1},"06":{"salt":"b46b2bcd47ca7bd6c5abcfba249c2a54","hash":"1e16427edac403bfef92c834bf5dddcf6c9e0c20bf4bdbbc28a2167314ac7d6431ec6bab0950c1d0e03550e4e9e0d94b97bf0caafc64f048592863fc21946f85","scopes":["museum"],"mustChange":true,"disabled":false,"ver":1},"07":{"salt":"8b93d6401e296f431320a580a74df50b","hash":"68b68db7ba8b4c2e537856c86a5390366789805dc00d0a8859eab80d67b12e6360e740cb6e6bcdbf615eab74dc4c95b5dcd18226dd93243451457247c0f9f0b3","scopes":["touyun"],"mustChange":true,"disabled":false,"ver":1},"08":{"salt":"f27b826b4b5b040112f95c25c10703ea","hash":"f2404541bb5f0b3eab3b1c52c606e611688290f34d7a13cb2c06a275989bab0fe02baaba3db249efd3c70002f550ccdeafcdd329cdcdadf136700e1a0d7849b9","scopes":["tgo"],"mustChange":true,"disabled":false,"ver":1},"09":{"salt":"0285b26b7cd8d38cc834ab3ce50b7a20","hash":"9287acda9ef18fd74b719723f8666580ef714be78eac5de487d88d0990018badaf6120db54e86720ba63ced714923d6b5819b50adfe47ebbaa35d0572a51f491","scopes":[],"mustChange":true,"disabled":false,"ver":1},"10":{"salt":"c450b0b6c5c26e9c207240a77a4d993c","hash":"f9da47dd1041d8775728d18c4c8c0d5a940450f8fb11fb27fb714b26d8cbd09888f241e326600f425acb76921f0c6abeb82794b1e1b898746b7db638df704090","scopes":[],"mustChange":true,"disabled":false,"ver":1},"11":{"salt":"9af1925886823c2924d4ccf7d5a2da2c","hash":"337c027cb3a5cf3b1dd7848c2d14ea4c0cebf326f9c80b49c85257b7976b776feaa7ae28c89bfdefe48847c21d93263007e71d97c0080b2faa5fd0bd2a396b82","scopes":["tongye:xinan"],"mustChange":true,"disabled":false,"ver":1},"12":{"salt":"4c7affc292aa2f2752363a816e4ddff3","hash":"068918d782bd712577dc808a0abcced0494f768eb3400b686f643cb8a96acd61e956dd663ae8fb74610aecc7f9353cba3637298fa7fd27ce9c3519d125d3ea4c","scopes":["tongye:chuanyu"],"mustChange":true,"disabled":false,"ver":1},"13":{"salt":"561ae627c479c08c36d201e5f37b751a","hash":"c5cc0d2853a1f3501925332657a94185ff26de1f84706d061c26ef8e7d2cb69706c1b6f356a8e004cceac445a9d5b965abe208e9436c56ba632b2412e3d287b3","scopes":["tongye:beifang"],"mustChange":true,"disabled":false,"ver":1},"14":{"salt":"6c71a1f29998c39d20f807104f9f3226","hash":"c6421b95209bc34ea18dca3ac0d269475ce3994dd67841122deee1874eb1cae30e94658446580d6ce7ac4fc8ee5346a0dac6cea153146aa63446077d0a17ad49","scopes":["tongye:huanan"],"mustChange":true,"disabled":false,"ver":1},"15":{"salt":"6ee6126f0daed3e78e43b680da2fa102","hash":"dbfb48f063bf18c5a531f48ef75f723261e95949d9bb2402bb839e5fa50a36e4f65729a9f966f72d18eccadb16c62ccc3aa13b2c70df74f86433ea6deed3d21f","scopes":["tongye:qinglv"],"mustChange":true,"disabled":false,"ver":1},"16":{"salt":"f09bae04e0b5080eaefcb9db3b0cfb30","hash":"cbbcecc0f764b11a6fb3b2269718824a256873b407d044a8779c83fcaf7b87ee526f17df2c707c9d184e453661d87bc3fc5b4f85bd3c745c41a5645b499a4a2a","scopes":["tongye:qita"],"mustChange":true,"disabled":false,"ver":1},"17":{"salt":"0285b26b7cd8d38cc834ab3ce50b7a20","hash":"9287acda9ef18fd74b719723f8666580ef714be78eac5de487d88d0990018badaf6120db54e86720ba63ced714923d6b5819b50adfe47ebbaa35d0572a51f491","scopes":["*"],"mustChange":true,"disabled":false,"ver":1},"18":{"salt":"c450b0b6c5c26e9c207240a77a4d993c","hash":"f9da47dd1041d8775728d18c4c8c0d5a940450f8fb11fb27fb714b26d8cbd09888f241e326600f425acb76921f0c6abeb82794b1e1b898746b7db638df704090","scopes":["*"],"mustChange":true,"disabled":false,"ver":1},"eric":{"salt":"f3557d0fa8ca41f4796ba065a4fe88a8","hash":"7b3b1a05c6095a395fab4d6257e626c9c895b0e90a2a300856475fda3139493d67887c9c952282d8b04966659cdaf23f3061cce94eedcd8573b2d887faaedd72","scopes":["*"],"mustChange":false,"disabled":false,"ver":1}};
const BRANDS=['tongye','mudidi','qinzi','qinnian','leling','museum','touyun','tgo'];
const SECTIONS=['xinan','chuanyu','beifang','huanan','qinglv','qita'];
/* 员工账号（Eric 20261228 账号体系重设计）：登录名=企业邮箱前缀拼音，中文姓名显示；
 * 登录支持中文姓名（唯一时）/邮箱前缀/完整邮箱，服务端 resolveLoginUser 解析。
 * 权限预勾类：super='*'（仅 eric，17/18 为迁移期旧管理员）；site=网站管理（全站对外图文保存，
 * 无账号管理/备份恢复权）；品牌一级=品牌 scope；品牌二级=tongye:分区；kb=通用管理（知识库投喂/查）。
 * 首批同业中心 15 人：王滨品牌一级（tongye+kb）；计调 10 人分区二级+kb；销售 4 人仅 kb。
 * 初始口令复用种子 01 的 salt/hash（与现统一初始口令相同），mustChange=true，首登强制改密；明文不入代码。 */
/* 33人名单服务端定版（Eric 20261231 胡佳雯 unknown_user 修复）：名单页不能只在前端有名字、
 * 服务端却没账号。启动/读账号时幂等补齐缺失的普通员工账号（首登强制改密），已有账号不覆盖口令/停用/已勾权限；
 * 周祥/孙华强由旧管理员迁移建号，不在此用普通初始哈希补种。 */
const KB_ROSTER_33=[["王成琳","wangchenglin","同业中心","计调-四川","tongye:chuanyu,kb","tongye","四川,川渝","read,submit,poster"],["欧阳莉平","ouyangliping","同业中心","计调-四川/西昌","tongye:chuanyu,kb","tongye","四川,西昌,川渝","read,submit,poster"],["胡丽清","huliqing","同业中心","计调-重庆/东北/北京","tongye:chuanyu,tongye:beifang,kb","tongye","重庆,东北,北京","read,submit,poster"],["陈琦","chenqi","同业中心","计调-重庆/东北/北京","tongye:chuanyu,tongye:beifang,kb","tongye","重庆,东北,北京","read,submit,poster"],["胡蓓芬","hubeifen","同业中心","计调-云南/贵州","tongye:xinan,kb","tongye","云南,贵州,西南","read,submit,poster"],["朱丽萍","zhuliping","同业中心","计调-新疆/贵州","tongye:xinan,tongye:beifang,kb","tongye","新疆,贵州","read,submit,poster"],["蔡永波","caiyongbo","同业中心","计调-新疆/贵州","tongye:xinan,tongye:beifang,kb","tongye","新疆,贵州","read,submit,poster"],["方佩峰","fangpeifeng","同业中心","计调-贵州散客","tongye:xinan,kb","tongye","贵州,西南","read,submit,poster"],["张运婷","zhangyunshu","同业中心","计调-四川/西昌","tongye:chuanyu,kb","tongye","四川,西昌,川渝","read,submit,poster"],["方凯玲","fangkailing1","同业中心","计调-广东/西北","tongye:huanan,tongye:beifang,kb","tongye","广东,西北,华南","read,submit,poster"],["王滨","wangbin","同业中心","同业主管","tongye,kb","tongye","同业","read,submit,poster,review"],["孙华兴","sunhuaxing","同业中心","销售","kb","tongye","销售","read,submit"],["张运藤","zhangyunteng","同业中心","销售","kb","tongye","销售","read,submit"],["肖利松","xiaolisong","同业中心","销售","kb","tongye","销售","read,submit"],["郑勇","zhengyong","同业中心","销售","kb","tongye","销售","read,submit"],["吴迪","wudi","新质文旅","博物馆","museum,kb","museum","博物馆","read,submit,poster"],["施磊杰","shileijie","新质文旅","目的地地接","mudidi,kb","mudidi","目的地","read,submit,poster"],["王燕萍","wangyanping","新质文旅","新质文旅主管","mudidi,museum,leling,qinzi,kb","all","新质文旅","read,submit,poster,review"],["戴思乐","daisile","品宣部","品宣","site,kb","all","品宣","read,submit,poster,site"],["胡佳雯","hujiawen","品宣部","品宣","site,kb","all","品宣","read,submit,poster,site"],["赵洁遥","zhaojieyao","财务部","财务","kb","all","财务","read,submit"],["俞意君","yuyijun","财务部","财务","kb","all","财务","read,submit"],["周涛","zhoutao","人事行政部","人事行政","kb","all","人事行政","read,submit"],["张倩倩","zhangqianqian","新质文旅","老友记","leling,kb","leling","老友记,乐龄","read,submit,poster"],["苏玟嘉","suwenjia","新质文旅","老友记","leling,kb","leling","老友记,乐龄","read,submit,poster"],["周祥","zhouxiang","总经办","超级管理员","*","all","管理","read,submit,poster,review,site"],["孙华强","sunhuaqiang","总经办","超级管理员","*","all","管理","read,submit,poster,review,site"],["汪露晨","wangluchen","新质文旅","启程亲子","qinzi,kb","qinzi","亲子","read,submit,poster"],["张玲玲","zhanglingling","新质文旅","启程亲子","qinzi,kb","qinzi","亲子","read,submit,poster"],["赵周燕","zhaozhouyan","春夏秋冬","春夏秋冬","kb","all","春夏秋冬","read,submit,poster"],["高鹰飞","gaoyingfei","春夏秋冬","春夏秋冬","kb","all","春夏秋冬","read,submit,poster"],["朱伶臻","zhulingzhen","春夏秋冬","春夏秋冬","kb","all","春夏秋冬","read,submit,poster"],["陈律翼","chenlyuyi","投资与运作","投运","touyun,kb","touyun","投运","read,submit,poster"]];
const STAFF_SEED=KB_ROSTER_33.filter(r=>r[4]!=='*').map(r=>({username:r[1],name:r[0],dept:r[2],role:r[3],scopes:r[4].split(',').filter(Boolean),permissions:r[7].split(',').filter(Boolean),email:r[1]+'@4strip.com'}));
/* 账号改名迁移（Eric 20261225：全部两位数 01-08/09-10预留/11-16分区，eric 不变）。
 * 幂等：旧名存在且新名不存在时改名，保留哈希/范围/首登状态/ver；旧会话 cookie 含旧名，改名后自然失效。 */
const RENAME_USERS={'001':'01','002':'02','003':'03','004':'04','005':'05','006':'06','007':'07','008':'08','009':'09','010':'10','01A':'11','01B':'12','01C':'13','01D':'14','01E':'15','01F':'16'};
function migrateUserNames(users){ let changed=false; for(const [o,n] of Object.entries(RENAME_USERS)){ if(users[o]&&!users[n]){ users[n]=users[o]; delete users[o]; changed=true; } } if(changed){ try{saveUsers(users);}catch(_){} } return users; }
/* 管理员 17/18（Eric 20261225）：全站范围，首登强制改密；eric 为超级管理员，下拉/列表隐藏且仅本人可改。
 * 幂等补种：users.json 缺 17/18 时从种子补入，已存在不覆盖（保留其改密/范围）。 */
function ensureAdmins(users){ let changed=false; for(const n of ['17','18']){ if(!users[n]){ users[n]=JSON.parse(JSON.stringify(SEED_USERS[n])); changed=true; } } if(changed){ try{saveUsers(users);}catch(_){} } return users; }
/* 员工账号幂等补种：缺失才建（初始哈希复用种子 01、mustChange=true）；
 * 已存在只补空缺元数据（name/dept/role/email），绝不覆盖其改密/权限/停用状态。 */
function ensureStaffUsers(users){
  let changed=false;
  for(const s of STAFF_SEED){
    const rec=users[s.username];
    if(!rec){
      users[s.username]={ salt:SEED_USERS['01'].salt, hash:SEED_USERS['01'].hash,
        scopes:[...s.scopes], mustChange:true, disabled:false, ver:1,
        name:s.name, dept:s.dept, role:s.role, email:s.email, permissions:[...s.permissions] };
      changed=true;
    } else {
      for(const k of ['name','dept','role','email']){ if(!rec[k]){ rec[k]=s[k]; changed=true; } }
      if(rec.role==='同业总管'){ rec.role='同业主管'; changed=true; }
      if(!Array.isArray(rec.permissions)){ rec.permissions=[...s.permissions]; changed=true; }
    }
  }
  if(changed){ try{saveUsers(users);}catch(_){} }
  return users;
}
/* 旧编号退役（Eric 20261228：一律姓名拼音）：周祥17→zhouxiang、孙华强18→sunhuaqiang
 * 复制原记录（哈希/范围/权限/待改密状态）建拼音管理员；全部两位数字旧编号停用+会话失效，
 * 数据保留供审计回滚不删除。姓名拼音账号与知识库令牌（如 zhangsan）完全不受影响。幂等。 */
const LEGACY_ADMIN_PINYIN={'17':{username:'zhouxiang',name:'周祥'},'18':{username:'sunhuaqiang',name:'孙华强'}};
function retireLegacyUsers(users){
  let changed=false;
  for(const [num,info] of Object.entries(LEGACY_ADMIN_PINYIN)){
    if(users[num] && !users[info.username]){
      users[info.username]={...JSON.parse(JSON.stringify(users[num])),name:info.name,
        dept:users[num].dept||'总经办',role:users[num].role||'管理员',email:info.username+'@4strip.com',disabled:false,retiredLegacyFrom:num};
      changed=true;
    }
  }
  for(const [username,r] of Object.entries(users)){
    if(/^\d{2}$/.test(username) && (!r.disabled || !r.retiredLegacy)){
      r.disabled=true; r.retiredLegacy=true; r.ver=(r.ver||1)+1; changed=true;
    }
  }
  if(changed){ try{saveUsers(users); audit('legacy numeric accounts retired; pinyin admins zhouxiang/sunhuaqiang ensured');}catch(_){} }
  return users;
}
function loadUsers(){ if(!fs.existsSync(USERS_FILE)){ fs.writeFileSync(USERS_FILE,JSON.stringify(SEED_USERS,null,2),{mode:0o600}); } try{return retireLegacyUsers(ensureStaffUsers(ensureAdmins(migrateUserNames(JSON.parse(fs.readFileSync(USERS_FILE,'utf8'))))));}catch(_){return retireLegacyUsers(ensureStaffUsers(JSON.parse(JSON.stringify(SEED_USERS))));} }
function saveUsers(u){ const t=USERS_FILE+'.tmp-'+Date.now(); fs.writeFileSync(t,JSON.stringify(u,null,2),{mode:0o600}); fs.renameSync(t,USERS_FILE); }
const isAdmin=u=>!!u&&(u.scopes||[]).includes('*');
const hasSite=u=>!!u&&((u.scopes||[]).includes('*')||(u.scopes||[]).includes('site'));
const isLegacyUser=username=>/^\d{2}$/.test(String(username||''));
function validScopes(sc){ return Array.isArray(sc)&&sc.every(x=>typeof x==='string'&&(x==='*'||x==='site'||x==='kb'||BRANDS.includes(x)||(x.startsWith('tongye:')&&SECTIONS.includes(x.slice(7))))); }
/* 每人权限复选（Eric 20261228）：调取/投喂/海报/审核/网站管理，管理员在账号页勾选保存、服务端强制、审计。
 * 全体员工令牌双向：read+submit 为不可取消的基线；poster 只给名单内 26 人（账号页明确勾选者，
 * 17/18 管理员含在 26 人内，eric 超级管理员另计），旧部门编号账号不凭品牌范围自动取得 poster 令牌。
 * 未设置过 permissions 的旧账号仍按 scopes 推导后台海报/网站权限，但调取+投喂始终补齐。 */
const PERMISSIONS=['read','submit','poster','review','site'];
const KB_BASE_PERMISSIONS=['read','submit'];
function validPermissions(p){ return Array.isArray(p)&&p.every(x=>PERMISSIONS.includes(x)); }
function normalizePermissions(p){ return [...new Set([...KB_BASE_PERMISSIONS,...(Array.isArray(p)?p:[]).filter(x=>PERMISSIONS.includes(x))])]; }
function permissionsOf(rec){
  if(!rec) return [];
  if((rec.scopes||[]).includes('*')) return [...PERMISSIONS];
  if(Array.isArray(rec.permissions)) return normalizePermissions(rec.permissions);
  const out=[...KB_BASE_PERMISSIONS]; const sc=rec.scopes||[];
  if(sc.some(x=>BRANDS.includes(x)||x.startsWith('tongye:'))) out.push('poster');
  if(sc.includes('site')) out.push('site');
  return [...new Set(out)];
}
/* poster 令牌资格与后台海报推导分开：必须账号页/名单明确勾选 poster（wangbin 名单内、17/18/eric 管理员除外兜底），
 * 防止销售/财务/人事及旧部门编号账号误得 poster。 */
function tokenPosterEligible(username,rec){
  if(!rec || rec.disabled) return false;
  if(isAdmin(rec) || username==='wangbin') return true;
  return Array.isArray(rec.permissions) && rec.permissions.includes('poster');
}
function tokenScopesForUsers(usernames,users,posterRequested=true){
  const names=(Array.isArray(usernames)?usernames:[]).map(x=>String(x).trim()).filter(Boolean);
  const scopes=[...KB_BASE_PERMISSIONS];
  if(posterRequested && names.length && names.every(u=>tokenPosterEligible(u,users[u]))) scopes.push('poster');
  return scopes;
}
const hasPerm=(me,p)=>!!me&&(me.admin||(me.permissions||[]).includes(p));
/* 登录只认姓名拼音 username（大小写不敏感）；中文姓名、邮箱、旧编号一律拒绝。 */
function resolveLoginUser(users, input){
  const raw=String(input||'').trim();
  if(!/^[A-Za-z]+$/.test(raw)) return null;
  const lower=raw.toLowerCase();
  for(const username of Object.keys(users)){ if(username.toLowerCase()===lower) return username; }
  return null;
}
const SECRET_FILE = path.join(DATA, 'secret');
const CONTENT_FILE = path.join(DATA, 'content.json');
const META_FILE = path.join(DATA, 'content-meta.json');
const BACKUP_KEEP = 60;
const COOKIE = 's4adm';
const MAX_BODY = 75 * 1024 * 1024; /* 知识单批50MB，base64膨胀后约67MB，留正文余量 */

fs.mkdirSync(BACKUPS, { recursive: true });


/* ---------- 知识共享库一期（Eric 20261225）----------
 * 事实源 data/kb.json；附件原件存 data/kb-files/ 且永不通过静态路由外发（只进不出、无导出无下载）。
 * 权限：自己的条目可查改删；他人原文不可交叉看，查知识只回摘要出处；审核仅管理员；机密级仅管理员可见。 */
const KB_FILE = path.join(DATA, 'kb.json');
const KB_FILES = path.join(DATA, 'kb-files');
const KB_CATS = ['产品知识','线路行程','价格政策','退改规则','集合交通','适老适童','销售话术','同业政策','内部流程','目的地见闻'];
const KB_BRANDS = [...BRANDS, 'all'];
function loadKb(){ try{ const j=JSON.parse(fs.readFileSync(KB_FILE,'utf8')); if(!Array.isArray(j.entries)) return {entries:[],gaps:[]}; if(!Array.isArray(j.gaps)) j.gaps=[]; return j; }catch(_){ return {entries:[],gaps:[]}; } }
function saveKb(kb){ writeJsonAtomic(KB_FILE, kb); }
const kbExcerpt = (t,n=140)=>String(t||'').replace(/\s+/g,' ').slice(0,n);
function kbPublic(e, me){
  const mine = e.author===me.username;
  const full = mine || me.admin || (me.permissions||[]).includes('review');
  return { id:e.id, title:e.title, brand:e.brand, category:e.category, tags:e.tags||[], sensitivity:e.sensitivity,
    status:e.status, author:e.author, createdAt:e.createdAt, updatedAt:e.updatedAt, reviewNote:e.reviewNote||'',
    fileName:e.fileName||'', fileSize:e.fileSize||0, hasFile:!!e.fileName, mine, summary:e.summary||kbExcerpt(e.body), auto:!!e.auto, source:e.source||'admin', qaQuery:e.qaQuery||'', coreInfo:kbCoreInfo(e),
    reviewedBy:e.reviewedBy||'', reviewedAt:e.reviewedAt||0, reviewMode:e.reviewMode||'', autoApproved:!!e.autoApproved, autoGate:e.autoGate||null,
    deleteRequest:e.deleteRequest||null, deletePending:!!(e.deleteRequest&&e.deleteRequest.status==='pending'),
    body: full ? e.body : undefined, excerpt: kbExcerpt(e.body),
    risk: (me.admin||(me.permissions||[]).includes('review')) ? kbRiskAssess(e) : undefined };
}

/* 审核 AI 预判断（Eric 20261228）：按旅游行业常规风险规则给待审核条目打标签提醒，
 * 三档：无风险 / 风险较小 / 重要需关注。仅无风险且过全部安全门槛才自动通过（见 kbAutoApproveEligible）；
 * 风险较小须审核人批量确认，重要需关注逐条审。
 * 规则引擎先行（与 kbAuto 同口径），FastGPT 接入后同接口可换模型复核。 */
const KB_RISK_RULES = [
  /* [档位, 标签, 正则, 提醒] */
  ['high','机密价格',/(结算价|成本价|底价|返佣|返点|毛利|利润率|供应商报价|内部报价|回扣)/,'含结算/成本/返佣类机密，确认密级与可见范围，勿对外引用'],
  ['high','个人信息',/(身份证号?\s*[:：]?\s*\d{15,18}|1[3-9]\d{9}|护照号\s*[:：]?\s*[A-Za-z0-9]{6,}|银行卡号)/,'疑似含手机号/身份证/护照等个人信息，入库前应脱敏'],
  ['high','承诺保证',/(保证出签|包签|包过|百分之百|100%|无条件退款|保证成团|承诺赔偿|包退包换)/,'含绝对承诺表述，核对能否兑现，防客诉与广告合规风险'],
  ['high','医疗功效',/(治愈|疗效|降血压|降血糖|抗癌|排毒|治疗失眠|药到病除|包治)/,'含医疗功效宣称，旅游产品不得承诺疗效，建议删改'],
  ['high','安全事故',/(事故|伤亡|溺水|坠落|失联|食物中毒|紧急疏散|安全责任)/,'涉及安全事故/责任，确认口径与应急流程是否准确'],
  ['high','证件签证',/(签证被拒|拒签|黑名单|遣返|非法滞留|代办签证.*保证)/,'涉及签证拒签/遣返等敏感结论，核对依据'],
  ['high','赔偿纠纷',/(赔偿|索赔|投诉.*曝光|律师|起诉|仲裁)/,'涉及赔偿/纠纷处理，确认口径经管理层认可'],
  ['low','价格信息',/(\d+\s*元|¥\s*\d+|报价|门市价|优惠价|团费|定金|尾款)/,'含具体价格，核对时效与适用团期，过期价易引客诉'],
  ['low','退改规则',/(退改|退款|取消政策|违约金|改期|退团)/,'退改口径影响客诉，核对与合同/产品页一致'],
  ['low','证件签证',/(护照|签证|港澳通行证|身份证|户口本|出生证明)/,'涉及证件要求，核对最新政策与有效期要求'],
  ['low','保险保障',/(保险|意外险|医疗险|救援|含.*险)/,'涉及保险保障，核对保额/范围表述准确'],
  ['low','未成年老人',/(未成年|儿童单独|老人.*健康|高血压|心脏病|孕妇|行动不便)/,'涉及未成年/老人/特殊人群，确认适老适童与监护要求'],
  ['low','版权图片',/(水印|转载|网图|侵权|版权|盗图|素材来源)/,'涉及图片版权，确认商用授权'],
  ['low','夸大宣传',/(最好|第一|唯一|最便宜|顶级|极致|全网最低|绝无仅有)/,'疑似夸大/极限词，广告法风险，建议改客观表述'],
  ['low','购物安排',/(购物店|自费项目|加点|佣金店|特产店.*停留)/,'涉及购物/自费安排，确认明示与自愿原则'],
];
function kbRiskAssess(e){
  const hay=[e.title,e.category,(e.tags||[]).join(' '),e.summary,e.body,e.fileName].join('\n');
  const reasons=[]; let level='none';
  for(const [lv,tag,re,tip] of KB_RISK_RULES){
    if(re.test(hay)){ reasons.push({level:lv,tag,tip});
      if(lv==='high') level='high'; else if(level==='none') level='low'; }
  }
  if(typeof kbQaSecret==='function' && kbQaSecret(hay) && !reasons.some(r=>r.tag==='机密价格')){
    reasons.unshift({level:'high',tag:'机密词',tip:'含成本/结算/返佣等机密词，须人工确认密级与可见范围'}); level='high';
  }
  if(typeof kbQaHasPii==='function' && kbQaHasPii(hay) && !reasons.some(r=>r.tag==='个人信息')){
    reasons.unshift({level:'high',tag:'个人信息',tip:'疑似含个人信息或令牌，入库前应脱敏'}); level='high';
  }
  if(e.sensitivity==='secret' && !reasons.some(r=>r.tag==='机密价格')){
    reasons.unshift({level:'high',tag:'机密级',tip:'条目标记为机密级，仅管理员可见，确认确需入库'});
    level='high';
  }
  /* 时效：正文出现已过年份的团期/截止 */
  const years=[...hay.matchAll(/(20\d{2})\s*年/g)].map(m=>Number(m[1]));
  const thisYear=new Date().getFullYear();
  if(years.length && Math.max(...years)<thisYear && /(团期|出发|截止|有效|价格|优惠)/.test(hay)){
    reasons.push({level:'low',tag:'时效过期',tip:'内容年份已过，可能过期，核对是否仍有效'});
    if(level==='none') level='low';
  }
  const label=level==='high'?'🔴 重要需关注':level==='low'?'🟡 风险较小':'🟢 无风险';
  return { level, label, reasons:reasons.slice(0,6), assessedAt:Date.now(),
    note:level==='none'?'无风险且过安全门槛可自动通过，审计留痕、可回滚待审。':'AI 预判断仅作提醒；风险较小须审核人确认，重要需关注逐条审。' };
}

/* 重复/更新提示（Eric 20261228）：审核时提示同标题/同内容/相似条目及新旧，帮判断是重复还是更新版。 */
function kbNormTitle(t){ return String(t||'').toLowerCase().replace(/[\s\-—_·.。,:：;；()（）\[\]【】]/g,''); }
function kbBigrams(t){ const x=String(t||'').replace(/\s+/g,''); const set=new Set(); for(let i=0;i<x.length-1;i++) set.add(x.slice(i,i+2)); return set; }
function kbDupHints(e, kb){
  const hints=[]; const myTitle=kbNormTitle(e.title); const myBg=kbBigrams((e.title||'')+(e.summary||''));
  for(const o of kb.entries){
    if(o.id===e.id||o.deleted||kbDeletePending(o)) continue;
    let relation='';
    if(e.contentHash && o.contentHash===e.contentHash) relation='内容完全相同（疑似重复提交）';
    else if(e.sourceKey && o.sourceKey===e.sourceKey && o.author===e.author) relation='同一文件更新版';
    else if(myTitle && kbNormTitle(o.title)===myTitle) relation=(o.createdAt<e.createdAt?'同标题旧条目，本条可能是更新版':'同标题更新条目，本条可能已被替代');
    else {
      const ob=kbBigrams((o.title||'')+(o.summary||''));
      if(myBg.size>8&&ob.size>8){ let inter=0; myBg.forEach(x=>{if(ob.has(x))inter++;});
        const j=inter/(myBg.size+ob.size-inter); if(j>=0.45) relation='内容相似（'+Math.round(j*100)+'%），核对是否重复'; }
    }
    if(relation) hints.push({id:o.id,title:o.title,status:o.status,author:o.author,createdAt:o.createdAt,relation});
    if(hints.length>=4) break;
  }
  return hints;
}

/* 低风险自动审批安全边界（Eric 20261228）：只自动通过🟢无风险，🟡风险较小（含价格/退改/证件等）
 * 仍须审核人批量确认，🔴逐条审。自动门槛全部满足才放行：非机密、无个人信息/机密词、
 * 非问答候选、非 output 成果（AI 生成物须人工核事实）、正文足够、无重复/相似提示。
 * 自动通过记 reviewedBy=system-auto + reviewHistory，审核人可一键回滚待审，全程审计。 */
const KB_AUTO_GATE_LABELS={not_pending:'非待审核状态',secret:'机密级须人工审',qa_candidate_manual:'问答沉淀候选须人工审',output_manual:'output 成果须人工核事实',pii:'含个人信息/令牌须人工审',secret_terms:'含机密词须人工审',risk_not_none:'风险等级非无风险',body_too_short:'正文太短，信息不足须人工审',duplicate_hint:'与已有条目重复/同标题更新须人工审',rolled_back_manual:'管理员已回滚自动通过，须人工审',restored_manual:'管理员恢复条目，须人工审',none_risk_all_gates_passed:'无风险且全部自动门通过'};
function kbAutoGateResult(ok,reason){ return {ok,reason,label:KB_AUTO_GATE_LABELS[reason]||reason}; }
function kbAutoApproveEligible(kb,e){
  if(!e || e.deleted || kbDeletePending(e) || e.status!=='pending') return kbAutoGateResult(false,'not_pending');
  if(e.reviewMode==='rolled-back') return kbAutoGateResult(false,'rolled_back_manual');
  if(e.reviewMode==='restored-manual') return kbAutoGateResult(false,'restored_manual');
  if(e.sensitivity==='secret') return kbAutoGateResult(false,'secret');
  const src=String(e.source||'');
  if(src.startsWith('qa-')) return kbAutoGateResult(false,'qa_candidate_manual');
  if(src==='output') return kbAutoGateResult(false,'output_manual');
  const hay=[e.title,e.summary,e.body].join('\n');
  if(kbQaHasPii(hay)) return kbAutoGateResult(false,'pii');
  if(kbQaSecret(hay)) return kbAutoGateResult(false,'secret_terms');
  if(kbRiskAssess(e).level!=='none') return kbAutoGateResult(false,'risk_not_none');
  const effective=String(e.body||'').replace(/^#.*$/m,'').replace(/\s+/g,'').length;
  if(effective<40 && !(e.fileName&&effective>=20)) return kbAutoGateResult(false,'body_too_short');
  const hardDup=kbDupHints(e,kb).some(d=>/内容完全相同|同一文件更新版|同标题/.test(d.relation));
  if(hardDup) return kbAutoGateResult(false,'duplicate_hint');
  return kbAutoGateResult(true,'none_risk_all_gates_passed');
}
function kbApplyAutoApprove(kb,e,trigger){
  const chk=kbAutoApproveEligible(kb,e); e.autoGate={ok:chk.ok,reason:chk.reason,label:chk.label,trigger:String(trigger||'create').slice(0,40),checkedAt:Date.now()}; if(!chk.ok) return chk;
  const now=Date.now();
  e.status='approved'; e.reviewNote=''; e.reviewedBy='system-auto'; e.reviewedAt=now;
  e.reviewMode='auto-none-risk'; e.autoApproved=true; e.selfReview=false; e.updatedAt=now;
  e.reviewHistory=Array.isArray(e.reviewHistory)?e.reviewHistory:[];
  e.reviewHistory.push({action:'approve',by:'system-auto',mode:'auto-none-risk',trigger:String(trigger||'create').slice(0,40),at:now});
  try{audit(`kb review ${e.id} approve by system-auto [auto-none-risk trigger=${trigger||'create'}]`);}catch(_){}
  return {ok:true,reason:chk.reason};
}

/* 问答沉淀一期（Eric 20261228）：查不到记缺口，纠正/记住生成候选卡，审核后入库。
 * 只记脱敏主题，不存完整聊天；个人信息拦截，机密自动标 secret，AI 不自证。 */
function kbQaRedact(t){
  return String(t||'')
    .replace(/1[3-9]\d{9}/g,'[手机号]')
    .replace(/\d{17}[\dXx]|\d{15}/g,'[证件号]')
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,'[邮箱]')
    .replace(/kbk_[A-Za-z0-9_-]+/g,'[令牌]')
    .replace(/(密码|口令|验证码|secret|token)\s*[:：]?\s*\S+/gi,'$1[已隐藏]')
    .replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
}
function kbQaHasPii(t){
  const x=String(t||'');
  return /1[3-9]\d{9}/.test(x)||/\d{17}[\dXx]/.test(x)||/护照号\s*[:：]?\s*[A-Za-z0-9]{6,}/.test(x)||/银行卡号/.test(x)||/kbk_[A-Za-z0-9_-]+/.test(x);
}
function kbQaSecret(t){ return /(成本|底价|结算价|返佣|返点|毛利|利润率|供应商报价|内部报价|回扣)/.test(String(t||'')); }
function kbRecordGap(kb, query, me, reason){
  const topic=kbQaRedact(query).slice(0,160); if(topic.length<2) return null;
  const key=crypto.createHash('sha256').update(kbNormTitle(topic)).digest('hex').slice(0,16);
  kb.gaps=Array.isArray(kb.gaps)?kb.gaps:[];
  let g=kb.gaps.find(x=>x.key===key && x.status==='open');
  const now=Date.now(); const job=kbJobProfile(me.username);
  if(!g){ g={id:crypto.randomBytes(8).toString('hex'),key,topic,brand:(job&&job.brand)||'all',category:(job&&job.category)||'产品知识',
    jobTitle:(job&&job.jobTitle)||'',count:0,users:[],firstAt:now,lastAt:now,status:'open',reason:reason||'not_found'}; kb.gaps.push(g); }
  g.count++; g.lastAt=now; g.reason=reason||g.reason;
  if(!g.users.includes(me.username)) g.users.push(me.username);
  return g;
}
function kbQaSimilarApproved(kb,text){
  const bg=kbBigrams(text); let best=null,bestScore=0;
  for(const e of kb.entries){ if(e.deleted||e.status!=='approved'||e.sensitivity==='secret') continue;
    const ob=kbBigrams((e.title||'')+(e.summary||'')); if(bg.size<6||ob.size<6) continue;
    let inter=0; bg.forEach(x=>{if(ob.has(x))inter++;});
    const score=inter/(bg.size+ob.size-inter);
    if(score>bestScore){bestScore=score;best=e;}
  }
  return bestScore>=0.55?{entry:best,score:Math.round(bestScore*100)}:null;
}


/* 投喂人汇总（Eric 20261228）：鼓励投喂的统计口径。
 * 提交/入库/待审/退回按条目提交时间筛选；引用为条目累计 citeCount（无逐次时间，界面明示）；
 * 问答沉淀单列候选提交与入库。员工只看自己，管理员看全员（含零投喂，便于提醒）。 */
function kbRangeSince(range){
  const now=Date.now();
  return range==='7d'?now-7*864e5:range==='30d'?now-30*864e5:range==='90d'?now-90*864e5
    :range==='year'?new Date(new Date().getFullYear(),0,1).getTime():0;
}
/* 部门按 Eric 名单表层级（20261228）：同业中心-计调/销售/主管，新质文旅-博物馆/目的地地接/
 * 主管/老友记/启程亲子，品宣部/财务部/人事行政部/总经办-超级管理员/春夏秋冬/投资与运作。
 * 存量账号 dept 可能只写一级（如同业中心），按岗位补二级。
 * 知识统计/考核排除（Eric 20261229）：eric 隐藏超管 + 名单内超级管理员周祥 zhouxiang、
 * 孙华强 sunhuaqiang 不参与知识考核，从投喂名单、271、部门/品牌汇总与未投喂名单剔除；
 * 只改统计口径，不改账号、权限、审核与投喂能力。判定以名单用户名兜底，并识别 scopes=['*']
 * 或岗位为超级管理员，避免存量 dept/role 写法不同漏排。 */
const KB_STATS_EXCLUDED_USERNAMES=new Set(['eric','zhouxiang','sunhuaqiang']);
function kbStatsExcluded(username,users,jobs){
  const u=String(username||'');
  if(KB_STATS_EXCLUDED_USERNAMES.has(u)) return true;
  const rec=(users&&users[u])||{}; const job=(jobs&&jobs[u])||{};
  const role=String(rec.role||job.jobTitle||'');
  return (rec.scopes||[]).includes('*') || role.includes('超级管理员');
}
/* 删除阀门（Eric 20261229）：桌面文件夹清理/同步缺失永不删后台；同步接口只有新增与去重，
 * 无删除/墓碑通道，100条传后本地剩30条后台仍100条。后台手动删除只生成申请并冻结条目
 * （索引/API/审核队列不可见），超级管理员批准后才软删彻底生效；驳回恢复原状态。全程审计，
 * 已批准删除仍可由管理员恢复到待审核，避免误删不可逆。 */
const KB_SUPER_ADMINS=new Set(['eric','zhouxiang','sunhuaqiang']);
const kbDeletePending=e=>!!(e&&e.deleteRequest&&e.deleteRequest.status==='pending');
const isKbSuperAdmin=me=>!!me&&KB_SUPER_ADMINS.has(me.username)&&(me.admin||(me.scopes||[]).includes('*'));
function kbRequestDelete(e,me,mode,note){
  if(!e||e.deleted) return {ok:false,error:'not_found'};
  if(kbDeletePending(e)) return {ok:false,error:'delete_pending',message:'已提交删除申请，等待超级管理员审批。'};
  const now=Date.now();
  e.deleteRequest={status:'pending',requestedBy:me.username,requestedAt:now,mode:String(mode||'self').slice(0,20),
    note:String(note||'').slice(0,300),prevStatus:e.status,prevReviewNote:e.reviewNote||''};
  e.updatedAt=now;
  e.reviewHistory=Array.isArray(e.reviewHistory)?e.reviewHistory:[];
  e.reviewHistory.push({action:'delete-request',by:me.username,mode:e.deleteRequest.mode,note:e.deleteRequest.note,at:now});
  try{audit(`kb delete-request ${e.id} by ${me.username} mode=${e.deleteRequest.mode}`);}catch(_){}
  return {ok:true};
}
function kbApproveDelete(e,me){
  if(!kbDeletePending(e)) return {ok:false,error:'no_delete_request'};
  const now=Date.now(), req=e.deleteRequest;
  e.deleted=true; e.deletedBy=req.requestedBy; e.deletedAt=now; e.deleteMode=req.mode;
  e.deleteApprovedBy=me.username; e.deleteApprovedAt=now;
  if(req.mode==='review'){ e.status='rejected'; e.reviewNote=req.note||'不通过，超级管理员已批准删除。'; }
  e.deleteRequest={...req,status:'approved',decidedBy:me.username,decidedAt:now};
  e.updatedAt=now;
  e.reviewHistory=Array.isArray(e.reviewHistory)?e.reviewHistory:[];
  e.reviewHistory.push({action:'delete-approved',by:me.username,requestedBy:req.requestedBy,mode:req.mode,at:now});
  try{audit(`kb delete-approved ${e.id} requestedBy=${req.requestedBy} approvedBy=${me.username} mode=${req.mode}`);}catch(_){}
  return {ok:true};
}
function kbRejectDelete(e,me,note){
  if(!kbDeletePending(e)) return {ok:false,error:'no_delete_request'};
  const now=Date.now(), req=e.deleteRequest;
  e.status=req.prevStatus||e.status; e.reviewNote=req.prevReviewNote||'';
  e.deleteRequest={...req,status:'rejected',decidedBy:me.username,decidedAt:now,decisionNote:String(note||'').slice(0,300)};
  e.updatedAt=now;
  e.reviewHistory=Array.isArray(e.reviewHistory)?e.reviewHistory:[];
  e.reviewHistory.push({action:'delete-rejected',by:me.username,requestedBy:req.requestedBy,mode:req.mode,note:String(note||'').slice(0,300),at:now});
  try{audit(`kb delete-rejected ${e.id} requestedBy=${req.requestedBy} rejectedBy=${me.username} mode=${req.mode}`);}catch(_){}
  return {ok:true};
}
/* 超级管理员直接删除（Eric 20261229：无用知识管理员直接删要有入口）：
 * 仅 eric/周祥/孙华强，软删留审计，诊断面板可恢复；普通管理员/审核仍走申请审批。 */
function kbDirectDelete(e,me,note){
  if(!e||e.deleted) return {ok:false,error:'not_found'};
  const now=Date.now();
  e.deleted=true; e.deletedBy=me.username; e.deletedAt=now; e.deleteMode='super-direct';
  e.deleteApprovedBy=me.username; e.deleteApprovedAt=now;
  e.reviewNote=String(note||'超级管理员直接删除（无用知识）。').slice(0,300);
  if(e.deleteRequest&&e.deleteRequest.status==='pending')
    e.deleteRequest={...e.deleteRequest,status:'approved',decidedBy:me.username,decidedAt:now,decisionNote:'超级管理员直接删除'};
  e.updatedAt=now;
  e.reviewHistory=Array.isArray(e.reviewHistory)?e.reviewHistory:[];
  e.reviewHistory.push({action:'delete-direct',by:me.username,mode:'super-direct',note:e.reviewNote,at:now});
  try{audit(`kb delete-direct ${e.id} by ${me.username}`);}catch(_){}
  return {ok:true};
}
function kbDeptLabel(rec,job){
  const dept=String((rec&&rec.dept)||(job&&job.dept)||'').trim();
  const role=String((rec&&rec.role)||(job&&job.jobTitle)||'').trim();
  if(!dept) return '未填部门';
  if(dept.includes('-')) return dept;
  if(dept==='同业中心') return '同业中心-'+(role.includes('销售')?'销售':role.includes('总管')||role.includes('主管')?'主管':'计调');
  if(dept==='新质文旅') return '新质文旅-'+(role||'主管');
  if(dept==='总经办'&&role.includes('管理员')) return '总经办-超级管理员';
  return dept;
}
function kbContributorStats(kb, me, opts={}){
  const range=['7d','30d','90d','year','all'].includes(opts.range)?opts.range:'30d';
  const since=kbRangeSince(range); const brand=String(opts.brand||''); const dept=String(opts.dept||'');
  const users=loadUsers(); const jobs=loadKbJobProfiles().profiles||{};
  const blank=(username)=>{ const rec=users[username]||{}; const job=jobs[username]||{};
    return {username,name:rec.name||username,dept:kbDeptLabel(rec,job),role:rec.role||job.jobTitle||'',
      submitted:0,approved:0,pending:0,rejected:0,cites:0,qaSubmitted:0,qaApproved:0,
      outputSubmitted:0,outputApproved:0,autoApproved:0,manualApproved:0,activeWeeks:new Set(),lastAt:0,brands:{},score:0}; };
  const rows={};
  const ensure=(u)=>rows[u]||(rows[u]=blank(u));
  if(me.admin){ for(const [u,rec] of Object.entries(users)){ if(!kbStatsExcluded(u,users,jobs)&&!isLegacyUser(u)&&!rec.disabled) ensure(u); } }
  else if(!kbStatsExcluded(me.username,users,jobs)) ensure(me.username);
  const entries=(kb.entries||[]).filter(e=>!e.deleted&&!kbDeletePending(e)&&!kbStatsExcluded(e.author,users,jobs)&&(e.createdAt||0)>=since&&(!brand||e.brand===brand));
  for(const e of entries){
    if(!me.admin&&e.author!==me.username) continue;
    const r=ensure(e.author); r.submitted++;
    if(e.status==='approved'){r.approved++;r.cites+=(e.citeCount||0);}
    else if(e.status==='pending')r.pending++;
    else if(e.status==='rejected')r.rejected++;
    if(String(e.source||'').startsWith('qa-')){r.qaSubmitted++; if(e.status==='approved')r.qaApproved++;}
    if(e.source==='output'){r.outputSubmitted++; if(e.status==='approved')r.outputApproved++;}
    if(e.status==='approved'&&e.autoApproved)r.autoApproved++;
    if(e.status==='approved'&&!e.autoApproved)r.manualApproved++;
    if(e.createdAt)r.activeWeeks.add(Math.floor(e.createdAt/(7*864e5)));
    r.lastAt=Math.max(r.lastAt,e.createdAt||0);
    const b=e.brand||'all'; r.brands[b]=(r.brands[b]||0)+1;
  }
  let list=Object.values(rows);
  if(dept) list=list.filter(r=>r.dept===dept);
  list.forEach(r=>{ r.activeWeeks=r.activeWeeks?r.activeWeeks.size:0;
    r.approvalRate=(r.approved+r.rejected)?Math.round(r.approved/(r.approved+r.rejected)*100):null;
    r.score=r.approved*10+r.cites*2+r.qaApproved*5+r.outputApproved*5+r.pending*2;
    r.brandList=Object.entries(r.brands).sort((a,b)=>b[1]-a[1]).map(([id,n])=>({id,label:KB_BRAND_CN[id]||id,n})); delete r.brands; });
  list.sort((a,b)=>b.score-a.score||b.approved-a.approved||b.cites-a.cites||b.submitted-a.submitted||a.username.localeCompare(b.username));
  list.forEach((r,i)=>r.rank=i+1);
  const sum=(arr,k)=>arr.reduce((n,r)=>n+(r[k]||0),0);
  const totals={people:list.length,active:list.filter(r=>r.submitted>0).length,submitted:sum(list,'submitted'),
    approved:sum(list,'approved'),pending:sum(list,'pending'),rejected:sum(list,'rejected'),cites:sum(list,'cites'),
    qaSubmitted:sum(list,'qaSubmitted'),qaApproved:sum(list,'qaApproved'),
    outputSubmitted:sum(list,'outputSubmitted'),outputApproved:sum(list,'outputApproved'),
    autoApproved:sum(list,'autoApproved'),manualApproved:sum(list,'manualApproved')};
  const group=(keyFn,labelFn)=>{ const m={}; for(const r of list){ const k=keyFn(r); if(!k)continue;
      m[k]=m[k]||{id:k,label:labelFn(k),people:0,active:0,submitted:0,approved:0,pending:0,rejected:0,cites:0,qaApproved:0};
      const g=m[k]; g.people++; if(r.submitted)g.active++;
      for(const f of ['submitted','approved','pending','rejected','cites','qaApproved'])g[f]+=r[f]||0; }
    return Object.values(m).sort((a,b)=>b.approved-a.approved||b.cites-a.cites||b.submitted-a.submitted); };
  const brandGroups={};
  for(const e of entries){ if(!me.admin&&e.author!==me.username)continue; if(dept&&kbDeptLabel(users[e.author],jobs[e.author])!==dept)continue;
    const b=e.brand||'all'; brandGroups[b]=brandGroups[b]||{id:b,label:KB_BRAND_CN[b]||b,submitted:0,approved:0,pending:0,rejected:0,cites:0,qaApproved:0,authors:new Set()};
    const g=brandGroups[b]; g.submitted++; g.authors.add(e.author);
    if(e.status==='approved'){g.approved++;g.cites+=(e.citeCount||0);} else if(e.status==='pending')g.pending++; else if(e.status==='rejected')g.rejected++;
    if(String(e.source||'').startsWith('qa-')&&e.status==='approved')g.qaApproved++; }
  const brands=Object.values(brandGroups).map(g=>({...g,active:g.authors.size,authors:undefined}))
    .sort((a,b)=>b.approved-a.approved||b.cites-a.cites||b.submitted-a.submitted);
  return {range,since,scope:me.admin?'all':'self',rows:list,totals,
    departments:me.admin?group(r=>r.dept,k=>k):[],brands,
    inactive:me.admin?list.filter(r=>!r.submitted).map(r=>({username:r.username,name:r.name,dept:r.dept})):[],
    departmentsAvailable:[...new Set(Object.entries(users).filter(([u,r])=>!kbStatsExcluded(u,users,jobs)&&!r.disabled&&!isLegacyUser(u)).map(([u,r])=>kbDeptLabel(r,jobs[u])))].sort(),
    excludedFromAssessment:[...KB_STATS_EXCLUDED_USERNAMES],
    note:'引用为入库条目累计引用次数；提交/入库/待审/退回按提交时间筛选；eric 及超级管理员周祥、孙华强不参与知识考核，不计入投喂统计、271与部门汇总。'};
}
/* 审批人统计（Eric 20261228）：谁审、有效审批（审后仍入库未删）、驳回/退回、不通过删除、
 * 自动通过单列 system-auto 不冒充人工；平均审核时长。存量条目用 reviewedBy/reviewedAt，
 * 新条目另有 reviewHistory 可追溯回滚。 */
function kbReviewerStats(kb,since){
  const users=loadUsers(); const m={};
  const blank=(u)=>m[u]||(m[u]={username:u,name:u==='system-auto'?'系统自动（无风险）':((users[u]||{}).name||u),
    dept:u==='system-auto'?'系统':kbDeptLabel(users[u],null),reviewed:0,effectiveApproved:0,rejected:0,deleted:0,
    autoApproved:0,manualApproved:0,selfReview:0,hoursSum:0,hoursN:0,lastAt:0});
  for(const e of (kb.entries||[])){
    if(!e.reviewedBy || e.reviewedBy==='eric' || !(e.reviewedAt>=since)) continue;
    const r=blank(e.reviewedBy); r.reviewed++; r.lastAt=Math.max(r.lastAt,e.reviewedAt||0);
    if(e.selfReview)r.selfReview++;
    if(e.createdAt&&e.reviewedAt>=e.createdAt){r.hoursSum+=(e.reviewedAt-e.createdAt)/36e5;r.hoursN++;}
    if(e.status==='approved'&&!e.deleted){r.effectiveApproved++;
      if(e.autoApproved)r.autoApproved++; else r.manualApproved++;}
    else if(e.deleted)r.deleted++;
    else if(e.status==='rejected')r.rejected++;
  }
  const rows=Object.values(m).map(r=>({...r,avgHours:r.hoursN?Math.round(r.hoursSum/r.hoursN*10)/10:null,
    effectiveRate:r.reviewed?Math.round(r.effectiveApproved/r.reviewed*100):null,hoursSum:undefined,hoursN:undefined}))
    .sort((a,b)=>b.reviewed-a.reviewed||b.effectiveApproved-a.effectiveApproved);
  return {rows,totals:{reviewed:rows.reduce((n,r)=>n+r.reviewed,0),
    effectiveApproved:rows.reduce((n,r)=>n+r.effectiveApproved,0),
    rejected:rows.reduce((n,r)=>n+r.rejected,0),deleted:rows.reduce((n,r)=>n+r.deleted,0),
    autoApproved:rows.reduce((n,r)=>n+r.autoApproved,0)}};
}
/* 3个月考核 271（Eric 20261228）：不只拼数量，防灌水。
 * 100分=有效入库量30（90天30条封顶）+通过质量20（通过率，提交<3条按比例打折）
 * +被引用价值25（50次封顶）+持续性15（活跃周/13）+沉淀贡献10（问答+output入库，10条封顶）。
 * 分层配额 20%优秀/70%一般/10%待改进，但设门槛不硬凑：优秀须≥60分且入库≥10，
 * 待改进仅限后10%且（<30分或零入库）；不达门槛宁可优秀/待改进不满额，避免误伤误奖。 */
function kbAssessment90(kb){
  const stats=kbContributorStats(kb,{username:'eric',admin:true},{range:'90d'});
  const rows=stats.rows.map(r=>{
    const qty=Math.min(r.approved,30)/30*30;
    const decided=r.approved+r.rejected;
    const quality=decided?(r.approved/decided)*20*Math.min(1,decided/3):0;
    const value=Math.min(r.cites,50)/50*25;
    const steady=Math.min(r.activeWeeks||0,13)/13*15;
    const deposit=Math.min((r.qaApproved||0)+(r.outputApproved||0),10)/10*10;
    const total=Math.round((qty+quality+value+steady+deposit)*10)/10;
    return {username:r.username,name:r.name,dept:r.dept,role:r.role,submitted:r.submitted,
      approved:r.approved,rejected:r.rejected,pending:r.pending,cites:r.cites,
      qaApproved:r.qaApproved,outputApproved:r.outputApproved,activeWeeks:r.activeWeeks||0,
      approvalRate:r.approvalRate,parts:{qty:Math.round(qty*10)/10,quality:Math.round(quality*10)/10,
      value:Math.round(value*10)/10,steady:Math.round(steady*10)/10,deposit:Math.round(deposit*10)/10},total};
  }).sort((a,b)=>b.total-a.total||b.approved-a.approved||b.cites-a.cites||a.username.localeCompare(b.username));
  const n=rows.length, excellentQuota=Math.round(n*0.2), poorQuota=Math.round(n*0.1);
  rows.forEach((r,i)=>{ r.rank=i+1; r.percentile=n?Math.round((n-i)/n*100):0;
    if(i<excellentQuota&&r.total>=60&&r.approved>=10)r.tier='优秀';
    else if(i>=n-poorQuota&&(r.total<30||r.approved===0))r.tier='待改进';
    else r.tier='一般'; });
  return {days:90,people:n,quota:{excellent:excellentQuota,general:Math.max(0,n-excellentQuota-poorQuota),poor:poorQuota},
    actual:{excellent:rows.filter(r=>r.tier==='优秀').length,general:rows.filter(r=>r.tier==='一般').length,
      poor:rows.filter(r=>r.tier==='待改进').length},rows,
    rubric:'100分=有效入库30+通过质量20+被引用25+持续性15+问答/output沉淀10；优秀门槛≥60分且入库≥10，待改进仅后10%且<30分或零入库，不硬凑271；eric及超级管理员周祥、孙华强不参与考核。'};
}

/* 问答沉淀二期：高频缺口按品牌+类别聚类，周报汇总近7天缺口/候选/入库/贡献。 */
function kbQaWeekly(kb,me){
  const since=Date.now()-7*864e5; const users=loadUsers();
  const gaps=(kb.gaps||[]).filter(g=>g.status==='open'&&(g.lastAt||0)>=since)
    .sort((a,b)=>b.count-a.count||b.lastAt-a.lastAt);
  const clusters={};
  for(const g of gaps){ const k=(g.brand||'all')+'|'+(g.category||'产品知识');
    clusters[k]=clusters[k]||{brand:g.brand||'all',brandLabel:KB_BRAND_CN[g.brand]||g.brand,category:g.category||'产品知识',
      gaps:0,asks:0,users:new Set(),topics:[],unassigned:0};
    const c=clusters[k]; c.gaps++; c.asks+=g.count||0; (g.users||[]).forEach(u=>c.users.add(u));
    if(!g.assignee)c.unassigned++; if(c.topics.length<5)c.topics.push(g.topic); }
  const jobs=loadKbJobProfiles().profiles||{};
  const qa=(kb.entries||[]).filter(e=>!e.deleted&&!kbDeletePending(e)&&!kbStatsExcluded(e.author,users,jobs)&&String(e.source||'').startsWith('qa-')&&(e.createdAt||0)>=since);
  const stats=kbContributorStats(kb,{...me,admin:true},{range:'7d'});
  return {since,generatedAt:Date.now(),openGaps:gaps.length,gapAsks:gaps.reduce((n,g)=>n+(g.count||0),0),
    unassigned:gaps.filter(g=>!g.assignee).length,
    clusters:Object.values(clusters).map(c=>({...c,userCount:c.users.size,users:undefined}))
      .sort((a,b)=>b.asks-a.asks||b.gaps-a.gaps),
    qaSubmitted:qa.length,qaPending:qa.filter(e=>e.status==='pending').length,
    qaApproved:qa.filter(e=>e.status==='approved').length,
    topContributors:stats.rows.filter(r=>r.submitted>0).slice(0,5)
      .map(r=>({username:r.username,name:r.name,dept:r.dept,submitted:r.submitted,approved:r.approved,cites:r.cites,qaApproved:r.qaApproved,score:r.score}))};
}

function kbCanSee(e, me){
  if(e.deleted) return false;
  if(kbDeletePending(e)) return e.author===me.username || me.admin;
  if(e.author===me.username || me.admin) return true;
  if(e.status!=='approved') return false;
  if(e.sensitivity==='secret') return false;
  if(e.sensitivity==='internal' && !me.admin && !(me.scopes||[]).length) return false;
  return true;
}

/* 知识索引（Eric 20261225）：员工看全公司已审核目录与摘要出处，不看他人原文、无导出无下载。
 * 模糊搜索只匹配标题/标签/摘要/分类/品牌（不搜正文，防套取他人原文），支持拼音首字母与子序列。 */
const KB_BRAND_CN = { tongye:'同业服务', mudidi:'目的地接待', qinzi:'亲子品牌', qinnian:'青年品牌', leling:'乐龄品牌', museum:'博物馆精讲', touyun:'投资与运作部', tgo:'TGO部门', all:'全公司通用' };
/* 知识索引分类体系（Eric 20261229 重构）：按官网业务架构固定书架，不再只显示有数据的品牌。
 * 一级=业务线/品牌（核心业务/品牌矩阵/集团支撑），二级=知识类型，另以区域线路/时效/密级/来源多维筛选。
 * 区域由标题/标签/摘要派生（不搜正文派生，防套取）；一条可属多个区域，区域计数之和可大于总数。 */
const KB_SHELF = [
  {id:'core', label:'一 · 核心业务', brands:[
    {id:'tongye', label:'同业批发 · 国内轻旅', sub:'同业中心 · 计调/销售'},
    {id:'mudidi', label:'目的地接待', sub:'贵州 · 四川 · 浙江 · 入境'}]},
  {id:'matrix', label:'二 · 品牌矩阵', brands:[
    {id:'qinzi', label:'四季豆亲子', sub:'启程亲子 · 行走课堂'},
    {id:'qinnian', label:'青遇青年', sub:'青年社交旅行'},
    {id:'leling', label:'老友记乐龄', sub:'乐龄兴趣旅行俱乐部'},
    {id:'museum', label:'博物馆精讲', sub:'小团精讲 · 名师'}]},
  {id:'support', label:'三 · 集团支撑', brands:[
    {id:'touyun', label:'投资与运作', sub:'目的地投资运营'},
    {id:'tgo', label:'TGO 四季导行家', sub:'执行部门 · 旅伴'},
    {id:'all', label:'全公司通用', sub:'制度 · 铁律 · 通用规范'}]},
];
const KB_SHELF_BRAND = {}; KB_SHELF.forEach(g=>g.brands.forEach(b=>{ KB_SHELF_BRAND[b.id]={...b,group:g.id,groupLabel:g.label}; }));
const KB_TYPE_GROUPS = [
  {id:'product', label:'产品与线路', cats:['产品知识','线路行程','目的地见闻']},
  {id:'policy', label:'价格与政策', cats:['价格政策','同业政策','退改规则']},
  {id:'service', label:'销售与服务', cats:['销售话术','集合交通','适老适童']},
  {id:'ops', label:'运营与规范', cats:['内部流程']},
];
const kbTypeGroupOf = (cat)=> (KB_TYPE_GROUPS.find(g=>g.cats.includes(cat))||{id:'other',label:'其他知识'}).id;
/* 同业批发中心 5 库（Eric 20261231 拍板版目录索引）：同业知识按用途分库，不按文件格式分。
 * 1公司资料库=公司/品牌/资质/合作政策；2产品线路库=产品/行程/目的地；3价格报价库=价格/报价/退改(机密优先)；
 * 4销售成交库=话术/异议/成交；5运营规范库=流程/集合/执行规范。派生自类目+标题/标签/摘要，不改存量数据。 */
const KB_LIBRARIES=[
  {id:'company',label:'1 · 公司资料库',sub:'公司 · 品牌 · 资质 · 合作政策'},
  {id:'product',label:'2 · 产品线路库',sub:'产品 · 行程 · 目的地'},
  {id:'price',label:'3 · 价格报价库',sub:'价格 · 报价 · 退改'},
  {id:'sales',label:'4 · 销售成交库',sub:'话术 · 异议 · 成交'},
  {id:'ops',label:'5 · 运营规范库',sub:'流程 · 集合 · 执行规范'}];
function kbLibraryOf(e){
  const hay=[e.title,(e.tags||[]).join(' '),e.summary||'',e.category||''].join(' ');
  if(/报价|价格|结算|底价|返佣|退改|退款|团费|优惠政策/.test(hay)||['价格政策','退改规则'].includes(e.category)) return 'price';
  if(/话术|异议|成交|逼单|跟进|客户沟通/.test(hay)||e.category==='销售话术') return 'sales';
  if(/公司资料|资质|营业执照|品牌介绍|合作政策|同业政策|签约|授信/.test(hay)||e.category==='同业政策') return 'company';
  if(/流程|规范|集合|接送|执行|操作|审批|报销|排团/.test(hay)||['内部流程','集合交通'].includes(e.category)) return 'ops';
  return 'product';
}
const KB_REGIONS = [
  ['贵州',['贵州','黄果树','西江','荔波','遵义','贵阳']],
  ['四川·成都',['四川','成都','九寨','峨眉','乐山','都江堰']],
  ['浙江·宁波',['浙江','宁波','杭州','绍兴','舟山','普陀','溪口','四明山']],
  ['云南',['云南','昆明','大理','丽江','西双版纳','香格里拉']],
  ['重庆',['重庆']],
  ['潮汕·广东',['潮汕','汕头','潮州','广东','广州','深圳']],
  ['港澳',['港澳','香港','澳门']],
  ['海南',['海南','三亚','海口']],
  ['新疆',['新疆','乌鲁木齐','喀什','伊犁']],
  ['西藏',['西藏','拉萨']],
  ['东北',['东北','哈尔滨','长春','沈阳','漠河']],
  ['北京·华北',['北京','华北','天津','河北','山西']],
  ['华南',['华南']],
  ['西南',['西南']],
  ['西北',['西北','西安','陕西','甘肃','青海','宁夏']],
  ['入境接待',['入境','inbound']],
];
function kbEntryRegions(e){
  const hay=[e.title,(e.tags||[]).join(' '),e.summary||'',e.category||''].join(' ');
  const out=KB_REGIONS.filter(([,ks])=>ks.some(k=>hay.toLowerCase().includes(k.toLowerCase()))).map(([name])=>name);
  return out.length?out:['未标注区域'];
}
const KB_SENS_CN = {public:'公开级', internal:'内部级', secret:'机密级'};
function kbSourceGroup(e){
  const src=String(e.source||'admin');
  if(src.startsWith('qa-')) return 'qa';
  if(src==='output') return 'output';
  if(src==='folder-sync') return 'folder';
  return 'admin';
}
const KB_SOURCE_CN = {folder:'文件夹投喂', admin:'后台投喂', qa:'问答沉淀', output:'成果提炼'};
function kbFreshness(e,now){
  const age=now-(e.updatedAt||0);
  if(age<=7*864e5) return '近7天更新';
  if(age<=30*864e5) return '近30天更新';
  if(age<=90*864e5) return '近90天更新';
  return '超90天未更新';
}
const KB_PY = (()=>{ const m={}; const pairs='贵g 州z 云y 南n 四s 川c 重c 庆q 潮c 汕s 港g 澳a 海h 三s 亚y 新x 疆j 西x 藏z 东d 北b 哈h 尔e 滨b 博b 物w 馆g 研y 学x 冬d 令l 营y 夏x 亲q 子z 老l 人r 爸b 妈m 长c 辈b 乐l 龄l 青q 年n 徒t 步b 露l 营y 旅l 伴b 名m 师s 产c 品p 知z 识s 线x 路l 行h 程c 价j 格g 政z 策c 退t 改g 规g 则z 集j 合h 交j 通t 适s 童t 销x 售s 话h 术s 同t 业y 内n 部b 流l 沉c 见j 闻w 目m 的d 地d 接j 待d 服f 务w 投t 资z 运y 作z 黄h 果g 树s 西x 江j 成c 都d 汕s 头t 景j 点d 酒j 店d 住z 宿s 餐c 饮y 门m 票p 车c 队d 导d 游y 团t 费f 优y 惠h 报b 价j 结j 算s 批p 发f 返f 佣y 分f 销x 话h 异y 议y 成c 交j 推t 车c 轮l 椅y 步b 行h 强q 度d 慢m 节j 奏z 审s 批p 报b 销x 排p 操c 作z 规g 范f 攻略l 好h 吃c 避b 坑k 当d 地d 集j 合h 点d 接j 送s 大d 巴b 航h 班b 高g 铁t 退t 款k 取q 消x 违w 约y 金j 费f 用y 包b 含h 适s 老l 孩h 子z 家j 庭t 朋p 友y 朋p 友y 温w 泉q 雪x 山s 湖h 岛d 寺s 庙m 园y 林l 古g 镇z 村c 寨z 峡x 谷g 草c 原y 沙s 漠m 森s 林l 海h 滩t 日r 出c 夜y 市s 美m 食s 特t 产c 购g 物w 免m 税s 证z 件j 签q 证z 护h 照z 保b 险x 安a 全q 医y 疗l 紧j 急j 联l 系x 电d 话h 微w 信x 客k 服f 咨z 询x 预y 订d 订d 单d 支z 付f 发f 票p 合h 同t 协x 议y 资z 质z 许x 可k 营y 业y 执z 照z 备b 案a 审s 核h 入r 库k 投t 喂w 分f 类l 标b 签q 摘z 要y 出c 处c 红h 线x 铁t 律l 模m 板b 样y 张z 对d 外w 输s 出c 引y 用y 原y 文w 下x 载z 导d 出c 机j 密m 公g 开k 权q 限x 账z 号h 密m 码m 登d 录l 注z 册c 会h 员y 积j 分f 兑d 换h 礼l 品p 商s 城c 店d 铺p 频p 道d 详x 情q 首s 页y 推t 荐j 热r 门m 精j 选x 榜b 单d 口k 碑b 放f 心x 榜b';
  pairs.split(' ').forEach(x=>{ if(x.length>=2) m[x[0]]=x[1]; }); return m; })();
const kbPyInitials = (t)=>String(t||'').split('').map(c=>KB_PY[c]||(/[a-z0-9]/i.test(c)?c.toLowerCase():'')).join('');
const kbSubseq = (q, hay)=>{ let i=0; for(const c of hay){ if(c===q[i]) i++; if(i>=q.length) return true; } return i>=q.length; };
function kbIndexScore(e, tokens){
  if(!tokens.length) return 1;
  const title=(e.title||'').toLowerCase(), tags=(e.tags||[]).join(' ').toLowerCase(),
        sum=(e.summary||'').toLowerCase(), cat=(e.category||'').toLowerCase(),
        brand=(KB_BRAND_CN[e.brand]||e.brand||'').toLowerCase();
  const facetText=[(KB_SHELF_BRAND[e.brand]||{}).label||'',(KB_SHELF_BRAND[e.brand]||{}).sub||'',
    (KB_TYPE_GROUPS.find(g=>g.id===kbTypeGroupOf(e.category))||{}).label||'',...kbEntryRegions(e),
    KB_SENS_CN[e.sensitivity]||'',KB_SOURCE_CN[kbSourceGroup(e)]||'',(KB_LIBRARIES.find(x=>x.id===kbLibraryOf(e))||{}).label||''].join(' ').toLowerCase();
  const pySegs=[kbPyInitials(e.title),kbPyInitials(e.category),kbPyInitials(KB_BRAND_CN[e.brand]||''),
    kbPyInitials((KB_SHELF_BRAND[e.brand]||{}).label||''),...kbEntryRegions(e).map(t=>kbPyInitials(t)),
    ...(e.tags||[]).map(t=>kbPyInitials(t))];
  let score=0;
  for(const t of tokens){
    let s=0;
    if(title.includes(t)) s=Math.max(s,10);
    if(tags.includes(t)) s=Math.max(s,8);
    if(cat.includes(t)||brand.includes(t)||facetText.includes(t)) s=Math.max(s,6);
    if(sum.includes(t)) s=Math.max(s,4);
    if(/^[a-z0-9]+$/.test(t) && pySegs.some(seg=>seg.startsWith(t))) s=Math.max(s,7);
    if(!s && t.length>=2 && kbSubseq(t,title+tags)) s=2;
    if(!s) return 0;
    score+=s;
  }
  return score;
}
function kbIndexEntry(e, me){
  const pub=kbPublic(e,me); delete pub.body; pub.excerpt=pub.summary; /* 索引只回摘要出处，原文/正文片段不外发（含本人/管理员，原文走各自页面） */
  const shelf=KB_SHELF_BRAND[e.brand]||{label:KB_BRAND_CN[e.brand]||e.brand,sub:'',group:'support',groupLabel:'三 · 集团支撑'};
  pub.brandLabel=shelf.label; pub.brandSub=shelf.sub; pub.shelfGroup=shelf.group; pub.shelfGroupLabel=shelf.groupLabel;
  pub.typeGroup=kbTypeGroupOf(e.category);
  pub.typeGroupLabel=(KB_TYPE_GROUPS.find(g=>g.id===pub.typeGroup)||{label:'其他知识'}).label;
  pub.regions=kbEntryRegions(e); pub.library=kbLibraryOf(e); pub.libraryLabel=(KB_LIBRARIES.find(x=>x.id===pub.library)||{}).label||'';
  pub.sensitivityLabel=KB_SENS_CN[e.sensitivity]||e.sensitivity||'内部级';
  pub.sourceGroup=kbSourceGroup(e); pub.sourceLabel=KB_SOURCE_CN[pub.sourceGroup];
  pub.freshness=kbFreshness(e,Date.now()); pub.citeCount=e.citeCount||0;
  return pub;
}

/* ---------- 知识库对外只读 API v1（Eric 20261228 预设接口）----------
 * 供 WorkBuddy(MCP)/企微机器人/LangBot 等 AI 工具调用。设计红线：
 * 1) 鉴权=服务令牌(Bearer) + 员工身份映射(X-KB-User 必须在令牌绑定名单内)，不认后台 cookie；
 * 2) 只回已审核条目的摘要+出处，永不回正文/附件；机密级永不经 API 外发（管理员也不行）；
 * 3) 内部级仅当映射员工有品牌范围时可见；公开级全员可见；待审核/退回/删除永不可见；
 * 4) 频控+审计；无导出/下载/批量接口，单次 limit 上限 20；
 * 5) 生成调用先过铁律：无已批准模板拒绝生成（422），不自创版式。
 * 令牌只存 sha256 哈希于 data/kb-tokens.json(0600)，明文仅签发时返回一次。 */
const KB_TOKENS_FILE = path.join(DATA, 'kb-tokens.json');
function saveKbTokens(t){ const tmp=KB_TOKENS_FILE+'.tmp-'+Date.now(); fs.writeFileSync(tmp,JSON.stringify(t,null,2),{mode:0o600}); fs.renameSync(tmp,KB_TOKENS_FILE); }
/* 存量令牌 scope 审计+原地补齐（Eric 20261228）：只改 scopes，不换令牌、不改哈希/绑定/到期，
 * wangbin 现有令牌保留。全体有效令牌补 read+submit；poster 只留名单内 26 人（+eric），其余移除。
 * 每次载入都核对，账号 poster 勾选变化后原令牌自动跟随；修复记录写入 scopeRepairs 并审计。 */
function normalizeKbTokenScopes(store){
  const users=loadUsers(); const now=Date.now(); const repairs=[];
  for(const t of store.tokens||[]){
    if(t.disabled || (t.expiresAt && t.expiresAt<=now)) continue;
    const before=[...new Set(Array.isArray(t.scopes)?t.scopes:['read'])];
    const after=tokenScopesForUsers(t.users||[],users,true);
    if(before.join(',')!==after.join(',')){
      t.scopes=after;
      repairs.push({at:now,id:t.id,name:t.name||'',users:t.users||[],before,after,
        added:after.filter(x=>!before.includes(x)),removed:before.filter(x=>!after.includes(x)),tokenPreserved:true});
    }
  }
  if(repairs.length){
    store.scopeRepairs=[...(Array.isArray(store.scopeRepairs)?store.scopeRepairs:[]),...repairs].slice(-100);
    saveKbTokens(store);
    for(const r of repairs) audit(`kb token scope normalize users=${r.users.join(',')} before=${r.before.join('+')} after=${r.after.join('+')} token-preserved id=${r.id}`);
  }
  return repairs;
}
function kbTokenScopeAudit(store){
  const now=Date.now(); const active=(store.tokens||[]).filter(t=>!t.disabled&&(!t.expiresAt||t.expiresAt>now));
  const missingSubmit=[...new Set(active.filter(t=>!(t.scopes||[]).includes('submit')).flatMap(t=>t.users||[]))];
  const posterUsers=[...new Set(active.filter(t=>(t.scopes||[]).includes('poster')).flatMap(t=>t.users||[]))];
  return {checkedAt:now,activeTokens:active.length,missingSubmitUsers:missingSubmit,posterUsers,
    posterTokenCount:active.filter(t=>(t.scopes||[]).includes('poster')).length,
    repaired:(Array.isArray(store.scopeRepairs)?store.scopeRepairs:[]).slice(-20)};
}
function loadKbTokens(){ let store; try{ const j=JSON.parse(fs.readFileSync(KB_TOKENS_FILE,'utf8')); store=Array.isArray(j.tokens)?j:{tokens:[]}; }catch(_){ store={tokens:[]}; }
  try{ normalizeKbTokenScopes(store); }catch(_){ /* 审计补齐失败不阻断鉴权，下一次载入重试 */ } return store; }
const kbTokenHash = (tok)=>crypto.createHash('sha256').update(String(tok)).digest('hex');
const kbApiRate = new Map();
function kbApiRateOk(key, limit){ const now=Date.now(); const arr=(kbApiRate.get(key)||[]).filter(t=>now-t<60000);
  if(arr.length>=limit) return false; arr.push(now); kbApiRate.set(key,arr); return true; }
/* 令牌无感自动续期（Eric 20261231）：单人绑定、账号已激活且未停用时，
 * 到期前30天内正常使用即同令牌延90天，员工不用换配置；最长自签发365天，到期须管理员重新生成轮换。
 * 已吊销/已过期/多人共用/未激活/停用不续；离职停用账号时立即吊销其单人令牌。 */
const KB_TOKEN_RENEW_WINDOW=30*864e5, KB_TOKEN_EXTEND=90*864e5, KB_TOKEN_MAX_AGE=365*864e5;
function kbTokenMaxExpiresAt(t){ return t.createdAt ? t.createdAt+KB_TOKEN_MAX_AGE : null; }
function kbTokenAutoRenewEligible(t){
  return !!(t && !t.disabled && t.autoRenew!==false && Array.isArray(t.users) && t.users.length===1 && t.expiresAt && t.expiresAt>Date.now());
}
function kbTokenMaybeAutoRenew(rec, username){
  const now=Date.now();
  if(!kbTokenAutoRenewEligible(rec) || rec.users[0]!==username) return rec;
  const maxAt=kbTokenMaxExpiresAt(rec);
  const shouldRenew=rec.expiresAt-now<=KB_TOKEN_RENEW_WINDOW;
  const staleUse=!rec.lastUsedAt || now-rec.lastUsedAt>864e5;
  if(!shouldRenew && !staleUse) return rec;
  try{
    const store=loadKbTokens(); const t=store.tokens.find(x=>x.id===rec.id);
    if(!t || t.disabled) return rec;
    let renewed=false;
    if(maxAt && t.expiresAt>maxAt){ t.expiresAt=maxAt; renewed=true; }
    if(shouldRenew && (!maxAt || maxAt>t.expiresAt)){
      const next=Math.min(now+KB_TOKEN_EXTEND, maxAt||Infinity);
      if(next>t.expiresAt+864e5){ t.expiresAt=next; t.lastRenewedAt=now; t.renewCount=(t.renewCount||0)+1; renewed=true; }
    }
    if(staleUse || renewed) t.lastUsedAt=now;
    if(staleUse || renewed) saveKbTokens(store);
    Object.assign(rec,t); rec.autoRenewed=renewed;
    if(renewed) audit(`kb token auto-renew user=${username} id=${t.id} expiresAt=${new Date(t.expiresAt).toISOString()} renewCount=${t.renewCount}`);
  }catch(_){ /* 续期失败不阻断本次鉴权，下次使用重试 */ }
  return rec;
}
function kbRevokeTokensForUser(username, reason){
  const store=loadKbTokens(); let revoked=0, removed=0;
  for(const t of store.tokens||[]){
    if(t.disabled || !(t.users||[]).includes(username)) continue;
    if((t.users||[]).length===1){ t.disabled=true; t.revokedAt=Date.now(); t.revokedReason=reason; revoked++; }
    else { t.users=t.users.filter(u=>u!==username); removed++; if(!t.users.length){ t.disabled=true; t.revokedAt=Date.now(); t.revokedReason=reason; revoked++; } }
  }
  if(revoked||removed){ saveKbTokens(store); audit(`kb token revoke-for-user user=${username} revoked=${revoked} removedFromShared=${removed} reason=${reason}`); }
  return {revoked,removed};
}
function kbApiAuth(req){
  const m=/^Bearer\s+(.+)$/.exec(req.headers.authorization||''); if(!m) return null;
  const hash=kbTokenHash(m[1].trim());
  const rec=loadKbTokens().tokens.find(t=>!t.disabled && t.hash===hash && (!t.expiresAt || t.expiresAt>Date.now()));
  if(!rec) return null;
  const user=String(req.headers['x-kb-user']||req.headers['x-poster-user']||'').trim();
  if(!user || !(rec.users||[]).includes(user)) return { error:'user_not_mapped' };
  const users=loadUsers(); const u=users[user];
  if(!u) return { error:'user_inactive', message:'账号还没开通：令牌先保留、不用重新生成。请管理员确认账号已导入，再用姓名拼音账号登录 admin.4strip.com 首次改密，改完回 WorkBuddy 说「刷新知识库」。' };
  if(u.disabled) return { error:'user_inactive', message:'账号已停用：令牌先保留、不用重新生成。请找管理员恢复账号，恢复后回 WorkBuddy 说「刷新知识库」即可。' };
  if(u.mustChange) return { error:'user_inactive', message:'账号还没激活：令牌已保留、不用重新生成。请先用姓名拼音账号登录 admin.4strip.com，用管理员私发的初始口令登录并改成自己的密码；改完回 WorkBuddy 说「刷新知识库」即可投喂，也可直接提问调取。' };
  kbTokenMaybeAutoRenew(rec,user);
  return { token:rec, me:{ username:user, scopes:u.scopes||[], permissions:permissionsOf(u), admin:isAdmin(u), mustChange:false } };
}
function kbApiVisible(e, me){
  if(e.deleted || kbDeletePending(e) || e.status!=='approved') return false;
  if(e.sensitivity==='secret') return false;
  if(e.sensitivity==='internal' && !(me.scopes||[]).length) return false;
  return true;
}
function kbApiEntry(e){
  return { id:e.id, title:e.title, brand:e.brand, brandLabel:KB_BRAND_CN[e.brand]||e.brand,
    category:e.category, tags:e.tags||[], sensitivity:e.sensitivity, author:e.author,
    updatedAt:e.updatedAt, summary:e.summary||kbExcerpt(e.body),
    source:`四季游知识库《${e.title}》（${KB_BRAND_CN[e.brand]||e.brand}/${e.category}，${e.author}）`, citeCount:e.citeCount||0, format:'markdown', coreInfo:kbCoreInfo(e) };
}


/* 员工体验五条（Eric 20261228）：令牌过期人话提示 + 引用计数 + 我的状态 */
function kbTokenWarn(token){
  if(!token || !token.expiresAt) return null;
  const now=Date.now(); const days=Math.ceil((token.expiresAt-now)/864e5);
  const maxAt=kbTokenMaxExpiresAt(token);
  if(maxAt && maxAt-now<=30*864e5 && token.expiresAt>=maxAt-864e5)
    return `提醒：你的知识库令牌已接近最长1年有效期（${days} 天后到期），请找管理员重新生成一枚并更新配置；这是年度轮换，平时自动续期不用管。`;
  if(days<=14 && !kbTokenAutoRenewEligible(token))
    return `提醒：你的知识库令牌还有 ${days} 天到期，请提前找管理员续签，过期后刷新/调取会暂时用不了。`;
  return null; /* 单人令牌到期前30天使用时自动延90天，员工无感，不提醒 */
}
const KB_ERR_HUMAN={bad_token:'令牌不对或已过期：请检查 WorkBuddy 配置里的令牌有没有粘全，或找管理员重新签发。',
  user_not_mapped:'账号对不上：配置里的员工账号与令牌绑定不一致，请管理员核对后重发。',
  user_inactive:'账号还没激活：令牌已保留、不用重新生成。请先用姓名拼音账号登录 admin.4strip.com，用管理员私发的初始口令登录并改成自己的密码；改完回 WorkBuddy 说「刷新知识库」即可投喂，也可直接提问调取。',
  rate_limited:'问得太快啦，稍等一分钟再试。'};

/* 岗位-分类映射（Eric 20261228）：管理员维护，自动投喂默认归类优先级高于 AI 猜测。
 * 例：员工A=贵州岗位 → brand=mudidi、tags 含「贵州」，材料默认归贵州下；
 * 员工可在待审核确认时改 brand/category（改后仍待审核）；机密自动标记不受岗位映射影响、不可降级。 */
const KB_JOB_FILE = path.join(DATA, 'kb-job-profiles.json');
function loadKbJobProfiles(){ try{ const j=JSON.parse(fs.readFileSync(KB_JOB_FILE,'utf8')); return (j&&typeof j.profiles==='object')?j:{profiles:{}}; }catch(_){ return {profiles:{}}; } }
function saveKbJobProfiles(j){ const tmp=KB_JOB_FILE+'.tmp-'+Date.now(); fs.writeFileSync(tmp,JSON.stringify(j,null,2),{mode:0o600}); fs.renameSync(tmp,KB_JOB_FILE); }
function kbJobProfile(username){ const pr=loadKbJobProfiles().profiles[username]; return pr&&pr.enabled!==false?pr:null; }

/* AI 自动整理（Eric 20261225 极简投喂）：员工只拖文件/粘贴，标题/摘要/品牌/类型/标签/密级全自动，
 * 员工在确认卡看一眼概况、点确认即可（可改分类）。规则引擎先行，FastGPT 接入后同接口换模型。 */
const KB_DEST=[['贵州','mudidi'],['黄果树','mudidi'],['西江','mudidi'],['云南','tongye'],['四川','tongye'],['成都','tongye'],['重庆','tongye'],['潮汕','tongye'],['汕头','tongye'],['港澳','tongye'],['香港','tongye'],['澳门','tongye'],['海南','tongye'],['三亚','tongye'],['新疆','tongye'],['西藏','tongye'],['东北','tongye'],['哈尔滨','tongye'],['博物馆','museum'],['研学','qinzi'],['冬令营','qinzi'],['夏令营','qinzi'],['亲子','qinzi'],['老人','leling'],['爸妈','leling'],['长辈','leling'],['乐龄','leling'],['青年','qinnian'],['徒步','qinnian'],['露营','qinnian'],['旅伴','tgo'],['名师','museum'],['目的地','mudidi'],['同业','tongye']];
const KB_CAT_RULES=[['退改规则',['退改','退款','取消政策','违约金']],['集合交通',['集合','集合点','交通','接送','大巴','航班','高铁']],['同业政策',['结算','同业','批发','返佣','分销']],['价格政策',['价格','报价','门市价','优惠','团费','费用包含']],['销售话术',['话术','怎么跟客户','异议','成交']],['适老适童',['适老','适童','推车','轮椅','步行强度','慢节奏']],['内部流程',['流程','审批','报销','排团','操作规范']],['线路行程',['行程','线路','第1天','第一天','D1','住宿','景点']],['目的地见闻',['见闻','攻略','好吃','避坑','当地']]];
function kbAuto(text, fileName, me){
  const t=String(text||''), fn=String(fileName||'');
  const hay=fn+' '+t;
  let brand='', category=''; const tags=[];
  for(const [k,v] of KB_DEST){ if(hay.includes(k)){ if(!brand) brand=v; if(tags.length<6&&!tags.includes(k)) tags.push(k); } }
  let best=0;
  for(const [cat,words] of KB_CAT_RULES){ let n=0; for(const w of words) if(hay.includes(w)){ n++; if(tags.length<8&&!tags.includes(w)) tags.push(w); } if(n>best){ best=n; category=cat; } }
  if(!category) category=/\.(xlsx|xls|csv)$/i.test(fn)?'价格政策':'产品知识';
  if(!brand){ const mine=(me&&me.scopes||[]).map(x=>String(x).split(':')[0]).filter(x=>BRANDS.includes(x)); brand=mine.length===1?mine[0]:'all'; }
  const days=hay.match(/(\d+)\s*[天日]/); if(days&&tags.length<8) tags.push(days[1]+'天');
  const sensitivity=/(成本|底价|利润|毛利|结算价|返佣|佣金|供应商报价|内部报价)/.test(hay)?'secret':'internal';
  const firstLine=t.split(/\n/).map(x=>x.trim()).find(x=>x.length>=4&&x.length<=60);
  const title=(firstLine||fn.replace(/\.[^.]+$/,'')||'未命名知识').slice(0,80);
  return { brand, category, tags:tags.slice(0,8), sensitivity, title, summary:kbExcerpt(t||fn,160) };
}
/* 知识保存规范（Eric 20261228）：AI 友好、最省空间、核心信息审核方便、不可下载转发。
 * 正式知识统一 Markdown 正文 + 结构化元数据；表格转 MD 表；图片只存压缩引用/原件归档预览，
 * 不把大图 base64 塞正文；原件仅作者/审核人 inline 预览，无下载/导出路由，审计留痕。 */
function kbNormalizeMarkdown(text,title){
  let t=String(text||'').replace(/\r\n?/g,'\n')
    .replace(/<script[\s\S]*?<\/script>/gi,'').replace(/<style[\s\S]*?<\/style>/gi,'')
    .replace(/<br\s*\/?>/gi,'\n').replace(/<\/p>/gi,'\n\n').replace(/<[^>]+>/g,'')
    .replace(/data:image\/[^;]+;base64,[A-Za-z0-9+/=]+/g,'[图片引用：见原件预览]')
    .replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n').trim();
  /* TSV/CSV 连续行转 Markdown 表格（结构化、省空间、AI 易读） */
  const lines=t.split('\n'); const out=[]; let i=0;
  const splitRow=(line)=>line.includes('\t')?line.split('\t'):line.split(',');
  while(i<lines.length){
    const isRow=(line)=>{const c=splitRow(line);return c.length>=2&&c.length<=12&&line.length<500&&!/^https?:/.test(line);};
    if(isRow(lines[i])&&i+1<lines.length&&isRow(lines[i+1])&&splitRow(lines[i]).length===splitRow(lines[i+1]).length){
      const rows=[]; const cols=splitRow(lines[i]).length;
      while(i<lines.length&&isRow(lines[i])&&splitRow(lines[i]).length===cols){rows.push(splitRow(lines[i]).map(x=>x.trim().replace(/\|/g,'\\|')));i++;}
      out.push('| '+rows[0].join(' | ')+' |');
      out.push('| '+rows[0].map(()=>'---').join(' | ')+' |');
      rows.slice(1).forEach(r=>out.push('| '+r.join(' | ')+' |'));
    } else { out.push(lines[i]); i++; }
  }
  t=out.join('\n').replace(/\n{3,}/g,'\n\n').trim();
  if(title && !t.startsWith('#')) t='# '+String(title).trim()+'\n\n'+t;
  return t.slice(0,120000);
}
function kbCoreInfo(e){
  const body=String(e.body||'');
  const tables=(body.match(/^\|.*\|$/gm)||[]).length;
  return {format:'markdown',storageVersion:1,chars:body.length,
    tableRows:tables,hasTable:tables>=2,
    imagePolicy:e.fileName?'原件归档，仅作者/审核人预览，不下载不转发':'无原件',
    core:e.summary||kbExcerpt(body,180)};
}


/* 文件类型（Eric 20261231 扩大）：常用文档/表格/演示/图片含SVG/文本代码/压缩包清单/音频/字体/设计稿；
 * 危险可执行/脚本/安装包/带宏一律拒绝。SVG 入库前安全清洗，防脚本与外链。 */
const KB_ALLOW_EXT=/\.(txt|md|markdown|csv|tsv|json|jsonl|xml|yaml|yml|toml|ini|cfg|log|html|htm|css|js|ts|jsx|tsx|mjs|cjs|py|java|c|h|cpp|hpp|cs|go|rs|php|rb|swift|kt|sql|vue|svelte|docx|xlsx|pptx|pdf|rtf|odt|ods|odp|epub|vsdx|drawio|png|jpe?g|webp|gif|svg|bmp|ico|avif|tiff?|heic|heif|zip|rar|7z|tar|gz|tgz|bz2|xz|mp3|wav|m4a|ogg|flac|aac|ttf|otf|woff2?|psd|ai|sketch|fig|xd)$/i;
const KB_DANGER_EXT=/\.(exe|msi|bat|cmd|ps1|vbs|vbe|jse|wsf|wsh|scr|com|pif|jar|war|apk|ipa|dmg|pkg|deb|rpm|dll|sys|drv|ocx|cpl|inf|reg|lnk|url|msc|gadget|appimage|run|sh|bash|zsh|fish|docm|xlsm|pptm|xlam|dotm|potm|ppam|sldm)$/i;
function kbFileTypeError(fn){
  const name=String(fn||'');
  if(/\.(mp4|mov|avi|mkv|webm|wmv|flv|m4v)$/i.test(name)) return '视频不收，请截取关键画面成图片，或把要点写成文字。';
  if(KB_DANGER_EXT.test(name)) return '安全拒绝：可执行/脚本/安装包/带宏文件不收，请截图或把要点写成文字。';
  if(/\.(doc|xls|ppt)$/i.test(name)) return '旧版Office格式不支持，请另存为docx/xlsx/pptx再投喂。';
  if(name && !KB_ALLOW_EXT.test(name)) return '类型不支持（支持文档/表格/演示/图片含SVG/文本代码/压缩包清单/音频）。';
  return '';
}
function kbSanitizeSvg(buf){
  let t=buf.toString('utf8');
  t=t.replace(/<!DOCTYPE[\s\S]*?>/gi,'').replace(/<!ENTITY[\s\S]*?>/gi,'')
     .replace(/<script[\s\S]*?<\/script\s*>/gi,'').replace(/<script[^>]*\/>/gi,'')
     .replace(/<foreignObject[\s\S]*?<\/foreignObject\s*>/gi,'')
     .replace(/<(iframe|object|embed|link|meta|base|form|input|button|audio|video)[\s\S]*?(?:<\/\1\s*>|\/>)/gi,'')
     .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,'')
     .replace(/\s(?:xlink:href|href|src)\s*=\s*("([^"]*)"|'([^']*)')/gi,(m,q,dq,sq)=>{const v=String(dq||sq||'').trim();return (v.startsWith('#')||/^data:image\/(png|jpe?g|gif|webp);/i.test(v))?m:'';})
     .replace(/url\(\s*(?!#)[^)]*\)/gi,'none')
     .replace(/expression\s*\([^)]*\)/gi,'').replace(/javascript\s*:/gi,'');
  return Buffer.from(t,'utf8');
}

function kbCreateEntry(kb, b, me){
  const auto=kbAuto((b.title||'')+'\n'+(b.body||''), b.fileName, me);
  const title=String(b.title||'').trim()||auto.title;
  let body=kbNormalizeMarkdown(String(b.body||'').trim(), title);
  if(!body || body==='# '+title) body=kbNormalizeMarkdown('要点见附件原件归档；AI 引用摘要与出处。', title);
  const brand=KB_BRANDS.includes(b.brand)?b.brand:auto.brand;
  const category=KB_CATS.includes(b.category)?b.category:auto.category;
  const sensitivity=['public','internal','secret'].includes(b.sensitivity)?b.sensitivity:auto.sensitivity;
  let fileName='', fileSize=0, fileBuf=null, fileHash='';
  if(b.fileData && b.fileName){
    const m=/^data:[^;]+;base64,([A-Za-z0-9+/=]+)$/.exec(b.fileData);
    if(!m) return {error:'bad_file'};
    let buf=Buffer.from(m[1],'base64'); const typeErr=kbFileTypeError(b.fileName); if(typeErr) return {error:'type_not_allowed',message:typeErr};
    if(/\.svg$/i.test(String(b.fileName))) buf=kbSanitizeSvg(buf);
    fileBuf=buf;
    if(buf.length>10*1024*1024) return {error:'file_too_big',message:'单个文件上限 10MB，图片请压缩后再传。'};
    fs.mkdirSync(KB_FILES,{recursive:true});
    const hash=crypto.createHash('sha1').update(buf).digest('hex'); fileHash=hash;
    fs.writeFileSync(path.join(KB_FILES,hash),buf,{mode:0o600});
    fileName=String(b.fileName).slice(0,120); fileSize=buf.length;
  }
  const now=Date.now();
  const e={ id:crypto.randomBytes(8).toString('hex'), title:title.slice(0,200), body:body.slice(0,200000),
    brand, category, tags:(Array.isArray(b.tags)&&b.tags.length?b.tags:auto.tags).slice(0,10).map(String),
    summary:String(b.summary||auto.summary||'').slice(0,300), auto:true,
    sensitivity, status:'pending', author:me.username, createdAt:now, updatedAt:now,
    fileName, fileSize, fileHash, reviewNote:'', deleted:false,
    contentHash: b.contentHash || crypto.createHash('sha256').update(fileBuf || Buffer.from(title+'\n'+body)).digest('hex'),
    source: String(b.source||'admin').slice(0,40),
    sourceKey: String(b.sourceKey||'').slice(0,200),
    clientMtime: Number(b.clientMtime)||0, jobTitle:String(b.jobTitle||'').slice(0,60),
    classifiedBy:String(b.classifiedBy||'ai').slice(0,20), format:'markdown', storageVersion:1 };
  kbApplyAutoApprove(kb,e,'create');
  kb.entries.push(e);
  return {entry:e};
}

/* ---------- 工具 ---------- */
const json = (res, code, obj, extra = {}) => {
  const body = JSON.stringify(obj);
  res.writeHead(code, Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  }, extra));
  res.end(body);
};
const readBody = (req) => new Promise((resolve, reject) => {
  let size = 0; const chunks = [];
  req.on('data', c => {
    size += c.length;
    if (size > MAX_BODY) { reject(new Error('too_large')); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
  req.on('error', reject);
});
const getSecret = () => {
  if (!fs.existsSync(SECRET_FILE)) {
    fs.writeFileSync(SECRET_FILE, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
  }
  return fs.readFileSync(SECRET_FILE, 'utf8').trim();
};
const sign = (payload) => crypto.createHmac('sha256', getSecret()).update(payload).digest('base64url');
const makeCookie = (username, ver) => {
  const payload = Buffer.from(JSON.stringify({ u: username, ver: ver||1, exp: Date.now() + 12 * 3600 * 1000 })).toString('base64url');
  return `${COOKIE}=${payload}.${sign(payload)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200` + (process.env.COOKIE_SECURE ? '; Secure' : '');
};
const parseCookies = (req) => Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim().split('=')).filter(p => p.length === 2));
function sessionUser(req) {
  const c = parseCookies(req)[COOKIE];
  if (!c) return null;
  const [payload, sig] = c.split('.');
  if (!payload || !sig) return null;
  const want = sign(payload);
  if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
  try {
    const { u, ver, exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (Date.now() >= exp) return null;
    const users = loadUsers(); const rec = users[u];
    if (!rec || rec.disabled || (rec.ver||1) !== (ver||1)) return null;
    return { username: u, name: rec.name||'', dept: rec.dept||'', role: rec.role||'', email: rec.email||'',
      scopes: rec.scopes||[], permissions: permissionsOf(rec), mustChange: !!rec.mustChange, admin: isAdmin(rec), site: hasSite(rec), superAdmin: KB_SUPER_ADMINS.has(u)&&isAdmin(rec) };
  } catch (_) { return null; }
}
const isAuthed = (req) => !!sessionUser(req);

/* ---------- 口令 ---------- */
const hashPass = (pw, salt) => crypto.scryptSync(String(pw), salt, 64).toString('hex');
const verifyPass = (pw) => {
  if (!fs.existsSync(AUTH_FILE)) return false;
  const { salt, hash } = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8'));
  const got = hashPass(pw, salt);
  return got.length === hash.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(hash));
};

function verifyUserPass(rec, pw){ if(!rec) return false; const got=hashPass(pw,rec.salt); return got.length===rec.hash.length&&crypto.timingSafeEqual(Buffer.from(got),Buffer.from(rec.hash)); }
/* 海报上限（Eric 20261225）：每个板块（品牌×分区，含本季首推精选位）最多 20 张；
 * 满 20 后新增必须先删除旧海报或编辑现有海报更换，避免越积越多占空间、拖慢打开速度。
 * 服务端强制校验：超限整次保存拒绝（400 poster_limit_exceeded），不落库。 */
const POSTER_LIMIT = 20;
function posterLimitError(content, user){
  const biz = (content && content.business) || [];
  // 相关范围：管理员查全部；全品牌账号查该品牌全部分区；分区账号查本区 + 本季首推（其海报可进首推）
  const checks = []; // [brand, sectionKey|'featured'|null=全部分区]
  if (user.admin || (user.scopes||[]).includes('site')) biz.forEach(b=>checks.push([b.id,null]));
  else for (const scope of user.scopes||[]) {
    if (scope==='kb' || scope==='site' || scope==='*') continue;
    const [brand, section] = scope.split(':');
    if (section) { checks.push([brand,section]); checks.push([brand,'featured']); }
    else checks.push([brand,null]);
  }
  for (const [brandId, only] of checks) {
    const b = biz.find(x=>x.id===brandId);
    if (!b || !Array.isArray(b.posters)) continue;
    const counts = {};
    for (const p of b.posters) {
      if (!p) continue;
      const sec = String(p.section||'qita');
      counts[sec] = (counts[sec]||0)+1;
      if (p.featured) counts.featured = (counts.featured||0)+1;
    }
    for (const [sec,count] of Object.entries(counts)) {
      if (only && sec!==only) continue;
      if (count > POSTER_LIMIT) return { brand: brandId, section: sec, count, limit: POSTER_LIMIT };
    }
  }
  return null;
}
/* 局部合并：普通账号只允许改自己范围内的海报/负责人码，其余一律以线上现值为准（伪造字段被丢弃） */
function mergeScopedSave(current, submitted, user){
  const out = JSON.parse(JSON.stringify(current));
  const subBiz = (submitted && submitted.business) || [];
  for (const scope of user.scopes) {
    if (scope==='kb' || scope==='site' || scope==='*') continue; /* site 走全站保存、kb 无海报权，均不参与局部合并 */
    const [brand, section] = scope.split(':');
    const dst = (out.business||[]).find(b=>b.id===brand);
    const src = subBiz.find(b=>b.id===brand);
    if (!dst || !src) continue;
    if (!section) {
      if (Array.isArray(src.posters)) dst.posters = src.posters;
      if (src.sectionOwners && typeof src.sectionOwners==='object') dst.sectionOwners = src.sectionOwners;
    } else {
      const keep = (dst.posters||[]).filter(x=>x.section!==section);
      const mine = (Array.isArray(src.posters)?src.posters:[]).filter(x=>x.section===section);
      dst.posters = keep.concat(mine);
      if (src.sectionOwners && src.sectionOwners[section]) { dst.sectionOwners = dst.sectionOwners||{}; dst.sectionOwners[section]=src.sectionOwners[section]; }
    }
  }
  return out;
}
/* ---------- 内容 ---------- */
function contentFromJs() {
  const js = fs.readFileSync(path.join(SITE_DIR, 'content.js'), 'utf8');
  const sb = { window: {} };
  vm.runInNewContext(js, sb, { timeout: 2000 });
  if (!sb.window.SITE_CONTENT) throw new Error('content.js 里没有 window.SITE_CONTENT');
  return sb.window.SITE_CONTENT;
}
/* 内容合并（20261225 修复后台旧图/保存回滚）：
 * 前台 content.js（GitHub/autosync 更新）永远是底；data/content.json 只是后台快照。
 * 快照带 content-meta.json 记录保存时的 content.js 哈希：
 * - 哈希一致：快照即当前版（含管理员整站编辑），直接用；
 * - 哈希不一致/无 meta（旧快照）：以新 content.js 为底 rebase，仅叠加后台真正管理的数据
 *   （海报 overlay：后台上传/改过的海报 + 删除墓碑；负责人企微卡非空项），旧快照先备份。
 * 这样后台打开永远显示前台新图，保存也不会把旧快照顶层键覆盖回前台。 */
const cloneJson = (o) => JSON.parse(JSON.stringify(o));
function contentJsHash() {
  try { return crypto.createHash('sha256').update(fs.readFileSync(path.join(SITE_DIR, 'content.js'))).digest('hex'); }
  catch (_) { return null; }
}
function readMeta() { try { return JSON.parse(fs.readFileSync(META_FILE, 'utf8')); } catch (_) { return null; } }
function writeMeta(meta) { writeJsonAtomic(META_FILE, meta); }
const posterKey = (x) => [x && x.img || '', x && x.title || '', x && x.section || ''].join('|');
const isAdminPoster = (x) => !!(x && typeof x.img === 'string' && x.img.startsWith('img/uploads/'));
function overlayAdminData(base, overlay, meta) {
  const out = cloneJson(base);
  const ovBiz = (overlay && overlay.business) || [];
  const saved = (meta && meta.posterOverlay) || {};
  for (const dst of out.business || []) {
    const src = ovBiz.find(b => b.id === dst.id);
    const sv = saved[dst.id] || {};
    let posters = Array.isArray(dst.posters) ? dst.posters.slice() : [];
    if (Array.isArray(sv.deletedKeys) && sv.deletedKeys.length) {
      const del = new Set(sv.deletedKeys);
      posters = posters.filter(x => !del.has(posterKey(x)));
    }
    const overrides = Array.isArray(sv.posters) ? sv.posters
      : (src && Array.isArray(src.posters) ? src.posters.filter(isAdminPoster) : []);
    for (const op of overrides) {
      const i = posters.findIndex(x => x.img && op.img && x.img === op.img);
      if (i >= 0) posters[i] = cloneJson(op); else posters.push(cloneJson(op));
    }
    if (posters.length || Array.isArray(dst.posters)) dst.posters = posters;
    if (src && src.sectionOwners && typeof src.sectionOwners === 'object') {
      dst.sectionOwners = dst.sectionOwners || {};
      for (const [sec, owner] of Object.entries(src.sectionOwners)) {
        if (owner && ((owner.name || '').trim() || (owner.qr || '').trim())) dst.sectionOwners[sec] = cloneJson(owner);
      }
    }
  }
  return out;
}
function computePosterOverlay(content, base) {
  const out = {};
  for (const b of (content && content.business) || []) {
    const bb = ((base && base.business) || []).find(x => x.id === b.id);
    if (!bb) continue;
    const basePosters = Array.isArray(bb.posters) ? bb.posters : [];
    const posters = Array.isArray(b.posters) ? b.posters : [];
    const overrides = posters.filter(x => {
      const orig = basePosters.find(y => y.img && x.img && y.img === x.img);
      return !orig || JSON.stringify(orig) !== JSON.stringify(x);
    });
    const submittedImgs = new Set(posters.map(x => x.img));
    const deletedKeys = basePosters.filter(x => !submittedImgs.has(x.img)).map(posterKey);
    if (overrides.length || deletedKeys.length) out[b.id] = { posters: cloneJson(overrides), deletedKeys };
  }
  return out;
}
/* 过期会话保存时：把当前 content.js 新增海报并回，避免员工/管理员旧页面删掉新海报 */
function unionBasePosters(content, base) {
  const out = cloneJson(content);
  for (const dst of out.business || []) {
    const bb = ((base && base.business) || []).find(x => x.id === dst.id);
    if (!bb || !Array.isArray(bb.posters)) continue;
    const have = new Set((dst.posters || []).map(posterKey));
    dst.posters = (dst.posters || []).concat(bb.posters.filter(x => !have.has(posterKey(x))).map(cloneJson));
  }
  return out;
}
function loadContent() {
  let base = null;
  try { base = contentFromJs(); } catch (_) {}
  if (!fs.existsSync(CONTENT_FILE)) return base || (() => { throw new Error('content.js 读取失败且无后台快照'); })();
  let snapshot;
  try { snapshot = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8')); } catch (_) { snapshot = null; }
  if (!base) return snapshot;
  if (!snapshot || !snapshot.brand) return base;
  const hash = contentJsHash();
  const meta = readMeta();
  if (meta && hash && meta.baseHash === hash) return snapshot;
  const merged = overlayAdminData(base, snapshot, meta);
  try { backup('pre-rebase'); } catch (_) {}
  writeJsonAtomic(CONTENT_FILE, merged);
  writeMeta({ baseHash: hash, rebasedAt: new Date().toISOString(), posterOverlay: (meta && meta.posterOverlay) || computePosterOverlay(merged, base) });
  // 前台 content.json 若曾被后台整站发布覆盖，同步回写 rebase 版；仍是 {} 占位则不动
  try {
    const front = JSON.parse(fs.readFileSync(path.join(SITE_DIR, 'content.json'), 'utf8'));
    if (front && front.brand) writeJsonAtomic(path.join(SITE_DIR, 'content.json'), merged);
  } catch (_) {}
  audit(`content rebase baseHash=${String(hash).slice(0, 12)}`);
  return merged;
}
function writeJsonAtomic(file, obj) {
  const tmp = file + '.tmp-' + Date.now();
  fs.writeFileSync(tmp, typeof obj === 'string' ? obj : JSON.stringify(obj, null, 2), 'utf8');
  fs.renameSync(tmp, file);
}
function backup(tag) {
  const name = `content-${new Date().toISOString().replace(/[:.]/g, '-')}-${tag}.json`;
  if (!fs.existsSync(CONTENT_FILE)) return name;
  fs.writeFileSync(path.join(BACKUPS, name), fs.readFileSync(CONTENT_FILE));
  const files = fs.readdirSync(BACKUPS).filter(f => f.endsWith('.json')).sort();
  while (files.length > BACKUP_KEEP) fs.unlinkSync(path.join(BACKUPS, files.shift()));
  return name;
}
function audit(line) {
  fs.appendFileSync(path.join(DATA, 'audit.log'), `${new Date().toISOString()} ${line}\n`);
}
function saveContent(obj) {
  backup('auto');
  writeJsonAtomic(CONTENT_FILE, obj);
  // 发布到静态站：前台 app.js 启动时 fetch('content.json') 覆盖内置 content.js
  writeJsonAtomic(path.join(SITE_DIR, 'content.json'), obj);
  let posterOverlay = {};
  try { posterOverlay = computePosterOverlay(obj, contentFromJs()); } catch (_) {}
  writeMeta({ baseHash: contentJsHash(), savedAt: new Date().toISOString(), posterOverlay });
  audit(`save keys=${Object.keys(obj).length} bytes=${JSON.stringify(obj).length}`);
}

/* ---------- 微信小程序公开入口（URL Link + 小程序码） ----------
 * 凭证只从服务器读取（不要写入仓库）：
 *   data/wx.json  {"appId":"wx...","appSecret":"..."}  或  {"apps":{"wx...":"secret"}}
 *   或环境变量 WX_APPID / WX_APPSECRET
 * URL Link 每次点击实时生成（微信规则：单链接仅限 1 个用户、最长 30 天），所以不落库。
 * ---------- */
const WX_FILE = path.join(DATA, 'wx.json');
const WX_CACHE = path.join(DATA, 'wx-cache');
const WX_TOKENS = new Map();
const WX_RATE = new Map();

function wxSecrets() {
  const out = {};
  if (process.env.WX_APPID && process.env.WX_APPSECRET) out[process.env.WX_APPID] = process.env.WX_APPSECRET;
  try {
    const j = JSON.parse(fs.readFileSync(WX_FILE, 'utf8'));
    if (j && j.apps) Object.assign(out, j.apps);
    if (j && j.appId && j.appSecret) out[j.appId] = j.appSecret;
  } catch (_) {}
  return out;
}
function wxCors(req, res) {
  const o = req.headers.origin || '';
  if (/^(https:\/\/(new|admin|www)\.4strip\.com|http:\/\/(127\.0\.0\.1|localhost)(:\d+)?)$/.test(o)) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
  }
}
function wxRateOk(ip, kind, max) {
  const k = ip + '|' + kind, now = Date.now(), win = 10 * 60 * 1000;
  const arr = (WX_RATE.get(k) || []).filter(t => now - t < win);
  if (arr.length >= max) { WX_RATE.set(k, arr); return false; }
  arr.push(now); WX_RATE.set(k, arr); return true;
}
function wxProduct(brandId, idx) {
  const pick = (cc) => {
    const b = cc && (cc.business || []).find(x => x.id === brandId);
    const t = b && (b.products || [])[Number(idx)];
    return b && t ? { b, t } : null;
  };
  let r = null;
  try { r = pick(loadContent()); } catch (_) {}
  if (!r) { try { r = pick(contentFromJs()); } catch (_) {} }
  if (!r) return null;
  const appId = (r.b.weapp && r.b.weapp.appId) || '';
  const weappPath = String(r.t.weappPath || '').trim();
  if (!appId || !weappPath || /REPLACE_WITH/i.test(weappPath)) return null;
  const clean = weappPath.replace(/^\/+/, '');
  if (!/^pages\/[A-Za-z0-9_\-\/]+/.test(clean)) return null;
  const parts = clean.split('?');
  return { appId, page: '/' + parts[0], query: parts.slice(1).join('?') };
}
async function wxGetToken(appId) {
  const secret = wxSecrets()[appId];
  if (!secret) throw new Error('wx_not_configured');
  const c = WX_TOKENS.get(appId);
  if (c && c.exp > Date.now() + 5 * 60000) return c.token;
  const r = await fetch('https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=' + encodeURIComponent(appId) + '&secret=' + encodeURIComponent(secret), { signal: AbortSignal.timeout(15000) });
  const j = await r.json();
  if (!j.access_token) throw new Error('wx_token_' + (j.errcode || 'fail') + (j.errmsg ? ':' + j.errmsg : ''));
  WX_TOKENS.set(appId, { token: j.access_token, exp: Date.now() + (j.expires_in || 7200) * 1000 });
  return j.access_token;
}
async function wxUrlLink(appId, page, query) {
  const token = await wxGetToken(appId);
  const body = { path: page, query: query || '', is_expire: true, expire_type: 0, expire_time: Math.floor(Date.now() / 1000) + 29 * 86400, env_version: 'release' };
  const r = await fetch('https://api.weixin.qq.com/wxa/generate_urllink?access_token=' + encodeURIComponent(token), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  const j = await r.json();
  if (!j.url_link) throw new Error('wx_urllink_' + (j.errcode || 'fail') + (j.errmsg ? ':' + j.errmsg : ''));
  return j.url_link;
}
async function wxQr(appId, page, query) {
  const token = await wxGetToken(appId);
  const full = page + (query ? '?' + query : '');
  const key = crypto.createHash('sha1').update(appId + '|' + full).digest('hex').slice(0, 16);
  fs.mkdirSync(WX_CACHE, { recursive: true });
  const file = path.join(WX_CACHE, 'qr-' + key + '.png');
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const r = await fetch('https://api.weixin.qq.com/wxa/getwxacode?access_token=' + encodeURIComponent(token), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ path: full, width: 430, check_path: true, env_version: 'release' }), signal: AbortSignal.timeout(15000) });
  const ct = r.headers.get('content-type') || '';
  const buf = Buffer.from(await r.arrayBuffer());
  if (!ct.includes('image') || !buf.length) {
    let msg = 'wx_qr_fail';
    try { const j = JSON.parse(buf.toString('utf8')); msg = 'wx_qr_' + j.errcode + ':' + j.errmsg; } catch (_) {}
    throw new Error(msg);
  }
  const tmp = file + '.tmp-' + Date.now();
  fs.writeFileSync(tmp, buf); fs.renameSync(tmp, file);
  return buf;
}

/* ---------- 登录限流 ---------- */
const fails = new Map();
const LOCK_MS = 15 * 60 * 1000, MAX_FAIL = 5;

/* ---------- 静态文件 ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json; charset=utf-8', '.ico': 'image/x-icon' };
function serveFile(res, file, cache = 'no-store') {
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff' });
    res.end(buf);
  });
}
const safeJoin = (base, rel) => {
  const p = path.resolve(base, '.' + path.sep + String(rel).replace(/^\/+/, ''));
  return p.startsWith(path.resolve(base) + path.sep) ? p : null;
};


/* ---------- WorkBuddy 海报发布 API v1（Eric 20261228 同意）----------
 * 员工在 WorkBuddy 项目内一句话发布海报。安全设计：
 * 1) 复用知识库令牌体系（Bearer+员工映射），令牌须带 poster scope，旧令牌一律 403；
 * 2) 权限：管理员/site 全品牌；品牌一级本品牌；品牌二级仅 tongye 本分区；featured 首推仅品牌一级/管理员/site；
 * 3) 两步防误发：publish 只进待发布队列（图片存 data/poster-queue 不公开），本人 confirm 或管理员审核后才上线；
 * 4) 海报上限 20/板块（分区+首推）在入队与确认时双查；图片规格校验（格式/大小/尺寸）；qrBox 归一化坐标校验；
 * 5) 删除不开放（无 delete 接口），待发布可本人撤回；全程审计。 */
const POSTER_QUEUE_FILE = path.join(DATA,'poster-queue.json');
const POSTER_QUEUE_DIR = path.join(DATA,'poster-queue');
function loadPosterQueue(){ try{ const j=JSON.parse(fs.readFileSync(POSTER_QUEUE_FILE,'utf8')); return Array.isArray(j.items)?j:{items:[]}; }catch(_){ return {items:[]}; } }
function savePosterQueue(q){ const t=POSTER_QUEUE_FILE+'.tmp-'+Date.now(); fs.writeFileSync(t,JSON.stringify(q,null,2),{mode:0o600}); fs.renameSync(t,POSTER_QUEUE_FILE); }
const SECTION_CN={xinan:'西南',chuanyu:'川渝',beifang:'北方',huanan:'华南',qinglv:'四季轻旅',qita:'其它',all:'全部',featured:'本季首推'};
function posterCan(me,brand,section,featured){
  if(!BRANDS.includes(brand)) return false;
  if(me.admin || (me.scopes||[]).includes('site') || (me.scopes||[]).includes('*')) return true;
  if((me.scopes||[]).includes(brand)) return true;
  if(brand==='tongye' && section && (me.scopes||[]).includes('tongye:'+section)) return !featured;
  return false;
}
function posterScopesOf(me){
  if(me.admin||(me.scopes||[]).includes('site')) return BRANDS.map(b=>({brand:b,sections:b==='tongye'?SECTIONS:['all'],featured:true}));
  const out={};
  for(const sc of me.scopes||[]){
    if(BRANDS.includes(sc)) out[sc]={brand:sc,sections:sc==='tongye'?SECTIONS:['all'],featured:true};
    else if(sc.startsWith('tongye:')){ out.tongye=out.tongye||{brand:'tongye',sections:[],featured:false}; out.tongye.sections.push(sc.slice(7)); }
  }
  return Object.values(out);
}
function imgSize(buf,ext){
  try{
    if(ext==='png' && buf.length>24) return {w:buf.readUInt32BE(16),h:buf.readUInt32BE(20)};
    if(ext==='jpg'){ let i=2; while(i<buf.length-9){ if(buf[i]!==0xFF){i++;continue;} const m=buf[i+1];
      if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC) return {h:buf.readUInt16BE(i+5),w:buf.readUInt16BE(i+7)};
      i+=2+buf.readUInt16BE(i+2); } }
    if(ext==='webp' && buf.length>30){ const t=buf.toString('ascii',12,16);
      if(t==='VP8X') return {w:1+(buf[24]|buf[25]<<8|buf[26]<<16),h:1+(buf[27]|buf[28]<<8|buf[29]<<16)};
      if(t==='VP8L') { const b=buf.readUInt32LE(21); return {w:1+(b&0x3FFF),h:1+((b>>14)&0x3FFF)}; }
      if(t==='VP8 ') return {w:buf.readUInt16LE(26)&0x3FFF,h:buf.readUInt16LE(28)&0x3FFF}; }
  }catch(_){}
  return null;
}
function posterCounts(content,brand){
  const b=((content&&content.business)||[]).find(x=>x.id===brand);
  const counts={}; for(const p of (b&&b.posters)||[]){ if(!p)continue; const sec=String(p.section||'all');
    counts[sec]=(counts[sec]||0)+1; if(p.featured) counts.featured=(counts.featured||0)+1; }
  return counts;
}
function posterQueuePublic(it){
  return {id:it.id,status:it.status,brand:it.brand,section:it.section,sectionLabel:SECTION_CN[it.section]||it.section,
    title:it.title,price:it.price,days:it.days,from:it.from,featured:!!it.featured,qrBox:it.qrBox||null,
    width:it.width,height:it.height,size:it.size,author:it.author,createdAt:it.createdAt,
    publishedAt:it.publishedAt||null,img:it.status==='published'?it.img:undefined,note:it.note||''};
}
function publishPosterItem(it,by){
  const content=loadContent();
  const counts=posterCounts(content,it.brand);
  if((counts[it.section]||0)>=POSTER_LIMIT) return {error:'poster_limit_exceeded',message:`「${SECTION_CN[it.section]||it.section}」板块已有 ${counts[it.section]} 张，已达上限 ${POSTER_LIMIT}，请先在后台下架旧海报。`};
  if(it.featured && (counts.featured||0)>=POSTER_LIMIT) return {error:'poster_limit_exceeded',message:`本季首推已有 ${counts.featured} 张，已达上限 ${POSTER_LIMIT}。`};
  const src=path.join(POSTER_QUEUE_DIR,it.file);
  if(!fs.existsSync(src)) return {error:'image_missing',message:'待发布图片已不存在，请重新提交。'};
  const buf=fs.readFileSync(src);
  const dir=path.join(SITE_DIR,'img','uploads'); fs.mkdirSync(dir,{recursive:true});
  const name=crypto.createHash('sha1').update(buf).digest('hex').slice(0,10)+'.'+it.ext;
  fs.writeFileSync(path.join(dir,name),buf);
  const biz=(content.business||[]).find(x=>x.id===it.brand);
  if(!biz) return {error:'no_brand'};
  biz.posters=Array.isArray(biz.posters)?biz.posters:[];
  const poster={title:it.title,img:'img/uploads/'+name,section:it.section,featured:!!it.featured,
    sort:null,fsort:null,createdAt:new Date().toISOString().slice(0,10),
    price:it.price||0,days:it.days||'',from:it.from||'',qrBox:it.qrBox||null};
  biz.posters.push(poster);
  saveContent(content);
  it.status='published'; it.img=poster.img; it.publishedAt=Date.now(); it.publishedBy=by;
  try{fs.unlinkSync(src);}catch(_){}
  audit(`poster publish ${it.id} ${it.brand}/${it.section} "${it.title}" by ${by} author=${it.author}`);
  return {poster};
}

/* ---------- 路由 ---------- */
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const p = u.pathname;
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

  try {
    /* --- 微信小程序公开入口（无需登录，限流 + 仅允许已发布产品） --- */
    if (p.startsWith('/api/wx/')) wxCors(req, res);
    if (req.method === 'OPTIONS' && p.startsWith('/api/wx/')) { res.writeHead(204); return res.end(); }
    if (p === '/api/wx/urllink' && req.method === 'POST') {
      if (!wxRateOk(ip, 'link', 40)) return json(res, 429, { ok: false, error: 'too_many' });
      let body = {};
      try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { ok: false, error: 'bad_json' }); }
      const it = wxProduct(String(body.brand || ''), body.idx);
      if (!it) return json(res, 404, { ok: false, error: 'product_not_ready' });
      try {
        const url = await wxUrlLink(it.appId, it.page, it.query);
        audit(`wx urllink ${it.appId} ${it.page} ${ip}`);
        return json(res, 200, { ok: true, url });
      } catch (e) {
        console.error('[wx urllink]', e && e.message);
        return json(res, 502, { ok: false, error: String((e && e.message) || 'wx_fail').slice(0, 160) });
      }
    }
    if (p === '/api/wx/qrcode' && req.method === 'GET') {
      if (!wxRateOk(ip, 'qr', 80)) { res.writeHead(429, { 'Content-Type': 'text/plain' }); return res.end('too many'); }
      const it = wxProduct(u.searchParams.get('brand') || '', u.searchParams.get('idx'));
      if (!it) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not ready'); }
      try {
        const buf = await wxQr(it.appId, it.page, it.query);
        res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=300', 'X-Content-Type-Options': 'nosniff' });
        return res.end(buf);
      } catch (e) {
        console.error('[wx qr]', e && e.message);
        res.writeHead(502, { 'Content-Type': 'text/plain' }); return res.end(String((e && e.message) || 'wx_fail').slice(0, 160));
      }
    }


    /* --- WorkBuddy 海报发布 API v1（令牌鉴权，poster scope） --- */
    if (p.startsWith('/api/poster/v1/')) {
      const auth = kbApiAuth(req);
      if (!auth) { audit(`poster-api auth fail ${p} ${ip}`); return json(res,401,{ok:false,error:'bad_token'}); }
      if (auth.error) { audit(`poster-api auth ${auth.error} ${p} ${ip}`); return json(res,403,{ok:false,error:auth.error,message:auth.message||KB_ERR_HUMAN[auth.error]||'没有权限，请找管理员开通。'}); }
      const me = auth.me;
      if (!((auth.token.scopes||[]).includes('poster')) || !hasPerm(me,'poster')) {
        audit(`poster-api denied no-scope user=${me.username} token=${auth.token.id} ${ip}`);
        return json(res,403,{ok:false,error:'poster_not_allowed',message:'此账号不在海报发布名单（26人）内，不能用 WorkBuddy 发海报；原令牌调取+投喂不受影响，不用重新生成。确需开通请管理员在账号页勾选「海报管理」，原令牌会自动生效。'});
      }
      if (p === '/api/poster/v1/health' && req.method === 'GET')
        return json(res,200,{ok:true,api:'poster-v1',user:me.username,canPublish:posterScopesOf(me)});
      if (p === '/api/poster/v1/list' && req.method === 'GET') {
        if (!kbApiRateOk(auth.token.id+'|'+me.username+'|poster-list', 60)) return json(res,429,{ok:false,error:'rate_limited'});
        const brand=String(u.searchParams.get('brand')||''), section=String(u.searchParams.get('section')||'');
        const content=loadContent(); const out=[];
        for(const sc of posterScopesOf(me)){
          if(brand && sc.brand!==brand) continue;
          const b=((content.business)||[]).find(x=>x.id===sc.brand);
          const counts=posterCounts(content,sc.brand);
          out.push({brand:sc.brand,sections:sc.sections,featured:sc.featured,counts,limit:POSTER_LIMIT,
            posters:((b&&b.posters)||[]).filter(x=>!section||x.section===section)
              .map(x=>({title:x.title,section:x.section,featured:!!x.featured,price:x.price||0,img:x.img,createdAt:x.createdAt||''}))});
        }
        const mine=loadPosterQueue().items.filter(x=>x.author===me.username&&x.status==='pending').map(posterQueuePublic);
        return json(res,200,{ok:true,scopes:out,pendingMine:mine,note:'删除海报不开放 API，请在官网后台操作。'});
      }
      if (p === '/api/poster/v1/publish' && req.method === 'POST') {
        if (!kbApiRateOk(auth.token.id+'|'+me.username+'|poster-publish', 20)) return json(res,429,{ok:false,error:'rate_limited'});
        let body={}; try{ body=JSON.parse(await readBody(req)); }catch(_){ return json(res,400,{ok:false,error:'bad_json'}); }
        const brand=String(body.brand||'tongye').trim();
        const section=String(body.section||(brand==='tongye'?'':'all')).trim();
        const featured=!!body.featured;
        const title=String(body.title||'').trim().slice(0,80);
        if(!title) return json(res,400,{ok:false,error:'no_title',message:'请给海报标题（如线路名）。'});
        if(brand==='tongye' && !SECTIONS.includes(section))
          return json(res,400,{ok:false,error:'bad_section',message:'同业分区须为 xinan西南/chuanyu川渝/beifang北方/huanan华南/qinglv四季轻旅/qita其它 之一。'});
        if(brand!=='tongye' && section!=='all') return json(res,400,{ok:false,error:'bad_section',message:'该品牌海报分区固定 all。'});
        if(!posterCan(me,brand,section,featured)){
          audit(`poster-api publish denied scope ${brand}/${section} featured=${featured} user=${me.username} ${ip}`);
          return json(res,403,{ok:false,error:'out_of_scope',message:`你没有「${brand}/${SECTION_CN[section]||section}」${featured?'首推':''}发布权限。你的范围：${JSON.stringify(posterScopesOf(me))}`});
        }
        const m=/^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(String(body.imageData||''));
        if(!m) return json(res,400,{ok:false,error:'bad_image',message:'图片须为 jpg/png/webp。'});
        const ext=m[1]==='jpeg'?'jpg':m[1];
        const buf=Buffer.from(m[2],'base64');
        if(buf.length>12*1024*1024) return json(res,413,{ok:false,error:'too_big',message:'海报图上限 12MB，请压缩。'});
        const dim=imgSize(buf,ext);
        if(!dim||!dim.w||!dim.h) return json(res,400,{ok:false,error:'bad_image',message:'图片无法识别尺寸，可能已损坏。'});
        if(dim.w<600) return json(res,400,{ok:false,error:'too_small',message:`海报宽仅 ${dim.w}px，上官网会糊，请提供宽≥900px 原图（最低 600）。`});
        let qrBox=null;
        if(body.qrBox!==undefined && body.qrBox!==null){
          const q=body.qrBox;
          if(!q||![q.x,q.y,q.w,q.h].every(v=>typeof v==='number'&&v>=0&&v<=1)||q.w<=0||q.h<=0||q.x+q.w>1.01||q.y+q.h>1.01)
            return json(res,400,{ok:false,error:'bad_qrbox',message:'qrBox 须为归一化坐标 {x,y,w,h}（0-1）。'});
          qrBox={x:q.x,y:q.y,w:q.w,h:q.h};
        }
        const counts=posterCounts(loadContent(),brand);
        const pendingSame=loadPosterQueue().items.filter(x=>x.status==='pending'&&x.brand===brand&&x.section===section).length;
        if((counts[section]||0)+pendingSame>=POSTER_LIMIT)
          return json(res,409,{ok:false,error:'poster_limit_exceeded',message:`「${SECTION_CN[section]}」已上线 ${counts[section]||0} 张+待发布 ${pendingSame} 张，达上限 ${POSTER_LIMIT}。请先下架旧海报。`});
        if(featured && (counts.featured||0)>=POSTER_LIMIT)
          return json(res,409,{ok:false,error:'poster_limit_exceeded',message:'本季首推已达上限 20。'});
        const hash=crypto.createHash('sha256').update(buf).digest('hex');
        const dup=loadPosterQueue().items.find(x=>x.status==='pending'&&x.hash===hash);
        if(dup) return json(res,409,{ok:false,error:'duplicate_pending',message:'同一张图已在待发布队列，确认发布即可，不要重复提交。',item:posterQueuePublic(dup)});
        fs.mkdirSync(POSTER_QUEUE_DIR,{recursive:true});
        const id=crypto.randomBytes(8).toString('hex');
        const file=id+'.'+ext;
        fs.writeFileSync(path.join(POSTER_QUEUE_DIR,file),buf,{mode:0o600});
        const it={id,status:'pending',brand,section,featured,title,
          price:Math.max(0,Number(body.price)||0),days:String(body.days||'').slice(0,30),from:String(body.from||'').slice(0,40),
          qrBox,file,ext,hash,width:dim.w,height:dim.h,size:buf.length,author:me.username,createdAt:Date.now(),note:''};
        const q=loadPosterQueue(); q.items.push(it); savePosterQueue(q);
        audit(`poster-api queue ${id} ${brand}/${section} "${title}" ${dim.w}x${dim.h} user=${me.username} token=${auth.token.id} ${ip}`);
        return json(res,200,{ok:true,item:posterQueuePublic(it),
          warnings:[...(dim.w<900?['图片宽不足 900px，大屏可能偏糊']:[]),...(!qrBox?['未提供二维码坐标，点开将看全图（不放大二维码）']:[])],
          note:'已进待发布队列，尚未上线。请向员工复述标题/分区/价格，员工确认后再调用 poster_confirm 发布。'});
      }
      if (p === '/api/poster/v1/confirm' && req.method === 'POST') {
        let body={}; try{ body=JSON.parse(await readBody(req)); }catch(_){ return json(res,400,{ok:false,error:'bad_json'}); }
        const q=loadPosterQueue(); const it=q.items.find(x=>x.id===String(body.id||''));
        if(!it||it.status!=='pending') return json(res,404,{ok:false,error:'not_pending',message:'待发布项不存在或已处理。'});
        if(it.author!==me.username && !me.admin) return json(res,403,{ok:false,error:'not_author',message:'只能确认自己提交的海报。'});
        if(!posterCan(me,it.brand,it.section,it.featured)) return json(res,403,{ok:false,error:'out_of_scope',message:'你的权限范围已变化，不能发布此海报。'});
        const r=publishPosterItem(it,me.username);
        if(r.error){ audit(`poster-api confirm fail ${it.id} ${r.error} user=${me.username}`); return json(res,409,{ok:false,...r}); }
        savePosterQueue(q);
        return json(res,200,{ok:true,item:posterQueuePublic(it),message:`已上线：${it.brand}/${SECTION_CN[it.section]}「${it.title}」，刷新官网品牌页可见。`});
      }
      if (p === '/api/poster/v1/withdraw' && req.method === 'POST') {
        let body={}; try{ body=JSON.parse(await readBody(req)); }catch(_){ return json(res,400,{ok:false,error:'bad_json'}); }
        const q=loadPosterQueue(); const it=q.items.find(x=>x.id===String(body.id||''));
        if(!it||it.status!=='pending') return json(res,404,{ok:false,error:'not_pending'});
        if(it.author!==me.username && !me.admin) return json(res,403,{ok:false,error:'not_author'});
        it.status='withdrawn'; try{fs.unlinkSync(path.join(POSTER_QUEUE_DIR,it.file));}catch(_){}
        savePosterQueue(q); audit(`poster-api withdraw ${it.id} user=${me.username}`);
        return json(res,200,{ok:true,message:'已撤回，未上线。'});
      }
      return json(res,404,{ok:false,error:'no_route'});
    }
    /* --- 知识库对外只读 API v1（令牌鉴权，不认 cookie） --- */
    if (p.startsWith('/api/kb/v1/')) {
      const auth = kbApiAuth(req);
      if (!auth) { audit(`kb-api auth fail ${p} ${ip}`); return json(res,401,{ok:false,error:'bad_token',message:KB_ERR_HUMAN.bad_token}); }
      if (auth.error) { audit(`kb-api auth ${auth.error} ${p} ${ip}`); return json(res,403,{ok:false,error:auth.error,message:auth.message||KB_ERR_HUMAN[auth.error]||'没有权限，请找管理员开通。'}); }
      const me = auth.me, kb = loadKb();
      if (p === '/api/kb/v1/health' && req.method === 'GET')
        return json(res,200,{ok:true,api:'kb-v1',user:me.username,scopes:me.scopes,tokenScopes:auth.token.scopes||['read','submit'],tokenExpiresAt:auth.token.expiresAt||null,warning:kbTokenWarn(auth.token)});
      if (p === '/api/kb/v1/profile' && req.method === 'GET') {
        const pr=kbJobProfile(me.username);
        return json(res,200,{ok:true,user:me.username,profile:pr?{jobTitle:pr.jobTitle||'',brand:pr.brand||'',category:pr.category||'',tags:pr.tags||[]}:null,
          note:pr?'自动投喂将默认按此岗位归类（优先于 AI 猜测），待审核时可改。':'尚未设置岗位映射，将按 AI 自动归类。'});
      }
      if (p === '/api/kb/v1/my-status' && req.method === 'GET') {
        const mine=kb.entries.filter(e=>!e.deleted && e.author===me.username);
        const rej=mine.filter(e=>e.status==='rejected').sort((a,b)=>b.updatedAt-a.updatedAt)
          .map(e=>({title:e.title,reason:e.reviewNote||'管理员退回，请修改后重提',at:e.updatedAt}));
        return json(res,200,{ok:true,user:me.username,
          approved:mine.filter(e=>e.status==='approved').length,
          pending:mine.filter(e=>e.status==='pending').length,
          rejected:rej.length, rejectedList:rej.slice(0,10),
          citeTotal:mine.reduce((n,e)=>n+(e.citeCount||0),0),
          tokenExpiresAt:auth.token.expiresAt||null, warning:kbTokenWarn(auth.token),
          summary:`你已入库 ${mine.filter(e=>e.status==='approved').length} 条、待审核 ${mine.filter(e=>e.status==='pending').length} 条、被引用 ${mine.reduce((n,e)=>n+(e.citeCount||0),0)} 次`+(rej.length?`；有 ${rej.length} 条被退回，原因见 rejectedList，改好放回文件夹再刷新即可。`:'。')});
      }
      if (p === '/api/kb/v1/search' && req.method === 'GET') {
        if(!hasPerm(me,'read')) return json(res,403,{ok:false,error:'read_not_allowed',message:'调取权限未开通：全体员工默认调取+投喂，请管理员在账号页确认后用原令牌重试，不用重新生成。'});
        if (!kbApiRateOk(auth.token.id+'|'+me.username+'|search', 60)) return json(res,429,{ok:false,error:'rate_limited'});
        const q=String(u.searchParams.get('q')||'').trim().toLowerCase();
        const tokens=q.split(/\s+/).filter(Boolean);
        const brand=String(u.searchParams.get('brand')||''), category=String(u.searchParams.get('category')||'');
        const limit=Math.min(20, Math.max(1, Number(u.searchParams.get('limit')||10)||10));
        const scored=kb.entries.filter(e=>kbApiVisible(e,me) && (!brand||e.brand===brand) && (!category||e.category===category))
          .map(e=>({e,score:kbIndexScore(e,tokens)})).filter(x=>x.score>0)
          .sort((a,b)=>b.score-a.score || b.e.updatedAt-a.e.updatedAt);
        const top=scored.slice(0,limit); top.forEach(x=>{ x.e.citeCount=(x.e.citeCount||0)+1; }); let gap=null; if(!scored.length && q) gap=kbRecordGap(kb,q,me,'not_found'); if(top.length||gap) saveKb(kb);
        audit(`kb-api search q="${q.slice(0,40)}" hits=${scored.length} user=${me.username} token=${auth.token.id} ${ip}`);
        return json(res,200,{ok:true,hits:scored.length,entries:top.map(x=>kbApiEntry(x.e)),warning:kbTokenWarn(auth.token),
          gapRecorded:!!gap, note:gap?'知识库中未检索到已审核的相关条目，已记为知识缺口，会提醒对应岗位补充。不要编造。':'仅摘要与出处；引用时注明出处，查不到如实说明，不要编造。'});
      }
      if (p === '/api/kb/v1/index' && req.method === 'GET') {
        if(!hasPerm(me,'read')) return json(res,403,{ok:false,error:'read_not_allowed'});
        if (!kbApiRateOk(auth.token.id+'|'+me.username+'|index', 30)) return json(res,429,{ok:false,error:'rate_limited'});
        const visible=kb.entries.filter(e=>kbApiVisible(e,me));
        const tree={}; visible.forEach(e=>{ const b=e.brand||'all'; tree[b]=tree[b]||{total:0,cats:{}};
          tree[b].total++; tree[b].cats[e.category]=(tree[b].cats[e.category]||0)+1; });
        audit(`kb-api index total=${visible.length} user=${me.username} token=${auth.token.id} ${ip}`);
        return json(res,200,{ok:true,total:visible.length,
          brands:Object.keys(tree).map(b=>({id:b,label:KB_BRAND_CN[b]||b,total:tree[b].total,
            cats:Object.entries(tree[b].cats).sort((a,b)=>b[1]-a[1]).map(([name,n])=>({name,n}))}))});
      }

      if (p === '/api/kb/v1/submit' && req.method === 'POST') {
        /* 文件夹自动投喂（Eric 20261228 试点）：只进待审核，作者不能自审（审核端强制）。
         * 全体令牌双向：存量令牌载入时已原地补 submit（不换令牌），此处仍服务端强制校验。 */
        if (!((auth.token.scopes||['read']).includes('submit')) || !hasPerm(me,'submit')) {
          audit(`kb-api submit denied no-scope user=${me.username} token=${auth.token.id} ${ip}`);
          return json(res,403,{ok:false,error:'submit_not_allowed',message:'投喂权限未开通：请管理员在账号页确认「投喂知识」已勾选，补好后原令牌自动生效，不用重新生成；若账号还没首次改密，先登录 admin.4strip.com 改密再刷新。'});
        }
        if (!kbApiRateOk(auth.token.id+'|'+me.username+'|submit', 30)) return json(res,429,{ok:false,error:'rate_limited'});
        let body={}; try{ body=JSON.parse(await readBody(req)); }catch(_){ return json(res,400,{ok:false,error:'bad_json'}); }
        const items=Array.isArray(body.items)?body.items:[];
        if(!items.length) return json(res,400,{ok:false,error:'empty_batch',message:'没有要提交的文件。'});
        if(items.length>10) return json(res,400,{ok:false,error:'too_many',message:'单次最多提交 10 个文件，请分批。'});
        let totalBytes=0;
        for(const it of items){
          const fn=String(it.fileName||'');
          const typeErr=/^video\//i.test(String(it.mime||''))?'视频不收，请截取关键画面成图片，或把要点写成文字。':kbFileTypeError(fn);
          if(typeErr) return json(res,400,{ok:false,error:'type_not_allowed',message:typeErr,fileName:fn});
          if(it.fileData){
            const m=/^data:[^;]+;base64,([A-Za-z0-9+/=]+)$/.exec(String(it.fileData));
            if(!m) return json(res,400,{ok:false,error:'bad_file',fileName:fn});
            const n=Buffer.from(m[1],'base64').length;
            if(n>10*1024*1024) return json(res,413,{ok:false,error:'file_too_big',message:'单个文件上限 10MB。',fileName:fn});
            totalBytes+=n;
          } else totalBytes+=Buffer.byteLength(String(it.body||''),'utf8');
        }
        if(totalBytes>50*1024*1024) return json(res,413,{ok:false,error:'batch_too_big',message:'单次总容量上限 50MB，请分批。'});
        const created=[], skipped=[], failed=[];
        for(const it of items){
          const fn=String(it.fileName||'').slice(0,120);
          if(!String(it.body||'').trim() && !it.fileData){ failed.push({fileName:fn,error:'empty'}); continue; }
          let hash='';
          if(it.fileData){ const m=/^data:[^;]+;base64,([A-Za-z0-9+/=]+)$/.exec(String(it.fileData));
            hash=crypto.createHash('sha256').update(Buffer.from(m[1],'base64')).digest('hex'); }
          else hash=crypto.createHash('sha256').update(String(it.title||'').trim()+'\n'+String(it.body||'').trim()).digest('hex');
          const dup=kb.entries.find(e=>e.contentHash===hash); /* 删除阀门：本地缺失不删；已删/待删同内容不靠同步复活 */
          if(dup){ skipped.push({fileName:fn,duplicate:true,entryId:dup.id,status:dup.status});
            audit(`kb-api submit duplicate ${dup.id} user=${me.username} token=${auth.token.id} ${ip}`); continue; }
          const auto=kbAuto(String(it.relativePath||'')+'\n'+(it.title||'')+'\n'+(it.body||''), fn, me); /* 相对路径参与分类：子文件夹名即分类线索 */
          const job=kbJobProfile(me.username);
          /* 机密自动标记不可降级；文件夹材料最低内部级，不自动公开。 */
          const sensitivity = auto.sensitivity==='secret' || it.sensitivity==='secret' ? 'secret' : 'internal';
          const isOutput=/^(output|成果产出)[\\/]/i.test(String(it.relativePath||''))||it.source==='output';
          const r=kbCreateEntry(kb, {...it, sensitivity, contentHash:hash, source:isOutput?'output':'folder-sync',
            /* 岗位映射优先于 AI 与客户端建议；无映射才用 AI。员工待审核确认时可改。 */
            brand: job&&KB_BRANDS.includes(job.brand)?job.brand:auto.brand,
            category: job&&KB_CATS.includes(job.category)?job.category:auto.category,
            tags: [...new Set([...(isOutput?['成果产出']:[]),...String(it.relativePath||'').split(/[\\/]/).slice(0,-1).filter(x=>x&&x.length<=20),...(job&&Array.isArray(job.tags)?job.tags:[]), ...auto.tags])].slice(0,10),
            jobTitle: job?String(job.jobTitle||''):'', classifiedBy: job?'job-profile':'ai',
            sourceKey:String(it.relativePath||fn).slice(0,200), clientMtime:Number(it.clientMtime)||0}, me);
          if(r.error){ failed.push({fileName:fn,error:r.error,message:r.message||''}); continue; }
          created.push({id:r.entry.id,title:r.entry.title,fileName:fn,status:r.entry.status,
            sensitivity:r.entry.sensitivity,brand:r.entry.brand,category:r.entry.category,tags:r.entry.tags,classifiedBy:r.entry.classifiedBy,jobTitle:r.entry.jobTitle});
          audit(`kb-api submit create ${r.entry.id} ${r.entry.brand}/${r.entry.category} ${r.entry.sensitivity} user=${me.username} token=${auth.token.id} ${ip}`);
        }
        if(created.length) saveKb(kb);
        audit(`kb-api submit batch created=${created.length} skipped=${skipped.length} failed=${failed.length} user=${me.username} token=${auth.token.id} ${ip}`);
        return json(res,200,{ok:true,created,skipped,failed,
          summary:`刷新完成：新建 ${created.length} 条（无风险自动入库 ${created.filter(c=>c.status==='approved').length} 条，待审核 ${created.filter(c=>c.status==='pending').length} 条），重复跳过 ${skipped.length} 条，失败 ${failed.length} 条。`,warning:kbTokenWarn(auth.token),note:'无风险自动入库可立即调取；其余进待审核，审核通过前不会被检索/引用；作者不能审核自己的条目。output 成果一律人工审核。桌面文件夹删除/清理不会减少后台知识，只有官网后台手动申请并经超级管理员批准才删除。'});
      }

      if ((p === '/api/kb/v1/feedback' || p === '/api/kb/v1/remember') && req.method === 'POST') {
        if (!hasPerm(me,'submit')) return json(res,403,{ok:false,error:'submit_not_allowed',message:'投喂权限未开通，请管理员确认后用原令牌重试。'});
        if (!kbApiRateOk(auth.token.id+'|'+me.username+'|feedback', 30)) return json(res,429,{ok:false,error:'rate_limited',message:KB_ERR_HUMAN.rate_limited});
        let body={}; try{ body=JSON.parse(await readBody(req)); }catch(_){ return json(res,400,{ok:false,error:'bad_json'}); }
        const type=p.endsWith('/remember')?'remember':String(body.type||'correction');
        const query=String(body.query||'').slice(0,500);
        const content=String(body.content||body.correction||'').trim().slice(0,8000);
        if(type==='useful') return json(res,200,{ok:true,message:'已记录有用，谢谢反馈。'});
        if(type==='not_found' || type==='wrong' && !content){
          const g=kbRecordGap(kb,query||content,me,type); if(g) saveKb(kb);
          audit(`kb-qa gap user=${me.username} type=${type}`);
          return json(res,200,{ok:true,gapRecorded:!!g,message:'已记为知识缺口，会提醒对应岗位补充。'});
        }
        if(!content) return json(res,400,{ok:false,error:'empty_content',message:'请把要记住的事实说完整。'});
        if(kbQaHasPii(query+' '+content)){
          audit(`kb-qa intercept pii user=${me.username}`);
          return json(res,422,{ok:false,error:'pii_blocked',message:'含客户或个人敏感信息，已拦截，未生成知识卡。请改成通用业务规则再说。'});
        }
        const similar=kbQaSimilarApproved(kb,(query+' '+content));
        if(similar && type!=='correction'){
          return json(res,200,{ok:true,duplicate:true,entry:kbApiEntry(similar.entry),similarity:similar.score,
            message:'这条已有正式知识《'+similar.entry.title+'》，不重复入库。'});
        }
        const job=kbJobProfile(me.username);
        const auto=kbAuto((query?query+'\n':'')+content,'',me);
        const title=String(body.title||'').trim().slice(0,120) || (query?kbQaRedact(query).slice(0,60):auto.title);
        const sensitivity=kbQaSecret(content)||auto.sensitivity==='secret'?'secret':'internal';
        const r=kbCreateEntry(kb,{title,body:kbQaRedact(content),summary:kbExcerpt(kbQaRedact(content),180),
          brand:job&&KB_BRANDS.includes(job.brand)?job.brand:auto.brand,
          category:job&&KB_CATS.includes(job.category)?job.category:auto.category,
          tags:[...new Set([...(job&&Array.isArray(job.tags)?job.tags:[]),...auto.tags,'问答沉淀'])].slice(0,10),
          sensitivity,source:type==='remember'?'qa-remember':'qa-correction',
          jobTitle:job?String(job.jobTitle||''):'',classifiedBy:job?'job-profile':'ai'},me);
        if(r.error) return json(res,400,{ok:false,error:r.error});
        r.entry.qaQuery=kbQaRedact(query).slice(0,300);
        r.entry.qaType=type;
        saveKb(kb);
        audit(`kb-qa candidate ${r.entry.id} type=${type} sensitivity=${sensitivity} user=${me.username}`);
        return json(res,200,{ok:true,candidate:{id:r.entry.id,title:r.entry.title,status:'pending',sensitivity,brand:r.entry.brand,category:r.entry.category},
          message:sensitivity==='secret'?'已生成机密候选知识卡，进入审核队列；审核确认分级前不会被普通员工调到。':'已生成待审核知识卡，通过后全公司可查。'});
      }
      if (p === '/api/kb/v1/generate' && req.method === 'POST') {
        if (!kbApiRateOk(auth.token.id+'|'+me.username+'|generate', 10)) return json(res,429,{ok:false,error:'rate_limited'});
        let body={}; try{ body=JSON.parse(await readBody(req)); }catch(_){ return json(res,400,{ok:false,error:'bad_json'}); }
        audit(`kb-api generate type=${String(body.type||'').slice(0,20)} template=${String(body.templateId||'').slice(0,40)} user=${me.username} token=${auth.token.id} ${ip}`);
        /* 铁律：对外生成只能走已批准模板。模板注册表未批准前一律拒绝，不自创版式/承诺措辞。 */
        return json(res,422,{ok:false,error:'no_approved_template',
          message:'尚无已批准的对外模板（铁律），拒绝生成。Eric 提供模板样张并批准后，此接口按模板组装并返回带水印、有效期绑定的文件链接。'});
      }
      return json(res,404,{ok:false,error:'no_route'});
    }
    /* --- API --- */
    if (p === '/api/health') return json(res, 200, { ok: true, siteDir: SITE_DIR, hasPass: fs.existsSync(AUTH_FILE), preview: PREVIEW_URL });

    if (p === '/api/login' && req.method === 'POST') {
      let body = {};
      try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { error: 'bad_json' }); }
      const input = String(body.username || 'eric').trim();
      const users = loadUsers();
      const username = resolveLoginUser(users, input);
      if (!username) return json(res, 403, { error: 'pinyin_only', message: '登录只认姓名拼音账号（如 zhangsan），中文姓名、邮箱和旧编号都不能登录。' });
      // 锁定按 IP+账号计：办公室同 IP 下一人输错不锁全员（20261225 整体检查小修）；别名登录按解析后账号计，防换别名绕锁定
      const failKey = ip + '|' + username.toLowerCase();
      const f = fails.get(failKey);
      if (f && f.until && Date.now() < f.until) return json(res, 429, { error: 'locked', retryIn: Math.ceil((f.until - Date.now()) / 1000) });
      const rec = users[username];
      const okUser = rec && !rec.disabled && verifyUserPass(rec, body.password || '');
      const okLegacy = username === 'eric' && fs.existsSync(AUTH_FILE) && verifyPass(body.password || '');
      if (okUser || okLegacy) {
        fails.delete(failKey); audit(`login ok ${username} ${ip}`);
        const r = rec || { scopes: ['*'], mustChange: false, ver: 1 };
        return json(res, 200, { ok: true, username, name: r.name || '', scopes: r.scopes, admin: isAdmin(r), site: hasSite(r), mustChange: !!r.mustChange }, { 'Set-Cookie': makeCookie(username, r.ver) });
      }
      const n = ((f && f.n) || 0) + 1;
      fails.set(failKey, { n, until: n >= MAX_FAIL ? Date.now() + LOCK_MS : 0 });
      audit(`login fail ${username} ${ip} n=${n}`);
      return json(res, 401, { error: 'bad_password', left: Math.max(0, MAX_FAIL - n) });
    }
    if (p === '/api/logout' && req.method === 'POST') {
      return json(res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax` });
    }

    if (p.startsWith('/api/')) {
      const me = sessionUser(req);
      if (!me) return json(res, 401, { error: 'unauthorized' });
      if (p === '/api/me') return json(res, 200, { ok: true, username: me.username, name: me.name, dept: me.dept, role: me.role, email: me.email, scopes: me.scopes, permissions: me.permissions, admin: me.admin, site: me.site, superAdmin: !!me.superAdmin, mustChange: me.mustChange, brands: BRANDS, sections: SECTIONS });
      if (p === '/api/change-password' && req.method === 'POST') {
        let body = {}; try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { error: 'bad_json' }); }
        const users = loadUsers(); const rec = users[me.username];
        if (!rec || !verifyUserPass(rec, body.oldPassword || '')) return json(res, 401, { error: 'bad_old_password' });
        const np = String(body.newPassword || '');
        if (np.length < 8 || !/[A-Za-z]/.test(np) || !/[0-9]/.test(np)) return json(res, 400, { error: 'weak_password' });
        if (verifyUserPass(rec, np)) return json(res, 400, { error: 'same_password' });
        rec.salt = crypto.randomBytes(16).toString('hex'); rec.hash = hashPass(np, rec.salt);
        rec.mustChange = false; rec.ver = (rec.ver || 1) + 1; saveUsers(users);
        audit(`change-password ${me.username} ${ip}`);
        return json(res, 200, { ok: true }, { 'Set-Cookie': makeCookie(me.username, rec.ver) });
      }
      if (me.mustChange) return json(res, 403, { error: 'must_change_password' });
      if (p === '/api/users' && req.method === 'GET') {
        if (!me.admin) return json(res, 403, { error: 'forbidden' });
        const users = loadUsers();
        return json(res, 200, { ok: true, brands: BRANDS, sections: SECTIONS,
          users: Object.entries(users).filter(([username]) => !/^\d{2}$/.test(username) && (username !== 'eric' || me.username === 'eric'))
            .map(([username, r]) => ({ username, name: r.name || '', dept: r.dept || '', role: r.role || '', email: r.email || '',
              legacy: isLegacyUser(username), scopes: r.scopes, permissions: permissionsOf(r), disabled: !!r.disabled, mustChange: !!r.mustChange })) });
      }
      if (p === '/api/users' && req.method === 'POST') {
        if (!me.admin) return json(res, 403, { error: 'forbidden' }); /* site 网站管理无账号管理权 */
        let body = {}; try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { error: 'bad_json' }); }
        const users = loadUsers();
        /* 新建员工（其余员工逐个建）：username=邮箱前缀拼音，初始口令复用种子 01 哈希 + 首登强制改密 */
        if (body.action === 'create' || body.create === true) {
          const username = String(body.username || '').trim().toLowerCase();
          const name = String(body.name || '').trim();
          const email = String(body.email || (username ? username + '@4strip.com' : '')).trim().toLowerCase();
          const scopes = body.scopes === undefined ? ['kb'] : body.scopes;
          if (!/^[a-z][a-z0-9._-]{1,31}$/.test(username)) return json(res, 400, { error: 'bad_username', message: '登录名须为邮箱前缀拼音（小写字母开头，可含数字 . _ -）。' });
          if (!name) return json(res, 400, { error: 'bad_name', message: '请填中文姓名。' });
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: 'bad_email', message: '邮箱格式不对。' });
          if (!validScopes(scopes)) return json(res, 400, { error: 'bad_scopes' });
          if (body.permissions !== undefined && !validPermissions(body.permissions)) return json(res, 400, { error: 'bad_permissions' });
          if (scopes.includes('*')) return json(res, 403, { error: 'super_reserved', message: '超级权限（*）仅 eric，不能新建授予。' });
          if (users[username]) return json(res, 409, { error: 'user_exists', message: '该登录名已存在。' });
          if (Object.values(users).some(r => r && r.email && String(r.email).toLowerCase() === email))
            return json(res, 409, { error: 'email_exists', message: '该邮箱已被其它账号使用。' });
          const nameDuplicate = Object.values(users).some(r => r && r.name === name);
          users[username] = { salt: SEED_USERS['01'].salt, hash: SEED_USERS['01'].hash,
            scopes: [...new Set(scopes)], mustChange: true, disabled: false, ver: 1,
            name, dept: String(body.dept || '').trim().slice(0, 40), role: String(body.role || '').trim().slice(0, 40), email,
            permissions: body.permissions !== undefined ? normalizePermissions(body.permissions) : undefined };
          saveUsers(users);
          audit(`users create ${username} ${name} scopes=${JSON.stringify(users[username].scopes)} by ${me.username} ${ip}`);
          return json(res, 200, { ok: true, created: true, username, nameDuplicate,
            message: nameDuplicate ? '已创建。注意：已有同名员工，中文姓名登录将不可用，请用邮箱前缀登录。' : '已创建，初始口令与统一初始口令相同，首登强制改密。' });
        }
        /* 批量重置未改密员工统一初始口令（Eric 20261231 后台自设）：管理员在后台输入指定初始口令，
         * 服务端只存每账号独立盐 scrypt 哈希，明文不落盘不进审计；仅 mustChange=true 的未改密员工，
         * 已改密员工、eric、旧编号、已停用账号全部硬排除不动；重置后首登强制改密，ver+1 使旧会话失效，清登录锁定；KB 令牌不变。 */
        if (body.action === 'batchResetInitialPassword') {
          const pw = String(body.password || '');
          if (pw.length < 8 || !/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw))
            return json(res, 400, { error: 'weak_password', message: '统一初始口令至少 8 位，且要同时含字母和数字。' });
          if (body.confirmPassword !== undefined && String(body.confirmPassword) !== pw)
            return json(res, 400, { error: 'password_mismatch', message: '两次输入的统一初始口令不一致。' });
          const reset = [], skippedAdmin = [], skippedDisabled = [], skippedActivated = [];
          for (const [username, r] of Object.entries(users)) {
            if (/^\d{2}$/.test(username) || username === 'eric') { skippedAdmin.push(username); continue; }
            if (r.disabled) { skippedDisabled.push(username); continue; }
            if (!r.mustChange) { skippedActivated.push(username); continue; } /* 已改密激活员工不动 */
            r.salt = crypto.randomBytes(16).toString('hex');
            r.hash = hashPass(pw, r.salt);
            r.mustChange = true;
            r.ver = (r.ver || 1) + 1;
            for (const k of [...fails.keys()]) if (k.endsWith('|' + username.toLowerCase())) fails.delete(k);
            reset.push(username);
          }
          saveUsers(users);
          audit(`users batch-reset-initial-password count=${reset.length} users=${reset.join(',')} skippedActivated=${skippedActivated.join(',')} skippedAdmin=${skippedAdmin.join(',')} skippedDisabled=${skippedDisabled.join(',')} by ${me.username} ${ip}`);
          return json(res, 200, { ok: true, reset, resetCount: reset.length, skippedActivated, skippedAdmin, skippedDisabled,
            message: `已批量重置 ${reset.length} 个未改密账号为指定初始口令；已改密 ${skippedActivated.length} 人与 eric 未动。首登强制改密，登录锁定已清，知识库令牌不变。` });
        }
        const rec = users[String(body.username || '')];
        if (!rec) return json(res, 404, { error: 'no_user' });
        if (String(body.username) === 'eric' && me.username !== 'eric') return json(res, 403, { error: 'protected_user' });
        if (body.scopes !== undefined) {
          if (!validScopes(body.scopes)) return json(res, 400, { error: 'bad_scopes' });
          /* super='*' 仅 eric（17/18 迁移期旧管理员保留已有 *，不得新授予他人） */
          if (body.scopes.includes('*') && !(rec.scopes || []).includes('*'))
            return json(res, 403, { error: 'super_reserved', message: '超级权限（*）仅 eric，不能新授予。' });
          rec.scopes = [...new Set(body.scopes)];
        }
        for (const k of ['name', 'dept', 'role']) if (body[k] !== undefined) rec[k] = String(body[k] || '').trim().slice(0, 40);
        if (body.email !== undefined) {
          const email = String(body.email || '').trim().toLowerCase();
          if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: 'bad_email' });
          if (email && Object.entries(users).some(([un, r]) => un !== String(body.username) && r && r.email && String(r.email).toLowerCase() === email))
            return json(res, 409, { error: 'email_exists' });
          rec.email = email;
        }
        if (body.permissions !== undefined) {
          if (!validPermissions(body.permissions)) return json(res, 400, { error: 'bad_permissions' });
          rec.permissions = normalizePermissions(body.permissions);
        }
        const wasDisabled=!!rec.disabled;
        if (body.disabled !== undefined) rec.disabled = !!body.disabled;
        if (body.resetPassword) {
          const tp = String(body.resetPassword);
          if (tp.length < 8) return json(res, 400, { error: 'weak_password' });
          rec.salt = crypto.randomBytes(16).toString('hex'); rec.hash = hashPass(tp, rec.salt); rec.mustChange = true;
        }
        rec.ver = (rec.ver || 1) + 1; saveUsers(users);
        const tokenRevoke=(!wasDisabled&&rec.disabled)?kbRevokeTokensForUser(String(body.username),'account-disabled'):null;
        audit(`users update ${body.username} scopes=${JSON.stringify(rec.scopes)} permissions=${JSON.stringify(permissionsOf(rec))} by ${me.username} ${ip}`);
        return json(res, 200, { ok: true, tokenRevoke });
      }


      /* --- 知识共享库 --- */
      if (p.startsWith('/api/kb/')) {
        const kb = loadKb();
        const bodyJson = async () => { try { return JSON.parse(await readBody(req)); } catch (_) { return null; } };
        if (p === '/api/kb/contributors' && req.method === 'GET') {
          const stats=kbContributorStats(kb,me,{range:String(u.searchParams.get('range')||'30d'),
            brand:String(u.searchParams.get('brand')||''),dept:me.admin?String(u.searchParams.get('dept')||''):''});
          const reviewers=kbReviewerStats(kb,stats.since);
          if(!me.admin)reviewers.rows=reviewers.rows.filter(r=>r.username===me.username);
          const assess=kbAssessment90(kb);
          const assessment=me.admin?assess:{...assess,rows:assess.rows.filter(r=>r.username===me.username)};
          return json(res,200,{ok:true,...stats,reviewers,assessment});
        }
        if (p === '/api/kb/dashboard' && req.method === 'GET') {
          const mine = kb.entries.filter(e=>!e.deleted && e.author===me.username);
          const rank = {}; const rankUsers=loadUsers(); const rankJobs=loadKbJobProfiles().profiles||{};
          kb.entries.filter(e=>!e.deleted && !kbDeletePending(e) && e.status==='approved' && !kbStatsExcluded(e.author,rankUsers,rankJobs)).forEach(e=>{ rank[e.author]=rank[e.author]||{n:0,cites:0}; rank[e.author].n++; rank[e.author].cites+=(e.citeCount||0); });
          return json(res,200,{ ok:true,
            todo:{ rejected: mine.filter(e=>e.status==='rejected').length,
                   pendingMine: mine.filter(e=>e.status==='pending').length,
                   reviewQueue: hasPerm(me,'review') ? kb.entries.filter(e=>!e.deleted&&!kbDeletePending(e)&&e.status==='pending').length : 0 },
            mine:{ total:mine.length, citeTotal:mine.reduce((n,e)=>n+(e.citeCount||0),0), approved:mine.filter(e=>e.status==='approved').length,
                   pending:mine.filter(e=>e.status==='pending').length, rejected:mine.filter(e=>e.status==='rejected').length },
            recent: mine.slice().sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,5).map(e=>kbPublic(e,me)),
            ranking: Object.entries(rank).sort((a,b)=>b[1].n-a[1].n).slice(0,10).map(([author,v])=>({author,n:v.n,cites:v.cites})) });
        }
        if (p === '/api/kb/entries' && req.method === 'GET') {
          const mineOnly = u.searchParams.get('mine')==='1';
          const list = kb.entries.filter(e=>!e.deleted && (mineOnly ? e.author===me.username : kbCanSee(e,me)))
            .sort((a,b)=>b.updatedAt-a.updatedAt).map(e=>kbPublic(e,me));
          return json(res,200,{ ok:true, entries:list });
        }
        if (p === '/api/kb/index' && req.method === 'GET') {
          if(!hasPerm(me,'read')) return json(res,403,{error:'read_not_allowed',message:'未开通知识调取权限。'});
          const q = String(u.searchParams.get('q')||'').trim().toLowerCase();
          const tokens = q.split(/\s+/).filter(Boolean);
          const brand = String(u.searchParams.get('brand')||'');
          const category = String(u.searchParams.get('category')||'');
          const typeGroup = String(u.searchParams.get('typeGroup')||'');
          const region = String(u.searchParams.get('region')||'');
          const sensitivity = String(u.searchParams.get('sensitivity')||'');
          const source = String(u.searchParams.get('source')||'');
          const library = String(u.searchParams.get('library')||'');
          const sort = ['old','cites'].includes(u.searchParams.get('sort')) ? u.searchParams.get('sort') : 'new';
          const range = String(u.searchParams.get('range')||'all');
          const now = Date.now();
          const since = range==='7d' ? now-7*864e5 : range==='30d' ? now-30*864e5 : range==='90d' ? now-90*864e5
            : range==='year' ? new Date(new Date().getFullYear(),0,1).getTime() : 0;
          const inRange = (e)=> range==='stale' ? e.updatedAt < now-90*864e5 : e.updatedAt>=since;
          const visible = kb.entries.filter(e=>!kbDeletePending(e) && kbCanSee(e,me) && e.status==='approved');
          const scoredAll = visible.map(e=>({e,score:kbIndexScore(e,tokens)})).filter(x=>x.score>0);
          /* 多维筛选：每个维度的计数按「其余维度已选条件」计算，点选后计数不自相矛盾 */
          const matchDim = (e,except)=>{
            if(except!=='brand' && brand && e.brand!==brand) return false;
            if(except!=='category' && category && e.category!==category) return false;
            if(except!=='typeGroup' && typeGroup && kbTypeGroupOf(e.category)!==typeGroup) return false;
            if(except!=='region' && region && !kbEntryRegions(e).includes(region)) return false;
            if(except!=='sensitivity' && sensitivity && e.sensitivity!==sensitivity) return false;
            if(except!=='source' && source && kbSourceGroup(e)!==source) return false;
            if(except!=='library' && library && kbLibraryOf(e)!==library) return false;
            if(except!=='range' && !inRange(e)) return false;
            return true;
          };
          const countFor = (except,fn)=>{ const m={};
            scoredAll.forEach(({e})=>{ if(!matchDim(e,except)) return;
              const vals=fn(e); (Array.isArray(vals)?vals:[vals]).forEach(v=>{ m[v]=(m[v]||0)+1; }); });
            return m; };
          const brandCounts=countFor('brand',e=>e.brand||'all');
          const catCounts=countFor('category',e=>e.category);
          const typeCounts=countFor('typeGroup',e=>kbTypeGroupOf(e.category));
          const regionCounts=countFor('region',e=>kbEntryRegions(e));
          const sensCounts=countFor('sensitivity',e=>e.sensitivity||'internal');
          const sourceCounts=countFor('source',e=>kbSourceGroup(e));
          const libraryCounts=countFor('library',e=>kbLibraryOf(e));
          const rangeCounts={}; ['all','7d','30d','90d','year','stale'].forEach(r=>{
            const sv=r==='7d'?now-7*864e5:r==='30d'?now-30*864e5:r==='90d'?now-90*864e5
              :r==='year'?new Date(new Date().getFullYear(),0,1).getTime():0;
            rangeCounts[r]=scoredAll.filter(({e})=>matchDim(e,'range') &&
              (r==='stale' ? e.updatedAt<now-90*864e5 : e.updatedAt>=sv)).length; });
          const facets={
            shelf: KB_SHELF.map(g=>({id:g.id,label:g.label,
              total:g.brands.reduce((n,b)=>n+(brandCounts[b.id]||0),0),
              brands:g.brands.map(b=>({...b,total:brandCounts[b.id]||0}))})),
            types: [...KB_TYPE_GROUPS.map(g=>({id:g.id,label:g.label,total:typeCounts[g.id]||0,cats:g.cats})),
              ...(typeCounts.other?[{id:'other',label:'其他知识',total:typeCounts.other,cats:[]}]:[])],
            categories: KB_CATS.map(name=>({name,total:catCounts[name]||0,typeGroup:kbTypeGroupOf(name)})),
            regions: [...KB_REGIONS.map(([name])=>({name,total:regionCounts[name]||0})),
              {name:'未标注区域',total:regionCounts['未标注区域']||0}],
            sensitivities: Object.entries(KB_SENS_CN).map(([id,label])=>({id,label,total:sensCounts[id]||0})),
            sources: Object.entries(KB_SOURCE_CN).map(([id,label])=>({id,label,total:sourceCounts[id]||0})),
            libraries: KB_LIBRARIES.map(x=>({...x,total:libraryCounts[x.id]||0})),
            ranges: rangeCounts,
          };
          const scored = scoredAll.filter(({e})=>matchDim(e,''))
            .sort((a,b)=> sort==='cites' ? ((b.e.citeCount||0)-(a.e.citeCount||0) || b.e.updatedAt-a.e.updatedAt)
              : tokens.length ? (b.score-a.score || b.e.updatedAt-a.e.updatedAt)
              : (sort==='old' ? a.e.updatedAt-b.e.updatedAt : b.e.updatedAt-a.e.updatedAt));
          const hits = scored.slice(0,200).map(x=>kbIndexEntry(x.e,me));
          audit(`kb index q="${q.slice(0,40)}" brand=${brand} cat=${category} type=${typeGroup} region=${region} sens=${sensitivity} source=${source} range=${range} hits=${scored.length} by ${me.username}`);
          const tree={}; visible.forEach(e=>{ const b=e.brand||'all'; tree[b]=tree[b]||{total:0,cats:{}};
            tree[b].total++; tree[b].cats[e.category]=(tree[b].cats[e.category]||0)+1; });
          return json(res,200,{ ok:true, total:visible.length, hits:scored.length, entries:hits, facets,
            tree, brands:KB_SHELF.flatMap(g=>g.brands).map(b=>({id:b.id,label:b.label,total:brandCounts[b.id]||0,
              cats:KB_CATS.filter(c=>catCounts[c]).map(name=>({name,n:catCounts[name]}))})) });
        }
        if (p === '/api/kb/search' && req.method === 'GET') {
          if(!hasPerm(me,'read')) return json(res,403,{error:'read_not_allowed',message:'未开通知识调取权限。'});
          const q = String(u.searchParams.get('q')||'').trim().toLowerCase();
          const tokens = q.split(/\s+/).filter(Boolean);
          const hits = kb.entries.filter(e=>kbCanSee(e,me) && e.status==='approved')
            .filter(e=>{ const hay=(e.title+' '+e.category+' '+(e.tags||[]).join(' ')+' '+e.body).toLowerCase();
              return !tokens.length || tokens.every(t=>hay.includes(t)); })
            .sort((a,b)=>b.updatedAt-a.updatedAt).slice(0,50).map(e=>kbPublic(e,me));
          audit(`kb search "${q.slice(0,40)}" hits=${hits.length} by ${me.username}`);
          return json(res,200,{ ok:true, entries:hits });
        }
        if (p === '/api/kb/analyze' && req.method === 'POST') {
          const b = await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          const items=Array.isArray(b.items)?b.items.slice(0,10):[b];
          return json(res,200,{ ok:true, suggestions:items.map(it=>kbAuto(it.text||it.body||'', it.fileName||'', me)) });
        }
        if (p === '/api/kb/entries' && req.method === 'POST') {
          if(!hasPerm(me,'submit')) return json(res,403,{error:'submit_not_allowed',message:'未开通知识投喂权限。'});
          const b = await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          const items=Array.isArray(b.items)?b.items:[b];
          if(items.length>10) return json(res,400,{error:'too_many',message:'单次最多提交 10 个文件，请分批投喂。'});
          let totalBytes=0;
          for(const it of items){
            if(/\.(mp4|mov|avi|mkv|webm|wmv|flv|m4v)$/i.test(it.fileName||''))
              return json(res,400,{error:'video_not_allowed',message:'视频不收（空间有限），请截取关键画面成图片，或把要点写成文字投喂。'});
            if(it.fileData) totalBytes+=Math.floor(String(it.fileData).length*3/4);
          }
          if(totalBytes>50*1024*1024) return json(res,413,{error:'batch_too_big',message:'单次总容量上限 50MB，请分批或压缩图片后再传。'});
          const created=[], failed=[];
          for(const it of items){
            if(!String(it.body||'').trim() && !it.fileData){ failed.push({fileName:it.fileName||'',error:'empty'}); continue; }
            const r=kbCreateEntry(kb,it,me);
            if(r.error) failed.push({fileName:it.fileName||'',error:r.error,message:r.message||''});
            else { created.push(kbPublic(r.entry,me)); audit(`kb create ${r.entry.id} ${r.entry.brand}/${r.entry.category} by ${me.username}`); }
          }
          if(created.length) saveKb(kb);
          if(!created.length) return json(res,400,{error:'create_failed',message:'没有可提交的内容，请拖入文件或粘贴文字。',failed});
          return json(res,200,{ ok:true, entries:created, entry:created[0], failed });
        }

        const mPrev = p.match(/^\/api\/kb\/entries\/([a-f0-9]+)\/preview-file$/);
        if (mPrev && req.method==='GET') {
          const e = kb.entries.find(x=>x.id===mPrev[1] && !x.deleted);
          if(!e || !e.fileName) return json(res,404,{error:'not_found',message:'没有原件可预览。'});
          if(e.author!==me.username && !hasPerm(me,'review')) return json(res,403,{error:'forbidden',message:'原件仅作者本人和审核人员可预览。'});
          let fp = e.fileHash ? path.join(KB_FILES,e.fileHash) : '';
          if(!fp || !fs.existsSync(fp)){
            /* 存量条目未记 fileHash：按 contentHash(sha256) 扫描归档匹配 */
            try{ for(const fn of fs.readdirSync(KB_FILES)){ const cand=path.join(KB_FILES,fn);
              if(crypto.createHash('sha256').update(fs.readFileSync(cand)).digest('hex')===e.contentHash){ fp=cand; e.fileHash=fn; saveKb(kb); break; } } }catch(_){}
          }
          if(!fp || !fs.existsSync(fp)) return json(res,404,{error:'file_missing',message:'原件归档未找到，请让作者重新投喂。'});
          const ext=(e.fileName.split('.').pop()||'').toLowerCase();
          const mime={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',pdf:'application/pdf',txt:'text/plain; charset=utf-8',md:'text/plain; charset=utf-8',csv:'text/csv; charset=utf-8',json:'application/json',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',svg:'image/svg+xml',bmp:'image/bmp',ico:'image/x-icon',avif:'image/avif',tif:'image/tiff',tiff:'image/tiff',heic:'image/heic',heif:'image/heif',tsv:'text/plain; charset=utf-8',xml:'text/plain; charset=utf-8',yaml:'text/plain; charset=utf-8',yml:'text/plain; charset=utf-8',html:'text/plain; charset=utf-8',htm:'text/plain; charset=utf-8',css:'text/plain; charset=utf-8',js:'text/plain; charset=utf-8',ts:'text/plain; charset=utf-8',py:'text/plain; charset=utf-8',log:'text/plain; charset=utf-8',rtf:'application/rtf',odt:'application/vnd.oasis.opendocument.text',ods:'application/vnd.oasis.opendocument.spreadsheet',odp:'application/vnd.oasis.opendocument.presentation',epub:'application/epub+zip',zip:'application/zip',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',ogg:'audio/ogg',flac:'audio/flac',aac:'audio/aac'}[ext]||'application/octet-stream';
          audit(`kb preview-file ${e.id} by ${me.username}`);
          res.writeHead(200,{'Content-Type':mime,'Content-Disposition':'inline','X-Content-Type-Options':'nosniff','Content-Security-Policy':"sandbox",'Cache-Control':'no-store'});
          return res.end(fs.readFileSync(fp));
        }
        const mDirectDel = p.match(/^\/api\/kb\/entries\/([a-f0-9]+)\/direct-delete$/);
        if (mDirectDel && req.method==='POST') {
          if(!isKbSuperAdmin(me)) return json(res,403,{error:'forbidden',message:'直接删除仅超级管理员操作；普通管理员请提交删除申请。'});
          const e = kb.entries.find(x=>x.id===mDirectDel[1] && !x.deleted);
          if(!e) return json(res,404,{error:'not_found',message:'未找到该条目。'});
          let b={}; try{ b=await bodyJson()||{}; }catch(_){}
          const r=kbDirectDelete(e,me,b.note||b.reason||'');
          if(!r.ok) return json(res,409,{error:r.error,message:'直接删除失败。'});
          saveKb(kb);
          return json(res,200,{ok:true,directDeleted:true,entry:kbPublic(e,me),
            message:'已直接删除（软删留审计，审核队列诊断面板可恢复）。'});
        }
        const mId = p.match(/^\/api\/kb\/entries\/([a-f0-9]+)$/);
        if (mId && (req.method==='POST' || req.method==='DELETE')) {
          const e = kb.entries.find(x=>x.id===mId[1] && !x.deleted);
          if(!e) return json(res,404,{error:'not_found'});
          if(e.author!==me.username && !me.admin) return json(res,403,{error:'forbidden',message:'只能修改或删除自己上传的条目。'});
          if(req.method==='DELETE'){
            let b={}; try{ b=await bodyJson()||{}; }catch(_){}
            if(isKbSuperAdmin(me)){ const dr=kbDirectDelete(e,me,b.note||b.reason||''); saveKb(kb);
              return json(res,200,{ok:true,directDeleted:true,entry:kbPublic(e,me),
                message:'已直接删除（软删留审计，审核队列诊断面板可恢复）。'}); }
            const r=kbRequestDelete(e,me,e.author===me.username?'self':'admin',b.note||b.reason||'');
            if(!r.ok) return json(res,409,{error:r.error,message:r.message||'删除申请提交失败。'});
            saveKb(kb);
            return json(res,200,{ok:true,pendingApproval:true,entry:kbPublic(e,me),
              message:'删除申请已提交，条目已冻结；超级管理员批准后才彻底删除，驳回将恢复。'}); }
          if(kbDeletePending(e)) return json(res,409,{error:'delete_pending',message:'该条目已提交删除申请，等待超级管理员审批，暂不能修改。'});
          const b=await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          if(b.title!==undefined) e.title=String(b.title).trim().slice(0,200);
          if(b.body!==undefined) e.body=String(b.body).trim().slice(0,200000);
          if(b.brand!==undefined && KB_BRANDS.includes(b.brand)) e.brand=b.brand;
          if(b.category!==undefined && KB_CATS.includes(b.category)) e.category=b.category;
          if(b.sensitivity!==undefined && ['public','internal','secret'].includes(b.sensitivity)) e.sensitivity=b.sensitivity;
          if(!e.title||!e.body) return json(res,400,{error:'missing_fields'});
          e.status='pending'; e.reviewNote=''; e.autoApproved=false; e.reviewMode=''; e.updatedAt=Date.now();
          const auto=kbApplyAutoApprove(kb,e,'update:'+me.username); saveKb(kb);
          audit(`kb update ${e.id} by ${me.username} auto=${auto.ok?'approved':auto.reason}`);
          return json(res,200,{ ok:true, entry:kbPublic(e,me) });
        }
        if (p === '/api/kb/review' && req.method === 'POST') {
          if(!hasPerm(me,'review')) return json(res,403,{error:'forbidden',message:'审核需管理员勾选「审核」权限。'});
          const b=await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          /* 批量审核（Eric 20261228）：ids 数组或单个 id；动作 approve 通过 / reject 退回修改 / delete 不通过删除。
           * 退回=作者可见意见可改重提；不通过删除=明显不合格直接移除（软删留审计）。重要档批量通过须 confirmHigh 二次确认。 */
          const ids=(Array.isArray(b.ids)&&b.ids.length?b.ids:[b.id]).filter(Boolean).slice(0,100);
          if(!ids.length) return json(res,400,{error:'no_ids'});
          if(!['approve','reject','delete'].includes(b.action)) return json(res,400,{error:'bad_action'});
          const targets=ids.map(id=>kb.entries.find(x=>x.id===id && !x.deleted)).filter(Boolean);
          if(b.action==='approve' && !b.confirmHigh){
            const high=targets.filter(e=>kbRiskAssess(e).level==='high');
            if(high.length) return json(res,409,{error:'high_risk_confirm',message:'含重要需关注条目，请确认已核对。',high:high.map(e=>({id:e.id,title:e.title,reasons:kbRiskAssess(e).reasons.map(r=>r.tag)}))});
          }
          const results=[];
          for(const id of ids){
            const e=kb.entries.find(x=>x.id===id && !x.deleted);
            if(!e){ results.push({id,ok:false,error:'not_found'}); continue; }
            if(kbDeletePending(e) && b.action!=='delete'){ results.push({id,ok:false,error:'delete_pending',message:'已提交删除申请，等待超级管理员审批'}); continue; }
            const selfReview=e.author===me.username;
            if(selfReview && me.username!=='eric'){ results.push({id,ok:false,error:'self_review',message:'不能审核自己提交的条目'}); continue; }
            if(b.action==='approve'){ e.status='approved'; e.reviewNote=''; }
            else if(b.action==='reject'){ e.status='rejected'; e.reviewNote=String(b.note||'请修改后重提').slice(0,300); }
            else if(isKbSuperAdmin(me)){ kbDirectDelete(e,me,b.note||'不通过，超级管理员直接删除'); e.status='rejected'; }
            else { const dr=kbRequestDelete(e,me,'review',b.note||'不通过，申请删除');
              if(!dr.ok){ results.push({id,ok:false,error:dr.error,message:dr.message||'删除申请失败'}); continue; }
              e.reviewNote='不通过删除申请待超级管理员审批。'; }
            e.reviewedBy=me.username; e.selfReview=selfReview; e.reviewedAt=Date.now(); e.updatedAt=Date.now();
            e.reviewMode='manual'; e.autoApproved=false;
            e.reviewHistory=Array.isArray(e.reviewHistory)?e.reviewHistory:[];
            e.reviewHistory.push({action:b.action,by:me.username,mode:'manual',note:e.reviewNote||'',at:e.reviewedAt});
            audit(`kb review ${e.id} ${b.action} by ${me.username}${selfReview?' [self-review eric]':''}`);
            results.push({id,ok:true,entry:kbPublic(e,me)});
          }
          saveKb(kb);
          const okN=results.filter(r=>r.ok).length;
          if(!okN) return json(res,403,{error:'all_failed',results});
          return json(res,200,{ ok:true, done:okN, failed:results.length-okN, results, entry:results.find(r=>r.ok).entry });
        }
        if (p === '/api/kb/review/auto-approve' && req.method === 'POST') {
          if(!hasPerm(me,'review')) return json(res,403,{error:'forbidden',message:'审核需管理员勾选「审核」权限。'});
          const done=[],skipped=[];
          for(const e of kb.entries.filter(x=>!x.deleted&&!kbDeletePending(x)&&x.status==='pending')){
            const r=kbApplyAutoApprove(kb,e,'reviewer-sweep:'+me.username);
            if(r.ok)done.push({id:e.id,title:e.title,author:e.author});
            else skipped.push({id:e.id,title:e.title,reason:r.reason});
          }
          if(done.length)saveKb(kb);
          audit(`kb auto-approve sweep done=${done.length} skipped=${skipped.length} by ${me.username}`);
          return json(res,200,{ok:true,done:done.length,entries:done,skipped:skipped.length,
            message:`无风险自动通过 ${done.length} 条；其余 ${skipped.length} 条因风险/机密/重复/output/问答候选等留人工审核。`});
        }
        if (p === '/api/kb/review/rollback-auto' && req.method === 'POST') {
          if(!hasPerm(me,'review')) return json(res,403,{error:'forbidden',message:'审核需管理员勾选「审核」权限。'});
          const b=await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          const ids=Array.isArray(b.ids)?b.ids.slice(0,100):null;
          const targets=kb.entries.filter(e=>!e.deleted&&!kbDeletePending(e)&&e.status==='approved'&&e.autoApproved&&(!ids||ids.includes(e.id)));
          for(const e of targets){ e.status='pending'; e.autoApproved=false; e.reviewMode='rolled-back';
            e.reviewNote='自动通过已回滚待审，请审核人核对。'; e.updatedAt=Date.now();
            e.reviewHistory=Array.isArray(e.reviewHistory)?e.reviewHistory:[];
            e.reviewHistory.push({action:'rollback-auto',by:me.username,mode:'manual',at:Date.now()});
            audit(`kb auto-approve rollback ${e.id} by ${me.username}`); }
          if(targets.length)saveKb(kb);
          return json(res,200,{ok:true,done:targets.length,entries:targets.map(e=>({id:e.id,title:e.title,author:e.author})),
            message:`已回滚 ${targets.length} 条自动通过条目到待审核。`});
        }
        if (p === '/api/kb/diagnostics' && req.method === 'GET') {
          if(!me.admin) return json(res,403,{error:'forbidden',message:'知识诊断仅管理员查看。'});
          const meta=e=>({id:e.id,title:e.title,author:e.author,status:e.status,deleted:!!e.deleted,deletedBy:e.deletedBy||'',deletedAt:e.deletedAt||null,deleteMode:e.deleteMode||'',reviewedBy:e.reviewedBy||'',reviewedAt:e.reviewedAt||null,createdAt:e.createdAt,updatedAt:e.updatedAt,brand:e.brand,category:e.category,sensitivity:e.sensitivity,source:e.source||''});
          const byAuthor={};
          for(const e of kb.entries){ const r=byAuthor[e.author]=byAuthor[e.author]||{author:e.author,total:0,approved:0,pending:0,rejected:0,deleted:0};
            r.total++; if(e.deleted)r.deleted++; else if(r[e.status]!==undefined)r[e.status]++; }
          let auditLines=[];
          try{ auditLines=fs.readFileSync(path.join(DATA,'audit.log'),'utf8').split(/\n/).filter(x=>/\bkb\b|wangbin/.test(x)).slice(-200); }catch(_){}
          return json(res,200,{ok:true,total:kb.entries.length,byAuthor:Object.values(byAuthor),
            deletedEntries:kb.entries.filter(e=>e.deleted).map(meta),
            deleteRequests:kb.entries.filter(e=>kbDeletePending(e)).map(e=>({...meta(e),deleteRequest:e.deleteRequest})),
            canApproveDelete:isKbSuperAdmin(me),
            wangbinEntries:kb.entries.filter(e=>e.author==='wangbin').map(meta),auditLines});
        }
        if (p === '/api/kb/diagnostics/restore' && req.method === 'POST') {
          if(!me.admin) return json(res,403,{error:'forbidden',message:'恢复仅管理员操作。'});
          const b=await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          const e=kb.entries.find(x=>x.id===String(b.id||'')&&x.deleted);
          if(!e) return json(res,404,{error:'not_found',message:'未找到已删除条目。'});
          e.deleted=false; e.status='pending'; e.reviewMode='restored-manual'; e.autoApproved=false; e.reviewNote='管理员已恢复，待重新审核。'; e.updatedAt=Date.now(); e.autoGate={ok:false,reason:'restored_manual',label:KB_AUTO_GATE_LABELS.restored_manual,trigger:'restore:'+me.username,checkedAt:Date.now()};
          if(e.deleteRequest) e.deleteRequest={...e.deleteRequest,status:'restored',restoredBy:me.username,restoredAt:Date.now()};
          e.reviewHistory=Array.isArray(e.reviewHistory)?e.reviewHistory:[];
          e.reviewHistory.push({action:'restore',by:me.username,mode:'manual',at:Date.now()});
          saveKb(kb); audit(`kb restore ${e.id} by ${me.username}`);
          return json(res,200,{ok:true,entry:kbPublic(e,me),message:'已恢复到待审核。'});
        }
        if (p === '/api/kb/delete-requests/decide' && req.method === 'POST') {
          if(!isKbSuperAdmin(me)) return json(res,403,{error:'forbidden',message:'删除审批仅超级管理员操作。'});
          const b=await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          const ids=(Array.isArray(b.ids)&&b.ids.length?b.ids:[b.id]).filter(Boolean).slice(0,100);
          if(!ids.length || !['approve','reject'].includes(b.action)) return json(res,400,{error:'bad_action'});
          const results=[];
          for(const id of ids){
            const e=kb.entries.find(x=>x.id===String(id));
            if(!e||!kbDeletePending(e)){ results.push({id,ok:false,error:'no_delete_request'}); continue; }
            const r=b.action==='approve'?kbApproveDelete(e,me):kbRejectDelete(e,me,b.note||'');
            results.push({id,ok:r.ok,error:r.error||undefined,entry:r.ok?kbPublic(e,me):undefined});
          }
          if(results.some(r=>r.ok)) saveKb(kb);
          const done=results.filter(r=>r.ok).length;
          if(!done) return json(res,409,{error:'all_failed',results,message:'没有可审批的删除申请。'});
          return json(res,200,{ok:true,done,failed:results.length-done,results,
            message:b.action==='approve'?`已批准删除 ${done} 条（软删留审计，可恢复）。`:`已驳回删除申请 ${done} 条，条目已恢复原状态。`});
        }
        if (p === '/api/kb/queue' && req.method === 'GET') {
          if(!hasPerm(me,'review')) return json(res,403,{error:'forbidden'});
          let autoSwept=0;
          for(const e of kb.entries.filter(x=>!x.deleted&&!kbDeletePending(x)&&x.status==='pending')){
            const gate=kbAutoApproveEligible(kb,e);
            if(gate.ok){ const r=kbApplyAutoApprove(kb,e,'queue-sweep'); if(r.ok)autoSwept++; }
            else e.autoGate={ok:false,reason:gate.reason,label:gate.label,trigger:'queue-check',checkedAt:Date.now()};
          }
          if(autoSwept){ saveKb(kb); audit(`kb auto-approve queue-sweep done=${autoSwept} by ${me.username}`); }
          const pend=kb.entries.filter(e=>!e.deleted&&!kbDeletePending(e)&&e.status==='pending').map(e=>{ const p=kbPublic(e,me); p.dupHints=kbDupHints(e,kb); p.autoGate=e.autoGate||kbAutoApproveEligible(kb,e); return p; });
          const rank={high:0,low:1,none:2};
          pend.sort((a,b)=>(rank[a.risk.level]-rank[b.risk.level])||(a.createdAt-b.createdAt));
          const riskCounts={high:0,low:0,none:0}; pend.forEach(e=>riskCounts[e.risk.level]++);
          const autoEligible=kb.entries.filter(e=>!e.deleted&&!kbDeletePending(e)&&e.status==='pending'&&kbAutoApproveEligible(kb,e).ok).length;
          const autoApproved=kb.entries.filter(e=>!e.deleted&&!kbDeletePending(e)&&e.status==='approved'&&e.autoApproved).length;
          return json(res,200,{ ok:true, entries:pend, riskCounts, autoEligible, autoApproved, autoSwept });
        }

        if (p === '/api/kb/qa' && req.method === 'GET') {
          if(!hasPerm(me,'review') && !me.admin) return json(res,403,{error:'forbidden',message:'问答沉淀仅审核/管理员查看。'});
          const gaps=(kb.gaps||[]).filter(g=>g.status==='open').sort((a,b)=>b.count-a.count||b.lastAt-a.lastAt)
            .map(g=>({...g,brandLabel:KB_BRAND_CN[g.brand]||g.brand,userCount:(g.users||[]).length,assigneeName:g.assignee?((loadUsers()[g.assignee]||{}).name||g.assignee):''}));
          const candidates=kb.entries.filter(e=>!e.deleted&&!kbDeletePending(e)&&e.status==='pending'&&String(e.source||'').startsWith('qa-'))
            .map(e=>{const x=kbPublic(e,me);x.dupHints=kbDupHints(e,kb);return x;});
          const approvedQa=kb.entries.filter(e=>!e.deleted&&!kbDeletePending(e)&&e.status==='approved'&&String(e.source||'').startsWith('qa-')).length;
          return json(res,200,{ok:true,gaps,candidates,weekly:kbQaWeekly(kb,me),stats:{openGaps:gaps.length,gapAsks:gaps.reduce((n,g)=>n+g.count,0),pendingCandidates:candidates.length,approvedQa}});
        }
        if (p === '/api/kb/qa/gap' && req.method === 'POST') {
          if(!hasPerm(me,'review') && !me.admin) return json(res,403,{error:'forbidden'});
          const b=await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          const g=(kb.gaps||[]).find(x=>x.id===String(b.id||''));
          if(!g) return json(res,404,{error:'not_found'});
          if(b.assignee!==undefined){
            const assignee=String(b.assignee||'').trim().toLowerCase(); const users=loadUsers();
            if(assignee&&(!users[assignee]||users[assignee].disabled||isLegacyUser(assignee)))
              return json(res,400,{error:'unknown_assignee',message:'派单账号不存在，请填员工姓名拼音。'});
            g.assignee=assignee; g.assignedAt=assignee?Date.now():0; g.assignedBy=me.username;
            if(assignee&&g.status!=='open')g.status='open';
          }
          if(b.status!==undefined){
            if(!['resolved','dismissed','open'].includes(b.status)) return json(res,400,{error:'bad_status'});
            g.status=b.status;
          }
          g.updatedAt=Date.now(); g.handledBy=me.username; saveKb(kb);
          audit(`kb-qa gap ${g.id} ${g.status} assignee=${g.assignee||'-'} by ${me.username}`);
          return json(res,200,{ok:true,gap:g});
        }

        if (p === '/api/kb/job-profiles' && req.method === 'GET') {
          if(!me.admin) return json(res,403,{error:'forbidden',message:'岗位映射仅管理员维护。'});
          return json(res,200,{ok:true,profiles:loadKbJobProfiles().profiles});
        }
        if (p === '/api/kb/job-profiles' && req.method === 'POST') {
          if(!me.admin) return json(res,403,{error:'forbidden',message:'岗位映射仅管理员维护。'});
          const b=await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          const username=String(b.username||'').trim();
          if(!loadUsers()[username]) return json(res,400,{error:'unknown_user',message:'员工账号不存在。'});
          const store=loadKbJobProfiles();
          if(b.enabled===false || b.remove){ delete store.profiles[username]; saveKbJobProfiles(store);
            audit(`kb job-profile remove ${username} by ${me.username}`); return json(res,200,{ok:true,removed:username}); }
          if(b.brand && !KB_BRANDS.includes(b.brand)) return json(res,400,{error:'bad_brand'});
          if(b.category && !KB_CATS.includes(b.category)) return json(res,400,{error:'bad_category'});
          store.profiles[username]={ jobTitle:String(b.jobTitle||'').slice(0,60),
            brand:b.brand||'', category:b.category||'',
            tags:(Array.isArray(b.tags)?b.tags:[]).slice(0,10).map(x=>String(x).slice(0,30)),
            enabled:true, updatedBy:me.username, updatedAt:Date.now() };
          saveKbJobProfiles(store);
          audit(`kb job-profile set ${username} ${store.profiles[username].jobTitle} ${b.brand||''}/${b.category||''} by ${me.username}`);
          return json(res,200,{ok:true,username,profile:store.profiles[username]});
        }
        /* 名单导入+批量令牌（Eric 20261228 确认33人）：管理员一键导入权限/岗位映射，
         * 缺失账号自动建（初始哈希复用种子、首登强制改密）；已有账号只更新范围/权限/元数据，不动口令。
         * 批量令牌一人一枚、明文仅响应一次，管理员导出分发清单逐人私发，不经聊天。 */
        if (p === '/api/kb/roster/status' && req.method === 'GET') {
          if(!me.admin) return json(res,403,{error:'forbidden',message:'名单核对仅管理员。'});
          const users=loadUsers(); const store=loadKbTokens(); const now=Date.now();
          const people=KB_ROSTER_33.map(r=>{ const rec=users[r[1]];
            const activeTokens=store.tokens.filter(t=>!t.disabled&&(!t.expiresAt||t.expiresAt>now)&&(t.users||[]).includes(r[1])).length;
            return {name:r[0],username:r[1],dept:r[2],role:r[3],exists:!!rec,disabled:!!(rec&&rec.disabled),
              mustChange:!!(rec&&rec.mustChange),permissions:rec?permissionsOf(rec):[],activeTokens}; });
          return json(res,200,{ok:true,total:people.length,exists:people.filter(x=>x.exists&&!x.disabled).length,
            missing:people.filter(x=>!x.exists||x.disabled).map(x=>x.username),
            withToken:people.filter(x=>x.activeTokens>0).length,people});
        }
        if (p === '/api/kb/roster/import' && req.method === 'POST') {
          if(!me.admin) return json(res,403,{error:'forbidden',message:'名单导入仅管理员。'});
          const b=await bodyJson(); if(!b||!Array.isArray(b.rows)||!b.rows.length) return json(res,400,{error:'no_rows'});
          if(b.rows.length>80) return json(res,400,{error:'too_many'});
          const users=loadUsers(); const jobs=loadKbJobProfiles();
          const results=[]; let created=0, updated=0;
          for(const row of b.rows){
            const username=String(row.username||'').trim().toLowerCase();
            const name=String(row.name||'').trim().slice(0,40);
            const scopes=Array.isArray(row.scopes)?row.scopes:[];
            const rawPerms=Array.isArray(row.permissions)?row.permissions:[]; const perms=normalizePermissions(rawPerms);
            if(!username||!name||!validScopes(scopes)||!validPermissions(rawPerms)){ results.push({username,name,ok:false,error:'bad_row'}); continue; }
            if(username==='eric'){ results.push({username,name,ok:false,error:'protected'}); continue; }
            let rec=users[username];
            if(!rec){
              if(scopes.includes('*')){ results.push({username,name,ok:false,error:'super_reserved'}); continue; }
              rec=users[username]={ salt:SEED_USERS['01'].salt, hash:SEED_USERS['01'].hash,
                scopes:[...new Set(scopes)], mustChange:true, disabled:false, ver:1,
                name, dept:String(row.dept||'').slice(0,40), role:String(row.role||'').slice(0,40),
                email:username.includes('@')?username:username+'@4strip.com',
                permissions:perms };
              created++;
            } else {
              if(!(rec.scopes||[]).includes('*')) rec.scopes=[...new Set(scopes)];
              rec.permissions=perms;
              if(name) rec.name=name;
              if(row.dept) rec.dept=String(row.dept).slice(0,40);
              if(row.role) rec.role=String(row.role).slice(0,40);
              if(!rec.email && !/^\d+$/.test(username)) rec.email=username+'@4strip.com';
              rec.ver=(rec.ver||1)+1; updated++;
            }
            jobs.profiles[username]={ jobTitle:String(row.jobTitle||row.role||'').slice(0,60),
              brand:KB_BRANDS.includes(row.brand)?row.brand:'', category:KB_CATS.includes(row.category)?row.category:'',
              tags:(Array.isArray(row.tags)?row.tags:[]).slice(0,10).map(x=>String(x).slice(0,30)),
              name, enabled:true, updatedBy:me.username, updatedAt:Date.now() };
            results.push({username,name,ok:true});
          }
          saveUsers(users); saveKbJobProfiles(jobs);
          const okN=results.filter(r=>r.ok).length;
          audit(`kb roster import ok=${okN} created=${created} updated=${updated} by ${me.username}`);
          return json(res,200,{ok:true,total:b.rows.length,done:okN,created,updated,results});
        }
        if (p === '/api/kb/tokens/batch' && req.method === 'POST') {
          if(!me.admin) return json(res,403,{error:'forbidden',message:'批量令牌仅管理员。'});
          const b=await bodyJson(); if(!b||!Array.isArray(b.people)||!b.people.length) return json(res,400,{error:'no_people'});
          if(b.people.length>80) return json(res,400,{error:'too_many'});
          const users=loadUsers(); const store=loadKbTokens();
          const days=Math.min(365,Number(b.days)||90);
          const out=[];
          for(const person of b.people){
            const username=String(person.username||'').trim().toLowerCase();
            const name=String(person.name||username).trim().slice(0,40);
            const rec=users[username];
            if(!rec||rec.disabled){ out.push({username,name,ok:false,error:'unknown_user',message:'账号 '+username+' 尚未建号或已停用，未生成令牌。请先点上方「① 导入权限与岗位」补齐账号，再生成。'}); continue; }
            /* 全体双向 read+submit；poster 仅名单内 26 人（+eric），服务端按账号勾选判定，不靠前端。 */
            const scopes=tokenScopesForUsers([username],users,true);
            const tokenName='WorkBuddy-'+name;
            const dup=store.tokens.some(t=>!t.disabled&&t.name===tokenName&&(!t.expiresAt||t.expiresAt>Date.now()));
            /* 单人重新生成（Eric 20261228）：regenerate=true 时先吊销该人旧令牌再发新，旧的立即失效；
             * 只吊销单人绑定令牌，不误伤多人共用令牌。不带此标记时行为不变（已有则跳过）。 */
            let revoked=0;
            if(b.regenerate){
              for(const t of store.tokens){
                if(!t.disabled&&(!t.expiresAt||t.expiresAt>Date.now())&&
                   (t.name===tokenName||((t.users||[]).length===1&&t.users[0]===username))){
                  t.disabled=true; revoked++;
                }
              }
            } else if(dup&&!b.force){ out.push({username,name,ok:false,error:'already_issued',message:'已有有效令牌，未重复生成（如需换新，点该行「重新生成」，旧令牌将立即失效）'}); continue; }
            const plain='kbk_'+crypto.randomBytes(24).toString('base64url');
            const trec={id:crypto.randomBytes(6).toString('hex'),name:tokenName,users:[username],scopes,
              hash:kbTokenHash(plain),disabled:false,createdAt:Date.now(),expiresAt:Date.now()+days*864e5,createdBy:me.username,autoRenew:true,renewCount:0,lastUsedAt:null,lastRenewedAt:null};
            store.tokens.push(trec);
            out.push({username,name,ok:true,token:plain,scopes,expiresAt:trec.expiresAt,revoked,regenerated:!!b.regenerate});
          }
          saveKbTokens(store);
          const okN=out.filter(x=>x.ok).length;
          audit(`kb tokens batch ok=${okN}/${b.people.length} days=${days} regenerate=${!!b.regenerate} revoked=${out.reduce((a,x)=>a+(x.revoked||0),0)} by ${me.username}`);
          return json(res,200,{ok:true,done:okN,failed:out.length-okN,people:out,
            note:'明文仅此一次显示，请导出分发清单逐人私发，不要发聊天/群。'});
        }
        if (p === '/api/kb/tokens' && req.method === 'GET') {
          if(!me.admin) return json(res,403,{error:'forbidden'});
          const store=loadKbTokens(); return json(res,200,{ok:true,audit:kbTokenScopeAudit(store),tokens:store.tokens.map(t=>({id:t.id,name:t.name,users:t.users,scopes:t.scopes||['read','submit'],disabled:!!t.disabled,createdAt:t.createdAt,expiresAt:t.expiresAt||null,autoRenew:kbTokenAutoRenewEligible(t),maxExpiresAt:kbTokenMaxExpiresAt(t),lastUsedAt:t.lastUsedAt||null,lastRenewedAt:t.lastRenewedAt||null,renewCount:t.renewCount||0,revokedReason:t.revokedReason||null}))});
        }
        if (p === '/api/kb/tokens' && req.method === 'POST') {
          if(!me.admin) return json(res,403,{error:'forbidden',message:'令牌签发仅管理员。'});
          const b=await bodyJson(); if(!b) return json(res,400,{error:'bad_json'});
          const users=Array.isArray(b.users)?b.users.map(x=>String(x).trim()).filter(Boolean):[];
          if(!users.length) return json(res,400,{error:'no_users',message:'必须绑定至少一名员工账号（身份映射）。'});
          const all=loadUsers(); const bad=users.filter(x=>!all[x]);
          if(bad.length) return json(res,400,{error:'unknown_users',users:bad});
          /* 签发默认全体双向 read+submit，不接受只读签发；poster 勾选后仍须绑定账号全在 26 人名单内。 */
          const posterRequested=Array.isArray(b.scopes)&&b.scopes.includes('poster');
          const scopes=tokenScopesForUsers(users,all,posterRequested);
          const posterDenied=posterRequested&&!scopes.includes('poster')?users.filter(u=>!tokenPosterEligible(u,all[u])):[];
          const plain='kbk_'+crypto.randomBytes(24).toString('base64url');
          const rec={id:crypto.randomBytes(6).toString('hex'),name:String(b.name||'未命名工具').slice(0,60),
            users,scopes,hash:kbTokenHash(plain),disabled:false,createdAt:Date.now(),
            expiresAt:b.days?Date.now()+Math.min(365,Number(b.days)||90)*864e5:null,createdBy:me.username,autoRenew:users.length===1,renewCount:0,lastUsedAt:null,lastRenewedAt:null};
          const store=loadKbTokens(); store.tokens.push(rec); saveKbTokens(store);
          audit(`kb token create ${rec.id} users=${users.join(',')} scopes=${scopes.join(',')} by ${me.username}`);
          return json(res,200,{ok:true,id:rec.id,token:plain,scopes,posterDenied,note:(posterDenied.length?'已签发调取+投喂双向令牌；'+posterDenied.join('、')+' 不在海报名单（26人）内，未给 poster。':'已签发调取+投喂双向令牌'+(scopes.includes('poster')?'，含海报发布（名单内）':'')+'。')+'明文仅此一次显示，请经安全方式交付，不要发聊天/群。'});
        }
        const mTok=p.match(/^\/api\/kb\/tokens\/([a-f0-9]+)\/revoke$/);
        if (mTok && req.method==='POST') {
          if(!me.admin) return json(res,403,{error:'forbidden'});
          const store=loadKbTokens(); const rec=store.tokens.find(t=>t.id===mTok[1]);
          if(!rec) return json(res,404,{error:'not_found'});
          rec.disabled=true; saveKbTokens(store);
          audit(`kb token revoke ${rec.id} by ${me.username}`);
          return json(res,200,{ok:true});
        }
        return json(res,404,{error:'no_route'});
      }


      /* 海报待发布队列审核（管理员）：WorkBuddy 提交的海报也可在此批准/退回 */
      if (p === '/api/poster/queue' && req.method === 'GET') {
        if (!me.admin) return json(res,403,{error:'forbidden'});
        return json(res,200,{ok:true,items:loadPosterQueue().items.filter(x=>x.status==='pending').map(posterQueuePublic)});
      }
      const mPQ = p.match(/^\/api\/poster\/queue\/([a-f0-9]+)\/review$/);
      if (mPQ && req.method === 'POST') {
        if (!me.admin) return json(res,403,{error:'forbidden',message:'海报队列审核仅管理员。'});
        let body={}; try{ body=JSON.parse(await readBody(req)); }catch(_){ return json(res,400,{error:'bad_json'}); }
        const q=loadPosterQueue(); const it=q.items.find(x=>x.id===mPQ[1]);
        if(!it||it.status!=='pending') return json(res,404,{error:'not_pending'});
        if(body.action==='reject'){ it.status='rejected'; it.note=String(body.note||'管理员退回').slice(0,200);
          try{fs.unlinkSync(path.join(POSTER_QUEUE_DIR,it.file));}catch(_){}
          savePosterQueue(q); audit(`poster queue reject ${it.id} by ${me.username}`); return json(res,200,{ok:true,item:posterQueuePublic(it)}); }
        if(body.action!=='approve') return json(res,400,{error:'bad_action'});
        const r=publishPosterItem(it,me.username);
        if(r.error) return json(res,409,{ok:false,...r});
        savePosterQueue(q); audit(`poster queue approve ${it.id} by ${me.username}`);
        return json(res,200,{ok:true,item:posterQueuePublic(it)});
      }
      if (p === '/api/state') {
        return json(res, 200, {
          content: loadContent(),
          backups: me.admin ? fs.readdirSync(BACKUPS).filter(f => f.endsWith('.json')).sort().reverse().slice(0, 20) : [],
          preview: PREVIEW_URL, siteDir: SITE_DIR,
          me: { username: me.username, name: me.name, dept: me.dept, role: me.role, email: me.email, scopes: me.scopes, permissions: me.permissions, admin: me.admin, site: me.site, superAdmin: !!me.superAdmin, mustChange: me.mustChange }
        });
      }
      if (p === '/api/save' && req.method === 'POST') {
        let body;
        try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { error: 'bad_json' }); }
        const c = body && body.content;
        if (!c || typeof c !== 'object' || !c.brand || !Array.isArray(c.news)) return json(res, 400, { error: 'invalid_content' });
        /* site=网站管理可全站保存（同管理员内容保存，但无账号/备份恢复权）；
         * 品牌/分区 scope 走局部合并；kb-only（仅通用管理）保存海报/内容一律拒绝。 */
        const canSite = me.admin || me.scopes.includes('site');
        const contentScopes = me.scopes.filter(x => BRANDS.includes(x) || x.startsWith('tongye:'));
        if (!canSite && !contentScopes.length) return json(res, 403, { error: 'no_scope' });
        const metaBefore = readMeta(); const hashNow = contentJsHash();
        const staleBase = !!(metaBefore && hashNow && metaBefore.baseHash && metaBefore.baseHash !== hashNow);
        let finalContent = canSite ? c : mergeScopedSave(loadContent(), c, me);
        let rebased = false;
        if (staleBase) {
          // 页面打开后 content.js 已更新：以新版为底合并，防旧快照回滚前台新图/新海报
          try {
            const freshBase = contentFromJs();
            finalContent = canSite ? unionBasePosters(overlayAdminData(freshBase, c, null), freshBase)
              : unionBasePosters(finalContent, freshBase);
            rebased = true; audit(`save rebased stale-base by ${me.username}`);
          } catch (_) {}
        }
        const over = posterLimitError(finalContent, me);
        if (over) {
          audit(`save rejected poster_limit ${over.brand}/${over.section}=${over.count} by ${me.username} ${ip}`);
          return json(res, 400, { error: 'poster_limit_exceeded', ...over,
            message: `「${({featured:'本季首推',xinan:'西南主推',chuanyu:'川渝主推',beifang:'北方主推',huanan:'华南主推',qinglv:'四季轻旅',qita:'其它主推'})[over.section]||over.section}」板块已有 ${over.count} 张海报，超过上限 ${over.limit} 张。请先删除旧海报，或编辑现有海报更换图片/标题，再新增。` });
        }
        saveContent(finalContent);
        audit(canSite ? `save by ${me.username}${me.admin ? '' : ' (site)'}` : `scoped save by ${me.username} scopes=${me.scopes.join(',')}`);
        return json(res, 200, { ok: true, savedAt: new Date().toISOString(), rebased });
      }
      if (p === '/api/upload' && req.method === 'POST') {
        if (!me.admin && !me.scopes.includes('site') && !me.scopes.some(x => BRANDS.includes(x) || x.startsWith('tongye:')))
          return json(res, 403, { error: 'no_scope' }); /* kb-only 不能上传海报图 */
        let body;
        try { body = JSON.parse(await readBody(req)); } catch (_) { return json(res, 400, { error: 'bad_json' }); }
        const m = /^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(body.data || '');
        if (!m) return json(res, 400, { error: 'bad_image' });
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        const buf = Buffer.from(m[2], 'base64');
        if (buf.length > 12 * 1024 * 1024) return json(res, 413, { error: 'too_big' });
        const dir = path.join(SITE_DIR, 'img', 'uploads');
        fs.mkdirSync(dir, { recursive: true });
        const name = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10) + '.' + ext;
        fs.writeFileSync(path.join(dir, name), buf);
        audit(`upload ${name} ${buf.length}B by ${me.username}`);
        return json(res, 200, { ok: true, url: 'img/uploads/' + name });
      }
      if (p === '/api/restore' && req.method === 'POST') {
        if (!me.admin) return json(res, 403, { error: 'forbidden' });
        let body = {};
        try { body = JSON.parse(await readBody(req)); } catch (_) {}
        if (!/^content-[\w.:-]+\.json$/.test(body.file || '')) return json(res, 400, { error: 'bad_name' });
        const src = path.join(BACKUPS, body.file);
        if (!fs.existsSync(src)) return json(res, 404, { error: 'not_found' });
        const c = JSON.parse(fs.readFileSync(src, 'utf8'));
        backup('pre-restore');
        // 恢复也以当前 content.js 为底合并海报/负责人，不整站回滚前台新内容
        let merged = c;
        try { merged = overlayAdminData(contentFromJs(), c, null); } catch (_) {}
        saveContent(merged);
        audit(`restore ${body.file} (rebased)`);
        return json(res, 200, { ok: true, content: merged });
      }
      return json(res, 404, { error: 'no_route' });
    }

    /* --- 静态 --- */
    if (p === '/' || p === '/index.html') return serveFile(res, path.join(ROOT, 'public', 'index.html'));
    if (p.startsWith('/site/')) {
      const f = safeJoin(SITE_DIR, decodeURIComponent(p.slice(6)));
      if (!f) { res.writeHead(400); return res.end('bad path'); }
      return serveFile(res, f, p.includes('/uploads/') ? 'public, max-age=86400' : 'no-store');
    }
    const f2 = safeJoin(path.join(ROOT, 'public'), decodeURIComponent(p));
    if (f2 && fs.existsSync(f2) && fs.statSync(f2).isFile()) return serveFile(res, f2);
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('not found');
  } catch (e) {
    console.error('[err]', e && e.message);
    if (!res.headersSent) json(res, 500, { error: 'server_error' });
  }
});

/* ---------- CLI ---------- */
function askHidden(q) {
  return new Promise((resolve) => {
    process.stdout.write(q);
    const stdin = process.stdin;
    const wasRaw = stdin.isRaw;
    stdin.setRawMode && stdin.setRawMode(true); stdin.resume(); stdin.setEncoding('utf8');
    let buf = '';
    const onData = (ch) => {
      if (ch === '\n' || ch === '\r') { stdin.setRawMode && stdin.setRawMode(wasRaw || false); stdin.pause(); stdin.removeListener('data', onData); process.stdout.write('\n'); resolve(buf); }
      else if (ch === '\u0003') { process.exit(1); }
      else if (ch === '\u007f') { if (buf) { buf = buf.slice(0, -1); } }
      else buf += ch;
    };
    stdin.on('data', onData);
  });
}
(async () => {
  const cmd = process.argv[2];
  if (cmd === 'passwd') {
    const a = await askHidden('新管理员口令（≥10 位）: ');
    if (String(a).length < 10) { console.log('太短，至少 10 位。'); process.exit(1); }
    const b = await askHidden('再输一次: ');
    if (a !== b) { console.log('两次不一致。'); process.exit(1); }
    const salt = crypto.randomBytes(16).toString('hex');
    fs.writeFileSync(AUTH_FILE, JSON.stringify({ salt, hash: hashPass(a, salt) }, null, 2), { mode: 0o600 });
    console.log('已写入 data/auth.json（只存哈希）。');
    process.exit(0);
  }
  if (cmd === 'init') {
    const c = contentFromJs();
    writeJsonAtomic(CONTENT_FILE, c);
    writeMeta({ baseHash: contentJsHash(), savedAt: new Date().toISOString(), posterOverlay: {} });
    console.log('已从 content.js 生成 data/content.json，字段：', Object.keys(c).join(', '));
    process.exit(0);
  }
  server.listen(PORT, HOST, () => {
    console.log(`admin server on http://${HOST}:${PORT}  SITE_DIR=${SITE_DIR}`);
    console.log(`hasPass=${fs.existsSync(AUTH_FILE)}  首次使用：node server.js passwd`);
  });
})();
