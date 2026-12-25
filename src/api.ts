// Everything is read from files that were written once.
import { addDays, dayOf, startOfDay } from "./data"

type Night = { start: number; end: number; stage: string }[]
type Timed = { id: string; at: number; end?: number; after?: number }
type Message = [id: number, at: number, talk: string, title: string, folder: string, text: string]
type Month = {
  days: ({ date: string; longest: Record<string, { at: number; ms: number }>; held: number[]; unsure: number[]; others: [string, number][][] } & Record<string, unknown>)[]
  messages: Message[]
  nights: { date: string; asleepMs: number; stages: Night }[]
  sites: Record<string, unknown>
  tracks: { x: Timed[]; bilibili: Timed[]; browser: Timed[]; liked: Timed[]; rooms: (Timed & { guests: { name: string; a: number; b: number }[] })[]; matches: (Timed & { rounds: { n: number; end: number }[] })[] }
}
type Single = {
  apps: string[]; words: string[]
  attention: [device: number, app: number, title: number, a: number, b: number, remote: number][]
  presence: [device: number, state: number, a: number, b: number][]
  calls: Record<string, [number, number][]>; about: Record<string, { title: string; folder: string }>
  controls: { device: number }[]; presses: number[][]
  heart: (number | null)[]; steps: number[]; night: Night
}
type Index = { first: string; last: string; names: Record<string, string>; states: string[]; devices: { key: string; name: string | null; phone: boolean; first: string; last: string }[] }

const files = new Map<string, Promise<unknown>>()
function file<T>(name: string): Promise<T> {
  if (!files.has(name)) {
    const read = fetch(`${import.meta.env.BASE_URL}data/${name}.json`).then((res) => {
      if (!res.ok) throw new Error(`${res.status}`)
      return res.json()
    })
    read.catch(() => files.delete(name))
    files.set(name, read)
  }
  return files.get(name) as Promise<T>
}
const index = () => file<Index>("index")
// Nothing was recorded before the first day, and nothing after the last.
const dayFile = async (date: string) => { const { first, last } = await index(); return date >= first && date <= last ? file<Single>(`day/${date}`) : undefined }

async function monthsOf(from: string, to: string) {
  const { first, last } = await index()
  const out: Promise<Month>[] = []
  for (let m = from.slice(0, 7); m <= to.slice(0, 7); m = addDays(`${m}-01`, 32).slice(0, 7)) if (m >= first.slice(0, 7) && m <= last.slice(0, 7)) out.push(file<Month>(`month/${m}`))
  return Promise.all(out)
}
const empty = (date: string) => ({ date, share: Array(288).fill(0), activeMs: 0, estimatedMs: 0, apps: {}, unsureApps: {}, longest: {}, used: Array(288).fill(null), fronts: Array(288).fill(null), held: Array(288).fill(false), unsure: Array(288).fill(false), others: Array(288).fill([]) })

const messageOf = ([id, at, talk, title, folder, text]: Message) => ({ id: `m${id}`, at, key: talk.split(" ")[0], talk, title, folder, text, mine: true })

async function windows(date: string) {
  const [day, { devices, states }] = await Promise.all([dayFile(date), index()])
  const start = startOfDay(date), at = (s: number) => start + s * 1000
  return {
    presence: (day?.presence ?? []).map(([d, s, a, b]) => ({ device: devices[d].key, phone: devices[d].phone, a: at(a), b: at(b), state: states[s] })),
    attention: (day?.attention ?? []).map(([d, app, title, a, b, remote]) => ({
      device: devices[d].key, name: devices[d].name ?? "手机", phone: devices[d].phone, a: at(a), b: at(b), app: day!.apps[app].toLowerCase(), title: day!.words[title], ...(remote >= 0 && { remote: devices[remote].key }),
    })),
  }
}

type Params = Record<string, string>
const reads: Record<string, (p: Params) => Promise<unknown>> = {
  async inventory() { const { first, devices } = await index(); return { first: first.slice(0, 4), devices } },
  async activity({ from, to, detail }) {
    const [months, { names }] = await Promise.all([monthsOf(from, to), index()])
    const had = new Map(months.flatMap((m) => m.days).map((d) => [d.date, d]))
    const days = []
    for (let date = from; date <= to; date = addDays(date, 1)) {
      const d = had.get(date)
      days.push(d ? {
        ...d, held: d.held.map(Boolean), unsure: d.unsure.map(Boolean), others: d.others.map((o) => o.map(([app, phone]) => ({ app, phone: !!phone }))),
      } : empty(date))
    }
    return { days, names, ...(detail && { activity: await windows(from) }) }
  },
  windows: ({ from }) => windows(from),
  // The one after the last day began on it.
  async nights({ from, to }) { const next = addDays(to, 1); return (await monthsOf(from, next)).flatMap((m) => m.nights).filter((n) => n.date >= from && n.date <= next) },
  async pulse({ from }) {
    const day = await dayFile(from)
    return { heart: day?.heart.length ? day.heart : Array(396).fill(null), steps: day?.steps.length ? day.steps : Array(1440).fill(0), night: day?.night ?? [] }
  },
  async measures({ from }) {
    const [day, { devices }] = await Promise.all([dayFile(from), index()])
    let at = startOfDay(from)
    return {
      controls: (day?.controls ?? []).map((c) => ({ ...c, device: devices[c.device].key })),
      presses: (day?.presses ?? []).map(([wait, control, held, x, y]) => [(at += wait * 10), control, held * 10, x, y]),
      calls: day?.calls ?? {}, about: day?.about ?? {},
    }
  },
  async messages({ from, to }) {
    const [a, b] = [startOfDay(from), startOfDay(addDays(to, 1))]
    return (await monthsOf(from, to)).flatMap((m) => m.messages).map(messageOf).filter((m) => m.at >= a && m.at < b)
  },
  async tracks({ from, to }) {
    // What went on past six is kept with the day it began on.
    const months = await monthsOf(addDays(from, -1), to), [a, b] = [startOfDay(from), startOfDay(addDays(to, 1))]
    const on = <T extends Timed>(of: (t: Month["tracks"]) => T[]) => months.flatMap((m) => of(m.tracks))
      .filter((r) => (r.end ?? r.at) >= a && r.at < b)
    return {
      x: on((t) => t.x), bilibili: on((t) => t.bilibili), browser: on((t) => t.browser), liked: on((t) => t.liked),
      rooms: on((t) => t.rooms), matches: on((t) => t.matches),
    }
  },
  async sites({ from, to }) { return Object.fromEntries((await monthsOf(from, to)).flatMap((m) => Object.entries(m.sites)).filter(([date]) => date >= from && date <= to)) },
  async visits({ from, to, host }) {
    const { titles, visits } = (await file<{ titles: Record<string, string[]>; visits: Record<string, [number, number][]> }>("visits"))
    const [a, b] = [startOfDay(from), startOfDay(addDays(to, 1))]
    return (visits[host] ?? []).map(([s, title], i) => ({ id: `visit ${host} ${i}`, at: s * 1000, key: "visit", label: host, text: titles[host][title], note: "", url: null })).filter((v) => v.at >= a && v.at < b)
  },
  // Every sentence got its answer. No conversation reaches further than the months beside it.
  async conversation({ ref, at }) {
    const day = dayOf(Number(at)), replies = (await file<Record<string, string>>("replies"))
    const all = (await monthsOf(addDays(`${day.slice(0, 7)}-01`, -1), addDays(`${day.slice(0, 7)}-28`, 5))).flatMap((m) => m.messages).map(messageOf)
    const talk = all.find((m) => m.id === ref)?.talk
    const mine = all.filter((m) => m.talk === talk)
    return mine.flatMap((m, i) => [m, { ...m, id: `${m.id} r`, mine: false, text: replies[m.text], at: Math.min(m.at + 40_000 + ((i * 37) % 90) * 1000, ((mine[i + 1]?.at ?? Infinity) + m.at) / 2) }])
  },
}

export async function get<T>(name: string, params: Params, signal?: AbortSignal, _body?: unknown): Promise<T> {
  const data = await reads[name](params)
  signal?.throwIfAborted()
  return data as T
}
