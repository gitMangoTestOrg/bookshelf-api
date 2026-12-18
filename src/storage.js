import fs from 'node:fs';
import path from 'node:path';

// A JSON file holding the whole data set. A missing file is empty data. save writes a temp file
// and renames it over the target, so a crash never leaves half a file.
export function createFileStorage(file) {
  return {
    load() {
      if (!fs.existsSync(file)) return { books: [], authors: [] };
      try {
        return JSON.parse(fs.readFileSync(file, 'utf8'));
      } catch (err) {
        throw new Error(`${file} holds corrupt JSON and cannot be loaded: ${err.message}`);
      }
    },
    save(data) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      const tmp = `${file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
      fs.renameSync(tmp, file);
    },
  };
}
