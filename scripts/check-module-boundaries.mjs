import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, relative, sep } from 'node:path';

const source = resolve(process.cwd(), 'src');
const modules = resolve(source, 'modules');
const errors = [];
const files = [];

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full);
  }
}

walk(source);
for (const file of files) {
  const content = readFileSync(file, 'utf8');
  const current = relative(modules, file).split(sep)[0];
  const moduleFile = file.startsWith(`${modules}${sep}`);
  for (const [, target] of content.matchAll(/(?:import|export)\s+(?:[^;'"]+?\s+from\s+)?['"]([^'"]+)['"]/g)) {
    if (/^@\/modules\/[^/]+\//.test(target)) {
      errors.push(`${relative(source, file)}: private module import: ${target}`);
    }
    if (moduleFile && target.startsWith('.')) {
      const absolute = resolve(dirname(file), target);
      if (absolute.startsWith(`${modules}${sep}`) && relative(modules, absolute).split(sep)[0] !== current) {
        errors.push(`${relative(source, file)}: relative import into another module: ${target}`);
      }
    }
  }
}
if (errors.length) {
  process.stderr.write(`${errors.join('\n')}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write('Module boundaries: OK\n');
}
