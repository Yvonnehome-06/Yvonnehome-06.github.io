/* Evonne Flora Co. — site tools (consent + analytics + WhatsApp + i18n)
   Vanilla JS, zero dependencies. Injected on every page via main.js? No — added as its own script tag.
   Config: fill WEBSITE_ID after registering a FREE Umami Cloud site (https://cloud.umami.is).
   Everything else works even with an empty WEBSITE_ID (events are logged locally for verification). */
(function () {
  'use strict';

  /* ============================ CONFIG — edit here ============================ */
  var CONFIG = {
    WEBSITE_ID: 'f95665c5-9094-4e27-adcb-f3056607099f', // Evonne Flora Co. — Umami website id
    UMAMI_SCRIPT: 'https://cloud.umami.is/script.js',
    WA_NUMBER: '8618707746742'            // 与页脚一致：+86 187 0774 6742
  };
  /* =========================================================================== */

  var K = { lang: 'ev_lang', consent: 'ev_consent', country: 'ev_country', events: 'ev_events' };
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ============================ i18n dictionary ==============================
     key = exact English UI text (trimmed). value = { zh, fr, es }.
     Product names / case titles are intentionally NOT included (kept in English). */
  var DICT = {
    /* nav + CTA */
    "Collections": { zh: "产品系列", fr: "Collections", es: "Colecciones" },
    "Look Gallery": { zh: "实景画廊", fr: "Galerie de looks", es: "Galería de looks" },
    "Studio": { zh: "关于我们", fr: "Studio", es: "Estudio" },
    "Journal": { zh: "博客", fr: "Journal", es: "Diario" },
    "Contact": { zh: "联系我们", fr: "Contact", es: "Contacto" },
    "Shop All": { zh: "选购花材", fr: "Voir la collection", es: "Ver la colección" },
    "Request a quote": { zh: "索取报价", fr: "Demander un devis", es: "Solicitar presupuesto" },
    "Color Stories": { zh: "色系", fr: "Palettes de couleurs", es: "Paletas de color" },
    "Shop by Color": { zh: "按色系选购", fr: "Acheter par couleur", es: "Comprar por color" },
    "Shop All →": { zh: "浏览所有色系 →", fr: "Voir toutes les couleurs →", es: "Ver todos los colores →" },
    "Explore →": { zh: "探索 →", fr: "Découvrir →", es: "Explorar →" },
    /* 2026-12-26 新 6 类婚礼花艺分类 */
    "Bridal Bouquets": { zh: "新娘手捧花", fr: "Bouquets de mariée", es: "Ramos de novia" },
    "Boutonnieres & Corsages": { zh: "胸花腕花套装", fr: "Ensembles boutonnières et corsages", es: "Sets de boutonnière y corsage" },
    "Boutonnieres and Corsages": { zh: "胸花腕花套装", fr: "Ensembles boutonnières et corsages", es: "Sets de boutonnière y corsage" },
    "Wedding Flower Packages": { zh: "婚礼花艺套装", fr: "Ensembles floraux de mariage", es: "Arreglos florales de boda" },
    "Welcome Sign Florals": { zh: "婚礼迎宾牌花艺套装", fr: "Fleurs pour panneau d'accueil", es: "Flores para cartel de bienvenida" },
    "Vase Arrangements": { zh: "婚礼瓶花", fr: "Arrangements en vase de mariage", es: "Arreglos en jarrón de boda" },
    "Aisle Decor & Ceremony Flowers": { zh: "婚礼路引花艺", fr: "Fleurs d'allée et de cérémonie", es: "Flores de pasillo y ceremonia" },
    "Aisle Decor and Ceremony Flowers": { zh: "婚礼路引花艺", fr: "Fleurs d'allée et de cérémonie", es: "Flores de pasillo y ceremonia" },
    /* 4 色系（欧美常用色名） */
    "Blush & Rose Pink": { zh: "浪漫粉色", fr: "Rose poudré et rosé", es: "Rosa empolvado y rosado" },
    "Terracotta & Earth Tones": { zh: "复古大地色", fr: "Terracotta et tons terreux", es: "Terracota y tonos tierra" },
    "Classic Red & Burgundy": { zh: "热情红色", fr: "Rouge classique et bordeaux", es: "Rojo clásico y burdeos" },
    "Lavender & Lilac": { zh: "薰衣草紫色", fr: "Lavande et lilas", es: "Lavanda y lila" },
    "Find your wedding flowers": { zh: "挑选婚礼花艺", fr: "Choisissez vos fleurs de mariage", es: "Elige tus flores de boda" },
    /* mega menu */
    "Flowers & Greenery": { zh: "鲜花与绿植", fr: "Fleurs et verdure", es: "Flores y verde" },
    "Roses": { zh: "玫瑰", fr: "Roses", es: "Rosas" },
    "Hydrangeas": { zh: "绣球", fr: "Hortensias", es: "Hortensias" },
    "Peonies": { zh: "牡丹/芍药", fr: "Pivoines", es: "Peonías" },
    "Lilies": { zh: "百合", fr: "Lys", es: "Lirios" },
    "Orchids": { zh: "兰花", fr: "Orchidées", es: "Orquídeas" },
    "Chrysanthemums": { zh: "菊花", fr: "Chrysanthèmes", es: "Crisantemos" },
    "Baby's Breath": { zh: "满天星", fr: "Gypsophile", es: "Neblina" },
    "Greenery & Leaves": { zh: "绿植与叶片", fr: "Verdure et feuilles", es: "Verde y hojas" },
    "Garlands & Vines": { zh: "花环与藤蔓", fr: "Guirlandes et lianes", es: "Guirnaldas y enredaderas" },
    "Other Blooms": { zh: "其他花材", fr: "Autres fleurs", es: "Otras flores" },
    "Ceremony & Event Decor": { zh: "典礼与活动装饰", fr: "Décor de cérémonie", es: "Decoración de eventos" },
    "Candle Holders": { zh: "烛台", fr: "Bougeoirs", es: "Candelabros" },
    "Pillar Candles": { zh: "柱状蜡烛", fr: "Bougies pilier", es: "Velas columna" },
    "Table Runners": { zh: "桌旗", fr: "Chemins de table", es: "Caminos de mesa" },
    "Chair Decor": { zh: "椅背装饰", fr: "Décor de chaises", es: "Decoración de sillas" },
    "Dessert & Display": { zh: "甜品与陈列", fr: "Dessert et présentoir", es: "Postres y vitrinas" },
    "Arches & Frames": { zh: "拱门与框架", fr: "Arches et cadres", es: "Arcos y marcos" },
    "Drapery & Backdrops": { zh: "帷幔与背景", fr: "Drapés et fonds", es: "Cortinajes y fondos" },
    "Sheers & Tulle": { zh: "薄纱", fr: "Voiles et tulle", es: "Velos y tul" },
    "Ribbons & Accents": { zh: "丝带与点缀", fr: "Rubans et accents", es: "Cintas y accesorios" },
    "All decor →": { zh: "全部装饰 →", fr: "Toute la déco →", es: "Toda la decoración →" },
    "Seasonal & Holiday": { zh: "季节与节日", fr: "Saisonnier et fêtes", es: "Temporada y fiestas" },
    "Halloween Picks": { zh: "万圣节精选", fr: "Sélection Halloween", es: "Selección Halloween" },
    "Valentine's Day": { zh: "情人节", fr: "Saint-Valentin", es: "Día de San Valentín" },
    "Christmas": { zh: "圣诞节", fr: "Noël", es: "Navidad" },
    "Browse all seasons →": { zh: "浏览所有节日 →", fr: "Voir toutes les saisons →", es: "Ver todas las temporadas →" },
    "By Occasion": { zh: "按场景", fr: "Par cadre", es: "Por entorno" },
    "Weddings": { zh: "婚礼", fr: "Mariages", es: "Bodas" },
    "Parties": { zh: "派对", fr: "Fêtes", es: "Fiestas" },
    "Store & Display": { zh: "店铺与陈列", fr: "Boutique et vitrine", es: "Tienda y vitrina" },
    "All Inspiration →": { zh: "全部现场案例 →", fr: "Tous les looks sur site →", es: "Todos los looks →" },
    "By Color": { zh: "按颜色", fr: "Par couleur", es: "Por color" },
    "White & Ivory": { zh: "白色与象牙", fr: "Blanc et ivoire", es: "Blanco y marfil" },
    "Green & Foliage": { zh: "绿色与绿叶", fr: "Vert et feuillage", es: "Verde y follaje" },
    "Pink & Blush": { zh: "粉色与腮红", fr: "Rose et poudré", es: "Rosa y rosado" },
    "Purple & Lavender": { zh: "紫色与薰衣草", fr: "Violet et lavande", es: "Violeta y lavanda" },
    "Yellow & Gold": { zh: "黄色与金色", fr: "Jaune et or", es: "Amarillo y oro" },
    "Black & Noir": { zh: "黑色", fr: "Noir", es: "Negro" },
    "Orange & Autumn": { zh: "橙色与秋色", fr: "Orange et automne", es: "Naranja y otoño" },
    "Blue": { zh: "蓝色", fr: "Bleu", es: "Azul" },
    "Red & Burgundy": { zh: "红色与酒红", fr: "Rouge et bordeaux", es: "Rojo y burdeos" },
    "Mixed Palette": { zh: "混色", fr: "Palette mixte", es: "Paleta mixta" },
    "About the Studio": { zh: "关于工作室", fr: "À propos du studio", es: "Sobre el estudio" },
    "Our story": { zh: "我们的故事", fr: "Notre histoire", es: "Nuestra historia" },
    "Our Quality Check": { zh: "我们如何把关品质", fr: "Notre contrôle qualité", es: "Cómo verificamos la calidad" },
    "Contact us": { zh: "联系我们", fr: "Nous contacter", es: "Contáctanos" },
    "Read": { zh: "阅读", fr: "Lire", es: "Leer" },
    "All notes": { zh: "全部文章", fr: "Tous les articles", es: "Todas las notas" },
    "Color Guides": { zh: "色彩指南", fr: "Guides couleurs", es: "Guías de color" },
    "Styling ideas": { zh: "搭配灵感", fr: "Idées de style", es: "Ideas de estilo" },
    "Shop the palettes": { zh: "色系精选", fr: "Sélection couleur", es: "Selección de color" },
    "The colour edit": { zh: "色彩精选", fr: "La sélection couleur", es: "Selección de color" },
    "Roses in every tone": { zh: "各种色调的玫瑰", fr: "Roses dans tous les tons", es: "Rosas en todos los tonos" },
    "Real installations": { zh: "真实案例", fr: "Installations réelles", es: "Instalaciones reales" },
    "See the looks on site": { zh: "查看现场案例", fr: "Voir les looks sur site", es: "Ver los looks" },
    /* footer */
    "Explore": { zh: "探索", fr: "Explorer", es: "Explorar" },
    "Product Catalog": { zh: "产品目录", fr: "Catalogue produits", es: "Catálogo de productos" },
    "Project Showcase": { zh: "项目展示", fr: "Projets réalisés", es: "Proyectos" },
    "About Us": { zh: "关于我们", fr: "À propos", es: "Nosotros" },
    "Contact Us": { zh: "联系我们", fr: "Contact", es: "Contáctanos" },
    "Follow us": { zh: "关注我们", fr: "Suivez-nous", es: "Síguenos" },
    /* home — trust strip */
    "Why work with us": { zh: "为什么选择我们", fr: "Pourquoi nous choisir", es: "Por qué elegirnos" },
    "Colour verified. Sample checked. Packed for the journey.": { zh: "颜色核验，样品检查，安全包装运输。", fr: "Couleurs vérifiées. Échantillons contrôlés. Emballage sûr.", es: "Colores verificados. Muestras revisadas. Embalaje seguro." },
    "Colour, batch to batch": { zh: "批次之间，颜色一致", fr: "Couleur, d'un lot à l'autre", es: "Color, lote a lote" },
    "Shades matched along the line, so one order looks like the last.": { zh: "同一系列色调统一，每批订单颜色一致。", fr: "Teintes assorties dans la gamme, pour un rendu identique à chaque commande.", es: "Tonos uniformes en la línea, para que cada pedido se vea igual." },
    "Checked in person": { zh: "亲自检验", fr: "Contrôlé en personne", es: "Revisado en persona" },
    "Samples inspected before a line joins the collection.": { zh: "每个系列入选前都经过样品检验。", fr: "Échantillons inspectés avant l'ajout d'une gamme.", es: "Muestras revisadas antes de añadir una línea." },
    "Ships worldwide": { zh: "全球发货", fr: "Expédition mondiale", es: "Envío a todo el mundo" },
    "Transit-safe packing, from our studio to your venue.": { zh: "防运输损坏包装，从工作室直达您的场地。", fr: "Emballage sûr pour le transport, du studio à votre lieu.", es: "Embalaje seguro, del estudio a su recinto." },
    /* home — sections */
    "Color Inspiration": { zh: "色彩灵感", fr: "Inspiration couleur", es: "Inspiración de color" },
    "Start with a color palette": { zh: "从一个色彩故事开始", fr: "Commencez par une palette", es: "Empieza con una paleta" },
    "Browse all looks": { zh: "浏览全部案例", fr: "Voir tous les looks", es: "Ver todos los looks" },
    "Shop the look": { zh: "照着案例选", fr: "Copier le look", es: "Comprar el look" },
    "A full scene, down to the last stem": { zh: "完整场景，精细到每一枝", fr: "Une scène complète, jusqu'au dernier brin", es: "Una escena completa, hasta la última rama" },
    "All complete looks": { zh: "全部成套案例", fr: "Tous les looks complets", es: "Todos los looks completos" },
    "By occasion": { zh: "按用途", fr: "Par occasion", es: "Por ocasión" },
    "Where are you dressing?": { zh: "您要布置什么场合？", fr: "Quel est votre événement ?", es: "¿Qué evento va a decorar?" },
    "See all installations": { zh: "查看全部案例", fr: "Voir toutes les installations", es: "Ver todas las instalaciones" },
    "Weddings & Ceremonies": { zh: "婚礼与典礼", fr: "Mariages et cérémonies", es: "Bodas y ceremonias" },
    "Parties & Celebrations": { zh: "派对与庆典", fr: "Fêtes et célébrations", es: "Fiestas y celebraciones" },
    "Store & Window Displays": { zh: "店铺与橱窗", fr: "Boutique et vitrines", es: "Tienda y escaparates" },
    "The collection": { zh: "产品系列", fr: "La collection", es: "La colección" },
    "Then find the materials": { zh: "再挑选材料", fr: "Puis choisissez les matériaux", es: "Luego elija los materiales" },
    "See all products": { zh: "查看全部产品", fr: "Voir tous les produits", es: "Ver todos los productos" },
    "Flowers & Greenery": { zh: "鲜花与绿植", fr: "Fleurs et verdure", es: "Flores y verde" },
    "Start a project": { zh: "开启一个项目", fr: "Démarrer un projet", es: "Iniciar un proyecto" },
    "Tell us what you are planning": { zh: "告诉我们您的计划", fr: "Dites-nous votre projet", es: "Cuéntenos su proyecto" },
    "Get in touch": { zh: "联系我们", fr: "Nous contacter", es: "Contáctanos" },
    "Explore the gallery": { zh: "浏览实景画廊", fr: "Voir la galerie", es: "Ver la galería" },
    "See the look →": { zh: "查看这个案例 →", fr: "Voir ce look →", es: "Ver este look →" },
    "Explore this palette": { zh: "探索这个色彩故事", fr: "Découvrir cette palette", es: "Explorar esta paleta" },
    "Ask about this look": { zh: "咨询这个案例", fr: "Se renseigner sur ce look", es: "Consultar sobre este look" },
    "All rights reserved.": { zh: "版权所有。", fr: "Tous droits réservés.", es: "Todos los derechos reservados." },
    "Artificial florals · Shipped worldwide": { zh: "仿真花艺 · 全球配送", fr: "Fleurs artificielles · Livraison mondiale", es: "Flores artificiales · Envío mundial" }
  };

  var lang = lsGet(K.lang, 'en');
  if (['en', 'zh', 'fr', 'es'].indexOf(lang) < 0) lang = 'en';
  var origText = new WeakMap(); // TextNode -> original English

  function translate(s) {
    if (lang === 'en') return s;
    var key = s.trim();
    var row = DICT[key];
    return (row && row[lang]) ? row[lang] : s;
  }
  function handleText(n) {
    if (!n.nodeValue || !n.nodeValue.trim()) return;
    var p = n.parentElement;
    if (p && p.closest && p.closest('script,style,noscript,[data-no-i18n]')) return;
    var current = n.nodeValue;
    var original = origText.has(n) ? origText.get(n) : current;
    origText.set(n, original);
    var lead = (current.match(/^\s*/) || [''])[0];
    var tail = (current.match(/\s*$/) || [''])[0];
    var next = lead + translate(original) + tail;
    if (next !== current) n.nodeValue = next;
  }
  function applyNode(node) {
    if (!node) return;
    if (node.nodeType === 3) { handleText(node); return; }
    if (node.nodeType !== 1) return;
    if (node.matches && node.matches('script,style,noscript,[data-no-i18n]')) return;
    if (!document.createTreeWalker) return;
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode: function (t) {
        if (!t.nodeValue || !t.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var el = t.parentElement;
        if (el && el.closest && el.closest('script,style,noscript,[data-no-i18n]')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var t; while ((t = w.nextNode())) handleText(t);
  }
  function applyAll() { applyNode(document.body); }

  function setLang(newLang) {
    lang = newLang;
    lsSet(K.lang, lang);
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : lang);
    applyAll();
    updateDock();
    if (consentEl) buildConsentText();
    track('lang_change', { lang: lang });
  }

  /* ============================ analytics =================================== */
  var analyticsReady = false;
  function logEvent(name, data) {
    try {
      var arr = JSON.parse(localStorage.getItem(K.events) || '[]');
      arr.push({ t: Date.now(), name: name, data: data || {} });
      if (arr.length > 300) arr = arr.slice(-300);
      localStorage.setItem(K.events, JSON.stringify(arr));
    } catch (e) {}
  }
  function track(name, data) {
    logEvent(name, data); // always log locally (verification + future backup)
    if (analyticsReady && window.umami && window.umami.track) {
      try { window.umami.track(name, data || {}); } catch (e) {}
    }
  }
  function initAnalytics() {
    if (analyticsReady) return;
    if (!CONFIG.WEBSITE_ID) return; // not configured yet — skip script, keep local log
    analyticsReady = true;
    var s = document.createElement('script');
    s.defer = true;
    s.src = CONFIG.UMAMI_SCRIPT;
    s.setAttribute('data-website-id', CONFIG.WEBSITE_ID);
    document.head.appendChild(s);
  }
  function fetchCountry() {
    if (lsGet(K.country, '')) return; // already stored
    try {
      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 8000);
      fetch('https://ipwho.is/', ctrl ? { signal: ctrl.signal } : {})
        .then(function (r) { return r.json(); })
        .then(function (j) {
          clearTimeout(timer);
          if (j && j.success) {
            var val = JSON.stringify({ country: j.country, code: j.country_code });
            lsSet(K.country, val);
            track('visitor_country', { country: j.country, code: j.country_code });
          }
        })
        .catch(function () { clearTimeout(timer); });
    } catch (e) {}
  }

  /* ============================ consent banner ============================== */
  var CONSENT_TEXT = {
    en: { msg: 'We use anonymous visit data (country, pages viewed, products clicked) to improve the site. Continue?', yes: 'Accept', no: 'Decline', tip: 'You can change this anytime via the privacy button.' },
    zh: { msg: '我们会收集匿名访问数据（国家、浏览页面、点击的产品）以改进网站。是否同意？', yes: '同意', no: '拒绝', tip: '您可随时通过隐私按钮更改。' },
    fr: { msg: 'Nous utilisons des données de visite anonymes (pays, pages vues, produits consultés) pour améliorer le site. Continuer ?', yes: 'Accepter', no: 'Refuser', tip: 'Modifiable à tout moment via le bouton confidentialité.' },
    es: { msg: 'Usamos datos de visita anónimos (país, páginas vistas, productos consultados) para mejorar el sitio. ¿Continuar?', yes: 'Aceptar', no: 'Rechazar', tip: 'Puede cambiarlo en cualquier momento con el botón de privacidad.' }
  };
  var consentEl = null;
  function buildConsentText() {
    if (!consentEl) return;
    var t = CONSENT_TEXT[lang] || CONSENT_TEXT.en;
    var msg = consentEl.querySelector('.ev-consent-msg');
    var yes = consentEl.querySelector('.ev-consent-yes');
    var no = consentEl.querySelector('.ev-consent-no');
    var tip = consentEl.querySelector('.ev-consent-tip');
    if (msg) msg.textContent = t.msg;
    if (yes) yes.textContent = t.yes;
    if (no) no.textContent = t.no;
    if (tip) tip.textContent = t.tip;
  }
  function buildConsent() {
    consentEl = document.createElement('div');
    consentEl.className = 'ev-consent';
    consentEl.setAttribute('data-no-i18n', '');
    consentEl.innerHTML =
      '<div class="ev-consent-body">' +
        '<p class="ev-consent-msg"></p>' +
        '<p class="ev-consent-tip"></p>' +
      '</div>' +
      '<div class="ev-consent-actions">' +
        '<button type="button" class="ev-consent-no"></button>' +
        '<button type="button" class="ev-consent-yes"></button>' +
      '</div>';
    consentEl.querySelector('.ev-consent-yes').addEventListener('click', function () {
      lsSet(K.consent, 'accepted');
      track('consent', { choice: 'accepted' });
      initAnalytics();
      fetchCountry();
      hideConsent();
    });
    consentEl.querySelector('.ev-consent-no').addEventListener('click', function () {
      lsSet(K.consent, 'declined');
      hideConsent();
    });
    document.body.appendChild(consentEl);
    buildConsentText();
  }
  function hideConsent() { if (consentEl) { consentEl.style.display = 'none'; } }
  function showConsent() { if (consentEl) { consentEl.style.display = 'flex'; } }

  /* ============================ WhatsApp + lang dock ======================== */
  var LANG_LABEL = { en: 'EN', zh: '中', fr: 'FR', es: 'ES' };
  var LANG_TITLE = { en: 'Select your language', zh: '选择语言', fr: 'Choisissez votre langue', es: 'Seleccione su idioma' };
  var LANG_SUB = {
    en: 'Choose how this website is displayed to you.',
    zh: '选择网站的显示语言。',
    fr: 'Choisissez la langue d’affichage de ce site.',
    es: 'Elija el idioma de visualización de este sitio.'
  };
  var WA_PRE = {
    en: "Hello Evonne Flora Co., I'd like to ask about your artificial flowers and greenery.",
    zh: "你好 Evonne Flora Co.，我想咨询你们的人造花与绿植。",
    fr: "Bonjour Evonne Flora Co., je voudrais me renseigner sur vos fleurs artificielles.",
    es: "Hola Evonne Flora Co., me gustaría consultar sobre sus flores artificiales."
  };
  var dockEl = null;
  var langModal = null;
  function waHref() {
    return 'https://wa.me/' + CONFIG.WA_NUMBER + '?text=' + encodeURIComponent(WA_PRE[lang] || WA_PRE.en);
  }
  function updateDock() {
    if (!dockEl) return;
    var lab = dockEl.querySelector('.ev-lang-current');
    if (lab) lab.textContent = LANG_LABEL[lang];
    var wa = dockEl.querySelector('.ev-wa');
    if (wa) wa.setAttribute('href', waHref());
    if (langModal) {
      langModal.querySelectorAll('.ev-lang-opt').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-lang') === lang);
      });
      var t = langModal.querySelector('.ev-lang-modal-title');
      if (t) t.textContent = LANG_TITLE[lang] || LANG_TITLE.en;
      var s = langModal.querySelector('.ev-lang-modal-sub');
      if (s) s.textContent = LANG_SUB[lang] || LANG_SUB.en;
      // close button label stays localised
      var c = langModal.querySelector('.ev-lang-modal-close');
      if (c) c.textContent = lang === 'zh' ? '关闭' : (lang === 'fr' ? 'Fermer' : (lang === 'es' ? 'Cerrar' : 'Close'));
    }
  }
  function buildLangModal() {
    langModal = document.createElement('div');
    langModal.className = 'ev-lang-modal';
    langModal.setAttribute('data-no-i18n', '');
    langModal.style.display = 'none';
    var opts = [['en', 'English', 'EN'], ['zh', '中文', '中'], ['fr', 'Français', 'FR'], ['es', 'Español', 'ES']].map(function (o) {
      return '<button type="button" class="ev-lang-opt" data-lang="' + o[0] + '">' +
        '<span class="ev-lang-flag">' + o[2] + '</span>' +
        '<span class="ev-lang-name">' + o[1] + '</span>' +
        '<span class="ev-lang-check">✓</span>' +
      '</button>';
    }).join('');
    langModal.innerHTML =
      '<div class="ev-lang-modal-card" role="dialog" aria-modal="true" aria-label="Language">' +
        '<button type="button" class="ev-lang-modal-close" aria-label="Close">✕</button>' +
        '<div class="ev-lang-modal-eyebrow">Evonne Flora Co.</div>' +
        '<div class="ev-lang-modal-title">Select your language</div>' +
        '<div class="ev-lang-modal-sub">Choose how this website is displayed to you.</div>' +
        '<div class="ev-lang-modal-opts">' + opts + '</div>' +
      '</div>';
    document.body.appendChild(langModal);
    // backdrop click to close
    langModal.addEventListener('click', function (e) {
      if (e.target === langModal) langModal.style.display = 'none';
    });
    langModal.querySelector('.ev-lang-modal-close').addEventListener('click', function () {
      langModal.style.display = 'none';
    });
    langModal.querySelectorAll('.ev-lang-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        setLang(b.getAttribute('data-lang'));
        langModal.style.display = 'none';
        try { document.dispatchEvent(new CustomEvent('evlangchange', { detail: { lang: b.getAttribute('data-lang') } })); } catch (e) {}
      });
    });
  }
  function buildDock() {
    dockEl = document.createElement('div');
    dockEl.className = 'ev-dock';
    dockEl.setAttribute('data-no-i18n', '');
    dockEl.innerHTML =
      '<button type="button" class="ev-lang-btn" aria-label="Change language" title="Change language">' +
        '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="#6B7A5E" stroke-width="1.6"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9S14.6 18.4 12 21c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z" fill="none" stroke="#6B7A5E" stroke-width="1.4"/></svg>' +
        '<span class="ev-lang-current">EN</span>' +
      '</button>' +
      '<a class="ev-wa" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">' +
        '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path fill="#fff" d="M16.04 3C8.83 3 3 8.82 3 16.02c0 2.3.6 4.55 1.75 6.52L3 29l6.6-1.72A12.9 12.9 0 0 0 16.04 29C23.25 29 29 23.18 29 16.02 29 8.82 23.25 3 16.04 3zm0 23.4c-2.1 0-4.16-.57-5.96-1.64l-.43-.26-3.9 1.02 1.04-3.8-.28-.44A10.7 10.7 0 0 1 5.2 16.02C5.2 9.96 9.98 5.2 16.04 5.2s10.84 4.76 10.84 10.82S22.1 26.4 16.04 26.4zm5.94-8.1c-.33-.17-1.94-.96-2.24-1.07-.3-.11-.51-.17-.73.17-.22.33-.83 1.07-1.02 1.29-.19.22-.38.25-.71.08-.33-.17-1.39-.51-2.65-1.63-.98-.88-1.64-1.96-1.83-2.29-.19-.33-.02-.5.14-.67.15-.15.33-.38.5-.58.17-.19.22-.33.33-.55.11-.22.06-.42-.03-.58-.08-.17-.73-1.75-1-2.39-.26-.63-.53-.54-.73-.55h-.62c-.22 0-.58.08-.89.42-.3.33-1.14 1.12-1.14 2.72s1.17 3.15 1.33 3.37c.17.22 2.3 3.5 5.57 4.92.78.33 1.38.53 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.94-.79 2.22-1.56.27-.77.27-1.43.19-1.56-.08-.14-.3-.22-.63-.39z"/></svg>' +
      '</a>' +
      '<button type="button" class="ev-privacy" aria-label="Privacy settings" title="Privacy settings">⚙</button>';
    document.body.appendChild(dockEl);

    buildLangModal();
    var langBtn = dockEl.querySelector('.ev-lang-btn');
    langBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      langModal.style.display = 'flex';
      track('lang_modal_open', {});
    });
    // ESC to close
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && langModal && langModal.style.display === 'flex') langModal.style.display = 'none';
    });
    dockEl.querySelector('.ev-wa').addEventListener('click', function () { track('whatsapp_click', {}); });
    dockEl.querySelector('.ev-privacy').addEventListener('click', function (e) {
      e.stopPropagation();
      showConsent();
    });
    // avoid overlapping the local-admin floating button in ?admin=1 mode
    try {
      if (/[?&]admin=1/.test(location.search)) dockEl.classList.add('ev-dock-raised');
    } catch (e) {}
    updateDock();
  }

  /* ============================ delegated product click ===================== */
  function onDocClick(e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var card = t.closest('.prod[data-pid]');
    if (card) {
      var h = card.querySelector('h3');
      track('product_click', { pid: card.getAttribute('data-pid'), name: h ? h.textContent : '' });
    }
  }

  /* ============================ boot ======================================== */
  function injectStyle() {
    var css = '' +
      '.ev-consent{position:fixed;left:0;right:0;bottom:0;z-index:9000;display:flex;gap:18px;align-items:center;justify-content:space-between;flex-wrap:wrap;' +
        'padding:14px 24px;background:#F7F4EE;color:#22201C;border-top:1px solid #E3DCCB;box-shadow:0 -6px 24px rgba(0,0,0,.08);' +
        'font:14px/1.5 Inter,system-ui,Arial,sans-serif;}' +
      '.ev-consent-body{flex:1;min-width:260px;}' +
      '.ev-consent-msg{margin:0;font-weight:600;}' +
      '.ev-consent-tip{margin:3px 0 0;font-size:12px;color:#6b675e;}' +
      '.ev-consent-actions{display:flex;gap:10px;}' +
      '.ev-consent-actions button{cursor:pointer;font:inherit;font-size:13px;padding:9px 18px;border-radius:999px;border:1px solid #22201C;}' +
      '.ev-consent-yes{background:#22201C;color:#fff;}' +
      '.ev-consent-no{background:transparent;color:#22201C;}' +
      '.ev-dock{position:fixed;right:20px;bottom:20px;z-index:8500;display:flex;flex-direction:column;align-items:flex-end;gap:12px;font:14px/1 Inter,system-ui,Arial,sans-serif;}' +
      '.ev-dock-raised{bottom:120px;}' +
      '.ev-wa{display:flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:50%;background:#25D366;' +
        'box-shadow:0 6px 18px rgba(0,0,0,.25);transition:transform .2s;}' +
      '.ev-wa:hover{transform:scale(1.06);}' +
      '.ev-lang-btn{cursor:pointer;display:flex;align-items:center;gap:7px;background:#F7F4EE;color:#22201C;border:1px solid #E3DCCB;border-radius:999px;' +
        'padding:10px 15px;font:inherit;font-size:13px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.12);transition:transform .2s;}' +
      '.ev-lang-btn:hover{transform:scale(1.05);}' +
      '.ev-lang-modal{position:fixed;inset:0;z-index:9500;display:none;align-items:center;justify-content:center;padding:20px;' +
        'background:rgba(34,32,28,.55);backdrop-filter:blur(3px);}' +
      '.ev-lang-modal-card{position:relative;width:min(420px,100%);background:#F7F4EE;border:1px solid #E3DCCB;border-radius:14px;' +
        'padding:34px 32px 28px;box-shadow:0 20px 60px rgba(0,0,0,.28);font:14px/1.5 Inter,system-ui,Arial,sans-serif;color:#22201C;' +
        'transform:translateY(0);animation:evIn .22s ease;}' +
      '@keyframes evIn{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}' +
      '.ev-lang-modal-close{position:absolute;top:14px;right:16px;cursor:pointer;background:transparent;border:0;' +
        'font-size:17px;color:#6b675e;line-height:1;}' +
      '.ev-lang-modal-eyebrow{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#6B7A5E;margin-bottom:8px;}' +
      '.ev-lang-modal-title{font-family:"Playfair Display",Georgia,serif;font-size:27px;line-height:1.15;margin:0 0 6px;color:#22201C;}' +
      '.ev-lang-modal-sub{font-size:13px;color:#6b675e;margin:0 0 22px;}' +
      '.ev-lang-modal-opts{display:flex;flex-direction:column;gap:10px;}' +
      '.ev-lang-opt{cursor:pointer;display:flex;align-items:center;gap:14px;width:100%;padding:13px 15px;text-align:left;' +
        'background:#fff;border:1px solid #E3DCCB;border-radius:9px;font:inherit;font-size:15px;color:#22201C;transition:border-color .15s,background .15s;}' +
      '.ev-lang-opt:hover{border-color:#6B7A5E;background:#faf8f3;}' +
      '.ev-lang-opt.active{border-color:#6B7A5E;background:#eef1e9;}' +
      '.ev-lang-flag{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;flex:none;' +
        'border-radius:50%;background:#6B7A5E;color:#fff;font-size:12px;font-weight:700;letter-spacing:.02em;}' +
      '.ev-lang-opt.active .ev-lang-flag{background:#22201C;}' +
      '.ev-lang-name{flex:1;font-weight:500;}' +
      '.ev-lang-check{color:#6B7A5E;font-size:16px;opacity:0;}' +
      '.ev-lang-opt.active .ev-lang-check{opacity:1;}' +
      '.ev-privacy{cursor:pointer;width:30px;height:30px;border-radius:50%;border:1px solid #E3DCCB;background:#F7F4EE;' +
        'color:#6b675e;font-size:14px;box-shadow:0 3px 10px rgba(0,0,0,.1);}' +
      '@media(max-width:640px){.ev-consent{padding:12px 16px;gap:10px;}.ev-dock{right:14px;bottom:14px;}.ev-wa{width:50px;height:50px;}' +
        '.ev-lang-btn{padding:9px 12px;}.ev-lang-modal-card{padding:30px 22px 22px;}.ev-lang-modal-title{font-size:24px;}}';
    var st = document.createElement('style');
    st.setAttribute('data-no-i18n', '');
    st.appendChild(document.createTextNode(css));
    document.head.appendChild(st);
  }

  function boot() {
    injectStyle();
    document.documentElement.setAttribute('lang', lang === 'zh' ? 'zh-CN' : lang);
    buildDock();
    buildConsent();
    if (lsGet(K.consent, '') === 'accepted') { initAnalytics(); fetchCountry(); }
    // keep translated UI in sync with dynamically rendered content (mega menu, carousel, cards)
    if (typeof MutationObserver !== 'undefined') {
      var mo = new MutationObserver(function (muts) {
        muts.forEach(function (m) {
          m.addedNodes.forEach(function (n) { applyNode(n); });
        });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    applyAll();
    document.addEventListener('click', onDocClick, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
