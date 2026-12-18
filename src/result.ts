/** 失败信息：kind 与 message 恒有，其余按需填写 */
export interface ResultError {
  /** 失败类别；由调用方填写，本包不赋予业务语义。 */
  kind: string
  /** 可选错误码；由调用方在需要时填写。 */
  code?: string | number
  /** 面向调用方的错误说明。 */
  message: string
  /** 被捕获的原始值。 */
  cause?: unknown
  /** 补充上下文。 */
  detail?: unknown
}

/** 统一返回对象：三个字段恒有，可逐项赋值 */
export interface Result<T> {
  /** 是否成功 */
  success: boolean
  /** 成功时的数据；未赋值时为 undefined */
  data: T
  /** 失败时的错误；未赋值时为空错误 */
  error: ResultError
}

/** 空错误：保证 error.message 可以无条件读取 */
const emptyError = (): ResultError => ({ kind: '', message: '' })

/** 造一个默认成功、无数据、无错误的对象 */
export const createResult = <T>(): Result<T> => ({
  success: true,
  data: undefined as unknown as T,
  error: emptyError(),
})

/** 把一次异步结果翻译成 Result；失败按结构归一，不识别任何业务语义 */
export const toResult = async <T>(pending: Promise<T>): Promise<Result<T>> => {
  try {
    return { success: true, data: await pending, error: emptyError() }
  } catch (error: unknown) {
    return { success: false, data: undefined as unknown as T, error: toError(error) }
  }
}

/** 结构归一：带 kind + message 的对象直接取，其余归 unknown */
const toError = (error: unknown): ResultError => {
  if (error !== null && typeof error === 'object') {
    const e = error as { kind?: unknown; message?: unknown; statusCode?: unknown; data?: unknown }
    if (typeof e.kind === 'string' && typeof e.message === 'string') {
      return {
        kind: e.kind,
        code: typeof e.statusCode === 'number' ? e.statusCode : undefined,
        message: e.message,
        cause: error,
        detail: e.data,
      }
    }
  }
  return {
    kind: 'unknown',
    message: error instanceof Error ? error.message : String(error),
    cause: error,
  }
}
