// Builds two single-file versions into dist/:
//   little-english-test-lab.html  — full standalone page (open in any browser / host anywhere)
//   artifact.html                 — page body for publishing as a claude.ai Artifact
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const css = read('src/styles.css');
const js = ['src/art.js', 'src/content.js', 'src/app.js'].map(f => `<script>\n${read(f).replace(/<\/script/gi, '<\\/script')}\n</script>`).join('\n');
const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Mali:wght@400;600;700&family=Sarabun:wght@400;600&display=swap">';
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
const standalone = `<!doctype html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="English Test Lab">
<meta name="theme-color" content="#2459D6">
<title>Little English Test Lab</title>
${fonts}
<style>
${css}
</style>
</head>
<body>
<div id="app"></div>
${js}
</body>
</html>
`;
const artifact = `<title>Little English Test Lab</title>
<meta name="claude:viewport-fit-sides" content="cover">
${fonts}
<style>
${css}
</style>
<div id="app"></div>
${js}
`;
fs.writeFileSync(path.join(ROOT, 'dist/little-english-test-lab.html'), standalone);
fs.writeFileSync(path.join(ROOT, 'dist/artifact.html'), artifact);
console.log('built dist/little-english-test-lab.html', (standalone.length / 1024).toFixed(0) + ' KB', '· dist/artifact.html', (artifact.length / 1024).toFixed(0) + ' KB');
