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

  /* ---------- 2. 大屏海报轮播（Swiper 11 淡入淡出 + 箭头 + 圆点 + 自动播放） ---------- */
  if (window.Swiper && document.getElementById("posterSwiper")) {
    new Swiper("#posterSwiper", {
      loop: true,
      effect: "fade",
      fadeEffect: { crossFade: true },
      speed: 900,
      autoplay: { delay: 5600, disableOnInteraction: false, pauseOnMouseEnter: true },
      pagination: { el: ".poster-pagination", clickable: true },
      navigation: { nextEl: ".poster-next", prevEl: ".poster-prev" }
    });
  }

  /* ---------- 3. Editor's Picks：后台最新发布的 12 款 ---------- */
  var picksTrack = document.getElementById("picksTrack");
  var live = prods.filter(function (p) { return p && p.palette && p.thumb; });
  if (picksTrack && live.length) {
    var palMap = {};
    pals.forEach(function (p) { palMap[p.slug] = p; });
    picksTrack.innerHTML = live.slice(0, 12).map(function (p) {
      var pal = palMap[p.palette] || {};
      var sw = (pal.sw && pal.sw[0]) || "#6B7A5E";
      var price = p.price ? "<div class=\"pick-price\">$" + Number(p.price).toFixed(2) + "</div>" : "";
      return '<div class="swiper-slide"><a class="pick-card" href="products.html?q=' +
        encodeURIComponent(p.name || p.base || "") + '">' +
        '<div class="pick-img"><img loading="lazy" src="' + esc(p.thumb) + '" alt="' + esc(p.name || "") + '" /></div>' +
        '<div class="pick-body"><div class="pick-pal"><i style="background:' + esc(sw) + '"></i>' +
        esc(pal.en || p.paletteEn || "") + '</div>' +
        '<h3 class="pick-name">' + esc(p.name || p.base || "") + '</h3>' + price + '</div></a></div>';
    }).join("");
    if (window.Swiper) {
      new Swiper("#picksSwiper", {
        slidesPerView: "auto",
        spaceBetween: 16,
        grabCursor: true,
        navigation: { nextEl: ".picks-next", prevEl: ".picks-prev" },
        breakpoints: { 0: { spaceBetween: 12 }, 768: { spaceBetween: 18 } }
      });
    }
  } else if (document.getElementById("picksFallback")) {
    document.getElementById("picksFallback").style.display = "block";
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
