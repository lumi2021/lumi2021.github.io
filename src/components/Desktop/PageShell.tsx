import { useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { FaBars } from 'react-icons/fa';
import {
    VscChromeClose,
    VscChromeMaximize,
    VscChromeMinimize,
    VscChromeRestore,
} from 'react-icons/vsc';
import { useLocation } from '@docusaurus/router';
import { FaArrowUp } from 'react-icons/fa';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import { translate } from '@docusaurus/Translate';
import { TITLES } from './labels';
import { useSiteActions } from './useSiteActions';
import Navbar from '@theme/Navbar';
import { WINDOW_LABELS } from './labels';
import { GlassBackdrop } from './GlassBackdrop';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';
import { Wallpaper } from './Wallpaper';
import type { NavTarget } from './types';
import desktop from './desktop.module.css';
import win from './window.module.css';
import taskbar from './taskbar.module.css';
import styles from './pageshell.module.css';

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
    const logo = useBaseUrl('/img/misc/icon.svg');
    const actions = useSiteActions();
    const { dark } = actions;
    const drawer = useNavbarMobileSidebar();
    const section = useSection();

    const [startOpen, setStartOpen] = useState(false);
    const [maxed, setMaxed] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const bodyRef = useRef<HTMLDivElement>(null);
    const { pathname, hash } = useLocation();

    // The window body is the scroller, so the router's window.scrollTo(0, 0) does nothing:
    // reset (or jump to the anchor) here whenever the route changes.
    useEffect(() => {
        const body = bodyRef.current;
        if (!body) return;
        const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
        if (target) target.scrollIntoView();
        else body.scrollTop = 0;
    }, [pathname, hash]);

    const current: NavTarget = section === 'posts' ? 'posts' : section === 'blog' ? 'blog' : 'home';
    const isHome = section === '';
    const windowTitle =
        section === 'posts' ? 'Posts' : section === 'blog' ? 'Blog' : isHome ? TITLES.home : (title ?? translate({ id: 'shell.page', message: 'Page' }));

    const items = (['home', 'posts', 'blog', 'github'] as NavTarget[]).map((kind) => ({
        kind,
        label: TITLES[kind],
        active: kind === current && (kind !== 'home' || isHome),
        onClick: () => actions.go(kind),
    }));

    const goHome = () => actions.go('home');

    return (
        <div className={clsx(desktop.theme, styles.shell)}>
            <div className={styles.wallpaper}>
                <Wallpaper />
            </div>

            {isHome ? (
                // The home has no big window: just the wallpaper with separate windows on top.
                <main id={bodyId} className={clsx(styles.home, bodyClassName)}>
                    {children}
                </main>
            ) : (
                <div className={clsx(styles.page, maxed && styles.pageMax)}>
                    <div className={clsx(win.frame, win.focused, styles.frame)} role="region" aria-label={windowTitle}>
                        <GlassBackdrop radius={15} optics={{ refraction: 24, bezel: 0.12, blur: 1.5 }} />
                        <div
                            className={clsx(win.titlebar, desktop.chrome, styles.titlebar)}
                            onDoubleClick={(e) => {
                                if (!(e.target as HTMLElement).closest('button')) setMaxed((v) => !v);
                            }}
                        >
                            <img className={styles.titleLogo} src={logo} alt="" draggable={false} />
                            <span className={win.title}>{windowTitle}</span>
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

                        <div
                            id={bodyId}
                            ref={bodyRef}
                            className={clsx(win.body, styles.body, bodyClassName)}
                            onScroll={(e) => {
                                setScrolled(e.currentTarget.scrollTop > 400);
                                // Docusaurus (TOC highlight, ...) listens to document scroll events;
                                // element scrolls do not bubble, so forward them.
                                document.dispatchEvent(new Event('scroll'));
                            }}
                        >
                            {children}
                        </div>
                        {scrolled && (
                            <button
                                type="button"
                                className={styles.toTop}
                                aria-label={translate({ id: 'shell.top', message: 'Scroll to top' })}
                                onClick={() => bodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                            >
                                <FaArrowUp aria-hidden="true" />
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Only renders the docs drawer (and its backdrop); the dock is gone. */}
            <Navbar />

            <div className={clsx(styles.layer, desktop.chrome)}>
                {startOpen && <StartMenu actions={actions} onClose={() => setStartOpen(false)} />}

                <Taskbar
                    startOpen={startOpen}
                    dark={dark}
                    onStart={() => setStartOpen((v) => !v)}
                    onToggleTheme={actions.toggleTheme}
                    items={items}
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
