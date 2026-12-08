
  /* Hero — full-width colour-story banner carousel */
  (function () {
    var SLIDES = [
      { kicker: "Colour story · Pink & Blush", title: "Dusty Roses in a Dark Vase",
        desc: "Blushed pinks and old rose tones gathered in a charcoal vessel — a palette with just enough contrast to feel considered, never loud.",
        dots: [["Blush pink", "#CFBDAD"], ["Dusty rose", "#A5674D"], ["Noir vase", "#2C2A28"]],
        color: "pink", scene: "wedding",
        navBg: "rgba(64,48,36,.52)", img: "assets/img/hero/hero-dusty-rose.jpg", cap: "Pink & blush · table arrangement" },
      { kicker: "Colour story · Pink, Lilac & Green", title: "A Pastel Garden Ceremony",
        desc: "Blush, lilac, butter yellow and fresh greenery spilling over an outdoor frame — the soft, full look that photographs like a garden in May.",
        dots: [["Blush pink", "#BD948B"], ["Lilac", "#8E7BA6"], ["Butter yellow", "#BAB584"], ["Fresh green", "#71865A"], ["Powder blue", "#7C8AA0"]],
        color: "multi", scene: "wedding", dark: true,
        navBg: "rgba(38,42,26,.42)", img: "assets/img/hero/hero-garden-pastel.jpg", cap: "Mixed pastels · garden ceremony" },
      { kicker: "Colour story · Ivory & Olive", title: "The Hanging Garden Table",
        desc: "Ivory drapery, trailing foliage and a fruit-laden dessert table — a full, gathered look where the greenery does most of the talking.",
        dots: [["Green & Foliage", "#6B7A5E"], ["White & Ivory", "#F2EFE7"], ["Yellow & Gold", "#D8AC4C"]],
        color: "green", scene: "wedding",
        navBg: "rgba(74,66,48,.46)", img: "assets/img/hero/hero-green-aisle.jpg", cap: "Ivory & olive · dessert display" },
      { kicker: "Colour story · Black & Noir", title: "Ivory After Dark",
        desc: "White blooms against a candlelit, shadowed room — the kind of evening setup where light and depth do the work, and the flowers hold their own.",
        dots: [["Black & Noir", "#2C2A28"], ["White & Ivory", "#F2EFE7"]],
        color: "black", scene: "wedding", dark: true,
        navBg: "rgba(12,12,10,.5)", img: "assets/img/hero/hero-ivory-candle.jpg", cap: "Noir & ivory · evening table" }
    ];
    var i = 0, fadeT, autoT;
    var hero = document.getElementById("heroLook");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    SLIDES.forEach(function (s) { var im = new Image(); im.src = s.img; });

    function apply(s) {
      document.getElementById("lookKicker").textContent = s.kicker;
      document.getElementById("lookTitle").textContent = s.title;
      document.getElementById("lookDesc").textContent = s.desc;
      document.getElementById("lookDots").innerHTML = s.dots.map(function (d) {
        return '<span class="look-dot" style="background:' + d[1] + '" title="' + d[0] + '"></span>';
      }).join("");
      document.getElementById("lookCta").href = "onsite.html?color=" + s.color + "&scene=" + s.scene;
      hero.classList.toggle("hero-dark", !!s.dark);
      // 导航背景随首图色调变化（对标 Ling）
      document.body.style.setProperty("--nav-bg", s.navBg || "transparent");
      var img = document.getElementById("lookImg");
      img.src = s.img; img.alt = s.title + " — colour story by Evonne Flora Co.";
    }
    function go(n) {
      i = (n + SLIDES.length) % SLIDES.length;
      hero.classList.add("look-fading");
      clearTimeout(fadeT);
      fadeT = setTimeout(function () { apply(SLIDES[i]); hero.classList.remove("look-fading"); }, 380);
    }
    document.getElementById("lookPrev").addEventListener("click", function () { go(i - 1); poke(); });
    document.getElementById("lookNext").addEventListener("click", function () { go(i + 1); poke(); });
    function poke() {
      if (reduce) return;
      clearInterval(autoT);
      autoT = setInterval(function () { go(i + 1); }, 8000);
    }
    if (!reduce) { autoT = setInterval(function () { go(i + 1); }, 8000); }
    // 首页启用透明导航；滚出首图后恢复实底
    document.body.classList.add("has-hero-nav");
    var navLogo = document.getElementById("navLogoLight");
    function onScroll() {
      var past = window.scrollY > hero.offsetHeight - 90;
      document.body.classList.toggle("scrolled-past-hero", past);
      if (navLogo) navLogo.src = past ? "assets/img/logo-evonne.png" : "assets/img/logo-evonne-light.png";
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    apply(SLIDES[0]);
  })();
  