# js-utils-depot

通用 JS 工具集：基于 Day.js 的时间能力与零依赖异步工具，按能力子路径按需引入。

## 设计

- 一级域为 `dayjs` 时间处理；时间层整体由 Day.js 提供，不另设 `datetime` 域。
- `dayjs` 域核心、官方插件、自有插件与语言包各占一个子路径，用哪个引哪个，不用的不进 bundle。
- 时间默认英文；中文语言包独立引入。
- 自定义时间能力以 Day.js 插件形式提供，支持链式调用；静态方法按 Day.js 插件模型导出。
- 独立零依赖函数放源码顶层，一函数一文件一子路径，不设 barrel 或包根出口。
- 设计依据：[设计总览](docs/architecture/overview.md)、[目录结构](docs/architecture/directory-structure.md)。

## 当前内容

- `js-utils-depot/dayjs`：Day.js 核心；官方插件与 `zh-cn` 语言包按子路径按需引入。
- 自有插件：`dayjs/plugin/overlaps`、`month-cells`、`preset-range`、`time-unit`、`date-parts`、`valid-range`、`calendar-caption`。
- `js-utils-depot/delay`：`delay(ms)` 返回按给定时长后 resolve 的 `Promise<void>`，零运行时依赖。

## 安装

```bash
pnpm add js-utils-depot
```

## 使用

```js
import dayjs from 'js-utils-depot/dayjs'
import 'js-utils-depot/dayjs/plugin/relative-time'
import { delay } from 'js-utils-depot/delay'

dayjs().fromNow()
await delay(1000)
```

## 口径

- 包管理器：pnpm
- 运行时依赖：`dayjs@1.11.23`（仅时间域；`delay` 子路径零运行时依赖）
- 源码：TypeScript，发布 ESM 与类型声明
