/* HOMIYA — site interactions. Vanilla JS, zero dependencies. */

/* Social links — 唯一配置处（波比 2026-12-02 提供的 4 个主页）。
   换链接只改这里；所有页面页脚的 .footer-social 容器由下方代码自动填充。 */
var SOCIAL_LINKS = [
  { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61593851491179",
    icon: "M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" },
  { name: "Instagram", url: "https://www.instagram.com/yvon.ne6537/",
    icon: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" },
  { name: "TikTok", url: "https://www.tiktok.com/@yvonnebobi",
    icon: "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" },
  { name: "YouTube", url: "https://www.youtube.com/@Yvonne-bobi",
    icon: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" }
];

/* Mega menu — hover 展开详细分类。一处配置，注入到所有页面的导航。
   href 均为站内现成深链（?group= / ?q= / #slug / ?scene= / ?color=）。 */
var MEGA_MENU = [
  { nav: "Collections", cols: [
      { h: "Flowers & Greenery", links: [
          ["Roses", "products.html?group=flora#roses"], ["Hydrangeas", "products.html?group=flora#hydrangeas"],
          ["Peonies", "products.html?group=flora#peonies"], ["Lilies", "products.html?group=flora#lilies"],
          ["Orchids", "products.html?group=flora#orchids"], ["Chrysanthemums", "products.html?group=flora#chrysanthemums"],
          ["Baby's Breath", "products.html?group=flora#babys-breath"], ["Greenery & Leaves", "products.html?group=flora#greenery"],
          ["Garlands & Vines", "products.html?group=flora#garlands"], ["Other Blooms", "products.html?group=flora#others"]
      ]},
      { h: "Ceremony & Event Decor", links: [
          ["Candle Holders", "decor.html#candelabra"], ["Pillar Candles", "decor.html#candles"],
          ["Table Runners", "decor.html#runners"], ["Chair Decor", "decor.html#chair"],
          ["Dessert & Display", "decor.html#dessert"], ["Arches & Frames", "decor.html#frames"],
          ["Drapery & Backdrops", "decor.html#drapery"], ["Sheers & Tulle", "decor.html#sheers"],
          ["Ribbons & Accents", "decor.html#accents"], ["All decor →", "decor.html"]
      ]},
      { h: "Seasonal & Holiday", links: [
          ["Halloween Picks", "products.html?group=seasonal"], ["Valentine's Day", "products.html?holiday=valentine"],
          ["Christmas", "products.html?holiday=christmas"], ["Browse all seasons →", "seasonal.html"]
      ]}
    ], promo: { img: "assets/img/flowers/roses/roses-096.jpg", kicker: "The colour edit", title: "Roses in every tone", href: "products.html?group=flora#roses" } },
  { nav: "On-Site Gallery", cols: [
      { h: "By Setting", links: [
          ["Weddings", "onsite.html?scene=wedding"], ["Parties", "onsite.html?scene=party"],
          ["Store & Display", "onsite.html?scene=store"], ["All on-site looks →", "onsite.html"]
      ]},
      { h: "By Colour", links: [
          ["White & Ivory", "onsite.html?color=white"], ["Green & Foliage", "onsite.html?color=green"],
          ["Pink & Blush", "onsite.html?color=pink"], ["Purple & Lavender", "onsite.html?color=purple"],
          ["Yellow & Gold", "onsite.html?color=yellow"], ["Black & Noir", "onsite.html?color=black"]
      ]}
    ], promo: { img: "assets/img/hero/hero-dusty-rose.jpg", kicker: "Real installations", title: "See the looks on site", href: "onsite.html" } },
  { nav: "Studio", cols: [
      { h: "About the Studio", links: [
          ["Our story", "about.html"], ["How we verify quality", "quality.html"],
          ["Request a quote", "contact.html"], ["Contact us", "contact.html"]
      ]}
    ] },
  { nav: "Journal", cols: [
      { h: "Read", links: [
          ["All notes", "blog/index.html"], ["Colour guides", "blog/index.html"],
          ["Styling ideas", "blog/index.html"]
      ]}
    ] }
];

function buildMegaMenu() {
  var nav = document.getElementById("navLinks");
  if (!nav) return;
  MEGA_MENU.forEach(function (m) {
    var li = Array.prototype.find.call(nav.querySelectorAll(":scope > li"), function (x) {
      var a = x.querySelector(":scope > a");
      return a && a.textContent.trim() === m.nav;
    });
    if (!li) return;
    li.classList.add("has-mega");
    var cols = m.cols.map(function (c) {
      return '<div class="mega-col"><p class="mega-h">' + c.h + '</p><ul>' +
        c.links.map(function (l) { return '<li><a href="' + l[1] + '">' + l[0] + '</a></li>'; }).join("") +
        '</ul></div>';
    }).join("");
    var promo = m.promo
      ? '<div class="mega-promo"><a href="' + m.promo.href + '"><img src="' + m.promo.img + '" alt="" loading="lazy"><span class="mega-promo-body"><span class="mega-promo-k">' + m.promo.kicker + '</span><strong>' + m.promo.title + '</strong><span class="mega-promo-cta">Explore →</span></span></a></div>'
      : "";
    var panel = document.createElement("div");
    panel.className = "mega-panel";
    panel.innerHTML = '<div class="mega-inner">' + cols + promo + '</div>';
    li.appendChild(panel);
  });
}

// Current year in footer
document.addEventListener("DOMContentLoaded", function () {
  buildMegaMenu();
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Footer social icons — 从 SOCIAL_LINKS 一处配置渲染到所有页面
  var social = document.querySelector(".footer-social");
  if (social) {
    social.innerHTML = SOCIAL_LINKS.map(function (s) {
      return '<a class="social-link" href="' + s.url + '" target="_blank" rel="noopener noreferrer" aria-label="' + s.name + '" title="' + s.name + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + s.icon + '"></path></svg></a>';
    }).join("");
  }

  // Mobile nav toggle
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      links.classList.toggle("open");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { links.classList.remove("open"); });
    });
  }

  // Inquiry form -> Web3Forms (free, no backend). Replace access_key in HTML.
  var form = document.getElementById("inquiryForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = document.getElementById("formStatus");
      var data = new FormData(form);
      status.textContent = "Sending…";
      status.className = "form-status";
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: data
      })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.success) {
            status.textContent = "Thanks! We received your inquiry and will reply within 1 business day.";
            status.className = "form-status ok";
            form.reset();
          } else {
            status.textContent = "Something went wrong. Please email Yvonnehome2026@outlook.com directly.";
            status.className = "form-status err";
          }
        })
        .catch(function () {
          status.textContent = "Network error. Please email Yvonnehome2026@outlook.com directly.";
          status.className = "form-status err";
        });
    });
  }

  // Reveal on scroll — soft fade-up for .reveal blocks
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (!("IntersectionObserver" in window)) {
      revealEls.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
      revealEls.forEach(function (el) { io.observe(el); });
    }
  }
});
