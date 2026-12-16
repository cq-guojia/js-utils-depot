# 20261216-0923-b07b-封装-sleep-为-delay-子路径: 封装 sleep 为 delay 子路径

- **Tags**: sleep, delay, 子路径
- **Status**: doing · 2026-12-16 09:24:35 · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6
- **Created**: 2026-12-16 09:23:58 · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6

<!-- Header lines are maintained by the script, fixed order: Tags → Status → Created → Sealed.
     The `- **Tags**: …` line is inserted at the top by new --tags; omitted when there are no tags
     (category goes to the ledger and history only, never into this document).
     The `- **Sealed**: …` line is appended on close. -->

## Background

- 触发原话（2026-12-16）：「其他都不建议报对吧，只做这个 sleep 对吧？那就只做这个，建个新任务，把目标和需求写清楚，然后开始做。」
- 前一轮已解包核对 `koc-common-return@2.0.12` / `koc-common-string@1.0.53` / `koc-common-utils@1.0.0` / `koc-common-sleep@1.0.5`，结论是四个都不引；其中 `koc-common-sleep` 的实现只有 `new Promise(resolve => setTimeout(resolve, time))`，却带 CJS 产物与 `babel-runtime` 运行时依赖，不值得作为依赖引入，只借「封装 sleep」这个需求自己写。
- 旧决议 `ledger/worklog/202611/26-0817-372e-确定底层框架与工具域方案.md:41`：sleep 早期退出最低范围，标记「有需求了再到你家，后续单独立项；sleep 若做，按 es-toolkit 的 Promise 模块形态落 `./promise/delay`，本轮不建」。本次用户给出明确需求，触发单独立项。

## To Do

- 目标：新增公开子路径 `js-utils-depot/promise/delay`，导出 `delay(ms: number): Promise<void>`，消费方无需再逐处手写 `new Promise(resolve => setTimeout(resolve, ms))`。
- 需求 1（形态）：一函数一文件 `src/promise/delay.ts`，不建 barrel、不设包根出口；`package.json` 的 `exports` 增加 `./promise/delay`（`types` + `import` 双入口），ESM 与 `.d.ts` 均由现有 `tsc` 流程产出。
- 需求 2（依赖）：零新增运行时依赖，只用 `Promise` 与 `setTimeout`；不引 `koc-common-sleep`、`es-toolkit` 或任何第三方包。
- 需求 3（行为）：`delay(ms)` 返回 `Promise<void>`，按给定毫秒数后 resolve；测试覆盖「返回 Promise」「不早于设定时长 resolve」。不引入取消、AbortSignal、进度回调等额外参数。
- 需求 4（文档）：同步更新 `docs/architecture/overview.md`、`docs/architecture/directory-structure.md` 与根 `README.md`，按 koc-code-docwriter 追加更新日志并跑 `check`。
- 需求 5（验收边界）：只跑 `pnpm run check` 与基础代码检查，不做下游/小程序 bundle 验证；不 bump 版本、不打 tag、不发版——用户本轮只授权「开始做」，未授权发版。
- 不做：不引其余四个包中的任何一个；不改 `dayjs` 域源码与既有子路径。

## Next

- 新建 `src/promise/delay.ts:1`，导出 `delay(ms: number): Promise<void>`；随后在 `package.json:15` 的 `exports` 中增加 `./promise/delay`。

## Process

- 包内容证据（2026-12-16，解包 npm tarball）：`koc-common-sleep@1.0.5` 的 `dist/index.js` 仅导出一个 `function (time) { return new Promise(...) }`，`package.json` 依赖 `babel-runtime@^6.26.0`；`koc-common-utils@1.0.0` 只是 `ReturnValue`/`StringUtils`/`MysqlHelper`/`RedisHelper` 四个 `require` 的 barrel；`koc-common-string@1.0.53` 依赖 `crypto-js` 与 `qs`；`koc-common-return@2.0.12` 是可变类 `KOCReturn` 且依赖 `@babel/runtime`。
- 既有决议证据：`docs/architecture/overview.md:46` 规定新增子路径须同步目录结构与 `package.json` exports；`docs/architecture/directory-structure.md:47-50` 规定一能力一文件一子路径、禁止 barrel；`ledger/worklog/202611/26-0817-372e-确定底层框架与工具域方案.md:41` 指定形态为 `./promise/delay`。
- 当前基线（2026-12-16）：git HEAD `20873cf`，工作区干净；npm `latest` 仍为 `0.1.6`，7 个 dayjs 自有插件尚未发版——本任务不处理该发版缺口。

## Conclusion

- 暂无结论；实现与自检完成后填写。

## Execution Log

<!-- Maintained by the script: appended by new / claim / set / release / log / close. Do not edit.
     Backfill with: progress log --id 20261216-0923-b07b-封装-sleep-为-delay-子路径 --note "...". -->
- 2026-12-16 09:23:58 · new · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6 · created and claimed
- 2026-12-16 09:24:35 · log · @GuoJia-Agent · 8d557c6d-7c93-43ac-8c73-5d623e82e1c6 · 写入目标与需求：新增 ./promise/delay 子路径导出 delay(ms)，零新增运行时依赖、一函数一文件、同步文档、仅本仓自检不发布
