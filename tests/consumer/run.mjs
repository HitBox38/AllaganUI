// Installs the built registry into an independent Next app the way a user
// would, compiles it and looks at the result in Chromium.
//
//   pnpm test:consumer                    the committed fixture, frozen lockfile
//   pnpm test:consumer --live             a new app from `shadcn@latest init`
//   pnpm test:consumer --keep             leave the app on disk to look at
//   pnpm test:consumer --registry <dir>   install from another build than public/r
//
// Network: npm, ui.shadcn.com (the CLI reads its base color from there) and
// Google Fonts (`next build` downloads the five families).

import assert from "node:assert/strict"
import { spawn, spawnSync } from "node:child_process"
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { basename, join, resolve } from "node:path"
import { parseArgs } from "node:util"
import { checkInBrowser } from "./browser.mjs"
import { pageSource } from "./page.mjs"
import { readTheme } from "./theme.mjs"

const { values: options } = parseArgs({
  // `pnpm test:consumer -- --live` passes the `--` along.
  args: process.argv.slice(2).filter((arg) => arg !== "--"),
  options: {
    live: { type: "boolean", default: false },
    keep: { type: "boolean", default: false },
    registry: { type: "string", default: "public/r" },
  },
})

const root = resolve(import.meta.dirname, "../..")
const fixture = join(import.meta.dirname, "fixture")
const registryDir = resolve(root, options.registry)
const windows = process.platform === "win32"
const MINUTE = 60_000

const { items } = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"))
const components = items
  .filter((item) => item.type === "registry:ui")
  .map((item) => item.name)
const fonts = items.filter((item) => item.type === "registry:font")
const theme = readTheme(join(root, "registry/allagan/theme/allagan.css"))

const temp = realpathSync.native(mkdtempSync(join(tmpdir(), "allagan-")))
const app = join(temp, "app")
const read = (path) => readFileSync(join(app, path), "utf8")

const children = new Set()

function kill(child) {
  if (windows) spawnSync("taskkill", ["/pid", child.pid, "/T", "/F"])
  else
    try {
      process.kill(-child.pid, "SIGKILL")
    } catch {
      // Already gone.
    }
}

// Runs on every way out, so nothing outlives the test.
process.on("exit", () => {
  children.forEach(kill)
  if (options.keep) console.log(`Kept ${temp}`)
  else rmSync(temp, { recursive: true, force: true, maxRetries: 10 })
})
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => process.exit(1))

/** Starts a command in the app. `until` ends the wait at the first match in its output and leaves it running. */
function run(command, args, { cwd = app, timeout = 2 * MINUTE, until } = {}) {
  const line = [basename(command), ...args].join(" ")
  return new Promise((resolve, reject) => {
    // pnpm is a .cmd file on Windows, which only a shell can start.
    const shell = windows && command === "pnpm"
    const child = spawn(shell ? line : command, shell ? [] : args, {
      cwd,
      shell,
      // Its own process group, so a timeout takes its children too.
      detached: !windows,
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    })
    children.add(child)
    let output = ""
    const fail = (reason) => {
      clearTimeout(timer)
      reject(
        new Error(`\`${line.slice(0, 300)}\` ${reason}\n\n${output.trim()}`)
      )
    }
    const timer = setTimeout(() => {
      kill(child)
      fail(`timed out after ${timeout / 1000} s`)
    }, timeout)
    const onData = (chunk) => {
      output += chunk
      const match = until?.exec(output)
      if (!match) return
      clearTimeout(timer)
      resolve(match[0])
    }
    child.stdout.on("data", onData)
    child.stderr.on("data", onData)
    child.on("error", (error) => fail(error.message))
    child.on("close", (code) => {
      children.delete(child)
      if (code !== 0 || until) return fail(`exited with ${code}`)
      clearTimeout(timer)
      resolve(output)
    })
  })
}

const node = (script, args, settings) =>
  run(process.execPath, [script, ...args], settings)
const next = (args, settings) =>
  node(join(app, "node_modules/next/dist/bin/next"), args, settings)
const shadcn = (args, settings) =>
  options.live
    ? run("pnpm", ["dlx", "shadcn@latest", ...args], settings)
    : node(join(root, "node_modules/shadcn/dist/index.js"), args, settings)
const add = (names) =>
  shadcn([
    "add",
    ...names.map((name) => `@allagan/${name}`),
    "--yes",
    "--overwrite",
  ])

const installed = () => readdirSync(join(app, "components/ui")).sort()
const filesOf = (names) => names.map((name) => `${name}.tsx`).sort()

/** The CLI runs `pnpm add`, which would float anything the fixture doesn't lock. */
function assertLocked() {
  if (options.live) return
  for (const file of ["package.json", "pnpm-lock.yaml"])
    assert.equal(
      read(file).replaceAll("\r\n", "\n"),
      readFileSync(join(fixture, file), "utf8").replaceAll("\r\n", "\n"),
      `shadcn add changed the app's ${file}: a component needs a package, or a version, that tests/consumer/fixture doesn't have. Declare it there and run \`pnpm install --lockfile-only\` in the fixture.`
    )
}

let failed
async function step(name, action) {
  if (failed) return
  const start = performance.now()
  try {
    const result = await action()
    const seconds = ((performance.now() - start) / 1000).toFixed(1)
    console.log(`ok   ${seconds.padStart(5)} s  ${name}`)
    return result
  } catch (error) {
    failed = true
    console.error(`FAIL at "${name}"\n\n${error.message}`)
  }
}

const server = createServer((request, response) => {
  try {
    const file = basename(new URL(request.url, "http://localhost").pathname)
    response.end(readFileSync(join(registryDir, file)))
  } catch {
    response.writeHead(404).end()
  }
})

const started = performance.now()

if (options.live)
  await step("shadcn@latest init --base ui-sdk", async () => {
    const args =
      "init --template next --base ui-sdk --preset nova --no-monorepo --name app --yes"
    const output = await shadcn(args.split(" "), {
      cwd: temp,
      timeout: 6 * MINUTE,
    })
    // A question it can't ask here ends the CLI without an error.
    assert.ok(
      existsSync(join(app, "components.json")),
      `shadcn init made no app\n\n${output}`
    )
  })
else
  await step("install the fixture, frozen", () => {
    cpSync(fixture, app, { recursive: true })
    return run("pnpm", ["install", "--frozen-lockfile"], {
      timeout: 5 * MINUTE,
    })
  })

await step("serve the registry", async () => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  const config = JSON.parse(read("components.json"))
  config.registries = {
    "@allagan": `http://127.0.0.1:${server.address().port}/{name}.json`,
  }
  writeFileSync(join(app, "components.json"), JSON.stringify(config, null, 2))
})

await step("add hotbar alone: its dependencies come with it", async () => {
  const before = options.live ? installed() : []
  await add(["hotbar"])
  assertLocked()
  assert.deepEqual(
    installed().filter((file) => !before.includes(file)),
    filesOf(["action-slot", "hotbar"]),
    "installing hotbar should bring action-slot and nothing else"
  )
  const layout = read("app/layout.tsx")
  assert.deepEqual(
    fonts
      .map((item) => item.font.variable)
      .filter((variable) => !layout.includes(`'${variable}'`)),
    [],
    "fonts missing from app/layout.tsx"
  )
  const css = read("app/globals.css")
  assert.deepEqual(
    Object.keys(theme.blocks).filter(
      (selector) => !css.includes(`${selector} {`)
    ),
    [],
    "theme blocks missing from app/globals.css"
  )
})

// Named like in the site's commands: only a named theme replaces the tokens the app already has.
await step("add the theme and every component", async () => {
  await add(["theme-allagan", ...components])
  assertLocked()
  assert.deepEqual(installed(), filesOf(components))
  for (const file of installed())
    assert.doesNotMatch(
      read(`components/ui/${file}`),
      /@\/registry\//,
      `${file} still imports from @/registry`
    )
})

await step("tsc --noEmit", async () => {
  writeFileSync(join(app, "app/page.tsx"), pageSource(components))
  await next(["typegen"])
  await node(join(app, "node_modules/typescript/bin/tsc"), ["--noEmit"])
})

await step("next build", () => next(["build"], { timeout: 5 * MINUTE }))

const url = await step("next start", () =>
  next(["start", "--hostname", "127.0.0.1", "--port", "0"], {
    timeout: MINUTE,
    until: /http:\/\/127\.0\.0\.1:\d+/,
  })
)

await step("look at it in Chromium", () =>
  checkInBrowser(url, { theme, fonts, count: components.length })
)

server.close()
const total = ((performance.now() - started) / 1000).toFixed(1)
console.log(`${failed ? "Failed" : "Passed"} after ${total} s`)
process.exit(failed ? 1 : 0)
