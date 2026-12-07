export type Rect = { x: number; y: number; w: number; h: number };
export type Size = { w: number; h: number };

/** `normal` usa `rect`; os demais modos são calculados a partir do tamanho da área de trabalho. */
export type Mode = 'normal' | 'maximized' | 'left' | 'right';

export type AppId = 'about' | 'projects' | 'terminal';
export type LinkId = 'posts' | 'blog' | 'github';
export type IconKind = AppId | LinkId;

export interface WinState {
    id: string;
    app: AppId;
    /** Último retângulo "normal" (usado ao restaurar). */
    rect: Rect;
    z: number;
    minimized: boolean;
    mode: Mode;
    workspace: number;
}

export interface DesktopActions {
    openApp(app: AppId): void;
    go(link: LinkId): void;
    toggleTheme(): void;
    setTheme(mode: 'light' | 'dark'): void;
    closeAll(): void;
}

export interface AppProps {
    actions: DesktopActions;
    onExit(): void;
    dark: boolean;
}
