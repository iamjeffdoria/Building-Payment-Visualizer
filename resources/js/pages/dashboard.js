var svg = document.getElementById('market-map');
var tip = document.getElementById('map-tip');
var NS = 'http://www.w3.org/2000/svg';
var DATA = JSON.parse(svg.dataset.buildings || '{}');

// The last stall the user clicked (so it stays highlighted after pressing Back).
var LAST_KEY = 'market-last-stall';
var lastSaved = null;
try {
    // "market-came-back" is set only when returning with the Back button.
    if (sessionStorage.getItem('market-came-back')) {
        lastSaved = sessionStorage.getItem(LAST_KEY);
        sessionStorage.removeItem('market-came-back');
    }
} catch (err) {}
var restoreRect = null;

// x, y, w, h are SVG coordinates. v = vertical building (label rotated on the left).
var BUILDINGS = [
    { id: 'b7b',  label: 'BLDG. 7B',        x: 105, y: 8,   w: 80,  h: 187, v: true },
    { id: 'b7a',  label: 'BLDG. 7A',        x: 192, y: 8,   w: 80,  h: 187, v: true },
    { id: 'b2',   label: 'BLDG. 2',         x: 292, y: 8,   w: 178, h: 75 },
    { id: 'b1',   label: 'BLDG. 1',         x: 485, y: 9,   w: 170, h: 75 },
    { id: 'b4',   label: 'BLDG. 4',         x: 285, y: 105, w: 62,  h: 222, v: true },
    { id: 'b5',   label: 'BLDG. 5',         x: 372, y: 105, w: 220, h: 58 },
    { id: 'b3',   label: 'BLDG. 3',         x: 612, y: 105, w: 70,  h: 222, v: true },
    // BLDG. 6 sections
    { id: 'vs',   label: 'VEG. SEC.',       mapLabel: 'VEG.',  x: 364, y: 192, w: 57, h: 131, fs: 11 },
    { id: 'fs',   label: 'FISH SEC.',       mapLabel: 'FISH',  x: 423, y: 192, w: 57, h: 131, fs: 11 },
    { id: 'ms',   label: 'MEAT SEC.',       mapLabel: 'MEAT',  x: 482, y: 192, w: 57, h: 131, fs: 11 },
    { id: 'ds',   label: 'DRIED SEC.',      mapLabel: 'DRIED', x: 541, y: 192, w: 57, h: 131, fs: 11 },
    { id: 'b7',   label: 'BLDG. 7 1ST FL.', x: 90,  y: 201, w: 180, h: 62,  fs: 13 },
    { id: 'b7f2', label: 'BLDG. 7 2ND FL.', mapLabel: '2ND FL.', x: 90, y: 266, w: 180, h: 61, fs: 11 },
    { id: 'rl',   label: 'ROW L',           x: 90,  y: 350, w: 152, h: 62 },
    { id: 'rk',   label: 'ROW K',           x: 252, y: 350, w: 100, h: 62 },
    { id: 'p1',   label: 'PAINITAN SEC.',   x: 720, y: 258, w: 190, h: 52,  fs: 11 },
    { id: 'p2',   label: 'PAINITAN SEC. 2', x: 720, y: 316, w: 190, h: 52,  fs: 11 },
    { id: 'p3',   label: 'PAINITAN SEC. 3', x: 720, y: 374, w: 190, h: 52,  fs: 11 }
];

// Non-interactive landmarks
var LANDMARKS = [
    { label: 'PALOMPON', label2: 'CIVIC CENTER', x: 711, y: 9, w: 242, h: 204 },
    { label: 'METRO BANK', x: 773, y: 214, w: 115, h: 40, fs: 10 },
    { label: 'BAYWALK', x: 362, y: 350, w: 338, h: 62, fs: 18 }
];

var STALL_COLORS = { paid: '#22c55e', unpaid: '#d1d5db', overdue: '#ef4444' };
var BADGES = {
    paid: 'bg-green-100 text-green-800',
    unpaid: 'bg-gray-200 text-gray-700',
    overdue: 'bg-red-100 text-red-800'
};

function fillFor(rate) {
    if (rate >= 0.7) return '#86efac';
    if (rate >= 0.5) return '#fcd34d';
    return '#fca5a5';
}

function el(name, attrs) {
    var node = document.createElementNS(NS, name);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    return node;
}

function addText(g, str, cx, cy, fs, rotate, weight) {
    var t = el('text', {
        x: cx, y: cy, 'text-anchor': 'middle', 'dominant-baseline': 'middle',
        'font-size': fs || 11, 'font-weight': weight || 700, fill: '#1f2937',
        'pointer-events': 'none'
    });
    if (rotate) t.setAttribute('transform', 'rotate(90 ' + cx + ' ' + cy + ')');
    t.textContent = str;
    g.appendChild(t);
}

function drawStalls(g, b, stalls) {
    b = Object.assign({}, b, { label: b.mapLabel || b.label });
    var n = stalls.length;
    var fs = 13, pad = 6, gap = 3, strip = fs + 10;
    var x0, y0, w, h;

    if (b.v) {
        // Rotated label in a strip on the left, grid on the right.
        addText(g, b.label, b.x + strip / 2, b.y + b.h / 2, fs, true);
        x0 = b.x + strip; y0 = b.y + pad;
        w = b.w - strip - pad; h = b.h - pad * 2;
    } else if (b.h < 40) {
        // Short building: label on the left, grid on the right.
        var lf = Math.min(b.fs || fs, 11);
        var lw = b.label.length * lf * 0.62 + 10;
        addText(g, b.label, b.x + lw / 2, b.y + b.h / 2, lf, false);
        x0 = b.x + lw; y0 = b.y + 4;
        w = b.w - lw - 4; h = b.h - 8;
    } else {
        // Label on top, grid below.
        addText(g, b.label, b.x + b.w / 2, b.y + strip / 2 + 1, fs, false);
        x0 = b.x + pad; y0 = b.y + strip;
        w = b.w - pad * 2; h = b.h - strip - pad;
    }

    if (!n || w <= 0 || h <= 0) return;

    // Try every column count and keep the one that gives the biggest square.
    var best = { s: 0, c: 1 };
    for (var c = 1; c <= n; c++) {
        var r = Math.ceil(n / c);
        var s = Math.min((w - (c - 1) * gap) / c, (h - (r - 1) * gap) / r);
        if (s > best.s) best = { s: s, c: c };
    }

    var size = Math.min(best.s, 14);
    if (size <= 0) return;

    var cols = best.c;
    var rows = Math.ceil(n / cols);
    var gw = cols * size + (cols - 1) * gap;
    var gh = rows * size + (rows - 1) * gap;
    var sx = x0 + (w - gw) / 2;
    var sy = y0 + (h - gh) / 2;

    stalls.forEach(function (st, i) {
        var rect = el('rect', {
            x: sx + (i % cols) * (size + gap),
            y: sy + Math.floor(i / cols) * (size + gap),
            width: size, height: size, rx: 2,
            fill: STALL_COLORS[st.status] || STALL_COLORS.unpaid,
            stroke: '#ffffff', 'stroke-width': 0.5,
            style: 'cursor:pointer'
        });
        rect._stall = st; // read back on hover / click
        if (lastSaved && st.url === lastSaved) restoreRect = rect;
        g.appendChild(rect);
    });
}

// Draw landmarks
LANDMARKS.forEach(function (l) {
    var g = el('g');
    g.appendChild(el('rect', { x: l.x, y: l.y, width: l.w, height: l.h, fill: '#f3f4f6', stroke: '#9ca3af', 'stroke-width': 2 }));
    if (l.label2) {
        addText(g, l.label, l.x + l.w / 2, l.y + l.h / 2 - 10, 14, false, 600);
        addText(g, l.label2, l.x + l.w / 2, l.y + l.h / 2 + 10, 14, false, 600);
    } else {
        addText(g, l.label, l.x + l.w / 2, l.y + l.h / 2, l.fs || 11, false, 600);
    }
    svg.appendChild(g);
});

// ---- Scenery (decoration only) ----
function scenery(name, attrs) {
    attrs['pointer-events'] = 'none';
    var node = el(name, attrs);
    svg.appendChild(node);
    return node;
}

function drawBuilding(x, y, w, h, color) {
    scenery('rect', { x: x + 4, y: y + 4, width: w, height: h, fill: '#000000', opacity: 0.12 });
    scenery('rect', { x: x, y: y, width: w, height: h, rx: 2, fill: color, stroke: '#6b7280' });
    scenery('rect', { x: x, y: y, width: w, height: 6, fill: '#4b5563' });

    // Windows
    for (var wx = x + 6; wx <= x + w - 10; wx += 11) {
        for (var wy = y + 12; wy <= y + h - 10; wy += 12) {
            scenery('rect', { x: wx, y: wy, width: 5, height: 7, fill: '#e0f2fe' });
        }
    }
}

// Cellular tower: (x, y) is the middle of its base
function drawTower(x, y, h) {
    var top = y - h;
    var steel = { stroke: '#4b5563', 'stroke-width': 1.5, fill: 'none' };
    var path = 'M' + (x - 14) + ' ' + y + ' L' + x + ' ' + top + ' L' + (x + 14) + ' ' + y;

    // Cross braces
    for (var k = 0; k < 4; k++) {
        var y1 = y - h * k / 5, y2 = y - h * (k + 1) / 5;
        var w1 = 14 * (1 - k / 5), w2 = 14 * (1 - (k + 1) / 5);
        path += ' M' + (x - w1) + ' ' + y1 + ' L' + (x + w2) + ' ' + y2 +
            ' M' + (x + w1) + ' ' + y1 + ' L' + (x - w2) + ' ' + y2;
    }
    scenery('path', Object.assign({ d: path }, steel));

    // Signal waves
    [8, 15].forEach(function (r) {
        scenery('path', {
            d: 'M' + (x - r * 0.7) + ' ' + (top - r * 0.7) + ' A' + r + ' ' + r + ' 0 0 0 ' + (x - r * 0.7) + ' ' + (top + r * 0.7) +
                ' M' + (x + r * 0.7) + ' ' + (top - r * 0.7) + ' A' + r + ' ' + r + ' 0 0 1 ' + (x + r * 0.7) + ' ' + (top + r * 0.7),
            stroke: '#2563eb', 'stroke-width': 1.5, fill: 'none'
        });
    });
    scenery('circle', { cx: x, cy: top, r: 3, fill: '#ef4444' });
}

function drawHouse(x, y, roof) {
    scenery('rect', { x: x, y: y + 10, width: 24, height: 16, fill: '#fef3c7', stroke: '#9ca3af' });
    scenery('polygon', { points: (x - 3) + ',' + (y + 11) + ' ' + (x + 12) + ',' + (y - 2) + ' ' + (x + 27) + ',' + (y + 11), fill: roof });
    scenery('rect', { x: x + 9, y: y + 17, width: 6, height: 9, fill: '#92400e' });
}

// Sea
scenery('rect', { x: 10, y: 436, width: 960, height: 34, fill: '#7dd3fc' });

// Roads with center lines
scenery('rect', { x: 10, y: -14, width: 960, height: 18, fill: '#9ca3af' });
scenery('rect', { x: 58, y: -14, width: 18, height: 450, fill: '#9ca3af' });
scenery('line', { x1: 10, y1: -5, x2: 970, y2: -5, stroke: '#ffffff', 'stroke-dasharray': '8 8' });
scenery('line', { x1: 67, y1: 4, x2: 67, y2: 436, stroke: '#ffffff', 'stroke-dasharray': '8 8' });
scenery('rect', { x: 415, y: -11, width: 80, height: 12, fill: '#9ca3af' });
scenery('rect', { x: 61, y: 165, width: 12, height: 100, fill: '#9ca3af' });
// BLDG. 6 outline
scenery('rect', { x: 360, y: 170, width: 242, height: 157, fill: '#ffffff', stroke: '#374151', 'stroke-width': 2 });
addText(svg, 'BLDG. 6', 481, 182, 13, false);

// Tall building on the right edge
drawBuilding(924, 328, 38, 98, '#cbd5e1');

// Cellular tower beside PAINITAN SEC.
drawTower(938, 316, 80);

// Houses
var ROOFS = ['#dc2626', '#2563eb', '#b45309', '#0f766e'];
for (var i = 0; i < 13; i++) {
    drawHouse(100 + i * 44, -52 + (i % 2) * 5, ROOFS[i % 4]);
}
for (var j = 0; j < 8; j++) {
    drawHouse(22, 22 + j * 50, ROOFS[(j + 1) % 4]);
}

// Trees estimated from Google satellite view: [x, y, size]
var TREES = [
    [700, -32, 11], [718, -40, 13], [737, -30, 12], [756, -41, 11], [773, -31, 13], [792, -38, 10],
    [842, -34, 11], [860, -41, 13], [880, -31, 12], [899, -40, 12], [918, -32, 13], [938, -39, 11]
];

function drawTree(x, y, r) {
    var g = el('g', { 'pointer-events': 'none' });
    g.appendChild(el('circle', { cx: x + 2, cy: y + 2, r: r, fill: '#000000', opacity: 0.12 }));
    g.appendChild(el('circle', { cx: x, cy: y, r: r, fill: '#15803d' }));
    g.appendChild(el('circle', { cx: x - r * 0.25, cy: y - r * 0.25, r: r * 0.6, fill: '#22a352' }));
    svg.appendChild(g);
}

TREES.forEach(function (t) {
    drawTree(t[0], t[1], t[2]);
});

// Draw buildings (color = collection rate, boxes = stalls)
BUILDINGS.forEach(function (b) {
    var d = DATA[b.id] || { total: 0, stalls: [], url: null };
    b.url = d.url;
    b.stalls = d.stalls || [];
    var rate = d.rate || 0;

    var g = el('g', { 'data-id': b.id, class: 'building', style: 'cursor:pointer' });
    b.rect = el('rect', {
        x: b.x, y: b.y, width: b.w, height: b.h,
        fill: d.total ? fillFor(rate) : '#e5e7eb', stroke: '#374151', 'stroke-width': 2
    });
    g.appendChild(b.rect);

    if (b.stalls.length) {
        drawStalls(g, b, b.stalls);
    } else {
        addText(g, b.label, b.x + b.w / 2, b.y + b.h / 2, b.fs || 14, !!b.v);
    }
    svg.appendChild(g);
});

// ---- Floating tooltip ----
function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
}

function money(n) {
    return '₱' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function cap(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

function stallHtml(s) {
    return '<div class="flex items-center justify-between gap-2">' +
            '<strong class="text-sm">' + esc(s.no) + '</strong>' +
            '<span class="rounded-full px-2 py-0.5 text-[11px] ' + (BADGES[s.status] || BADGES.unpaid) + '">' + cap(s.status) + '</span>' +
        '</div>' +
        '<div class="mt-1 text-gray-700">' + esc(s.name) + '</div>' +
        '<div class="mt-2 flex justify-between text-gray-500"><span>Monthly</span><span class="font-medium text-gray-800">' + money(s.amount) + '</span></div>' +
        '<div class="flex justify-between text-gray-500"><span>Months paid</span><span class="font-medium text-gray-800">' + s.months + ' / 12</span></div>' +
        '<div class="mt-2 text-[11px] text-blue-600">Click to open payments</div>';
}

function buildingHtml(b) {
    var c = { paid: 0, unpaid: 0, overdue: 0 };
    b.stalls.forEach(function (s) { if (c[s.status] !== undefined) c[s.status]++; });
    return '<strong class="text-sm">' + esc(b.label) + '</strong>' +
        '<div class="text-gray-500">' + b.stalls.length + ' stalls</div>' +
        '<div class="mt-2 grid grid-cols-3 gap-1 text-center">' +
            '<div class="rounded bg-green-50 py-1"><div class="font-semibold text-green-800">' + c.paid + '</div>Paid</div>' +
            '<div class="rounded bg-gray-100 py-1"><div class="font-semibold text-gray-700">' + c.unpaid + '</div>Unpaid</div>' +
            '<div class="rounded bg-red-50 py-1"><div class="font-semibold text-red-800">' + c.overdue + '</div>Overdue</div>' +
        '</div>' +
        '<div class="mt-2 text-[11px] text-blue-600">Click to manage stalls</div>';
}

function moveTip(e) {
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var x = e.clientX + 16, y = e.clientY + 16;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - 16;
    if (y + h > window.innerHeight - 8) y = e.clientY - h - 16;
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, y) + 'px';
}

function hideTip() {
    tip.classList.add('hidden');
}

function findBuilding(target) {
    var g = target.closest('[data-id]');
    if (!g) return null;
    return BUILDINGS.filter(function (b) { return b.id === g.dataset.id; })[0] || null;
}

function highlight(activeId) {
    BUILDINGS.forEach(function (b) {
        var on = b.id === activeId;
        b.rect.setAttribute('stroke', on ? '#2563eb' : '#374151');
        b.rect.setAttribute('stroke-width', on ? 4 : 2);
    });
}

var lastStall = null;

function clearStall() {
    if (lastStall) {
        // The last clicked stall keeps its blue border.
        var marked = lastStall === restoreRect;
        lastStall.setAttribute('stroke', marked ? '#2563eb' : '#ffffff');
        lastStall.setAttribute('stroke-width', marked ? 3 : 0.5);
        lastStall = null;
    }
}

svg.addEventListener('mousemove', function (e) {
    if (isCompact()) return;

    var b = findBuilding(e.target);
    if (!b) { hideTip(); highlight(null); clearStall(); return; }

    highlight(b.id);

    var s = e.target._stall;
    if (s) {
        if (lastStall !== e.target) {
            clearStall();
            lastStall = e.target;
            lastStall.setAttribute('stroke', '#2563eb');
            lastStall.setAttribute('stroke-width', 1.5);
            tip.innerHTML = stallHtml(s);
        }
    } else {
        clearStall();
        tip.innerHTML = buildingHtml(b);
    }

    tip.classList.remove('hidden');
    moveTip(e);
});

svg.addEventListener('mouseleave', function () {
    hideTip();
    highlight(null);
    clearStall();
});

// ---- Phone / tablet: bottom sheet with big stall buttons ----
function isCompact() {
    return window.matchMedia('(max-width: 1023px), (pointer: coarse)').matches;
}

var sheetStyle = document.createElement('style');
sheetStyle.textContent =
    '#stall-sheet{margin:auto auto 0;width:100%;max-width:480px;max-height:80dvh;padding:0;border:0;border-radius:20px 20px 0 0;overflow:hidden}' +
    '#stall-sheet[open]{display:flex;flex-direction:column;animation:sheet-up .25s ease-out}' +
    '#stall-sheet::backdrop{background:rgba(0,0,0,.5)}' +
    '@keyframes sheet-up{from{transform:translateY(100%)}to{transform:translateY(0)}}' +
    '.sh-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px 16px 8px}' +
    '.sh-head a{color:#2563eb;font-size:13px}' +
    '.sh-close{width:40px;height:40px;border-radius:50%;background:#f3f4f6;font-size:22px}' +
    '.sh-tabs{display:flex;gap:6px;padding:0 16px 10px}' +
    '.sh-tabs button{flex:1;padding:8px 0;border-radius:999px;background:#f3f4f6;font-size:12px}' +
    '.sh-tabs button.on{background:#111827;color:#fff}' +
    '.sh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;overflow-y:auto;padding:4px 16px calc(16px + env(safe-area-inset-bottom))}' +
    '.sh-grid a{display:block;min-width:0;padding:10px 6px;border-radius:12px;text-align:center;font-size:11px}' +
    '.sh-grid b{display:block;font-size:15px}' +
    '.sh-grid span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}' +
    '.sh-grid .paid{background:#dcfce7;color:#166534}' +
    '.sh-grid .unpaid{background:#e5e7eb;color:#374151}' +
    '.sh-grid .overdue{background:#fee2e2;color:#991b1b}' +
    '.sh-grid .last{outline:3px solid #2563eb}';
document.head.appendChild(sheetStyle);

var sheet = document.createElement('dialog');
sheet.id = 'stall-sheet';
document.body.appendChild(sheet);
var sheetBuilding = null;

function renderSheet(filter) {
    var b = sheetBuilding;

    var tabs = ['all', 'overdue', 'unpaid', 'paid'].map(function (f) {
        var n = b.stalls.filter(function (s) { return f === 'all' || s.status === f; }).length;
        return '<button type="button" data-filter="' + f + '" class="' + (f === filter ? 'on' : '') + '">' + cap(f) + ' ' + n + '</button>';
    }).join('');

    var tiles = b.stalls.filter(function (s) { return filter === 'all' || s.status === filter; }).map(function (s) {
        return '<a href="' + esc(s.url) + '" class="' + esc(s.status) + (s.url === lastSaved ? ' last' : '') + '">' +
            '<b>' + esc(s.no) + '</b><span>' + esc(s.name) + '</span></a>';
    }).join('');

    sheet.innerHTML =
        '<div class="sh-head">' +
            '<div><strong>' + esc(b.label) + '</strong><br><a href="' + esc(b.url) + '">Manage stalls</a></div>' +
            '<button type="button" data-close class="sh-close" aria-label="Close">&times;</button>' +
        '</div>' +
        '<div class="sh-tabs">' + tabs + '</div>' +
        '<div class="sh-grid">' + (tiles || '<p>No stalls here.</p>') + '</div>';
}

function openSheet(b) {
    sheetBuilding = b;
    hideTip();
    renderSheet('all');
    sheet.showModal();

    var last = sheet.querySelector('.last');
    if (last) last.scrollIntoView({ block: 'center' });
}

sheet.addEventListener('click', function (e) {
    if (e.target === sheet) { sheet.close(); return; } // tapped outside

    var tab = e.target.closest('[data-filter]');
    if (tab) {
        e.stopPropagation();
        renderSheet(tab.dataset.filter);
        return;
    }

    var link = e.target.closest('.sh-grid a');
    if (link) {
        try { sessionStorage.setItem(LAST_KEY, link.getAttribute('href')); } catch (err) {}
    }
});

// Click a stall to open its payments, click the rest of the building to manage its stalls.
svg.addEventListener('click', function (e) {
    if (isCompact()) {
        var tapped = findBuilding(e.target);
        if (tapped) openSheet(tapped);
        return;
    }

    var s = e.target._stall;
    if (s && s.url) {
        try { sessionStorage.setItem(LAST_KEY, s.url); } catch (err) {}
        window.location.href = s.url;
        return;
    }

    var b = findBuilding(e.target);
    if (b && b.url) {
        try { sessionStorage.removeItem(LAST_KEY); } catch (err) {}
        window.location.href = b.url;
    }
});

// After Back: highlight the last clicked stall and show its card again.
function restoreLast() {
    if (!restoreRect) return;

    if (isCompact()) {
        var building = findBuilding(restoreRect);
        if (building) openSheet(building);
        return;
    }

    clearStall();
    lastStall = restoreRect;
    restoreRect.setAttribute('stroke', '#2563eb');
    restoreRect.setAttribute('stroke-width', 3);
    highlight(restoreRect.parentNode.getAttribute('data-id'));

    tip.innerHTML = stallHtml(restoreRect._stall);
    tip.classList.remove('hidden');
    var r = restoreRect.getBoundingClientRect();
    moveTip({ clientX: r.right, clientY: r.bottom });
}

window.addEventListener('pageshow', function (e) {
    // Back/Forward can show an old cached copy of the page, so load a fresh one.
    var nav = performance.getEntriesByType('navigation')[0];
    if (e.persisted || (nav && nav.type === 'back_forward')) {
        try { sessionStorage.setItem('market-came-back', '1'); } catch (err) {}
        window.location.reload();
        return;
    }

    // Short delay so the browser finishes restoring the scroll position first.
    setTimeout(restoreLast, 150);
});