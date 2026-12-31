import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const directory = path.join(root, '.data');
const authFile = path.join(directory, 'owner.json');
const catalogFile = path.join(directory, 'catalog.json');
const seedFile = path.join(root, 'data', 'catalog-seed.json');

function writeJson(file, value) {
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temporary = file + '.' + randomBytes(8).toString('hex') + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2), { mode: 0o600 });
  fs.renameSync(temporary, file);
}

export function setPassword(password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 256) {
    throw new Error('Use a password between 12 and 256 characters.');
  }
  const salt = randomBytes(16).toString('hex');
  writeJson(authFile, { salt, hash: scryptSync(password, salt, 64).toString('hex') });
}

export function ensureOwner() {
  if (fs.existsSync(authFile)) return;
  const password = randomBytes(18).toString('base64url');
  setPassword(password);
  console.log('Crave owner password (shown once): ' + password);
}

export function verifyPassword(password) {
  if (typeof password !== 'string' || password.length > 256) return false;
  const { salt, hash } = JSON.parse(fs.readFileSync(authFile, 'utf8'));
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function ownerVersion() {
  return JSON.parse(fs.readFileSync(authFile, 'utf8')).salt;
}

export function readCatalog() {
  if (!fs.existsSync(catalogFile)) {
    writeJson(catalogFile, { revision: 1, catalog: JSON.parse(fs.readFileSync(seedFile, 'utf8')) });
  }
  return JSON.parse(fs.readFileSync(catalogFile, 'utf8'));
}

export function saveCatalog(catalog, revision) {
  const current = readCatalog();
  if (current.revision !== revision) return null;
  const next = { revision: revision + 1, catalog };
  writeJson(catalogFile, next);
  return next;
}
