/* sq-camera-dial 1.1.0 — full-screen camera-dial menu for Squarespace 7.1
   Reads its pages from a native Auto Layout list section on one page (default /dial-menu).
   Settings: window.sqCameraDial = { ... } above this script. API: window.SqCameraDial. */
(function () {
  'use strict';
  if (window.SqCameraDial) return;

  var DEFAULTS = {
    source: '/dial-menu',      // page holding the list section
    sourceHTML: '',            // or the list markup itself (testing)
    side: 'left',              // 'left' = menu left, photo right
    icon: 'viewfinder',        // 'viewfinder' | 'aperture'
    labels: 'radial',          // 'radial' (along the radius) | 'level'
    dim: 0.8,                  // opacity of the other labels
    brand: '',                 // ring text; defaults to the site title
    ring: false,               // show the brand text ring inside the dial
    loop: true,                // turn endlessly like a real camera dial; false = the dial stops at the first and last page
    spread: 0,                 // degrees between pages; 0 = auto (30 desktop, 32 phone when looping; 26 / 30 with end stops)
    iconStyle: 'icon',         // 'icon' | 'letter' (camera mode-dial letters)
    icons: {},                 // per page: { '/portraits': 'camera' } — a Heroicon name from the list below
    hideNativeNav: true,
    hint: true,
    hintPulse: true,           // the 'Scroll, drag or use the arrow keys' line pulses until the dial is first turned                // half-notch turn on first open per visit
    haptics: true,             // short vibration per notch (Android)
    sound: false,              // quiet click per notch
    breakpoint: 760,           // below this: phone layout
    currentPath: '',           // testing only: pretend to be on this page
    onNavigate: null           // testing only: function(item) instead of following the link
  };
  var o = Object.assign({}, DEFAULTS, window.sqCameraDial || {});
  var SLOTS = 7;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var html = document.documentElement;

  function esc(v) {
    return String(v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function sized(u, w) {
    if (!u) return '';
    return /squarespace-cdn\.com/.test(u) && u.indexOf('?') < 0 ? u + '?format=' + w + 'w' : u;
  }
  function normPath(p) {
    try { p = new URL(p, location.href).pathname; } catch (e) {}
    return p.replace(/\/+$/, '') || '/';
  }

  /* Heroicons v2.2.0 outline (MIT), the set in Will's Toolkit */
  var ICONS = {"home":["m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"],"camera":["M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z","M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"],"building-office-2":["M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Zm0 3h.008v.008h-.008v-.008Z"],"book-open":["M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25"],"user":["M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"],"envelope":["M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75"],"pencil-square":["m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"],"briefcase":["M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0M12 12.75h.008v.008H12v-.008Z"],"photo":["m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"],"document-text":["M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"],"sparkles":["M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z"]};
  var GUESS = [
    [/home|start|welcome/i, 'home'],
    [/inquir|enquir|contact|hire|get in touch|\bbook\b|booking/i, 'envelope'],
    [/portrait|headshot|people|shoot/i, 'camera'],
    [/commercial|business|office|brand|corporate/i, 'building-office-2'],
    [/case|stud|project|work/i, 'book-open'],
    [/about|team|studio|bio|story/i, 'user'],
    [/blog|journal|news|article/i, 'pencil-square'],
    [/service|pricing|package/i, 'briefcase'],
    [/gallery|portfolio|photo/i, 'photo']
  ];
  function iconName(it) {
    var n = o.icons && o.icons[normPath(it.u)];
    if (n) return n;
    for (var i = 0; i < GUESS.length; i++) if (GUESS[i][0].test(it.t)) return GUESS[i][1];
    return '';
  }
  function svgIcon(n) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      ICONS[n].map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</svg>';
  }
  function letters(list) {
    var used = {};
    return list.map(function (it) {
      var w = it.t.trim().split(/\s+/), a = (w.length > 1 ? w[0][0] + w[1][0] : w[0][0]).toUpperCase();
      if (used[a]) a = it.t.replace(/\W/g, '').slice(0, 2).toUpperCase();
      used[a] = 1;
      return a;
    });
  }

  /* ---------- Reading the list section ---------- */
  function readList(doc) {
    return Array.prototype.map.call(doc.querySelectorAll('.user-items-list .list-item'), function (li) {
      var q = function (s) { return li.querySelector(s); };
      var img = q('img');
      var btn = q('.list-item-content__button') || q('a[href]');
      return {
        t: ((q('.list-item-content__title') || {}).textContent || '').trim(),
        s: ((q('.list-item-content__description') || {}).textContent || '').trim(),
        u: btn ? btn.getAttribute('href') : '',
        img: img ? (img.getAttribute('data-src') || img.getAttribute('data-image') || img.getAttribute('src') || '') : ''
      };
    }).filter(function (i) { return i.t && i.u; });
  }
  function readNativeNav() {
    var seen = {};
    return Array.prototype.map.call(document.querySelectorAll('#header .header-display-desktop .header-nav-item > a'), function (a) {
      return { t: a.textContent.trim(), s: '', u: a.getAttribute('href'), img: '' };
    }).filter(function (i) { if (!i.t || seen[i.u]) return false; seen[i.u] = 1; return true; });
  }

  /* ---------- Markup ---------- */
  function iconSVG() {
    var blades = [[0, 45, 2.6], [60, 90, 0], [120, 135, 2.6], [180, 225, 2.6], [240, 270, 0], [300, 315, 2.6]].map(function (b) {
      return '<rect class="bl" x="13.4" y="15" width="5.2" height="2" rx="1" style="--a:' + b[0] + 'deg;--o:' + b[1] + 'deg;--s:' + b[2] + '"/>';
    }).join('');
    return '<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      '<g data-v="viewfinder" class="vfb"><path class="c1" d="M5 11V5h6"/><path class="c2" d="M21 5h6v6"/><path class="c3" d="M27 21v6h-6"/><path class="c4" d="M11 27H5v-6"/>' +
      '<rect class="ln l1" x="10" y="12" width="12" height="2" rx="1"/><rect class="ln l2" x="10" y="18" width="12" height="2" rx="1"/></g>' +
      '<g data-v="aperture">' + blades + '</g></svg>';
  }

  var nav, stage, svg, outer, plate, dashesG, brandG, brandPath, brandText, shutter, idx, labelsUl, shot, live, vf, closeBtn, hintEl;
  var triggers = [], L = [], P = [], DL = [];
  var items = [], N = 0, V = 0;
  var S = 14, A0 = 0, pos = 0, target = 0, curV = -1, cur = -1, isOpen = false, geo = {}, drag = null, suppress = false;
  var running = [], raf = 0, snapT = 0, preview = -1, readyToFeel = false, audio = null, byKey = false;

  function build() {
    nav = document.createElement('div');
    nav.className = 'scd';
    nav.id = 'scd-menu';
    nav.setAttribute('role', 'dialog');
    nav.setAttribute('aria-modal', 'true');
    nav.setAttribute('aria-label', 'Site menu');
    nav.tabIndex = -1;
    nav.innerHTML =
      '<figure class="scd-shot" aria-hidden="true"></figure>' +
      '<div class="scd-stage">' +
        '<svg class="scd-svg" aria-hidden="true"><defs><path id="scd-brand-path"/></defs>' +
          '<circle class="scd-outer"/><g class="scd-dashes"></g><circle class="scd-plate"/>' +
          '<g class="scd-brand"><text><textPath href="#scd-brand-path"></textPath></text></g></svg>' +
        '<button class="scd-shutter" type="button"></button>' +
        '<span class="scd-index" aria-hidden="true"></span>' +
        '<ul class="scd-labels"></ul>' +
        '<p class="scd-hint" aria-hidden="true">Scroll, drag or use the arrow keys</p>' +
      '</div>' +
      '<button class="scd-close scd-icon" type="button" aria-label="Close menu">' + iconSVG() + '</button>' +
      '<p class="scd-sr" aria-live="polite"></p>';
    document.body.appendChild(nav);
    vf = document.createElement('div');
    vf.className = 'scd-vf';
    vf.setAttribute('aria-hidden', 'true');
    vf.innerHTML = '<i></i><i></i><i></i><i></i>';
    document.body.appendChild(vf);

    var $ = function (s) { return nav.querySelector(s); };
    stage = $('.scd-stage'); svg = $('.scd-svg'); outer = $('.scd-outer'); plate = $('.scd-plate');
    dashesG = $('.scd-dashes'); brandG = $('.scd-brand'); brandPath = $('#scd-brand-path'); brandText = $('textPath');
    shutter = $('.scd-shutter'); idx = $('.scd-index'); labelsUl = $('.scd-labels'); shot = $('.scd-shot');
    live = $('.scd-sr'); closeBtn = $('.scd-close'); hintEl = $('.scd-hint');

    var sqsTitle = '';
    try { sqsTitle = window.Static.SQUARESPACE_CONTEXT.website.siteTitle; } catch (e) {}
    var brand = (o.brand || (document.querySelector('#header .header-title-text') || {}).textContent || sqsTitle || document.title.split('|').pop()).trim();
    brandText.textContent = (brand.toUpperCase() + ' \u2022 ').repeat(2);

    var DN = 7 * 8 + 1; // quarter-slot ticks, enough to reach both edges of the screen at the tightest spacing
    dashesG.innerHTML = new Array(DN + 1).join('<line/>');
    DL = Array.prototype.slice.call(dashesG.children);

    closeBtn.addEventListener('click', function () { setOpen(false); });
    shutter.addEventListener('click', function () { if (!suppress && cur > -1) go(items[cur]); });
    bindInput();
  }

  function mountTriggers() {
    /* Desktop: beside the header button. Phone: in the burger's place (the phone header hides its actions). */
    var spots = document.querySelectorAll('#header .header-display-desktop .header-actions--right');
    Array.prototype.forEach.call(spots, function (s) { triggers.push(makeTrigger(s)); });
    Array.prototype.forEach.call(document.querySelectorAll('#header .header-display-mobile'), function (m) {
      var b = makeTrigger(m, m.querySelector('.header-burger'));
      b.classList.add('scd-trigger--mobile');
      triggers.push(b);
    });
    if (!triggers.length) {
      var f = makeTrigger(document.body);
      f.classList.add('scd-trigger--fixed');
      triggers.push(f);
    }
  }
  function makeTrigger(parent, after) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'scd-trigger scd-icon';
    b.setAttribute('aria-label', 'Open menu');
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'scd-menu');
    b.innerHTML = iconSVG();
    b.addEventListener('click', function () { setOpen(!isOpen); });
    if (after) after.insertAdjacentElement('afterend', b); else parent.appendChild(b);
    return b;
  }
  function visibleTrigger() {
    for (var i = 0; i < triggers.length; i++) if (triggers[i].offsetParent !== null) return triggers[i];
    return triggers[0];
  }

  function populate(list) {
    items = list;
    N = items.length;
    V = N;
    var h = '', lt = letters(items);
    for (var k = 0; k < N; k++) {
      var it = items[k], n = o.iconStyle === 'letter' ? '' : iconName(it);
      var badge = ICONS[n] ? svgIcon(n) : '<span class="scd-letter">' + esc(lt[k]) + '</span>';
      h += '<li><a class="scd-label" href="' + esc(it.u) + '" data-v="' + k + '" data-k="' + k + '"><span class="scd-in">' +
        '<span class="scd-ico" aria-hidden="true">' + badge + '</span>' +
        '<b>' + esc(it.t) + '</b>' + (it.s ? '<small>' + esc(it.s) + '</small>' : '') + '</span></a></li>';
    }
    labelsUl.innerHTML = h;
    L = Array.prototype.slice.call(labelsUl.querySelectorAll('.scd-label'));
    shot.innerHTML = items.map(function (it) {
      return '<img alt="" data-src="' + esc(sized(it.img, 1500)) + '">';
    }).join('');
    P = Array.prototype.slice.call(shot.querySelectorAll('img'));
    if (!items.some(function (i) { return i.img; })) nav.classList.add('is-nophoto');

    var here = normPath(o.currentPath || location.pathname), start = 0;
    items.forEach(function (it, k) { if (normPath(it.u) === here) start = k; });
    pos = target = start;
    setActive(start);
    layout();
    render();
  }

  function loadPhotos() {
    P.forEach(function (p) { if (!p.src && p.dataset.src) p.src = p.dataset.src; });
  }

  /* ---------- Geometry ---------- */
  function layout() {
    if (!nav) return;
    var W = innerWidth, H = innerHeight, m = W < o.breakpoint, flip = o.side === 'right' && !m;
    var sw = m ? W : W / 2, R, cx = 0, cy, RL;
    if (m) {
      R = Math.min(W * .28, H * .17); cy = H * .56; A0 = 0; RL = R + 18;
    } else {
      /* Names hug the dial and run along the radius; the outer slots may bleed off the top and bottom. */
      R = Math.min(H * .23, W * .1); cy = H / 2; A0 = 0; RL = R + 26;
    }
    /* Pages spread around the dial. Slots past the edge of the screen fade out and turn into view. */
    var B = m ? 28 : 34, need = (B + 14) / RL * 180 / Math.PI;
    S = Math.max(need, +o.spread || (o.loop ? (m ? 32 : 30) : (m ? 30 : 26)));
    HW = HWT = Math.min(Math.max(N - 1, 0), Math.floor(88 / S)) + .5;
    /* When the dial loops, a page may show only once: the page opposite the active one stays hidden while it swaps sides. */
    if (o.loop) HW = Math.min(HW, (N - 1) / 2);
    geo = { R: R, cx: cx, cy: cy, RL: RL };
    stage.style.left = (flip ? W / 2 : 0) + 'px';
    stage.style.width = sw + 'px';
    nav.classList.toggle('is-m', m);
    nav.classList.toggle('is-flip', flip);
    hintEl.textContent = m ? 'Swipe along the dial' : 'Scroll, drag or use the arrow keys';
    svg.setAttribute('viewBox', '0 0 ' + sw + ' ' + H);
    var sd = Math.max(30, R * .34);
    [[outer, R], [plate, (sd / 2 + R) / 2]].forEach(function (c) {
      c[0].setAttribute('cx', cx); c[0].setAttribute('cy', cy); c[0].setAttribute('r', c[1]);
    });
    var rb = R * .4;
    brandPath.setAttribute('d', 'M' + (cx - rb) + ' ' + cy + 'a' + rb + ' ' + rb + ' 0 1 1 ' + rb * 2 + ' 0a' + rb + ' ' + rb + ' 0 1 1 ' + (-rb * 2) + ' 0');
    brandText.setAttribute('textLength', (Math.PI * 2 * rb * .985).toFixed(1));
    brandText.setAttribute('lengthAdjust', 'spacing');
    brandG.firstChild.setAttribute('font-size', (R * .062).toFixed(1));
    brandG.style.display = o.ring ? '' : 'none';
    shutter.style.cssText = 'left:' + cx + 'px;top:' + cy + 'px;width:' + sd + 'px;height:' + sd + 'px';
    var a = A0 * Math.PI / 180;
    idx.style.width = Math.max(14, RL - R - 14) + 'px';
    idx.style.transform = 'translate(' + (cx + (R + 4) * Math.cos(a)) + 'px,' + (cy + (R + 4) * Math.sin(a) - 1) + 'px) rotate(' + A0 + 'deg)';
    fitLabels(sw - (cx + RL) - (m ? 16 : 40));
    if (isOpen) { placeClose(); if (o.icon === 'viewfinder') placeFrame(frameRect(), 1); }
    render();
  }

  /* Shrink the type only when the longest page name would run past the menu half. */
  function fitLabels(avail) {
    if (!N) return;
    nav.style.removeProperty('--scd-fit-fs');
    var base = parseFloat(getComputedStyle(L[0]).fontSize), widest = 0;
    for (var i = 0; i < N; i++) widest = Math.max(widest, L[i].firstChild.offsetWidth);
    widest *= 1.08; // the active label is bolder
    if (widest > avail) nav.style.setProperty('--scd-fit-fs', Math.max(18, base * avail / widest).toFixed(1) + 'px');
  }

  /* loop: the dial turns endlessly and each page shows once. Otherwise it stops at the first and last page. */
  var wrapN = function (d) { if (!o.loop) return d; var h = N / 2; return ((d % N) + N + h) % N - h; };
  var wrapV = wrapN;
  var clampT = function (t) { return o.loop ? t : Math.max(0, Math.min(N - 1, t)); };
  var mod = function (n, m) { return ((n % m) + m) % m; };
  var HW = SLOTS / 2, HWT = HW; // HW: page window; HWT: tick window
  function fade(d) { return Math.min(1, Math.max(0, (HW + .05 - Math.abs(d)) / .6)); }

  function render() {
    if (!V) return;
    var cx = geo.cx, cy = geo.cy, R = geo.R, RL = geo.RL, level = o.labels !== 'radial';
    for (var v = 0; v < V; v++) {
      var a = L[v], d = wrapV(v - pos), ang = A0 + d * S, r = ang * Math.PI / 180, f = Math.max(0, 1 - Math.abs(d)), e = fade(d);
      a.style.transform = 'translate(' + (cx + RL * Math.cos(r)) + 'px,' + (cy + RL * Math.sin(r)) + 'px)' + (level ? '' : ' rotate(' + ang + 'deg)');
      /* The name runs along the radius; the icon stays upright so it reads at any angle. */
      (a._ico || (a._ico = a.querySelector('.scd-ico'))).style.transform = level ? '' : 'rotate(' + (-ang).toFixed(2) + 'deg)';
      a.style.opacity = ((o.dim + (1 - o.dim) * f) * e).toFixed(3);
      a.style.visibility = e <= 0 ? 'hidden' : '';
    }
    var ph = pos - Math.floor(pos), half = (DL.length - 1) / 2;
    for (var j = 0; j < DL.length; j++) {
      var i = j - half, dd = i / 4 - ph, major = mod(i, 4) === 0, deg = A0 + dd * S, rr = deg * Math.PI / 180, at = pos + dd,
        ee = !o.loop && (at < -.01 || at > N - .99) ? 0 : Math.min(1, Math.max(0, (HWT + .05 - Math.abs(dd)) / .6));
      var near = major && Math.abs(dd) < .5, len = near ? Math.min(24, R * .16) : major ? Math.min(16, R * .1) : Math.min(7, R * .05), c = Math.cos(rr), s = Math.sin(rr), ln = DL[j];
      /* The page ticks run slightly past the ring's border; the small ticks stay inside it. */
      var out = near ? Math.min(12, R * .07) : major ? Math.min(9, R * .05) : 0;
      ln.setAttribute('x1', cx + (R - len) * c); ln.setAttribute('y1', cy + (R - len) * s);
      ln.setAttribute('x2', cx + (R + out) * c); ln.setAttribute('y2', cy + (R + out) * s);
      ln.setAttribute('class', near ? 'on' : major ? 'mj' : '');
      ln.style.opacity = (near && ee ? 1 : (major ? .7 : .38) * ee).toFixed(3);
    }
    brandG.setAttribute('transform', 'rotate(' + (-pos * S).toFixed(3) + ' ' + cx + ' ' + cy + ')');
    var nv = mod(Math.round(pos), V);
    if (nv !== curV) setActive(nv);
  }

  function setActive(v) {
    curV = v;
    var k = v % N, changed = k !== cur;
    L.forEach(function (a, i) {
      a.classList.toggle('on', i === v);
      if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (!changed) return;
    cur = k;
    shutter.setAttribute('aria-label', 'Open ' + items[k].t);
    showPhoto(preview > -1 ? preview : k);
    if (isOpen && readyToFeel) { live.textContent = items[k].t + ', ' + (k + 1) + ' of ' + N; detent(); nav.classList.add('is-turned'); }
  }
  function showPhoto(k) {
    P.forEach(function (p, i) { p.classList.toggle('on', i === k); });
  }

  function detent() {
    if (o.haptics && navigator.vibrate) { try { navigator.vibrate(6); } catch (e) {} }
    if (o.sound) {
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        var n = audio.sampleRate * .012, buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
        var src = audio.createBufferSource(), g = audio.createGain(), hp = audio.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 1800; g.gain.value = .12;
        src.buffer = buf; src.connect(hp); hp.connect(g); g.connect(audio.destination); src.start();
      } catch (e) {}
    }
  }

  /* ---------- Motion loop ---------- */
  function tick() {
    if (!drag || !drag.moved) {
      pos += (target - pos) * (reduce ? 1 : .17);
      if (Math.abs(target - pos) < .0005) pos = target;
    }
    render();
    raf = (isOpen || pos !== target || drag) ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  function nearestK(k) { return Math.round(pos + wrapN(k - pos)); }
  function turnTo(v) { target = clampT(v); wake(); }
  function go(it) {
    if (o.onNavigate) { o.onNavigate(it); return; }
    location.href = it.u;
  }

  /* ---------- Input ---------- */
  function bindInput() {
    nav.addEventListener('wheel', function (e) {
      if (!isOpen) return;
      e.preventDefault();
      var dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (e.deltaMode === 1) dy *= 33; else if (e.deltaMode === 2) dy *= innerHeight;
      target = clampT(target + Math.max(-3, Math.min(3, dy / 100)));
      clearTimeout(snapT);
      snapT = setTimeout(function () { target = Math.round(target); wake(); }, 140);
      wake();
    }, { passive: false });

    var angleAt = function (e) {
      var r = stage.getBoundingClientRect();
      return Math.atan2(e.clientY - r.top - geo.cy, e.clientX - r.left - geo.cx) * 180 / Math.PI;
    };
    /* Stop the browser's own link and image drag, which would end the dial drag. */
    stage.addEventListener('dragstart', function (e) { e.preventDefault(); });
    stage.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('.scd-shutter')) return;
      var a = angleAt(e);
      drag = { a0: a, la: a, p: pos, x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now(), v: 0, moved: false };
    });
    addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) {
        drag.moved = true;
        try { stage.setPointerCapture(drag.id); } catch (err) {}
        stage.classList.add('is-drag');
        wake();
      }
      if (!drag.moved) return;
      var a = angleAt(e), da = a - drag.a0, now = performance.now(), step = a - drag.la;
      da = ((da + 540) % 360) - 180; step = ((step + 540) % 360) - 180;
      pos = o.loop ? drag.p - da / S : Math.max(-.35, Math.min(N - .65, drag.p - da / S));
      drag.v = (step / S) / Math.max(1, now - drag.t);
      drag.t = now; drag.la = a;
    });
    var end = function () {
      if (drag && drag.moved) {
        suppress = true; setTimeout(function () { suppress = false; }, 60);
        target = clampT(Math.round(pos - drag.v * 140));
        stage.classList.remove('is-drag');
        wake();
      }
      drag = null;
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);

    labelsUl.addEventListener('click', function (e) {
      var a = e.target.closest('.scd-label');
      if (!a) return;
      var v = +a.dataset.v, k = +a.dataset.k;
      if (suppress) { e.preventDefault(); return; }
      if (k === cur && Math.abs(wrapV(v - pos)) < .5) {
        if (o.onNavigate) { e.preventDefault(); o.onNavigate(items[k]); }
        return;
      }
      e.preventDefault();
      turnTo(nearestK(k));
    });
    labelsUl.addEventListener('focusin', function (e) {
      var a = e.target.closest('.scd-label');
      if (a && +a.dataset.k !== cur) turnTo(nearestK(+a.dataset.k));
    });
    labelsUl.addEventListener('mouseover', function (e) {
      var a = e.target.closest('.scd-label');
      if (!a) return;
      preview = +a.dataset.k === cur ? -1 : +a.dataset.k;
      showPhoto(preview > -1 ? preview : cur);
    });
    labelsUl.addEventListener('mouseout', function (e) {
      if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.scd-label')) return;
      preview = -1;
      showPhoto(cur);
    });

    addEventListener('keydown', function (e) {
      if (!isOpen) return;
      var step = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (step) {
        e.preventDefault();
        turnTo(Math.round(target) + step);
        if (document.activeElement && document.activeElement.classList.contains('scd-label')) L[mod(Math.round(target), N)].focus({ preventScroll: true });
      }
      else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
      else if (e.key === 'Tab') trapFocus(e);
    });
    addEventListener('resize', layout);
    addEventListener('keydown', function () { byKey = true; }, true);
    addEventListener('pointerdown', function () { byKey = false; }, true);
    addEventListener('pageshow', function (e) { if (e.persisted && isOpen) setOpen(false, true); });
  }

  function trapFocus(e) {
    var f = [closeBtn].concat(L.slice(0, N), [shutter]);
    var i = f.indexOf(document.activeElement);
    e.preventDefault();
    var n = i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length;
    f[n].focus({ preventScroll: true });
  }

  /* ---------- Open / close ---------- */
  function frameRect() { var g = innerWidth < o.breakpoint ? 10 : 16; return { l: g, t: g, w: innerWidth - g * 2, h: innerHeight - g * 2 }; }
  function iconRect() { var r = visibleTrigger().getBoundingClientRect(), p = 6; return { l: r.left + p, t: r.top + p, w: r.width - p * 2, h: r.height - p * 2 }; }
  /* The outer edge of the trigger's four brackets, and their arm length, so the screen frame grows out of them and folds back into them. */
  function bracketRect() {
    var t = visibleTrigger(), k = t.querySelector('svg').getBoundingClientRect().width / 32,
      a = t.querySelector('.c1').getBoundingClientRect(), z = t.querySelector('.c3').getBoundingClientRect();
    return { l: a.left - k, t: a.top - k, w: z.right - a.left + 2 * k, h: z.bottom - a.top + 2 * k, arm: 8 * k, k: k };
  }
  function placeFrame(r, op) { vf.style.cssText = 'left:' + r.l + 'px;top:' + r.t + 'px;width:' + r.w + 'px;height:' + r.h + 'px;opacity:' + op + ';--scd-arm:' + (r.arm || 30) + 'px'; }
  function placeClose() {
    var r = visibleTrigger().getBoundingClientRect();
    closeBtn.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
  }
  var px = function (r) { return { left: r.l + 'px', top: r.t + 'px', width: r.w + 'px', height: r.h + 'px' }; };
  var inset = function (r) { return 'inset(' + r.t + 'px ' + (innerWidth - r.l - r.w) + 'px ' + (innerHeight - r.t - r.h) + 'px ' + r.l + 'px)'; };
  function iris(t, cx, cy, R) {
    var rot = (1 - t) * 120, rad = t * R, pts = [];
    for (var i = 0; i < 6; i++) { var a = (i * 60 + rot) * Math.PI / 180; pts.push((cx + rad * Math.cos(a)).toFixed(1) + 'px ' + (cy + rad * Math.sin(a)).toFixed(1) + 'px'); }
    return 'polygon(' + pts.join(',') + ')';
  }

  function setOpen(want, instant) {
    if (want === isOpen || !N) return;
    isOpen = want;
    var trig = visibleTrigger();
    triggers.forEach(function (b) { b.setAttribute('aria-expanded', String(want)); });
    running.forEach(function (a) { a.cancel(); });
    running = [];
    if (want) {
      loadPhotos();
      readyToFeel = false;
      var here = normPath(o.currentPath || location.pathname);
      items.forEach(function (it, k) { if (normPath(it.u) === here) { pos = target = nearestK(k); } });
      layout();
      placeClose();
      html.classList.add('scd-open');
      nav.classList.add('is-shown');
      closeBtn.classList.remove('x');
      requestAnimationFrame(function () { closeBtn.classList.add('x'); });
      wake();
    } else {
      closeBtn.classList.remove('x');
    }
    var dur = reduce || instant ? 0 : 720, opt = { duration: dur, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' };
    var done = function () {
      nav.style.clipPath = '';
      if (!want) { nav.classList.remove('is-shown'); html.classList.remove('scd-open'); trig.focus({ preventScroll: true }); }
      else { readyToFeel = true; (byKey && L[cur] ? L[cur] : nav).focus({ preventScroll: true }); firstHint(); }
      running.forEach(function (x) { x.cancel(); });
      running = [];
    };
    if (!nav.animate || !dur) {
      placeFrame(want && o.icon === 'viewfinder' ? frameRect() : bracketRect(), want && o.icon === 'viewfinder' ? 1 : 0);
      done();
      return;
    }
    if (o.icon === 'viewfinder') {
      /* The trigger's brackets open out to the corners of the screen and fold back into the trigger on close. */
      var ic = bracketRect(), fr = frameRect(), snap = { l: fr.l + 10, t: fr.t + 10, w: fr.w - 20, h: fr.h - 20 }, full = { l: 0, t: 0, w: innerWidth, h: innerHeight };
      var kf = want ? [{ clipPath: inset(ic), offset: 0 }, { clipPath: inset(snap), offset: .78 }, { clipPath: inset(full), offset: 1 }] : [{ clipPath: inset(full) }, { clipPath: inset(ic) }];
      var fk = want ? [Object.assign(px(ic), { offset: 0 }), Object.assign(px(snap), { offset: .78 }), Object.assign(px(fr), { offset: 1 })] : [px(fr), px(ic)];
      /* Arm length and line weight run between the trigger's brackets and the open frame. */
      var fw = parseFloat(getComputedStyle(vf).getPropertyValue('--scd-frame-weight')) || 3, iw = 2 * ic.k;
      var sides = [[1, 0, 0, 1], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 1]];
      var bw = function (i, w) { return sides[i].map(function (on) { return on ? w + 'px' : '0'; }).join(' '); };
      var small = function (i) { return { width: ic.arm + 'px', height: ic.arm + 'px', borderWidth: bw(i, iw) }; };
      var big = function (i) { return { width: '30px', height: '30px', borderWidth: bw(i, fw) }; };
      vf.style.opacity = 1;
      running.push(nav.animate(kf, opt), vf.animate(fk, opt));
      Array.prototype.forEach.call(vf.children, function (c, i) { running.push(c.animate(want ? [small(i), big(i)] : [big(i), small(i)], opt)); });
      running[0].finished.then(function () { placeFrame(want ? fr : ic, want ? 1 : 0); done(); }).catch(function () {});
    } else {
      vf.style.opacity = 0;
      var r = trig.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = Math.hypot(innerWidth, innerHeight) * 1.15, frames = [];
      for (var i = 0; i <= 14; i++) frames.push({ clipPath: iris(want ? i / 14 : 1 - i / 14, cx, cy, R) });
      running.push(nav.animate(frames, opt));
      running[0].finished.then(done).catch(function () {});
    }
  }

  function firstHint() {
    if (!o.hint || reduce) return;
    var key = 'scd-hinted';
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) {}
    var base = Math.round(target);
    readyToFeel = false;
    var nudge = !o.loop && base >= N - 1 ? -.45 : .45;
    setTimeout(function () { target = base + nudge; wake(); }, 120);
    setTimeout(function () { turnTo(base); }, 520);
    setTimeout(function () { readyToFeel = true; }, 900);
  }

  /* ---------- API ---------- */
  function set(next) {
    Object.assign(o, next || {});
    if (next && next.font !== undefined) nav.style.setProperty('--scd-font', next.font || '');
    if (next && next.weights) { nav.style.setProperty('--scd-weight', next.weights[0]); nav.style.setProperty('--scd-weight-active', next.weights[1]); }
    if (next && (next.iconStyle !== undefined || next.icons || next.loop !== undefined) && N) {
      var keep = cur;
      populate(items);
      pos = target = keep; setActive(keep);
      if (isOpen) loadPhotos();
      showPhoto(keep);
    }
    hintEl.toggleAttribute('data-pulse', !!o.hintPulse);
    var ico = o.icon === 'aperture' ? 'aperture' : 'viewfinder';
    triggers.concat([closeBtn]).forEach(function (b) { b.setAttribute('data-scd-icon', ico); });
    if (isOpen) placeFrame(ico === 'viewfinder' ? frameRect() : iconRect(), ico === 'viewfinder' ? 1 : 0);
    layout();
  }

  function init() {
    if (document.body.classList.contains('sqs-edit-mode-active')) return;
    build();
    mountTriggers();
    set({});
    var ready = function (list) {
      if (!list.length) {
        console.warn('[sq-camera-dial] No list items found at ' + o.source + '. Using the header links instead.');
        list = readNativeNav();
      }
      if (!list.length) { triggers.forEach(function (b) { b.hidden = true; }); return; }
      if (o.hideNativeNav) html.classList.add('scd-hide-native');
      populate(list);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
      if (window.requestIdleCallback) window.requestIdleCallback(loadPhotos, { timeout: 2500 }); else setTimeout(loadPhotos, 1200);
    };
    if (o.sourceHTML) { ready(readList(new DOMParser().parseFromString(o.sourceHTML, 'text/html'))); return; }
    fetch(o.source, { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { return readList(new DOMParser().parseFromString(t, 'text/html')); })
      .catch(function (err) { console.warn('[sq-camera-dial] Could not read ' + o.source + ':', err); return []; })
      .then(ready);
  }

  window.SqCameraDial = { open: function () { setOpen(true); }, close: function () { setOpen(false); }, set: set, readList: readList };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
