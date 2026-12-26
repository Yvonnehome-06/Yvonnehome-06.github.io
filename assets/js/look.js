/* Evonne Flora Co. — Look (set) page.
   Renders one on-site installation as a full set page: scene hero, every
   product used in that scene grouped by role, each linking into the catalog.
   Data: assets/js/onsite-data.js + onsite-products.js + look-links.js */
(function () {
  "use strict";

  var CASES = window.ONSITE_CASES || [];
  var COLORS = window.ONSITE_COLORS || [];
  var SCENES = window.ONSITE_SCENES || [];
  var PRODUCTS = window.LOOK_PRODUCTS || {};
  var LINKS = window.LOOK_LINKS || {};

  if (window.LOOKS_LIVE === false) {
    var el0 = document.getElementById("lookPage");
    if (el0 && window.storeLooksClosedHTML) el0.innerHTML = window.storeLooksClosedHTML();
    return;
  }
  var el = document.getElementById("lookPage");
  if (!el) return;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function bySlug(list, slug) {
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }
  function visibleCases() {
    return CASES.filter(function (x) { return !x.mergedInto && !x.hidden; });
  }
  function matGroups(x) {
    var m = x.materials || {};
    return Object.keys(m).map(function (g) {
      var grp = m[g];
      if (!grp || !grp.items || !grp.items.length) return null;
      return { key: g, label: grp.label || g, blurb: grp.blurb || "", items: grp.items };
    }).filter(Boolean);
  }

  var params = new URLSearchParams(location.search);
  var caseId = params.get("case");
  var x = visibleCases().filter(function (c) { return String(c.id) === String(caseId); })[0];

  if (!x) {
    el.innerHTML =
      '<div class="container set-empty">' +
      '<p class="eyebrow">On-site gallery</p><h1>This set page is not available</h1>' +
      '<p class="lead">The installation may have been re-grouped. Browse the gallery to find the look you need.</p>' +
      '<div class="hero-actions"><a class="btn btn-primary btn-lg" href="onsite.html">Open the gallery</a>' +
      '<a class="btn btn-ghost btn-lg" href="index.html">Back to home</a></div></div>';
    return;
  }

  var scene = bySlug(SCENES, x.scene);
  var groups = matGroups(x);
  var total = 0;
  groups.forEach(function (g) { total += g.items.length; });
  var shots = (x.images && x.images.length) ? x.images : [x.img];
  var CLOSED = window.CATALOG_LIVE === false;

  /* ---------- colour match (part 2: palettes that build this style) ---------- */
  var CM = window.COLOUR_MAP;
  var COLOUR_COUNTS = (CM && window.PRODUCT_AGG) ? CM.countByFamily(window.PRODUCT_AGG) : {};
  var COLOUR_BLURBS = {
    white:  "Ivory and cream carry the overall tone — hydrangea, garden roses and peonies in every white from snow to champagne.",
    green:  "The foliage base — eucalyptus, ruscus and grasses that give the set its structure and depth.",
    pink:   "Blush and rose tones for softness — as the lead colour, or as a gentle accent against ivory.",
    purple: "Lavender to grey-lilac — a quiet contrast that sits beautifully beside white blooms.",
    yellow: "Butter and gold tones — warm accents that lift ivory and cream palettes.",
    orange: "Terracotta and autumn shades for warm, seasonal styling.",
    blue:   "Dusty and powder blues — a cool counterpoint to cream and green.",
    black:  "Near-black and coffee tones for dramatic, moody installations.",
    red:    "Wine and burgundy depth — the classic register for winter and holiday sets.",
    multi:  "Colour-shift and blended tones for playful, layered looks."
  };
  var colourCards = (x.colors || []).map(function (slug, i) {
    var fam = CM ? CM.bySlug(slug) : null;
    if (!fam) return "";
    var cnt = COLOUR_COUNTS[slug] || 0;
    return '<a class="colour-card" href="products.html?color=' + esc(slug) + '">' +
      '<span class="cc-bars">' +
        '<i style="background:' + esc(fam.sw ? fam.sw[0] : "#ccc") + '"></i>' +
        '<i style="background:' + esc(fam.sw ? fam.sw[1] : "#bbb") + '"></i>' +
        '<i style="background:' + esc(fam.sw ? fam.sw[2] : "#ddd") + '"></i>' +
      '</span>' +
      '<span class="cc-role">' + (i === 0 ? "Main palette" : "Accent") + '</span>' +
      '<h3>' + esc(fam.name) + '</h3>' +
      '<p>' + esc(COLOUR_BLURBS[slug] || "") + '</p>' +
      '<span class="set-link">' + (cnt ? "Shop " + cnt + " styles" : "Shop this colour") + ' <em>→</em></span>' +
    '</a>';
  }).join("");
  var colourSection = colourCards
    ? '<section class="container set-colours">' +
      '<div class="section-head"><div><p class="eyebrow">Colour match</p>' +
      '<h2>Palettes that build this style</h2></div>' +
      '<span class="set-total">' + (x.colors || []).length + ' palettes</span></div>' +
      '<p class="set-cintro">Recreate this installation or restyle it — each palette below maps to a ready-to-shop colour family in our catalog.</p>' +
      '<div class="colour-cards">' + colourCards + '</div>' +
    '</section>'
    : "";

  /* ---------- hero ---------- */
  var dots = (x.colors || []).map(function (slug) {
    var c = bySlug(COLORS, slug);
    return c ? '<a class="look-dot" style="background:' + esc(c.hex) + '" title="' + esc(c.en) + '" href="onsite.html?color=' + esc(slug) + '"></a>' : '';
  }).join("");

  var thumbs = shots.length > 1 ? shots.map(function (s, i) {
    return '<button type="button" class="set-thumb' + (i === 0 ? " active" : "") + '" data-src="' + esc(s) + '"><img src="' + esc(s) + '" alt="" loading="lazy" /></button>';
  }).join("") : "";

  var heroEyebrow = esc(scene ? scene.en : "Installation") + (CLOSED ? "" : " · " + total + " materials");
  var heroActions = CLOSED
    ? '<a class="btn btn-primary btn-lg" href="onsite.html">More looks</a>' +
      '<a class="btn btn-ghost btn-lg" href="index.html">Back to home</a>'
    : '<a class="btn btn-primary btn-lg" href="contact.html?look=' + esc(x.id) + '">Ask about this look</a>' +
      '<a class="btn btn-ghost btn-lg" href="onsite.html' + (x.colors && x.colors[0] ? "?color=" + esc(x.colors[0]) : "") + '">More looks in this palette</a>';
  var heroNote = CLOSED
    ? "A real installation from our studio archive, shared as styling inspiration. Our new collection will be listed here soon."
    : "Every piece below is colour-verified and packed for transit. Colours and stem lengths can be adjusted to your palette — ask for a quote with your quantities.";

  el.innerHTML =
    '<div class="container set-crumb"><a href="index.html">Home</a><span>/</span>' +
    '<a href="onsite.html">Look Gallery</a><span>/</span><span>' + esc(x.title) + '</span></div>' +

    '<section class="container set-hero">' +
      '<div class="set-hero-media">' +
        '<img id="setHeroImg" src="' + esc(shots[0]) + '" alt="' + esc(x.title) + ' — installation by Evonne Flora Co." />' +
        (shots.length > 1 ? '<span class="set-shot-count">' + shots.length + ' views</span>' : "") +
      '</div>' +
      '<div class="set-hero-copy">' +
        '<p class="eyebrow">' + heroEyebrow + '</p>' +
        '<h1>' + esc(x.title) + '</h1>' +
        '<p class="lead">' + esc(x.desc || "") + '</p>' +
        '<div class="look-dots">' + dots + '</div>' +
        '<div class="hero-actions">' + heroActions + '</div>' +
        '<p class="set-note">' + heroNote + '</p>' +
      '</div>' +
    '</section>' +

    (thumbs ? '<div class="container set-thumbs">' + thumbs + '</div>' : "") +

    (CLOSED
      ? '<section class="container set-parts">' + (window.storeClosedHTML ? window.storeClosedHTML() : "") + '</section>'
      : '<section class="container set-parts">' +
      '<div class="section-head"><div><p class="eyebrow">Inside the look</p>' +
      '<h2>What makes up this set</h2></div>' +
      '<span class="set-total">' + groups.length + ' parts · ' + total + ' materials</span></div>' +
      groups.map(function (g, gi) {
        return '<div class="set-group">' +
          '<div class="set-group-head"><span class="set-gnum">' + String(gi + 1).padStart(2, "0") + '</span>' +
          '<h3>' + esc(g.label) + '</h3><span class="set-gcount">' + g.items.length + '</span></div>' +
          (g.blurb ? '<p class="set-gblurb">' + esc(g.blurb) + '</p>' : "") +
          '<div class="set-grid">' + g.items.map(function (it) {
            var p = PRODUCTS[it.k];
            if (!p) return "";
            var href = LINKS[it.k] || "";
            var inner =
              '<div class="set-pic"><img src="' + esc(p.t) + '" alt="' + esc(p.n) + '" loading="lazy" /></div>' +
              '<div class="set-pbody"><h4>' + esc(p.n) + '</h4>' +
              '<span class="set-pcn">' + esc(p.cn || p.c || "") + '</span>' +
              (it.role ? '<p class="set-role">' + esc(it.role) + '</p>' : "") +
              (href ? '<span class="set-link">View colours &amp; pricing <em>→</em></span>' : '<span class="set-link set-link-off">Ask us for this item</span>') +
              '</div>';
            return href
              ? '<a class="set-item" href="' + esc(href) + '">' + inner + '</a>'
              : '<div class="set-item set-item-static">' + inner + '</div>';
          }).join("") + '</div>' +
        '</div>';
      }).join("") +
    '</section>') +

    (CLOSED ? "" : colourSection) +

    '<section class="section section-soft"><div class="container">' +
      '<div class="section-head"><div><p class="eyebrow">Keep browsing</p><h2>More looks in this palette</h2></div>' +
      '<a class="link-arrow" href="onsite.html">All installations</a></div>' +
      '<div class="set-related">' + visibleCases().filter(function (c) {
        if (c.id === x.id) return false;
        return (c.colors || []).some(function (cc) { return (x.colors || []).indexOf(cc) >= 0; });
      }).slice(0, 6).map(function (c) {
        return '<a class="set-rel" href="look.html?case=' + esc(c.id) + '">' +
          '<img src="' + esc(c.thumb || c.img) + '" alt="' + esc(c.title) + '" loading="lazy" />' +
          '<span>' + esc(c.title) + '</span></a>';
      }).join("") + '</div>' +
    '</div></section>' +

    (CLOSED ? "" :
    '<section class="cta-band"><div class="container">' +
      '<h3>Need this look for your venue?</h3>' +
      '<p>Send the set name with your quantities and we will confirm availability, colour matching and packing.</p>' +
      '<div class="hero-actions"><a class="btn btn-primary btn-lg" href="contact.html?look=' + esc(x.id) + '">Request a quote for this set</a>' +
      '<a class="btn btn-ghost btn-lg" href="contact.html">Get in touch</a></div>' +
    '</div></section>');

  /* ---------- hero image switcher ---------- */
  var heroImg = document.getElementById("setHeroImg");
  var thumbWrap = document.querySelector(".set-thumbs");
  if (thumbWrap && heroImg) {
    thumbWrap.addEventListener("click", function (e) {
      var b = e.target.closest(".set-thumb");
      if (!b) return;
      heroImg.src = b.dataset.src;
      thumbWrap.querySelectorAll(".set-thumb").forEach(function (t) { t.classList.remove("active"); });
      b.classList.add("active");
    });
  }

  /* ---------- document title for sharing ---------- */
  document.title = x.title + " — Set Breakdown | Evonne Flora Co.";
  var meta = document.querySelector('meta[name="description"]');
  var desc = x.desc || (x.title + " — the full set of flowers, greenery and ceremony accents used in this installation by Evonne Flora Co.");
  if (meta) meta.setAttribute("content", desc);

  /* ---------- per-case Article schema (SEO / AI crawlers) ---------- */
  (function () {
    var old = document.getElementById("lookArticleSchema");
    if (old) old.parentNode.removeChild(old);
    var img = shots && shots[0] ? shots[0] : (x.img || "");
    var s = document.createElement("script");
    s.type = "application/ld+json";
    s.id = "lookArticleSchema";
    s.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": x.title,
      "description": desc,
      "image": /^https?:\/\//.test(img) ? img : new URL(img, location.href).href,
      "mainEntityOfPage": location.href,
      "author": { "@type": "Organization", "name": "Evonne Flora Co." },
      "publisher": { "@type": "Organization", "name": "Evonne Flora Co." }
    });
    document.head.appendChild(s);
  })();
})();
