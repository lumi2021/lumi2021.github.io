import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { FaMoon, FaSun } from 'react-icons/fa';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { translate } from '@docusaurus/Translate';
import LocaleSwitch from '@site/src/components/LocaleSwitch';
import { AppIcon } from './icons';
import { WORKSPACES } from './state';
import type { AppId, WinState } from './types';
import styles from './taskbar.module.css';

function Clock() {
    // Só no cliente: evita divergência entre o HTML do servidor e o do navegador.
    const {
        i18n: { currentLocale, localeConfigs },
    } = useDocusaurusContext();
    const lang = localeConfigs[currentLocale]?.htmlLang ?? currentLocale;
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

interface Props {
    /** Janelas do workspace atual. */
    wins: WinState[];
    titles: Record<AppId, string>;
    focusedId: string | null;
    workspace: number;
    occupied: number[];
    startOpen: boolean;
    dark: boolean;
    onStart(): void;
    onTask(id: string): void;
    onWorkspace(n: number): void;
    onToggleTheme(): void;
}

export function Taskbar({
    wins,
    titles,
    focusedId,
    workspace,
    occupied,
    startOpen,
    dark,
    onStart,
    onTask,
    onWorkspace,
    onToggleTheme,
}: Props) {
    return (
        <div className={styles.bar}>
            <button
                type="button"
                className={clsx(styles.orb, startOpen && styles.orbOn)}
                aria-label={translate({ id: 'taskbar.start', message: 'Start menu' })}
                aria-expanded={startOpen}
                onClick={onStart}
            >
                L
            </button>

            <div className={styles.pager} role="group" aria-label={translate({ id: 'taskbar.workspaces', message: 'Workspaces' })}>
                {Array.from({ length: WORKSPACES }, (_, i) => i + 1).map((n) => (
                    <button
                        key={n}
                        type="button"
                        className={clsx(styles.ws, n === workspace && styles.wsOn)}
                        aria-label={translate({ id: 'taskbar.workspace', message: 'Workspace {n}' }, { n })}
                        aria-pressed={n === workspace}
                        onClick={() => onWorkspace(n)}
                    >
                        {n}
                        {occupied.includes(n) && <span className={styles.wsDot} />}
                    </button>
                ))}
            </div>

            <div className={styles.tasks}>
                {wins.map((w) => (
                    <button
                        key={w.id}
                        type="button"
                        className={clsx(
                            styles.task,
                            w.id === focusedId && !w.minimized && styles.taskOn,
                            w.minimized && styles.taskMin,
                        )}
                        title={titles[w.app]}
                        onClick={() => onTask(w.id)}
                    >
                        <AppIcon kind={w.app} size={20} />
                        <span>{titles[w.app]}</span>
                    </button>
                ))}
            </div>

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
