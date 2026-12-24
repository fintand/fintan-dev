import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activityText, activityValues, checkCopy, checkPage } from './check-build.mjs'

const values = ['269 km', '10 km', '24 December 2026']
const line = '269 km ridden · 10 km run'
const html = (body, title = 'Now') =>
  `<html><head><title>${title}</title></head><body>${body}<script>a - b</script></body></html>`
const good = '<h1>Now</h1><p>269 km<!-- --> ridden · <!-- -->10 km<!-- --> run</p><p>24 December 2026</p>'

test('a complete page passes both checks', () => {
  assert.deepEqual(checkPage(html(good), values), [])
  assert.deepEqual(checkCopy(html(good), line), [])
})

test('the page check reports render errors and missing headings or values', () => {
  assert.match(checkPage(html(`<!--$!-->${good}`)).join(), /render error/)
  assert.match(checkPage(html(''), values).join(), /no h1 text.*is missing "269 km"/)
  assert.match(checkPage(html('<h1><span></span></h1>')).join(), /no h1 text/)
  assert.match(checkPage(html(good.replace('269', '10')), values).join(), /is missing "269 km"/)
})

test('the page check ignores wording and punctuation', () => {
  const reworded = '<h1>Lately</h1><p>Rode 269 km - ran 10 km by 24 December 2026</p>'
  assert.deepEqual(checkPage(html(reworded, 'Now \u2014 Fintan'), values), [])
})

test('the copy check reports banned punctuation and a wrong activity line', () => {
  assert.match(checkCopy(html(`${good}<p>2009 - 2014</p>`)).join(), /spaced hyphen/)
  assert.match(checkCopy(html(good, 'Now \u2014 Fintan')).join(), /dash/)
  assert.match(checkCopy('<head><meta name="description" content="a \u2013 b"/></head>').join(), /dash/)
  assert.match(checkCopy(html(good), '10 km ridden · 269 km run').join(), /missing the line/)
})

test('activity text and values cover synced, unsynced and incomplete data', () => {
  const synced = { ytdRideKm: 1234, ytdRunKm: 10, asOf: '2026-12-24' }
  assert.equal(activityText(synced), '1,234 km ridden · 10 km run, as of 24 December 2026, via Intervals.icu')
  assert.deepEqual(activityValues(synced), ['1,234 km', '10 km', '24 December 2026'])
  const unsynced = { ytdRideKm: null, ytdRunKm: null, asOf: null }
  assert.match(activityText(unsynced), /first Intervals\.icu sync/)
  assert.deepEqual(activityValues(unsynced), [])
  for (const check of [activityText, activityValues]) {
    assert.throws(() => check({ ytdRideKm: 1, ytdRunKm: 1, asOf: null }), /incomplete/)
    assert.throws(() => check({ ytdRideKm: 1, ytdRunKm: 1 }), /incomplete/)
    assert.throws(() => check({ ytdRideKm: 1, ytdRunKm: null, asOf: '2026-12-24' }), /incomplete/)
  }
})
