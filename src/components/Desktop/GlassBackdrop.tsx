import { useEffect, useRef } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { createGlass, type GlassOptions } from '../../lib/liquid-glass.js';
import { WALLPAPER } from './Wallpaper';
import styles from './glass.module.css';

/**
 * Refractive glass over the wallpaper, the same in Chrome, Safari and Firefox.
 *
 * SVG filters only bend the element's own pixels (backdrop-filter: url() is Chromium-only), so this
 * layer holds a copy of the wallpaper aligned pixel for pixel with the real one and bends that.
 * Put it first inside a positioned, rounded container; the content goes above it.
 * Only works over the fixed wallpaper photo, which is "known" (a background image).
 */
const OPTICS: GlassOptions = {
    fit: true,
    refraction: 26,
    bezel: 0.3,
    curvature: 4,
    chroma: 0.1,
    blur: 2,
    specular: 0.5,
};

const sizes = new Map<string, Promise<[number, number]>>();
function imageSize(url: string): Promise<[number, number]> {
    let p = sizes.get(url);
    if (!p) {
        p = new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve([img.naturalWidth, img.naturalHeight]);
            img.onerror = () => resolve([0, 0]);
            img.src = url;
        });
        sizes.set(url, p);
    }
    return p;
}

export function GlassBackdrop({
    radius = 15,
    optics,
    tint,
}: {
    radius?: number;
    optics?: GlassOptions;
    /** CSS `background` value painted over the bent wallpaper (a colour or gradients). */
    tint?: string;
}) {
    const url = useBaseUrl(WALLPAPER);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        let size: [number, number] = [0, 0];
        let raf = 0;
        let visible = true;
        let alive = true;

        // The wallpaper is `background-size: cover; background-position: center` on a fixed,
        // viewport-sized element; this copy paints the same picture at the same place.
        const align = () => {
            raf = 0;
            const wp = document.querySelector('[data-wallpaper]');
            if (!wp || !visible || !size[0]) return;
            const w = wp.getBoundingClientRect();
            const r = el.getBoundingClientRect();
            const k = Math.max(w.width / size[0], w.height / size[1]);
            const dw = size[0] * k;
            const dh = size[1] * k;
            el.style.backgroundSize = `${dw}px ${dh}px`;
            el.style.backgroundPosition = `${w.left + (w.width - dw) / 2 - r.left}px ${w.top + (w.height - dh) / 2 - r.top}px`;
        };
        const queue = () => {
            if (!raf) raf = requestAnimationFrame(align);
        };

        const glass = createGlass(el, { ...OPTICS, radius, ...optics });
        imageSize(url).then((s) => {
            if (!alive) return;
            size = s;
            queue();
        });

        const io = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            if (visible) queue();
        });
        io.observe(el);
        const ro = new ResizeObserver(queue);
        ro.observe(el);
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);
        // Entry animations (transforms) move the box after mount; re-align once they are done.
        const settle = window.setTimeout(queue, 300);

        return () => {
            window.clearTimeout(settle);
            alive = false;
            io.disconnect();
            ro.disconnect();
            window.removeEventListener('scroll', queue);
            window.removeEventListener('resize', queue);
            if (raf) cancelAnimationFrame(raf);
            glass.destroy();
        };
    }, [url, radius, optics]);

    return (
        <>
            <div ref={ref} className={styles.copy} style={{ backgroundImage: `url(${url})` }} aria-hidden="true" />
            <div
                className={styles.tint}
                style={tint ? ({ '--glass-tint': tint } as React.CSSProperties) : undefined}
                aria-hidden="true"
            />
        </>
    );
}
