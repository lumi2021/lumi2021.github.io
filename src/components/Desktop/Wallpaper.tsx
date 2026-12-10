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

export function Wallpaper() {
    const photo = useBaseUrl(WALLPAPER);
    return (
        <div data-wallpaper="" className={styles.photo} style={{ backgroundImage: `url(${photo})` }} aria-hidden="true" />
    );
}
