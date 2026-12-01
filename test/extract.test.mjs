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

for (const ext of ['jsx', 'tsx', 'vue', 'svelte', 'astro']) {
  test(`${ext} keeps attribute expressions out of UI copy`, () => {
    const source = [
      'const view = <section',
      '  className={`bg-white rounded-2xl ${active ? "bg-blue-500" : `bg-red-${shade}`}`}',
      '  onClick={() => { log("clicked"); setState({ nested: { label: "internal" } }); }}',
      '  title={"Details"} aria-label={`Open panel`}>',
      '  <div className={cn("p-4", "text-sm", { "font-bold": active })}>Visible heading</div>',
      '  <input className={clsx("w-full", active && "ring-2")} alt="Preview" placeholder={"Search"} />',
      '  {"Shown label"} {`Template child ${name}`}',
      '</section>;',
    ].join('\r\n');
    const segments = extract(`Page.${ext}`, source);
    assert.deepEqual(segments.filter(s => s.scope === 'class').map(s => s.text), [
      'bg-white rounded-2xl ', 'bg-blue-500', 'bg-red-',
      'p-4', 'text-sm', 'font-bold', 'w-full', 'ring-2',
    ]);
    const ui = segments.filter(s => s.scope === 'uitext');
    assert.deepEqual(ui.filter(s => s.offset > 0).map(s => s.text), [
      'Details', 'Open panel', 'Preview', 'Search', 'Shown label', 'Template child ',
    ]);
    const visible = ui.map(s => s.text).join(' ');
    assert.match(visible, /Visible heading/);
    assert.doesNotMatch(visible, /bg-|rounded-|p-4|text-sm|font-bold|w-full|ring-2|clicked|internal|\bname\b/);
    for (const segment of segments) {
      const prefix = source.slice(0, segment.offset);
      assert.equal(segment.line, prefix.split('\n').length);
      assert.equal(segment.col, segment.offset - prefix.lastIndexOf('\n'));
      if (segment.scope === 'uitext' && segment.offset === 0) {
        assert.equal(segment.text.length, source.length);
        for (let i = 0; i < source.length; i++) {
          if (/\S|[\r\n]/.test(segment.text[i])) assert.equal(segment.text[i], source[i], `offset ${i}`);
        }
        assert.equal(segment.text.indexOf('Visible heading'), source.indexOf('Visible heading'));
      } else assert.equal(segment.text, source.slice(segment.offset, segment.offset + segment.text.length));
    }
  });
}

test('nested map JSX exposes children without exposing callback or attribute strings', () => {
  const source = [
    'export const View = () => (<>',
    '  <section>{groups.map(group => {',
    '    log("callback-only");',
    '    return <article className={cn("p-4", { "rounded-2xl": group.active })}>',
    '      Group heading',
    '      {group.items.map(item => (',
    '        <button className={`text-sm ${item.active ? "font-bold" : "font-normal"}`}',
    '          onClick={() => { log("event-only"); return { nested: { value: "hidden" } }; }}>',
    '          Item label {"Child copy"} {`More copy`}',
    '          {item.name} {format("argument-only")} {/* "comment-only" */}',
    '        </button>',
    '      ))}',
    '      Footer copy',
    '    </article>;',
    '  })}</section>',
    '</>);',
  ].join('\n');
  const segments = extract('Nested.tsx', source);
  const ui = segments.filter(s => s.scope === 'uitext');
  const visible = ui.map(s => s.text).join(' ');
  for (const text of ['Group heading', 'Item label', 'Child copy', 'More copy', 'Footer copy']) assert.ok(visible.includes(text), text);
  assert.doesNotMatch(visible, /callback-only|event-only|hidden|argument-only|comment-only|p-4|rounded-2xl|text-sm|font-|\breturn\b|\bmap\b|\bitem\b/);
  for (const text of ['Child copy', 'More copy']) {
    const segment = ui.find(s => s.text === text);
    assert.equal(segment.offset, source.indexOf(text));
    assert.equal(segment.line, 9);
    assert.equal(segment.col, source.split('\n')[8].indexOf(text) + 1);
  }
});

test('attribute-only JSX has no whitespace-only visible blob', () => {
  const source = '<div className={`bg-white ${x ? "a" : "b"}`}\n  onClick={() => log("event")}>\n  {run("internal")}\n</div>';
  assert.deepEqual(byScope('Empty.tsx', source, 'uitext'), []);
  assert.deepEqual(byScope('Empty.tsx', source, 'class').map(s => s.text), ['bg-white ', 'a', 'b']);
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
