/* Hero generator: a pure function of its config. Same config = same hero, every time.
   Units are cqw (1% of the hero's width); the hero is 100 x 56.25. Used by lab/hero.html and the home page (index.html, with text: false: the page keeps its own headline).
   Rules (fixed): paper ground, two inks (pink + near-black, one optional yellow), every object is a die-cut sticker,
   tape is see-through and darkens where it overlaps, the headline is a label, notes point at real features. */
(function (root) {
  'use strict';
  var D = root.CubbyDoodles, H = 56.25;
  var PINKS = { candy: '#FF6B9A', fluoro: '#FF3D8B', raspberry: '#D62767' };
  var SUNNY = '#FFD23F', BLUSH = '#FFD3E2', INK = '#111111';
  var SCREENS = { today: 'img/app/1-today.jpg', log: 'img/app/2-log.jpg', calendar: 'img/app/3-calendar.jpg', insights: 'img/app/4-insights.jpg' };
  // Where real features sit on the Today screenshot (fractions of the image).
  var SPOTS = { ring: [.5, .56], log: [.5, .77], next: [.28, .9] };
  var STICKERS = ['heart', 'flower', 'sparkle', 'star', 'moon', 'heart', 'cloud', 'happy', 'flower', 'calm', 'emotional', 'sparkle'];
  var PEN = ['heart', 'sparkle', 'star', 'heart', 'sparkle', 'flower'];

  function mulberry32(a) {
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function n2(v) { return Math.round(v * 100) / 100; }
  function pos(x, y, w, rot, extra) {
    return 'left:' + n2(x) + 'cqw;top:' + n2(y) + 'cqw;width:' + n2(w) + 'cqw;transform:rotate(' + n2(rot || 0) + 'deg);' + (extra || '');
  }
  function hit(a, b, gap) { gap = gap || 0; return a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap; }
  // A point (u, v) on a rotated box, in stage units.
  function on(box, u, v) {
    var cx = box.x + box.w / 2, cy = box.y + box.h / 2, a = (box.rot || 0) * Math.PI / 180;
    var dx = box.x + u * box.w - cx, dy = box.y + v * box.h - cy;
    return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
  }

  function paper(c, pink) {
    var s = c.paperSize + 'cqw ' + c.paperSize + 'cqw', a = c.paperInk, p = rgba(pink, a), base = '#FFF6F9';
    if (c.paper === 'gingham') return 'background:linear-gradient(90deg,' + p + ' 50%,transparent 0) 0 0/' + s + ',' +
      'linear-gradient(' + p + ' 50%,transparent 0) 0 0/' + s + ',' + base;
    if (c.paper === 'dots') return 'background:radial-gradient(circle,' + rgba(pink, Math.min(1, a * 2.2)) + ' 13%,transparent 15%) 0 0/' + s + ',' + base;
    if (c.paper === 'grid') return 'background:linear-gradient(90deg,' + p + ' 1.5px,transparent 0) 0 0/' + s + ',' +
      'linear-gradient(' + p + ' 1.5px,transparent 0) 0 0/' + s + ',' + base;
    return 'background:' + base;
  }

  function tape(rnd, x, y, w, rot, pink) {
    // Torn ends: a little zigzag on each side, different every strip.
    var l = [], r = [], i;
    for (i = 0; i <= 6; i++) { l.push((rnd() * 4).toFixed(1) + '% ' + (i / 6 * 100).toFixed(0) + '%'); r.unshift((100 - rnd() * 4).toFixed(1) + '% ' + (i / 6 * 100).toFixed(0) + '%'); }
    var clip = 'polygon(' + l.concat(r).join(',') + ')';
    return '<span class="uh-tape" style="' + pos(x, y, w, rot, 'clip-path:' + clip + ';--tp:' + rgba(pink, .55)) + '"></span>';
  }

  function arrow(from, to, bend, pink) {
    var mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2, dx = to[0] - from[0], dy = to[1] - from[1];
    var cx = mx - dy * bend, cy = my + dx * bend;
    var a = Math.atan2(to[1] - cy, to[0] - cx), L = 1.3;
    var h1 = [to[0] - L * Math.cos(a - .5), to[1] - L * Math.sin(a - .5)], h2 = [to[0] - L * Math.cos(a + .5), to[1] - L * Math.sin(a + .5)];
    return '<path d="M' + n2(from[0]) + ' ' + n2(from[1]) + 'Q' + n2(cx) + ' ' + n2(cy) + ' ' + n2(to[0]) + ' ' + n2(to[1]) +
      'M' + n2(h1[0]) + ' ' + n2(h1[1]) + 'L' + n2(to[0]) + ' ' + n2(to[1]) + 'L' + n2(h2[0]) + ' ' + n2(h2[1]) + '"/>';
  }

  function headline(c, rnd, pink) {
    var lines = ['Your cycle.', 'Your phone.'], t = c.tilt * .35;
    var h = lines.map(function (txt, i) {
      var rot = n2((rnd() * 2 - 1) * t + (i ? 1 : -1) * t * .5);
      if (c.headline === 'tape') return '<span class="uh-line uh-taped" style="--tp:' + rgba(pink, i ? .9 : .45) + ';transform:rotate(' + rot + 'deg)">' + txt + '</span>';
      if (c.headline === 'sticker') return '<span class="uh-line uh-label" style="background:' + (i ? pink : '#fff') + ';transform:rotate(' + rot + 'deg)">' + txt + '</span>';
      return '<span class="uh-line" style="' + (i ? 'color:' + pink : '') + '">' + txt + '</span>';
    }).join('');
    return '<div class="uh-text"><h1 class="uh-h1">' + h + '</h1>' +
      '<p class="uh-lede">A calm period tracker full of little doodles. Log a day in two taps, see when your next period is likely, and keep every bit of it on your iPhone.</p>' +
      '<span class="uh-button">Coming soon to the App Store</span></div>';
  }

  function render(el, c) {
    var rnd = mulberry32(c.seed >>> 0), pink = PINKS[c.pink] || PINKS.candy, T = c.tilt;
    var tilt = function (k) { return (rnd() * 2 - 1) * T * (k || 1); };
    var parts = [], over = [], arrows = [], notes = [];
    var text = { x: 5, y: 9, w: 42, h: 36 };
    var avoid = [text], hero, shots = [];

    function sticker(name, x, y, s, rot, tint) {
      return '<span class="uh-stk" style="' + pos(x, y, s, rot) + '">' + D.svg(name, { tint: tint, edge: .1, misregister: .035 }) + '</span>';
    }
    function shot(src, x, y, w, rot, kind) {
      var h = kind === 'polaroid' ? (w - 1.8) * 1.25 + 4.5 : w * 1434 / 660 + 1.6; // polaroid: padding + 4:5 photo + caption
      var box = { x: x, y: y, w: w, h: h, rot: rot };
      parts.push('<figure class="uh-' + kind + '" style="' + pos(x, y, w, rot) + '"><img src="' + src + '" alt="">' +
        (kind === 'polaroid' ? '<figcaption>' + src.replace(/.*\d-|\.jpg/g, '') + '</figcaption>' : '') + '</figure>');
      return box;
    }

    if (c.mode === 'purikura') {
      hero = shot(SCREENS.today, 60, 3.5, 22, tilt(.4), 'print');
      avoid.push({ x: 56, y: 0, w: 30, h: H });
    } else if (c.mode === 'sheet') {
      var sh = { x: 50, y: 4, w: 46, h: 48 };
      parts.push('<div class="uh-sheet" style="left:' + sh.x + 'cqw;top:' + sh.y + 'cqw;width:' + sh.w + 'cqw;height:' + sh.h + 'cqw;transform:rotate(' + n2(tilt(.15)) + 'deg)"><span class="uh-peel"></span></div>');
      hero = shot(SCREENS.today, 63, 7, 17, tilt(.35), 'print');
      // Stickers live on the sheet in a loose grid, around the phone.
      var cols = 4, rows = 3, cw = sh.w / cols, rh = sh.h / rows, cells = [];
      for (var r = 0; r < rows; r++) for (var q = 0; q < cols; q++) cells.push([sh.x + q * cw, sh.y + r * rh]);
      var phoneBox = { x: 61, y: 5, w: 21, h: 46 };
      cells = cells.filter(function (p) { return !hit({ x: p[0] + 1, y: p[1] + 1, w: cw - 2, h: rh - 2 }, phoneBox); });
      cells.slice(0, c.stickers).forEach(function (p, i) {
        var s = Math.min(cw, rh) * (.62 + rnd() * .2);
        parts.push(sticker(STICKERS[(i * 5 + (c.seed % 7)) % STICKERS.length], p[0] + (cw - s) / 2 + tilt(.08), p[1] + (rh - s) / 2 + tilt(.08), s, tilt(), i === 1 && c.yellow ? SUNNY : (i % 2 ? BLUSH : pink)));
      });
      avoid.push({ x: 48, y: 0, w: 52, h: H });
    } else {
      var spots = [[49, 13, 'log'], [74, 15, 'calendar'], [60, 6, 'today']];
      spots.forEach(function (s, i) {
        var b = shot(SCREENS[s[2]], s[0] + tilt(.15), s[1] + tilt(.15), 17, tilt(.9), 'polaroid'); shots.push(b);
        if (c.tapes > i) parts.push(tape(rnd, b.x + b.w * .3, b.y - 1.2, b.w * .42, b.rot + tilt(.5), pink));
      });
      hero = shots[2];
      avoid.push({ x: 46, y: 0, w: 54, h: H });
    }

    // Tape on the hero shot (purikura and sheet), extra strips on corners.
    if (c.mode !== 'scrapbook') {
      var corners = [[.35, -.02, 0], [-.08, .06, -40], [.82, .06, 40], [.85, .9, -35]];
      for (var t = 0; t < Math.min(c.tapes, 4); t++) {
        var k = corners[t], p0 = on(hero, k[0], k[1]);
        parts.push(tape(rnd, p0[0] - (t ? 1.5 : 0), p0[1] - 1.1, t ? 7 : 9, hero.rot + k[2] + tilt(.6), pink));
      }
    }

    // Loose stickers around the edges (sheet mode keeps them on the sheet).
    if (c.mode !== 'sheet') {
      var placed = 0, tries = 0;
      while (placed < c.stickers && tries++ < 400) {
        var s = c.stickerSize * (.75 + rnd() * .5), x = 1 + rnd() * (99 - s), y = 1 + rnd() * (H - 1 - s), b = { x: x, y: y, w: s, h: s };
        if (avoid.some(function (a) { return hit(a, b, .5); })) continue;
        avoid.push(b); placed++;
        parts.push(sticker(STICKERS[(placed * 7 + c.seed) % STICKERS.length], x, y, s, tilt(1.3), placed === 2 && c.yellow ? SUNNY : (placed % 2 ? pink : BLUSH)));
      }
    }

    // White pen doodles drawn over the photo, purikura style: around its edges, never over the ring.
    for (var d = 0; d < c.doodles; d++) {
      var side = d % 4, u = side === 0 ? .1 + rnd() * .8 : side === 1 ? .92 + rnd() * .12 : side === 2 ? .1 + rnd() * .8 : -.04 - rnd() * .1;
      var v = side === 0 ? .02 + rnd() * .12 : side === 2 ? .8 + rnd() * .15 : .15 + rnd() * .65;
      var pt = on(hero, u, v), sz = 3 + rnd() * 2.6;
      over.push('<span class="uh-pen" style="' + pos(pt[0] - sz / 2, pt[1] - sz / 2, sz, tilt(2), '--glow:' + pink) + '">' +
        D.svg(PEN[(d + c.seed) % PEN.length], { ink: '#fff', tint: 'none', misregister: 0, weight: .075 }) + '</span>');
    }

    // Notes: a few handwritten words with an arrow to the real feature.
    var NOTES = c.mode === 'scrapbook'
      ? [['your day, at a glance', on(hero, .5, .7), [hero.x + 4, hero.y + hero.h + 2.5]], ['two taps', on(shots[0], .4, .55), [shots[0].x - 2, shots[0].y + shots[0].h + 3]]]
      : [['day 12, no maths', on(hero, SPOTS.ring[0] - .12, SPOTS.ring[1]), [hero.x - 12, hero.y + hero.h * .42]], ['log in two taps', on(hero, .78, SPOTS.log[1]), [hero.x + hero.w + 1.5, hero.y + hero.h * .62]]];
    NOTES.slice(0, c.notes).forEach(function (n, i) {
      var at = n[2], to = n[1], w = 11;
      notes.push('<span class="uh-note" style="' + pos(at[0], at[1], w, tilt(.5)) + '">' + n[0] + '</span>');
      var from = [at[0] + (to[0] > at[0] + w ? w : to[0] < at[0] ? 0 : w / 2), at[1] + (to[1] < at[1] ? -.6 : 2.8)];
      arrows.push(arrow(from, to, i ? -.25 : .25, pink));
    });

    if (c.bear) {
      var bp = on(hero, -.02, .86);
      over.push('<span class="uh-bear" style="' + pos(bp[0] - 6, bp[1] - 4, 11, -8) + '">' + D.bearSVG('wave', { edge: .05 }) + '</span>');
    }

    el.className = 'uh';
    el.setAttribute('style', paper(c, pink) + ';--pink:' + pink);
    el.innerHTML = parts.join('') + over.join('') +
      '<svg class="uh-arrows" viewBox="0 0 100 ' + H + '" preserveAspectRatio="none" aria-hidden="true">' + arrows.join('') + '</svg>' +
      notes.join('') + (c.text === false ? '' : headline(c, rnd, pink));
    Array.prototype.forEach.call(el.children, function (n, i) { n.style.setProperty('--i', i); });
  }

  root.CubbyHero = { render: render, PINKS: PINKS, mulberry32: mulberry32 };
})(window);
