import { FaExternalLinkAlt } from 'react-icons/fa';
import { translate } from '@docusaurus/Translate';
import { profile, projects } from '@site/src/data/profile';
import { Terminal } from '@site/src/components/Desktop/apps/Terminal';
import { useSiteActions } from '@site/src/components/Desktop/useSiteActions';
import { TITLES } from '@site/src/components/Desktop/labels';
import terminal from '@site/src/components/Desktop/apps/apps.module.css';
import styles from './styles.module.css';

/** The home page: plain sections that scroll inside the page window. */
export default function Home() {
    const actions = useSiteActions();

    return (
        <div className={styles.home}>
            <section id="about" className={styles.section} aria-labelledby="about-title">
                <div className={styles.head}>
                    <span className={styles.avatar} aria-hidden="true">
                        {profile.name.charAt(0)}
                    </span>
                    <div>
                        <h1 id="about-title" className={styles.name}>
                            {profile.name}
                        </h1>
                        <p className={styles.sub}>
                            @{profile.handle} · {profile.tagline}
                        </p>
                    </div>
                </div>
                {profile.about.map((text) => (
                    <p key={text}>{text}</p>
                ))}
                <p>
                    <a href={profile.github} target="_blank" rel="noreferrer">
                        {profile.github}
                    </a>
                </p>
            </section>

            <section id="projects" className={styles.section} aria-labelledby="projects-title">
                <h2 id="projects-title" className={styles.h2}>
                    {TITLES.projects}
                </h2>
                <ul className={styles.cards}>
                    {projects.map((p) => (
                        <li key={p.name} className={styles.card}>
                            <h3 className={styles.cardTitle}>{p.name}</h3>
                            <p>{p.description}</p>
                            <ul className={styles.tags}>
                                {p.tags.map((t) => (
                                    <li key={t}>{t}</li>
                                ))}
                            </ul>
                            <a href={p.href} target="_blank" rel="noreferrer" className={styles.open}>
                                {translate({ id: 'projects.open', message: 'Open' })}{' '}
                                <FaExternalLinkAlt aria-hidden="true" />
                            </a>
                        </li>
                    ))}
                </ul>
            </section>

            <section id="terminal" className={styles.section} aria-labelledby="terminal-title">
                <h2 id="terminal-title" className={styles.h2}>
                    {TITLES.terminal}
                </h2>
                <div className={styles.term}>
                    <Terminal actions={actions} dark={actions.dark} />
                </div>
            </section>
        </div>
    );
}
