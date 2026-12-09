import type { ReactNode } from 'react';
import clsx from 'clsx';
import { VscChromeClose, VscChromeMaximize, VscChromeMinimize } from 'react-icons/vsc';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { GlassBackdrop } from '../Desktop/GlassBackdrop';
import desktop from '../Desktop/desktop.module.css';
import win from '../Desktop/window.module.css';
import styles from './styles.module.css';

interface Props {
    title: string;
    id?: string;
    className?: string;
    /** Show the site logo in the title bar (the big windows); cards leave it out. */
    logo?: boolean;
    children: ReactNode;
}

/** A static glass window sitting on the wallpaper. The window buttons are decoration only. */
export function HomeWindow({ title, id, className, logo, children }: Props) {
    const src = useBaseUrl('/img/misc/icon.svg');
    return (
        <section id={id} className={clsx(win.frame, win.focused, styles.win, className)} aria-label={title}>
            <GlassBackdrop />
            <div className={clsx(win.titlebar, desktop.chrome, styles.bar)}>
                {logo && <img className={styles.barLogo} src={src} alt="" draggable={false} />}
                <span className={win.title}>{title}</span>
                <div className={win.controls} aria-hidden="true">
                    <span className={win.ctl}>
                        <VscChromeMinimize />
                    </span>
                    <span className={win.ctl}>
                        <VscChromeMaximize />
                    </span>
                    <span className={clsx(win.ctl, win.ctlClose)}>
                        <VscChromeClose />
                    </span>
                </div>
            </div>
            <div className={clsx(win.body, styles.winBody)}>{children}</div>
        </section>
    );
}
