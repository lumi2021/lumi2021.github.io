import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import clsx from 'clsx';
import { useHistory } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useColorMode } from '@docusaurus/theme-common';
import { AppIcon } from './icons';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';
import { Wallpaper } from './Wallpaper';
import { WindowFrame } from './WindowFrame';
import { About } from './apps/About';
import { Projects } from './apps/Projects';
import { Terminal } from './apps/Terminal';
import { TITLES } from './labels';
import { TASKBAR_H, modeRect } from './geometry';
import { WORKSPACES, initialState, reducer } from './state';
import type { AppId, DesktopActions, IconKind, LinkId, Mode, Size } from './types';
import styles from './desktop.module.css';

const SHORTCUTS: { kind: IconKind; label: string }[] = [
    { kind: 'about', label: TITLES.about },
    { kind: 'projects', label: TITLES.projects },
    { kind: 'terminal', label: TITLES.terminal },
    { kind: 'posts', label: 'Posts' },
    { kind: 'blog', label: 'Blog' },
    { kind: 'github', label: 'GitHub' },
];

const isApp = (k: IconKind): k is AppId => k === 'about' || k === 'projects' || k === 'terminal';

const GITHUB_URL = 'https://github.com/lumi2021';
const MOBILE_MAX = 640;

export default function Desktop() {
    const [state, dispatch] = useReducer(reducer, initialState);
    const [startOpen, setStartOpen] = useState(false);
    const [snap, setSnap] = useState<Mode | null>(null);
    const [bounds, setBounds] = useState<Size>({ w: 1280, h: 720 - TASKBAR_H });
    const [selectedIcon, setSelectedIcon] = useState<IconKind | null>(null);

    const areaRef = useRef<HTMLDivElement>(null);
    const handledOpen = useRef(false);
    const boundsRef = useRef(bounds);
    boundsRef.current = bounds;

    const history = useHistory();
    const postsUrl = useBaseUrl('/posts');
    const blogUrl = useBaseUrl('/blog');
    const { colorMode, setColorMode } = useColorMode();
    const dark = colorMode === 'dark';

    const mobile = bounds.w <= MOBILE_MAX;

    // Mede a área de trabalho (tela menos a barra de tarefas).
    useEffect(() => {
        const el = areaRef.current;
        if (!el) return;
        const measure = () => {
            const w = el.clientWidth;
            const h = el.clientHeight;
            setBounds((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
        };
        measure();

        // Pages (docs, blog) open apps here through /?open=<app>.
        const wanted = new URLSearchParams(history.location.search).get('open');
        if (wanted && !handledOpen.current && (['about', 'projects', 'terminal'] as string[]).includes(wanted)) {
            handledOpen.current = true;
            dispatch({ type: 'open', app: wanted as AppId, bounds: { w: el.clientWidth, h: el.clientHeight } });
            history.replace(history.location.pathname);
        }

        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const actions = useMemo<DesktopActions>(
        () => ({
            openApp: (app) => dispatch({ type: 'open', app, bounds: boundsRef.current }),
            go: (link: LinkId) => {
                if (link === 'github') window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
                else history.push(link === 'posts' ? postsUrl : blogUrl);
            },
            toggleTheme: () => setColorMode(dark ? 'light' : 'dark'),
            setTheme: (mode) => setColorMode(mode),
            closeAll: () => dispatch({ type: 'closeAll' }),
        }),
        [history, postsUrl, blogUrl, setColorMode, dark],
    );

    const launch = useCallback(
        (kind: IconKind) => {
            if (isApp(kind)) actions.openApp(kind);
            else actions.go(kind);
        },
        [actions],
    );

    // Atalhos estilo gerenciador de janelas (Alt + tecla).
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setStartOpen(false);
                return;
            }
            if (!e.altKey || e.ctrlKey || e.metaKey) return;

            const id = state.focusedId;
            const n = Number(e.code.replace('Digit', ''));

            if (e.code === 'Enter') {
                e.preventDefault();
                actions.openApp('terminal');
            } else if (e.code === 'KeyQ' && id) {
                e.preventDefault();
                dispatch({ type: 'close', id });
            } else if (n >= 1 && n <= WORKSPACES && e.code.startsWith('Digit')) {
                e.preventDefault();
                if (e.shiftKey && id) dispatch({ type: 'moveToWorkspace', id, n });
                else dispatch({ type: 'workspace', n });
            } else if (id && !mobile) {
                const map: Record<string, Mode> = {
                    ArrowLeft: 'left',
                    ArrowRight: 'right',
                    ArrowUp: 'maximized',
                    ArrowDown: 'normal',
                };
                const mode = map[e.code];
                if (mode) {
                    e.preventDefault();
                    dispatch({ type: 'mode', id, mode });
                }
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [state.focusedId, actions, mobile]);

    const here = state.wins.filter((w) => w.workspace === state.workspace);
    const occupied = [...new Set(state.wins.map((w) => w.workspace))];
    const preview = snap && !mobile ? modeRect(snap === 'normal' ? 'maximized' : snap, bounds) : null;

    const renderApp = (app: AppId, id: string) => {
        const onExit = () => dispatch({ type: 'close', id });
        switch (app) {
            case 'about':
                return <About />;
            case 'projects':
                return <Projects />;
            case 'terminal':
                return <Terminal actions={actions} onExit={onExit} dark={dark} />;
        }
    };

    return (
        <div className={clsx(styles.theme, styles.chrome, styles.desktop)} onPointerDown={() => setSelectedIcon(null)}>
            <Wallpaper />

            <div ref={areaRef} className={styles.area}>
                <div className={styles.icons}>
                    {SHORTCUTS.map(({ kind, label }) => (
                        <button
                            key={kind}
                            type="button"
                            className={clsx(styles.icon, selectedIcon === kind && styles.iconOn)}
                            onPointerDown={(e) => {
                                e.stopPropagation();
                                setSelectedIcon(kind);
                            }}
                            onDoubleClick={() => launch(kind)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') launch(kind);
                            }}
                            onClick={(e) => {
                                // Touch screens have no double click: a single tap opens it.
                                const touch = window.matchMedia('(pointer: coarse)').matches;
                                if (e.detail === 1 && (mobile || touch)) launch(kind);
                            }}
                        >
                            <AppIcon kind={kind} size={52} />
                            <span className={styles.iconLabel}>{label}</span>
                        </button>
                    ))}
                </div>

                {preview && (
                    <div
                        className={styles.snapPreview}
                        style={{ left: preview.x, top: preview.y, width: preview.w, height: preview.h }}
                    />
                )}

                {state.wins.map((w) => (
                    <WindowFrame
                        key={w.id}
                        win={w}
                        app={w.app}
                        title={TITLES[w.app]}
                        bounds={bounds}
                        mobile={mobile}
                        focused={state.focusedId === w.id}
                        visible={w.workspace === state.workspace}
                        onFocus={() => dispatch({ type: 'focus', id: w.id })}
                        onClose={() => dispatch({ type: 'close', id: w.id })}
                        onMinimize={() => dispatch({ type: 'minimize', id: w.id })}
                        onMode={(mode) => dispatch({ type: 'mode', id: w.id, mode })}
                        onRect={(rect) => dispatch({ type: 'rect', id: w.id, rect })}
                        onSnapPreview={setSnap}
                    >
                        {renderApp(w.app, w.id)}
                    </WindowFrame>
                ))}
            </div>

            {startOpen && <StartMenu actions={actions} onClose={() => setStartOpen(false)} />}

            <Taskbar
                wins={here}
                titles={TITLES}
                focusedId={state.focusedId}
                workspace={state.workspace}
                occupied={occupied}
                startOpen={startOpen}
                dark={dark}
                onStart={() => setStartOpen((v) => !v)}
                onTask={(id) => {
                    const w = state.wins.find((x) => x.id === id);
                    if (w && state.focusedId === id && !w.minimized) {
                        dispatch({ type: 'minimize', id });
                    } else {
                        dispatch({ type: 'focus', id });
                    }
                }}
                onWorkspace={(n) => dispatch({ type: 'workspace', n })}
                onToggleTheme={actions.toggleTheme}
            />
        </div>
    );
}
