import dayjs from 'dayjs'
import type { PluginFunc } from 'dayjs'

const overlaps = (aFrom: number, aTo: number, bFrom: number, bTo: number): boolean =>
  [aFrom, aTo, bFrom, bTo].every(Number.isFinite) && aFrom < bTo && bFrom < aTo

const plugin: PluginFunc = (_option, _Dayjs, factory) => {
  Object.assign(factory, { overlaps })
}

dayjs.extend(plugin)

declare module 'dayjs' {
  export function overlaps(aFrom: number, aTo: number, bFrom: number, bTo: number): boolean
}

export { dayjs }
export default plugin
