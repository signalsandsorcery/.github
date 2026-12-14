// Run with Node.js 22 or later. No external packages required.
const fs = require('node:fs');
const path = require('node:path');
const {
  brand,
  scope,
  lab,
  score,
  player,
  shared,
  dedicated,
  interface: ui,
} = require('./ecosystem.json');
const W = 1800,
  H = 1460;
const letters = Object.keys(score.parts);
const platforms = [...lab.platforms, ...player.platforms];

function requireLayout(ok, message) {
  if (!ok) throw new Error(message);
}
requireLayout(
  letters.join('') === 'ABC' && lab.tracks.length === 3,
  'The score illustration uses three parts A, B, C and three tracks.',
);
requireLayout(
  letters.every((id) => /^#[a-fA-F0-9]{6}$/.test(score.parts[id].color)),
  'Part colors must be six-digit hex values.',
);
requireLayout(
  lab.platforms.length === 4 && player.platforms.length === 3,
  'The platform grid uses four Lab columns and three player columns.',
);
requireLayout(
  player.paths.length === 2 && player.paths.every((p) => /^[ABC]{4}$/.test(p.order)),
  'Each of the two playback examples must have four A, B or C steps.',
);
requireLayout(
  shared.length === 6 && shared.every((l) => [2, 7].includes(l.map.length)),
  'The layout expects six libraries with either two product roles or seven platform labels.',
);
const C = {
  bg: '#22272E',
  ink: '#F3F4F1',
  white: '#FFFFFF',
  soft: '#D7DEE0',
  dim: '#B4C6CB',
  edge: '#789093',
  line: '#506169',
  faint: '#3E5058',
  deep: '#182127',
  iron: '#293239',
  inlay: '#1D242B',
  jade: '#8AEBBD',
  sage: '#62C896',
  emerald: '#30584D',
  mist: '#B5DFDE',
  band: '#263F3C',
  steel: '#33434B',
  bright: '#EAF8F6',
  enamel: '#1A3030',
};
const rye = 'Rye, Georgia, serif';
const zlib = require('node:zlib');
const asset = (name) => fs.readFileSync(path.join(__dirname, 'assets', name));
const font = asset('Rye-Regular.ttf').toString('base64');
const license = asset('OFL.txt').toString('utf8');

const colors = Object.fromEntries(letters.map((key) => [key, score.parts[key].color]));
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '&#xa;');
const n = (x) => Number(x.toFixed(3));
// Paired outputs share geometry. SVG uses page coordinates, while draw.io stores
// coordinates relative to the enclosing group. Each SVG embeds the same page XML.
const gcss = 'group;html=0;connectable=0;container=0;recursiveResize=1;collapsible=0;';
const openTag = (s, attributes = '') => '<' + s + ' ' + attributes + '>';
const a = (dict) =>
  Object.keys(dict)
    .map((k) => k + '="' + esc(dict[k]) + '"')
    .join(' ');
let page, parent;
const pages = [];
function canvas(title, id, desc) {
  page = {
    id,
    title,
    desc,
    svg: [],
    cells: [],
    root: id === 'flow' ? '0' : 'map-root',
    layer: id === 'flow' ? '1' : 'map-layer',
    ids: new Set(),
  };
  pages.push(page);
  parent = { id: page.layer, x: 0, y: 0 };
}
function newid(id) {
  id = page.id + '-' + id;
  if (!/^[A-Za-z][\w.-]*$/.test(id)) throw Error('Invalid diagram ID ' + id);
  if (page.ids.has(id)) throw Error('ID used twice ' + id);
  page.ids.add(id);
  return id;
}
function put(id, x, y, w, h, style, value = '', other = {}) {
  const attrs = { id, value, style, vertex: '1', parent: parent.id, ...other };
  page.cells.push(
    openTag('mxCell', a(attrs)) +
      '<mxGeometry ' +
      a({ x: n(x - parent.x), y: n(y - parent.y), width: n(w), height: n(h), as: 'geometry' }) +
      '/></mxCell>',
  );
}
function group(tag, x, y, w, h, fn) {
  const id = newid(tag);
  put(id, x, y, w, h, gcss, '', { connectable: '0' });
  const old = parent;
  parent = { id, x, y };
  page.svg.push('<g id="' + id + '">');
  fn();
  page.svg.push('</g>');
  parent = old;
}
function rect(tag, x, y, w, h, fill, stroke = 'none', sw = 1, rad = 0) {
  let id = newid(tag);
  put(
    id,
    x,
    y,
    w,
    h,
    'shape=rectangle;html=0;whiteSpace=wrap;strokeColor=' +
      stroke +
      ';strokeWidth=' +
      sw +
      ';fillColor=' +
      fill +
      ';rounded=' +
      (rad ? 1 : 0) +
      ';absoluteArcSize=1;arcSize=' +
      2 * rad +
      ';',
  );
  page.svg.push(
    '<rect ' + a({ id, x, y, width: w, height: h, rx: rad, fill, stroke, 'stroke-width': sw }) + '/>',
  );
}
function label(
  tag,
  content,
  x,
  y,
  w,
  size,
  color = C.ink,
  bold = false,
  align = 'left',
  family = 'Arial',
  opts = {},
) {
  const id = newid(tag),
    h = opts.h || Math.ceil(size * 1.34),
    cx = align === 'left' ? x : align === 'right' ? x + w : x + w / 2;
  const style =
    'text;html=0;strokeColor=none;fillColor=none;align=' +
    align +
    ';verticalAlign=middle;whiteSpace=nowrap;rounded=0;autosize=0;spacing=0;spacingTop=0;spacingLeft=0;spacingRight=0;spacingBottom=0;fontColor=' +
    color +
    ';fontFamily=' +
    family +
    ';fontSize=' +
    size +
    ';fontStyle=' +
    (bold ? 1 : 0) +
    ';';
  put(id, x, y - h / 2, w, h, style, content);

  const attrs = {
    id,
    x: n(cx),
    y: n(y + (family === rye ? 0.35 : 0.346) * size),
    'text-anchor': { left: 'start', right: 'end', center: 'middle' }[align],
    fill: color,
    'font-family': family === rye ? rye : family + ', Helvetica, sans-serif',
    'font-weight': bold ? 700 : 400,
    'font-size': size,
  };
  page.svg.push(openTag('text', a(attrs)) + esc(content) + '</text>');
}
function center(tag, content, cx, y, w, size, color = C.ink, bold = false, family = 'Arial') {
  label(tag, content, cx - w / 2, y, w, size, color, bold, 'center', family);
}
function circle(tag, x, y, r, fill, content = '', size = 24, tc = C.white, stroke = 'none', sw = 1) {
  const id = newid(tag);
  const st =
    'ellipse;shape=ellipse;perimeter=ellipsePerimeter;html=0;aspect=fixed;align=center;verticalAlign=middle;fontStyle=1;spacing=0;fontSize=' +
    size +
    ';fontFamily=Arial;fontColor=' +
    tc +
    ';fillColor=' +
    fill +
    ';strokeColor=' +
    stroke +
    ';strokeWidth=' +
    sw +
    ';';
  put(id, x - r, y - r, 2 * r, 2 * r, st, content);
  page.svg.push(
    '<g id="' + id + '"><circle ' + a({ cx: x, cy: y, r, fill, stroke, 'stroke-width': sw }) + '/>',
  );
  if (content)
    page.svg.push(
      '<text ' +
        a({
          x,
          y: n(y + 0.35 * size),
          'text-anchor': 'middle',
          'font-family': 'Arial, Helvetica, sans-serif',
          'font-weight': 700,
          'font-size': size,
          fill: tc,
        }) +
        '>' +
        esc(content) +
        '</text>',
    );
  page.svg.push('</g>');
  return { id, x, y, r };
}
function line(tag, x1, y1, x2, y2, c, sw = 2, arrow = 'none', sz = 8, con = null) {
  let id = newid(tag);
  let both = arrow === 'both',
    end = arrow !== 'none';
  let st =
    'edgeStyle=none;rounded=0;html=0;startArrow=' +
    (both ? 'block' : 'none') +
    ';endArrow=' +
    (end ? 'block' : 'none') +
    ';strokeWidth=' +
    sw +
    ';strokeColor=' +
    c +
    ';startFill=1;endFill=1;startSize=' +
    sz +
    ';endSize=' +
    sz +
    ';' +
    (con ? 'sourcePerimeterSpacing=5;targetPerimeterSpacing=5;' : '');
  const attrs = { id, value: '', style: st, edge: '1', parent: parent.id };
  if (con) {
    attrs.source = con[0].id;
    attrs.target = con[1].id;
  }
  let p = (x, y, k) => '<mxPoint ' + a({ x: n(x - parent.x), y: n(y - parent.y), as: k }) + '/>';
  page.cells.push(
    openTag('mxCell', a(attrs)) +
      '<mxGeometry relative="1" as="geometry">' +
      p(x1, y1, 'sourcePoint') +
      p(x2, y2, 'targetPoint') +
      '</mxGeometry></mxCell>',
  );
  let dist = Math.hypot(x2 - x1, y2 - y1),
    ux = (x2 - x1) / dist,
    uy = (y2 - y1) / dist,
    L = sz + sw,
    H = L * 0.54;
  function head(x, y, d) {
    const bx = x - d * ux * L,
      by = y - d * uy * L;
    return (
      '<path d="M ' +
      n(x) +
      ' ' +
      n(y) +
      ' L ' +
      n(bx + uy * H) +
      ' ' +
      n(by - ux * H) +
      ' L ' +
      n(bx - uy * H) +
      ' ' +
      n(by + ux * H) +
      ' Z" fill="' +
      c +
      '"/>'
    );
  }
  let svg =
    '<g id="' +
    id +
    '"><path d="M ' +
    n(x1 + (both ? L * 0.8 * ux : 0)) +
    ' ' +
    n(y1 + (both ? L * 0.8 * uy : 0)) +
    ' L ' +
    n(x2 - (end ? L * 0.8 * ux : 0)) +
    ' ' +
    n(y2 - (end ? L * 0.8 * uy : 0)) +
    '" stroke="' +
    c +
    '" stroke-width="' +
    sw +
    '" fill="none"/>';
  if (both) svg += head(x1, y1, -1);
  if (end) svg += head(x2, y2, 1);
  page.svg.push(svg + '</g>');
}
function connect(tag, u, v, c, arrows = 'end', sw = 3, sz = 10) {
  const k = Math.hypot(v.x - u.x, v.y - u.y),
    dx = (v.x - u.x) / k,
    dy = (v.y - u.y) / k;
  line(
    tag,
    u.x + dx * (u.r + 5),
    u.y + dy * (u.r + 5),
    v.x - dx * (v.r + 5),
    v.y - dy * (v.r + 5),
    c,
    sw,
    arrows,
    sz,
    [u, v],
  );
}
// Each decorative device produces a native draw.io stencil and a matching group of SVG paths.
// Geometry is local to the ornament, so moving a dial never displaces its internal details.
function engraving(tag, x, y, w, h, paint) {
  const id = newid(tag);
  const v = [],
    m = ['<linecap cap="round"/><linejoin join="round"/>'];
  let strokeColor, strokeW, fillColor;
  function draw(node, xml, c, sw, fill) {
    const stroke = c && c !== 'none',
      filled = fill && fill !== 'none';
    if (stroke && c !== strokeColor) {
      m.push('<strokecolor color="' + c + '"/>');
      strokeColor = c;
    }
    if (stroke && sw !== strokeW) {
      m.push('<strokewidth width="' + sw + '"/>');
      strokeW = sw;
    }
    if (filled && fill !== fillColor) {
      m.push('<fillcolor color="' + fill + '"/>');
      fillColor = fill;
    }
    m.push(xml, stroke ? (filled ? '<fillstroke/>' : '<stroke/>') : '<fill/>');
    v.push(
      '<' +
        node +
        ' stroke="' +
        (c || 'none') +
        '" stroke-width="' +
        sw +
        '" fill="' +
        (fill || 'none') +
        '"/>',
    );
  }
  function e(cx, cy, rx, ry, c = C.ink, s = 1, f = 'none') {
    draw(
      'ellipse ' + a({ cx: n(cx), cy: n(cy), rx: n(rx), ry: n(ry) }),
      '<ellipse ' + a({ x: n(cx - rx), y: n(cy - ry), w: n(rx * 2), h: n(ry * 2) }) + '/>',
      c,
      s,
      f,
    );
  }
  function dot(x, y, r, c = C.ink) {
    e(x, y, r, r, 'none', 0, c);
  }
  function ring(x, y, r, c = C.ink, sw = 1, f = 'none') {
    e(x, y, r, r, c, sw, f);
  }
  function d(segments, c = C.ink, s = 1, f = 'none') {
    const cmds = { M: 'move', L: 'line', C: 'curve', Q: 'quad', Z: 'close' };
    const path = [],
      stencil = [];
    for (const [op, ...numbers] of segments) {
      let key = [];
      const p = numbers.map(n);
      path.push(op + p.join(' '));
      for (let i = 0; i < p.length; i += 2) {
        const suffix = p.length > 2 ? String(i / 2 + 1) : '';
        key.push('x' + suffix + '="' + p[i] + '" y' + suffix + '="' + p[i + 1] + '"');
      }
      stencil.push('<' + cmds[op] + (key.length ? ' ' + key.join(' ') : '') + '/>');
    }
    draw('path d="' + path.join(' ') + '"', '<path>' + stencil.join('') + '</path>', c, s, f);
  }
  const seg = (x1, y1, x2, y2, c, sw) =>
    d(
      [
        ['M', x1, y1],
        ['L', x2, y2],
      ],
      c,
      sw,
    );
  const diamond = (x, y, rx, ry, c = C.ink, sw = 1, f = 'none') =>
    d([['M', x, y - ry], ['L', x + rx, y], ['L', x, y + ry], ['L', x - rx, y], ['Z']], c, sw, f);
  function star(x, y, r, c = C.ink, ratio = 0.78) {
    let b = r * ratio;
    const segments = [['M', x, y - r]];
    for (let k = 0; k < 4; k++) {
      const theta = ((k - 1) * Math.PI) / 2,
        dx = Math.cos(theta),
        dy = Math.sin(theta);
      segments.push([
        'C',
        x + b * (0.12 * dx - 0.06 * dy),
        y + r * (0.12 * dy + 0.06 * dx),
        x + b * (0.06 * dx - 0.12 * dy),
        y + r * (0.06 * dy + 0.12 * dx),
        x - b * dy,
        y + r * dx,
      ]);
    }
    d(segments, 'none', 0, c);
  }
  function knob(cx, cy, r) {
    ring(cx, cy, r, C.edge, 1.2, C.bg);
    ring(cx, cy, r * 0.73, C.ink, 1.5, C.inlay);
    dot(cx, cy, r * 0.48, C.dim);
    seg(cx - r * 0.3, cy + r * 0.3, cx + r * 0.3, cy - r * 0.3, C.deep, Math.max(1.2, r * 0.18));
  }
  paint({ e, dot, ring, d, seg, diamond, star, knob });
  const xml =
    '<shape ' +
    a({ name: tag, w, h, aspect: 'variable', strokewidth: 1 }) +
    '><connections/><background/><foreground>' +
    m.join('') +
    '</foreground></shape>';
  const code = zlib.deflateRawSync(encodeURIComponent(xml), { level: 9 }).toString('base64');
  put(
    id,
    x,
    y,
    w,
    h,
    'shape=stencil(' + code + ');html=0;strokeColor=' + C.ink + ';fillColor=none;resizable=1;',
  );
  page.svg.push(
    '<g ' +
      a({
        id,
        transform: 'translate(' + x + ' ' + y + ')',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      }) +
      '>' +
      v.join('') +
      '</g>',
  );
}

function art(tag, file, title, x, y, w) {
  const id = newid(tag),
    h = (w * 630) / 1200;
  const b64 = asset(file + '-og.jpg').toString('base64');
  put(
    id,
    x,
    y,
    w,
    h,
    'shape=image;verticalLabelPosition=bottom;verticalAlign=top;imageAspect=1;aspect=fixed;image=data:image/jpeg,' +
      b64 +
      ';',
  );
  page.svg.push(
    '<image ' +
      a({ id, x, y, width: w, height: h, 'xlink:href': 'data:image/jpeg;base64,' + b64 }) +
      '><title>' +
      esc(title) +
      '</title></image>',
  );
}
function display(tag, title, cx, y, width, size, ink = C.ink) {
  center(tag, title, cx, y, width, size, ink, false, rye);
}
function shaft(tag, x1, x2, y, color = C.edge) {
  engraving(tag, x1, y - 8, x2 - x1, 16, ({ seg, diamond, dot }) => {
    let w = x2 - x1;
    seg(9, 8, w - 9, 8, color, 1.6);
    for (let k of [0, w]) {
      const dir = k === 0 ? 1 : -1;
      diamond(k + 5 * dir, 8, 4.5, 4.5, color, 1.5, C.bg);
      dot(k + 17 * dir, 8, 2.1, C.ink);
    }
  });
}
function compass(o, x, y, r) {
  const { seg, ring, dot, star, diamond } = o;
  for (let k = 0; k < 8; k++) {
    let t = (Math.PI * k) / 4,
      dx = Math.cos(t),
      dy = Math.sin(t);
    seg(
      x + dx * r * 0.23,
      y + dy * r * 0.23,
      x + dx * r * (k % 2 ? 0.79 : 1),
      y + dy * r * (k % 2 ? 0.79 : 1),
      C.edge,
      1.3,
    );
  }
  ring(x, y, r * 0.71, C.dim, 1.4);
  ring(x, y, r * 0.52, C.edge, 1);
  diamond(x, y, r * 0.95, r * 0.99, C.dim, 1);
  for (let d of [-1, 1]) {
    dot(x + d * r * 0.71, y, 2.4, C.jade);
    dot(x, y + d * r * 0.71, 2.4, C.jade);
  }
  star(x, y, r, C.ink, 0.91);
  diamond(x, y, r * 0.18, r * 0.24, C.jade, 1, C.bg);
}
function corner(i, dx, dy) {
  const size = 104,
    x = dx > 0 ? 17 : W - size - 17,
    y = dy > 0 ? 17 : H - size - 17;
  engraving('corner-' + i, x, y, size, size, (o) => {
    const X = (a) => (dx > 0 ? a : size - a),
      Y = (b) => (dy > 0 ? b : size - b);
    const ribbon = (p) => p.map(([op, ...rest]) => [op, ...rest.map((s, j) => (j % 2 ? Y(s) : X(s)))]);
    for (let flip of [false, true]) {
      const render = (arr, c, sw, f) =>
        o.d(
          ribbon(arr.map(([op, ...rest]) => [op, ...rest.map((s, j) => (flip ? rest[j ^ 1] : s))])),
          c,
          sw,
          f,
        );
      render(
        [
          ['M', 6, 88],
          ['C', 5, 57, 40, 62, 35, 41],
          ['C', 32, 28, 12, 31, 15, 42],
          ['C', 16, 48, 24, 48, 24, 42],
        ],
        C.dim,
        1.65,
      );
      render(
        [
          ['M', 7, 81],
          ['C', 8, 47, 35, 67, 32, 38],
        ],
        C.edge,
        1.1,
      );
      render(
        [['M', 8, 74], ['C', 5, 49, 21, 60, 23, 51], ['C', 28, 61, 11, 60, 8, 74], ['Z']],
        C.soft,
        1.3,
        C.dim,
      );
      render(
        [
          ['M', 8, 95],
          ['L', 8, 86],
          ['L', 13, 81],
        ],
        C.soft,
        1.3,
      );
    }
    o.star(X(15), Y(15), 14, C.ink, 0.97);
    o.diamond(X(15), Y(15), 7, 7, C.dim, 1.1);
    o.dot(X(15), Y(15), 2.7, C.deep);
    o.dot(X(23), Y(42), 2, C.ink);
    o.dot(X(42), Y(23), 2, C.ink);
  });
}
function border() {
  group('frame', 0, 0, W, H, () => {
    rect('paper', 0, 0, W, H, C.bg);
    rect('outside', 18, 18, W - 36, H - 36, 'none', C.edge, 1.4, 28);
    rect('inside', 24, 24, W - 48, H - 48, 'none', C.faint, 1, 28);
    [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ].forEach(([x, y], i) => corner(i, x, y));
    for (let y of [32, H - 32]) {
      engraving('finial-' + y, 810, y - 13, 180, 26, ({ d, diamond, star, dot }) => {
        d(
          [
            ['M', 1, 13],
            ['L', 38, 13],
            ['Q', 68, 13, 72, 6],
            ['L', 90, 13],
            ['L', 108, 6],
            ['Q', 112, 13, 142, 13],
            ['L', 179, 13],
          ],
          C.edge,
          1.2,
        );
        for (let k of [52, 128]) diamond(k, 13, 7, 3, C.dim, 1, C.bg);
        star(90, 13, 13, C.jade, 1.4);
        dot(90, 13, 2, C.deep);
      });
    }
  });
}
// Paired scrolls built like audio cables, with a radiating transit scale.
function rail(tag, x, y, w, flipped) {
  engraving(tag, x, y - 50, w, 100, (o) => {
    const { d, dot, ring, star, seg } = o;
    const X = (v) => (flipped ? w - v : v);
    const path = (seq, c, s, f) =>
      d(
        seq.map(([t, ...args]) => [t, ...args.map((v, i) => (i % 2 ? v : X(v)))]),
        c,
        s,
        f,
      );
    const top = [
      ['M', 17, 50],
      ['C', 85, 50, 79, 4, 155, 15],
      ['C', 206, 21, 236, 95, 314, 73],
      ['C', 354, 63, 410, 26, w - 14, 50],
    ];
    const bottom = [
      ['M', 17, 50],
      ['C', 90, 50, 100, 105, 177, 77],
      ['C', 230, 57, 222, 28, 309, 28],
      ['Q', 361, 28, w - 34, 50],
    ];
    path(top, C.dim, 4);
    path(top, C.bg, 1.5);
    path(bottom, C.edge, 1.3);
    for (let i = 0; i < 2; i++) {
      const v = i ? 1 : -1;
      const spiral = [
        ['M', 62, 50],
        ['C', 93, 50, 97, 50 + 30 * v, 138, 50 + 26 * v],
        ['C', 176, 50 + 22 * v, 182, 50 + 5 * v, 166, 50 + 5 * v],
        ['C', 153, 50 + 5 * v, 154, 50 + 19 * v, 161, 50 + 14 * v],
      ];
      path(spiral, C.dim, 1.5);
      dot(X(161), 50 + 14 * v, 2, C.white);
      const leaf = [
        ['M', 98, 50 + 16 * v],
        ['C', 132, 50 + 22 * v, 123, 50 + 3 * v, 150, 50 + 7 * v],
        ['C', 137, 50 + 10 * v, 127, 50 + 26 * v, 98, 50 + 16 * v],
        ['Z'],
      ];
      path(leaf, C.soft, 1, C.dim);
      path(
        [
          ['M', 232, 50],
          ['C', 277, 50 + 6 * v, 275, 50 + 38 * v, 292, 50 + 37 * v],
          ['Q', 304, 50 + 35 * v, 298, 50 + 30 * v],
        ],
        C.edge,
        1.2,
      );
      star(X(354), 50 + 23 * v, 7, C.dim);
      dot(X(373), 50 + 15 * v, 2, C.soft);
    }
    seg(X(24), 50, X(w - 20), 50, C.edge, 1);
    for (let i = -16; i <= 16; i++) {
      const h = 2 + 24 * Math.exp((-i * i) / 56) * (0.22 + 0.78 * Math.abs(Math.cos(i * 0.74)));
      seg(X(407 + i * 4.1), 50 - h, X(407 + i * 4.1), 50 + h, C.jade, 1.4);
    }
    for (let k of [17, 62, 326, w - 14]) {
      ring(X(k), 50, 4.4, C.soft, 1.5, C.bg);
      dot(X(k), 50, 1.4, C.ink);
    }
    compass(o, X(205), 50, 37);
    star(X(93), 50, 9, C.ink);
  });
}
function headings(second) {
  if (!second) {
    group('masthead', 60, 32, 1680, 122, () => {
      rail('cable-left', 70, 86, 508, false);
      rail('cable-right', 1222, 86, 508, true);
      display('brand', brand, 900, 77, 640, 59);
      center('title', 'INTERACTIVE MUSIC', 765, 131, 267, 20, C.jade, true);
      center('purpose', scope, 1033, 131, 282, 20, C.dim, true);
      engraving('divider', 881, 119, 24, 24, ({ star }) => star(12, 12, 11));
    });
  } else {
    group('masthead', 64, 35, 1672, 262, () => {
      art('hero-left', 'daw-engine', 'Grimoire engine', 71, 41, 472);
      art('hero-right', 'audio-platform', 'Aethergate audio devices', 1257, 41, 472);
      display('brand', brand, 900, 101, 690, 60);
      display('title', 'Component map', 900, 171, 680, 43, C.jade);
      center('purpose', scope, 900, 230, 530, 21, C.soft, true);
      shaft('key-left', 602, 735, 230);
      shaft('key-right', 1065, 1198, 230);
      for (const cx of [608, 1192])
        engraving('star-' + cx, cx - 38, 133, 76, 76, (o) => compass(o, 38, 38, 32));
    });
  }
}
function patch(tag, from, to, y, labelText) {
  const middle = (from + to) / 2;
  group(tag, from - 12, y - 50, to - from + 24, 68, () => {
    center(tag + '-label', labelText, middle, y - 34, 136, 22, C.jade, true);
    engraving(tag + '-jack', from - 15, y - 18, 57, 36, (o) => {
      o.ring(15, 18, 12, C.edge, 1.8, C.bg);
      o.ring(15, 18, 8, C.ink, 1.4, C.bg);
      o.seg(15, 18, 42, 18, C.soft, 8);
      o.seg(15, 18, 42, 18, C.deep, 3);
      for (let i = 24; i < 40; i += 4) o.seg(i, 13, i, 23, C.ink, 2);
    });
    line(tag + '-bridge', from + 27, y, to, y, C.jade, 3, 'end', 12);
  });
}
function armillary(cx, cy) {
  // The lettered circles and the six directions sit above the engraving as editable graph nodes.
  group('orrery-transition', cx - 190, cy - 159, 380, 318, () => {
    engraving('instrument', cx - 190, cy - 159, 380, 318, (o) => {
      const { d, ring, e, dot, star, seg, diamond } = o;
      const x = 190,
        y = 159;
      const pos = (r, t) => [x + Math.cos(t) * r, y + Math.sin(t) * r];
      for (let r of [119, 123, 141, 146])
        ring(x, y, r, r === 141 ? C.soft : C.edge, r === 141 ? 2.2 : 1.25);
      for (let k = 0; k < 120; k++) {
        const t = (k * Math.PI) / 60;
        seg(
          ...pos(k % 10 === 0 ? 124 : k % 5 === 0 ? 127 : 133, t),
          ...pos(140, t),
          k % 5 === 0 ? C.ink : C.edge,
          k % 10 === 0 ? 3.2 : 1.25,
        );
        if (k % 2 === 0) dot(...pos(111, t), 1.3, C.dim);
        if (k % 10 === 0) ring(...pos(146, t), 3.5, C.soft, 1.3, C.deep);
      }
      e(x, y, 182, 54, C.edge, 1.4);
      e(x, y, 175, 49, C.faint, 1.15);
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          star(x + 122 * sx, y + 105 * sy, 10, C.soft);
          star(x + 161 * sx, y + 70 * sy, 6, C.dim);
          dot(x + 142 * sx, y + 89 * sy, 2, C.dim);
          dot(x + 136 * sx, y + 80 * sy, 1.6, C.ink);
        }
        star(x + 166 * sx, y, 16, C.white);
        const sy = (p) => x + sx * p;
        d(
          [
            ['M', sy(3), y - 146],
            ['C', sy(90), y - 168, sy(84), y - 104, sy(144), y - 82],
            ['Q', sy(192), y - 68, sy(170), y - 30],
          ],
          C.edge,
          1.2,
        );
      }
      star(x, y + 144, 14, C.ink);
      star(x, y - 144, 14, C.white);
      ring(x, y, 38, C.faint, 1.3);
      // A faceted prism at the center of the instrument.
      const xt = x,
        yt = y + 1;
      diamond(xt, yt, 19, 34, C.ink, 1.8, C.deep);
      d([['M', xt, yt - 34], ['L', xt - 19, yt], ['L', xt - 3, yt - 10], ['Z']], C.ink, 1.1, C.ink);
      d([['M', xt, yt + 34], ['L', xt + 19, yt], ['L', xt + 1, yt + 6], ['Z']], C.dim, 1.2, C.dim);
      d(
        [['M', xt - 19, yt], ['L', xt - 3, yt - 10], ['L', xt + 19, yt], ['L', xt + 1, yt + 6], ['Z']],
        C.soft,
        1.2,
        C.emerald,
      );
      for (let i = 0; i < 4; i++)
        seg(xt + 2 + i * 3, yt - 25 + i * 5, xt + 1 + i * 3, yt - 10 + i * 1.5, C.dim, 1);
      for (let i = 0; i < 4; i++)
        seg(xt - 3 - i * 3, yt + 20 - i * 4, xt - 2 - i * 3, yt + 5 - i * 1.2, C.dim, 1);
      e(x, y, 37, 9, C.jade, 1.5);
      dot(x + 27, y + 6.2, 2.6, C.ink);
    });
    const nodes = [
      ['A', cx, cy - 86],
      ['B', cx - 81, cy + 53],
      ['C', cx + 81, cy + 53],
    ].map(([k, x, y]) => {
      circle('theme-rim-' + k, x, y, 30, C.bg, '', 18, C.ink, colors[k], 1.6);
      return circle('theme-' + k, x, y, 25, colors[k], k, 26, C.bg);
    });
    [
      [0, 1],
      [0, 2],
      [1, 2],
    ].forEach(([u, v]) => connect('link-' + u + v, nodes[u], nodes[v], C.ink, 'both', 3, 9));
  });
}
function scoreGrid() {
  const x = 82,
    y = 604;
  group('piano-roll', x, y, 540, 144, () => {
    const bass = [
      [
        [0, 6, 1],
        [7, 3, 0],
        [11, 4, 2],
      ],
      [
        [0, 3, 2],
        [4, 3, 2],
        [8, 3, 0],
        [12, 3, 1],
      ],
      [
        [0, 5, 1],
        [9, 6, 0],
      ],
    ];
    const kicks = [
      [0, 4, 6, 8, 12, 14],
      [0, 2, 4, 6, 8, 10, 11, 12, 14],
      [0, 5, 8, 13],
    ];
    const melody = [
      [
        [0, 3, 1],
        [4, 3, 3],
        [8, 4, 2],
        [13, 2, 4],
      ],
      [
        [0, 4, 3],
        [5, 3, 5],
        [9, 2, 4],
        [12, 3, 3],
      ],
      [
        [0, 4, 5],
        [5, 4, 3],
        [11, 4, 1],
      ],
    ];
    lab.tracks.forEach((t, i) => label('track-' + i, t, x, y + 51 + 36 * i, 78, 20, C.soft, true));
    letters.forEach((id, i) => {
      const x0 = x + 88 + 152 * i,
        c = colors[id];
      group('part-' + id, x0, y, 144, 142, () => {
        center('part-name-' + id, id + ' · ' + score.parts[id].name, x0 + 72, y + 12, 144, 20, c, true);
        rect('track-bed-' + id, x0, y + 34, 144, 108, C.deep, C.line, 1, 4);
        for (let j = 1; j < 4; j++)
          line('grid-' + id + j, x0 + j * 36, y + 34, x0 + j * 36, y + 142, C.faint, 1);
        for (let j = 1; j < 3; j++)
          line('track-row-' + id + j, x0, y + 34 + j * 36, x0 + 144, y + 34 + j * 36, C.faint, 1);
        function note(t, j, start, len, n0) {
          rect(
            id + '-note-' + t + '-' + j,
            x0 + 6 + start * 8.5,
            y + 59 + t * 36 - n0 * 4.1,
            len * 8.5,
            5.5,
            c,
            'none',
            1,
            1.3,
          );
        }
        melody[i].forEach((v, j) => note(0, j, ...v));
        bass[i].forEach(([pos, len, k], j) => note(1, j, pos, len, k + 1));
        kicks[i].forEach((p, j) => note(2, j, p, 0.87, p % 4 === 0 ? 1 : 3));
      });
    });
  });
}
function examples() {
  group('playthroughs', 1174, 603, 550, 144, () => {
    player.paths.forEach(({ name, order }, j) => {
      const y = 638 + 73 * j;
      group('performance-' + j, 1174, y - 30, 550, 60, () => {
        label('mode-' + j, name, 1180, y, 143, 22, C.soft, true);
        const nodes = order
          .split('')
          .map((k, t) => circle('path-' + j + '-' + t, 1364 + t * 106, y, 26, colors[k], k, 25, C.bg));
        for (let t = 0; t < 3; t++)
          connect('next-' + j + '-' + t, nodes[t], nodes[t + 1], C.dim, 'end', 2.5, 9);
      });
    });
  });
}
function transit() {
  engraving('signal-traces', 690, 600, 420, 145, ({ seg, star, d, e, ring, dot }) => {
    for (let j = 0; j < 3; j++) {
      const y = 33 + 39 * j;
      ring(20, y, 7, C.dim, 1.3, C.deep);
      dot(20, y, 3, C.jade);
      seg(27, y, 66, y, C.edge, 1.7);
      const h = j === 0 ? 14 : 11;
      for (let i = -15; i <= 15; i++) {
        const amplitude =
          1 + Math.pow(Math.cos(i / 10), 2) * h * (0.23 + 0.77 * Math.abs(Math.sin(0.99 * i + j * 3.7)));
        seg(134 + i * 4.45, y - amplitude, 134 + i * 4.45, y + amplitude, [C.jade, C.ink, C.mist][j], 2);
      }
      d(
        [
          ['M', 201, y],
          ['C', 248, y, 259, 72, 304, 72],
        ],
        C.soft,
        2,
      );
    }
    seg(305, 72, 395, 72, C.edge, 1.35);
    for (let i = -9; i <= 9; i++) {
      const h = 3 + Math.abs(Math.cos(0.56 * i) * Math.cos(0.17 * i)) * 26;
      seg(344 + 3.5 * i, 72 - h, 344 + 3.5 * i, 72 + h, C.jade, 2);
    }
    ring(400, 72, 7, C.dim, 1.3, C.deep);
    dot(400, 72, 3, C.jade);
    star(265, 22, 9, C.dim);
    star(289, 120, 7, C.dim);
  });
}
function musicFlow() {
  canvas(
    '01  Music flow',
    'flow',
    lab.product +
      ' generates the parts and their transitions. One ' +
      score.format +
      ' file supports listener-directed and automatic paths through the same music in ' +
      player.product +
      '. The two products share reusable Rust components.',
  );
  border();
  headings(false);
  group('lab', 64, 164, 572, 679, () => {
    display('lab-title', lab.product, 350, 193, 535, 47, C.jade);
    center('lab-type', lab.role, 350, 244, 530, 25, C.soft, true);
    art('instrument-panel', 'audio-ui', 'Glyphwork mixing console and keyboard', 82, 265, 536);
    center('lab-platforms', lab.platforms.join('   /   '), 350, 567, 560, 22, C.ink, true);
    scoreGrid();
    lab.action.forEach((s, i) => center('lab-caption-' + i, s, 350, 786 + 33 * i, 562, 24, C.soft));
  });
  group('sasplay', 640, 164, 520, 679, () => {
    display('format', score.format, 900, 193, 480, 47, C.ink);
    center('format-kind', score.role, 900, 244, 480, 25, C.soft, true);
    armillary(900, 425);
    transit();
    score.contents.forEach((s, i) =>
      center('file-content-' + i, s, 900, 786 + 33 * i, 452, 24, C.ink, true),
    );
  });
  group('players', 1164, 164, 572, 679, () => {
    display('players-title', player.product, 1450, 193, 525, 47, C.jade);
    center('players-type', player.role, 1450, 244, 548, 25, C.soft, true);
    art('tape-deck', 'audio-media', 'Scriptorium reel-to-reel recorder', 1182, 265, 536);
    center(
      'player-platforms',
      player.platforms[0] + '   /   Native (' + player.platforms.slice(1).join(' and ') + ')',
      1450,
      567,
      555,
      22,
      C.ink,
      true,
    );
    examples();
    player.action.forEach((s, i) =>
      center('player-caption-' + i, s, 1450, 786 + 33 * i, 562, 24, C.soft),
    );
  });
  patch('export', 615, 714, 405, 'Export');
  patch('load', 1086, 1185, 405, 'Load');
  engineBand();
  libraries();
}
function engineBand() {
  group('engines', 60, 857, 1680, 133, () => {
    rect('plaque', 60, 857, 1680, 133, C.deep, C.edge, 1.6, 12);
    rect('chamfer', 67, 864, 1666, 119, 'none', C.faint, 1.2, 8);
    for (let x of [81, 1719])
      for (let y of [878, 969])
        engraving('screw-' + x + '-' + y, x - 9, y - 9, 18, 18, (o) => o.knob(9, 9, 7));
    engraving('engine-seal', 855, 862, 90, 122, (o) => {
      o.seg(45, 3, 45, 119, C.line, 1.4);
      o.ring(45, 61, 35, C.faint, 1.6, C.deep);
      compass(o, 45, 61, 40);
    });
    group('authoring-engine', 99, 875, 740, 96, () => {
      display('grimoire', lab.engine, 470, 900, 680, 32, C.jade);
      center('engine-role', lab.engineRole, 470, 932, 713, 20, C.dim, true);
      center('authoring-tasks', lab.engineAction, 470, 962, 741, 23, C.ink);
    });
    group('player-engine', 961, 875, 740, 96, () => {
      display('wayfinder', player.director, 1330, 900, 680, 32, C.jade);
      center('director-role', player.directorRole, 1330, 932, 718, 20, C.dim, true);
      center('transition-tasks', player.directorAction, 1330, 962, 741, 23, C.ink);
    });
  });
}
function libraries() {
  group('shared-libraries', 62, 1006, 1676, 395, () => {
    label('lab-col', 'IN THE ' + lab.product.toUpperCase(), 86, 1030, 437, 19, C.jade, true);
    display('shared-col', 'Shared Rust components', 900, 1028, 615, 31);
    label(
      'player-col',
      'IN ' + player.product.toUpperCase(),
      1215,
      1030,
      499,
      19,
      C.jade,
      true,
      'right',
    );
    shaft('left-header-line', 255, 634, 1030);
    shaft('right-header-line', 1166, 1545, 1030);
    shared.forEach(({ name, lab, player }, i) => {
      const y = 1087 + 56 * i;
      group('library-' + i, 62, y - 28, 1676, 56, () => {
        if (i % 2 === 0) rect('tint-' + i, 62, y - 28, 1676, 56, C.iron);
        label('lab-use-' + i, lab, 86, y, 592, 24, C.soft);
        center('component-' + i, name, 900, y, 238, 25, C.ink, true);
        label('player-use-' + i, player, 1122, y, 592, 24, C.soft, false, 'right');
        for (let side = 0; side < 2; side++)
          engraving(
            'conduit-' + i + '-' + side,
            side ? 1013 : 656,
            y - 11,
            131,
            22,
            ({ seg, ring, dot, diamond }) => {
              const X = (v) => (side ? 131 - v : v);
              seg(8, 11, 123, 11, C.edge, 1.4);
              diamond(X(123), 11, 7, 4, C.dim, 1.2, C.bg);
              ring(X(8), 11, 6.1, C.edge, 1.4, C.bg);
              dot(X(8), 11, 2.6, C.jade);
            },
          );
      });
    });
    shaft('floor', 94, 1706, 1407);
  });
}
musicFlow();
function platformMap() {
  canvas(
    '02  Component map',
    'map',
    'Target platform map for ' +
      brand +
      '. Four ' +
      lab.product +
      ' authoring platforms export the same ' +
      score.format +
      ' file for three ' +
      player.product +
      ' playback platforms. Read across each row to see where the component runs.',
  );
  border();
  headings(true);
  const x0 = 620,
    cw = 160,
    xg = 1260;
  group('platforms', 60, 305, 1680, 100, () => {
    rect('matrix-head', 60, 305, 556, 100, C.deep, C.line, 1.2, 7);
    label('intro', 'Where each component runs', 81, 334, 520, 28, C.ink, true);
    label('map-subtitle', 'Each bar spans the platforms that use it.', 81, 376, 519, 22, C.soft);
    for (const [key, x, w, title, tone, color] of [
      ['lab', 620, 640, lab.product, C.band, C.jade],
      ['minstrel', 1260, 480, player.product + ' players', C.steel, C.mist],
    ]) {
      rect(key + '-region', x + 2, 305, w - 4, 53, tone, color, 1.25, 6);
      display(key + '-caption', title, x + w / 2, 331, w - 80, 30, color);
      for (let ix of [x + 24, x + w - 24])
        engraving(key + '-peg-' + ix, ix - 10, 321, 20, 20, (o) => o.knob(10, 10, 7));
    }
    platforms.forEach((s, j) => {
      const x = x0 + j * cw;
      rect('target-header-' + j, x + 2, 362, cw - 4, 43, C.deep);
      center('target-' + j, s, x + cw / 2, 383, cw - 5, 21, j < 4 ? C.jade : C.mist, true);
    });
  });
  function heading(tag, y, txt, width) {
    group(tag, 60, y - 23, 1680, 46, () => {
      display(tag + '-label', txt, 900, y, width, 28, C.ink);
      shaft(tag + '-left', 76, 900 - width / 2 - 18, y);
      shaft(tag + '-right', 900 + width / 2 + 18, 1724, y);
      for (const cx of [900 - width / 2 + 3, 900 + width / 2 - 3])
        engraving(tag + '-star-' + cx, cx - 12, y - 12, 24, 24, ({ star }) => star(12, 12, 10, C.jade));
    });
  }
  // Each bar uses a starting platform column and a column count.
  function mapRow(id, y, title, role, blocks, accent = C.ink) {
    group('row-' + id, 60, y - 25, 1680, 50, () => {
      label(id + '-name', title, 81, y, 196, 24, accent, true);
      label(id + '-role', role, 282, y, 330, 22, C.soft);
      line(id + '-rule', 68, y + 26, 610, y + 26, C.faint, 1.15);
      const used = new Set();
      for (const [ix, slots, txt, style = '', sz = 22] of blocks) {
        const x = x0 + ix * cw + 2,
          w = slots * cw - 4;
        const lab = ix < 4,
          highlight = style === 'strong',
          file = style === 'file';
        const color = lab ? C.jade : C.mist;
        const bg = file ? C.deep : highlight ? (lab ? C.emerald : '#41575F') : lab ? C.band : C.steel;
        rect(
          id + '-band-' + ix,
          x,
          y - 23,
          w,
          46,
          bg,
          file ? C.edge : highlight ? color : 'none',
          1.5,
          5,
        );
        if (slots >= 3 && !file)
          engraving(id + '-socket-' + ix, x + 10, y - 10, 20, 20, ({ ring, dot }) => {
            ring(10, 10, 6.6, color, 1.3, C.deep);
            dot(10, 10, 3, color);
          });
        center(
          id + '-coverage-' + ix,
          txt,
          x + w / 2,
          y,
          w - 9,
          sz,
          file ? color : highlight ? C.white : lab ? '#DDF6E9' : '#E1EFF1',
          highlight || file || slots === 1,
        );
        for (let j = ix; j < ix + slots; j++) {
          if (j >= platforms.length || used.has(j)) throw new Error('Invalid platform bar in ' + id);
          used.add(j);
        }
      }
      for (let j = 0; j < 7; j++)
        if (!used.has(j)) {
          const x = x0 + cw * j;
          rect(id + '-blank-' + j, x + 2, y - 23, cw - 4, 46, C.inlay, 'none', 1, 5);
          line(id + '-rest-' + j, x + 72, y, x + 88, y, C.line, 1.7);
        }
    });
  }
  const together = (l, r) => [
    [0, 4, l],
    [4, 3, r],
  ];
  const left = (s, h = '') => [[0, 4, s, h]];
  const right = (s, h = '') => [[4, 3, s, h]];
  mapRow(
    'sasplay',
    437,
    score.format,
    score.role,
    [
      [0, 4, score.export, 'file'],
      [4, 3, score.load, 'file'],
    ],
    C.jade,
  );
  heading('shared-rust', 496, 'Shared Rust libraries', 416);
  shared.forEach(({ name, role, map }, index) => {
    const bars = map.length === 2 ? together(...map) : map.map((s, k) => [k, 1, s, '', 19]);
    mapRow(name.toLowerCase().replace(/[^a-z0-9_.-]/g, '-'), 551 + 56 * index, name, role, bars);
  });
  heading('dedicated-rust', 889, 'Components by product', 456);
  const { engine, session, graph: audioGraph, host, sdk, player: core, director } = dedicated;
  mapRow('grimoire', 945, lab.engine, engine[0], left(engine[1], 'strong'), C.jade);
  function labOnly(id, y, [title, role, task]) {
    mapRow(id, y, title, role, left(task));
  }
  labOnly('tapestry', 1001, session);
  labOnly('leyline', 1057, audioGraph);
  mapRow('summoner', 1113, host[0], host[1], [
    [0, 1, host[2][0], '', 19],
    [1, 2, host[2][1], '', 20],
    [3, 1, host[2][2], '', 19],
  ]);
  labOnly('familiar', 1169, sdk);
  mapRow('minstrel', 1225, player.product, core[0], right(core[1], 'strong'), C.mist);
  mapRow('wayfinder', 1281, player.director, director[0], right(director[1]));
  heading('optional', 1336, 'Optional interface toolkit', 498);
  mapRow('glyphwork', 1388, ui[0], ui[1], [
    [0, 4, ui[2]],
    [4, 1, ui[3], '', 19],
  ]);
}
platformMap();
const graph = (p) =>
  '<mxGraphModel dx="0" dy="0" grid="0" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="0" page="1" pageScale="1" pageWidth="' +
  W +
  '" pageHeight="' +
  H +
  '" math="0" shadow="0" background="#22272E"><root><mxCell id="' +
  p.root +
  '"/><mxCell id="' +
  p.layer +
  '" parent="' +
  p.root +
  '"/>' +
  p.cells.join('') +
  '</root></mxGraphModel>';

const diagram = (p) =>
  '<diagram id="' + p.id + '" name="' + esc(p.title) + '">' + graph(p) + '</diagram>';
const file = (pgs) =>
  '<mxfile host="app.diagrams.net" type="device" compressed="false" pages="' +
  pgs.length +
  '">' +
  pgs.map(diagram).join('') +
  '</mxfile>';
function svg(p) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' +
    W +
    '" height="' +
    H +
    '" viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '" role="img" aria-labelledby="title desc" content="' +
    esc(file([p])) +
    '">\n<title id="title">' +
    esc(brand) +
    ' | ' +
    esc(p.title) +
    '</title>\n<desc id="desc">' +
    esc(p.desc) +
    '</desc>\n<metadata>' +
    esc(license) +
    '</metadata>\n<style type="text/css">@font-face{font-family:Rye;src:url(data:font/ttf;base64,' +
    font +
    ') format("truetype");font-style:normal;font-weight:400}</style>\n' +
    p.svg.join('\n') +
    '\n</svg>\n'
  );
}

const assets = {
  'Signals-and-Sorcery.drawio': file(pages),
  '01-Music-flow.svg': svg(pages[0]),
  '02-Component-map.svg': svg(pages[1]),
};
const [mode, folder, extra] = process.argv.slice(2);
if (extra || !['--write', '--check', '--out'].includes(mode) || (mode === '--out') !== Boolean(folder)) {
  console.error('Use node render.cjs --check, --out <directory>, or --write');
  process.exitCode = 2;
} else {
  const output = folder ? path.resolve(folder) : __dirname;
  if (mode !== '--check') fs.mkdirSync(output, { recursive: true });
  for (const [name, data] of Object.entries(assets)) {
    const target = path.join(output, name);
    const matches = fs.existsSync(target) && fs.readFileSync(target, 'utf8') === data;
    if (matches) {
      console.log('Current', name);
      continue;
    }
    if (mode === '--check') {
      console.error('Differs from source', name);
      process.exitCode = 1;
      continue;
    }
    fs.writeFileSync(target, data);
    console.log('Wrote', target);
  }
}
