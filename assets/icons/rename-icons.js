const fs = require('fs');
const path = require('path');

const folders = ['16', '20', '24'];

folders.forEach(size => {
  const dir = path.join(__dirname, size);

  if (!fs.existsSync(dir)) {
    console.log(`Папка ${dir} отсутствует, пропускаю`);
    return;
  }

  const files = fs.readdirSync(dir);

  files.forEach(file => {
    if (!file.startsWith(`icon.${size}.`)) return;

    const newName = file.replace(`icon.${size}.`, '');
    const oldPath = path.join(dir, file);
    const newPath = path.join(dir, newName);

    fs.renameSync(oldPath, newPath);

    console.log(`${file} → ${newName}`);
  });
});
