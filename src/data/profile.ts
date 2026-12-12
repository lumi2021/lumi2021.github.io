import { translate } from '@docusaurus/Translate';

// Editable content for the desktop home. Replace the texts below with your own.
// English is the source language; Portuguese lives in i18n/pt/code.json.

export type Project = {
    name: string;
    description: string;
    tags: string[];
    href: string;
};

export const profile = {
    name: 'Lumi',
    handle: 'lumi2021',
    tagline: translate({ id: 'profile.tagline', message: 'Personal portfolio' }),
    github: 'https://github.com/lumi2021',
    avatar: 'https://github.com/lumi2021.png?size=512',
    about: [
        translate({
            id: 'profile.about.1',
            message:
                'This is my little corner of the internet: my projects, notes and experiments live here.',
        }),
        translate({
            id: 'profile.about.2',
            message: 'Browse the projects below, read the posts and the blog, or try the terminal.',
        }),
    ],
};

export const projects: Project[] = [
    {
        name: translate({ id: 'profile.project.SharpNES.name', message: 'SharpNES' }),
        description: translate({
            id: 'profile.project.SharpNES.desc',
            message: 'Emulator of the 6502 8-bit processor and the Nintendo Entreteniment System console components',
        }),
        tags: ['6502', '6502-Emulation', 'emulator', 'graphics', 'nintendo', 'C#'],
        href: 'https://github.com/lumi2021/SharpNES',
    },
    {
        name: translate({ id: 'profile.project.LA16.name', message: 'LA-16' }),
        description: translate({
            id: 'profile.project.LA16.desc',
            message: 'My 16 bit CPU architecture',
        }),
        tags: [],
        href: 'https://github.com/lumi2021/lumi-architecture-16',
    },
    {
        name: translate({ id: 'profile.project.Anthragon.name', message: 'Anthragon' }),
        description: translate({
            id: 'profile.project.Anthragon.desc',
            message: 'Operating system prototype built in zig',
        }),
        tags: ['low-level', 'operating-system', 'zig'],
        href: 'https://github.com/Anthragon/Distribution',
    },
];
