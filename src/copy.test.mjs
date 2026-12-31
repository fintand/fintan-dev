import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'

// Enforces the punctuation rule in AGENTS.md.
test('site copy contains no em or en dashes', async () => {
  const root = new URL('../', import.meta.url)
  const routes = await readdir(new URL('src/routes/', root))
  const files = ['content/cv.md', ...routes.map((name) => `src/routes/${name}`)]
  for (const file of files) {
    const text = await readFile(new URL(file, root), 'utf8')
    assert.doesNotMatch(text, /[\u2013\u2014]|&[mn]dash;/, file)
  }
})

test('the CV contains no spaced hyphens', async () => {
  const text = await readFile(new URL('../content/cv.md', import.meta.url), 'utf8')
  // Matches the escaped form too. A hyphen that starts a line is a list marker.
  assert.doesNotMatch(text, /\S[ \t]+\\?-[ \t]/)
})

test('CSS generated content contains no dashes or spaced hyphens', async () => {
  const src = new URL('./', import.meta.url)
  const sheets = (await readdir(src)).filter((name) => name.endsWith('.css'))
  assert.notEqual(sheets.length, 0)
  for (const name of sheets) {
    const css = await readFile(new URL(name, src), 'utf8')
    for (const [, value] of css.matchAll(/content:([^;}]*)/g)) {
      assert.doesNotMatch(value, /[\u2013\u2014]|\\201[34]| - /, name)
    }
  }
})
