/* Evonne Flora Co. — Ling 结构大屏海报首页
   依赖本地 vendor：swiper-bundle.min.js（MIT，github.com/swiperjs/swiper）
   数据源：store-config.js（分类/色系单点配置）+ admin-data.js（后台已发布新品） */
(function () {
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var cats = window.STORE_CATS || [];
  var pals = window.STORE_PALETTES || [];
  var prods = (window.ADMIN_CATALOG && window.ADMIN_CATALOG.products) || [];

  /* ---------- 1. 顶部信息条 3 条轮播 ---------- */
  var barSpans = document.querySelectorAll("#lpTopbarTrack span");
  if (barSpans.length) {
    var bi = 0;
    barSpans[0].classList.add("on");
    setInterval(function () {
      barSpans[bi].classList.remove("on");
      bi = (bi + 1) % barSpans.length;
      barSpans[bi].classList.add("on");
    }, 3600);
  }

  /* ---------- 2. 大屏海报轮播（Swiper 11 淡入淡出 + 箭头 + 圆点 + 自动播放）
     导航栏 / 顶条 / 海报左侧色块随当前海报同步变色；滚出首图后恢复品牌象牙白 ---------- */
  function syncPosterNav(sw) {
    var sl = sw.slides && sw.slides[sw.activeIndex];
    if (!sl) return;
    var bg = sl.getAttribute("data-nav-bg");
    var rgb = sl.getAttribute("data-nav-rgb");
    if (bg) document.body.style.setProperty("--nav-bg", bg);
    if (rgb) document.body.style.setProperty("--nav-rgb", rgb);
  }
  var posterEl = document.getElementById("posterSwiper");
  /* 首页透明导航浮在首图上（对标 Ling）；滚过顶条后吸顶，滚出首图后恢复象牙白实底 */
  document.body.classList.add("transparent-hero-nav");
  if (window.Swiper && posterEl) {
    new Swiper("#posterSwiper", {
      loop: true,
      effect: "fade",
      fadeEffect: { crossFade: true },
      speed: 900,
      autoplay: { delay: 5600, disableOnInteraction: false, pauseOnMouseEnter: true },
      pagination: { el: ".poster-pagination", clickable: true },
      navigation: { nextEl: ".poster-next", prevEl: ".poster-prev" },
      on: {
        init: function () { syncPosterNav(this); },
        slideChangeTransitionStart: function () { syncPosterNav(this); }
      }
    });
    var onHeroScroll = function () {
      document.body.classList.toggle("nav-stuck", window.scrollY > 32);
      document.body.classList.toggle("scrolled-past-hero", window.scrollY > posterEl.offsetTop + posterEl.offsetHeight - 104);
    };
    window.addEventListener("scroll", onHeroScroll, { passive: true });
    onHeroScroll();
  }

  /* ---------- 3. Coordinated Sets：只展示图片+配色，套装直接读后台 related 关联对 ---------- */
  var live = prods.filter(function (p) { return p && p.palette && p.thumb; });
  var byId = {};
  live.forEach(function (p) { byId[p.id] = p; });
  var palMap = {};
  pals.forEach(function (p) { palMap[p.slug] = p; });

  /* 从后台双向关联中收集所有成套对（A 关联 B 且 B 关联 A） */
  var pairs = [];
  var seenPair = {};
  live.forEach(function (p) {
    (p.related || []).forEach(function (rid) {
      var q = byId[rid];
      if (!q || rid === p.id || !(q.related || []).includes(p.id)) return;
      var key = [p.id, q.id].sort().join("|");
      if (seenPair[key]) return;
      seenPair[key] = 1;
      pairs.push({ palette: p.palette, a: p, b: q });
    });
  });

  /* 暂时只展示红色 + 大地色各 1 套（按指定关联对优先，失效则取该色系首对） */
  var SET_PICKS = [
    { slug: "passionate-red", ids: ["adm-lnrsa523", "adm-c43cs9hf"],
      hero: "assets/img/admin/20261228-red-table-scene-final.png?v=1",
      swatches: ["#E63739", "#C64040", "#A62C2C", "#7E1F24", "#CDC0B4"] },
    { slug: "vintage-earth", ids: ["adm-xofmoo7d", "adm-9vny5h8w"],
      swatches: ["#D2CBC1", "#C4A484", "#A6886C", "#7B624C", "#2F110A"] }
  ];
  var setsTrack = document.getElementById("setsTrack");
  var sets = SET_PICKS.map(function (cfg) {
    var pair = pairs.find(function (x) {
      return x.palette === cfg.slug && cfg.ids.includes(x.a.id) && cfg.ids.includes(x.b.id);
    }) || pairs.find(function (x) { return x.palette === cfg.slug; });
    return pair ? Object.assign({}, cfg, { pair: pair }) : null;
  }).filter(Boolean);

  if (setsTrack && sets.length) {
    setsTrack.innerHTML = sets.map(function (s) {
      var pal = palMap[s.slug] || {};
      var a = s.pair.a, b = s.pair.b;
      var sw = s.swatches.map(function (c) { return '<i style="background:' + esc(c) + '"></i>'; }).join("");
      /* Ling 式整幅场景大图（有 hero 时用），否则保持关联双图等宽完整显示 */
      var photosHTML;
      if (s.hero) {
        photosHTML = '<a class="lp-set-hero" href="products.html?palette=' + encodeURIComponent(s.slug) + '" title="' + esc(pal.en || s.slug) + '">' +
          '<img loading="lazy" src="' + esc(s.hero) + '" alt="' + esc(pal.en || s.slug) + ' coordinated wedding florals" /></a>';
      } else {
        var isCorsage = function (p) { return /Corsage|Boutonniere/i.test(p.name || ""); };
        var two = [a, b].sort(function (x, y) {
          return Number(isCorsage(x)) - Number(isCorsage(y));
        });
        photosHTML = two.map(function (p) {
          return '<a href="products.html?q=' + encodeURIComponent(p.name || "") + '" title="' + esc(p.name || "") + '">' +
            '<img loading="lazy" src="' + esc(p.thumb) + '" alt="' + esc(p.name || "") + '" /></a>';
        }).join("");
      }
      return '<div class="swiper-slide"><div class="lp-set">' +
        '<div class="lp-set-info">' +
          '<span class="lp-set-tag">Coordinated Set</span>' +
          '<h3>' + esc(pal.en || s.slug) + '</h3>' +
          '<div class="lp-set-swatches">' + sw + '</div>' +
          '<a class="lp-set-btn" href="products.html?palette=' + encodeURIComponent(s.slug) + '">Explore the Palette <span>→</span></a>' +
        '</div>' +
        '<div class="lp-set-photos' + (s.hero ? ' is-hero' : '') + '">' + photosHTML + '</div>' +
      '</div></div>';
    }).join("");
    var cnt = document.getElementById("setsCount");
    if (window.Swiper) {
      new Swiper("#setsSwiper", {
        loop: sets.length > 1,
        speed: 800,
        autoplay: { delay: 7000, disableOnInteraction: false, pauseOnMouseEnter: true },
        navigation: { nextEl: ".sets-next", prevEl: ".sets-prev" },
        on: {
          slideChange: function () {
            if (cnt) cnt.textContent = (this.realIndex + 1) + " / " + sets.length;
          }
        }
      });
    }
  }

  /* ---------- 4. Color Collections：6 色系大图卡，取对应色系首款真实商品图 ---------- */
  var colorGrid = document.getElementById("lpColorGrid");
  if (colorGrid && pals.length) {
    var fallbackImg = {
      "romantic-pink": "assets/img/hero/hero-dusty-rose.jpg",
      "vintage-earth": "assets/img/hero/hero-garden-pastel.jpg",
      "passionate-red": "assets/img/hero/hero-ivory-candle.jpg",
      "lavender-purple": "assets/img/hero/hero-garden-pastel.jpg",
      "pure-white": "assets/img/hero/hero-lily-ivory.jpg",
      "elegant-blue": "assets/img/hero/hero-ivory-candle.jpg"
    };
    colorGrid.innerHTML = pals.map(function (pal) {
      var sample = live.find(function (p) { return p.palette === pal.slug && p.thumb; });
      var img = sample ? sample.thumb : (fallbackImg[pal.slug] || "assets/img/hero/hero-garden-pastel.jpg");
      var sw = (pal.sw || []).map(function (c) { return "<i style=\"background:" + esc(c) + "\"></i>"; }).join("");
      return '<a class="lp-color-card" href="products.html?palette=' + encodeURIComponent(pal.slug) + '">' +
        '<img loading="lazy" src="' + esc(img) + '" alt="' + esc(pal.en) + '" />' +
        '<div class="lp-color-label"><div class="lp-color-sw">' + sw + '</div>' +
        '<h3>' + esc(pal.en) + '</h3><p>' + esc(pal.desc || "") + '</p>' +
        '<span>Explore the palette →</span></div></a>';
    }).join("");
  }

  /* ---------- 5. 滚动淡入 + Lenis 平滑（GSAP 本地库） ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap) {
    document.querySelectorAll(".d-fade").forEach(function (el) { el.style.opacity = 1; el.style.transform = "none"; });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  var lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
  gsap.ticker.lagSmoothing(0);
  document.querySelectorAll(".d-fade").forEach(function (el) {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.05, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } });
  });
})();
