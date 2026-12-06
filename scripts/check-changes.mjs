// Usage: node scripts/check-changes.mjs <baseSha> <headSha> <title>   (run in a checkout of the repo)
// Exit 0 = pass, 1 = fail. Fails unless the diff base..head adds a file under changes/,
// except titles starting docs:, test:, chore: or Revert ".
import { execFileSync } from 'node:child_process';

const [base, head, title = ''] = process.argv.slice(2);
if (!base || !head) {
  console.error('usage: node scripts/check-changes.mjs <baseSha> <headSha> <title>');
  process.exit(1);
}
if (/^(docs:|test:|chore:|Revert ")/.test(title)) process.exit(0);
let added;
try {
  added = execFileSync('git', ['diff', '--name-only', '--diff-filter=A', `${base}..${head}`], { encoding: 'utf8' }).split('\n');
} catch (e) {
  console.error(`git diff failed: ${e.message}`);
  process.exit(1);
}
if (added.some((f) => f.startsWith('changes/'))) process.exit(0);
console.error('This pull request adds no file under changes/. Add a short note, e.g. changes/<topic>.md, or use a docs:, test: or chore: title.');
process.exit(1);
