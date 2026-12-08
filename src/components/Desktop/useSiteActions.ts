import { useMemo } from 'react';
import { useHistory, useLocation } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { useColorMode } from '@docusaurus/theme-common';
import type { NavTarget, SiteActions } from './types';

const GITHUB_URL = 'https://github.com/lumi2021';
const SECTIONS = ['about', 'projects', 'terminal'];

/** Navigation shared by the taskbar, the start menu and the terminal. */
export function useSiteActions(): SiteActions & { dark: boolean } {
    const history = useHistory();
    const { pathname } = useLocation();
    const homeUrl = useBaseUrl('/');
    const postsUrl = useBaseUrl('/posts');
    const blogUrl = useBaseUrl('/blog');
    const { colorMode, setColorMode } = useColorMode();
    const dark = colorMode === 'dark';

    return useMemo(() => {
        const atHome = pathname.replace(/\/+$/, '') === homeUrl.replace(/\/+$/, '');
        return {
            dark,
            go(target: NavTarget) {
                if (target === 'github') {
                    window.open(GITHUB_URL, '_blank', 'noopener,noreferrer');
                } else if (target === 'posts') {
                    history.push(postsUrl);
                } else if (target === 'blog') {
                    history.push(blogUrl);
                } else if (SECTIONS.includes(target)) {
                    if (atHome) {
                        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                        history.push({ pathname: homeUrl, hash: `#${target}` });
                    }
                } else if (atHome) {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    history.push(homeUrl);
                }
            },
            toggleTheme: () => setColorMode(dark ? 'light' : 'dark'),
            setTheme: (mode) => setColorMode(mode),
        };
    }, [history, pathname, homeUrl, postsUrl, blogUrl, setColorMode, dark]);
}
