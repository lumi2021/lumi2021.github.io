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

// TODO: replace with your real projects.
export const projects: Project[] = [
    {
        name: translate({ id: 'profile.project.1.name', message: 'Sample project 1' }),
        description: translate({
            id: 'profile.project.1.desc',
            message: 'Describe here what the project does and why it exists.',
        }),
        tags: ['TypeScript', 'Web'],
        href: 'https://github.com/lumi2021',
    },
    {
        name: translate({ id: 'profile.project.2.name', message: 'Sample project 2' }),
        description: translate({
            id: 'profile.project.2.desc',
            message: 'Another short description, one or two lines long.',
        }),
        tags: ['C#', '.NET'],
        href: 'https://github.com/lumi2021',
    },
    {
        name: translate({ id: 'profile.project.3.name', message: 'Sample project 3' }),
        description: translate({
            id: 'profile.project.3.desc',
            message: 'One more project to fill the folder.',
        }),
        tags: ['Zig', 'Embedded'],
        href: 'https://github.com/lumi2021',
    },
];
