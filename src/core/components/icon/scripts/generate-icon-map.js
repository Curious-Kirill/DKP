const fs = require("fs");
const path = require("path");

const base = path.join(__dirname, "../../../../../assets/icons");
const outPath = path.join(__dirname, "../map.ts");

const sizes = ["16", "20", "24"];

let output = `// AUTO-GENERATED — DO NOT EDIT
// Run: node src/core/components/icon/scripts/generate-icon-map.js
\n`;

sizes.forEach(size => {
  const dir = path.join(base, size);
  const files = fs.readdirSync(dir).filter(f => f.endsWith(".svg"));

  output += `export const icons${size} = {\n`;

  files.forEach(file => {
    const name = file.replace(".svg", "");
    output += `  "${name}": require("../../../../assets/icons/${size}/${file}").default,\n`;
  });

  output += `} as const;\n\n`;
});

fs.writeFileSync(outPath, output);
console.log("✅ map.ts generated!");