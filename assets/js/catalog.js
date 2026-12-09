/* Evonne Flora Co. catalog — vanilla JS, zero dependencies.
   One card per STYLE (products-aggregated.js); click to open an editorial
   lightbox: large photo left, all colour/size variants right (like the
   on-site case panel). Filters, search and batched rendering preserved. */
(function () {
  "use strict";
  var DATA = window.PRODUCT_AGG || [];
  var CATS = window.PRODUCT_CATS || [];
  var PAGE = 60, shown = PAGE;
  var GROUP_CATS = {
    flora: ["roses","hydrangeas","peonies","lilies","orchids","chrysanthemums","babys-breath","others","greenery","garlands"],
    flowers: ["roses","hydrangeas","peonies","lilies","orchids","chrysanthemums","babys-breath","others"],
    greenery: ["greenery","garlands"],
    seasonal: ["halloween"]
  };
  var GROUP_NAMES = { flora:"Flowers & Greenery", flowers:"Artificial Flowers", greenery:"Artificial Greenery", seasonal:"Seasonal & Holiday" };
  var HOLIDAYS = { valentine:["valentine","情人"], christmas:["christmas","圣诞"] };

  /* --- colour family engine (slugs/labels shared with main.js COLOUR_FAMILIES) --- */
  var COLOR_FAMILIES = window.COLOUR_FAMILIES || [
    { slug:"white", name:"White & Ivory", sw:["#E0D8C5","#F2EFE7","#F7F6F1"] },
    { slug:"green", name:"Green & Foliage", sw:["#515D47","#6B7A5E","#849575"] },
    { slug:"pink", name:"Pink & Blush", sw:["#CA7E83","#D9A3A6","#E7C7C8"] },
    { slug:"purple", name:"Purple & Lavender", sw:["#745F8E","#8E7BA6","#A899BA"] },
    { slug:"yellow", name:"Yellow & Gold", sw:["#C5952B","#D8AC4C","#E1BF75"] },
    { slug:"orange", name:"Orange & Autumn", sw:["#9A5A31","#C1713E","#CD8D64"] },
    { slug:"blue", name:"Blue", sw:["#5B82A2","#7C9BB5","#9CB3C7"] },
    { slug:"black", name:"Black & Brown", sw:["#201E1D","#2C2A28","#464340"] },
    { slug:"red", name:"Red & Burgundy", sw:["#7B3939","#9E4A4A","#B66464"] },
    { slug:"multi", name:"Mixed Palette", sw:["#A4896B","#B8A38B","#CBBCAA"] }
  ];
  /* token -> family; longer tokens win, ties resolved by insertion order below */
  var COLOR_TOKENS = [];
  (function () {
    var W = {
      green:  ["绿"],
      pink:   ["粉", "玫红", "豆沙", "夕"],
      purple: ["紫"],
      orange: ["桔", "橙", "橘"],
      blue:   ["蓝", "藏青"],
      black:  ["黑", "咖", "褐", "灰"],
      red:    ["红", "酒红"],
      yellow: ["黄", "金"],
      white:  ["白", "米", "乳", "香槟", "槟"],
      multi:  ["三色", "炫彩", "混色"]
    };
    Object.keys(W).forEach(function (slug) {
      W[slug].forEach(function (t) { COLOR_TOKENS.push([t, slug]); });
    });
    COLOR_TOKENS.sort(function (a, b) { return b[0].length - a[0].length; });
  })();
  function famOf(s) {
    s = String(s || "");
    for (var i = 0; i < COLOR_TOKENS.length; i++) {
      if (s.indexOf(COLOR_TOKENS[i][0]) >= 0) return COLOR_TOKENS[i][1];
    }
    return "";
  }
  function famsOf(item) {
    var set = {};
    (item.variants || []).forEach(function (v) {
      var f = famOf(v.color) || famOf(v.cn) || famOf(v.name);
      if (f) set[f] = 1;
    });
    if (!Object.keys(set).length) {
      var f = famOf(item.base) || famOf(item.name);
      if (f) { set[f] = 1; }
      else if (item.cat === "greenery" || item.cat === "garlands") { set.green = 1; }
    }
    return set;
  }
  var activeColor = "";
  DATA.forEach(function (x) { x._fams = famsOf(x); });
  var activeGroup = "";
  var filtered = DATA.slice();
  var io = null;

  var elCatalog = document.getElementById("catalog");
  var elChips = document.getElementById("catChips");
  var elCount = document.getElementById("catCount");
  var elSearch = document.getElementById("catSearch");
  var elLoadMore = document.getElementById("loadMore");
  var elNoResult = document.getElementById("noResult");
  if (!elCatalog) return;

  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          var img = e.target;
          if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
          io.unobserve(img);
        }
      });
    }, { rootMargin: "200px" });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function card(item, i) {
    var count = item.count || 1;
    return '' +
      '<div class="prod" data-card="' + i + '">' +
        '<div class="thumb">' +
          '<img data-src="' + esc(item.thumb) + '" alt="' + esc(item.name) + '" loading="lazy" />' +
          (count > 1 ? '<span class="style-count">' + count + ' colours</span>' : '') +
        '</div>' +
        '<div class="body">' +
          '<h3>' + esc(item.name) + '</h3>' +
          '<p class="meta">' + esc(item.catCn) + (count > 1 ? ' · ' + count + ' options' : '') + '</p>' +
          '<div class="tags"><span class="tag">' + esc(item.base) + '</span></div>' +
        '</div>' +
      '</div>';
  }

  function render(reset) {
    if (reset) { elCatalog.innerHTML = ""; shown = PAGE; }
    var slice = filtered.slice(0, shown);
    var html = "", lastCat = null;
    for (var k = 0; k < slice.length; k++) {
      var item = slice[k];
      if (item.cat !== lastCat) {
        var c = CATS.find(function (x) { return x.slug === item.cat; });
        html += '<section class="cat-section" id="' + esc(item.cat) + '"><h2>' +
                esc(c ? c.en : item.cat) + ' <small>' +
                filtered.filter(function (x) { return x.cat === item.cat; }).length + ' styles</small></h2>' +
                '<div class="prod-grid">';
        if (lastCat !== null) html += '</div></section>';
        lastCat = item.cat;
      }
      html += card(item, filtered.indexOf(item));
    }
    if (lastCat !== null) html += '</div></section>';
    elCatalog.innerHTML = html;

    elCatalog.querySelectorAll("img[data-src]").forEach(function (img) {
      if (io) io.observe(img); else img.src = img.dataset.src;
    });
    elCatalog.querySelectorAll("[data-card]").forEach(function (node) {
      node.addEventListener("click", function () { openLightbox(parseInt(node.dataset.card, 10)); });
    });
    if (elLoadMore) elLoadMore.style.display = shown < filtered.length ? "block" : "none";
    if (elNoResult) elNoResult.style.display = filtered.length ? "none" : "block";
    if (elCount) elCount.textContent = filtered.length + " style" + (filtered.length === 1 ? "" : "s");
  }

  if (elChips) {
    var all = '<button class="chip active" data-cat="all">All (' + DATA.length + ')</button>';
    Object.keys(GROUP_CATS).forEach(function (g) {
      var n = DATA.filter(function (x) { return GROUP_CATS[g].indexOf(x.cat) >= 0; }).length;
      all += '<button class="chip group-chip" data-group="' + esc(g) + '">' + esc(GROUP_NAMES[g]) + ' (' + n + ')</button>';
    });
    CATS.forEach(function (c) {
      all += '<button class="chip" data-cat="' + esc(c.slug) + '">' + esc(c.en) + ' (' + c.count + ')</button>';
    });
    elChips.innerHTML = all;
    elChips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      elChips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("active"); });
      b.classList.add("active");
      var cat = b.dataset.cat || "all";
      activeGroup = b.dataset.group || "";
      refilter();
      if (cat !== "all" && !activeGroup) { var t = document.getElementById(cat); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }
    });
  }

  /* one re-filter path shared by chips, search and colour dots */
  function refilter() {
    var cat = elChips ? ((elChips.querySelector(".chip.active") || {}).dataset || {}).cat || "all" : "all";
    filtered = applyFilter(cat, (elSearch && elSearch.value || "").trim().toLowerCase());
    render(true);
  }

  /* --- colour dots row (Ling-style shop-by-colour) --- */
  var elColorDots = document.getElementById("colorDots");
  if (elColorDots) {
    var cCounts = {};
    DATA.forEach(function (x) { Object.keys(x._fams || {}).forEach(function (f) { cCounts[f] = (cCounts[f] || 0) + 1; }); });
    var cHtml = '<button type="button" class="cdot-reset active" data-cf="">All colours</button>';
    COLOR_FAMILIES.forEach(function (f) {
      if (!cCounts[f.slug]) return;
      cHtml += '<button type="button" class="cdot" data-cf="' + esc(f.slug) + '" title="' + esc(f.name) + ' (' + cCounts[f.slug] + ' styles)" aria-label="' + esc(f.name) + '" style="background:' + (f.sw ? f.sw[1] : f.hex || "#ccc") + '"></button>';
    });
    elColorDots.innerHTML = cHtml;
    elColorDots.addEventListener("click", function (e) {
      var b = e.target.closest("[data-cf]"); if (!b) return;
      activeColor = b.dataset.cf || "";
      elColorDots.querySelectorAll("[data-cf]").forEach(function (x) {
        x.classList.toggle("active", (x.dataset.cf || "") === activeColor);
      });
      refilter();
    });
  }

  function applyFilter(cat, q) {
    return DATA.filter(function (x) {
      var okCat = cat === "all" || x.cat === cat;
      if (!okCat) return false;
      if (activeGroup && GROUP_CATS[activeGroup] && GROUP_CATS[activeGroup].indexOf(x.cat) < 0) return false;
      if (activeColor && (!x._fams || !x._fams[activeColor])) return false;
      if (!q) return true;
      var hay = x.name + " " + x.base + " " + x.catCn + " " + x.catEn +
        x.variants.map(function (v) { return v.name + " " + v.cn + " " + v.color + " " + v.sku; }).join(" ");
      return hay.toLowerCase().indexOf(q) >= 0;
    });
  }

  if (elSearch) {
    var timer;
    elSearch.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () {
        refilter();
      }, 180);
    });
  }
  if (elLoadMore) elLoadMore.addEventListener("click", function () { shown += PAGE; render(false); });

  // --- lightbox: photo stage + variant list ---
  var lb = document.getElementById("lb"), lbImg = document.getElementById("lbImg");
  var lbTitle = document.getElementById("lbTitle"), lbDesc = document.getElementById("lbDesc");
  var lbProducts = document.getElementById("lbProducts");
  var lbCount = document.getElementById("lbCount"), lbDots = document.getElementById("lbDots");
  var lbIndex = 0, shotIndex = 0, currentItem = null;

  function shots(item) { return item.variants && item.variants.length ? item.variants : [{ name:item.name, cn:item.base, color:"", thumb:item.thumb, file:item.file, sku:"" }]; }

  function showShot() {
    if (!currentItem) return;
    var ss = shots(currentItem);
    if (shotIndex >= ss.length) shotIndex = 0;
    if (shotIndex < 0) shotIndex = ss.length - 1;
    var v = ss[shotIndex];
    lbImg.src = v.file || v.thumb;
    lbImg.alt = v.name;
    if (lbCount) lbCount.textContent = ss.length > 1 ? (shotIndex + 1) + " / " + ss.length : "";
    if (lbDots) {
      lbDots.innerHTML = "";
      if (ss.length > 1) {
        ss.forEach(function (_, i) {
          var dot = document.createElement("button");
          dot.className = "lb-dot" + (i === shotIndex ? " active" : "");
          dot.type = "button"; dot.setAttribute("aria-label", "Option " + (i + 1));
          dot.addEventListener("click", function () { shotIndex = i; showShot(); highlightVariant(); });
          lbDots.appendChild(dot);
        });
      }
    }
    highlightVariant();
  }

  function highlightVariant() {
    if (!lbProducts) return;
    lbProducts.querySelectorAll("[data-v]").forEach(function (n) {
      n.style.borderColor = (parseInt(n.dataset.v, 10) === shotIndex) ? "var(--c-accent)" : "";
    });
  }

  function openLightbox(i) {
    if (!lb || !filtered[i]) return;
    lbIndex = i; shotIndex = 0; currentItem = filtered[i];
    lbTitle.textContent = currentItem.name;
    lbDesc.textContent = currentItem.catCn + " · " + (currentItem.count || 1) + " option" + (currentItem.count === 1 ? "" : "s") +
      ". Tell us the colour, size and quantity you need.";
    var ss = shots(currentItem);
    var html = '<div class="lb-mats-head"><span>Available options</span><span>' + ss.length + ' colours / sizes</span></div><div class="lb-mats">';
    ss.forEach(function (v, vi) {
      html += '<button type="button" class="lb-mini" data-v="' + vi + '">' +
        '<img src="' + esc(v.thumb || v.file) + '" alt="' + esc(v.name) + '" />' +
        '<span class="lb-mini-txt"><strong>' + esc(v.color ? (v.name.replace(/\s*-\s*[^-]+$/, "")) + " · " + v.color : v.name) + '</strong>' +
        '<small>' + esc(v.cn || v.sku || "") + '</small></span></button>';
    });
    html += '</div>';
    lbProducts.innerHTML = html;
    lbProducts.querySelectorAll("[data-v]").forEach(function (n) {
      n.addEventListener("click", function () { shotIndex = parseInt(n.dataset.v, 10); showShot(); });
    });
    showShot();
    lb.classList.add("open"); document.body.style.overflow = "hidden";
  }
  function closeLightbox() { if (lb) lb.classList.remove("open"); document.body.style.overflow = ""; }
  function step(d) {
    if (!currentItem) return;
    var ss = shots(currentItem), next = shotIndex + d;
    if (next >= 0 && next < ss.length) { shotIndex = next; showShot(); return; }
    var ni = (lbIndex + d + filtered.length) % filtered.length;
    openLightbox(ni);
    if (d > 0) shotIndex = 0; else shotIndex = shots(filtered[ni]).length - 1;
    showShot();
  }
  if (document.getElementById("lbClose")) document.getElementById("lbClose").addEventListener("click", closeLightbox);
  if (document.getElementById("lbPrev")) document.getElementById("lbPrev").addEventListener("click", function () { step(-1); });
  if (document.getElementById("lbNext")) document.getElementById("lbNext").addEventListener("click", function () { step(1); });
  if (lb) lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", function (e) {
    if (!lb || !lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  render(true);
  // deep link ?q= keyword (used by on-site "shop the look")
  try {
    var params = new URLSearchParams(location.search);
    var gs = params.get("group") || "";
    if (gs && GROUP_CATS[gs]) {
      activeGroup = gs;
      var gb = elChips ? elChips.querySelector('[data-group="' + gs + '"]') : null;
      if (gb) { elChips.querySelectorAll(".chip").forEach(function(x){x.classList.remove("active");}); gb.classList.add("active"); }
      filtered = applyFilter("all", "");
      render(true);
    }
    var qs = params.get("q") || "";
    var hd = params.get("holiday") || "";
    if (hd && HOLIDAYS[hd]) {
      var terms = HOLIDAYS[hd];
      if (elSearch) elSearch.value = terms[0];
      filtered = DATA.filter(function (x) {
        var hay = (x.name + " " + x.base + " " + x.catCn + " " + x.catEn + " " +
          x.variants.map(function (v) { return v.name + " " + v.cn + " " + v.color + " " + v.sku; }).join(" ")).toLowerCase();
        return terms.some(function (t) { return hay.indexOf(t.toLowerCase()) >= 0; });
      });
      render(true);
    } else if (qs) {
      if (elSearch) elSearch.value = qs;
      filtered = applyFilter("all", qs.trim().toLowerCase());
      render(true);
    } else if (location.hash) {
      var b = elChips ? elChips.querySelector('[data-cat="' + location.hash.slice(1) + '"]') : null;
      if (b) b.click();
    }
    var gc = params.get("color") || "";
    if (gc) {
      activeColor = gc;
      if (elColorDots) elColorDots.querySelectorAll("[data-cf]").forEach(function (x) {
        x.classList.toggle("active", (x.dataset.cf || "") === gc);
      });
      refilter();
    }
    // 带筛选参数进入 = 用户只想看产品：隐藏部门卡/横幅，直接定位到商品区
    if (gs || hd || qs || gc) {
      document.body.classList.add("deep-link");
      var jumpToProducts = function () {
        var jump = document.querySelector(".catalog-toolbar");
        if (!jump) return;
        var y = jump.getBoundingClientRect().top + window.pageYOffset - 86;
        window.scrollTo(0, Math.max(y, 0));
      };
      setTimeout(jumpToProducts, 200);
      window.addEventListener("load", function () { setTimeout(jumpToProducts, 60); });
    }
  } catch (e) {}
})();
