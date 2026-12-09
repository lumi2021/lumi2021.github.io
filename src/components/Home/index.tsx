import { FaChevronDown, FaExternalLinkAlt } from 'react-icons/fa';
import { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { profile, projects } from '@site/src/data/profile';
import { Terminal } from '@site/src/components/Desktop/apps/Terminal';
import { useSiteActions } from '@site/src/components/Desktop/useSiteActions';
import { TITLES } from '@site/src/components/Desktop/labels';
import { GlassBackdrop } from '@site/src/components/Desktop/GlassBackdrop';
import { HomeWindow } from './HomeWindow';
import styles from './styles.module.css';

/** The first screen is just the wallpaper; the windows come below it. */
export default function Home() {
    const actions = useSiteActions();
    const banner = useBaseUrl('/img/logo.svg');

    return (
        <div className={styles.home}>
            <div className={styles.hero}>
                <img className={styles.banner} src={banner} alt={profile.name} draggable={false} />
                <button
                    type="button"
                    className={styles.cue}
                    aria-label={translate({ id: 'home.scroll', message: 'Scroll to About me' })}
                    onClick={() => actions.go('about')}
                >
                    <GlassBackdrop radius={20} tint="rgba(255,255,255,0.22)" optics={{ refraction: 12, bezel: 0.8, blur: 1 }} />
                    <FaChevronDown aria-hidden="true" />
                </button>
            </div>

            <div className={styles.windows}>
                <HomeWindow id="about" title={TITLES.about} logo className={styles.wide}>
                    <div className={styles.about}>
                        <div className={styles.head}>
                            <span className={styles.avatar} aria-hidden="true">
                                {profile.name.charAt(0)}
                            </span>
                            <div>
                                <h1 className={styles.name}>{profile.name}</h1>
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
                    </div>
                </HomeWindow>

                <div id="projects" className={styles.cards} aria-label={TITLES.projects}>
                    {projects.map((p) => (
                        <HomeWindow key={p.name} title={p.name} className={styles.card}>
                            <div className={styles.cardBody}>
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
                            </div>
                        </HomeWindow>
                    ))}
                </div>

                <HomeWindow id="terminal" title={TITLES.terminal} className={styles.wide}>
                    <div className={styles.term}>
                        <Terminal actions={actions} dark={actions.dark} />
                    </div>
                </HomeWindow>
            </div>
        </div>
    );
}
