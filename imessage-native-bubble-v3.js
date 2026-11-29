
/* ==========================================
   iMessage Native Bubble V3.4
   Mirror Shape · Liquid Glass
   Theme Isolation
   ========================================== */

(() => {
    'use strict';

    const KEY = '__imnb3';

    if (typeof window[KEY] === 'function') {
        window[KEY]();
    }

    const NS = 'http://www.w3.org/2000/svg';
    const CLASS = 'imnb33-tail';
    const LAST = 'imnb33-last';

    const TAIL =
        'M 0 0 H 13 C 10 5 9 9 12 12 Q 12 14 9 12 C 5 10 2 7 0 7 Z';

    const tracked = new Map();

    let serial = 0;
    let frame = 0;

    const style = document.createElement('style');

    style.id = 'imnb34-style';

    style.textContent = `

    .chat-scroll-area
    .chat-message-row
    .bubble-received.imnb33-tail {
        position: relative !important;
        isolation: isolate !important;
        overflow: visible !important;
    }

    .chat-scroll-area
    .chat-message-row
    .bubble-received.imnb33-tail::before,

    .chat-scroll-area
    .chat-message-row
    .bubble-received.imnb33-tail::after {
        content: none !important;
        display: none !important;
        background: none !important;
    }

    .imnb33-glass {
        position: absolute !important;
        pointer-events: none !important;
        z-index: -2 !important;

        background:
            var(--im-received, rgba(0,0,0,.28))
            !important;

        backdrop-filter:
            var(--im-blur, blur(12px) saturate(115%))
            !important;

        -webkit-backdrop-filter:
            var(--im-blur, blur(12px) saturate(115%))
            !important;
    }

    .imnb33-svg {
        position: absolute !important;
        display: block !important;
        overflow: visible !important;
        max-width: none !important;
        pointer-events: none !important;
        z-index: -1 !important;
    }

    .chat-scroll-area
    .chat-message-row:has(.bubble-sent)
    .bubble-sent.imnb33-last.imnb33-last.imnb33-last::after {
        display: block !important;
    }

    .chat-scroll-area
    .chat-message-row
    .bubble-sent:not(.imnb33-last)::after {
        display: none !important;
    }

    `;

    document.head.append(style);
    style.disabled = true;

    /* 01 · 主题识别 */

    function isEnabled() {
        return getComputedStyle(
            document.documentElement
        ).getPropertyValue(
            '--im-native-bubble-enabled'
        ).trim() === '1';
    }

    /* 02 · SVG 工具 */

    function svgElement(tag, attrs = {}) {

        const el = document.createElementNS(NS, tag);

        for (const [key, value] of Object.entries(attrs)) {
            el.setAttribute(key, value);
        }

        return el;
    }

    const properties = [
        'background',
        'border-color',
        'border-image',
        'backdrop-filter',
        '-webkit-backdrop-filter'
    ];

    /* 03 · 创建玻璃气泡 */

    function create(b) {

        const original = properties.map(p => [
            p,
            b.style.getPropertyValue(p),
            b.style.getPropertyPriority(p)
        ]);

        const computed = getComputedStyle(b);

        const borderLeft =
            parseFloat(computed.borderLeftWidth) || 0;

        const borderTop =
            parseFloat(computed.borderTopWidth) || 0;

        const id = 'imnb34-' + (++serial);

        const svg = svgElement('svg', {
            'aria-hidden': 'true'
        });

        svg.classList.add('imnb33-svg');

        const defs = svgElement('defs');

        const geometry = svgElement('g', {
            id: id + '-geometry'
        });

        const rect = svgElement('rect');

        const tail = svgElement('path', {
            d: TAIL
        });

        geometry.append(rect, tail);
        defs.append(geometry);

        /* 玻璃裁剪区域 */

        const clip = svgElement('clipPath', {
            id: id + '-clip',
            clipPathUnits: 'userSpaceOnUse'
        });

        const clipRect = svgElement('rect');

        const clipTail = svgElement('path', {
            d: TAIL
        });

        clip.append(clipRect, clipTail);
        defs.append(clip);

        /* 合并外轮廓 */

        const filter = svgElement('filter', {
            id: id + '-outline',
            x: '-25%',
            y: '-50%',
            width: '150%',
            height: '200%',
            'color-interpolation-filters': 'sRGB'
        });

        filter.append(

            svgElement('feMorphology', {
                in: 'SourceAlpha',
                operator: 'dilate',
                radius: '.375',
                result: 'outer'
            }),

            svgElement('feMorphology', {
                in: 'SourceAlpha',
                operator: 'erode',
                radius: '.375',
                result: 'inner'
            }),

            svgElement('feComposite', {
                in: 'outer',
                in2: 'inner',
                operator: 'out',
                result: 'edge'
            }),

            svgElement('feFlood', {
                'flood-color': '#ffffff',
                'flood-opacity': '.28',
                result: 'color'
            }),

            svgElement('feComposite', {
                in: 'color',
                in2: 'edge',
                operator: 'in'
            })
        );

        defs.append(filter);

        const outline = svgElement('use', {
            href: '#' + id + '-geometry',
            fill: '#ffffff',
            filter: `url(#${id}-outline)`
        });

        svg.append(defs, outline);

        const glass = document.createElement('div');

        glass.className = 'imnb33-glass';

        glass.setAttribute('aria-hidden', 'true');

        glass.style.setProperty(
            'clip-path',
            `url(#${id}-clip)`,
            'important'
        );

        glass.style.setProperty(
            '-webkit-clip-path',
            `url(#${id}-clip)`,
            'important'
        );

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

        b.classList.add(CLASS);

        b.prepend(svg);
        b.prepend(glass);

        const data = {
            original,
            svg,
            glass,
            rect,
            tail,
            clipRect,
            clipTail,
            borderLeft,
            borderTop
        };

        tracked.set(b, data);

        ro.observe(b);

        return data;
    }

    /* 04 · 精确镜像绘制 */

    function draw(b) {

        const data = tracked.get(b) || create(b);

        const w = b.offsetWidth;
        const h = b.offsetHeight;

        if (!w || !h) return;

        const radius = Math.min(18, w / 2, h / 2);

        const attrs = {
            x: 0,
            y: 0,
            width: w,
            height: h,
            rx: radius,
            ry: radius
        };

        for (const rect of [data.rect, data.clipRect]) {

            for (const [p, v] of Object.entries(attrs)) {
                rect.setAttribute(p, v);
            }
        }

        const transform =
            `translate(15 ${h - 10}) scale(-1 1)`;

        data.tail.setAttribute(
            'transform',
            transform
        );

        data.clipTail.setAttribute(
            'transform',
            transform
        );

        const width = w;
        const height = h + 4;

        data.svg.setAttribute('width', width);
        data.svg.setAttribute('height', height);

        data.svg.setAttribute(
            'viewBox',
            `0 0 ${width} ${height}`
        );

        for (const el of [data.svg, data.glass]) {

            el.style.setProperty(
                'left',
                `${-data.borderLeft}px`,
                'important'
            );

            el.style.setProperty(
                'top',
                `${-data.borderTop}px`,
                'important'
            );

            el.style.setProperty(
                'width',
                `${width}px`,
                'important'
            );

            el.style.setProperty(
                'height',
                `${height}px`,
                'important'
            );
        }
    }

    /* 05 · 恢复原主题气泡 */

    function restore(b) {

        const data = tracked.get(b);

        if (!data) return;

        data.svg.remove();
        data.glass.remove();

        b.classList.remove(CLASS);

        for (const [p, v, priority] of data.original) {

            if (v) {
                b.style.setProperty(p, v, priority);
            } else {
                b.style.removeProperty(p);
            }
        }

        ro.unobserve(b);

        tracked.delete(b);
    }

    /* 06 · 清除插件样式 */

    function clearTheme() {

        style.disabled = true;

        for (const b of [...tracked.keys()]) {
            restore(b);
        }

        document.querySelectorAll('.' + LAST)
            .forEach(b => b.classList.remove(LAST));
    }

    /* 07 · 消息分组与主题隔离 */

    function sync() {

        if (!isEnabled()) {

            clearTheme();

            return;
        }

        style.disabled = false;

        const keep = new Set();

        for (const area of document.querySelectorAll(
            '.chat-scroll-area'
        )) {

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

                const sent =
                    b.classList.contains('bubble-sent');

                const gap = next
                    ? next.getBoundingClientRect().top
                      - row.getBoundingClientRect().bottom
                    : Infinity;

                const last =
                    !n ||
                    sent !== n.classList.contains('bubble-sent') ||
                    gap > 12;

                b.classList.toggle(
                    LAST,
                    sent && last
                );

                if (!sent && last) {

                    keep.add(b);

                    draw(b);
                }
            }
        }

        for (const b of [...tracked.keys()]) {

            if (!keep.has(b)) {
                restore(b);
            }
        }
    }

    /* 08 · 页面监听 */

    function schedule() {

        if (frame) return;

        frame = requestAnimationFrame(() => {

            frame = 0;

            sync();
        });
    }

    const ro = new ResizeObserver(schedule);

    const mo = new MutationObserver(records => {

        const changed = records.some(r => {

            if (r.target.closest?.(
                '.imnb33-svg,.imnb33-glass'
            )) {
                return false;
            }

            return [
                ...r.addedNodes,
                ...r.removedNodes
            ].some(n =>
                !n.classList?.contains('imnb33-svg') &&
                !n.classList?.contains('imnb33-glass')
            );
        });

        if (changed) schedule();
    });

    mo.observe(document.body, {
        childList: true,
        subtree: true
    });

    window.addEventListener('resize', schedule);

    /* 09 · 自动检测主题切换 */

    let previousTheme = isEnabled();

    const themeTimer = setInterval(() => {

        const currentTheme = isEnabled();

        if (currentTheme !== previousTheme) {

            previousTheme = currentTheme;

            schedule();
        }

    }, 500);

    /* 10 · 插件卸载与完整清理 */

    window[KEY] = () => {

        mo.disconnect();
        ro.disconnect();

        clearInterval(themeTimer);

        cancelAnimationFrame(frame);

        window.removeEventListener('resize', schedule);

        clearTheme();

        style.remove();

        delete window[KEY];
    };

    schedule();

})();
