/* Evonne Flora Co. — 全站商品上架开关
   2026-12-27 波比拍板：改为「新货盘逐步上架」模式——
   · CATALOG_LIVE=true：商品区恢复渲染；
   · 实际展示内容由 catalog.js 过滤：只上架后台录入了色系（palette）的新货盘商品，
     旧 B2B 货盘（无 palette 字段）继续隐藏；
   · 波比在后台「新增商品 → 发布到网站」后，新品即时出现在前台，无需再改本文件；
   · 一条新品都还没发布时，商品区仍显示 Coming Soon 预告。 */
window.CATALOG_LIVE = true;

/* 2026-12-26 波比拍板：所有旧实景案例（Look Gallery / Look 详情页 / 首页案例板块 / 全站案例入口）一并下架。
   与 CATALOG_LIVE 对称，恢复时把 LOOKS_LIVE 改为 true 并发布，全站案例一次性恢复显示。 */
window.LOOKS_LIVE = false;

/* 2026-12-26 波比拍板：花束 DIY 搭配工具（Arrangement Studio）先关闭。
   与 CATALOG_LIVE / LOOKS_LIVE 对称，恢复时把 STUDIO_LIVE 改为 true 并发布，全站入口一次性恢复显示。 */
window.STUDIO_LIVE = false;

/* 新货盘分类体系（2026-12-26 波比初定 6 类）
   全站分类卡、导航、筛选 chips 与本地后台的共同唯一来源；改分类只改这里。
   注意：STORE_CATS / STORE_PALETTES 必须保持合法 JSON 格式（双引号、无尾逗号），
   site-admin/server.py 会直接解析这两段。CATALOG_LIVE=true 后，后台商品 cat 字段用对应 slug 即可自动归类。 */
/* 英文口径（2026-12-26 波比拍板）：不按中文直译，统一使用欧美婚礼花艺行业常用词。
   slug 与 cn 保持不变，仅改 en / desc；后台与前端均从此处读取。 */
window.STORE_CATS = [
  { "slug": "bridal-bouquets", "en": "Bridal Bouquets", "cn": "新娘手捧花",
    "desc": "Hand-tied and cascading bouquets for the ceremony",
    "img": "assets/img/onsite/gallery/thumb/case-038.jpg" },
  { "slug": "boutonniere-corsage-sets", "en": "Boutonnieres & Corsages", "cn": "胸花腕花套装",
    "desc": "Matching pieces for the couple, parents & wedding party",
    "img": "assets/img/flowers/boutonnieres/thumb/boutonnieres-001-01.jpg" },
  { "slug": "wedding-floral-sets", "en": "Wedding Flower Packages", "cn": "婚礼花艺套装",
    "desc": "Coordinated flowers for the ceremony and reception",
    "img": "assets/img/onsite/gallery/thumb/case-003.jpg" },
  { "slug": "welcome-sign-florals", "en": "Welcome Sign Florals", "cn": "婚礼迎宾牌花艺套装",
    "desc": "Garlands and floral accents for welcome signs & entrances",
    "img": "assets/img/onsite/gallery/thumb/case-009.jpg" },
  { "slug": "wedding-vase-florals", "en": "Vase Arrangements", "cn": "婚礼瓶花",
    "desc": "Centerpieces and vase flowers for tables & pedestals",
    "img": "assets/img/onsite/gallery/thumb/case-039.jpg" },
  { "slug": "aisle-florals", "en": "Aisle Decor & Ceremony Flowers", "cn": "婚礼路引花艺",
    "desc": "Aisle markers, pew ends & ceremony accents",
    "img": "assets/img/onsite/gallery/thumb/case-064.jpg" }
];

/* 新货盘色系（2026-12-26 波比初定 4 色系，2026-12-27 增补纯白、优雅蓝至 6 个）
   英文名按欧美婚礼色卡常用叫法，不用中文直译；后台 palette 字段填对应 slug。 */
window.STORE_PALETTES = [
  { "slug": "romantic-pink", "cn": "浪漫粉色", "en": "Blush & Rose Pink",
    "desc": "Soft blush, dusty rose and petal pinks", "sw": ["#E8B4BC", "#D98E9B", "#F3D6DA"] },
  { "slug": "vintage-earth", "cn": "复古大地色", "en": "Terracotta & Earth Tones",
    "desc": "Warm terracotta, camel, olive and earthy neutrals", "sw": ["#A6886C", "#C4A484", "#7B624C"] },
  { "slug": "passionate-red", "cn": "热情红色", "en": "Classic Red & Burgundy",
    "desc": "True red, deep crimson and wine burgundy", "sw": ["#A62C2C", "#C64040", "#7E1F24"] },
  { "slug": "lavender-purple", "cn": "薰衣草紫色", "en": "Lavender & Lilac",
    "desc": "Soft lilac, dusty mauve and muted violet", "sw": ["#8E7BA6", "#B29BC4", "#6E5D8A"] },
  { "slug": "pure-white", "cn": "纯白色", "en": "Pure White & Ivory",
    "desc": "Crisp white, soft ivory and warm cream", "sw": ["#FFFFFF", "#F5EFE3", "#E3D9C6"] },
  { "slug": "elegant-blue", "cn": "优雅蓝色", "en": "Dusty Blue & Powder Blue",
    "desc": "Dusty blue, powder blue and soft slate blues", "sw": ["#8FAEC9", "#BBD2E5", "#6C8CAF"] }
];

/* 参数页 noindex（GSC 2026-12-23 诊断：products.html?q= 参数页占收录名额）
   products.html?q=xxx 是客户端渲染的参数变体，无独立内容价值；
   Google 渲染 JS 时会执行此脚本，把该 URL 排除出索引。主 URL products.html 不受影响。 */
(function () {
  try {
    var q = new URLSearchParams(window.location.search);
    var keys = Array.from(q.keys());
    var paramPages = ['q', 'scene', 'color', 'case', 'look', 'lang'];
    if (keys.some(function (k) { return paramPages.indexOf(k) !== -1; })) {
      var m = document.createElement('meta');
      m.name = 'robots';
      m.content = 'noindex, follow';
      document.head.appendChild(m);
    }
  } catch (e) { /* ignore */ }
})();

window.storeClosedHTML = function (prefix) {
  prefix = prefix || "";
  return '<div class="coming-soon">' +
    '<span class="cs-line" aria-hidden="true"></span>' +
    '<p class="eyebrow">New Collection Coming Soon</p>' +
    '<h2>Our New Bridal Collection Is on the Way</h2>' +
    '<p>We are putting together a fresh edit of wedding flowers — bridal bouquets, boutonnieres and corsages, flower packages, welcome sign florals, vase arrangements and aisle decor. ' +
    'Our new lookbook is on the way too. Send us your colours and occasion and we will let you know when everything is ready.</p>' +
    '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="' + prefix + 'contact.html">Get in touch</a>' +
    '</div>' +
  '</div>';
};

/* 首页色系条：由 STORE_PALETTES 动态渲染，改色系只改本文件 */
(function () {
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function render() {
    var box = document.getElementById("paletteStrip");
    if (!box || !window.STORE_PALETTES) return;
    var html = '<div class="palette-strip-head"><p class="eyebrow">Color Stories</p>' +
      '<span>Bridal palettes to set the mood for your day</span></div><div class="palette-list">';
    window.STORE_PALETTES.forEach(function (p, i) {
      var chips = (p.sw || []).map(function (c) {
        return '<i style="background:' + c + '"></i>';
      }).join("");
      var no = "Story No.0" + (i + 1);
      html += '<a class="palette-pill" href="products.html?palette=' + esc(p.slug) + '">' +
        '<span class="palette-chips">' + chips + '</span>' +
        '<span class="palette-txt"><strong>' + esc(p.en) + '</strong><small>' + esc(no) + '</small></span>' +
        '</a>';
    });
    box.innerHTML = html + '</div>';
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();

/* 旧 B2B 静态商品卡永久下架（2026-12-27 起与开关无关）：
   旧货盘已整体退役，静态分类卡/旧商品卡不再显示；DIY 页的 palette-tip 是工具提示，不在范围。 */
window.addEventListener("DOMContentLoaded", function () {
  var page = (window.location.pathname || "").split("/").pop().toLowerCase();
  document.querySelectorAll(".season-badge, .decor-teasers").forEach(function (n) {
    n.style.display = "none";
  });
  if (page === "arrange.html") return;
  document.querySelectorAll("[data-closed-hide]").forEach(function (n) {
    n.style.display = "none";
  });
  var pc = document.querySelector(".pc-grid");
  if (pc && pc.parentNode) {
    pc.innerHTML = "";
    pc.style.display = "none";
    var box = document.createElement("div");
    box.innerHTML = window.storeClosedHTML();
    pc.parentNode.appendChild(box.firstChild);
  }
});

/* 案例全下架（2026-12-26，改 LOOKS_LIVE=true 即恢复）：
   不删除任何原 HTML / 数据，只隐藏案例专页主体与全站案例入口。 */
window.storeLooksClosedHTML = function () {
  return '<div class="coming-soon">' +
    '<span class="cs-line" aria-hidden="true"></span>' +
    '<p class="eyebrow">Lookbook Coming Soon</p>' +
    '<h2>Our New Lookbook Is on the Way</h2>' +
    '<p>We are putting together a fresh collection of wedding florals and styled looks. ' +
    'While we prepare the new edit, browse the collections or get in touch with your colours and occasion.</p>' +
    '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="products.html">Browse Collections</a>' +
      '<a class="btn btn-ghost" href="contact.html">Get in touch</a>' +
    '</div>' +
  '</div>';
};

window.addEventListener("DOMContentLoaded", function () {
  if (window.LOOKS_LIVE !== false) return;
  var page = (window.location.pathname || "").split("/").pop().toLowerCase();
  var isCasePage = page === "onsite.html" || page === "look.html";

  if (isCasePage) {
    var header = document.querySelector(".site-header");
    var footer = document.querySelector(".site-footer");
    Array.prototype.forEach.call(document.body.children, function (n) {
      if (n !== header && n !== footer && !/^(SCRIPT|STYLE)$/.test(n.tagName)) n.style.display = "none";
    });
    document.querySelectorAll("li").forEach(function (li) {
      if (li.querySelector(':scope > a[href*="onsite.html"], :scope > a[href*="look.html"]')) li.style.display = "none";
    });
    document.querySelectorAll("p").forEach(function (p) {
      if (p.querySelector('a[href*="onsite.html"], a[href*="look.html"]')) p.style.display = "none";
    });
    var wrap = document.createElement("div");
    wrap.className = "looks-closed-page";
    wrap.innerHTML = window.storeLooksClosedHTML();
    document.body.insertBefore(wrap.firstChild, footer || null);
    return;
  }

  var hide = function (sel) {
    document.querySelectorAll(sel).forEach(function (n) { n.style.display = "none"; });
  };
  hide("[data-looks-only], .onsite-banner, .story-grid, .story-more, .look-grid, .occasion-grid, .hb-side-arrow, .look-dots");
  document.querySelectorAll("li").forEach(function (li) {
    if (li.querySelector(':scope > a[href*="onsite.html"], :scope > a[href*="look.html"]')) li.style.display = "none";
  });
  document.querySelectorAll("p").forEach(function (p) {
    if (p.querySelector('a[href*="onsite.html"], a[href*="look.html"]')) p.style.display = "none";
  });
  hide('a[href*="onsite.html"], a[href*="look.html"]');
});

/* 花束 DIY 工具全下架（2026-12-26，改 STUDIO_LIVE=true 即恢复）：
   不删除任何原 HTML / 花材数据，只隐藏 DIY 专页主体与全站入口。 */
window.storeStudioClosedHTML = function () {
  return '<div class="coming-soon">' +
    '<span class="cs-line" aria-hidden="true"></span>' +
    '<p class="eyebrow">Styling Studio Coming Soon</p>' +
    '<h2>Our Styling Studio Is Taking a Break</h2>' +
    '<p>We are refreshing our wedding flower collection and lookbook. ' +
    'Send us your colors, venue and occasion and we will put together a tailored flower shortlist for you.</p>' +
    '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="products.html">Browse Collections</a>' +
      '<a class="btn btn-ghost" href="contact.html">Get in touch</a>' +
    '</div>' +
  '</div>';
};

window.addEventListener("DOMContentLoaded", function () {
  if (window.STUDIO_LIVE !== false) return;
  var page = (window.location.pathname || "").split("/").pop().toLowerCase();
  var hide = function (sel) {
    document.querySelectorAll(sel).forEach(function (n) { n.style.display = "none"; });
  };

  hide('[data-studio-only], [data-nav-arrange]');
  document.querySelectorAll("li").forEach(function (li) {
    if (li.querySelector(':scope > a[href*="arrange.html"]')) li.style.display = "none";
  });
  document.querySelectorAll("p").forEach(function (p) {
    if (p.querySelector('a[href*="arrange.html"]')) p.style.display = "none";
  });

  if (page === "arrange.html") {
    var header = document.querySelector(".site-header");
    var footer = document.querySelector(".site-footer");
    Array.prototype.forEach.call(document.body.children, function (n) {
      if (n !== header && n !== footer && !/^(SCRIPT|STYLE)$/.test(n.tagName)) n.style.display = "none";
    });
    var wrap = document.createElement("div");
    wrap.className = "studio-closed-page";
    wrap.innerHTML = window.storeStudioClosedHTML();
    document.body.insertBefore(wrap.firstChild, footer || null);
    return;
  }
  hide('a[href*="arrange.html"]');
});
