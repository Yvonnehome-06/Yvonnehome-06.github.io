/* Evonne Flora Co. — shared colour-family engine.
   Single source of truth for mapping Chinese colour words to the 10
   product colour families (slugs shared with COLOUR_FAMILIES in main.js).
   Used by catalog.js (colour dots filter) and look.js (colour match section). */
(function () {
  "use strict";
  var FAMILIES = window.COLOUR_FAMILIES || [
    { slug: "white", name: "White & Ivory", sw: ["#E0D8C5", "#F2EFE7", "#F7F6F1"] },
    { slug: "green", name: "Green & Foliage", sw: ["#515D47", "#6B7A5E", "#849575"] },
    { slug: "pink", name: "Pink & Blush", sw: ["#CA7E83", "#D9A3A6", "#E7C7C8"] },
    { slug: "purple", name: "Purple & Lavender", sw: ["#745F8E", "#8E7BA6", "#A899BA"] },
    { slug: "yellow", name: "Yellow & Gold", sw: ["#C5952B", "#D8AC4C", "#E1BF75"] },
    { slug: "orange", name: "Orange & Autumn", sw: ["#9A5A31", "#C1713E", "#CD8D64"] },
    { slug: "blue", name: "Blue", sw: ["#5B82A2", "#7C9BB5", "#9CB3C7"] },
    { slug: "black", name: "Black & Brown", sw: ["#201E1D", "#2C2A28", "#464340"] },
    { slug: "red", name: "Red & Burgundy", sw: ["#7B3939", "#9E4A4A", "#B66464"] },
    { slug: "multi", name: "Mixed Palette", sw: ["#A4896B", "#B8A38B", "#CBBCAA"] }
  ];

  /* token -> family; longer tokens win, ties resolved by insertion order
     (green/pink/purple before yellow/white so 黄心绿 -> green, 粉紫 -> pink …) */
  var TOKENS = [];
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
      W[slug].forEach(function (t) { TOKENS.push([t, slug]); });
    });
    TOKENS.sort(function (a, b) { return b[0].length - a[0].length; });
  })();

  function famOf(s) {
    s = String(s || "");
    for (var i = 0; i < TOKENS.length; i++) {
      if (s.indexOf(TOKENS[i][0]) >= 0) return TOKENS[i][1];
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
  function countByFamily(data) {
    var counts = {};
    (data || []).forEach(function (x) {
      Object.keys(famsOf(x)).forEach(function (f) { counts[f] = (counts[f] || 0) + 1; });
    });
    return counts;
  }

  window.COLOUR_MAP = {
    families: FAMILIES,
    bySlug: function (slug) {
      for (var i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].slug === slug) return FAMILIES[i];
      return null;
    },
    famOf: famOf,
    famsOf: famsOf,
    countByFamily: countByFamily
  };
})();
