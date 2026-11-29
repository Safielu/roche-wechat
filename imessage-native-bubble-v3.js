
/* iMessage Native Bubble V3.2 */
(()=>{
'use strict';

const key = '__imnb3';
window[key]?.();

const ns = 'http://www.w3.org/2000/svg';
const cls = 'imnb3-tail';
const shape = 'imnb3-shape';

const style = document.createElement('style');

style.textContent = `
.chat-scroll-area .chat-message-row .bubble-received.imnb3-tail {
    isolation: isolate !important;
    overflow: visible !important;
    position: relative !important;
}

.chat-scroll-area .chat-message-row .bubble-received.imnb3-tail::before,
.chat-scroll-area .chat-message-row .bubble-received.imnb3-tail::after {
    content: none !important;
    display: none !important;
    border-image: none !important;
}

.imnb3-shape {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    overflow: visible !important;
    max-width: none !important;
    pointer-events: none !important;
    z-index: -1 !important;
    display: block !important;
}

.chat-scroll-area .chat-message-row:has(.bubble-sent)
.bubble-sent.imnb3-last.imnb3-last::after {
    display: block !important;
}

.chat-scroll-area .chat-message-row:has(.bubble-sent)
.bubble-sent:not(.imnb3-last)::after {
    display: none !important;
}
`;

document.head.append(style);

const saved = new Map();
let frame = 0;

const props = [
    'background',
    'border-color',
    'border-image',
    'backdrop-filter',
    '-webkit-backdrop-filter'
];

function restore(b) {
    b.querySelectorAll(':scope > .' + shape)
        .forEach(s => s.remove());

    b.classList.remove(cls);

    const old = saved.get(b);

    if (old) {
        for (const [p, v, priority] of old) {
            if (v) {
                b.style.setProperty(p, v, priority);
            } else {
                b.style.removeProperty(p);
            }
        }

        saved.delete(b);
        ro.unobserve(b);
    }
}

function draw(b) {

    if (!saved.has(b)) {

        saved.set(b, props.map(p => [
            p,
            b.style.getPropertyValue(p),
            b.style.getPropertyPriority(p)
        ]));

        const reset = {
            'background': 'transparent',
            'border-color': 'transparent',
            'border-image': 'none',
            'backdrop-filter': 'none',
            '-webkit-backdrop-filter': 'none'
        };

        for (const [p, v] of Object.entries(reset)) {
            b.style.setProperty(p, v, 'important');
        }

        b.classList.add(cls);
        ro.observe(b);
    }

    let s = b.querySelector(':scope > .' + shape);

    if (!s) {
        s = document.createElementNS(ns, 'svg');
        s.classList.add(shape);
        s.setAttribute('aria-hidden', 'true');
        s.append(document.createElementNS(ns, 'path'));
        b.prepend(s);
    }

    const w = b.clientWidth;
    const h = b.clientHeight;

    if (!w || !h) return;

    const x = -.25;
    const y = -.25;
    const R = w + .25;
    const B = h + .25;

    const r = Math.min(18, w / 2, h / 2);
    const k = .55228475;

    /* 紧凑型左侧尾巴
       参考右侧原始 CSS 曲线 */

    const d = `
        M ${x+r} ${y}
        H ${R-r}

        C ${R-r+k*r} ${y}
          ${R} ${y+r-k*r}
          ${R} ${y+r}

        V ${B-r}

        C ${R} ${B-r+k*r}
          ${R-r+k*r} ${B}
          ${R-r} ${B}

        H ${x+r}

        C ${x+10} ${B}
          ${x+6} ${B+1}
          ${x+3} ${B+3}

        Q ${x+1} ${B+4}
          ${x+2} ${B+2}

        C ${x+5} ${B-2}
          ${x} ${B-6}
          ${x} ${B-r}

        V ${y+r}

        C ${x} ${y+r-k*r}
          ${x+r-k*r} ${y}
          ${x+r} ${y}

        Z
    `;

    const attrs = {
        width: w,
        height: h,
        viewBox: `0 0 ${w} ${h}`
    };

    for (const [p, v] of Object.entries(attrs)) {
        s.setAttribute(p, v);
    }

    const pathAttrs = {
        d,
        fill: 'rgba(0,0,0,.28)',
        stroke: 'rgba(255,255,255,.28)',
        'stroke-width': '.75',
        'stroke-linejoin': 'round'
    };

    for (const [p, v] of Object.entries(pathAttrs)) {
        s.firstElementChild.setAttribute(p, v);
    }
}

function schedule() {
    if (!frame) {
        frame = requestAnimationFrame(() => {
            frame = 0;
            sync();
        });
    }
}

const ro = new ResizeObserver(schedule);

function sync() {

    const keep = new Set();

    for (const area of document.querySelectorAll('.chat-scroll-area')) {

        const rows = [
            ...area.querySelectorAll('.chat-message-row')
        ];

        for (let i = 0; i < rows.length; i++) {

            const row = rows[i];

            const b = row.querySelector(
                '.bubble-sent,.bubble-received'
            );

            if (!b) continue;

            const next = rows[i + 1];

            const n = next?.querySelector(
                '.bubble-sent,.bubble-received'
            );

            const sent = b.classList.contains('bubble-sent');

            const gap = next
                ? next.getBoundingClientRect().top
                  - row.getBoundingClientRect().bottom
                : Infinity;

            const last =
                !n ||
                sent !== n.classList.contains('bubble-sent') ||
                gap > 12;

            b.classList.toggle(
                'imnb3-last',
                sent && last
            );

            if (!sent && last) {
                keep.add(b);
                draw(b);
            }
        }
    }

    for (const b of saved.keys()) {
        if (!keep.has(b)) restore(b);
    }
}

const mo = new MutationObserver(rs => {

    if (rs.some(r =>
        !r.target.closest?.('.' + shape) &&
        [...r.addedNodes, ...r.removedNodes]
            .some(n => !n.classList?.contains(shape))
    )) {
        schedule();
    }
});

mo.observe(document.body, {
    childList: true,
    subtree: true
});

window.addEventListener('resize', schedule);

window[key] = () => {

    mo.disconnect();
    ro.disconnect();

    cancelAnimationFrame(frame);

    window.removeEventListener('resize', schedule);

    for (const b of saved.keys()) restore(b);

    document.querySelectorAll('.imnb3-last')
        .forEach(b => b.classList.remove('imnb3-last'));

    style.remove();

    delete window[key];
};

schedule();

})();
