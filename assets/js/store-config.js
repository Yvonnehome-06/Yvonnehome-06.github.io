/* Evonne Flora Co. — 全站商品上架开关
   2026-12-23 波比拍板：重编货盘期间，所有商品先下架，全站口径改为 C 端零售。
   上架时只需把 CATALOG_LIVE 改为 true 并发布，全站商品一次性恢复显示。
   后台商品库 site-admin/data/products.json 不在本开关影响范围内，可正常编辑。 */
window.CATALOG_LIVE = false;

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
    '<p class="eyebrow">New collection · coming soon</p>' +
    '<h2>We are refreshing the collection</h2>' +
    '<p>Every stem, greenery and finishing accent is being reviewed before it returns to the studio shop. ' +
    'While we put the new edit together, explore the look gallery for colour and styling ideas.</p>' +
    '<div class="hero-actions">' +
      '<a class="btn btn-primary" href="' + prefix + 'onsite.html">Explore the look gallery</a>' +
      '<a class="btn btn-ghost" href="' + prefix + 'contact.html">Get in touch</a>' +
    '</div>' +
  '</div>';
};

/* 静态商品卡与款式数的下架处理（不删除原 HTML，改 CATALOG_LIVE=true 即恢复） */
window.addEventListener("DOMContentLoaded", function () {
  if (window.CATALOG_LIVE !== false) return;
  document.querySelectorAll("[data-closed-hide], .season-badge, .decor-teasers").forEach(function (n) {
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
