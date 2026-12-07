import { profile } from '@site/src/data/profile';
import styles from './apps.module.css';

export function About() {
    return (
        <div className={styles.about}>
            <div className={styles.aboutHead}>
                <span className={styles.bigAvatar}>{profile.name.charAt(0)}</span>
                <div>
                    <h2 className={styles.aboutName}>{profile.name}</h2>
                    <p className={styles.aboutSub}>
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
    );
}
