import test from 'node:test';
import assert from 'node:assert/strict';
import { extract } from '../lib/extract.mjs';
const byScope = (file, text, scope) => extract(file, text).filter(s => s.scope === scope);

test('markdown masks exclusions and preserves source line/column positions', () => {
  const text = '---\ntitle: Hidden\n---\n# Kept Heading\n- **Bold** label `hidden` https://example.com\n```js\nhidden();\n```\n<!-- hidden -->\nVisible';
  const [segment] = extract('doc.mdx', text);
  assert.equal(segment.scope, 'prose');
  assert.equal(segment.text.length, text.length);
  assert.doesNotMatch(segment.text, /Hidden|hidden|https|example/);
  assert.match(segment.text, /# Kept Heading\n- \*\*Bold\*\* label/);
  assert.equal(segment.text.indexOf('Visible'), text.indexOf('Visible'));
  assert.equal(segment.text.split('\n').length, text.split('\n').length);
});

test('JavaScript lexer keeps strings, template pieces and comments separate', () => {
  const text = 'const url = "https://example.com"; // real comment\nconst rx = /https?:\\/\\/[^/]+/;\nconst greeting = `hello ${user.name} tail ${"inner"}`;\n/* block\n * docs */';
  const segments = extract('file.ts', text);
  const comments = segments.filter(s => s.scope === 'comment');
  assert.equal(comments.length, 2);
  assert.equal(comments[0].text, '// real comment');
  assert.equal(comments[0].line, 1);
  assert.equal(comments[0].col, text.indexOf('// real') + 1);
  assert.deepEqual(segments.filter(s => s.scope === 'string').map(s => s.text), ['https://example.com', 'hello ', ' tail ', 'inner']);
  assert.equal(segments.find(s => s.scope === 'code').text, text);
  for (const segment of segments) assert.equal(text.slice(segment.offset, segment.offset + segment.text.length), segment.text);
});

test('Python strings and actual module/function docstrings', () => {
  const text = '"""Module documentation."""\nurl = "https://example.com/#hash" # actual comment\ndef run():\n    """Function docs."""\n    return "# not a comment"\nvalue = """not a docstring"""';
  const segments = extract('worker.py', text);
  assert.equal(segments.filter(s => s.scope === 'comment').length, 1);
  assert.equal(segments.filter(s => s.docstring).length, 2);
  assert.equal(segments.find(s => s.text === 'Function docs.').line, 4);
});

test('markup yields attributes, class strings, styles and visible text', () => {
  const source = '<style>.card { color: red; }</style>\n<script>hidden()</script>\n<div class="card rounded-2xl" title="Details" style="color: blue">Hello <b>world</b></div>';
  const segments = extract('page.html', source);
  assert.ok(segments.some(s => s.scope === 'class' && s.text === 'card rounded-2xl'));
  assert.ok(segments.some(s => s.scope === 'uitext' && s.text === 'Details' && s.line === 3));
  assert.ok(segments.some(s => s.scope === 'css' && s.text === 'color: blue'));
  assert.ok(segments.some(s => s.scope === 'css' && s.text.includes('.card')));
  const visible = segments.filter(s => s.scope === 'uitext').map(s => s.text).join(' ');
  assert.match(visible, /Hello/);
  assert.doesNotMatch(visible, /hidden|color: red/);
  assert.equal(segments.find(s => s.scope === 'html').text, source);
});

test('JSX expressions expose literal UI strings and class pieces, not identifiers', () => {
  const source = 'export function Page() {\n return <div className={clsx("rounded-2xl", active && `bg-red-${shade}`)}>{name} {"Shown label"}<h2>Visible heading</h2></div>;\n}';
  const segments = extract('Page.tsx', source);
  const classes = segments.filter(s => s.scope === 'class').map(s => s.text);
  assert.deepEqual(classes, ['rounded-2xl', 'bg-red-']);
  const visible = segments.filter(s => s.scope === 'uitext').map(s => s.text).join(' ');
  assert.match(visible, /Shown label/);
  assert.match(visible, /Visible heading/);
  assert.doesNotMatch(visible, /\bname\b|export function|\bshade\b/);
  assert.ok(segments.some(s => s.scope === 'code'));
});

test('all supported generic code families yield correct comments and code', () => {
  const groups = [
    [['go', 'rs', 'java', 'kt', 'swift', 'c', 'cc', 'cpp', 'h', 'cs', 'dart', 'scala', 'php'], 'const value = "// literal"; // comment'],
    [['rb', 'sh', 'bash', 'zsh', 'ex', 'exs'], 'value = "# literal" # comment'],
    [['sql', 'lua'], "value = '-- literal' -- comment"],
  ];
  for (const [exts, source] of groups) for (const ext of exts) {
    const segments = extract(`file.${ext}`, source);
    assert.equal(segments.filter(s => s.scope === 'comment').length, 1, ext);
    assert.equal(segments.filter(s => s.scope === 'code').length, 1, ext);
  }
  assert.equal(byScope('style.scss', '/* note */\na { color: red; }', 'comment').length, 1);
});

test('unknown text, binary, generated and cross-platform ignored paths', () => {
  assert.equal(extract('LICENSE', 'A short license.')[0].scope, 'prose');
  for (const file of ['node_modules/a.js', 'C:\\project\\dist\\x.js', 'x.min.js', 'package-lock.json', 'coverage/x.py']) assert.deepEqual(extract(file, 'hello'), [], file);
  assert.deepEqual(extract('image.bin', 'a\0b'), []);
  assert.deepEqual(extract('bundle.js', 'x'.repeat(301)), []);
});
