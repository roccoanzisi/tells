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
import tripletLists from '../lib/custom/tripletLists.mjs';
import uniformParagraphs from '../lib/custom/uniformParagraphs.mjs';
import restatedHeading from '../lib/custom/restatedHeading.mjs';
import closingQuestion from '../lib/custom/closingQuestion.mjs';
import repeatedOpenings from '../lib/custom/repeatedOpenings.mjs';
import inlineHeaderList from '../lib/custom/inlineHeaderList.mjs';
import sectionDividers from '../lib/custom/sectionDividers.mjs';
import uniformRhythm from '../lib/custom/uniformRhythm.mjs';
import unsourcedStats from '../lib/custom/unsourcedStats.mjs';
import fakeTestimonials from '../lib/custom/fakeTestimonials.mjs';
import gradientText from '../lib/custom/gradientText.mjs';
import eyebrowLabel from '../lib/custom/eyebrowLabel.mjs';
import badgeAboveHeadline from '../lib/custom/badgeAboveHeadline.mjs';
import identicalCards from '../lib/custom/identicalCards.mjs';
import iconTileCards from '../lib/custom/iconTileCards.mjs';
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
test('prose structural matchers detect triplet lists, uniform paragraphs, restated headings, closing questions and repeated openings', () => {
  const triplets = '## A\n- One\n- Two\n- Three\n\n## B\n- Four\n- Five\n- Six\n\n## C\n- Seven\n- Eight\n- Nine';
  const varied = '- One\n- Two\n\n- Three\n- Four\n- Five\n- Six';
  assert.equal(tripletLists(segment(triplets, 'prose')).length, 1);
  assert.equal(tripletLists(segment(varied, 'prose')).length, 0);

  const para22 = Array.from({ length: 22 }, (_, i) => `word${i}`).join(' ');
  const uniformDoc = Array.from({ length: 6 }, () => para22).join('\n\n');
  const variedDoc = [para22, 'short one here now', para22.repeat(2), para22].join('\n\n');
  assert.equal(uniformParagraphs(segment(uniformDoc, 'prose')).length, 1);
  assert.equal(uniformParagraphs(segment(variedDoc, 'prose')).length, 0);

  assert.equal(restatedHeading(segment('## Why does caching fail?\nCaching fails when keys expire early.', 'prose')).length, 1);
  assert.equal(restatedHeading(segment('## Why does caching fail?\nExpired keys trigger full reloads from disk.', 'prose')).length, 0);

  assert.equal(closingQuestion(segment('First paragraph with enough details.\n\nSecond paragraph ending here. What do you think?', 'prose')).length, 1);
  assert.equal(closingQuestion(segment('First paragraph with details.\n\nSecond paragraph ends with a period.', 'prose')).length, 0);

  assert.equal(repeatedOpenings(segment('Users want speed today. Users expect clarity now. Users dislike delays.', 'prose')).length, 1);
  assert.equal(repeatedOpenings(segment('Users want speed today. Latency hurts trust. Delays cost money.', 'prose')).length, 0);

  assert.equal(inlineHeaderList(segment('- **Speed:** Fast.\n- **Cost:** Low.\n- **Size:** Small.', 'prose')).length, 1);
  assert.equal(inlineHeaderList(segment('- Fast startup\n- Low cost\n- Small binary', 'prose')).length, 0);

  assert.equal(sectionDividers(segment('# One\n\n---\n\n# Two\n\n---\n\n# Three\n\n---', 'prose')).length, 1);
  assert.equal(sectionDividers(segment('# One\n\nBody\n\n---\n\n# Two\n\nBody', 'prose')).length, 0);

  const steady = Array.from({ length: 12 }, () => 'One two three four five six seven eight nine ten.').join(' ');
  const variedSent = ['Short one here.', 'This sentence expands across several clauses to describe the queue behavior in production.', ...Array.from({ length: 10 }, (_, i) => i % 2 ? 'Three words here.' : 'A medium sentence with eight total words inside.')].join(' ');
  assert.equal(uniformRhythm(segment(steady, 'prose')).length, 1);
  assert.equal(uniformRhythm(segment(variedSent, 'prose')).length, 0);
});
test('copy matchers detect unsourced stats and fake testimonials in uitext', () => {
  assert.equal(unsourcedStats(segment('10k+ Active Teams 99.9% Uptime 4.9/5 Rating', 'uitext')).length, 3);
  assert.equal(unsourcedStats(segment('99.9% SLA backed by status.example.org', 'uitext')).length, 0);
  assert.equal(unsourcedStats(segment('10k+ 99.9% 4.9/5', 'prose')).length, 0);

  assert.equal(fakeTestimonials(segment('"Saved hours." — Sarah M., CTO  "Love it." — Carlos R., Founder', 'uitext')).length, 2);
  assert.equal(fakeTestimonials(segment('"Cut review time in half." — Elena Perez, VP of Product  "Shipped faster." — Marco Silva, Director', 'uitext')).length, 2);
  assert.equal(fakeTestimonials(segment('Reported by Dr. Alice Bennett in October 2024.', 'uitext')).length, 0);
});
test('UI custom matchers detect gradient text, eyebrow labels, badges, identical cards and icon tiles', () => {
  assert.equal(gradientText(segment('bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent', 'class')).length, 1);
  assert.equal(gradientText(segment('.hero { background-clip: text; color: transparent; }', 'css')).length, 1);
  assert.equal(gradientText(segment('text-zinc-900', 'class')).length, 0);

  assert.equal(eyebrowLabel(segment('<span class="text-xs uppercase tracking-wider">Overview</span><h1>Queue</h1>', 'html')).length, 1);
  assert.equal(eyebrowLabel(segment('.eyebrow { text-transform: uppercase; letter-spacing: 0.1em; }', 'css')).length, 1);
  assert.equal(eyebrowLabel(segment('<span class="text-xs uppercase tracking-wider">Column</span><table></table>', 'html')).length, 0);

  assert.equal(badgeAboveHeadline(segment('<span class="rounded-full px-3 py-1 text-xs bg-indigo-50 border">v2</span><h1>Title</h1>', 'html')).length, 1);
  assert.equal(badgeAboveHeadline(segment('<span class="rounded-full px-3 py-1 text-xs bg-indigo-50">Tag</span><p>Body</p>', 'html')).length, 0);

  const cards = '<div class="rounded-xl border p-6">1</div><div class="p-6 rounded-xl border">2</div><div class="border p-6 rounded-xl">3</div>';
  assert.equal(identicalCards(segment(cards, 'html')).length, 1);
  assert.equal(identicalCards(segment('<section class="rounded-2xl p-4">A</section><section class="rounded-2xl p-4">B</section><section class="rounded-2xl p-4">C</section>', 'html')).length, 0);

  const tiles = '<div class="w-10 h-10 rounded-lg bg-blue-50 justify-center"></div><h3>One</h3><div class="w-10 h-10 rounded-lg bg-blue-50 justify-center"></div><h3>Two</h3><div class="w-10 h-10 rounded-lg bg-blue-50 justify-center"></div><h3>Three</h3>';
  assert.equal(iconTileCards(segment(tiles, 'html')).length, 1);
  assert.equal(iconTileCards(segment('<div class="w-10 h-10 rounded-lg bg-blue-50 justify-center"></div><h3>One</h3>', 'html')).length, 0);
});
