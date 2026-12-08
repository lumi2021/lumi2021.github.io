/** Places the navigation (taskbar, start menu, terminal) can take you to. */
export type NavTarget = 'home' | 'about' | 'projects' | 'terminal' | 'posts' | 'blog' | 'github';
export type IconKind = NavTarget;

export interface SiteActions {
    go(target: NavTarget): void;
    toggleTheme(): void;
    setTheme(mode: 'light' | 'dark'): void;
}

export interface AppProps {
    actions: SiteActions;
    dark: boolean;
}
