import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import { useDoc, useDocById, useDocsSidebar } from '@docusaurus/plugin-content-docs/client';
import type { PropSidebarItem } from '@docusaurus/plugin-content-docs';
import { FileIcon, FolderIcon } from './icons';
import { hrefOf, listable, norm } from './utils';
import styles from './styles.module.css';

function Description({ item }: { item: PropSidebarItem }) {
    const doc = useDocById(item.type === 'link' ? (item.docId ?? undefined) : undefined);
    return <>{doc?.description ?? ''}</>;
}

/**
 * Details view of a folder: shown under the index page of the root and of every category,
 * like the file list of an explorer window.
 */
export function FolderListing() {
    const { metadata } = useDoc();
    const sidebar = useDocsSidebar();
    if (!sidebar) return null;

    let items: PropSidebarItem[] | undefined;
    if (metadata.slug === '/') {
        items = sidebar.items;
    } else {
        const find = (list: PropSidebarItem[]): PropSidebarItem[] | undefined => {
            for (const i of list) {
                if (i.type !== 'category') continue;
                if (i.href && norm(i.href) === norm(metadata.permalink)) return i.items;
                const inner = find(i.items);
                if (inner) return inner;
            }
        };
        items = find(sidebar.items);
    }
    if (!items) return null;

    const rows = listable(items)
        .filter((i) => {
            const h = hrefOf(i);
            return !(i.type === 'link' && h && norm(h) === norm(metadata.permalink));
        })
        // folders first, like an explorer
        .sort((a, b) => Number(b.type === 'category') - Number(a.type === 'category'));
    if (!rows.length) return null;

    return (
        <table className={styles.list}>
            <thead>
                <tr>
                    <th>{translate({ id: 'explorer.col.name', message: 'Name' })}</th>
                    <th>{translate({ id: 'explorer.col.type', message: 'Type' })}</th>
                    <th>{translate({ id: 'explorer.col.desc', message: 'Description' })}</th>
                </tr>
            </thead>
            <tbody>
                {rows.map((item) => {
                    const href = hrefOf(item);
                    const folder = item.type === 'category';
                    const label = 'label' in item ? item.label : '';
                    return (
                        <tr key={`${item.type}-${label}`}>
                            <td>
                                <Link to={href} className={styles.name}>
                                    {folder ? <FolderIcon /> : <FileIcon />}
                                    <span>{label}</span>
                                </Link>
                            </td>
                            <td>
                                {folder
                                    ? translate({ id: 'explorer.type.folder', message: 'Folder' })
                                    : translate({ id: 'explorer.type.doc', message: 'Document' })}
                            </td>
                            <td>
                                <Description item={item} />
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
