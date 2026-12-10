import { Fragment } from 'react';
import { FaArrowLeft, FaArrowRight, FaArrowUp, FaChevronRight } from 'react-icons/fa';
import Link from '@docusaurus/Link';
import { useHistory } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { translate } from '@docusaurus/Translate';
import { useSidebarBreadcrumbs } from '@docusaurus/plugin-content-docs/client';
import { FolderIcon } from './icons';
import styles from './styles.module.css';

/** Back/forward/up buttons and a clickable address bar built from the sidebar path. */
export function Toolbar() {
    const history = useHistory();
    const root = useBaseUrl('/posts');
    const crumbs = useSidebarBreadcrumbs() ?? [];
    const parts = [
        { label: translate({ id: 'explorer.root', message: 'Posts' }), href: root },
        ...crumbs.map((c) => ({ label: c.label, href: 'href' in c ? c.href : undefined })),
    ];
    // "Up" = the nearest ancestor that has a page; the last crumb is the current page itself.
    const up = [...parts.slice(0, -1)].reverse().find((p) => p.href)?.href;

    return (
        <div className={styles.toolbar} role="toolbar" aria-label={translate({ id: 'explorer.toolbar', message: 'Navigation' })}>
            <button
                type="button"
                className={styles.nav}
                aria-label={translate({ id: 'explorer.back', message: 'Back' })}
                onClick={() => history.goBack()}
            >
                <FaArrowLeft />
            </button>
            <button
                type="button"
                className={styles.nav}
                aria-label={translate({ id: 'explorer.forward', message: 'Forward' })}
                onClick={() => history.goForward()}
            >
                <FaArrowRight />
            </button>
            <button
                type="button"
                className={styles.nav}
                aria-label={translate({ id: 'explorer.up', message: 'Up one level' })}
                disabled={!up}
                onClick={() => up && history.push(up)}
            >
                <FaArrowUp />
            </button>

            <nav className={styles.address} aria-label={translate({ id: 'explorer.address', message: 'Address' })}>
                <FolderIcon />
                <ol>
                    {parts.map((p, i) => (
                        <Fragment key={`${p.label}-${i}`}>
                            {i > 0 && <FaChevronRight className={styles.sep} aria-hidden="true" />}
                            <li>
                                {p.href && i < parts.length - 1 ? (
                                    <Link to={p.href}>{p.label}</Link>
                                ) : (
                                    <span aria-current={i === parts.length - 1 ? 'page' : undefined}>{p.label}</span>
                                )}
                            </li>
                        </Fragment>
                    ))}
                </ol>
            </nav>
        </div>
    );
}
