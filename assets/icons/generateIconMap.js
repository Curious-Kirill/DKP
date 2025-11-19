// generateIconMap.ts
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// -------------------------
// Helpers
// -------------------------
const toKebab = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();

const sizes = ['16', '20', '24'];

// -------------------------
// Scan components
// -------------------------
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = __dirname;
const iconMap = {};

for (const size of sizes) {
  const dir = path.join(rootDir, size);
  if (!fs.existsSync(dir)) continue;

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

  for (const file of files) {
    const component = file.replace('.tsx', '');        // ChevronDown16
    const base = component.replace(size, '');          // ChevronDown

    const kebab = toKebab(base);                      // chevron-down

    if (!iconMap[kebab]) iconMap[kebab] = {};
    iconMap[kebab][size] = component;
  }
}

// -------------------------
// Generate types
// -------------------------
const iconNames = Object.keys(iconMap).sort();
const iconSizes = sizes;

const typesContent = `
// AUTO-GENERATED — DO NOT EDIT MANUALLY
export type IconName =
${iconNames.map(n => `  | '${n}'`).join('\n')};

export type IconSize =
${iconSizes.map(s => `  | ${s}`).join('\n')};
`;

fs.writeFileSync(path.join(rootDir, 'types.ts'), typesContent);

// -------------------------
// Generate iconMap
// -------------------------
const iconMapContent = `
// AUTO-GENERATED — DO NOT EDIT MANUALLY
import * as Icons from './index';

export const iconMap = {
${iconNames
  .map(
    name => `  '${name}': {
${Object.entries(iconMap[name])
  .map(([size, comp]) => `    ${size}: Icons.${comp},`)
  .join('\n')}
  },`
  )
  .join('\n')}
};
`;

fs.writeFileSync(path.join(rootDir, 'iconMap.ts'), iconMapContent);

// -------------------------
// Generate Icon.tsx
// -------------------------
const iconTsx = `
// AUTO-GENERATED — DO NOT EDIT MANUALLY
import React from 'react';
import { iconMap } from './iconMap';
import { IconName, IconSize } from './types';

export const Icon = ({
  name,
  size = 24,
  color = '#000',
}: {
  name: IconName;
  size?: IconSize;
  color?: string;
}) => {
  const entry =
    iconMap[name][size] ||
    iconMap[name]['24'] ||
    iconMap[name]['20'] ||
    iconMap[name]['16'];

  if (!entry) return null;

  const Component = entry;
  return <Component color={color} />;
};
`;

fs.writeFileSync(path.join(rootDir, 'Icon.tsx'), iconTsx);

console.log('✔ iconMap, types, Icon.tsx generated successfully');
