import dayjs from 'dayjs'
import type { PluginFunc } from 'dayjs'

const monthCells = (year: number, month: number): dayjs.DayCell[] => {
  const firstWeekday = (dayjs(new Date(year, month - 1, 1)).day() + 6) % 7
  return Array.from({ length: 42 }, (_, i) => {
    const d = dayjs(new Date(year, month - 1, 1 - firstWeekday + i))
    return {
      iso: d.format('YYYY-MM-DD'),
      year: d.year(),
      month: d.month() + 1,
      day: d.date(),
      inMonth: d.year() === year && d.month() === month - 1,
      weekday: i % 7,
    }
  })
}

const plugin: PluginFunc = (_option, _Dayjs, factory) => {
  Object.assign(factory, { monthCells })
}

dayjs.extend(plugin)

declare module 'dayjs' {
  export interface DayCell {
    iso: string
    year: number
    month: number
    day: number
    inMonth: boolean
    weekday: number
  }

  export function monthCells(year: number, month: number): DayCell[]
}

export { dayjs }
export default plugin
