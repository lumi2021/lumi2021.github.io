import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';
import styles from './desktop.module.css';

/** Wallpaper photo. If the file is missing, the SVG scenes below show through. */
export const WALLPAPER = '/img/home/wpprs/bliss.jpg';

/** Estrelas determinísticas: o HTML do servidor precisa ser idêntico ao do cliente. */
function makeStars(count: number) {
    let seed = 7;
    const rnd = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    const round = (n: number) => Math.round(n * 10) / 10;
    return Array.from({ length: count }, () => ({
        x: round(rnd() * 1600),
        y: round(rnd() * 520),
        r: round(0.5 + rnd() * 1.3),
        o: round(0.35 + rnd() * 0.65),
    }));
}

const STARS = makeStars(80);

/** Foto de fundo (bliss.jpg) sobre uma cena SVG de reserva: colinas (claro) ou noite com aurora (escuro). */
export function Wallpaper() {
    const photo = useBaseUrl(WALLPAPER);
    return (
        <>
            <svg
                className={clsx(styles.wall, styles.wallLight)}
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="skyL" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#2a62cf" />
                        <stop offset="0.45" stopColor="#5aa8f2" />
                        <stop offset="0.74" stopColor="#c4e4ff" />
                    </linearGradient>
                    <linearGradient id="hillBackL" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#a3dd55" />
                        <stop offset="1" stopColor="#5fae2a" />
                    </linearGradient>
                    <linearGradient id="hillFrontL" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#8fd03c" />
                        <stop offset="1" stopColor="#3b8a1a" />
                    </linearGradient>
                    <radialGradient id="sunL" cx="0.74" cy="0.66" r="0.45">
                        <stop offset="0" stopColor="#fff7c9" stopOpacity="0.85" />
                        <stop offset="1" stopColor="#fff7c9" stopOpacity="0" />
                    </radialGradient>
                    <filter id="blurL" x="-20%" y="-50%" width="140%" height="200%">
                        <feGaussianBlur stdDeviation="16" />
                    </filter>
                </defs>
                <rect width="1600" height="900" fill="url(#skyL)" />
                <rect width="1600" height="900" fill="url(#sunL)" />
                <g fill="#fff" filter="url(#blurL)" opacity="0.92">
                    <ellipse cx="260" cy="190" rx="230" ry="42" />
                    <ellipse cx="400" cy="230" rx="190" ry="36" />
                    <ellipse cx="930" cy="130" rx="260" ry="38" />
                    <ellipse cx="1180" cy="190" rx="210" ry="34" />
                    <ellipse cx="1430" cy="300" rx="190" ry="30" />
                    <ellipse cx="620" cy="360" rx="170" ry="26" />
                </g>
                <path
                    d="M0 620 C 260 540 520 560 760 610 C 1040 668 1320 640 1600 560 L1600 900 L0 900 Z"
                    fill="url(#hillBackL)"
                />
                <path
                    d="M0 770 C 300 650 700 640 1000 725 C 1250 790 1450 775 1600 705 L1600 900 L0 900 Z"
                    fill="url(#hillFrontL)"
                />
                <path
                    d="M0 770 C 300 650 700 640 1000 725 C 1250 790 1450 775 1600 705"
                    fill="none"
                    stroke="#d6f59a"
                    strokeOpacity="0.55"
                    strokeWidth="3"
                />
            </svg>

            <svg
                className={clsx(styles.wall, styles.wallDark)}
                viewBox="0 0 1600 900"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
            >
                <defs>
                    <linearGradient id="skyD" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#060918" />
                        <stop offset="0.55" stopColor="#12183f" />
                        <stop offset="1" stopColor="#25307a" />
                    </linearGradient>
                    <filter id="blurD" x="-30%" y="-80%" width="160%" height="260%">
                        <feGaussianBlur stdDeviation="46" />
                    </filter>
                    <filter id="glowD" x="-200%" y="-200%" width="500%" height="500%">
                        <feGaussianBlur stdDeviation="10" />
                    </filter>
                </defs>
                <rect width="1600" height="900" fill="url(#skyD)" />
                <g filter="url(#blurD)">
                    <ellipse
                        cx="520"
                        cy="330"
                        rx="540"
                        ry="80"
                        fill="#25e6c0"
                        opacity="0.38"
                        transform="rotate(-12 520 330)"
                    />
                    <ellipse
                        cx="1020"
                        cy="290"
                        rx="500"
                        ry="74"
                        fill="#8b5cf6"
                        opacity="0.34"
                        transform="rotate(9 1020 290)"
                    />
                    <ellipse cx="800" cy="420" rx="620" ry="60" fill="#38bdf8" opacity="0.22" />
                </g>
                <g fill="#fff">
                    {STARS.map((s, i) => (
                        <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
                    ))}
                </g>
                <circle cx="1300" cy="170" r="42" fill="#cfe0ff" filter="url(#glowD)" opacity="0.8" />
                <circle cx="1300" cy="170" r="32" fill="#eef3ff" />
                <path
                    d="M0 640 C 260 570 520 590 760 640 C 1040 696 1320 668 1600 590 L1600 900 L0 900 Z"
                    fill="#0f1838"
                />
                <path
                    d="M0 780 C 300 670 700 660 1000 740 C 1250 800 1450 785 1600 720 L1600 900 L0 900 Z"
                    fill="#080d22"
                />
                <path
                    d="M0 780 C 300 670 700 660 1000 740 C 1250 800 1450 785 1600 720"
                    fill="none"
                    stroke="#38e8c6"
                    strokeOpacity="0.3"
                    strokeWidth="2"
                />
            </svg>
            <div data-wallpaper="" className={styles.photo} style={{ backgroundImage: `url(${photo})` }} aria-hidden="true" />
        </>
    );
}
