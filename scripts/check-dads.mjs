// Optional read-only review signal. Do not vendor upstream HTML or execute its scripts.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const baseline = JSON.parse(readFileSync(new URL('../docs/dads-baseline.json', import.meta.url)));
const root = 'https://design.digital.go.jp/dads/';
let changed = false;
let failed = false;
for (const [path, expected] of Object.entries(baseline)) {
  try {
    const url = new URL(path, root);
    if (!url.href.startsWith(root)) throw new Error('Unexpected URL');
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const html = await response.text();
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
    if (!main) throw new Error('No main content');
    const content = main
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!content) throw new Error('No reviewable text');
    const digest = createHash('sha256').update(content).digest('hex');
    const same = digest === expected;
    console.log(same ? 'OK' : 'REVIEW', url.href, digest);
    changed ||= !same;
  } catch (error) {
    console.error('UNVERIFIED', path, error.message);
    failed = true;
  }
}
process.exitCode = failed ? 2 : changed ? 1 : 0;
