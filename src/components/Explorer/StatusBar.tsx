import { useLocation } from '@docusaurus/router';
import { translate } from '@docusaurus/Translate';
import { useDocsSidebar } from '@docusaurus/plugin-content-docs/client';
import { folderOf, listable } from './utils';
import styles from './styles.module.css';

/** "N items" for the folder the current page lives in. */
export function StatusBar() {
    const sidebar = useDocsSidebar();
    const { pathname } = useLocation();
    const folder = sidebar ? folderOf(sidebar.items, pathname) : undefined;
    const count = folder ? listable(folder).length : 0;

    return (
        <div className={styles.status}>
            {count === 1
                ? translate({ id: 'explorer.item', message: '1 item' })
                : translate({ id: 'explorer.items', message: '{n} items' }).replace('{n}', String(count))}
        </div>
    );
}
