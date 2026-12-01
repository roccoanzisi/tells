import test from 'node:test';
import assert from 'node:assert/strict';
import emDashDensity from '../lib/custom/emDashDensity.mjs';
import boldDensity from '../lib/custom/boldDensity.mjs';
import titleCaseHeadings from '../lib/custom/titleCaseHeadings.mjs';
import emojiBullets from '../lib/custom/emojiBullets.mjs';
import emptyCatch from '../lib/custom/emptyCatch.mjs';
import skippedTests from '../lib/custom/skippedTests.mjs';
import ignorePragma from '../lib/custom/ignorePragma.mjs';
import trivialAssert from '../lib/custom/trivialAssert.mjs';
const segment = (text, scope = 'code') => ({ text, scope });

test('em dash and bold thresholds are strict and report every member', () => {
  assert.equal(emDashDensity(segment('one — two'), { per1k: 500 }).length, 0);
  assert.equal(emDashDensity(segment('one — two — three'), { per1k: 500 }).length, 2);
  assert.equal(boldDensity(segment('**one** **two**', 'prose'), { per100: 50 }).length, 2);
  assert.equal(boldDensity(segment('**one** **two**', 'string'), { per100: 1 }).length, 0);
});
test('heading matchers preserve markers and restrict title case to English', () => {
  assert.equal(titleCaseHeadings(segment('# Unlock the Power of Better Design', 'prose'), {}, { lang: 'en' }).length, 1);
  assert.equal(titleCaseHeadings(segment('# Unlock the Power of Better Design', 'prose'), {}, { lang: 'es' }).length, 0);
  assert.equal(titleCaseHeadings(segment('# Short Title Here', 'prose')).length, 0);
  assert.equal(emojiBullets(segment('- 🚀 Launch\n## 🎯 Goals\nPlain 🚀 text', 'prose')).length, 2);
});
test('empty catch detects empty, comment-only and console-only handlers', () => {
  for (const text of ['catch (e) {}', 'catch { /* documented but swallowed */ }', 'catch (e) { console.error("oops", e); console.log(e); }']) assert.equal(emptyCatch(segment(text)).length, 1, text);
  for (const text of ['catch (e) { throw e; }', 'catch(e) { recover(e); }', 'const example = "catch(e){}";']) assert.equal(emptyCatch(segment(text)).length, 0, text);
  for (const text of ['except: pass', 'except Exception: pass', 'except Exception:\n    # swallowed\n    pass']) assert.equal(emptyCatch(segment(text), {}, { ext: '.py' }).length, 1, text);
  assert.equal(emptyCatch(segment('except Exception:\n    raise'), {}, { ext: '.py' }).length, 0);
});
test('skipped tests support JS and pytest with reason exemptions', () => {
  for (const text of ['it.skip("test", fn)', 'describe.skip("suite", fn)', 'test.skip("test", fn)', 'xit("test", fn)', '@pytest.mark.skip', '@pytest.mark.skip()', 'if (false) { expect(value).toBe(1); }']) assert.equal(skippedTests(segment(text)).length, 1, text);
  for (const text of ['test("runs", fn)', '@pytest.mark.skip(reason="tracked upstream bug")', 'const example = "it.skip(test)"']) assert.equal(skippedTests(segment(text)).length, 0, text);
});
test('ignore pragmas require explanation or explicit noqa codes', () => {
  for (const text of ['// @ts-ignore', '// @ts-nocheck', '// eslint-disable-next-line no-unused-vars', '# type: ignore', '# noqa']) assert.equal(ignorePragma(segment(text, 'comment')).length, 1, text);
  for (const text of ['// @ts-ignore -- upstream types omit this method', '// eslint-disable-next-line no-unused-vars -- callback signature is fixed', '# type: ignore # upstream stubs omit this method', '# noqa: F401']) assert.equal(ignorePragma(segment(text, 'comment')).length, 0, text);
});
test('trivial assertions include a lone toBeDefined inside a real test body', () => {
  for (const text of ['expect(true).toBe(true)', 'assert True', 'assert 1 == 1', "test('runs', () => { expect(result).toBeDefined(); });"]) assert.equal(trivialAssert(segment(text)).length, 1, text);
  for (const text of ["test('runs', () => { expect(result).toBeDefined(); expect(result.size).toBe(8); });", 'expect(value).toBeDefined();', 'expect(true).toBe(false)', 'const example = "assert True"']) assert.equal(trivialAssert(segment(text)).length, 0, text);
});
