import { translate } from '@docusaurus/Translate';
import type { AppId } from './types';

/** Window and app titles. English is the source language; pt lives in i18n/pt/code.json. */
export const TITLES: Record<AppId, string> = {
    about: translate({ id: 'desktop.app.about', message: 'About me' }),
    projects: translate({ id: 'desktop.app.projects', message: 'Projects' }),
    terminal: translate({ id: 'desktop.app.terminal', message: 'Terminal' }),
};

/** Window control labels (minimize / maximize / restore / close), shared by every window frame. */
export const WINDOW_LABELS = {
    minimize: translate({ id: 'window.minimize', message: 'Minimize' }),
    maximize: translate({ id: 'window.maximize', message: 'Maximize' }),
    restore: translate({ id: 'window.restore', message: 'Restore' }),
    close: translate({ id: 'window.close', message: 'Close' }),
};
