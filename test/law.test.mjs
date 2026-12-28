// The law of this repository: the code keeps it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repository = fileURLToPath(new URL('../', import.meta.url));
const run = (program, ...words) => spawnSync(program, words, { cwd: repository, encoding: 'utf8' });

const skip = run('lawcheck', '--version').error ? 'Lawcheck is not on this computer: npm install -g lawcheck' : false;

test('the repository keeps its law', { skip }, () => {
  const { status, stdout, stderr } = run('lawcheck', 'check', '--full', '--strict');
  assert.equal(status, 0, stdout + stderr);
});
