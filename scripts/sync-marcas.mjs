import fs from 'node:fs';
import path from 'node:path';

const MARCAS_DIR = path.resolve('imagenes', 'Marcas');
const OUT_FILE = path.resolve('js', 'data', 'marcas-manifest.json');
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);

function normalizeBrandName(folderName) {
  const map = {
    YANBAL: 'Yanbal',
    Esika: 'Ésika',
  };
  return map[folderName] || folderName;
}

function formatProductName(filename) {
  const base = path.basename(filename, path.extname(filename));
  return base
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/(^|\s)\S/g, (ch) => ch.toUpperCase());
}

const counts = {};
const items = [];

if (fs.existsSync(MARCAS_DIR)) {
  const folders = fs.readdirSync(MARCAS_DIR, { withFileTypes: true });
  for (const dir of folders) {
    if (!dir.isDirectory()) continue;
    if (dir.name.trim().toLowerCase() === 'sin fondo') continue;

    const brand = normalizeBrandName(dir.name);
    const brandFolderPath = path.join(MARCAS_DIR, dir.name);
    const files = fs.readdirSync(brandFolderPath, { withFileTypes: true });

    let brandCount = 0;
    for (const file of files) {
      if (!file.isFile()) continue;
      const ext = path.extname(file.name).toLowerCase();
      if (!IMAGE_EXTS.has(ext)) continue;

      brandCount += 1;
      items.push({
        brand,
        name: formatProductName(file.name),
        image: `imagenes/Marcas/${dir.name}/${file.name}`,
      });
    }
    counts[brand] = brandCount;
  }
}

fs.writeFileSync(OUT_FILE, JSON.stringify({ counts, items }, null, 2), 'utf8');
console.log(`Manifest actualizado: ${items.length} imágenes en`, counts);
