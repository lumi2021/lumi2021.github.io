import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { translate } from '@docusaurus/Translate';
import { profile, projects } from '@site/src/data/profile';
import type { AppId, AppProps, LinkId } from '../types';
import styles from './apps.module.css';

interface Line {
    id: number;
    text: string;
    cmd?: boolean;
}

const PROMPT = `${profile.handle}@portfolio:~$`;
const APPS: AppId[] = ['about', 'projects', 'terminal'];
const LINKS: LinkId[] = ['posts', 'blog', 'github'];

const helpRow = (cmd: string, desc: string) => `  ${cmd.padEnd(20)}${desc}`;

const HELP = [
    translate({ id: 'terminal.help.title', message: 'Available commands:' }),
    helpRow('help', translate({ id: 'terminal.help.help', message: 'shows this help' })),
    helpRow('about', translate({ id: 'terminal.help.about', message: 'who I am' })),
    helpRow('ls', translate({ id: 'terminal.help.ls', message: 'lists the projects' })),
    helpRow(
        'open <name>',
        translate({
            id: 'terminal.help.open',
            message: 'opens about, projects, terminal, posts, blog or github',
        }),
    ),
    helpRow('theme <light|dark>', translate({ id: 'terminal.help.theme', message: 'switches the theme' })),
    helpRow('clear', translate({ id: 'terminal.help.clear', message: 'clears the screen' })),
    helpRow('exit', translate({ id: 'terminal.help.exit', message: 'closes the terminal' })),
];

export function Terminal({ actions, onExit }: AppProps) {
    const idRef = useRef(0);
    const make = (text: string, cmd = false): Line => ({ id: idRef.current++, text, cmd });

    const [lines, setLines] = useState<Line[]>(() => [
        make(`${profile.name} — ${profile.tagline}`),
        make(translate({ id: 'terminal.intro', message: 'Type "help" to see the commands.' })),
    ]);
    const [value, setValue] = useState('');
    const history = useRef<string[]>([]);
    const cursor = useRef(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    useEffect(() => {
        const el = endRef.current;
        if (el?.parentElement) el.parentElement.scrollTop = el.parentElement.scrollHeight;
    }, [lines]);

    function run(raw: string): string[] | 'clear' {
        const [cmd = '', ...rest] = raw.trim().split(/\s+/);
        const arg = rest.join(' ').toLowerCase();

        switch (cmd.toLowerCase()) {
            case '':
                return [];
            case 'help':
                return HELP;
            case 'about':
                return profile.about;
            case 'ls':
                return projects.map((p) => `${p.name}/  — ${p.description}`);
            case 'clear':
                return 'clear';
            case 'exit':
                onExit();
                return [];
            case 'open': {
                const opening = translate({ id: 'terminal.opening', message: 'opening {name}…' }, { name: arg });
                if ((APPS as string[]).includes(arg)) {
                    actions.openApp(arg as AppId);
                    return [opening];
                }
                if ((LINKS as string[]).includes(arg)) {
                    actions.go(arg as LinkId);
                    return [opening];
                }
                return [
                    translate(
                        { id: 'terminal.openNotFound', message: 'open: "{name}" not found' },
                        { name: arg || '?' },
                    ),
                ];
            }
            case 'theme':
                if (arg === 'light' || arg === 'dark') {
                    actions.setTheme(arg);
                    return [translate({ id: 'terminal.themeApplied', message: '{mode} theme applied' }, { mode: arg })];
                }
                return [translate({ id: 'terminal.themeUsage', message: 'usage: theme <light|dark>' })];
            default:
                return [translate({ id: 'terminal.notFound', message: '{cmd}: command not found' }, { cmd })];
        }
    }

    function submit() {
        const input = value;
        const out = run(input);
        if (input.trim()) history.current.push(input);
        cursor.current = history.current.length;
        setValue('');

        if (out === 'clear') {
            setLines([]);
            return;
        }
        setLines((prev) => [...prev, make(`${PROMPT} ${input}`, true), ...out.map((t) => make(t))]);
    }

    function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
        if (e.key === 'Enter') {
            e.preventDefault();
            submit();
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const h = history.current;
            cursor.current = Math.min(
                Math.max(cursor.current + (e.key === 'ArrowUp' ? -1 : 1), 0),
                h.length,
            );
            setValue(h[cursor.current] ?? '');
        } else if (e.key === 'l' && e.ctrlKey) {
            e.preventDefault();
            setLines([]);
        }
    }

    return (
        <div className={styles.term} onClick={() => inputRef.current?.focus()}>
            {lines.map((l) => (
                <div key={l.id} className={l.cmd ? styles.termCmd : styles.termLine}>
                    {l.text}
                </div>
            ))}
            <label className={styles.termPrompt}>
                <span>{PROMPT}&nbsp;</span>
                <input
                    ref={inputRef}
                    className={styles.termInput}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={onKeyDown}
                    spellCheck={false}
                    autoCapitalize="off"
                    autoComplete="off"
                    aria-label="Terminal"
                />
            </label>
            <div ref={endRef} />
        </div>
    );
}
