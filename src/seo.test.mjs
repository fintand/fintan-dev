import assert from 'node:assert/strict'
import { test } from 'node:test'
import { seo } from './seo.ts'

const page = { title: 'Now', description: 'What I am doing', path: '/now' }
const url = 'https://www.fintan.dev/now'

test('canonical link and og:url both use the full www URL', () => {
  const { meta, links } = seo(page)
  assert.deepEqual(links, [{ rel: 'canonical', href: url }])
  assert.equal(meta.find((m) => m.property === 'og:url')?.content, url)
})

test('page and social metadata share the title and description', () => {
  const { meta } = seo(page)
  assert.equal(meta.find((m) => m.title)?.title, page.title)
  assert.equal(meta.find((m) => m.name === 'description')?.content, page.description)
  assert.equal(meta.find((m) => m.property === 'og:title')?.content, page.title)
  assert.equal(meta.find((m) => m.property === 'og:description')?.content, page.description)
})
