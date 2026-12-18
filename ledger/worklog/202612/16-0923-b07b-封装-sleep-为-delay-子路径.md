# 20261216-0923-b07b-封装-sleep-为-delay-子路径: 封装 sleep 为 delay 子路径

- **Tags**: sleep, delay, 子路径
- **Status**: done · 2026-12-18 11:41:51 · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6
- **Created**: 2026-12-16 09:23:58 · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6
- **Sealed**: 2026-12-18 11:41:51 · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6

<!-- Header lines are maintained by the script, fixed order: Tags → Status → Created → Sealed.
     The `- **Tags**: …` line is inserted at the top by new --tags; omitted when there are no tags
     (category goes to the ledger and history only, never into this document).
     The `- **Sealed**: …` line is appended on close. -->

## Background

- 触发原话（2026-12-16）：「其他都不建议报对吧，只做这个 sleep 对吧？那就只做这个，建个新任务，把目标和需求写清楚，然后开始做。」
- 前一轮已解包核对 `koc-common-return@2.0.12` / `koc-common-string@1.0.53` / `koc-common-utils@1.0.0` / `koc-common-sleep@1.0.5`，结论是四个都不引；其中 `koc-common-sleep` 的实现只有 `new Promise(resolve => setTimeout(resolve, time))`，却带 CJS 产物与 `babel-runtime` 运行时依赖，不值得作为依赖引入，只借「封装 sleep」这个需求自己写。
- 旧决议 `ledger/worklog/202611/26-0817-372e-确定底层框架与工具域方案.md:41`：sleep 早期退出最低范围，标记「有需求了再到你家，后续单独立项；sleep 若做，按 es-toolkit 的 Promise 模块形态落 `./promise/delay`，本轮不建」。本次用户给出明确需求，触发单独立项。

## To Do

- 目标：新增公开子路径 `js-utils-depot/delay`，导出 `delay(ms: number): Promise<void>`，消费方无需再逐处手写 `new Promise(resolve => setTimeout(resolve, ms))`。
- 需求 1（形态）：源码顶层一函数一文件 `src/delay.ts`，不建中间域、不设 barrel、不设包根出口；`package.json` 的 `exports` 增加 `./delay`（`types` + `import` 双入口），ESM 与 `.d.ts` 均由现有 `tsc` 流程产出。
- 需求 2（依赖）：零新增运行时依赖，只用 `Promise` 与 `setTimeout`；不引 `koc-common-sleep`、`es-toolkit` 或任何第三方包。
- 需求 3（行为）：`delay(ms)` 返回 `Promise<void>`，按给定毫秒数后 resolve；测试覆盖「返回 Promise」「不早于设定时长 resolve」。不引入取消、AbortSignal、进度回调等额外参数。
- 需求 4（文档）：同步更新 `docs/architecture/overview.md`、`docs/architecture/directory-structure.md` 与根 `README.md`，按 koc-code-docwriter 追加更新日志并跑 `check`。
- 需求 5（验收边界）：只跑 `pnpm run check` 与基础代码检查，不做下游/小程序 bundle 验证；不 bump 版本、不打 tag、不发版——用户本轮只授权「开始做」，未授权发版。
- 不做：不引其余四个包中的任何一个；不改 `dayjs` 域源码与既有子路径。
- 当前状态：实现与自检完成，待用户验收。

## Next

- 用户验收看四项：`pnpm run check`（12 项测试）、docwriter `check`（2 篇文档）、codelint（6 层）、`node --input-type=module -e "import { delay } from 'js-utils-depot/delay'; await delay(20)"` 自引用导入；确认后再由用户决定是否发版。

## Process

- 包内容证据（2026-12-16，解包 npm tarball）：`koc-common-sleep@1.0.5` 的 `dist/index.js` 仅导出一个 `function (time) { return new Promise(...) }`，`package.json` 依赖 `babel-runtime@^6.26.0`；`koc-common-utils@1.0.0` 只是 `ReturnValue`/`StringUtils`/`MysqlHelper`/`RedisHelper` 四个 `require` 的 barrel；`koc-common-string@1.0.53` 依赖 `crypto-js` 与 `qs`；`koc-common-return@2.0.12` 是可变类 `KOCReturn` 且依赖 `@babel/runtime`。
- 既有决议证据：`docs/architecture/overview.md:46` 规定新增子路径须同步目录结构与 `package.json` exports；`docs/architecture/directory-structure.md:47-50` 规定一能力一文件一子路径、禁止 barrel；`ledger/worklog/202611/26-0817-372e-确定底层框架与工具域方案.md:41` 早期指定形态为 `./promise/delay`，该指定已被本次用户纠正覆盖。
- 当前基线（2026-12-16）：git HEAD `20873cf`，工作区干净；npm `latest` 仍为 `0.1.6`，7 个 dayjs 自有插件尚未发版——本任务不处理该发版缺口。
- 命名纠正（2026-12-16）：首版按旧决议落 `./promise/delay`；用户指出 `promise` 是语言机制名、不是能力域分类。对照成熟库后给出三案：`./delay`（顶层独立函数）、`./function/delay`（Lodash Function 类先例）、`./utils/delay`（兜底桶）；用户拍板顶层独立函数。依据是本库约束「每个独立函数各占一个子路径」已覆盖单函数场景，无需为唯一函数先建域；且改名前未发版、无消费方，零兼容成本。
- 实现（2026-12-16）：`src/delay.ts:1` 用模块内 `declare const setTimeout` 补类型，第 4 行导出 `delay`；`package.json` 的 `exports` 增加 `./delay` 的 `types` / `import` 双入口；`tests/delay.test.mjs` 两条用例；根 README 与两篇架构文档同步。首轮 `pnpm run check` 报 `TS2304: Cannot find name 'setTimeout'`，根因是 tsconfig `lib` 仅 `ES2020`、不含 DOM/Node 类型；用模块内局部 ambient 声明修复，不引 `@types/node`、不改 tsconfig。
- 验证（2026-12-16）：改名后 `pnpm run check` 12 项测试全过；docwriter `check` 2 篇全过；codelint 6 个文件六层全过；`dist/delay.js` 与 `.d.ts` 已生成；包自引用 `import { delay } from 'js-utils-depot/delay'` 实测 20ms 等待后 resolve（耗时 21ms）；旧 `src/promise/`、`tests/promise-delay.test.mjs`、`dist/promise/` 已删除，全仓无 `promise/delay` 代码或文档残留（仅历史 worklog 与 changelog 保留旧记录）。

## Conclusion

- 已交付：`js-utils-depot/delay` 子路径，导出 `delay(ms): Promise<void>`，零运行时依赖，带类型声明、两条行为测试与同步文档；未引任何第三方包，未改 dayjs 域。
- 未做 / 留待用户决定：版本未 bump、未打 tag、未发版；npm `latest` 仍是 `0.1.6`，7 个 dayjs 自有插件的既有发版缺口也未处理。下游 / 小程序 bundle 验证不在授权范围。
- 附带发现：`dist/` 下还有 `index.js` / `index.d.ts` / `string.js` / `string.d.ts` 等 string 域移除前的旧产物（git 不跟踪，但 `files: ["dist"]` 发版会带上）；本轮未清理，需用户明确授权。

## Execution Log

<!-- Maintained by the script: appended by new / claim / set / release / log / close. Do not edit.
     Backfill with: progress log --id 20261216-0923-b07b-封装-sleep-为-delay-子路径 --note "...". -->
- 2026-12-16 09:23:58 · new · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6 · created and claimed
- 2026-12-16 09:24:35 · log · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6 · 写入目标与需求：新增 ./promise/delay 子路径导出 delay(ms)，零新增运行时依赖、一函数一文件、同步文档、仅本仓自检不发布
- 2026-12-16 09:26:34 · log · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6 · 已交付待验收：./promise/delay 落地并通过 pnpm run check 12 项、docwriter check、codelint 六层与包自引用导入；未 bump、未发版
- 2026-12-16 12:18:09 · log · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6 · 按用户纠正把 ./promise/delay 改为顶层 ./delay：迁移源码/测试、改 exports 与文档，重新验证 12 项测试、docwriter、codelint 与自引用导入全过
- 2026-12-16 13:04:14 · log · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6 · 发版准备完成：文档复核与 changelog 已补，版本升至 0.1.7，pnpm check 12 项、docwriter、codelint 全过
- 2026-12-18 11:41:51 · close · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6 · sealed: delay 子路径已随 v0.1.7 发版；本轮收尾结案，版本推进至 0.2.0
