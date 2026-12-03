import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from './slug.js';

test('basic', () => assert.equal(slugify('Hello World'), 'hello-world'));
test('accents are transliterated', () => assert.equal(slugify('Crème Brûlée'), 'creme-brulee'));
test('keeps the legacy slug for the about page', () => assert.equal(slugify('About Us'), 'about_us'));
test('trims dashes', () => assert.equal(slugify('  --Hi--  '), 'hi'));
