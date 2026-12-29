// Run after Rollup. Include the entire locked runtime tree, even tree-shaken modules.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { strict as assert } from 'node:assert';

const read = (path) => readFileSync(path, 'utf8');
const json = (path) => JSON.parse(read(path));
const output = 'dist/THIRD_PARTY_LICENSES.txt';
const { packages } = json('package-lock.json');
const manifest = json('package.json');
assert.equal(manifest.license, 'MIT');
assert.match(read('LICENSE'), /MIT License[\s\S]+Copyright[\s\S]+Permission is hereby granted/);
assert.ok(read('THIRD_PARTY_NOTICES.md').includes(output));
assert.ok(manifest.files.includes('THIRD_PARTY_NOTICES.md') && manifest.files.includes('dist'));

const paths = Object.keys(packages)
  .filter((p) => p && !packages[p].dev)
  .sort();
assert.ok(paths.length, 'Expected locked production dependencies');
const entries = paths.map((path) => {
  const locked = packages[path];
  const { name, version, license } = json(join(path, 'package.json'));
  assert.equal(version, locked.version, path);
  assert.equal(license, locked.license, path);
  assert.ok(['MIT', 'ISC'].includes(license), 'Review license: ' + path + ' (' + license + ')');
  const files = readdirSync(path)
    .filter((file) => /^(licen[cs]e|notice|copying)\b/i.test(file))
    .sort();
  assert.ok(
    files.some((file) => /^licen[cs]e\b/i.test(file)),
    'Missing license: ' + path,
  );
  const body = files.map((file) => read(join(path, file)).trim()).join('\n\n');
  assert.match(body, /copyright/i, path);
  assert.match(body, /permission/i, path);
  return [name + '@' + version + ' (' + license + ')', body].join('\n\n');
});

// A devDependency accidentally imported at runtime must not silently bypass notices.
for (const path of ['dist/index.js.map', 'dist/index.esm.js.map']) {
  for (const source of json(path).sources) {
    const modulePath = posix.normalize(join(dirname(path), source).replaceAll('\\', '/'));
    const pkg = modulePath.match(/^(.*\bnode_modules\/(?:@[^/]+\/)?[^/]+)\//);
    if (pkg) assert.ok(paths.includes(pkg[1]), 'Unreviewed bundle source: ' + source);
  }
}

const text = entries.join('\n\n' + '-'.repeat(72) + '\n\n') + '\n';
if (process.argv.includes('--check')) {
  assert.ok(read(output) === text, 'Stale license notices. Run npm run build:lib.');
} else {
  writeFileSync(output, text);
}
console.error(output + ': ' + entries.length + ' runtime package notices');
