// Copies runtime files from node_modules into the site (run after npm install).
import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('js/vendor', { recursive: true });
mkdirSync('assets/fonts', { recursive: true });
copyFileSync('node_modules/gsap/dist/gsap.min.js', 'js/vendor/gsap.min.js');

const fonts = [
  ['inter', 400], ['inter', 500], ['inter', 600], ['inter', 700],
  ['fraunces', 600], ['fraunces', 700],
];
for (const [family, weight] of fonts) {
  copyFileSync(
    `node_modules/@fontsource/${family}/files/${family}-latin-${weight}-normal.woff2`,
    `assets/fonts/${family}-${weight}.woff2`,
  );
}
console.log('vendored gsap + fonts');
