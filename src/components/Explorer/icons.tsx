/** Explorer-style folder and document icons (16px grid, drawn to read well small). */
export const FOLDER_SVG =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><defs><linearGradient id='b' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f9dc86'/><stop offset='1' stop-color='#e8a93c'/></linearGradient></defs><path d='M1.5 3.5a1 1 0 0 1 1-1h3.6l1.4 1.5h6a1 1 0 0 1 1 1v7.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z' fill='#d49a2c'/><path d='M1.5 6a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v6.5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z' fill='url(#b)' stroke='#c58a22' stroke-width='.6'/></svg>";

export const FILE_SVG =
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M3.5 1.5h6l3.5 3.5v9a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5v-12a.5.5 0 0 1 .5-.5z' fill='#fff' stroke='#8a9bb5' stroke-width='.8'/><path d='M9.5 1.5V5H13' fill='#dbe6f5' stroke='#8a9bb5' stroke-width='.8'/><path d='M5 7.5h6M5 9.5h6M5 11.5h4' stroke='#5b8bd0' stroke-width='.9' stroke-linecap='round'/></svg>";

const uri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

export function FolderIcon({ size = 16 }: { size?: number }) {
    return <img src={uri(FOLDER_SVG)} width={size} height={size} alt="" draggable={false} />;
}

export function FileIcon({ size = 16 }: { size?: number }) {
    return <img src={uri(FILE_SVG)} width={size} height={size} alt="" draggable={false} />;
}
