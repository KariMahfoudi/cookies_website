import { randomBytes } from 'node:crypto';
import { setPassword } from './storage.mjs';

const password = randomBytes(18).toString('base64url');
setPassword(password);
console.log('New Crave owner password: ' + password);
console.log('Save this password somewhere secure. Existing owner sessions are invalidated.');
