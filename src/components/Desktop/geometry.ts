import type { AppId, Mode, Rect, Size } from './types';

export const TASKBAR_H = 46;
/** Espaço entre janelas "ladrilhadas", como nos gerenciadores tiling. */
export const GAP = 6;
export const MIN_W = 300;
export const MIN_H = 180;
/** Distância da borda da tela que dispara o snap ao arrastar. */
export const SNAP_EDGE = 8;

export const APP_SIZE: Record<AppId, Size> = {
    about: { w: 560, h: 390 },
    projects: { w: 660, h: 420 },
    terminal: { w: 600, h: 360 },
};

export function modeRect(mode: Exclude<Mode, 'normal'>, b: Size): Rect {
    const half = Math.round(b.w / 2 - GAP * 1.5);
    switch (mode) {
        case 'maximized':
            return { x: 0, y: 0, w: b.w, h: b.h };
        case 'left':
            return { x: GAP, y: GAP, w: half, h: b.h - GAP * 2 };
        case 'right':
            return { x: b.w - GAP - half, y: GAP, w: half, h: b.h - GAP * 2 };
    }
}

/** Posição inicial em cascata para uma nova janela. */
export function initialRect(app: AppId, index: number, b: Size): Rect {
    const base = APP_SIZE[app];
    const w = Math.min(base.w, Math.max(MIN_W, b.w - 24));
    const h = Math.min(base.h, Math.max(MIN_H, b.h - 24));
    const step = (index % 6) * 30;
    const x = Math.max(0, Math.min(150 + step, b.w - w - 12));
    const y = Math.max(0, Math.min(36 + step, b.h - h - 12));
    return { x, y, w, h };
}

/** Mantém a barra de título sempre alcançável. */
export function clampPosition(r: Rect, b: Size): Rect {
    const keep = 90;
    return {
        ...r,
        x: Math.min(Math.max(r.x, keep - r.w), b.w - keep),
        y: Math.min(Math.max(r.y, 0), b.h - 36),
    };
}
