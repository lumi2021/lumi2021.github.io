import { useMemo, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { FaBars } from 'react-icons/fa';
import {
    VscChromeClose,
    VscChromeMaximize,
    VscChromeMinimize,
    VscChromeRestore,
} from 'react-icons/vsc';
import { useHistory, useLocation } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useColorMode } from '@docusaurus/theme-common';
import { useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import { translate } from '@docusaurus/Translate';
import Navbar from '@theme/Navbar';
import { AppIcon } from './icons';
import { WINDOW_LABELS } from './labels';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';
import { Wallpaper } from './Wallpaper';
import type { DesktopActions, IconKind } from './types';
import desktop from './desktop.module.css';
import win from './window.module.css';
import taskbar from './taskbar.module.css';
import styles from './pageshell.module.css';

const GITHUB_URL = 'https://github.com/lumi2021';

interface Props {
    /** Fallback window title for routes that are neither /posts nor /blog. */
    title?: string;
    bodyId?: string;
    bodyClassName?: string;
    children: ReactNode;
}

/** First path segment after the base URL and the locale prefix ("/pt/posts/x" -> "posts"). */
function useSection(): string {
    const { pathname } = useLocation();
    const {
        siteConfig: { baseUrl },
        i18n: { locales },
    } = useDocusaurusContext();

    const rel = pathname.startsWith(baseUrl) ? pathname.slice(baseUrl.length) : pathname;
    const segments = rel.split('/').filter(Boolean);
    if (segments[0] && locales.includes(segments[0])) segments.shift();
    return segments[0] ?? '';
}

export default function PageShell({ title, bodyId, bodyClassName, children }: Props) {
    const history = useHistory();
    const homeUrl = useBaseUrl('/');
    const postsUrl = useBaseUrl('/posts');
    const blogUrl = useBaseUrl('/blog');
    const { colorMode, setColorMode } = useColorMode();
    const dark = colorMode === 'dark';
    const drawer = useNavbarMobileSidebar();
    const section = useSection();

    const [startOpen, setStartOpen] = useState(false);
    const [maxed, setMaxed] = useState(false);

    const page: { kind: IconKind; title: string } =
        section === 'posts'
            ? { kind: 'posts', title: 'Posts' }
            : section === 'blog'
              ? { kind: 'blog', title: 'Blog' }
              : { kind: 'posts', title: title ?? translate({ id: 'shell.page', message: 'Page' }) };

    const actions = useMemo<DesktopActions>(
        () => ({
            // Apps live on the home desktop: go there and let it open the app.
            openApp: (app) => history.push(`${homeUrl}?open=${app}`),
            go: (link) => {
                if (link === 'github') window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
                else history.push(link === 'posts' ? postsUrl : blogUrl);
            },
            toggleTheme: () => setColorMode(dark ? 'light' : 'dark'),
            setTheme: (mode) => setColorMode(mode),
            closeAll: () => history.push(homeUrl),
        }),
        [history, homeUrl, postsUrl, blogUrl, setColorMode, dark],
    );

    const goHome = () => history.push(homeUrl);

    return (
        <div className={clsx(desktop.theme, styles.shell)}>
            <div className={styles.wallpaper}>
                <Wallpaper />
            </div>

            <div className={clsx(styles.page, maxed && styles.pageMax)}>
                <div className={clsx(win.frame, win.focused, styles.frame)} role="region" aria-label={page.title}>
                    <div
                        className={clsx(win.titlebar, desktop.chrome, styles.titlebar)}
                        onDoubleClick={(e) => {
                            if (!(e.target as HTMLElement).closest('button')) setMaxed((v) => !v);
                        }}
                    >
                        <AppIcon kind={page.kind} size={18} />
                        <span className={win.title}>{page.title}</span>
                        <div className={win.controls}>
                            <button type="button" className={win.ctl} aria-label={WINDOW_LABELS.minimize} onClick={goHome}>
                                <VscChromeMinimize />
                            </button>
                            <button
                                type="button"
                                className={clsx(win.ctl, styles.maxBtn)}
                                aria-label={maxed ? WINDOW_LABELS.restore : WINDOW_LABELS.maximize}
                                onClick={() => setMaxed((v) => !v)}
                            >
                                {maxed ? <VscChromeRestore /> : <VscChromeMaximize />}
                            </button>
                            <button
                                type="button"
                                className={clsx(win.ctl, win.ctlClose)}
                                aria-label={WINDOW_LABELS.close}
                                onClick={goHome}
                            >
                                <VscChromeClose />
                            </button>
                        </div>
                    </div>

                    <div id={bodyId} className={clsx(win.body, styles.body, bodyClassName)}>
                        {children}
                    </div>
                </div>
            </div>

            {/* Only renders the docs drawer (and its backdrop); the dock is gone. */}
            <Navbar />

            <div className={clsx(styles.layer, desktop.chrome)}>
                {startOpen && <StartMenu actions={actions} canCloseAll={false} onClose={() => setStartOpen(false)} />}

                <Taskbar
                    startOpen={startOpen}
                    dark={dark}
                    onStart={() => setStartOpen((v) => !v)}
                    onToggleTheme={actions.toggleTheme}
                    pageTask={page}
                    leading={
                        !drawer.disabled && (
                            <button
                                type="button"
                                className={clsx(taskbar.trayBtn, taskbar.menuBtn)}
                                aria-label={translate({ id: 'taskbar.menu', message: 'Open navigation menu' })}
                                aria-expanded={drawer.shown}
                                onClick={drawer.toggle}
                            >
                                <FaBars />
                            </button>
                        )
                    }
                />
            </div>
        </div>
    );
}
