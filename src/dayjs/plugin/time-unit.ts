import dayjs from 'dayjs'
import type { PluginFunc } from 'dayjs'

type StepUnit = 'hour' | 'minute' | 'second'

const MAX: Record<StepUnit, number> = { hour: 23, minute: 59, second: 59 }

const stepUnit = (value: number, unit: StepUnit, delta: number): number => {
  const max = MAX[unit] + 1
  return ((value + delta) % max + max) % max
}

const stepMax = (unit: StepUnit): number => MAX[unit]

const clampUnit = (value: number, unit: StepUnit): number =>
  Number.isFinite(value) ? Math.min(MAX[unit], Math.max(0, Math.round(value))) : 0

const plugin: PluginFunc = (_option, _Dayjs, factory) => {
  Object.assign(factory, { stepUnit, stepMax, clampUnit })
}

dayjs.extend(plugin)

declare module 'dayjs' {
  type StepUnit = 'hour' | 'minute' | 'second'

  export function stepUnit(value: number, unit: StepUnit, delta: number): number
  export function stepMax(unit: StepUnit): number
  export function clampUnit(value: number, unit: StepUnit): number
}

export { dayjs }
export default plugin
