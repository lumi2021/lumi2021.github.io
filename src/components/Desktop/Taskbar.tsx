import { useEffect, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { FaMoon, FaSun } from 'react-icons/fa';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { translate } from '@docusaurus/Translate';
import LocaleSwitch from '@site/src/components/LocaleSwitch';
import { AppIcon } from './icons';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { GlassBackdrop } from './GlassBackdrop';
import type { IconKind } from './types';
import styles from './taskbar.module.css';

function Clock() {
    const {
        i18n: { currentLocale, localeConfigs },
    } = useDocusaurusContext();
    const lang = localeConfigs[currentLocale]?.htmlLang ?? currentLocale;
    // Only on the client: avoids a mismatch between server and browser HTML.
    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        setNow(new Date());
        const timer = setInterval(() => setNow(new Date()), 15000);
        return () => clearInterval(timer);
    }, []);

    if (!now) return <div className={styles.clock} aria-hidden="true" />;

    return (
        <div className={styles.clock}>
            <div>{now.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}</div>
            <div className={styles.clockDate}>{now.toLocaleDateString(lang)}</div>
        </div>
    );
}

export interface NavItem {
    kind: IconKind;
    label: string;
    active: boolean;
    onClick(): void;
}

interface Props {
    startOpen: boolean;
    dark: boolean;
    onStart(): void;
    onToggleTheme(): void;
    /** Places to go to, shown like taskbar buttons; the current one is highlighted. */
    items: NavItem[];
    /** Extra control right after the start orb (the docs drawer button on docs pages). */
    leading?: ReactNode;
}

export function Taskbar({ startOpen, dark, onStart, onToggleTheme, items, leading }: Props) {
    const logo = useBaseUrl('/img/misc/icon.svg');
    return (
        <div className={styles.bar}>
            <GlassBackdrop radius={0} tint="var(--dk-taskbar)" optics={{ refraction: 14, bezel: 0.6, blur: 1 }} />
            <button
                type="button"
                className={clsx(styles.orb, startOpen && styles.orbOn)}
                aria-label={translate({ id: 'taskbar.start', message: 'Start menu' })}
                aria-expanded={startOpen}
                onClick={onStart}
            >
                <img src={logo} alt="" draggable={false} />
            </button>

            {leading}

            <nav className={styles.tasks} aria-label={translate({ id: 'taskbar.nav', message: 'Main navigation' })}>
                {items.map((it) => (
                    <button
                        key={it.kind}
                        type="button"
                        className={clsx(styles.task, it.active && styles.taskOn)}
                        title={it.label}
                        aria-current={it.active ? 'page' : undefined}
                        onClick={it.onClick}
                    >
                        <AppIcon kind={it.kind} size={20} />
                        <span>{it.label}</span>
                    </button>
                ))}
            </nav>

            <div className={styles.tray}>
                <button
                    type="button"
                    className={styles.trayBtn}
                    aria-label={
                        dark
                            ? translate({ id: 'taskbar.theme.light', message: 'Switch to light theme' })
                            : translate({ id: 'taskbar.theme.dark', message: 'Switch to dark theme' })
                    }
                    onClick={onToggleTheme}
                >
                    {dark ? <FaSun /> : <FaMoon />}
                </button>
                <LocaleSwitch className={styles.langBtn} />
                <Clock />
            </div>
        </div>
    );
}
