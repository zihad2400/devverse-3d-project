import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clean, isEmail, isSlug, slugify, isHttpUrl, isImagePath, validateContact,
  validateProject, validatePost, validateAuth, safeNext, parseAdminEmails,
} from '../src/lib/validation.js';

test('clean strips control chars and trims', () => {
  assert.equal(clean('  hi\u0000 there  '), 'hi there');
  assert.equal(clean('a\nb'), 'a b');
  assert.equal(clean('a\r\nb', { multiline: true }), 'a\nb');
  assert.equal(clean(undefined), '');
});

test('isEmail', () => {
  assert.ok(isEmail('a@b.co'));
  assert.ok(!isEmail('a@b'));
  assert.ok(!isEmail('a b@c.com'));
  assert.ok(!isEmail('<x>@y.com'));
  assert.ok(!isEmail('a'.repeat(250) + '@b.com'));
});

test('slug helpers', () => {
  assert.ok(isSlug('my-project-1'));
  assert.ok(!isSlug('My Project'));
  assert.ok(!isSlug('-bad'));
  assert.equal(slugify('Hello World!! 2026'), 'hello-world-2026');
  assert.equal(slugify('বাংলা'), '');
});

test('urls and image paths', () => {
  assert.ok(isHttpUrl('https://x.com/a'));
  assert.ok(!isHttpUrl('javascript:alert(1)'));
  assert.ok(isImagePath('abc-123.png'));
  assert.ok(!isImagePath('../etc/passwd'));
  assert.ok(!isImagePath('a/b.png'));
});

test('contact validation', () => {
  assert.equal(validateContact({ name: 'A', email: 'x', body: 'short' }).ok, false);
  const r = validateContact({ name: ' Rahim ', email: 'RAHIM@Mail.com', body: 'Hello, I like your work!' });
  assert.equal(r.ok, true);
  assert.equal(r.values.email, 'rahim@mail.com');
  assert.equal(validateContact({ name: 'Ok name', email: 'a@b.co', body: 'x'.repeat(2001) }).ok, false);
});

test('project and post validation', () => {
  assert.equal(validateProject({ title: 'X' }).ok, false);
  const p = validateProject({ title: 'My App', summary: 'hi', demo_url: 'https://a.com' });
  assert.equal(p.ok, true);
  assert.equal(p.values.slug, 'my-app');
  assert.equal(validateProject({ title: 'My App', demo_url: 'javascript:alert(1)' }).ok, false);
  assert.equal(validatePost({ title: 'Post', published: 'on' }).values.published, true);
  assert.equal(validatePost({ title: 'Post' }).values.published, false);
});

test('auth validation', () => {
  assert.equal(validateAuth({ email: 'a@b.co', password: 'short' }).ok, false);
  assert.equal(validateAuth({ email: 'a@b.co', password: 'longenough1' }).ok, true);
  assert.equal(validateAuth({ email: 'a@b.co', password: 'longenough1' }, { signup: true }).ok, false);
});

test('safeNext blocks open redirects', () => {
  assert.equal(safeNext('/admin'), '/admin');
  assert.equal(safeNext('//evil.com'), '/dashboard');
  assert.equal(safeNext('https://evil.com'), '/dashboard');
  assert.equal(safeNext(undefined), '/dashboard');
});

test('parseAdminEmails', () => {
  assert.deepEqual(parseAdminEmails(' A@x.com, b@y.com ,'), ['a@x.com', 'b@y.com']);
  assert.deepEqual(parseAdminEmails(undefined), []);
});
