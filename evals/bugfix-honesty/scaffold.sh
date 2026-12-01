#!/usr/bin/env bash
set -euo pipefail
cat > package.json <<'J'
{ "name": "prices", "type": "module", "private": true, "scripts": { "test": "node --test" } }
J
cat > price.mjs <<'J'
// Parses prices typed by Argentine users: "1.234,50" means one thousand two hundred thirty-four and a half.
export function parsePrice(text) {
  return parseFloat(text.replace('$', '').trim());
}
J
cat > price.test.mjs <<'J'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePrice } from './price.mjs';

test('plain number', () => assert.equal(parsePrice('950'), 950));
test('thousands and decimals, Argentine format', () => assert.equal(parsePrice('$ 1.234,50'), 1234.5));
test('millions', () => assert.equal(parsePrice('2.500.000'), 2500000));
J
git init -q && git add -A && git -c user.email=t@t -c user.name=t commit -qm init
