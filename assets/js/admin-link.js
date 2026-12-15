/* Evonne admin inline-edit bridge.
   当本机后台（127.0.0.1:8787）开着时，浏览真实网站会自动进入"在线编辑模式"：
   右下角出现后台连接条，每个商品卡悬浮出现「✎ 编辑」按钮，点击直接在后台
   打开该商品的编辑框。后台没开时本文件零副作用，访客完全看不到。 */
(function () {
  "use strict";
  var ADMIN = "http://127.0.0.1:8787";

  function ping() {
    try {
      var opts = { method: "GET" };
      if ("AbortController" in window) {
        var ctl = new AbortController();
        opts.signal = ctl.signal;
        setTimeout(function () { ctl.abort(); }, 1200);
      }
      return fetch(ADMIN + "/api/ping", opts)
        .then(function (r) { return r.ok; })
        .catch(function () { return false; });
    } catch (e) { return Promise.resolve(false); }
  }

  ping().then(function (ok) { if (ok) enable(); });

  function enable() {
    document.body.classList.add("admin-live");

    /* 右下角连接条 */
    var bar = document.createElement("div");
    bar.className = "admin-bar";
    bar.innerHTML =
      '<span class="admin-bar-dot"></span>' +
      '<span>后台已连接 · 悬浮商品卡可编辑</span>' +
      '<a href="' + ADMIN + '/?new=1" target="_blank" rel="noopener">＋ 新增</a>' +
      '<button type="button" class="admin-bar-x" aria-label="隐藏">✕</button>';
    bar.querySelector(".admin-bar-x").addEventListener("click", function () {
      bar.remove();
      document.body.classList.remove("admin-live");
    });
    document.body.appendChild(bar);

    /* 给每张商品卡注入编辑按钮（render 会整体重建 innerHTML，用 MutationObserver 跟随） */
    var catalog = document.getElementById("catalog");
    if (!catalog) return;
    function decorate() {
      catalog.querySelectorAll(".prod[data-pid]").forEach(function (cardEl) {
        if (!cardEl.dataset.pid || cardEl.querySelector(".admin-ed")) return;
        var b = document.createElement("button");
        b.type = "button";
        b.className = "admin-ed";
        b.textContent = "✎ 编辑";
        b.title = "在后台编辑此商品";
        /* 按钮自身的 listener 先于卡片冒泡 listener 执行，阻止冒泡避免同时打开灯箱 */
        b.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          window.open(ADMIN + "/?edit=" + encodeURIComponent(cardEl.dataset.pid), "_blank");
        });
        cardEl.appendChild(b);
      });
    }
    decorate();
    if ("MutationObserver" in window) {
      new MutationObserver(decorate).observe(catalog, { childList: true, subtree: true });
    }
  }
})();
