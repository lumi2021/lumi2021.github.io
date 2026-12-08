import { translate } from '@docusaurus/Translate';
import type { NavTarget } from './types';

/** Names of the places in the navigation. English is the source language; pt lives in i18n/pt/code.json. */
export const TITLES: Record<NavTarget, string> = {
    home: translate({ id: 'desktop.app.home', message: 'Home' }),
    about: translate({ id: 'desktop.app.about', message: 'About me' }),
    projects: translate({ id: 'desktop.app.projects', message: 'Projects' }),
    terminal: translate({ id: 'desktop.app.terminal', message: 'Terminal' }),
    posts: 'Posts',
    blog: 'Blog',
    github: 'GitHub',
};

/** Window control labels (minimize / maximize / restore / close). */
export const WINDOW_LABELS = {
    minimize: translate({ id: 'window.minimize', message: 'Minimize' }),
    maximize: translate({ id: 'window.maximize', message: 'Maximize' }),
    restore: translate({ id: 'window.restore', message: 'Restore' }),
    close: translate({ id: 'window.close', message: 'Close' }),
};
