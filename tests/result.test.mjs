import assert from 'node:assert/strict'
import test from 'node:test'

import { createResult, toResult } from '../dist/result.js'

test('createResult：默认成功、无数据、无错误', () => {
  assert.deepStrictEqual(createResult(), {
    success: true,
    data: undefined,
    error: { kind: '', message: '' },
  })
})

test('createResult：字段可逐项改写', () => {
  const result = createResult()
  result.data = 42
  assert.strictEqual(result.success, true)
  assert.strictEqual(result.data, 42)

  result.success = false
  result.error = { kind: 'rule', message: '必须为正数' }
  assert.deepStrictEqual(result, {
    success: false,
    data: 42,
    error: { kind: 'rule', message: '必须为正数' },
  })
})

test('toResult：Promise resolve 收成成功对象', async () => {
  const result = await toResult(Promise.resolve('ok'))
  assert.deepStrictEqual(result, {
    success: true,
    data: 'ok',
    error: { kind: '', message: '' },
  })
})

test('toResult：Promise reject 时按 kind / message / statusCode 归一', async () => {
  const thrown = Object.assign(new Error('token 失效'), {
    kind: 'auth',
    statusCode: 401,
    data: { flag: -9999 },
  })
  const result = await toResult(Promise.reject(thrown))

  assert.strictEqual(result.success, false)
  assert.strictEqual(result.data, undefined)
  assert.deepStrictEqual(result.error, {
    kind: 'auth',
    code: 401,
    message: 'token 失效',
    cause: thrown,
    detail: { flag: -9999 },
  })
})

test('toResult：不认识的结构归 unknown', async () => {
  const thrown = new TypeError('编程错误')
  const result = await toResult(Promise.reject(thrown))

  assert.strictEqual(result.error.kind, 'unknown')
  assert.strictEqual(result.error.message, '编程错误')
  assert.strictEqual(result.error.cause, thrown)
})

test('toResult：非 Error 值也归 unknown', async () => {
  const result = await toResult(Promise.reject('boom'))

  assert.strictEqual(result.error.kind, 'unknown')
  assert.strictEqual(result.error.message, 'boom')
})
