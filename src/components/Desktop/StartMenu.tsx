import { useEffect, useMemo, useRef, useState } from 'react';
import { translate } from '@docusaurus/Translate';
import { AppIcon } from './icons';
import { TITLES } from './labels';
import { profile } from '@site/src/data/profile';
import { GlassBackdrop } from './GlassBackdrop';
import type { IconKind, SiteActions } from './types';
import styles from './startmenu.module.css';

interface Entry {
    kind: IconKind;
    label: string;
    hint: string;
}

const PROGRAMS: Entry[] = [
    { kind: 'home', label: TITLES.home, hint: translate({ id: 'start.home.hint', message: 'Start page' }) },
    { kind: 'about', label: TITLES.about, hint: translate({ id: 'start.about.hint', message: 'Who I am' }) },
    { kind: 'projects', label: TITLES.projects, hint: translate({ id: 'start.projects.hint', message: 'What I build' }) },
    { kind: 'terminal', label: TITLES.terminal, hint: translate({ id: 'start.terminal.hint', message: 'Try a few commands' }) },
];

const PLACES: Entry[] = [
    { kind: 'posts', label: 'Posts', hint: translate({ id: 'start.posts.hint', message: 'Docs and notes' }) },
    { kind: 'blog', label: 'Blog', hint: translate({ id: 'start.blog.hint', message: 'Articles' }) },
    { kind: 'github', label: 'GitHub', hint: `@${profile.handle}` },
];

interface Props {
    actions: SiteActions;
    onClose(): void;
}

export function StartMenu({ actions, onClose }: Props) {
    const [query, setQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    const run = (kind: IconKind) => {
        actions.go(kind);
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
                <GlassBackdrop radius={9} tint="var(--dk-menu-bg)" optics={{ refraction: 20, bezel: 0.3 }} />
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
                        <div className={styles.avatar} style={{ backgroundImage: `url(${profile.avatar})` }}></div>
                        <div>
                            <div className={styles.userName}>{profile.name}</div>
                            <div className={styles.userHandle}>@{profile.handle}</div>
                        </div>
                    </div>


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
                    </div>
                </div>
            </div>
        </>
    );
}
