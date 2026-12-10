import type { PropSidebarItem } from '@docusaurus/plugin-content-docs';
import { findFirstSidebarItemLink } from '@docusaurus/plugin-content-docs/client';

export const norm = (p: string) => p.replace(/\/+$/, '') || '/';

/** Where an item leads: its own page, or for a folder without one, the first page inside it. */
export function hrefOf(item: PropSidebarItem): string | undefined {
    if (item.type === 'link') return item.href;
    if (item.type === 'category') return item.href ?? findFirstSidebarItemLink(item) ?? undefined;
    return undefined;
}

/** Sidebar entries that are visible as files/folders (html items are skipped). */
export const listable = (items: PropSidebarItem[]) => items.filter((i) => i.type === 'link' || i.type === 'category');

/**
 * The folder (list of sibling items) that holds `path`, found by walking the sidebar tree.
 * A category's own index page counts as being inside that category.
 */
export function folderOf(items: PropSidebarItem[], path: string): PropSidebarItem[] | undefined {
    const here = norm(path);
    const direct = items.some((i) => i.type === 'link' && norm(i.href) === here);
    if (direct) return items;
    for (const i of items) {
        if (i.type !== 'category') continue;
        if (i.href && norm(i.href) === here) return i.items;
        const inner = folderOf(i.items, path);
        if (inner) return inner;
    }
    return undefined;
}
