/* Evonne Flora Co. catalog — vanilla JS, zero dependencies.
   One card per STYLE (products-aggregated.js); click to open an editorial
   lightbox: large photo left, all colour/size variants right (like the
   on-site case panel). Filters, search and batched rendering preserved. */
(function () {
  "use strict";
  /* 后台发布的数据（admin-data.js）优先；未发布/加载失败时用打包数据兜底 */
  var AC = window.ADMIN_CATALOG;
  var DATA = AC ? AC.products : (window.PRODUCT_AGG || []).concat(window.ACCESSORY_AGG || []);
  var STORE_CATS = window.STORE_CATS || [];
  var PALETTES = window.STORE_PALETTES || [];
  var CATS = STORE_CATS.length ? STORE_CATS : (AC ? AC.cats : (window.PRODUCT_CATS || []).concat(window.ACCESSORY_CATS || []));
  /* 2026-12-27 逐步上架：只显示后台录入了色系（palette）的新货盘商品；
     旧 B2B 货盘（无 palette 字段）继续隐藏。一条新品都没发布时，下方走空态预告。 */
  DATA = DATA.filter(function (x) { return !!x.palette; });
  var PAGE = 60, shown = PAGE;
  var GROUP_CATS = {
    flora: ["roses","hydrangeas","peonies","lilies","orchids","chrysanthemums","babys-breath","others","greenery","garlands","boutonnieres","bouquets"],
    flowers: ["roses","hydrangeas","peonies","lilies","orchids","chrysanthemums","babys-breath","others","boutonnieres","bouquets"],
    greenery: ["greenery","garlands"],
    seasonal: ["halloween"]
  };
  var GROUP_NAMES = { flora:"Flowers & Greenery", flowers:"Artificial Flowers", greenery:"Artificial Greenery", seasonal:"Seasonal & Holiday" };
  if (AC) {
    var adminSlugs = [];
    var seen = {};
    CATS.forEach(function (c) { if (!seen[c.slug]) { seen[c.slug] = 1; if (GROUP_CATS.flora.indexOf(c.slug) < 0 && GROUP_CATS.greenery.indexOf(c.slug) < 0) adminSlugs.push(c.slug); } });
    if (adminSlugs.length) { GROUP_CATS.decor = adminSlugs; GROUP_NAMES.decor = "Wedding Decor & Accents"; }
  }
  var HOLIDAYS = { valentine:["valentine","情人"], christmas:["christmas","圣诞"] };

  /* --- colour family engine — shared source: assets/js/colour-map.js --- */
  var CM = window.COLOUR_MAP;
  var COLOR_FAMILIES = (CM && CM.families) || [];
  var famsOf = (CM && CM.famsOf) || function () { return {}; };
  var activeColor = "";
  /* 色系归属：优先后台录入的 palette 字段；旧商品按已有色系引擎兜底映射 */
  var FAM_TO_PALETTE = { pink: "romantic-pink", red: "passionate-red", purple: "lavender-purple",
    orange: "vintage-earth", black: "vintage-earth", multi: "vintage-earth", yellow: "vintage-earth", green: "vintage-earth" };
  function paletteOf(x) {
    if (x.palette) return x.palette;
    var fams = x._fams || {};
    var keys = Object.keys(fams);
    for (var i = 0; i < keys.length; i++) if (FAM_TO_PALETTE[keys[i]]) return FAM_TO_PALETTE[keys[i]];
    return "";
  }
  function paletteInfo(slug) {
    for (var i = 0; i < PALETTES.length; i++) if (PALETTES[i].slug === slug) return PALETTES[i];
    return null;
  }
  function priceText(v) {
    if (v === null || v === undefined || v === "") return "";
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return "";
    return "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
  }
  DATA.forEach(function (x) { x._fams = famsOf(x); x._palette = paletteOf(x); });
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

  /* 空态：全下架期（CATALOG_LIVE=false）或新货盘还没有发布任何商品时，
     只显示上新预告，不渲染任何 SKU */
  if (window.CATALOG_LIVE === false || !DATA.length) {
    [".catalog-toolbar", "#catChips", "#colorDots", "#loadMore", "#noResult",
     ".dept-intro", ".onsite-banner", ".catalog-cta"].forEach(function (sel) {
      var n = document.querySelector(sel);
      if (n) n.style.display = "none";
    });
    elCatalog.innerHTML = window.storeClosedHTML ? window.storeClosedHTML() : "";
    return;
  }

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
    var extra = [item.size, item.heads, item.material].filter(Boolean).join(" · ");
    var pal = paletteInfo(item._palette);
    var price = priceText(item.price);
    var meta = [item.paletteEn || (pal ? pal.en : ""), item.catEn].filter(Boolean).join(" · ");
    return '' +
      '<div class="prod" data-card="' + i + '" data-pid="' + esc(item.id || "") + '">' +
        '<div class="thumb">' +
          '<img data-src="' + esc(item.thumb) + '" alt="' + esc(item.name) + '" loading="lazy" />' +
          (count > 1 ? '<span class="style-count">' + count + ' options</span>' : '') +
        '</div>' +
        '<div class="body">' +
          '<h3>' + esc(item.name) + '</h3>' +
          '<p class="meta">' + esc(meta || item.catCn) + '</p>' +
          '<div class="tags">' +
            (pal ? '<span class="tag palette-tag"><span class="pdot" style="background:' + esc((pal.sw || [])[1] || "#ccc") + '"></span>' + esc(pal.en) + '</span>' : '') +
            (item.base ? '<span class="tag">' + esc(item.base) + '</span>' : '') +
            (extra ? '<span class="tag">' + esc(extra) + '</span>' : '') +
          '</div>' +
          (price ? '<p class="price">' + price + '</p>' : '') +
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
    if (!STORE_CATS.length) {
      Object.keys(GROUP_CATS).forEach(function (g) {
        var n = DATA.filter(function (x) { return GROUP_CATS[g].indexOf(x.cat) >= 0; }).length;
        all += '<button class="chip group-chip" data-group="' + esc(g) + '">' + esc(GROUP_NAMES[g]) + ' (' + n + ')</button>';
      });
    }
    CATS.forEach(function (c) {
      var count = STORE_CATS.length ? DATA.filter(function (x) { return x.cat === c.slug; }).length : c.count;
      all += '<button class="chip" data-cat="' + esc(c.slug) + '">' + esc(c.en) + ' (' + count + ')</button>';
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

  /* --- colour stories (4 palettes) / legacy colour dots fallback --- */
  var elColorDots = document.getElementById("colorDots");
  if (elColorDots) {
    var cCounts = {};
    DATA.forEach(function (x) { Object.keys(x._fams || {}).forEach(function (f) { cCounts[f] = (cCounts[f] || 0) + 1; }); });
    if (PALETTES.length) {
      var pCounts = {};
      DATA.forEach(function (x) { if (x._palette) pCounts[x._palette] = (pCounts[x._palette] || 0) + 1; });
      var pHtml = '<button type="button" class="palette-chip active" data-cf="">All Colors</button>';
      PALETTES.forEach(function (p) {
        pHtml += '<button type="button" class="palette-chip" data-cf="' + esc(p.slug) + '" title="' + esc(p.cn + ' · ' + p.en) + '">' +
          '<span class="pdot" style="background:linear-gradient(135deg,' + (p.sw || []).join(",") + ')"></span>' +
          esc(p.en) + (pCounts[p.slug] ? ' <span class="pn">' + pCounts[p.slug] + '</span>' : '') +
          '</button>';
      });
      elColorDots.innerHTML = pHtml;
    } else {
      var cHtml = '<button type="button" class="cdot-reset active" data-cf="">All colours</button>';
      COLOR_FAMILIES.forEach(function (f) {
        if (!cCounts[f.slug]) return;
        cHtml += '<button type="button" class="cdot" data-cf="' + esc(f.slug) + '" title="' + esc(f.name) + ' (' + cCounts[f.slug] + ' styles)" aria-label="' + esc(f.name) + '" style="background:' + (f.sw ? f.sw[1] : f.hex || "#ccc") + '"></button>';
      });
      elColorDots.innerHTML = cHtml;
    }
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
      if (activeColor) {
        if (PALETTES.length) { if (x._palette !== activeColor) return false; }
        else if (!x._fams || !x._fams[activeColor]) return false;
      }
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
    renderLb();
    lb.classList.add("open"); document.body.style.overflow = "hidden";
  }

  /* --- Complete the Look：关联搭配推荐 ---
     手动关联（后台 related 勾选）优先；不足 4 个时自动按同色系补齐（跨品类优先于同品类），
     再不足则用同品类其他色系兜底。推荐少于 2 个时不显示该区块。 */
  function relatedOf(item) {
    var picked = [];
    (item.related || []).forEach(function (id) {
      var m = null;
      for (var i = 0; i < DATA.length; i++) if (DATA[i].id === id) { m = DATA[i]; break; }
      if (m && m !== item && picked.indexOf(m) < 0) picked.push(m);
    });
    if (picked.length >= 4) return picked.slice(0, 8);
    var pool = DATA.filter(function (x) {
      return x !== item && picked.indexOf(x) < 0 && x._palette && x._palette === item._palette;
    });
    pool.sort(function (a, b) {
      return (a.cat === item.cat ? 1 : 0) - (b.cat === item.cat ? 1 : 0);
    });
    var rest = picked.concat(pool);
    if (rest.length < 4) {
      DATA.forEach(function (x) {
        if (rest.length >= 6) return;
        if (x !== item && rest.indexOf(x) < 0 && x.cat === item.cat) rest.push(x);
      });
    }
    return rest.slice(0, 8);
  }

  function renderLbRelated() {
    var elRel = document.getElementById("lbRelated");
    if (!elRel || !currentItem) return;
    var rels = relatedOf(currentItem);
    if (rels.length < 2) { elRel.style.display = "none"; elRel.innerHTML = ""; return; }
    elRel.innerHTML = '<div class="lb-rel-head"><span>Complete the Look</span><small>Pairs well with this piece</small></div>' +
      '<div class="lb-rel-row">' + rels.map(function (r, ri) {
        return '<button type="button" class="lb-rel" data-rel="' + ri + '">' +
          '<img src="' + esc(r.thumb || "") + '" alt="' + esc(r.name) + '" loading="lazy" />' +
          '<span class="lb-rel-txt"><strong class="lb-rel-name">' + esc(r.name) + '</strong>' +
          (priceText(r.price) ? '<small>' + priceText(r.price) + '</small>' : '') +
          '</span></button>';
      }).join("") + '</div>';
    elRel.style.display = "block";
    elRel.querySelectorAll("[data-rel]").forEach(function (n) {
      n.addEventListener("click", function () { openRelated(rels[parseInt(n.dataset.rel, 10)]); });
    });
  }

  /* 点击推荐商品：直接在灯箱内切换，不重新滚动列表 */
  function openRelated(item) {
    if (!lb || !item) return;
    currentItem = item; shotIndex = 0;
    var idx = filtered.indexOf(item);
    if (idx >= 0) lbIndex = idx;
    renderLb();
    lb.classList.add("open"); document.body.style.overflow = "hidden";
    var side = document.querySelector(".lb-side");
    if (side) side.scrollTop = 0;
  }

  function renderLb() {
    if (!currentItem) return;
    lbTitle.textContent = currentItem.name;
    var pal = paletteInfo(currentItem._palette);
    var bits = [currentItem.catEn, (pal ? pal.en : ""), currentItem.size,
      (currentItem.count || 1) + " option" + (currentItem.count === 1 ? "" : "s")].filter(Boolean);
    lbDesc.textContent = bits.join(" · ");
    if (currentItem.desc) lbDesc.textContent += " — " + currentItem.desc;
    var priceEl = document.getElementById("lbPrice");
    if (priceEl) {
      var p = priceText(currentItem.price);
      priceEl.textContent = p || "";
      priceEl.style.display = p ? "block" : "none";
    }
    var ss = shots(currentItem);
    var html = '<div class="lb-mats-head"><span>Available Colors &amp; Sizes</span><span>' + ss.length + ' colors / sizes</span></div><div class="lb-mats">';
    ss.forEach(function (v, vi) {
      html += '<button type="button" class="lb-mini" data-v="' + vi + '">' +
        '<img src="' + esc(v.thumb || v.file) + '" alt="' + esc(v.name) + '" />' +
        '<span class="lb-mini-txt"><strong>' + esc(v.color ? (v.name.replace(/\s*-\s*[^-]+$/, "")) + " · " + v.color : v.name) + '</strong>' +
        '<small>' + esc(v.sku || "") + '</small></span></button>';
    });
    html += '</div>';
    lbProducts.innerHTML = html;
    lbProducts.querySelectorAll("[data-v]").forEach(function (n) {
      n.addEventListener("click", function () { shotIndex = parseInt(n.dataset.v, 10); showShot(); });
    });
    showShot();
    renderLbRelated();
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
    var ps = params.get("palette") || "";
    if (ps && PALETTES.some(function (p) { return p.slug === ps; })) {
      activeColor = ps;
      if (elColorDots) elColorDots.querySelectorAll("[data-cf]").forEach(function (x) {
        x.classList.toggle("active", (x.dataset.cf || "") === activeColor);
      });
      filtered = applyFilter("all", "");
      render(true);
    }
    var cs = params.get("cat") || "";
    if (cs && CATS.some(function (c) { return c.slug === cs; })) {
      var cb = elChips ? elChips.querySelector('[data-cat="' + cs + '"]') : null;
      if (cb) { elChips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("active"); }); cb.classList.add("active"); }
      filtered = applyFilter(cs, "");
      render(true);
    }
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
    if (cs || gs || hd || qs || gc) {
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
