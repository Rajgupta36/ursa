/* Cubby asset generator, shared by lab/assets.html (knobs) and lab/appstore.html (final App Store images). */
/* Cubby asset generator. render(config) is a pure function of the config (seed included).
   Rules (2026-12-05): bear is the hero, max 3 candy colors + ink + white, white die-cut outline with one soft shadow,
   one pen weight, flat fills, the crescent stays, lowercase Jakarta ExtraBold wordmark in ink, plain canvas or one
   candy tile, App Store headlines of 5 words or fewer. */
var D = CubbyDoodles;
var INK = '#111111', CANVAS = '#FAFAF7';
var COLORS = { candy: '#FF6B9A', sunny: '#FFD23F', leafy: '#7ED9A6', lavender: '#B8A8FF', sky: '#8DB4FF', coral: '#FF8E6E', blush: '#FFD3E2', canvas: CANVAS };
var ACCENTS = ['candy', 'sunny', 'leafy', 'lavender', 'sky', 'coral', 'blush'];
var CONFETTI = ['moon', 'star', 'sparkle', 'heart', 'flower', 'cloud', 'flowLight'];
var SIZES = { icon: [1024, 1024], wordmark: [1600, 800], sheet: [1600, 1200], frame: [1320, 2868] };

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

var DEFAULTS = {
  icon:     { mode: 'icon', seed: 1, bg: 'sunny', pose: 'sleepy', zoom: 1.3, lift: 0, edge: 0.05, shadow: 0.18, confetti: 0, confettiSize: 9, tilt: 0, wobble: 0.012, mask: 1 },
  wordmark: { mode: 'wordmark', seed: 1, bg: 'canvas', pose: 'wave', layout: 'horizontal', zoom: 1, edge: 0.06, shadow: 0.16, confetti: 4, confettiSize: 12, tilt: 6, wobble: 0.012, tracking: -0.045, accent: 'candy' },
  sheet:    { mode: 'sheet', seed: 1, bg: 'blush', pose: 'all', cols: 4, rows: 3, edge: 0.07, shadow: 0.16, tilt: 10, wobble: 0.03, accents: 3, jitter: 0.2 },
  frame:    { mode: 'frame', seed: 1, bg: 'candy', pose: 'wave', headline: 'Your cycle, kept private', peek: 'right', zoom: 1, edge: 0.06, shadow: 0.18, confetti: 6, confettiSize: 11, tilt: 8, wobble: 0.012, phone: 1 }
};
var KNOBS = {
  icon: [['bg', ACCENTS.concat('canvas')], ['pose', ['sleepy', 'wave', 'cheer']], ['zoom', 1, 2.4, .05], ['lift', -0.2, 0.2, .01],
    ['edge', 0, .12, .005], ['shadow', 0, .4, .01], ['confetti', 0, 8, 1], ['confettiSize', 4, 16, .5], ['tilt', 0, 20, 1], ['wobble', 0, .04, .002], ['mask', [1, 0]]],
  wordmark: [['bg', ACCENTS.concat('canvas')], ['accent', ACCENTS], ['pose', ['wave', 'cheer', 'sleepy']], ['layout', ['horizontal', 'stacked', 'type only']],
    ['zoom', .6, 1.4, .02], ['tracking', -.08, .02, .005], ['edge', 0, .12, .005], ['shadow', 0, .4, .01], ['confetti', 0, 12, 1], ['confettiSize', 3, 20, .5], ['tilt', 0, 20, 1], ['wobble', 0, .04, .002]],
  sheet: [['bg', ACCENTS.concat('canvas')], ['pose', ['all', 'bears', 'doodles']], ['cols', 2, 6, 1], ['rows', 2, 5, 1], ['accents', 1, 3, 1],
    ['edge', 0, .14, .005], ['shadow', 0, .4, .01], ['tilt', 0, 25, 1], ['jitter', 0, .4, .02], ['wobble', 0, .06, .002]],
  frame: [['bg', ACCENTS.concat('canvas')], ['pose', ['wave', 'cheer', 'sleepy']], ['peek', ['right', 'left', 'bottom', 'center', 'none']], ['headline', 'text'],
    ['zoom', .6, 1.5, .02], ['phone', [1, 0]], ['edge', 0, .12, .005], ['shadow', 0, .4, .01], ['confetti', 0, 14, 1], ['confettiSize', 3, 20, .5], ['tilt', 0, 20, 1], ['wobble', 0, .04, .002]]
};

/* Place an SVG string (from doodles.js) as a nested svg at x,y with size s, rotated around its center. */
function place(svgStr, x, y, s, rot) {
  var inner = svgStr.replace('<svg ', '<svg x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + s.toFixed(1) + '" overflow="visible" ');
  return rot ? '<g transform="rotate(' + rot.toFixed(2) + ' ' + (x + s / 2).toFixed(1) + ' ' + (y + s / 2).toFixed(1) + ')">' + inner + '</g>' : inner;
}
function bear(c, pose, x, y, s, rot) {
  return '<g filter="url(#sh)">' + place(D.bearSVG(pose, { edge: c.edge, misregister: c.wobble, weight: .02 }), x, y, s, rot) + '</g>';
}
function doodle(c, name, tint, x, y, s, rot) {
  return '<g filter="url(#sh)">' + place(D.svg(name, { tint: tint, edge: c.edge, misregister: c.wobble * 3, weight: .045 }), x, y, s, rot) + '</g>';
}
function overlaps(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
/* Confetti doodles scattered in the free space; never on top of the hero (avoid rects). */
function confetti(c, rnd, W, H, avoid, tints) {
  var out = '', placed = avoid.slice(), n = 0, tries = 0, unit = Math.min(W, H) / 100;
  while (n < c.confetti && tries < 400) {
    tries++;
    var s = c.confettiSize * unit * (.75 + rnd() * .5), r = { x: rnd() * (W - s), y: rnd() * (H - s), w: s, h: s }, ok = true;
    for (var i = 0; i < placed.length && ok; i++) if (overlaps(r, placed[i])) ok = false;
    if (!ok) continue;
    placed.push({ x: r.x - s * .3, y: r.y - s * .3, w: s * 1.6, h: s * 1.6 });
    out += doodle(c, CONFETTI[Math.floor(rnd() * CONFETTI.length)], tints[n % tints.length], r.x, r.y, s, (rnd() * 2 - 1) * c.tilt * 1.5);
    n++;
  }
  return out;
}
function others(bg, rnd, k) {
  var pool = ACCENTS.filter(function (a) { return a !== bg; }), out = [];
  while (out.length < k && pool.length) out.push(COLORS[pool.splice(Math.floor(rnd() * pool.length), 1)[0]]);
  return out;
}
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

function render(c) {
  var W = SIZES[c.mode][0], H = SIZES[c.mode][1], rnd = mulberry32(c.seed >>> 0), body = '';
  var bgc = COLORS[c.bg] || CANVAS, sh = Math.min(W, H);
  var head = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">' +
    '<defs><filter id="sh" filterUnits="userSpaceOnUse" x="' + (-W) + '" y="' + (-H) + '" width="' + 3 * W + '" height="' + 3 * H + '"><feDropShadow dx="0" dy="' + (sh * .008).toFixed(1) + '" stdDeviation="' + (sh * .01).toFixed(1) +
    '" flood-color="#000" flood-opacity="' + c.shadow + '"/></filter>' +
    (c.mode === 'icon' && +c.mask ? '<clipPath id="m"><rect width="' + W + '" height="' + H + '" rx="' + (W * .2237) + '"/></clipPath>' : '') + '</defs>';
  var open = c.mode === 'icon' && +c.mask ? '<g clip-path="url(#m)">' : '<g>';
  body += '<rect width="' + W + '" height="' + H + '" fill="' + bgc + '"/>';

  if (c.mode === 'icon') {
    // Head centered: the bear's head center sits near (0.5, 0.3) of its box; the body runs off the bottom edge.
    var s = W * c.zoom, u = s / 112, x = W / 2 - 56 * u, y = H * (.5 - c.lift) - 36 * u;
    body += confetti(c, rnd, W, H, [{ x: W * .15, y: H * .1, w: W * .7, h: H * .9 }], others(c.bg, rnd, 2));
    body += bear(c, c.pose, x, y, s, (rnd() * 2 - 1) * c.tilt);
  } else if (c.mode === 'wordmark') {
    var fs = H * .36 * c.zoom, tw = fs * 2.55, bs = fs * 1.45, gap = fs * .15, word, bx, by, tx, ty;
    if (c.layout === 'stacked') { bx = W / 2 - bs / 2; by = H / 2 - (bs + fs * .9) / 2 - fs * .1; tx = W / 2; ty = by + bs + fs * .75; }
    else if (c.layout === 'type only') { bs = 0; tx = W / 2; ty = H / 2 + fs * .33; }
    else { var tot = bs + gap + tw; bx = W / 2 - tot / 2; by = H / 2 - bs * .52; tx = bx + bs + gap + tw / 2; ty = H / 2 + fs * .33; }
    word = '<text x="' + tx.toFixed(1) + '" y="' + ty.toFixed(1) + '" text-anchor="middle" font-family="Jakarta, Plus Jakarta Sans" font-weight="800" font-size="' + fs.toFixed(1) +
      '" letter-spacing="' + (c.tracking * fs).toFixed(2) + '" fill="' + INK + '">cubby</text>';
    var avoid = [{ x: tx - tw / 2 - fs * .2, y: ty - fs, w: tw + fs * .4, h: fs * 1.3 }];
    if (bs) avoid.push({ x: bx, y: by, w: bs, h: bs });
    body += confetti(c, rnd, W, H, avoid, [COLORS[c.accent]].concat(others(c.bg, rnd, 1)));
    if (bs) body += bear(c, c.pose, bx, by, bs, (rnd() * 2 - 1) * c.tilt);
    body += word;
  } else if (c.mode === 'sheet') {
    var cols = c.cols, rows = c.rows, cw = W / cols, ch = H / rows, cs = Math.min(cw, ch) * .78, tints = others(c.bg, rnd, c.accents);
    var bears = ['wave', 'cheer', 'sleepy'], pool = c.pose === 'bears' ? bears : c.pose === 'doodles' ? CONFETTI.concat(['happy', 'calm', 'teaCup']) : bears.concat(CONFETTI, ['happy', 'calm']);
    var bag = [];
    for (var r = 0; r < rows; r++) for (var k = 0; k < cols; k++) {
      if (!bag.length) bag = pool.slice();
      var name = bag.splice(Math.floor(rnd() * bag.length), 1)[0], j = c.jitter * cs * .5;
      var px = k * cw + (cw - cs) / 2 + (rnd() * 2 - 1) * j, py = r * ch + (ch - cs) / 2 + (rnd() * 2 - 1) * j, rot = (rnd() * 2 - 1) * c.tilt;
      body += bears.indexOf(name) >= 0 ? bear(c, name, px, py, cs, rot) : doodle(c, name, tints[(r * cols + k) % tints.length], px + cs * .03, py + cs * .03, cs * .94, rot);
    }
  } else {
    var pad = W * .08, hs = W * .105, lines = wrap(c.headline, 14), hy = H * .07 + hs;
    var hl = lines.map(function (l, i) { return '<text x="' + (W / 2) + '" y="' + (hy + i * hs * 1.02).toFixed(1) + '" text-anchor="middle" font-family="Jakarta, Plus Jakarta Sans" font-weight="800" font-size="' + hs +
      '" letter-spacing="' + (-.045 * hs).toFixed(1) + '" fill="' + INK + '">' + esc(l) + '</text>'; }).join('');
    // Phone: the screen keeps the screenshot's own aspect (1320 x 2868), so nothing is cropped.
    var top = hy + (lines.length - 1) * hs * 1.02 + hs * .6, pw = W * .74, bz = pw * .03, sw = pw - bz * 2, shh = sw * 2868 / 1320,
      ph = shh + bz * 2, px2 = (W - pw) / 2, py2 = top, sx = px2 + bz, sy = py2 + bz, srx = sw * .125;
    var phone = +c.phone ? '<rect x="' + px2 + '" y="' + py2 + '" width="' + pw + '" height="' + ph + '" rx="' + (srx + bz) + '" fill="' + INK + '" filter="url(#sh)"/>' +
      '<clipPath id="scr"><rect x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + shh + '" rx="' + srx + '"/></clipPath>' +
      (c.image ? '<image href="' + esc(c.image) + '" x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + shh + '" clip-path="url(#scr)" preserveAspectRatio="xMidYMid slice"/>'
        : '<rect x="' + sx + '" y="' + sy + '" width="' + sw + '" height="' + shh + '" rx="' + srx + '" fill="' + CANVAS + '"/>' +
          '<text x="' + W / 2 + '" y="' + (py2 + ph / 2) + '" text-anchor="middle" font-family="Jakarta" font-weight="600" font-size="' + W * .03 + '" fill="#9A9A92">screenshot goes here</text>') : '';
    var avoid2 = [{ x: pad * .5, y: H * .03, w: W - pad, h: top - H * .03 }, { x: px2 - 20, y: py2 - 20, w: pw + 40, h: ph + 40 }];
    var bs2 = W * .42 * c.zoom, bx2, by2, peek = '';
    if (c.peek === 'right') { bx2 = W - bs2 * .72; by2 = py2 + ph * .5; }
    else if (c.peek === 'left') { bx2 = -bs2 * .28; by2 = py2 + ph * .5; }
    else if (c.peek === 'bottom') { bx2 = W / 2 - bs2 / 2; by2 = H - bs2 * .62; }
    else if (c.peek === 'center') { bs2 = W * .78 * c.zoom; bx2 = W / 2 - bs2 / 2; by2 = top + (H - top - bs2) * .45; }
    if (c.peek !== 'none') { avoid2.push({ x: bx2, y: by2, w: bs2, h: bs2 }); peek = bear(c, c.pose, bx2, by2, bs2, (rnd() * 2 - 1) * c.tilt); }
    body += confetti(c, rnd, W, H, avoid2, others(c.bg, rnd, 2)) + hl + phone + peek;
  }
  return head + open + body + '</g></svg>';
}
function wrap(t, max) {
  if (String(t).indexOf('|') >= 0) return String(t).split('|').map(function (l) { return l.trim(); }).slice(0, 3); // manual breaks
  var words = String(t).split(/\s+/), lines = [], cur = '';
  words.forEach(function (w) { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
  if (cur) lines.push(cur); return lines.slice(0, 3);
}
window.CubbyGen = { render: render, SIZES: SIZES, DEFAULTS: DEFAULTS, KNOBS: KNOBS };
