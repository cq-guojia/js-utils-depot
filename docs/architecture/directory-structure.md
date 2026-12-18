# 目录结构

## 2. 模块与依赖

| 模块 | 职责 | 依赖 | 不能依赖 |
|---|---|---|---|
| `src/dayjs/` | Day.js 核心转发、语言包注册、官方与自有插件注册 | `dayjs@1.11.23` | 宿主 API |
| `src/delay.ts` | 顶层零依赖异步等待函数 | 无 | 宿主 API |
| `src/result.ts` | 顶层统一返回对象与 Promise 包装 | 无 | 宿主 API、业务语义 |
| `tests/` | 与导出函数同名的行为测试 | 构建产物 `dist/` | `src/` 源码 |
| `docs/` | 文档索引、设计与目录约定 | 无 | 过程叙事 |

依赖方向固定为：消费方 → `package.json` 能力子路径 → `dist/` → Day.js 核心 / 插件 / 语言包或原生 `Promise` → `tests/` 验证。`src/` 各域之间不互相依赖。

```text
js-utils-depot/                                     # 包根
├── README.md                                       # 包说明、安装与设计入口
├── package.json                                    # 出口、脚本与依赖声明
├── tsconfig.json                                   # TypeScript 编译配置
├── pnpm-lock.yaml                                  # pnpm 锁文件
├── src/                                            # 源码目录
│   ├── dayjs/                                      # 基于 Day.js 的时间能力
│   │   ├── index.ts                                # Day.js 核心转发
│   │   ├── locale/                                 # 语言包，按需引入
│   │   │   └── zh-cn.ts                            # 中文语言包注册
│   │   └── plugin/                                 # 官方与自有插件，一插件一文件
│   │       ├── relative-time.ts                    # 官方相对时间插件
│   │       ├── duration.ts                         # 官方时长插件
│   │       ├── overlaps.ts                         # 区间重叠判断
│   │       ├── month-cells.ts                      # 6×7 月历网格
│   │       ├── preset-range.ts                     # 预设表达式转时间区间
│   │       ├── time-unit.ts                        # 时分秒步进与钳制
│   │       ├── date-parts.ts                       # 日期部件互转
│   │       ├── valid-range.ts                      # 区间有效性校验
│   │       └── calendar-caption.ts                 # 日历中英文标题与表头
│   ├── delay.ts                                    # 定时 resolve 的零依赖函数
│   └── result.ts                                   # 统一返回对象，无运行时依赖
├── tests/                                          # 与导出函数同名的测试
│   ├── dayjs.test.mjs                              # 核心、插件与中文包注册
│   ├── dayjs-custom.test.mjs                       # 7 个自有插件行为测试
│   ├── delay.test.mjs                              # delay 行为测试
│   ├── result.test.mjs                             # 默认值、字段改写与 toResult 的运行时行为
│   └── result.types.ts                             # 字段恒有与默认值的编译期断言
├── docs/                                           # 项目文档库
│   ├── README.md                                   # 文档索引
│   └── architecture/                               # 架构与设计文档
│       ├── overview.md                             # 设计总览
│       └── directory-structure.md                  # 目录结构约定
└── ledger/                                         # 任务台账
```

## 5. 不可破的约束

- 不设包根出口；`dayjs` 核心、每个官方插件、每个自有插件、每个语言包、每个独立函数各占一个文件与一个子路径；禁止在入口统一注册全部插件或静态引入全部语言包。
- 官方插件全部做成独立子路径，用哪个引哪个；会改变 Day.js 语义的插件也只在主动 import 时生效。
- 时间默认英文；`zh-cn` 语言包独立子路径引入；自定义时间能力写成插件并带类型声明。
- `dayjs` 锁 `1.11.23`；新增子路径或升级依赖须同步更新本文件、`docs/architecture/overview.md` 与 `package.json` 的 `exports`。

## 更新日志

- 2026-11-26 16:58:56：补齐源码、测试与文档的目录约定
- 2026-11-26 22:31:29：纠正零依赖口径：允许时间层引入成熟轻量库并按子路径暴露
- 2026-11-27 19:03:39：目录树改为 src/dayjs：核心、locale、plugin 各自独立子路径
- 2026-11-30 12:26:26：目录树补齐 7 个自有插件与新增测试文件
- 2026-11-30 15:46:25：清理更新日志中的旧域命名残留
- 2026-11-30 16:20:15：目录树移除 src/string 与 string 测试
- 2026-12-16 17:25:59：目录树与模块表新增 promise/delay 及对应测试
- 2026-12-16 20:17:36：目录树移除 promise 域，delay.ts 与 delay.test.mjs 移至顶层
- 2026-12-18 16:25:16：新增 result 域、./result 子路径与对应测试
- 2026-12-18 16:32:56：result 改为源码顶层单文件，移除域内 types.ts / index.ts
- 2026-12-18 16:52:48：result 拆成同步构造/判别与 toResult 两组导出，移除 attempt
- 2026-12-18 19:38:09：result 改为字段恒有 + 默认值，测试改为默认值与字段改写断言
