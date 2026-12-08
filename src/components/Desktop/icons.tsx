import type { CSSProperties, ReactNode } from 'react';
import {
    FaBook,
    FaFolderOpen,
    FaHome,
    FaGithub,
    FaNewspaper,
    FaTerminal,
    FaUserCircle,
} from 'react-icons/fa';
import type { IconKind } from './types';
import styles from './icons.module.css';

const GLYPHS: Record<IconKind, ReactNode> = {
    home: <FaHome />,
    about: <FaUserCircle />,
    projects: <FaFolderOpen />,
    terminal: <FaTerminal />,
    posts: <FaBook />,
    blog: <FaNewspaper />,
    github: <FaGithub />,
};

const TINTS: Record<IconKind, [string, string]> = {
    home: ['#9ad0ff', '#2a62cf'],
    about: ['#6db3ff', '#1f5fd0'],
    projects: ['#ffd36b', '#e08a00'],
    terminal: ['#5a6475', '#10151f'],
    posts: ['#86e09a', '#1c9654'],
    blog: ['#ffa774', '#df4f2a'],
    github: ['#7a8394', '#222a38'],
};

export function AppIcon({
    kind,
    size = 48,
}: {
    kind: IconKind;
    size?: number;
}) {
    const [a, b] = TINTS[kind];
    const style = {
        '--tile-size': `${size}px`,
        '--tile-a': a,
        '--tile-b': b,
    } as CSSProperties;

    return (
        <span className={styles.tile} style={style} aria-hidden="true">
            {GLYPHS[kind]}
        </span>
    );
}
