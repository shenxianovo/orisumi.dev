// node tools/rewrite.mjs <原始快照目录> <names.mjs>：把真实的日子改写成 public/data。
// names.mjs 不进仓库，写着哪些应用以真名出现、在记录里叫什么，和日期挪几天：
//   export const apps = { "Google Chrome": ["chrome"] }, daysBack = 7, zoneHours = 8
//
// 保留：什么时候在用设备、常见应用各用了多久、心率、睡眠、步数、每个键按了多少次、对局。
// 换掉：所有文字、人名、网址、设备名和日期。不在名单里的一律不出现。
// 打乱：按键的先后和节奏、点击的位置、发帖看视频在哪天哪刻、哪局打的哪张图。这些在别处有公开的时刻，照搬就能对出真实日期。
// 编号都按改写后的时刻重排，免得留下原来的顺序。
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises"
import { randomInt } from "node:crypto"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { errands, follow, talks } from "./corpus/talks.mjs"
import * as things from "./corpus/things.mjs"

const [, , from, list] = process.argv
if (!from || !list) throw new Error("需要原始快照目录和 names.mjs")
const c = { ...things, ...(await import(pathToFileURL(resolve(list)))) }
const out = new URL("../public/data/", import.meta.url)
const load = async (name) => JSON.parse(await readFile(`${from}/${name}.json`, "utf8"))
const files = await readdir(from)
const all = async (kind) => Promise.all(files.filter((f) => f.startsWith(`${kind}-`)).sort().map((f) => load(f.slice(0, -5))))

// ---- 时间：换成「墙上的时刻」，不带时区，日期整体挪开 ----

const [zone, back] = [c.zoneHours * 3_600_000, c.daysBack * 86_400_000] // 快照按这个时区切日，它没有夏令时
const wall = (ms) => Math.round(ms + zone - back)
const dateOf = (at) => new Date(at - 6 * 3_600_000).toISOString().slice(0, 10)
const moved = (date) => new Date(Date.parse(date) - back).toISOString().slice(0, 10)
const startOf = (date) => Date.parse(date) + 6 * 3_600_000
const dates = files.filter((f) => f.startsWith("windows-")).map((f) => moved(f.slice(8, 18))).sort()
const [begin, end] = [startOf(dates[0]), startOf(dates.at(-1)) + 86_400_000]
const inside = (at) => at >= begin && at < end
const pressedFrom = "2026-11-05" // 更早的日子不带按键，免得文件太大
const featured = "2026-12-06" // 首页打开的那天，每样都要有一些

// ---- 换名字 ----

const shuffle = (list) => { const l = [...list]; for (let i = l.length - 1; i > 0; i--) { const j = randomInt(i + 1); [l[i], l[j]] = [l[j], l[i]] } return l }
// 一副牌：发完再洗，相邻的不会一样。
const deck = (list) => { let rest = [], last; return () => { if (!rest.length) { rest = shuffle(list); if (rest.length > 1 && rest.at(-1) === last) rest.unshift(rest.pop()) } return (last = rest.pop()) } }
const once = (make) => { const known = new Map(); return (key) => { if (!known.has(key)) known.set(key, make(key)); return known.get(key) } }

const known = new Map(Object.entries(c.apps).flatMap(([name, list]) => [name, ...list].map((n) => [n.toLowerCase(), name])))
const unlisted = new Map()
const spent = new Map()
const appOf = (name) => {
  if (!name) return ""
  const found = known.get(name.toLowerCase())
  if (found) return found
  unlisted.set(name, spent.get(name) ?? 0)
  return (spent.get(name) ?? 0) > 1.5 * 3_600_000 ? c.busy : c.other
}
const idOf = (name) => name.toLowerCase()

const deviceOf = (() => {
  const list = [{ key: "d1", name: "mac-mini", phone: false }, { key: "d2", name: "desktop", phone: false }, { key: "d3", name: "laptop", phone: false }, { key: "d4", name: null, phone: true }]
  const of = new Map()
  return { list, of, get: (key) => { if (!of.has(key)) throw new Error("没见过的设备"); return of.get(key) } }
})()

// ---- 对话：每个会话领一段，说完接着说同一个项目的，再不够就是短句 ----

const byFolder = Map.groupBy(talks, (t) => t[0])
const sessions = new Map() // 一个真实会话 → 几段虚构的，隔了一天半或拖过两周就另起一段
let told = 0
function sessionAt(id, key, at) {
  const parts = sessions.get(id) ?? sessions.set(id, []).get(id), last = parts.at(-1)
  if (last && at - last.to < 36 * 3_600_000 && at - last.from < 14 * 86_400_000) { last.to = at; return last }
  const chapter = talks[told++ % talks.length], [folder, title] = chapter
  const more = byFolder.get(folder), i = more.indexOf(chapter)
  const lines = [...more.slice(i), ...more.slice(0, i)].flatMap((t) => t[2]), short = deck(follow)
  let next = 0
  const part = { id: `${key} s${told}`, title, folder, from: at, to: at, say: () => (next > 0 && (next >= lines.length || randomInt(100) < 22) ? short()[0] : lines[next++][0]) }
  parts.push(part)
  return part
}
const sent = once((id) => ({ id: `${id.split(" ")[0]} t${randomInt(1e9)}`, title: errands[randomInt(errands.length)], folder: talks[randomInt(talks.length)][0] }))
const aboutOf = (id, date) => sessions.get(id)?.findLast((p) => p.from < startOf(date) + 86_400_000) ?? sent(id)

const inventory = await load("inventory")
// 还在用的那台 Mac 和那台 Windows 各算一台，以前用过的都算同一台笔记本。
const latest = inventory.devices.map((d) => d.last).sort().at(-1)
for (const d of inventory.devices) deviceOf.of.set(d.key, d.phone ? 3 : d.last !== latest ? 2 : d.key.startsWith("macos:") ? 0 : 1)

const months = new Map()
const monthOf = (date) => { const m = date.slice(0, 7); if (!months.has(m)) months.set(m, { days: [], messages: [], nights: [], sites: {}, tracks: { x: [], bilibili: [], rooms: [], matches: [], browser: [], liked: [] } }); return months.get(m) }

// ---- 每天用了什么 ----

const round = (n, k = 1) => Math.round(n * k) / k
const sums = (o) => { const r = {}; for (const [name, ms] of Object.entries(o ?? {})) { const app = appOf(name); r[app] = (r[app] ?? 0) + ms } for (const k in r) r[k] = Math.round(r[k]); return r }
const activity = await all("activity")
for (const { days } of activity) for (const d of days) for (const list of [d.apps, d.unsureApps]) for (const [name, ms] of Object.entries(list)) spent.set(name, (spent.get(name) ?? 0) + ms)
const names = {}
for (const { days } of activity) for (const d of days) {
  const longest = {}
  for (const [name, { at, ms }] of Object.entries(d.longest)) { const app = appOf(name); if (!(longest[app]?.ms > ms)) longest[app] = { at: wall(at), ms: Math.round(ms) } }
  const day = {
    date: moved(d.date), share: d.share.map((v) => round(v, 1000)), activeMs: Math.round(d.activeMs), estimatedMs: Math.round(d.estimatedMs),
    apps: sums(d.apps), unsureApps: sums(d.unsureApps), longest, used: d.used.map((u) => u && sums(u)), fronts: d.fronts.map((f) => f && appOf(f)),
    held: d.held.map(Number), unsure: d.unsure.map(Number), others: d.others.map((o) => o.map((s) => [appOf(s.app), Number(s.phone)])),
  }
  for (const name of [...Object.keys(day.apps), ...Object.keys(day.unsureApps)]) if (name) names[idOf(name)] = name
  // 几个应用并成一个以后，五分钟里不会用得比五分钟久。
  for (const used of day.used) for (const app in used) if (used[app] > 300_000) { day.apps[app] -= used[app] - 300_000; used[app] = 300_000 }
  monthOf(day.date).days.push(day)
}
const nameOfId = new Map(activity.flatMap((a) => Object.entries(a.names)))

// ---- 说过的话 ----

const said = (await all("messages")).flat().sort((a, b) => a.at - b.at)
const seen = new Set()
let n = 0
for (const m of said) {
  if (seen.has(m.id)) continue
  seen.add(m.id)
  const at = wall(m.at)
  if (!inside(at)) continue
  const s = sessionAt(m.talk, m.key, at)
  monthOf(dateOf(at)).messages.push([++n, at, s.id, s.title, s.folder, s.say()])
}

// ---- 睡眠、轨道、网站 ----

const clipped = (stages) => stages.map((t) => ({ start: Math.max(begin, wall(t.start)), end: Math.min(end, wall(t.end)), stage: t.stage })).filter((t) => t.end > t.start)
for (const night of (await all("nights")).flat()) {
  const stages = clipped(night.stages), date = moved(night.date)
  if (!stages.length) continue
  const cut = night.stages.some((t) => !inside(wall(t.end) - 1))
  monthOf(date).nights.push({ date, asleepMs: cut ? stages.reduce((n, t) => n + (t.stage === "awake" ? 0 : t.end - t.start), 0) : night.asleepMs, stages })
}
const [person, post, reply, video, channel, file, kept, folder] = [c.people, c.posts, c.replies, c.videos, c.channels, c.files, c.bookmarks, c.folders].map(deck)
const world = once(deck(c.worlds))
// 同一个人每天换一个名字，看不出谁和谁常在一起。
const guests = once(() => { const names = deck(c.people); let n = 0; return once(() => names() + (n++ < c.people.length ? "" : "_")) })
const spaced = (...parts) => parts.filter(Boolean).join("　")
const make = {
  x: (kind, p) => {
    const act = /^(收到回复|被引用|被提到|回复|引用|转帖)/.exec(p.note)?.[1], answer = act && act !== "转帖" && act !== "引用"
    return { text: answer ? reply() : post(), note: act ? `${act} ${person()}` : "", ...(p.of && { of: post() }) }
  },
  bilibili: (kind, p) => {
    if (kind === "comment") return { text: reply(), note: spaced(`回复 ${person()}`, video()) }
    if (kind === "received") return { text: reply(), note: `收到回复 ${person()}`, of: reply() }
    const how = kind === "coin" ? "投币 1" : kind === "favorite" ? `收藏到 ${folder()}` : (/(?:^|　)(看完|看到 \d{1,3}%)(?:　|$)/.exec(p.note)?.[1] ?? "")
    return { text: video(), note: kind === "watch" ? spaced(channel(), how, p.phone && "手机") : spaced(how, channel()), ...(p.phone && { phone: true }) }
  },
  browser: (kind) => (kind === "download" ? { text: file(), note: "下载" } : { text: kept(), note: "书签" }),
  liked: (kind, p) => (p.note.startsWith("B站") ? { text: video(), note: spaced("B站", channel()) } : { text: post(), note: spaced("X", kind === "bookmark" && "书签", person()) }),
}
const kinds = /^(post|received|like|bookmark|watch|coin|favorite|comment|download|bookmark_added)\b/
const had = new Set(), tracks = await all("tracks"), fresh = (p) => !had.has(p.id) && had.add(p.id) && inside(wall(p.at))
const placed = [] // [哪条轨道, 一条]
for (const key of ["x", "bilibili", "browser", "liked"]) {
  const groups = [...Map.groupBy(tracks.flatMap((t) => t[key]).filter(fresh), (p) => dateOf(wall(p.at)))].sort((a, b) => b[1].length - a[1].length)
  for (const [m, list] of Map.groupBy(groups, ([date]) => date.slice(0, 7))) {
    // 同一个月里换到另一天去，时刻落在那天用着设备的时候。
    const days = months.get(m).days.map((d) => [d.date, d.share.flatMap((v, i) => (v > 0.2 || d.fronts[i] ? [i] : []))]).filter(([, busy]) => busy.length > 12)
    if (!days.length) continue
    const homes = shuffle(days).sort((a, b) => Number(b[0] === featured) - Number(a[0] === featured))
    for (const [i, [, rows]] of list.entries()) {
      const [date, busy] = homes[i % homes.length]
      const times = rows.map(() => startOf(date) + busy[randomInt(busy.length)] * 300_000 + randomInt(300_000)).sort((a, b) => a - b)
      for (const [j, p] of rows.entries()) placed.push([key, { at: times[j], ...make[key](kinds.exec(p.id)?.[1], p), url: null, ...(p.after && { after: Math.max(begin, times[j] - randomInt(1, 7) * 3_600_000) }) }])
    }
  }
}
for (const r of tracks.flatMap((t) => t.rooms).filter(fresh)) {
  const name = guests(dateOf(wall(r.at)))
  placed.push(["rooms", { at: wall(r.at), end: Math.min(end, wall(r.end)), text: world(r.text), players: r.players, guests: r.guests.map((g) => ({ name: name(g.name), a: wall(g.a), b: Math.min(end, wall(g.b)) })) }])
}
for (const list of Map.groupBy(tracks.flatMap((t) => t.matches).filter(fresh), (m) => m.mode).values()) {
  const maps = shuffle(list.map((m) => m.map)), agents = shuffle(list.map((m) => m.agent)), results = shuffle(list.map((m) => m.result))
  for (const [i, m] of list.entries()) placed.push(["matches", { at: wall(m.at), end: Math.min(end, wall(m.end)), map: maps[i], mode: m.mode, agent: agents[i], result: results[i], rounds: m.rounds.map((r) => ({ n: r.n, end: wall(r.end) })) }])
}
for (const [i, [key, row]] of placed.sort((a, b) => a[1].at - b[1].at).entries()) monthOf(dateOf(row.at)).tracks[key].push({ id: `${key} ${i + 1}`, ...row })
const visits = {}
for (const f of files.filter((f) => f.startsWith("visits-"))) {
  const real = f.slice(7, -5), host = c.aliases[real] ?? real, title = deck(c.sites[host].map((_, i) => i))
  for (const ms of await load(f.slice(0, -5))) { const at = wall(ms) + randomInt(-600_000, 600_000); if (inside(at)) (visits[host] ??= []).push([Math.floor(at / 1000), title()]) }
}
for (const [host, list] of Object.entries(visits)) for (const [at] of list.sort((a, b) => a[0] - b[0])) {
  const date = dateOf(at * 1000), { sites } = monthOf(date), day = ((sites[date] ??= {}).chrome ??= {})
  day[host] = (day[host] ?? 0) + 1
}

// ---- 单独一天：窗口、按键、心率 ----

const pages = Object.entries(c.sites).flatMap(([host, list]) => list.filter(() => !/^(search|docs)\./.test(host)))
const windowTitle = (() => {
  const agents = new Set(["Claude", "ChatGPT", "Codex", "Antigravity"]), browsers = new Set(["Google Chrome", "Microsoft Edge"])
  const talk = deck(talks.map((t) => t[1])), page = deck(pages), own = new Map(Object.entries(c.titles).map(([app, list]) => [app, deck(list)]))
  const by = once((key) => { const app = key.slice(0, key.indexOf("\n")); return agents.has(app) ? talk() : browsers.has(app) ? page() : own.get(app)?.() ?? "" })
  return (app, title) => (title ? by(`${app}\n${title}`) : "")
})()
const seenOn = deviceOf.list.map(() => new Set()) // 每台设备在哪些天出现过
const states = ["active", "idle", "unknown", "locked", "unobserved"]
const stateOf = (s) => { const i = states.indexOf(s); return i < 0 ? states.push(s) - 1 : i }

await rm(out, { recursive: true, force: true })
await mkdir(new URL("day/", out), { recursive: true })
await mkdir(new URL("month/", out), { recursive: true })
for (const f of files.filter((f) => f.startsWith("windows-")).sort()) {
  const real = f.slice(8, 18), date = moved(real), start = startOf(date)
  const [w, m, pulse] = await Promise.all(["windows", "measures", "pulse"].map((k) => load(`${k}-${real}`)))
  const sec = (ms) => Math.round((wall(ms) - start) / 1000)
  const apps = [], words = [], index = (list, v) => { const i = list.indexOf(v); return i < 0 ? list.push(v) - 1 : i }
  // 挨着的同一扇窗口并成一段。
  const attention = [], open = new Map()
  for (const s of w.attention.sort((a, b) => a.a - b.a)) {
    const name = appOf(nameOfId.get(s.app) ?? ""), row = [deviceOf.get(s.device), index(apps, name), index(words, windowTitle(name, s.title)), sec(s.a), sec(s.b), s.remote ? deviceOf.get(s.remote) : -1]
    const last = open.get(row[0])
    if (last && last[4] === row[3] && [1, 2, 5].every((k) => last[k] === row[k])) { last[4] = row[4]; continue }
    if (row[4] > row[3]) { attention.push(row); open.set(row[0], row) }
  }
  // 并成一台的几台设备，同一种状态重叠的部分只留一份。
  const presence = []
  for (const p of w.presence.map((p) => [deviceOf.get(p.device), stateOf(p.state), sec(p.a), sec(p.b)]).sort((a, b) => a[2] - b[2])) {
    const same = presence.findLast((q) => q[0] === p[0] && q[1] === p[1])
    if (same && same[3] >= p[2]) same[3] = Math.max(same[3], p[3]); else presence.push(p)
  }
  for (const row of attention) seenOn[row[0]].add(date.slice(0, 7))

  const [controls, presses] = date >= pressedFrom ? scramble(m, w, start) : [[], []]
  const calls = {}, about = {}
  for (const [id, list] of Object.entries(m.calls)) { const s = aboutOf(id, date).id; calls[s] = [...(calls[s] ?? []), ...list] }
  for (const id of Object.keys(m.about)) { const s = aboutOf(id, date); about[s.id] = { title: s.title, folder: s.folder } }
  let at = start
  const day = {
    apps, words, attention, presence, calls, about,
    controls,
    presses: presses.map(([ms, ...rest]) => { const d = Math.round((ms - at) / 10); at += d * 10; return [d, ...rest] }),
    heart: pulse.heart.map((v, i) => (v && inside(start + (i - 54) * 300_000) ? Math.round(v) : null)), steps: pulse.steps, night: clipped(pulse.night),
  }
  if (!day.heart.some(Boolean)) day.heart = []
  if (!day.steps.some(Boolean)) day.steps = []
  await writeFile(new URL(`day/${date}.json`, out), JSON.stringify(day))
}

function scramble({ controls, presses }, { attention, presence }, start) {
  const fronts = Map.groupBy(attention, (f) => f.device), locked = Map.groupBy(presence.filter((p) => p.state === "locked"), (p) => p.device), reached = new Map()
  const pools = new Map(), clicks = new Map(), rows = []
  for (const [ms, control, held, x, y] of presses) {
    const { device, button } = controls[control], list = fronts.get(device) ?? []
    let i = reached.get(device) ?? 0
    while (i < list.length && list[i].b <= ms) i++
    reached.set(device, i)
    // 每十秒按了几下不变，这十秒里的节奏重排。
    const at = wall(ms), row = { at: start + Math.floor((at - start) / 10_000) * 10_000 + randomInt(10_000), control, held: held ? Math.round(held / 10) : 0, x, y }
    if (button != null) { rows.push(row); (clicks.get(device) ?? clicks.set(device, []).get(device)).push(row); continue }
    if (locked.get(device)?.some((p) => ms >= p.a && ms < p.b)) continue // 锁着屏按的多半是密码
    const pool = `${device}\n${list[i]?.a <= ms ? list[i].app : ""}`
    ;(pools.get(pool) ?? pools.set(pool, []).get(pool)).push(row)
  }
  // 按得少的应用不单独打乱，否则剩下的就是那几个键。混在一起还是太少的，整个不要。
  const mixed = new Map()
  for (const [name, pool] of pools) { const key = pool.length < 1500 ? name.split("\n")[0] : name; mixed.set(key, (mixed.get(key) ?? []).concat(pool)) }
  for (const pool of mixed.values()) if (pool.length >= 1000) {
    const keys = shuffle(pool.map((r) => [r.control, r.held]))
    pool.forEach((r, i) => { [r.control, r.held] = keys[i]; rows.push(r) })
  }
  const near = (v) => Math.max(0, Math.round(v / 8) * 8 + randomInt(-4, 5))
  for (const list of clicks.values()) {
    const all = shuffle(list.map((r) => [r.control, r.held, r.x, r.y]))
    list.forEach((r, i) => ([r.control, r.held, r.x, r.y] = all[i]))
  }
  // 键的编号本来按当天第一次按下排，也要打乱。
  const order = shuffle([...new Set(rows.map((r) => r.control))]), index = new Map(order.map((k, i) => [k, i]))
  return [
    order.map((k) => ({ ...controls[k], device: deviceOf.get(controls[k].device) })),
    rows.sort((a, b) => a.at - b.at).map((r) => (r.x != null ? [r.at, index.get(r.control), r.held, near(r.x), near(r.y)] : [r.at, index.get(r.control), r.held])),
  ]
}

// ---- 写出 ----

for (const [m, data] of months) if (data.days.length) await writeFile(new URL(`month/${m}.json`, out), JSON.stringify(data))
await writeFile(new URL("visits.json", out), JSON.stringify({ titles: c.sites, visits }))
await writeFile(new URL("replies.json", out), JSON.stringify(Object.fromEntries([...talks.flatMap((t) => t[2]), ...follow])))
const span = (i) => { const l = [...seenOn[i]].sort(); return { first: l[0], last: l.at(-1) } }
await writeFile(new URL("index.json", out), JSON.stringify({ first: dates[0], last: dates.at(-1), names, states, devices: deviceOf.list.map((d, i) => ({ ...d, ...span(i) })) }))
console.log(dates[0], dates.at(-1), "会话", told, "话", said.length)
console.log("名单外的应用（只在本机打印）", [...unlisted].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k} ${(v / 3_600_000).toFixed(1)}h`).join("、"))
