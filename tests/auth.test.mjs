import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  validateEmail,
  validateAuthInput,
  hashPassword,
} from '../js/services/auth.js';

describe('Auth validation & PBKDF2 hashing', () => {
  it('validates email format and sign-in / sign-up inputs strictly', () => {
    assert.equal(validateEmail('user@example.com'), true);
    assert.equal(validateEmail('not-an-email'), false);

    assert.equal(validateAuthInput({ mode: 'signup', name: 'A', email: 'a@b.com', password: 'password', confirmPassword: 'password' }).error, 'name_short');
    assert.equal(validateAuthInput({ mode: 'signup', name: 'Nguyen A', email: 'bad', password: 'password', confirmPassword: 'password' }).error, 'invalid_email');
    assert.equal(validateAuthInput({ mode: 'signin', email: 'a@b.com', password: '123' }).error, 'weak_password');
    assert.equal(validateAuthInput({ mode: 'signup', name: 'Nguyen A', email: 'a@b.com', password: 'password', confirmPassword: 'other' }).error, 'password_mismatch');
    assert.equal(validateAuthInput({ mode: 'signup', name: 'Nguyen A', email: 'A@B.com', password: 'password', confirmPassword: 'password' }).ok, true);
  });

  it('hashes passwords deterministically with salt and differentiates different salts', async () => {
    const first = await hashPassword('secret123');
    assert.equal(first.salt.length, 32);
    assert.equal(first.hash.length, 64);

    const same = await hashPassword('secret123', first.salt);
    assert.equal(same.hash, first.hash);

    const wrong = await hashPassword('wrongpass', first.salt);
    assert.notEqual(wrong.hash, first.hash);

    const diffSalt = await hashPassword('secret123');
    assert.notEqual(diffSalt.hash, first.hash);
  });
});
