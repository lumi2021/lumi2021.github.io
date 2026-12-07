import { useState } from 'react';
import clsx from 'clsx';
import { FaFolder, FaExternalLinkAlt } from 'react-icons/fa';
import { translate } from '@docusaurus/Translate';
import { projects } from '@site/src/data/profile';
import { TITLES } from '../labels';
import styles from './apps.module.css';

/** Explorador de arquivos: lista de pastas à esquerda e detalhes à direita. */
export function Projects() {
    const [selected, setSelected] = useState(0);
    const current = projects[selected];

    return (
        <div className={styles.explorer}>
            <ul className={styles.tree} aria-label={TITLES.projects}>
                {projects.map((p, i) => (
                    <li key={p.name}>
                        <button
                            type="button"
                            className={clsx(styles.treeItem, i === selected && styles.treeOn)}
                            onClick={() => setSelected(i)}
                        >
                            <FaFolder aria-hidden="true" />
                            <span>{p.name}</span>
                        </button>
                    </li>
                ))}
            </ul>

            {current && (
                <section className={styles.details}>
                    <h2 className={styles.detailsTitle}>{current.name}</h2>
                    <p>{current.description}</p>
                    <ul className={styles.tags}>
                        {current.tags.map((t) => (
                            <li key={t}>{t}</li>
                        ))}
                    </ul>
                    <a href={current.href} target="_blank" rel="noreferrer" className={styles.openLink}>
                        {translate({ id: 'projects.open', message: 'Open' })}{' '}
                        <FaExternalLinkAlt aria-hidden="true" />
                    </a>
                </section>
            )}
        </div>
    );
}
