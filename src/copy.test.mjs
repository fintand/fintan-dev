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
