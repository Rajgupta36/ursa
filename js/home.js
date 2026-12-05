// Cubby home page: draws the doodles, the bear and the hand-drawn card outlines, then plays each once.
(function () {
  'use strict';
  window.__siteReady = true;
  var D = window.CubbyDoodles, S = window.CubbyStickers, CFG = window.CubbyStickerConfigs || {};
  var TINT = { candy: '#FF6B9A', sunny: '#FFD23F', leafy: '#7ED9A6', lavender: '#B8A8FF', sky: '#8DB4FF', coral: '#FF8E6E', blush: '#FFD3E2' };
  var $$ = function (q) { return [].slice.call(document.querySelectorAll(q)); };

  var top = document.querySelector('.top');
  function onScroll() { top && top.classList.toggle('scrolled', window.scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Hero: the scrapbook page, drawn from the config saved in the hero lab.
  var art = document.getElementById('hero-art');
  if (art && window.CubbyHero) window.CubbyHero.render(art, JSON.parse(art.dataset.hero));

  // Bear and single big doodles.
  $$('[data-bear]').forEach(function (el) { el.innerHTML = D.bearSVG(el.dataset.bear, { edge: .05 }); });
  $$('[data-big]').forEach(function (el) { el.innerHTML = D.svg(el.dataset.big, { tint: TINT[el.dataset.t], edge: .07, weight: .04 }); });
  $$('[data-corner]').forEach(function (el) { el.innerHTML = D.svg(el.dataset.corner, { tint: TINT[el.dataset.t], edge: .09 }); });

  // The sticker sheet: each sticker gets its own small tilt and drop, from a fixed seed, so it never looks gridded.
  var rnd = S.mulberry32(42);
  $$('[data-sheet] li').forEach(function (li, i) {
    var label = li.textContent;
    li.innerHTML = '<span class="stk" aria-hidden="true">' + D.svg(li.dataset.d, { tint: TINT[li.dataset.t], edge: .09 }) + '</span><span class="lbl">' + label + '</span>';
    li.style.setProperty('--tilt', ((rnd() * 2 - 1) * 9).toFixed(1) + 'deg');
    li.style.setProperty('--lt', ((rnd() * 2 - 1) * 3).toFixed(1) + 'deg');
    li.style.setProperty('--dy', ((rnd() * 2 - 1) * 10).toFixed(0) + 'px');
    li.style.setProperty('--i', i);
  });

  // Hand-drawn outlines on cards, redrawn when a card changes size.
  var ro = new ResizeObserver(function (entries) {
    entries.forEach(function (e) {
      var el = e.target, w = el.offsetWidth, h = el.offsetHeight, svg = el.querySelector(':scope > svg.frame');
      if (!svg) { el.insertAdjacentHTML('afterbegin', '<svg class="frame" aria-hidden="true"><path/></svg>'); svg = el.querySelector(':scope > svg.frame'); }
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      svg.firstChild.setAttribute('d', D.frame(w, h, Math.min(+(el.dataset.r || 30), w / 2 - 2, h / 2 - 2), w % 97 + 5));
    });
  });
  $$('.framed').forEach(function (el) { ro.observe(el); });

  // Sticker fields: same config, same layout. Redraw only when the width changes.
  $$('[data-stickers]').forEach(function (el) {
    var base = CFG[el.dataset.stickers]; if (!base) return;
    var lastW = 0;
    function draw() {
      var w = el.clientWidth; if (w === lastW) return; lastW = w;
      var c = Object.assign({}, base); if (w < 700 && c.countSmall) c.count = c.countSmall;
      S.render(el, c);
    }
    new ResizeObserver(draw).observe(el);
  });

  // Play once on first sight.
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add(e.target.hasAttribute('data-in') ? 'is-in' : 'in');
      if (e.target.hasAttribute('data-in')) e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('[data-in], [data-stickers], .snap').forEach(function (el) { io.observe(el); });
})();
