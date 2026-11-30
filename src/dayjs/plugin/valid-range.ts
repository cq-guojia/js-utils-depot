import dayjs from 'dayjs'
import type { ConfigType, PluginFunc } from 'dayjs'

const isValidRange = (start: ConfigType, end: ConfigType): boolean => {
  const a = dayjs(start)
  const b = dayjs(end)
  return a.isValid() && b.isValid() && !a.isAfter(b)
}

const plugin: PluginFunc = (_option, _Dayjs, factory) => {
  Object.assign(factory, { isValidRange })
}

dayjs.extend(plugin)

declare module 'dayjs' {
  export function isValidRange(start: ConfigType, end: ConfigType): boolean
}

export { dayjs }
export default plugin
