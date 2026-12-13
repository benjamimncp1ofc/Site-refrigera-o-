// Restaura as imagens (PNG) e fontes (woff2) originais a partir do base64
// embutido no site. Uso: node scripts/restaurar-assets.js
// Depois, use source/index-com-assets-separados.html como index.html se quiser
// a versao com arquivos separados (sem imagens embutidas).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const images = {
  heroPhoto: 'hero.png', instalacao: 'instalacao.png', manutencao: 'manutencao.png',
  comercial: 'comercial.png', camara: 'camara-fria.png', pecas: 'pecas.png',
  assistencia: 'assistencia.png', equipe: 'equipe.png', logo: 'logo-edufrio.png'
};
const values = {};
const dir = path.join(root, 'assets/js/resources');
for (const file of fs.readdirSync(dir).sort()) {
  const code = fs.readFileSync(path.join(dir, file), 'utf8');
  const m = code.match(/window\.__resources\.(\w+)\s*(\+?=)\s*"([^"]*)";/);
  if (!m) continue;
  values[m[1]] = (m[2] === '+=' ? values[m[1]] || '' : '') + m[3];
}
let count = 0;
for (const [key, name] of Object.entries(images)) {
  const b64 = (values[key] || '').split(',')[1];
  if (!b64) { console.log('faltando:', key); continue; }
  fs.writeFileSync(path.join(root, 'assets/images', name), Buffer.from(b64, 'base64'));
  console.log('restaurado: assets/images/' + name); count++;
}
// Fontes: estao embutidas no index.html, na ordem dos @font-face.
// Os nomes originais estao em source/manifest-inventario.json.
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const fontUris = [...new Set([...index.matchAll(/url\("data:font\/woff2;base64,([^"]+)"\)/g)].map(m => m[1]))];
fontUris.forEach((b64, i) => {
  const name = 'fonte-' + (i + 1) + '.woff2';
  fs.writeFileSync(path.join(root, 'assets/fonts', name), Buffer.from(b64, 'base64'));
  console.log('restaurado: assets/fonts/' + name); count++;
});
console.log(count + ' arquivos restaurados.');
