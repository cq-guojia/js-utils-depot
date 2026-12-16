import assert from 'node:assert/strict'
import test from 'node:test'

import { delay } from '../dist/delay.js'

test('delay 返回 Promise', () => {
  const result = delay(0)
  assert.ok(result instanceof Promise)
  return result
})

test('delay 按给定时长后 resolve', async () => {
  const start = Date.now()
  await delay(25)
  assert.ok(Date.now() - start >= 20, '不应早于设定时长 resolve')
})
