import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const configPath = path.join(root, 'tsconfig.json')

function fail(message) {
  console.error(`[emit-cjs] ${message}`)
  process.exit(1)
}

const config = ts.readConfigFile(configPath, ts.sys.readFile)
if (config.error) fail(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'))
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root)
for (const error of parsed.errors) fail(ts.flattenDiagnosticMessageText(error.messageText, '\n'))

const program = ts.createProgram(parsed.fileNames, {
  ...parsed.options,
  module: ts.ModuleKind.CommonJS,
  moduleResolution: ts.ModuleResolutionKind.Node10,
  declaration: false,
  // dayjs 的 CJS 出口没有 .default，必须走 __importDefault 才能拿到构造器。
  esModuleInterop: true,
})
const outputs = []
const result = program.emit(undefined, (fileName, text) => outputs.push({ fileName, text }))
const errors = [...ts.getPreEmitDiagnostics(program), ...result.diagnostics]
  .filter((diagnostic) => diagnostic.category === ts.DiagnosticCategory.Error)
for (const error of errors) fail(ts.flattenDiagnosticMessageText(error.messageText, '\n'))

for (const { fileName, text } of outputs) {
  if (!fileName.endsWith('.js')) continue
  // 包是 type: module，.js 会被当 ESM；相对引用也要一起改指向 .cjs。
  const rewritten = text.replace(
    /(\brequire\(\s*['"])(\.[^'"]*?)\.js(['"]\s*\))/g,
    (_, head, specifier, tail) => `${head}${specifier}.cjs${tail}`,
  )
  const target = path.resolve(root, `${fileName.slice(0, -3)}.cjs`)
  mkdirSync(path.dirname(target), { recursive: true })
  writeFileSync(target, rewritten)
}
