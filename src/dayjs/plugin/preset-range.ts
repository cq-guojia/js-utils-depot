import dayjs from 'dayjs'
import type { ConfigType, Dayjs, ManipulateType, OpUnitType, PluginFunc } from 'dayjs'
import quarterOfYear from 'dayjs/plugin/quarterOfYear.js'
import isoWeek from 'dayjs/plugin/isoWeek.js'

dayjs.extend(quarterOfYear)
dayjs.extend(isoWeek)

const EXPR = /^now(?:([+-])(\d+)([yQMwdhms]))?(?:\/([yQMwdhms]))?$/

const ADD_UNIT: Record<string, string> = {
  y: 'year',
  Q: 'quarter',
  M: 'month',
  w: 'week',
  d: 'day',
  h: 'hour',
  m: 'minute',
  s: 'second',
}

const BOUND_UNIT: Record<string, string> = {
  y: 'year',
  Q: 'quarter',
  M: 'month',
  w: 'isoWeek',
  d: 'day',
  h: 'hour',
  m: 'minute',
  s: 'second',
}

type Precision = 'day' | 'hour' | 'minute' | 'second'

const resolvePresetExpr = (
  expr: string,
  unit: Precision,
  now: ConfigType = dayjs(),
): [Dayjs, Dayjs] | null => {
  const m = EXPR.exec(expr.trim())
  if (m === null) return null
  const base = dayjs(now)
  const amount = m[2] === undefined ? 0 : Number(m[2]) * (m[1] === '-' ? -1 : 1)
  const shifted = base.add(amount, ADD_UNIT[m[3] ?? 'd'] as ManipulateType)
  const [start, end] = m[4] === undefined
    ? [shifted.isBefore(base) ? shifted : base, shifted.isAfter(base) ? shifted : base]
    : [
        shifted.startOf(BOUND_UNIT[m[4]] as OpUnitType),
        shifted.endOf(BOUND_UNIT[m[4]] as OpUnitType),
      ]
  return [start.startOf(unit), end.endOf(unit)]
}

const plugin: PluginFunc = (_option, _Dayjs, factory) => {
  Object.assign(factory, { resolvePresetExpr })
}

dayjs.extend(plugin)

declare module 'dayjs' {
  export function resolvePresetExpr(
    expr: string,
    unit: 'day' | 'hour' | 'minute' | 'second',
    now?: ConfigType,
  ): [Dayjs, Dayjs] | null
}

export { dayjs }
export default plugin
