import { useEffect, useMemo, useRef, useState } from 'react';
import { translate } from '@docusaurus/Translate';
import { AppIcon } from './icons';
import { TITLES } from './labels';
import { profile } from '@site/src/data/profile';
import type { AppId, DesktopActions, IconKind, LinkId } from './types';
import styles from './startmenu.module.css';

interface Entry {
    kind: IconKind;
    label: string;
    hint: string;
}

const PROGRAMS: Entry[] = [
    { kind: 'about', label: TITLES.about, hint: translate({ id: 'start.about.hint', message: 'Who I am' }) },
    {
        kind: 'projects',
        label: TITLES.projects,
        hint: translate({ id: 'start.projects.hint', message: 'File explorer' }),
    },
    { kind: 'terminal', label: TITLES.terminal, hint: 'Alt + Enter' },
];

const PLACES: Entry[] = [
    { kind: 'posts', label: 'Posts', hint: translate({ id: 'start.posts.hint', message: 'Docs and notes' }) },
    { kind: 'blog', label: 'Blog', hint: translate({ id: 'start.blog.hint', message: 'Articles' }) },
    { kind: 'github', label: 'GitHub', hint: `@${profile.handle}` },
];

const TIPS: [string, string][] = [
    ['Alt + Enter', translate({ id: 'start.tip.terminal', message: 'opens a terminal' })],
    ['Alt + 1…3', translate({ id: 'start.tip.workspace', message: 'switches workspace' })],
    ['Alt + Shift + 1…3', translate({ id: 'start.tip.move', message: 'moves the window' })],
    ['Alt + ← → ↑', translate({ id: 'start.tip.tile', message: 'tiles the window' })],
    ['Alt + Q', translate({ id: 'start.tip.close', message: 'closes the window' })],
];

const isApp = (k: IconKind): k is AppId =>
    k === 'about' || k === 'projects' || k === 'terminal';

interface Props {
    actions: DesktopActions;
    onClose(): void;
    /** The home desktop has windows to close; page windows do not. */
    canCloseAll?: boolean;
}

export function StartMenu({ actions, onClose, canCloseAll = true }: Props) {
    const [query, setQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const run = (kind: IconKind) => {
        if (isApp(kind)) actions.openApp(kind);
        else actions.go(kind as LinkId);
        onClose();
    };

    const q = query.trim().toLowerCase();
    const results = useMemo(
        () =>
            [...PROGRAMS, ...PLACES].filter(
                (e) => e.label.toLowerCase().includes(q) || e.hint.toLowerCase().includes(q),
            ),
        [q],
    );

    const renderEntry = (e: Entry) => (
        <button key={e.kind} type="button" className={styles.item} onClick={() => run(e.kind)}>
            <AppIcon kind={e.kind} size={34} />
            <span className={styles.itemText}>
                <span className={styles.itemLabel}>{e.label}</span>
                <span className={styles.itemHint}>{e.hint}</span>
            </span>
        </button>
    );

    return (
        <>
            <div className={styles.backdrop} onPointerDown={onClose} />
            <div className={styles.menu} role="menu" aria-label={translate({ id: 'start.aria', message: 'Start menu' })}>
                <div className={styles.left}>
                    <div className={styles.list}>
                        {q ? (
                            results.length ? (
                                results.map(renderEntry)
                            ) : (
                                <p className={styles.empty}>
                                    {translate({ id: 'start.empty', message: 'No results.' })}
                                </p>
                            )
                        ) : (
                            <>
                                {PROGRAMS.map(renderEntry)}
                                <div className={styles.sep} />
                                {PLACES.map(renderEntry)}
                            </>
                        )}
                    </div>
                    <input
                        ref={inputRef}
                        className={styles.search}
                        type="search"
                        placeholder={translate({
                            id: 'start.search.placeholder',
                            message: 'Search programs and places',
                        })}
                        aria-label={translate({ id: 'start.search.aria', message: 'Search' })}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            const first = results[0];
                            if (e.key === 'Enter' && first) run(first.kind);
                        }}
                    />
                </div>

                <div className={styles.right}>
                    <div className={styles.user}>
                        <span className={styles.avatar}>{profile.name.charAt(0)}</span>
                        <div>
                            <div className={styles.userName}>{profile.name}</div>
                            <div className={styles.userHandle}>@{profile.handle}</div>
                        </div>
                    </div>

                    <dl className={styles.tips}>
                        {TIPS.map(([keys, text]) => (
                            <div key={keys} className={styles.tip}>
                                <dt>
                                    <kbd>{keys}</kbd>
                                </dt>
                                <dd>{text}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className={styles.foot}>
                        <button
                            type="button"
                            className={styles.footBtn}
                            onClick={() => {
                                actions.toggleTheme();
                                onClose();
                            }}
                        >
                            {translate({ id: 'start.toggleTheme', message: 'Toggle theme' })}
                        </button>
                        {canCloseAll && (
                            <button
                                type="button"
                                className={styles.footBtn}
                                onClick={() => {
                                    actions.closeAll();
                                    onClose();
                                }}
                            >
                                {translate({ id: 'start.closeAll', message: 'Close all windows' })}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
