import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';
import { md, render } from './build.mjs';

test('md escapes html and renders bold, italic and links', () => {
  assert.equal(md('<b> & **x** *y* [a](https://e.com)'), '&lt;b&gt; &amp; <strong>x</strong> <em>y</em> <a href="https://e.com">a</a>');
});

test('cv.yml renders every job', () => {
  const cv = parse(readFileSync('cv.yml', 'utf8'));
  const html = render(cv, '');
  for (const j of cv.sections.flatMap((s) => s.jobs || [])) assert.ok(html.includes(md(j.heading)));
  assert.ok(html.includes(`href="${cv.pdf}"`));
});
