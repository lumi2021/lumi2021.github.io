import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import {
    VscChromeClose,
    VscChromeMaximize,
    VscChromeMinimize,
    VscChromeRestore,
} from 'react-icons/vsc';
import { AppIcon } from './icons';
import { MIN_H, MIN_W, SNAP_EDGE, clampPosition, modeRect } from './geometry';
import type { AppId, Mode, Rect, Size, WinState } from './types';
import styles from './window.module.css';

const HANDLES = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const;

type Pointer = ReactPointerEvent<HTMLDivElement>;

function snapTarget(x: number, y: number, bounds: Size): Mode | null {
    if (x <= SNAP_EDGE) return 'left';
    if (x >= bounds.w - SNAP_EDGE) return 'right';
    if (y <= SNAP_EDGE) return 'maximized';
    return null;
}

interface Props {
    win: WinState;
    app: AppId;
    title: string;
    bounds: Size;
    focused: boolean;
    visible: boolean;
    mobile: boolean;
    onFocus(): void;
    onClose(): void;
    onMinimize(): void;
    onMode(mode: Mode): void;
    onRect(rect: Rect): void;
    onSnapPreview(mode: Mode | null): void;
    children: ReactNode;
}

export function WindowFrame({
    win,
    app,
    title,
    bounds,
    focused,
    visible,
    mobile,
    onFocus,
    onClose,
    onMinimize,
    onMode,
    onRect,
    onSnapPreview,
    children,
}: Props) {
    const mode: Mode = mobile ? 'maximized' : win.mode;
    const rect: Rect = mode === 'normal' ? win.rect : modeRect(mode, bounds);

    const [busy, setBusy] = useState(false);
    const drag = useRef<{ sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
    const resize = useRef<{ dir: string; sx: number; sy: number; orig: Rect } | null>(null);

    // ---- mover (arrastar pela barra de título) ----
    function startDrag(e: Pointer) {
        if (e.button !== 0 || mobile) return;
        if ((e.target as HTMLElement).closest('button')) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { sx: e.clientX, sy: e.clientY, ox: rect.x, oy: rect.y, moved: false };
    }

    function moveDrag(e: Pointer) {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.sx;
        const dy = e.clientY - d.sy;

        if (!d.moved) {
            if (Math.hypot(dx, dy) < 4) return;
            d.moved = true;
            setBusy(true);
            if (mode !== 'normal') {
                // Saiu de maximizada/ladrilhada: restaura o tamanho mantendo o cursor na barra.
                const ratio = (d.sx - rect.x) / rect.w;
                const w = win.rect.w;
                d.ox = e.clientX - w * ratio;
                d.oy = e.clientY - 16;
                d.sx = e.clientX;
                d.sy = e.clientY;
                onRect(clampPosition({ x: d.ox, y: d.oy, w, h: win.rect.h }, bounds));
                return;
            }
        }

        onRect(
            clampPosition(
                { ...win.rect, x: d.ox + (e.clientX - d.sx), y: d.oy + (e.clientY - d.sy) },
                bounds,
            ),
        );
        onSnapPreview(snapTarget(e.clientX, e.clientY, bounds));
    }

    function endDrag(e: Pointer) {
        const d = drag.current;
        drag.current = null;
        if (!d) return;
        setBusy(false);
        onSnapPreview(null);
        if (d.moved) {
            const target = snapTarget(e.clientX, e.clientY, bounds);
            if (target) onMode(target);
        }
    }

    // ---- redimensionar (alças nas bordas e cantos) ----
    function startResize(dir: string) {
        return (e: Pointer) => {
            if (e.button !== 0) return;
            e.stopPropagation();
            onFocus();
            e.currentTarget.setPointerCapture(e.pointerId);
            resize.current = { dir, sx: e.clientX, sy: e.clientY, orig: win.rect };
            setBusy(true);
        };
    }

    function moveResize(e: Pointer) {
        const r = resize.current;
        if (!r) return;
        const dx = e.clientX - r.sx;
        const dy = e.clientY - r.sy;
        let { x, y, w, h } = r.orig;

        if (r.dir.includes('e')) w = Math.max(MIN_W, r.orig.w + dx);
        if (r.dir.includes('s')) h = Math.max(MIN_H, r.orig.h + dy);
        if (r.dir.includes('w')) {
            w = Math.max(MIN_W, r.orig.w - dx);
            x = r.orig.x + (r.orig.w - w);
        }
        if (r.dir.includes('n')) {
            h = Math.max(MIN_H, r.orig.h - dy);
            y = r.orig.y + (r.orig.h - h);
        }
        onRect({ x, y: Math.max(0, y), w, h });
    }

    function endResize() {
        resize.current = null;
        setBusy(false);
    }

    const toggleMax = () => onMode(mode === 'maximized' ? 'normal' : 'maximized');

    return (
        <div
            role="dialog"
            aria-label={title}
            className={clsx(
                styles.frame,
                focused && styles.focused,
                mode === 'maximized' && styles.max,
                (mode === 'left' || mode === 'right') && styles.tiled,
                win.minimized && styles.minimized,
                !visible && styles.hidden,
                busy && styles.busy,
            )}
            style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h, zIndex: win.z }}
            onPointerDown={onFocus}
        >
            <div
                className={styles.titlebar}
                onPointerDown={startDrag}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onDoubleClick={(e) => {
                    if (!mobile && !(e.target as HTMLElement).closest('button')) toggleMax();
                }}
            >
                <AppIcon kind={app} size={18} />
                <span className={styles.title}>{title}</span>
                <div className={styles.controls}>
                    <button type="button" className={styles.ctl} aria-label={translate({ id: 'window.minimize', message: 'Minimize' })} onClick={onMinimize}>
                        <VscChromeMinimize />
                    </button>
                    {!mobile && (
                        <button
                            type="button"
                            className={styles.ctl}
                            aria-label={
                                mode === 'maximized'
                                    ? translate({ id: 'window.restore', message: 'Restore' })
                                    : translate({ id: 'window.maximize', message: 'Maximize' })
                            }
                            onClick={toggleMax}
                        >
                            {mode === 'maximized' ? <VscChromeRestore /> : <VscChromeMaximize />}
                        </button>
                    )}
                    <button
                        type="button"
                        className={clsx(styles.ctl, styles.ctlClose)}
                        aria-label={translate({ id: 'window.close', message: 'Close' })}
                        onClick={onClose}
                    >
                        <VscChromeClose />
                    </button>
                </div>
            </div>

            <div className={styles.body}>{children}</div>

            {mode === 'normal' &&
                !mobile &&
                HANDLES.map((dir) => (
                    <div
                        key={dir}
                        className={clsx(styles.h, styles[`h${dir}`])}
                        onPointerDown={startResize(dir)}
                        onPointerMove={moveResize}
                        onPointerUp={endResize}
                        onPointerCancel={endResize}
                    />
                ))}
        </div>
    );
}
