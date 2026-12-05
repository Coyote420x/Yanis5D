import fs from 'node:fs';
import path from 'node:path';

const MARCAS_DIR = path.resolve('imagenes', 'Marcas');
const OUT_FILE = path.resolve('js', 'data', 'marcas-manifest.json');
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

function formatProductName(filename) {
  const base = path.basename(filename, path.extname(filename));
  return base
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/(^|\s)\S/g, (ch) => ch.toUpperCase());
}

const entries = [];
if (fs.existsSync(MARCAS_DIR)) {
  const folders = fs.readdirSync(MARCAS_DIR, { withFileTypes: true });
  for (const dir of folders) {
    if (!dir.isDirectory()) continue;
    // Excluir explícitamente la carpeta "sin fondo"
    if (dir.name.trim().toLowerCase() === 'sin fondo') continue;

    const brandFolderPath = path.join(MARCAS_DIR, dir.name);
    const files = fs.readdirSync(brandFolderPath, { withFileTypes: true });
    for (const file of files) {
      if (!file.isFile()) continue;
      const ext = path.extname(file.name).toLowerCase();
      if (!IMAGE_EXTS.has(ext)) continue;

      const relImage = `imagenes/Marcas/${dir.name}/${file.name}`;
      entries.push({
        brand: dir.name === 'YANBAL' ? 'Yanbal' : dir.name,
        name: formatProductName(file.name),
        image: relImage,
      });
    }
  }
}

fs.writeFileSync(OUT_FILE, JSON.stringify(entries, null, 2), 'utf8');
console.log(`Manifest actualizado: ${entries.length} imágenes encontradas en imagenes/Marcas/ (excluyendo sin fondo).`);
