// Run with Node.js 22 or later. No external packages required.
const fs = require('node:fs');
const path = require('node:path');
const {
  brand,
  scope,
  studio,
  score,
  player,
  shared,
  dedicated,
  interface: ui,
} = require('./ecosystem.json');
const W = 1800,
  H = 1160;
const letters = Object.keys(score.parts);
const platforms = [...studio.platforms, ...player.platforms];

function requireLayout(ok, message) {
  if (!ok) throw new Error(message);
}
requireLayout(
  letters.join('') === 'ABC' && studio.tracks.length === 3,
  'The score illustration uses three parts A, B, C and three tracks.',
);
requireLayout(
  letters.every((id) => /^#[a-fA-F0-9]{6}$/.test(score.parts[id].color)),
  'Part colors must be six-digit hex values.',
);
requireLayout(
  studio.platforms.length === 4 && player.platforms.length === 3,
  'The platform grid uses four Studio columns and three player columns.',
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
  ink: '#11253B',
  muted: '#455D71',
  hair: '#CFDBE4',
  white: '#FFFFFF',
  pale: '#F4F7FA',
  blue: '#214DC1',
  blueDark: '#153B96',
  sky: '#EDF3FF',
  sky2: '#D9E6FD',
  sky3: '#9EB7E5',
  green: '#006D62',
  teal: '#008477',
  greenDark: '#00534E',
  mint: '#E9F7F3',
  mint2: '#CEEBE3',
  mint3: '#87C6B8',
  gold: '#90500B',
  goldLine: '#B9721C',
  goldPale: '#FFF3D8',
};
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
    y: n(y + 0.346 * size),
    'text-anchor': { left: 'start', right: 'end', center: 'middle' }[align],
    fill: color,
    'font-family': family + ', Helvetica, sans-serif',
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
function header(sec) {
  group('masthead', 60, 26, 1680, 73, () => {
    group('soundmark', 60, 34, 64, 54, () =>
      [15, 32, 51, 25, 41, 20, 11].forEach((h, i) =>
        rect('pulse-' + i, 60 + i * 9, 61 - h / 2, 6, h, i < 4 ? C.blue : C.teal, 'none', 1, 3),
      ),
    );
    label('brand', brand, 143, 59, 444, 48, C.ink, true);
    line('slash', 590, 39, 590, 82, C.hair, 2);
    label('title', sec, 618, 61, 745, 32, C.muted);
    label('purpose', scope, 1420, 61, 320, 20, C.muted, true, 'right');
  });
}
// The same A, B and C colors carry through the score, transition graph and example paths.
function piano() {
  group('composition', 94, 247, 522, 158, () => {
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
    studio.tracks.forEach((title, i) =>
      label('track-' + i, title, 94, 307 + i * 37, 79, 19, C.muted, true),
    );
    letters.forEach((id, i) => {
      const name = score.parts[id].name,
        x = 177 + i * 149,
        c = colors[id];
      group('section-' + id, x, 248, 140, 151, () => {
        center('label-' + id, id + ' · ' + name, x + 70, 264, 140, 20, c, true);
        rect('clip-' + id, x, 288, 140, 111, C.white, 'none', 1, 4);
        [1, 2, 3].forEach((j) =>
          line('grid-' + id + j, x + j * 35, 289, x + j * 35, 399, '#E3E9F0', 1.3),
        );
        [1, 2].forEach((j) =>
          line('lane-' + id + j, x, 288 + j * 37, x + 140, 288 + j * 37, '#D3DEEB', 1.3),
        );
        let midi = (t, j, start, length, note) =>
          rect(
            id + '-note-' + t + '-' + j,
            x + 5 + start * 8.25,
            316 + t * 37 - note * 4.4,
            length * 8.25,
            5.5,
            c,
            'none',
            1,
            1.5,
          );
        melody[i].forEach((v, j) => midi(0, j, ...v));
        bass[i].forEach(([start, length, k], j) => midi(1, j, start, length, k + 1));
        kicks[i].forEach((v, j) => midi(2, j, v, 0.86, v % 4 === 0 ? 1 : 3.1));
      });
    });
  });
}
function playthroughs() {
  group('two-performances', 1184, 254, 523, 147, () => {
    player.paths.forEach(({ name, order }, j) => {
      let y = 291 + 77 * j;
      group('performance-' + j, 1184, y - 28, 523, 56, () => {
        label('mode-' + j, name, 1185, y, 144, 23, C.greenDark, true);
        const nodes = order
          .split('')
          .map((k, t) => circle('path-' + j + '-' + t, 1364 + t * 104, y, 27, colors[k], k, 25));
        for (let t = 0; t < 3; t++)
          connect('next-' + j + '-' + t, nodes[t], nodes[t + 1], C.muted, 'end', 3, 9);
      });
    });
  });
}
function packageFlow() {
  group('sasplay', 658, 128, 484, 377, () => {
    center('format', score.format, 900, 170, 405, 45, C.gold, true);
    center('format-kind', score.role, 900, 219, 432, 25, C.muted);
    group('any-to-any', 770, 247, 260, 161, () => {
      const m = [
        circle('theme-a', 900, 274, 27, colors.A, 'A', 25),
        circle('theme-b', 800, 377, 27, colors.B, 'B', 25),
        circle('theme-c', 1000, 377, 27, colors.C, 'C', 25),
      ];
      [
        [0, 1],
        [0, 2],
        [1, 2],
      ].forEach(([i, j]) => connect('between-' + i + '-' + j, m[i], m[j], C.goldLine, 'both', 3.4, 10));
    });
    center('export-label', 'Export', 715, 291, 106, 20, C.blueDark, true);
    line('export', 660, 324, 769, 324, C.blue, 4, 'end', 13);
    center('load-label', 'Load', 1085, 291, 106, 20, C.green, true);
    line('load', 1031, 324, 1140, 324, C.teal, 4, 'end', 13);
    center('file-content', score.contents[0], 900, 450, 480, 25, C.ink, true);
    center('file-content-b', score.contents[1], 900, 483, 480, 25, C.ink, true);
  });
}
function flow() {
  group('studio', 60, 120, 590, 401, () => {
    rect('studio-bg', 60, 120, 590, 401, C.sky);
    rect('studio-line', 60, 120, 590, 6, C.blue);
    label('studio-title', studio.product, 94, 172, 220, 46, C.blueDark, true);
    label('studio-type', studio.role, 323, 176, 293, 26, C.blueDark, true, 'right');
    label('studio-platforms', studio.platforms.join('   /   '), 94, 220, 522, 22, C.muted);
    piano();
    label('studio-gen', studio.action[0], 94, 450, 522, 25, C.ink);
    label('studio-route', studio.action[1], 94, 483, 522, 25, C.ink);
  });
  packageFlow();
  group('players', 1150, 120, 590, 401, () => {
    rect('players-bg', 1150, 120, 590, 401, C.mint);
    rect('players-line', 1150, 120, 590, 6, C.teal);
    label('players-title', player.product, 1184, 172, 220, 46, C.greenDark, true);
    label('players-type', player.role, 1408, 176, 298, 26, C.greenDark, true, 'right');
    label(
      'player-platforms',
      player.platforms[0] + '   /   Native (' + player.platforms.slice(1).join(' and ') + ')',
      1184,
      220,
      522,
      22,
      C.muted,
    );
    playthroughs();
    label('player-choice', player.action[0], 1184, 450, 522, 25, C.ink);
    label('player-auto', player.action[1], 1184, 483, 522, 25, C.ink);
  });
}
function engines() {
  group('authoring-engine', 60, 545, 838, 127, () => {
    rect('grimoire-band', 60, 545, 838, 127, C.blueDark);
    label('grimoire', studio.engine, 94, 586, 167, 32, C.white, true);
    label('engine-role', studio.engineRole, 269, 588, 580, 24, '#D8E6FF');
    label('authoring-tasks', studio.engineAction, 94, 635, 776, 25, C.white);
  });
  group('player-engine', 902, 545, 838, 127, () => {
    rect('director-band', 902, 545, 838, 127, C.greenDark);
    label('wayfinder', player.director, 936, 586, 180, 32, C.white, true);
    label('director-role', player.directorRole, 1124, 588, 592, 24, '#CCF1E6');
    label('transition-tasks', player.directorAction, 936, 635, 776, 25, C.white);
  });
}

function libraryTable() {
  group('shared-libraries', 60, 694, 1680, 423, () => {
    label('studio-col', 'IN ' + studio.product.toUpperCase(), 93, 720, 560, 20, C.blueDark, true);
    center('shared-col', 'Shared Rust components', 900, 718, 610, 29, C.ink, true);
    label(
      'player-col',
      'IN ' + player.product.toUpperCase(),
      1150,
      720,
      556,
      20,
      C.green,
      true,
      'right',
    );
    line('library-rule', 60, 751, 1740, 751, C.hair, 2);
    shared.forEach(({ name: nm, studio, player }, i) => {
      let y = 782 + i * 60;
      group(nm.replace(/[^A-Za-z0-9_.-]/g, '-'), 60, y - 30, 1680, 60, () => {
        if (i % 2 === 0) rect('wash-' + i, 60, y - 30, 1680, 60, C.pale);
        label('studio-use-' + i, studio, 94, y, 578, 24, C.ink);
        line('left-rule-' + i, 678, y, 769, y, C.sky3, 2.5);
        circle('left-point-' + i, 678, y, 4.5, C.blue);
        center('component-' + i, nm, 900, y, 245, 26, C.ink, true);
        line('right-rule-' + i, 1031, y, 1122, y, C.mint3, 2.5);
        circle('right-point-' + i, 1122, y, 4.5, C.teal);
        label('player-use-' + i, player, 1136, y, 570, 24, C.ink, false, 'right');
      });
    });
    line('bottom-rule', 60, 1113, 1740, 1113, C.hair, 2);
  });
}
canvas(
  '01  Music flow',
  'flow',
  'Studio generates the parts and their transitions. One .sasplay file supports listener-directed and automatic paths through the same music in Minstrel. The two products share reusable Rust components.',
);
header('Interactive music');
flow();
engines();
libraryTable();
canvas(
  '02  Component map',
  'map',
  'Target platform map for Signals & Sorcery. Four Studio authoring platforms export the same file for three Minstrel playback platforms. The bars indicate each component’s role and the platforms that use it.',
);
header('Component map');
const x0 = 620,
  cw = 160,
  xg = 1260;
group('platforms', 60, 120, 1680, 100, () => {
  rect('matrix-head', 60, 120, 560, 100, C.pale);
  label('intro', 'Where each component runs', 81, 149, 520, 27, C.ink, true);
  label('map-subtitle', 'Colored bars show which platforms use it.', 81, 193, 519, 22, C.muted);
  rect('studio-region', x0, 120, 640, 51, C.blueDark);
  rect('minstrel-region', xg, 120, 480, 51, C.greenDark);
  center('studio-caption', studio.product, x0 + 320, 145, 608, 27, C.white, true);
  center('minstrel-caption', player.product + ' players', xg + 240, 145, 450, 27, C.white, true);
  platforms.forEach((s, j) => {
    const x = x0 + j * cw;
    rect('target-header-' + j, x, 171, cw, 49, j < 4 ? C.sky : C.mint);
    if (j) line('platform-line-' + j, x, 171, x, 220, j === 4 ? C.white : C.hair, j === 4 ? 4 : 1.5);
    center('target-' + j, s, x + cw / 2, 195, cw - 4, 21, j < 4 ? C.blueDark : C.greenDark, true);
  });
});
function heading(tag, y, txt, width) {
  group(tag, 60, y - 22, 1680, 44, () => {
    label(tag + '-label', txt, 80, y, width, 20, C.muted, true);
    line(tag + '-rule', 90 + width, y, 1740, y, C.hair, 2);
  });
}
// Each bar uses a starting platform column and the number of columns it spans.
function mapRow(id, y, title, role, blocks, accent = C.ink) {
  group('row-' + id, 60, y - 23, 1680, 46, () => {
    label(id + '-name', title, 81, y, 196, 24, accent, true);
    label(id + '-role', role, 282, y, 330, 22, C.muted);
    line(id + '-rule', 60, y + 25, 620, y + 25, '#DEE6EB', 1.2);
    let used = [];
    for (let [ix, slots, txt, style = '', sz = 21] of blocks) {
      let x = x0 + ix * cw + 2,
        w = slots * cw - 4;
      let isAuthor = ix < 4;
      let strong = style === 'strong',
        gold = style === 'gold';
      let bg = gold
        ? C.goldPale
        : strong
          ? isAuthor
            ? C.blueDark
            : C.greenDark
          : isAuthor
            ? C.sky2
            : C.mint2;
      let tc = gold ? C.gold : strong ? C.white : isAuthor ? C.blueDark : C.greenDark;
      rect(id + '-band-' + ix, x, y - 22, w, 44, bg);
      center(id + '-coverage-' + ix, txt, x + w / 2, y, w - 9, sz, tc, strong || gold || slots === 1);
      for (let j = 0; j < slots; j++) {
        if (used.includes(ix + j)) throw new Error('Overlapping platform bars in ' + id);
        used.push(ix + j);
      }
    }
    for (let j = 0; j < 7; j++)
      if (!used.includes(j)) rect(id + '-blank-' + j, x0 + cw * j + 2, y - 22, cw - 4, 44, C.pale);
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
  250,
  score.format,
  score.role,
  [
    [0, 4, score.export, 'gold'],
    [4, 3, score.load, 'gold'],
  ],
  C.gold,
);
heading('shared-rust', 303, 'SHARED RUST LIBRARIES', 276);
shared.forEach(({ name, role, map }, index) => {
  const bars = map.length === 2 ? together(...map) : map.map((s, k) => [k, 1, s, '', 19]);
  mapRow(name.toLowerCase().replace(/[^a-z0-9_.-]/g, '-'), 348 + 51 * index, name, role, bars);
});
heading('dedicated-rust', 655, 'COMPONENTS BY PRODUCT', 286);
const { engine, session, graph: audioGraph, host, sdk, player: core, director } = dedicated;
mapRow('grimoire', 700, studio.engine, engine[0], left(engine[1], 'strong'), C.blueDark);
function studioOnly(id, y, [title, role, task]) {
  mapRow(id, y, title, role, left(task));
}
studioOnly('tapestry', 751, session);
studioOnly('leyline', 802, audioGraph);
mapRow('summoner', 853, host[0], host[1], [
  [0, 1, host[2][0], '', 19],
  [1, 2, host[2][1], '', 20],
  [3, 1, host[2][2], '', 19],
]);
studioOnly('familiar', 904, sdk);
mapRow('minstrel', 955, player.product, core[0], right(core[1], 'strong'), C.greenDark);
mapRow('wayfinder', 1006, player.director, director[0], right(director[1]));
heading('optional', 1057, 'OPTIONAL INTERFACE TOOLKIT', 337);
mapRow('glyphwork', 1102, ui[0], ui[1], [
  [0, 4, ui[2]],
  [4, 1, ui[3], '', 19],
]);

const graph = (p) =>
  '<mxGraphModel dx="0" dy="0" grid="1" gridSize="10" guides="1" tooltips="1" connect="1" arrows="1" fold="1" page="1" pageScale="1" pageWidth="' +
  W +
  '" pageHeight="' +
  H +
  '" math="0" shadow="0" background="#FFFFFF"><root><mxCell id="' +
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
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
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
    '</desc>\n<rect width="' +
    W +
    '" height="' +
    H +
    '" fill="#FFFFFF"/>\n' +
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
