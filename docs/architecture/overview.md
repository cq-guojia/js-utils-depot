# 设计总览

## 1. 系统上下文

| 外部系统 | 方向 | 协议 | 用途 |
|---|---|---|---|
| Node / 浏览器 / 小程序消费方 | 入站 | ESM import | 按能力子路径引入 Day.js 核心、插件、语言包与零依赖异步工具 |
| npm registry | 出站 | npm publish（OIDC） | 发布 `dist/` 与类型声明 |
| GitHub Actions | 出站 | tag `v*` 触发 | 构建、自检、发布 |

## 2. 模块与依赖

| 模块 | 职责 | 依赖 | 不能依赖 |
|---|---|---|---|
| `src/dayjs/` | 基于 Day.js 的时间解析、格式化、运算、比较、插件与语言包转发 | `dayjs@1.11.23` | 宿主 API |
| `src/delay.ts` | 顶层零依赖异步等待函数 | 无 | 宿主 API |
| `src/result.ts` | 顶层统一返回对象与 Promise 包装 | 无 | 宿主 API、业务语义 |
| `tests/` | 验证导出函数行为 | `dist/` | `src/` 源码 |
| `docs/` | 文档索引、设计与目录约定 | 无 | 过程叙事 |

依赖方向固定为：消费方 → `package.json` 能力子路径 → `dist/` → Day.js 核心 / 插件 / 语言包或原生 `Promise` → 函数或 Dayjs 实例返回。`src/` 各能力之间不互相依赖；具体文件布局见[目录结构](directory-structure.md)。

## 3. 关键链路

### 3.1 子路径导入与调用

1. 消费方从 `js-utils-depot/dayjs` 导入 Dayjs 构造器，再按需要从 `js-utils-depot/dayjs/plugin/<名称>` 或 `js-utils-depot/dayjs/locale/<名称>` 引入插件与语言包。
2. `package.json` 的 `exports` 把每个能力映射到 `dist/` 下独立文件与类型声明。
3. 插件子路径在加载时执行 `dayjs.extend(...)`，把实例方法或静态方法挂到本包持有的 Day.js 实例；不引入就不注册、不进 bundle。
4. 时间默认英文；中文由 `js-utils-depot/dayjs/locale/zh-cn` 独立引入，调用方通过 `dayjs.locale('zh-cn')` 设置全局默认或用实例级 `.locale()` 隔离。

### 3.2 自有插件

当前自有插件：`overlaps`（半开区间重叠）、`month-cells`（固定周一起排的 6×7 月历）、`preset-range`（预设表达式转 `[Dayjs, Dayjs]`）、`time-unit`（时分秒步进与钳制）、`date-parts`（`partsOf` / `fromParts`，月份 1-12）、`valid-range`（`isValidRange`）、`calendar-caption`（中英文标题与周一起排表头）。`floorToPrecision` / `ceilToPrecision` 不单独提供，直接用 Day.js `startOf` / `endOf`。

### 3.3 零依赖异步等待

`js-utils-depot/delay` 导出 `delay(ms): Promise<void>`，在给定时长后 resolve，供消费方替代逐处手写的 `new Promise(resolve => setTimeout(resolve, ms))`。该子路径不依赖 dayjs，也不引入任何运行时第三方包；`setTimeout` 由模块内局部类型声明提供，不依赖 tsconfig 引入 DOM 或 Node 类型库。

### 3.4 统一返回对象

`js-utils-depot/result` 导出 `Result<T>` / `ResultError` 与两个函数。`Result` 三个字段恒有（`success`、`data: T`、`error: ResultError`），`createResult()` 给出默认值（成功、无数据、空错误），因此调用方可以逐项赋值（`result.success = false`、`result.error = { … }`），消费端直接 `if (!result.success)`，成功取 `result.data`、失败读 `result.error.message`，不需要 `!`、`?.` 或判定函数。`toResult(pending)` 只接收 `Promise`，`await` / `then` 归调用方；失败按结构归一成 `ResultError`——对象带 `kind` + `message` 就直接取（`statusCode` 落到 `code`、`data` 落到 `detail`），其余归 `unknown`。包内不识别 HTTP、flag 或登录态等业务语义，也不校验「成功时是否赋过 `data`」，该责任归调用方；与 `delay` 一样是源码顶层单文件子路径，不设包根出口。

## 4. 部署

| 组件 | 形态 | 副本 | 端口 |
|---|---|---|---|
| `dist/` | npm 包内 ESM 与类型声明 | 不适用 | 无 |

## 5. 不可破的约束

- 不设包根出口；`dayjs` 核心、每个官方插件、每个自有插件、每个语言包、每个独立函数各占一个子路径；禁止在入口统一注册全部插件或静态引入全部语言包。
- 时间默认英文；中文语言包独立引入，`zh-cn` 与 `en` 是内置范围，其他语言由调用方注册 locale 对象。
- 自定义时间能力以 Day.js 插件提供，实例方法支持链式调用，静态方法按 Day.js 插件模型导出；插件必须带类型声明。
- `dayjs` 锁 `1.11.23`；升级须评估插件兼容性与行为变化。
- 新增域或新子路径必须有明确需求，并同步更新 `docs/architecture/directory-structure.md` 与 `package.json` 的 `exports`。

## 6. 术语

| 术语 | 含义 | 别称 |
|---|---|---|
| 子路径 | `package.json` 的 `exports` 中按能力暴露的入口 | 能力出口 |
| core | `src/` 下不依赖宿主 API 的纯函数集合 | 基础层 |
| 插件 | 通过 `dayjs.extend()` 注册到本包 Day.js 实例上的实例方法或静态方法 | 能力扩展 |
| 社区化时间表达 | 由 `relative-time` 插件与语言包返回的「3分钟前」类文案 | 相对时间文案 |

## 更新日志

- 2026-11-26 16:58:56：补齐设计总览：模块边界、调用链路与不可破约束
- 2026-11-26 22:31:29：纠正零依赖口径：允许时间层引入成熟轻量库并按子路径暴露
- 2026-11-27 19:03:39：时间层改为 dayjs 命名：Day.js 核心、插件与语言包按能力子路径暴露
- 2026-11-30 12:26:26：补充 7 个自有插件与 floor/ceil 不单独提供的说明
- 2026-11-30 15:46:25：清理更新日志中的旧域命名残留
- 2026-11-30 16:20:15：移除 string 域与根入口兼容，包仅保留 dayjs 子路径
- 2026-11-30 21:16:29：清除系统上下文中残留的字符串纯函数描述
- 2026-12-16 17:25:59：新增 promise/delay 零依赖异步等待子路径
- 2026-12-16 20:17:36：delay 改为顶层独立子路径 ./delay，不再设 promise 域
- 2026-12-16 21:04:01：复核与源码一致：delay 顶层子路径、依赖方向改为各能力互不依赖
- 2026-12-18 16:25:16：新增 result 统一返回对象子路径及其边界说明
- 2026-12-18 16:32:56：result 改为源码顶层单文件子路径
- 2026-12-18 16:52:48：result 导出拆成同步组与 toResult，移除 attempt
- 2026-12-18 19:38:09：result 改为字段恒有 + 默认值（`createResult` / `toResult`），移除构造器与判定函数
