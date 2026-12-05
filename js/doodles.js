/* Cubby doodles for the web: a line-for-line port of Shared/Doodles.swift and the bear in
   Bloom/DesignSystem/Mascot.swift, so the site draws exactly the same art as the app.
   Every doodle is three paths in a 0..100 box: ink (stroked), fill (candy, printed slightly off), dots (solid ink). */
(function (root) {
  'use strict';
  var S = 100; // unit box scale for SVG output
  function f(n) { return (Math.round(n * S * 100) / 100).toString(); }

  function Pen(seed, shake) {
    this.seed = seed; this.shake = shake == null ? 0.008 : shake; this.salt = 0;
    this.ink = []; this.fill = []; this.dots = [];
  }
  Pen.prototype.noise = function (i) {
    var x = Math.sin(i * 12.9898 + this.seed * 78.233) * 43758.5453;
    return x - Math.floor(x) - 0.5;
  };
  Pen.prototype.jitter = function (pts, salt) {
    var self = this;
    return pts.map(function (p, i) {
      return [p[0] + self.noise(i * 2 + salt) * self.shake * 2, p[1] + self.noise(i * 2 + 1 + salt) * self.shake * 2];
    });
  };
  Pen.prototype.nextSalt = function () { this.salt += 97; return this.salt; };
  // Catmull-Rom through points, as cubic Béziers.
  function spline(p, closed) {
    var n = p.length; if (n < 2) return '';
    function pt(i) { return closed ? p[((i % n) + n) % n] : p[Math.min(Math.max(i, 0), n - 1)]; }
    var d = 'M' + f(p[0][0]) + ' ' + f(p[0][1]);
    var segs = closed ? n : n - 1;
    for (var i = 0; i < segs; i++) {
      var p0 = pt(i - 1), p1 = pt(i), p2 = pt(i + 1), p3 = pt(i + 2);
      d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return closed ? d + 'Z' : d;
  }
  Pen.prototype.line = function (pts) { this.ink.push(spline(this.jitter(pts, this.nextSalt()), false)); };
  Pen.prototype.shape = function (pts, fill) {
    var d = spline(this.jitter(pts, this.nextSalt()), true);
    this.ink.push(d); if (fill !== false) this.fill.push(d);
  };
  Pen.prototype.blob = function (cx, cy, rx, ry, points, fill, ink) {
    if (ry == null) ry = rx; points = points || 10;
    var s = this.nextSalt(), pts = [];
    for (var i = 0; i < points; i++) {
      var a = i / points * 2 * Math.PI, w = 1 + this.noise(i + s) * Math.min(0.08, this.shake * 5);
      pts.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
    }
    var d = spline(pts, true);
    if (ink !== false) this.ink.push(d);
    if (fill !== false) this.fill.push(d);
  };
  Pen.prototype.arc = function (cx, cy, r, from, to, steps) {
    steps = steps || 8; var pts = [];
    for (var i = 0; i <= steps; i++) {
      var a = (from + (to - from) * i / steps) * Math.PI / 180;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    this.line(pts);
  };
  function ellipse(cx, cy, rx, ry) {
    return 'M' + f(cx - rx) + ' ' + f(cy) + 'a' + f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(rx * 2) + ' 0a' +
      f(rx) + ' ' + f(ry) + ' 0 1 0 ' + f(-rx * 2) + ' 0Z';
  }
  Pen.prototype.dot = function (x, y, r) { r = r || 0.035; this.dots.push(ellipse(x, y, r, r)); };
  Pen.prototype.droplet = function (cx, cy, s, fill) {
    this.shape([[cx, cy - s], [cx + s * .42, cy - s * .15], [cx + s * .55, cy + s * .35], [cx, cy + s * .75],
      [cx - s * .55, cy + s * .35], [cx - s * .42, cy - s * .15]], fill);
  };
  Pen.prototype.heart = function (cx, cy, s) {
    this.shape([[cx, cy - s * .25], [cx + s * .3, cy - s * .6], [cx + s * .62, cy - s * .45], [cx + s * .6, cy - s * .02],
      [cx + s * .3, cy + s * .35], [cx, cy + s * .62], [cx - s * .3, cy + s * .35], [cx - s * .6, cy - s * .02],
      [cx - s * .62, cy - s * .45], [cx - s * .3, cy - s * .6]]);
  };
  Pen.prototype.star = function (cx, cy, r, count, inner) {
    count = count || 5; inner = inner == null ? 0.5 : inner;
    var n = count * 2, pts = [];
    for (var i = 0; i < n; i++) {
      var a = (i / n * 360 - 90) * Math.PI / 180, rr = i % 2 === 0 ? r : r * inner;
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    this.shape(pts);
  };
  Pen.prototype.face = function () { this.blob(0.5, 0.52, 0.36, 0.35, 12); };
  Pen.prototype.zigzag = function (pts) {
    var p = this.jitter(pts, this.nextSalt());
    this.ink.push(p.map(function (q, i) { return (i ? 'L' : 'M') + f(q[0]) + ' ' + f(q[1]); }).join(''));
  };
  Pen.prototype.rrect = function (x, y, w, h, r, fill) {
    this.shape([[x + r, y], [x + w / 2, y], [x + w - r, y], [x + w, y + r], [x + w, y + h / 2], [x + w, y + h - r],
      [x + w - r, y + h], [x + w / 2, y + h], [x + r, y + h], [x, y + h - r], [x, y + h / 2], [x, y + r]], fill);
  };
  Pen.prototype.solid = function (x, y, w, h, r) {
    this.dots.push('M' + f(x + r) + ' ' + f(y) + 'H' + f(x + w - r) + 'Q' + f(x + w) + ' ' + f(y) + ' ' + f(x + w) + ' ' + f(y + r) +
      'V' + f(y + h - r) + 'Q' + f(x + w) + ' ' + f(y + h) + ' ' + f(x + w - r) + ' ' + f(y + h) + 'H' + f(x + r) +
      'Q' + f(x) + ' ' + f(y + h) + ' ' + f(x) + ' ' + f(y + h - r) + 'V' + f(y + r) + 'Q' + f(x) + ' ' + f(y) + ' ' + f(x + r) + ' ' + f(y) + 'Z');
  };
  Pen.prototype.spiral = function (cx, cy, turns, radius) {
    var n = Math.floor(turns * 12), pts = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, a = t * turns * 2 * Math.PI, r = radius * t;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    this.line(pts);
  };
  Pen.prototype.art = function () { return { ink: this.ink.join(''), fill: this.fill.join(''), dots: this.dots.join('') }; };

  function seedOf(name) { var s = 0; for (var i = 0; i < name.length; i++) s += name.codePointAt(i); return s; }

  // Cloud: the union of three circles and a rounded base. Traced by marching rays from inside the union.
  function cloud(p) {
    function inside(x, y) {
      function c(cx, cy, r) { return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r; }
      if (c(.31, .56, .14) || c(.51, .46, .19) || c(.7, .57, .13)) return true;
      var rx = .15, ry = .54, w = .7, h = .18, r = .09;
      if (x < rx || x > rx + w || y < ry || y > ry + h) return false;
      var qx = Math.max(rx + r - x, 0, x - (rx + w - r)), qy = Math.max(ry + r - y, 0, y - (ry + h - r));
      return qx * qx + qy * qy <= r * r;
    }
    var pts = [], n = 72;
    for (var i = 0; i < n; i++) {
      var a = i / n * 2 * Math.PI, dx = Math.cos(a), dy = Math.sin(a), t = 0;
      while (t < .6 && inside(.5 + dx * (t + .004), .58 + dy * (t + .004))) t += .004;
      pts.push([.5 + dx * t, .58 + dy * t]);
    }
    var d = spline(pts, true); p.ink.push(d); p.fill.push(d);
  }
  function sleepMoon(p) {
    p.shape([[.56, .14], [.34, .22], [.22, .44], [.27, .68], [.46, .84], [.7, .86], [.84, .76], [.6, .7], [.47, .55], [.46, .33]]);
  }
  function battery(p, bars) {
    p.rrect(.12, .3, .66, .4, .1); p.solid(.81, .42, .07, .16, .03);
    for (var i = 0; i < bars; i++) p.solid(.2 + i * .175, .39, .13, .22, .04);
  }

  var DRAW = {
    flower: function (p) {
      for (var i = 0; i < 5; i++) { var a = (i * 72 - 90) * Math.PI / 180; p.blob(.5 + Math.cos(a) * .2, .44 + Math.sin(a) * .2, .14, .13, 8); }
      p.blob(.5, .44, .09, null, 8, false); p.line([[.5, .7], [.52, .8], [.5, .9]]);
    },
    moon: function (p) {
      p.shape([[.58, .12], [.36, .2], [.22, .42], [.26, .68], [.45, .86], [.7, .88], [.86, .78], [.62, .72], [.48, .56], [.47, .34]]);
      p.star(.8, .28, .06, 4, .35);
    },
    heart: function (p) { p.heart(.5, .5, .62); },
    star: function (p) { p.star(.5, .53, .42, 5, .48); },
    sparkle: function (p) { p.star(.45, .52, .36, 4, .28); p.star(.8, .2, .1, 4, .3); },
    cloud: cloud,
    sun: function (p) {
      p.blob(.5, .5, .2);
      for (var i = 0; i < 8; i++) { var a = i * 45 * Math.PI / 180; p.line([[.5 + Math.cos(a) * .3, .5 + Math.sin(a) * .3], [.5 + Math.cos(a) * .41, .5 + Math.sin(a) * .41]]); }
    },
    teaCup: function (p) {
      p.shape([[.16, .42], [.7, .42], [.67, .68], [.55, .8], [.31, .8], [.19, .68]]);
      p.arc(.72, .56, .1, -80, 90); p.line([[.12, .88], [.45, .9], [.78, .87]]);
      p.line([[.34, .33], [.3, .25], [.35, .17], [.32, .1]]); p.line([[.5, .33], [.46, .25], [.51, .17], [.48, .1]]);
    },
    cramps: function (p) {
      p.shape([[.4, .24], [.6, .24], [.62, .31], [.76, .37], [.78, .78], [.7, .88], [.3, .88], [.22, .78], [.24, .37], [.38, .31]]);
      p.rrect(.41, .12, .18, .12, .03, false);
      p.line([[.32, .55], [.41, .5], [.5, .56], [.59, .5], [.68, .55]]); p.line([[.32, .7], [.41, .65], [.5, .71], [.59, .65], [.68, .7]]);
    },
    sleepyCat: function (p) {
      p.shape([[.12, .72], [.18, .5], [.24, .32], [.3, .42], [.42, .4], [.48, .3], [.54, .48], [.72, .5], [.88, .62], [.88, .8], [.6, .86], [.2, .86]]);
      p.arc(.3, .6, .04, 20, 160, 4); p.arc(.44, .6, .04, 20, 160, 4);
      p.line([[.88, .72], [.95, .62], [.92, .5]]); p.zigzag([[.66, .16], [.78, .16], [.66, .28], [.78, .28]]);
    },
    lock: function (p) {
      p.line([[.32, .46], [.32, .3], [.4, .17], [.6, .17], [.68, .3], [.68, .46]]);
      p.rrect(.2, .44, .6, .42, .09); p.heart(.5, .65, .2);
    },
    leaf: function (p) { p.shape([[.2, .8], [.25, .45], [.5, .2], [.84, .15], [.78, .5], [.5, .76]]); p.line([[.15, .87], [.45, .55], [.7, .32]]); },
    spotting: function (p) { p.blob(.32, .38, .1); p.blob(.66, .32, .08); p.blob(.52, .68, .12); },
    flowLight: function (p) { p.droplet(.5, .55, .38); },
    flowMedium: function (p) { p.droplet(.34, .52, .28); p.droplet(.68, .58, .25); },
    flowHeavy: function (p) { p.droplet(.5, .38, .24); p.droplet(.26, .66, .21); p.droplet(.74, .66, .21); },
    headache: function (p) {
      p.blob(.45, .57, .31, .3, 12); p.zigzag([[.32, .5], [.39, .54], [.32, .58]]); p.zigzag([[.58, .5], [.51, .54], [.58, .58]]);
      p.line([[.37, .71], [.41, .69], [.45, .71], [.49, .69], [.53, .71]]); p.zigzag([[.8, .1], [.72, .21], [.82, .22], [.75, .34]]);
    },
    bloating: function (p) { p.blob(.5, .42, .29, .31, 10); p.line([[.5, .73], [.46, .8], [.54, .85], [.48, .92]]); p.arc(.5, .42, .19, 200, 245, 3); },
    acne: function (p) {
      p.face(); p.dot(.38, .45); p.dot(.62, .45); p.arc(.5, .56, .1, 30, 150, 5);
      p.blob(.29, .62, .032, null, 6, false); p.blob(.71, .64, .032, null, 6, false); p.blob(.62, .3, .028, null, 6, false);
    },
    tender: function (p) { p.heart(.5, .58, .5); p.line([[.14, .28], [.22, .34]]); p.line([[.86, .28], [.78, .34]]); p.line([[.5, .1], [.5, .19]]); },
    backPain: function (p) {
      [0, .03, .03, 0].forEach(function (dx, i) { p.rrect(.3 + dx, .13 + i * .19, .3, .13, .05); });
      p.line([[.74, .36], [.84, .3]]); p.line([[.76, .48], [.88, .48]]); p.line([[.74, .6], [.84, .66]]);
    },
    nausea: function (p) { p.blob(.5, .5, .36, null, 12, true, false); p.spiral(.5, .5, 2.25, .32); },
    cravings: function (p) {
      function rim(deg, r) { var a = deg * Math.PI / 180; return [.5 + Math.cos(a) * r, .52 + Math.sin(a) * r]; }
      var pts = []; for (var d = 15; d <= 295; d += 20) pts.push(rim(d, .35));
      pts.push(rim(312, .25), rim(332, .3), rim(352, .25)); p.shape(pts);
      p.dot(.38, .42, .04); p.dot(.56, .56, .035); p.dot(.38, .66, .035); p.dot(.64, .72, .03);
    },
    tired: function (p) {
      p.face(); p.arc(.38, .46, .06, 20, 160, 4); p.arc(.62, .46, .06, 20, 160, 4);
      p.blob(.5, .66, .045, .055, 6, false); p.zigzag([[.74, .08], [.88, .08], [.74, .2], [.88, .2]]);
    },
    happy: function (p) { p.face(); p.dot(.38, .45); p.dot(.62, .45); p.arc(.5, .54, .13, 25, 155, 6); },
    calm: function (p) { p.face(); p.arc(.38, .44, .06, 20, 160, 4); p.arc(.62, .44, .06, 20, 160, 4); p.arc(.5, .58, .08, 30, 150, 4); },
    sad: function (p) { p.face(); p.dot(.38, .45); p.dot(.62, .45); p.arc(.5, .76, .12, 215, 325, 5); },
    irritable: function (p) {
      p.face(); p.dot(.38, .49); p.dot(.62, .49); p.line([[.3, .37], [.44, .42]]); p.line([[.7, .37], [.56, .42]]); p.line([[.4, .68], [.6, .68]]);
    },
    anxious: function (p) { p.face(); p.dot(.38, .45); p.dot(.62, .45); p.line([[.36, .67], [.43, .63], [.5, .67], [.57, .63], [.64, .67]]); },
    emotional: function (p) { p.face(); p.dot(.38, .45); p.dot(.62, .45); p.arc(.5, .74, .09, 215, 325, 4); p.droplet(.68, .6, .08); },
    energyLow: function (p) { battery(p, 1); },
    energyOK: function (p) { battery(p, 2); },
    energyHigh: function (p) { battery(p, 3); p.star(.86, .16, .08, 4, .3); },
    sleepPoor: function (p) {
      sleepMoon(p); p.dot(.34, .5, .04); p.line([[.27, .4], [.37, .38]]);
      p.line([[.62, .22], [.67, .17], [.72, .22], [.77, .17], [.82, .22]]);
    },
    sleepOK: function (p) { sleepMoon(p); p.zigzag([[.66, .16], [.8, .16], [.66, .3], [.8, .3]]); },
    hadSex: function (p) { p.heart(.38, .46, .42); p.heart(.64, .6, .38); },
    pencil: function (p) { p.shape([[.22, .7], [.66, .16], [.82, .3], [.36, .84], [.18, .88]]); p.line([[.58, .24], [.74, .38]]); p.line([[.27, .74], [.31, .8]]); }
  };
  var ALIAS = { hotWaterBottle: 'cramps', sleepGreat: 'sleepyCat' };
  var cache = {};

  function art(name) {
    var key = ALIAS[name] || name;
    if (cache[key]) return cache[key];
    var draw = DRAW[key]; if (!draw) throw new Error('Unknown doodle ' + name);
    // The Swift seed is the sum of the case name's scalars; aliases keep their own case's seed, like the app.
    var p = new Pen(seedOf(name === 'hotWaterBottle' ? 'hotWaterBottle' : key));
    draw(p); return (cache[key] = p.art());
  }

  // Bear mascot: honey fur, cream muzzle, blush cheeks, lilac scarf, butter crescent.
  var BEAR = { honey: '#EDBE90', card: '#FFFFFF', lilac: '#DCD4FF', blush: '#FFD3E2', butter: '#FFEA9E' };
  function bear(pose) {
    pose = pose || 'wave';
    var out = [];
    function layer(tint, seed, draw) { var p = new Pen(seed, .003); draw(p); var a = p.art(); a.tint = tint; out.push(a); }
    layer(BEAR.honey, 11, function (p) { p.blob(.4, .895, .075, .048, 10); p.blob(.6, .895, .075, .048, 10); p.blob(.5, .7, .2, .19, 14); });
    layer(BEAR.honey, 23, function (p) {
      var L = [[.34, .6], [.24, .49], [.17, .39], [.17, .33], [.23, .31], [.29, .37], [.39, .52]];
      if (pose === 'wave') { p.shape(L); p.shape([[.65, .58], [.75, .64], [.8, .71], [.78, .76], [.71, .75], [.63, .68]]); }
      else if (pose === 'cheer') { p.shape(L); p.shape(L.map(function (q) { return [1 - q[0], q[1]]; })); }
      else { p.shape([[.34, .6], [.27, .68], [.29, .76], [.36, .77], [.44, .72]]); p.shape([[.66, .6], [.73, .68], [.71, .76], [.64, .77], [.56, .72]]); }
    });
    layer(BEAR.card, 31, function (p) { p.blob(.5, .74, .105, .09, 12); });
    layer(BEAR.lilac, 41, function (p) {
      p.shape([[.56, .56], [.65, .66], [.62, .7], [.53, .6]]);
      p.shape([[.31, .51], [.5, .54], [.69, .51], [.69, .565], [.5, .6], [.31, .565]]);
    });
    layer(BEAR.honey, 53, function (p) { p.blob(.3, .155, .085, .082, 10); p.blob(.7, .155, .085, .082, 10); });
    layer(BEAR.blush, 59, function (p) { p.blob(.305, .165, .045, .042, 8, true, false); p.blob(.695, .165, .045, .042, 8, true, false); });
    layer(BEAR.honey, 61, function (p) { p.blob(.5, .32, .245, .205, 16); });
    layer(BEAR.card, 71, function (p) { p.blob(.5, .392, .095, .068, 12); });
    layer(BEAR.blush, 79, function (p) { p.blob(.335, .375, .042, .028, 8, true, false); p.blob(.665, .375, .042, .028, 8, true, false); });
    layer(BEAR.butter, 67, function (p) {
      p.shape([[.515, .17], [.48, .18], [.465, .21], [.48, .24], [.515, .25], [.535, .24], [.505, .23], [.495, .21], [.505, .185]]);
    });
    layer(null, 83, function (p) {
      if (pose === 'sleepy') {
        p.arc(.405, .312, .032, 15, 165, 5); p.arc(.595, .312, .032, 15, 165, 5);
        p.line([[.375, .322], [.365, .334]]); p.line([[.625, .322], [.635, .334]]);
        p.zigzag([[.78, .07], [.86, .07], [.78, .14], [.86, .14]]);
      } else { p.dot(.405, .322, .024); p.dot(.595, .322, .024); }
      p.dots.push(ellipse(.5, .374, .025, .016));
      p.line([[.5, .388], [.5, .4]]); p.arc(.477, .398, .023, 20, 160, 4); p.arc(.523, .398, .023, 20, 160, 4);
    });
    return out;
  }

  /* SVG markup. Line style matches the app's DoodleView .line: fill offset (3.5%, 4%) like a print, ink 4.5% wide.
     opts: { tint, ink, misregister (0..0.1, fraction of the box), weight (fraction), edge (white die-cut, fraction) } */
  function svg(name, opts) {
    opts = opts || {};
    var a = art(name), ink = opts.ink || '#111111', tint = opts.tint || '#FFD3E2';
    var m = (opts.misregister == null ? .038 : opts.misregister) * S, w = (opts.weight || .045) * S, e = (opts.edge || 0) * S;
    var pad = Math.ceil(e / 2 + w + Math.abs(m) + 2);
    var s = '<svg viewBox="' + (-pad) + ' ' + (-pad) + ' ' + (S + pad * 2) + ' ' + (S + pad * 2) + '" aria-hidden="true" focusable="false">';
    if (e) s += '<g class="edge" fill="#fff" stroke="#fff" stroke-width="' + (e + w) + '" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="' + a.fill + '"/><path d="' + a.ink + '"/><path d="' + a.dots + '"/>' +
      (m ? '<path transform="translate(' + m + ' ' + m * 1.1 + ')" d="' + a.fill + '"/>' : '') + '</g>';
    if (a.fill) s += '<path transform="translate(' + m + ' ' + m * 1.1 + ')" fill="' + tint + '" d="' + a.fill + '"/>';
    s += '<path fill="none" stroke="' + ink + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" d="' + a.ink + '"/>';
    if (a.dots) s += '<path fill="' + ink + '" d="' + a.dots + '"/>';
    return s + '</svg>';
  }
  function bearSVG(pose, opts) {
    opts = opts || {};
    var w = (opts.weight || .02) * S, mx = (opts.misregister == null ? .012 : opts.misregister) * S, e = (opts.edge || 0) * S;
    var layers = bear(pose), s = '<svg viewBox="-6 -6 112 112" aria-hidden="true" focusable="false">';
    if (e) {
      s += '<g fill="#fff" stroke="#fff" stroke-width="' + e + '" stroke-linejoin="round">';
      layers.forEach(function (l) { if (l.fill) s += '<path d="' + l.fill + '"/>'; }); s += '</g>';
    }
    layers.forEach(function (l) {
      if (l.tint && l.fill) s += '<path transform="translate(' + mx + ' ' + mx * 1.17 + ')" fill="' + l.tint + '" d="' + l.fill + '"/>';
      if (l.ink) s += '<path fill="none" stroke="#111111" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" d="' + l.ink + '"/>';
      if (l.dots) s += '<path fill="#111111" d="' + l.dots + '"/>';
    });
    return s + '</svg>';
  }

  // A hand-drawn rounded rectangle in px, for card outlines: same pen, about a pixel of wobble.
  function frame(w, h, r, seed) {
    // Sides are gently bowed cubics, corners are real arcs, so wide cards never loop at the corners.
    var rnd = (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 * 2 - 1; }; })(seed || 7);
    var g = function (n) { return (Math.round(n * 100) / 100).toString(); };
    var i = 1.5, x0 = i, y0 = i, x1 = w - i, y1 = h - i, b = function () { return rnd() * 1.6; };
    function side(ax, ay, bx, by, nx, ny) {
      var o1 = b(), o2 = b();
      return 'C' + g(ax + (bx - ax) / 3 + nx * o1) + ' ' + g(ay + (by - ay) / 3 + ny * o1) + ' ' +
        g(ax + (bx - ax) * 2 / 3 + nx * o2) + ' ' + g(ay + (by - ay) * 2 / 3 + ny * o2) + ' ' + g(bx) + ' ' + g(by);
    }
    return 'M' + g(x0 + r) + ' ' + g(y0) + side(x0 + r, y0, x1 - r, y0, 0, 1) +
      'Q' + g(x1) + ' ' + g(y0) + ' ' + g(x1) + ' ' + g(y0 + r) + side(x1, y0 + r, x1, y1 - r, 1, 0) +
      'Q' + g(x1) + ' ' + g(y1) + ' ' + g(x1 - r) + ' ' + g(y1) + side(x1 - r, y1, x0 + r, y1, 0, 1) +
      'Q' + g(x0) + ' ' + g(y1) + ' ' + g(x0) + ' ' + g(y1 - r) + side(x0, y1 - r, x0, y0 + r, 1, 0) +
      'Q' + g(x0) + ' ' + g(y0) + ' ' + g(x0 + r) + ' ' + g(y0) + 'Z';
  }

  root.CubbyDoodles = {
    names: Object.keys(DRAW).concat(Object.keys(ALIAS)),
    sets: {
      decor: ['flower', 'moon', 'heart', 'star', 'sparkle', 'cloud', 'sun', 'teaCup', 'hotWaterBottle', 'sleepyCat', 'leaf', 'lock'],
      body: ['flowLight', 'flowMedium', 'flowHeavy', 'spotting', 'cramps', 'headache', 'bloating', 'acne', 'tender', 'backPain', 'nausea', 'cravings', 'tired'],
      moods: ['happy', 'calm', 'sad', 'irritable', 'anxious', 'emotional'],
      rest: ['energyLow', 'energyOK', 'energyHigh', 'sleepPoor', 'sleepOK', 'sleepGreat', 'teaCup', 'hotWaterBottle']
    },
    art: art, svg: svg, bear: bear, bearSVG: bearSVG, frame: frame
  };
})(typeof window !== 'undefined' ? window : globalThis);
