import assert from 'node:assert/strict'
import test from 'node:test'

import { dayjs } from '../dist/dayjs/index.js'
import '../dist/dayjs/locale/zh-cn.js'
import '../dist/dayjs/plugin/overlaps.js'
import '../dist/dayjs/plugin/month-cells.js'
import '../dist/dayjs/plugin/preset-range.js'
import '../dist/dayjs/plugin/time-unit.js'
import '../dist/dayjs/plugin/date-parts.js'
import '../dist/dayjs/plugin/valid-range.js'
import '../dist/dayjs/plugin/calendar-caption.js'

const STAMP = 'YYYY-MM-DD HH:mm:ss.SSS'

test('overlaps 使用半开区间并排除非法值', () => {
  assert.equal(dayjs.overlaps(0, 10, 9, 20), true)
  assert.equal(dayjs.overlaps(0, 10, 10, 20), false)
  assert.equal(dayjs.overlaps(0, 10, Number.NaN, 20), false)
})

test('monthCells 固定周一起排且产出 42 格', () => {
  const cells = dayjs.monthCells(2026, 11)
  assert.equal(cells.length, 42)
  assert.equal(cells[0].iso, '2026-10-26')
  assert.equal(cells[0].weekday, 0)
  assert.equal(cells[0].inMonth, false)
  assert.equal(cells[6].iso, '2026-11-01')
  assert.equal(cells[6].inMonth, true)
})

test('resolvePresetExpr 展开预设区间', () => {
  const [start, end] = dayjs.resolvePresetExpr('now-7d/d', 'day', '2026-11-30T12:34:56.789')
  assert.equal(start.format(STAMP), '2026-11-23 00:00:00.000')
  assert.equal(end.format(STAMP), '2026-11-23 23:59:59.999')
  assert.equal(dayjs.resolvePresetExpr('bad', 'day'), null)
})

test('time-unit 循环步进并钳制输入', () => {
  assert.equal(dayjs.stepUnit(59, 'minute', 1), 0)
  assert.equal(dayjs.stepUnit(0, 'hour', -1), 23)
  assert.equal(dayjs.stepMax('second'), 59)
  assert.equal(dayjs.clampUnit(99, 'minute'), 59)
  assert.equal(dayjs.clampUnit(Number.NaN, 'hour'), 0)
})

test('date-parts 以 1-12 月与 millisecond 互转', () => {
  const parts = dayjs.partsOf('2026-11-27T10:20:30.123')
  assert.deepEqual(parts, {
    year: 2026,
    month: 11,
    day: 27,
    hour: 10,
    minute: 20,
    second: 30,
    millisecond: 123,
  })
  assert.equal(dayjs.fromParts(parts).format(STAMP), '2026-11-27 10:20:30.123')
})

test('isValidRange 校验两端合法且起点不晚于终点', () => {
  assert.equal(dayjs.isValidRange('2026-11-01', '2026-11-02'), true)
  assert.equal(dayjs.isValidRange('2026-11-02', '2026-11-01'), false)
  assert.equal(dayjs.isValidRange('bad', '2026-11-02'), false)
})

test('calendar-caption 产出中英文标题与周一起排表头', () => {
  assert.equal(dayjs.monthCaption(2026, 11, 'zh-cn'), '2026年11月')
  assert.equal(dayjs.monthCaption(2026, 11, 'en'), 'November 2026')
  assert.equal(dayjs.dayCaption('2026-11-03', 'zh-cn'), '2026年11月3日')
  assert.equal(dayjs.dayCaption('2026-11-03', 'en'), 'Tue, 2026-11-03')
  assert.deepEqual(dayjs.weekdayLabels('en').slice(0, 2), ['Monday', 'Tuesday'])
})
