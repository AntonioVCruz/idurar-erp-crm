// Offline structure/scope check only. Does not validate testRigor step grammar.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const require = createRequire(new URL('../../frontend/package.json', import.meta.url));
const yaml = require('js-yaml');
const files = readdirSync(resolve(root, 'test-cases')).filter(f => f.endsWith('.yaml')).sort();
assert.deepEqual(files, [
  'TC-01-login-rejection-recovery.yaml',
  'TC-02-customer-lifecycle.yaml',
  'TC-05-company-identity-persistence.yaml',
]);
const variables = JSON.parse(readFileSync(resolve(root, 'variables.json'), 'utf8'));
assert.equal(variables.ownerEmail, 'owner@example.com');
const rules = readdirSync(resolve(root, 'rules')).filter(f => f.endsWith('.txt')).sort();
assert.deepEqual(rules, [
  'create-owned-client.txt',
  'delete-owned-client.txt',
  'local-owner-login.txt',
  'local-owner-logout.txt',
]);
const bodies = [];
for (const file of files) {
  const text = readFileSync(resolve(root, 'test-cases', file), 'utf8');
  const data = yaml.load(text);
  assert.deepEqual(Object.keys(data).sort(), ['customSteps', 'labels']);
  assert.equal(typeof data.customSteps, 'string');
  assert(data.customSteps.includes('check that'));
  assert.deepEqual(data.labels, ['idurar-browser-smoke']);
  bodies.push(data.customSteps);
}
for (const file of rules) bodies.push(readFileSync(resolve(root, 'rules', file), 'utf8'));
for (const body of bodies) {
  assert(!/https?:|xpath|css selector|call api|using ai/i.test(body));
  for (const line of body.split('\n').map(s => s.trim()).filter(Boolean)) {
    if (/^(?:local-owner-|create-owned-|delete-owned-)/.test(line)) {
      assert(rules.includes(`${line}.txt`), `missing rule: ${line}`);
    }
  }
  for (const match of body.matchAll(/stored value (?:from )?"(ownerEmail|ownerPassword|wrongPassword)"/g)) {
    assert.equal(typeof variables[match[1]], 'string');
  }
}
const inputs = [...files.map(f => `test-cases/${f}`), ...rules.map(f => `rules/${f}`), 'variables.json', 'start-local.mjs'];
const hashes = Object.fromEntries(inputs.map(file => [file,
  createHash('sha256').update(readFileSync(resolve(root, file))).digest('hex')]));
console.log(JSON.stringify({offlineStructure:'passed',cases:files.length,rules:rules.length,
  serverSyntaxValidation:'not performed by this offline command',
  remoteExecution:'not performed by this offline command',sha256:hashes}, null, 2));
