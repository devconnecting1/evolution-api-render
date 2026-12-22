import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, test } from 'node:test';

const DIST = join(__dirname, '..', '..', 'manager', 'dist');

// One footer for the whole public site: the documentation one. A page that needs a footer copies this markup and
// loads assets/site-footer.css (the colours come from assets/tokens.css, also inside landing.bundle.css).
const PAGES = [
  'docs/index.html',
  'landing/termos.html',
  'landing/privacidade.html',
  'landing/seguranca.html',
  'landing/novidades.html',
  'landing/marca.html',
  'status/index.html',
  'acesso/index.html',
];

function read(file: string) {
  return readFileSync(join(DIST, file), 'utf8');
}

function footers(html: string) {
  // /acesso keeps id="admin" on the panel link: its script uses it to leave the client portal mode.
  return (html.match(/<footer[\s\S]*?<\/footer>/g) || []).map((footer) => footer.replace(' id="admin"', ''));
}

describe('public site: a single footer', () => {
  const reference = footers(read('docs/index.html'))[0];

  for (const file of PAGES) {
    test(file, () => {
      const html = read(file);
      assert.deepEqual(footers(html), [reference], `${file}: footer differs from the documentation footer`);
      assert.match(html, /\/assets\/site-footer\.css\?v=\d+/);
      assert.match(html, /\/assets\/(tokens|landing\.bundle)\.css\?v=/);
    });
  }

  test('the client area header style does not reach the footer', () => {
    // A bare .brand rule would also style the name in the footer (it centred it).
    assert.doesNotMatch(read('assets/acesso.css'), /^\.brand\b/m);
  });

  test('the client area script still finds its panel link', () => {
    assert.match(read('acesso/index.html'), /<a href="\/manager\/login" id="admin">/);
  });
});
