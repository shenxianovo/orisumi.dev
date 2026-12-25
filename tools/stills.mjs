// node tools/stills.mjs [地址]：给手机拍首页每一段的静止图（public/stills），再拍一张分享卡片。先 npm run dev。
import { spawn } from "node:child_process"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"

const page = process.argv[2] ?? "http://127.0.0.1:3022/", out = new URL("../public/", import.meta.url), port = 9417
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const dir = await mkdtemp(join(tmpdir(), "stills-"))
const chrome = spawn(process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "--use-angle=metal", "--hide-scrollbars", "--no-first-run", "--no-proxy-server", "--mute-audio", "about:blank"], { stdio: "ignore" })
process.on("exit", () => chrome.kill())
for (let i = 0; i < 80; i++) try { await fetch(`http://127.0.0.1:${port}/json/version`); break } catch { await sleep(100) }

const { webSocketDebuggerUrl } = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json()
const ws = new WebSocket(webSocketDebuggerUrl), waits = new Map()
await new Promise((r) => (ws.onopen = r))
ws.onmessage = ({ data }) => { const m = JSON.parse(data); if (m.id) { waits.get(m.id)(m.result ?? m.error); waits.delete(m.id) } }
let n = 0
const send = (method, params = {}) => new Promise((r) => { waits.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })) })
const size = (width, height, deviceScaleFactor) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: false })
const run = (expression) => send("Runtime.evaluate", { expression })
const style = (css) => run(`document.head.insertAdjacentHTML("beforeend", "<style>${css}</style>")`)
const shot = async (name, format, quality) => writeFile(new URL(name, out), Buffer.from((await send("Page.captureScreenshot", { format, quality })).data, "base64"))

await mkdir(new URL("stills/", out), { recursive: true })
await size(1200, 630, 1) // wide enough for the scene itself to come, and not only pictures of it
await send("Page.enable")
await send("Page.navigate", { url: page })
await sleep(7000)
await style(".home nav, .home header a, .home section p { display: none !important }")
await sleep(500)
await shot("card.jpg", "jpeg", 86)
await style(".home * { visibility: hidden !important }")
await size(390, 844, 2)
for (const [i, ms] of [3000, 7600, 9000, 5000, 4000].entries()) {
  await run(`document.querySelectorAll("section")[${i}].scrollIntoView({ behavior: "instant" })`)
  await sleep(ms)
  await shot(`stills/${i}.webp`, "webp", 82)
}
chrome.kill(); await sleep(300); await rm(dir, { recursive: true, force: true }).catch(() => {})
process.exit(0)
