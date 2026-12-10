# Website

This website is built using [Docusaurus](https://docusaurus.io/), a modern static website generator.

## Installation

```bash
npm install
```

**Note**: feel free to use the package manager of your choice.

## Local Development

```bash
npm run start
```

This command starts a local development server and opens up a browser window. Most changes are reflected live without having to restart the server.

The dev server serves **one locale at a time**, so the language button only works for the locale being served:

| Command | Serves |
| --- | --- |
| `npm run start` | English at `http://localhost:3000/` |
| `npm run start:pt` | Portuguese at `http://localhost:3000/pt/` |
| `npm run start:all` | Production build of every locale, with a working language switch (no live reload) |

Clicking "PT" under plain `npm run start` leads to a "Page Not Found" for that reason; use one of the other commands to test translations.

## Build

```bash
npm run build
```

This command generates static content into the `build` directory and can be served using any static contents hosting service.

## Deployment

Using SSH:

```bash
USE_SSH=true npm run deploy
```

Not using SSH:

```bash
GIT_USER=<Your GitHub username> npm run deploy
```

If you are using GitHub Pages for hosting, this command is a convenient way to build the website and push to the `gh-pages` branch.

## Importing PDFs

**Automatic:** drop a `.pdf` anywhere under `posts/`. On `npm start` / `npm run build`, `docusaurus.config.ts` converts it to a sibling `.mdx` (skipped when the `.mdx` is newer than the PDF, so hand edits are kept; delete the `.mdx` to regenerate). New PDFs added while `npm start` is running need a restart.

**Manual:** convert a PDF with a text layer into an MDX post:

```bash
npm run pdf2mdx -- path/to/file.pdf posts --position 3
```

Headings, paragraphs, lists, code blocks and bold/italic are inferred from font size, weight and layout. Running headers/footers and page numbers are dropped. Images, vector figures, tables, equations and multi-column layouts are not extracted, so review the generated `.mdx` before publishing. Scanned PDFs need OCR first (e.g. `ocrmypdf`).
