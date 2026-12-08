import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

import {execFileSync} from 'node:child_process';
import path from 'node:path';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
    title: 'Lumi\'s Portifolio',
    tagline: 'lumi2021\'s cool portifolio',
    favicon: 'img/favicon.ico',

    future: {
        v4: true,
    },

    url: 'https://lumi2021.github.io',
    baseUrl: '/',

    organizationName: 'lumi2021',
    projectName: 'lumi2021.github.io',

    onBrokenLinks: 'throw',

    i18n: {
        defaultLocale: 'en',
        locales: [ 'en', 'pt' ],
        localeConfigs: {
            en: { label: 'English', htmlLang: 'en-US' },
            pt: { label: 'Português', htmlLang: 'pt-BR' },
        },
    },

    presets: [
        [
            'classic',
            {
                docs: {
                    path: 'posts',
                    routeBasePath: 'posts',
                    sidebarPath: './sidebars.ts',
                    editUrl: 'https://github.com/lumi2021/lumi2021.github.io/tree/main/',
                },

                blog: {
                    showReadingTime: true,
                    feedOptions: {
                        type: ['rss', 'atom'],
                        xslt: true,
                    },

                    editUrl: 'https://github.com/lumi2021/lumi2021.github.io/tree/main/',
                    onInlineTags: 'warn',
                    onInlineAuthors: 'warn',
                    onUntruncatedBlogPosts: 'warn',
                },

                theme: {
                    customCss: './src/css/custom.css',
                },
            } satisfies Preset.Options,
        ],
    ],

    themeConfig: {
        image: 'img/docusaurus-social-card.jpg',

        colorMode: {
            respectPrefersColorScheme: true,
        },

        footer: {
            style: 'dark',
            links: [
                // {
                //   title: 'Docs',
                //   items: [
                //     {
                //       label: 'Tutorial',
                //       to: '/docs/intro',
                //     },
                //   ],
                // },
                // {
                //   title: 'Community',
                //   items: [
                //     {
                //       label: 'Stack Overflow',
                //       href: 'https://stackoverflow.com/questions/tagged/docusaurus',
                //     },
                //     {
                //       label: 'Discord',
                //       href: 'https://discordapp.com/invite/docusaurus',
                //     },
                //     {
                //       label: 'X',
                //       href: 'https://x.com/docusaurus',
                //     },
                //   ],
                // },
                // {
                //   title: 'More',
                //   items: [
                //     {
                //       label: 'Blog',
                //       to: '/blog',
                //     },
                //     {
                //       label: 'GitHub',
                //       href: 'https://github.com/facebook/docusaurus',
                //     },
                //   ],
                // },
            ],
            copyright: `Copyright © ${new Date().getFullYear()} lumi2021. Built with Docusaurus.`,
        },

        prism: {
            theme: prismThemes.github,
            darkTheme: prismThemes.dracula,
        },

    } satisfies Preset.ThemeConfig,
};

// Every PDF under posts/ becomes a sibling .mdx (re-generated when the PDF is
// newer). Delete the .mdx to force a rebuild; edit it and it will be kept.
export default async function createConfig(): Promise<Config> {
    // Run as a child process: the script is native ESM, the config is transpiled to CJS.
    // A failed conversion must never break the site build, so it only warns.
    try {
        execFileSync(process.execPath, [path.join(__dirname, 'scripts/pdf-to-mdx.mjs'), '--all', 'posts'], {
            stdio: ['ignore', 'inherit', 'pipe'],
        });
    } catch (e) {
        console.warn(`[pdf2mdx] skipped: ${(String((e as {stderr?: Buffer}).stderr ?? e).match(/^.*Error.*$/m)?.[0] ?? 'unknown error').trim() + ' (run `npm install`?)'}`);
    }
    return config;
}
