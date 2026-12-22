import assert from 'node:assert/strict'
import { test } from 'node:test'
import { km, longDate } from './format.ts'

test('km adds the unit and groups thousands', () => {
  assert.equal(km(0), '0 km')
  assert.equal(km(269), '269 km')
  assert.equal(km(1234), '1,234 km')
})

test('longDate formats an ISO date without shifting the day', () => {
  assert.equal(longDate('2026-12-22'), '22 December 2026')
  assert.equal(longDate('2026-01-01'), '1 January 2026')
})
