#!/usr/bin/env node
/**
 * Convert a PDF into a Docusaurus MDX document.
 *
 *   npm run pdf2mdx -- <file.pdf> [outDir=posts] [--position N] [--slug /x]
 *
 * It extracts the text layer, infers structure from font size/weight/position
 * (headings, paragraphs, lists, code blocks, bold/italic) and writes
 * `<outDir>/<name>.mdx`. Scanned PDFs (no text layer) and images/vector
 * figures are not supported: they are skipped with a warning.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, extname, join } from 'node:path';

// ----------------------------------------------------- font classification
const isBold = (n) => /bold|black|heavy|semibold|demi/i.test(n);
const isItalic = (n) => /italic|oblique|-it\b|slanted/i.test(n);
const isMono = (n) => /mono|courier|consolas|code|typewriter|menlo/i.test(n);

// ----------------------------------------------------------- extraction
async function extractLines(doc) {
  const pages = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    await page.getOperatorList(); // makes fonts available in commonObjs
    const { items } = await page.getTextContent();
    const spans = [];
    for (const it of items) {
      if (!('str' in it) || it.str === '') continue;
      let name = '';
      try {
        name = page.commonObjs.get(it.fontName)?.name ?? '';
      } catch {}
      const size = Math.hypot(it.transform[2], it.transform[3]) || it.height;
      spans.push({
        text: it.str,
        x: it.transform[4],
        y: it.transform[5],
        w: it.width,
        size,
        bold: isBold(name),
        italic: isItalic(name),
        mono: isMono(name),
      });
    }
    // group into lines by baseline
    spans.sort((a, b) => b.y - a.y || a.x - b.x);
    const lines = [];
    for (const s of spans) {
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.y - s.y) < Math.max(2, s.size * 0.4)) last.spans.push(s);
      else lines.push({ y: s.y, spans: [s], page: p });
    }
    for (const l of lines) {
      l.spans.sort((a, b) => a.x - b.x);
      l.x = l.spans[0].x;
      l.size = Math.max(...l.spans.map((s) => s.size));
      l.text = l.spans.map((s) => s.text).join('').trim();
    }
    pages.push({ lines: lines.filter((l) => l.text), height: page.view[3] });
  }
  return { pages, meta: await doc.getMetadata().catch(() => null) };
}

/** Remove running headers/footers and bare page numbers. */
function stripChrome(pages) {
  const key = (l, h) => `${Math.round(l.y / 4)}|${l.text.replace(/\d+/g, '#')}`;
  const count = new Map();
  for (const pg of pages)
    for (const k of new Set(pg.lines.map((l) => key(l, pg.height)))) count.set(k, (count.get(k) ?? 0) + 1);
  const repeated = pages.length > 2 ? Math.ceil(pages.length * 0.6) : Infinity;
  for (const pg of pages) {
    pg.lines = pg.lines.filter((l) => {
      const edge = l.y < pg.height * 0.08 || l.y > pg.height * 0.92;
      if (edge && /^(page\s+)?\d+(\s*(\/|of)\s*\d+)?$/i.test(l.text)) return false;
      return !(edge && count.get(key(l, pg.height)) >= repeated);
    });
  }
}

// ---------------------------------------------------------- markdown
const escapeText = (s) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/([{}])/g, '\\$1')
    .replace(/</g, '&lt;')
    .replace(/([*_`])/g, '\\$1')
    .replace(/^(#{1,6}\s)/, '\\$1');

function inline(line) {
  // merge spans with identical style, then wrap
  const runs = [];
  let prevEnd = null;
  for (const s of line.spans) {
    const gap = prevEnd === null ? 0 : s.x - prevEnd;
    const needSpace = prevEnd !== null && gap > s.size * 0.15 && !/^\s/.test(s.text);
    const text = (needSpace ? ' ' : '') + s.text;
    const style = `${s.bold ? 'b' : ''}${s.italic ? 'i' : ''}${s.mono ? 'm' : ''}`;
    const last = runs[runs.length - 1];
    if (last && last.style === style) last.text += text;
    else runs.push({ style, text });
    prevEnd = s.x + s.w;
  }
  return runs
    .map(({ style, text }) => {
      const lead = text.match(/^\s*/)[0];
      const trail = text.match(/\s*$/)[0];
      const core = text.trim();
      if (!core) return text;
      if (style.includes('m')) return `${lead}\`${core.replace(/`/g, '')}\`${trail}`;
      let out = escapeText(core);
      if (style.includes('b') && style.includes('i')) out = `***${out}***`;
      else if (style.includes('b')) out = `**${out}**`;
      else if (style.includes('i')) out = `*${out}*`;
      return `${lead}${out}${trail}`;
    })
    .join('')
    .replace(/\*\*\s*\*\*|\*\*\*\*/g, '')
    .trim();
}

const BULLET = /^([•◦▪▫●○■□‣⁃]\s*|[\-–—*]\s+)/;
const ORDERED = /^(\d{1,3})[.)]\s+/;

function build(pages) {
  const all = pages.flatMap((p) => p.lines.map((l) => ({ ...l })));
  if (!all.length) return null;

  // body size = most common size weighted by characters
  const bySize = new Map();
  for (const l of all) {
    const k = Math.round(l.size * 2) / 2;
    bySize.set(k, (bySize.get(k) ?? 0) + l.text.length);
  }
  const body = [...bySize.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const bigSizes = [...new Set(all.map((l) => Math.round(l.size * 2) / 2))]
    .filter((s) => s >= body * 1.15)
    .sort((a, b) => b - a);
  const levelOf = (l) => {
    const s = Math.round(l.size * 2) / 2;
    const i = bigSizes.indexOf(s);
    if (i >= 0) return Math.min(i + 1, 4);
    // short, fully bold line at body size → lowest heading
    const bold = l.spans.every((x) => x.bold || !x.text.trim());
    if (bold && l.text.length < 80 && !/[.:;,]$/.test(l.text)) return Math.min(bigSizes.length + 1, 5);
    return 0;
  };
  const leftMargin = Math.min(...all.map((l) => l.x));

  const out = [];
  let para = null; // {kind:'p'|'li'|'code', lines:[], ordered?, num?}
  let prev = null;
  const flush = () => {
    if (!para) return;
    if (para.kind === 'code') {
      const x0 = Math.min(...para.raw.map((r) => r.x));
      const body = para.raw.map((r) => ' '.repeat(Math.round((r.x - x0) / (r.size * 0.6))) + r.text);
      out.push('```\n' + body.join('\n') + '\n```');
    }
    else {
      let t = para.lines.join(' ').replace(/(\w)- (?=[a-zà-ü])/g, '$1').replace(/ {2,}/g, ' ');
      if (para.kind === 'li') {
        t = `${para.ordered ? para.num + '.' : '-'} ${t}`;
        const last = out[out.length - 1];
        if (last && /^(-|\d+\.) /.test(last) && para.joinPrev) out[out.length - 1] = last + '\n' + t;
        else out.push(t);
      } else out.push(t);
    }
    para = null;
  };

  for (const l of all) {
    const newPage = prev && l.page !== prev.page;
    const gap = prev && !newPage ? prev.y - l.y : 0;
    const lead = prev ? Math.max(prev.size, l.size) : l.size;
    const bigGap = prev && !newPage && gap > lead * 1.7;
    const marker = BULLET.test(l.text) || ORDERED.test(l.text);
    const lvl = marker ? 0 : levelOf(l);
    const mono = l.spans.every((s) => s.mono || !s.text.trim());

    if (lvl) {
      flush();
      // merge consecutive heading lines of the same level (wrapped titles)
      const last = out[out.length - 1];
      const text = inline(l).replace(/^\*\*(.*)\*\*$/, '$1');
      const prefix = '#'.repeat(lvl) + ' ';
      if (prev && prev.heading === lvl && gap < l.size * 1.4 && last?.startsWith(prefix)) out[out.length - 1] = `${last} ${text}`;
      else out.push(prefix + text);
      l.heading = lvl;
    } else if (mono) {
      if (para?.kind !== 'code' || bigGap) {
        flush();
        para = { kind: 'code', raw: [] };
      }
      // keep indentation relative to the block start
      para.raw.push({ x: l.x, size: l.size, text: l.spans.map((s) => s.text).join('').trim() });
    } else {
      const t = l.text;
      const b = t.match(BULLET);
      const o = t.match(ORDERED);
      if (b || o) {
        const joinPrev = para?.kind === 'li' || (prev && !bigGap && /^(-|\d+\.) /.test(out[out.length - 1] ?? ''));
        flush();
        // strip the marker span/text
        const first = l.spans[0];
        const stripped = { ...l, spans: l.spans.map((s) => ({ ...s })) };
        stripped.spans[0].text = first.text.replace(b ? BULLET : ORDERED, '');
        if (!stripped.spans[0].text.trim() && stripped.spans.length > 1) stripped.spans.shift();
        para = { kind: 'li', lines: [inline(stripped).replace(/^([•◦▪▫●○■□‣⁃]|\d{1,3}[.)])\s*/, '')], ordered: !!o, num: o?.[1], joinPrev };
      } else if (para?.kind === 'li' && !bigGap && l.x > leftMargin) {
        para.lines.push(inline(l)); // wrapped list item
      } else {
        const indented = prev && l.x - prev.x > body * 1.2 && prev.x <= leftMargin + 1;
        if (!para || para.kind !== 'p' || bigGap || indented) {
          flush();
          para = { kind: 'p', lines: [] };
        }
        para.lines.push(inline(l));
      }
    }
    prev = l;
  }
  flush();
  return out;
}

// ----------------------------------------------------------- convert
export async function convertPdf(input, outDir = 'posts', { position, slug, quiet } = {}) {
  // Loaded lazily so projects without PDFs never need pdfjs-dist.
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(readFileSync(input));
const doc = await pdfjs.getDocument({ data, useSystemFonts: true, verbosity: 0 }).promise;
const { pages, meta } = await extractLines(doc);
stripChrome(pages);
const blocks = build(pages);
if (!blocks) {
  throw new Error(`${input}: no text layer found (scanned PDF?). OCR it first, e.g. with ocrmypdf.`);
}

let title = meta?.info?.Title?.trim();
const firstH1 = /^# /.test(blocks[0]) ? 0 : -1;
if (firstH1 >= 0) {
  title = blocks[firstH1].slice(2).trim();
  blocks.splice(firstH1, 1); // becomes the page title
  // the title took H1, so shift the remaining headings down one level
  // (only needed when other top-level headings exist)
  if (blocks.some((b) => /^# /.test(b)))
    for (let i = 0; i < blocks.length; i++)
      blocks[i] = blocks[i].replace(/^(#{1,5}) /, (_, h) => h + '# ');
}
title ||= basename(input, extname(input));

const fm = ['---', `title: ${JSON.stringify(title.replace(/\\([*_`{}])/g, '$1'))}`];
if (position) fm.push(`sidebar_position: ${Number(position)}`);
if (slug) fm.push(`slug: ${slug}`);
fm.push('---', '');

const name = basename(input, extname(input)).replace(/[^\w.-]+/g, '-').toLowerCase();
mkdirSync(outDir, { recursive: true });
const dest = join(outDir, `${name}.mdx`);
writeFileSync(dest, fm.join('\n') + '# ' + title + '\n\n' + blocks.join('\n\n') + '\n');
  if (!quiet) console.log(`wrote ${dest} (${doc.numPages} pages, ${blocks.length} blocks)`);
  return dest;
}

/** Convert every `*.pdf` under `dir` to a sibling `.mdx`, unless that .mdx is newer than the PDF. */
export async function convertAll(dir) {
  const { readdirSync, statSync, existsSync } = await import('node:fs');
  const { dirname } = await import('node:path');
  const walk = (d) =>
    readdirSync(d, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(d, e.name)) : e.name.toLowerCase().endsWith('.pdf') ? [join(d, e.name)] : [],
    );
  if (!existsSync(dir)) return [];
  const done = [];
  for (const pdf of walk(dir)) {
    const mdx = join(dirname(pdf), basename(pdf, extname(pdf)).replace(/[^\w.-]+/g, '-').toLowerCase() + '.mdx');
    if (existsSync(mdx) && statSync(mdx).mtimeMs >= statSync(pdf).mtimeMs) continue;
    done.push(await convertPdf(pdf, dirname(pdf), { quiet: true }));
  }
  return done;
}

import { fileURLToPath } from 'node:url';
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (name) => {
    const i = args.indexOf(`--${name}`);
    return i < 0 ? undefined : args.splice(i, 2)[1];
  };
  const position = opt('position');
  const slug = opt('slug');
  if (args[0] === '--all') {
    for (const f of await convertAll(args[1] ?? 'posts')) console.log(`[pdf2mdx] ${f}`);
    process.exit(0);
  }
  const [input, outDir = 'posts'] = args;
  if (!input) {
    console.error('usage: pdf2mdx <file.pdf> [outDir] [--position N] [--slug /x] | --all <dir>');
    process.exit(1);
  }
  try {
    await convertPdf(input, outDir, { position, slug });
    console.warn('note: images and vector figures are not extracted.');
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
