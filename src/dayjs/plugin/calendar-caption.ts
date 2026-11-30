import dayjs from 'dayjs'
import type { ConfigType, PluginFunc } from 'dayjs'
import localeData from 'dayjs/plugin/localeData.js'

dayjs.extend(localeData)

const localized = (value: ConfigType, locale?: string) => {
  const d = dayjs(value)
  return locale === undefined ? d : d.locale(locale)
}

const monthCaption = (year: number, month: number, locale?: string): string => {
  const d = localized(new Date(year, month - 1, 1), locale)
  return d.locale().startsWith('zh') ? d.format('YYYY年M月') : d.format('MMMM YYYY')
}

const dayCaption = (value: ConfigType, locale?: string): string => {
  const d = localized(value, locale)
  return d.locale().startsWith('zh') ? d.format('YYYY年M月D日') : d.format('ddd, YYYY-MM-DD')
}

const weekdayLabels = (locale?: string): string[] => {
  const days = localized(dayjs(), locale).localeData().weekdays() as string[]
  return [...days.slice(1), days[0]]
}

const plugin: PluginFunc = (_option, _Dayjs, factory) => {
  Object.assign(factory, { monthCaption, dayCaption, weekdayLabels })
}

dayjs.extend(plugin)

declare module 'dayjs' {
  export function monthCaption(year: number, month: number, locale?: string): string
  export function dayCaption(value: ConfigType, locale?: string): string
  export function weekdayLabels(locale?: string): string[]
}

export { dayjs }
export default plugin
