import { createResult, toResult } from '../src/result'
import type { Result, ResultError } from '../src/result'

declare const result: Result<number>

// 三个字段恒有：不需要判别，也不需要断言
const success: boolean = result.success
const data: number = result.data
const error: ResultError = result.error
const message: string = result.error.message
void success
void data
void error
void message

// 字段可逐项赋值
result.success = false
result.data = 1
result.error = { kind: 'rule', message: 'x' }

const created: Result<string> = createResult<string>()
void created

const pending: Promise<Result<number>> = toResult(Promise.resolve(1))
void pending
