var svg = document.getElementById('market-map');
var tip = document.getElementById('map-tip');
var NS = 'http://www.w3.org/2000/svg';
var DATA = JSON.parse(svg.dataset.buildings || '{}');

// x, y, w, h are SVG coordinates. Every building is wide so its stall grid has room.
var BUILDINGS = [
    { id: 'b1',   label: 'BLDG. 1',         x: 10,  y: 10,   w: 480, h: 130 },
    { id: 'b2',   label: 'BLDG. 2',         x: 510, y: 10,   w: 480, h: 130 },
    { id: 'b3',   label: 'BLDG. 3',         x: 10,  y: 150,  w: 480, h: 130 },
    { id: 'b4',   label: 'BLDG. 4',         x: 510, y: 150,  w: 480, h: 130 },
    { id: 'b5',   label: 'BLDG. 5',         x: 10,  y: 290,  w: 480, h: 130 },
    { id: 'b7',   label: 'BLDG. 7 1ST FL.', x: 510, y: 290,  w: 480, h: 130 },
    { id: 'b7f2', label: 'BLDG. 7 2ND FL.', x: 10,  y: 430,  w: 480, h: 130 },
    { id: 'b7a',  label: 'BLDG. 7A',        x: 510, y: 430,  w: 480, h: 130 },
    { id: 'b7b',  label: 'BLDG. 7B',        x: 10,  y: 570,  w: 480, h: 130 },
    { id: 'rk',   label: 'ROW K',           x: 510, y: 570,  w: 480, h: 130 },
    { id: 'rl',   label: 'ROW L',           x: 10,  y: 710,  w: 480, h: 130 },
    { id: 'vs',   label: 'VEG. SEC.',       x: 510, y: 710,  w: 480, h: 130 },
    { id: 'ds',   label: 'DRIED SEC.',      x: 10,  y: 850,  w: 480, h: 130 },
    { id: 'ms',   label: 'MEAT SEC.',       x: 510, y: 850,  w: 480, h: 130 },
    { id: 'fs',   label: 'FISH SEC.',       x: 10,  y: 990,  w: 480, h: 130 },
    { id: 'p1',   label: 'PAINITAN SEC.',   x: 510, y: 990,  w: 480, h: 130 }
];

// Non-interactive landmarks
var LANDMARKS = [
    { label: 'PALOMPON', label2: 'CIVIC CENTER', x: 10,  y: 1130, w: 480, h: 60 },
    { label: 'METRO BANK', x: 510, y: 1130, w: 480, h: 60, fs: 12 }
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
    var n = stalls.length;
    var fs = 14, pad = 6, gap = 3, strip = fs + 10;

    addText(g, b.label, b.x + b.w / 2, b.y + strip / 2 + 1, fs, false);

    var x0 = b.x + pad, y0 = b.y + strip;
    var w = b.w - pad * 2, h = b.h - strip - pad;

    if (!n || w <= 0 || h <= 0) return;

    // Try every column count and keep the one that gives the biggest square.
    var best = { s: 0, c: 1 };
    for (var c = 1; c <= n; c++) {
        var r = Math.ceil(n / c);
        var s = Math.min((w - (c - 1) * gap) / c, (h - (r - 1) * gap) / r);
        if (s > best.s) best = { s: s, c: c };
    }

    var size = Math.min(best.s, 34);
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
        lastStall.setAttribute('stroke', '#ffffff');
        lastStall.setAttribute('stroke-width', 0.5);
        lastStall = null;
    }
}

svg.addEventListener('mousemove', function (e) {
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

// Click a stall to open its payments, click the rest of the building to manage its stalls.
svg.addEventListener('click', function (e) {
    var s = e.target._stall;
    if (s && s.url) { window.location.href = s.url; return; }

    var b = findBuilding(e.target);
    if (b && b.url) window.location.href = b.url;
});