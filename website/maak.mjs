// Maakt de bestanden voor de repository summer_body: node website/maak.mjs <doelmap>. Eerst npm run build, want de iPhone-versie gaat mee.
import { build } from 'esbuild';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const doel = process.argv[2];
if (!doel) throw new Error('Geef de map van de website mee.');
if (!existsSync('dist/index.html')) throw new Error('Doe eerst npm run build.');
const basis = { bundle: true, jsx: 'automatic', define: { 'import.meta.env.MODE': '"website"', 'process.env.NODE_ENV': '"production"', __BUILD__: '0', __STORE__: 'false' } };
const los = 'node_modules/.website.cjs';
await build({ ...basis, entryPoints: ['website/pagina.tsx'], platform: 'node', format: 'cjs', outfile: los });
const { maak } = (await import(pathToFileURL(los))).default;
const { version } = JSON.parse(readFileSync('package.json', 'utf8'));
mkdirSync(`${doel}/en`, { recursive: true });
for (const taal of ['nl', 'en']) {
  const datum = new Date().toLocaleDateString(taal === 'nl' ? 'nl-BE' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  for (const blad of ['index', 'privacy', 'voorwaarden']) writeFileSync(`${doel}/${taal === 'en' ? 'en/' : ''}${blad}.html`, maak(taal, blad, version, datum));
}
await build({ ...basis, entryPoints: ['website/klant.tsx'], minify: true, target: 'es2022', format: 'esm', outfile: `${doel}/pagina.js` });
await build({ entryPoints: ['website/stijl.css'], minify: true, bundle: true, external: ['*.woff2'], outfile: `${doel}/stijl.css` });
for (const bestand of readdirSync('website/beeld')) copyFileSync(`website/beeld/${bestand}`, `${doel}/${bestand}`);
copyFileSync('public/favicon.svg', `${doel}/logo.svg`);
for (const [naam, soort] of [['anybody', 'wdth'], ['instrument-sans', 'wght']]) {
  copyFileSync(`node_modules/@fontsource-variable/${naam}/files/${naam}-latin-${soort}-normal.woff2`, `${doel}/${naam}.woff2`);
  copyFileSync(`node_modules/@fontsource-variable/${naam}/LICENSE`, `${doel}/${naam}-licentie.txt`);
}
rmSync(`${doel}/app`, { recursive: true, force: true });
cpSync('dist', `${doel}/app`, { recursive: true });
// GitHub Pages toont 404.html voor elk onbekend adres. Voor schermen in de app is dat de app zelf, al de rest gaat naar het begin.
const naarBegin = "<script>if (!location.pathname.startsWith('/summer_body/app/')) location.replace('/summer_body/');</script>";
writeFileSync(`${doel}/404.html`, readFileSync('dist/index.html', 'utf8').replace('<head>', `<head>${naarBegin}`));
writeFileSync(`${doel}/README.md`, readFileSync('website/README-website.md'));
writeFileSync(`${doel}/.nojekyll`, '');
rmSync(los);
