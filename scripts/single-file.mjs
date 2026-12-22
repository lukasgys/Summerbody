// Voegt de gebouwde CSS en JavaScript samen tot één HTML-bestand dat je kunt dubbelklikken.
import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';

const dir = 'dist-single';
const assets = readdirSync(`${dir}/assets`);
const load = (ext) => assets.filter((f) => f.endsWith(ext)).map((f) => readFileSync(`${dir}/assets/${f}`, 'utf8')).join('\n');
const icon = readFileSync('public/favicon.svg').toString('base64');

const css = load('.css');
const js = load('.js').replaceAll('</script', '<\\/script');
const html = readFileSync(`${dir}/index.html`, 'utf8')
  .replace(/<script type="module"[^>]*><\/script>\s*/g, '')
  .replace(/<link rel="(stylesheet|icon|apple-touch-icon|modulepreload)"[^>]*>\s*/g, '')
  .replace('</head>', () => `<link rel="icon" href="data:image/svg+xml;base64,${icon}" />\n<style>${css}</style>\n</head>`)
  .replace('</body>', () => `<script type="module">${js}</script>\n</body>`);

rmSync(dir, { recursive: true });
writeFileSync('summerbody.html', html);
console.log(`summerbody.html: ${Math.round(html.length / 1024)} kB`);
