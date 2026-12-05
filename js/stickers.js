/* Sticker scatter: a pure function of its config. Same config + same box = same layout, every time.
   Used by the lab (site/lab/stickers.html) and by the real page (configs in js/sticker-configs.js). */
(function (root) {
  'use strict';
  var PALETTES = {
    candy: ['#FF6B9A', '#FFD23F'], leafy: ['#7ED9A6', '#8DB4FF'], lavender: ['#B8A8FF', '#FF8E6E'],
    sunny: ['#FFD23F'], sky: ['#8DB4FF', '#FFD3E2'], blush: ['#FFD3E2', '#B8A8FF'],
    girly: ['#FF6B9A', '#FFD3E2', '#FF6B9A', '#FFD3E2', '#FFD23F'], petal: ['#FFD3E2', '#FFFFFF']
  };
  var SETS = {
    decor: ['flower', 'moon', 'heart', 'star', 'sparkle', 'cloud', 'sun', 'leaf', 'teaCup'],
    body: ['flowLight', 'flowMedium', 'cramps', 'headache', 'bloating', 'tender', 'cravings', 'nausea'],
    moods: ['happy', 'calm', 'sad', 'irritable', 'anxious', 'emotional'],
    night: ['moon', 'star', 'sparkle', 'cloud', 'sleepOK', 'sleepyCat'],
    girly: ['heart', 'flower', 'sparkle', 'heart', 'star', 'moon', 'cloud', 'happy', 'flower', 'calm', 'emotional', 'sparkle'],
    mixed: ['flower', 'moon', 'heart', 'star', 'sparkle', 'cloud', 'sun', 'happy', 'calm', 'flowLight', 'teaCup', 'leaf']
  };

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function overlaps(a, b, gap) {
    return a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
  }

  /* layout(config, box) → [{name, x, y, size, tilt, tint}] in px.
     box: { w, h, avoid: [{x,y,w,h}] }. Modes: scatter (anywhere), frame (hug the edges), corners. */
  function layout(c, box) {
    var rnd = mulberry32(c.seed >>> 0), out = [], set = SETS[c.set] || SETS.mixed;
    var pal = PALETTES[c.palette] || PALETTES.candy, unit = Math.min(box.w, 1200) / 100;
    var avoid = box.avoid || [], tries = 0, bag = [];
    while (out.length < c.count && tries < c.count * 60) {
      tries++;
      var size = (c.sizeMin + rnd() * (c.sizeMax - c.sizeMin)) * unit, x, y;
      if (c.mode === 'frame') {
        var band = c.band * unit, side = Math.floor(rnd() * 4);
        if (side === 0) { x = rnd() * (box.w - size); y = rnd() * band - size * .35; }
        else if (side === 1) { x = box.w - size * .65 - rnd() * band; y = rnd() * (box.h - size); }
        else if (side === 2) { x = rnd() * (box.w - size); y = box.h - size * .65 - rnd() * band; }
        else { x = rnd() * band - size * .35; y = rnd() * (box.h - size); }
      } else if (c.mode === 'corners') {
        var k = out.length % 4, b2 = c.band * unit;
        x = (k % 2 ? box.w - size * .7 - rnd() * b2 : -size * .3 + rnd() * b2);
        y = (k < 2 ? -size * .3 + rnd() * b2 : box.h - size * .7 - rnd() * b2);
      } else { x = rnd() * (box.w - size); y = rnd() * (box.h - size); }
      var r = { x: x, y: y, w: size, h: size }, ok = true;
      for (var i = 0; i < avoid.length && ok; i++) if (overlaps(r, avoid[i], c.gap * unit * .5)) ok = false;
      for (var j = 0; j < out.length && ok; j++) if (overlaps(r, out[j], c.gap * unit - size * c.overlap)) ok = false;
      if (!ok) continue;
      if (!bag.length) { bag = set.slice(); }
      var name = bag.splice(Math.floor(rnd() * bag.length), 1)[0];
      out.push({ name: name, x: x, y: y, w: size, h: size, size: size,
        tilt: (rnd() * 2 - 1) * c.tilt, tint: pal[out.length % pal.length] });
    }
    return out;
  }

  function render(el, c) {
    var D = root.CubbyDoodles, w = el.clientWidth, h = el.clientHeight, base = el.getBoundingClientRect();
    var avoid = [].map.call(el.parentNode.querySelectorAll('[data-sticker-avoid]'), function (a) {
      var r = a.getBoundingClientRect(); return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
    });
    var items = layout(c, { w: w, h: h, avoid: avoid }), html = '';
    items.forEach(function (s, i) {
      html += '<span class="sticker" style="left:' + s.x.toFixed(1) + 'px;top:' + s.y.toFixed(1) + 'px;width:' + s.size.toFixed(1) +
        'px;--tilt:' + s.tilt.toFixed(1) + 'deg;--i:' + i + '">' +
        D.svg(s.name, { tint: s.tint, misregister: c.misregister, edge: c.edge, weight: c.weight }) + '</span>';
    });
    el.innerHTML = html;
    return items;
  }

  root.CubbyStickers = { PALETTES: PALETTES, SETS: SETS, layout: layout, render: render, mulberry32: mulberry32 };
})(typeof window !== 'undefined' ? window : globalThis);
