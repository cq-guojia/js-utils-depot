import dayjs from 'dayjs'
import type { ConfigType, Dayjs, PluginFunc } from 'dayjs'

const partsOf = (value: ConfigType = dayjs()): dayjs.TimeParts => {
  const d = dayjs(value)
  return {
    year: d.year(),
    month: d.month() + 1,
    day: d.date(),
    hour: d.hour(),
    minute: d.minute(),
    second: d.second(),
    millisecond: d.millisecond(),
  }
}

const fromParts = (parts: dayjs.TimeParts): Dayjs =>
  dayjs(
    new Date(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      parts.millisecond,
    ),
  )

const plugin: PluginFunc = (_option, _Dayjs, factory) => {
  Object.assign(factory, { partsOf, fromParts })
}

dayjs.extend(plugin)

declare module 'dayjs' {
  export interface TimeParts {
    year: number
    month: number
    day: number
    hour: number
    minute: number
    second: number
    millisecond: number
  }

  export function partsOf(value?: ConfigType): TimeParts
  export function fromParts(parts: TimeParts): Dayjs
}

export { dayjs }
export default plugin
