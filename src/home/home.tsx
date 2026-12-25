import { Link } from "@tanstack/react-router"
import { useEffect, useRef, type ReactNode } from "react"
import { code, docs, homeDay, readme } from "../data"
import type { Place } from "../place"

const Mark = () => <svg viewBox="0 0 16 16" className="size-6" aria-hidden><rect width="16" height="16" className="fill-you" /><path d="M2 3h12v3h-2v8h-2V6H6v8H4V6H2z" fill="#17191c" /></svg>
const Out = ({ to, children, className = "mark px-2.5 py-1.5 font-semibold" }: { to: string; children: ReactNode; className?: string }) => <a href={to} className={className}>{children}</a>
const strong = "mark inline-block bg-you px-5 py-2.5 text-base font-semibold text-[#17191c]"
const Enter = ({ to, children, className = strong }: { to: Place; children: ReactNode; className?: string }) => <Link to="/" search={to} className={className}>{children}</Link>
const Line = ({ of, children }: { of: string; children: ReactNode }) => <p className="grid grid-cols-[4rem_minmax(0,1fr)] gap-2 small:grid-cols-[2.75rem_minmax(0,1fr)]"><b className="font-semibold text-muted">{of}</b><span className="min-w-0 break-words">{children}</span></p>

const day: Place = { view: "day", day: homeDay }
const big = "text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.18]"
const text = "max-w-(--wide,23em) text-pretty text-[17px] leading-8 small:text-[15px] small:leading-7"

const parts: { name: string; place: Place; words: ReactNode }[] = [
  {
    name: "Orisumi", place: day, words: <>
      <h1 className="text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[1.14]">智能了解全世界，<br />唯独不了解你。</h1>
      <p className={text}>Orisumi 在你电脑上自动记下用过的应用、键鼠操作、跟 AI 的对话和作息，给 AI 读，也给自己回看。</p>
      <p className="flex flex-wrap gap-3"><Enter to={day}>打开示例</Enter><Out to={readme} className="mark resting inline-block px-5 py-2.5 text-base font-semibold">拿源码改</Out></p>
      <p className="text-[13px] leading-6 text-muted">示例数据：作息和用量来自真实的日子，<br className="small:hidden" />日期换过，文字和名字都是虚构的。</p>
    </>,
  },
  {
    name: "一天", place: day, words: <>
      <h2 className={big}>一天，<br />从早放到晚</h2>
      <p className={text}>一块是五分钟，颜色是当时用的应用。前面几条轨道上，是跟 AI 说过的话、看过的视频和打过的对局。</p>
    </>,
  },
  {
    name: "一年", place: { view: "year" }, words: <>
      <h2 className={big}>一年，<br />是一片地形</h2>
      <p className={text}>横着是一天的钟点，纵着是日子，越高用得越多。哪阵子熬夜，哪天才歇下来，都在上面。</p>
    </>,
  },
  {
    name: "控制室", place: day, words: <>
      <h2 className={big}>23:01，<br />你在干什么</h2>
      <p className={`${text} [--wide:18em] small:[--wide:23em]`}>每台电脑开着哪个窗口、按了哪个键、心率多少，都能按原速重放。</p>
    </>,
  },
  {
    name: "给 AI 读", place: day, words: <>
      <h2 className={big}>你能看的，<br />AI 也能读</h2>
      <p className={text}>记录都在本地 SQLite 里，Agent 用命令行就能查。</p>
      <div className="max-w-[35rem] space-y-2 border-t-2 border-ink pt-4 text-[15px] leading-7 small:text-[13px] small:leading-6">
        <Line of="你">12 月 6 日我都干了什么？</Line>
        <Line of="Agent"><code className="block font-mono text-[13px] text-muted small:text-[11px] small:tracking-tight">orisumi day --date 2026-12-06</code><code className="block font-mono text-[13px] text-muted small:text-[11px] small:tracking-tight">orisumi said --from 2026-12-06 --to 2026-12-06</code><span className="mt-2 block">用了 12 小时 23 分钟设备，跟 AI 说了 228 句话，聊得最多的是整理照片。打了 13 局 VALORANT，前一晚睡了 7 小时 8 分钟。</span></Line>
      </div>
      <p className={`${text} [--wide:30em]`}>采集器是按我的设备和习惯写的，让你的 Agent 照着改。</p>
      <p className="flex flex-wrap gap-3"><Out to={readme} className={strong}>拿源码改</Out><Out to={docs} className="mark resting inline-block px-5 py-2.5 text-base font-semibold">文档</Out></p>
    </>,
  },
]

export function Home({ stop, pictures, onStop }: { stop: number; pictures: boolean; onStop: (stop: number) => void }) {
  const root = useRef<HTMLElement>(null)
  useEffect(() => {
    const sections = [...root.current!.querySelectorAll("section")]
    const watch = new IntersectionObserver((seen) => { for (const s of seen) if (s.isIntersecting) onStop(sections.indexOf(s.target as HTMLElement)) }, { threshold: 0.6 })
    for (const s of sections) watch.observe(s)
    return () => watch.disconnect()
  }, [onStop])
  const go = (i: number) => root.current!.querySelectorAll("section")[i].scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })
  const dusk = pictures && stop > 2 ? "dusk" : "" // as the pictures are from there on
  return (
    <main ref={root} className="home relative z-10">
      <header className={`fixed inset-x-0 top-0 z-20 flex items-center gap-1 px-8 pt-6 text-sm text-ink small:gap-0 small:px-4 small:pt-3 ${dusk}`}>
        <button type="button" onClick={() => go(0)} className="mr-auto flex cursor-pointer items-center gap-2.5 text-base"><Mark /><b className="wide">Orisumi</b></button>
        {stop > 0 && <Enter to={parts[stop].place} className="mark mr-1 bg-you px-3 py-1.5 font-semibold text-[#17191c]">打开示例</Enter>}
        <Out to={docs}>文档</Out>
        <Out to={code}>GitHub</Out>
      </header>
      {parts.map(({ name, words }, i) => (
        <section key={name} data-on={stop === i || undefined} aria-label={name} className={`relative flex h-dvh snap-start snap-always flex-col justify-center overflow-hidden px-[max(2rem,5vw)] small:justify-start small:px-5 small:pt-20 ${pictures && i > 2 ? "dusk bg-ground text-ink" : ""}`}>
          {pictures && <img src={`${import.meta.env.BASE_URL}stills/${i}.webp`} alt="" loading={i ? "lazy" : "eager"} className="absolute inset-0 size-full object-cover object-bottom" />}
          {i === 3 && <div className="absolute inset-0 bg-linear-to-t from-ground/80 to-transparent to-14%" />}
          {i === 3 && <div className="absolute inset-0 bg-linear-to-r from-ground from-5% via-ground/70 via-28% to-transparent to-45% small:bg-linear-to-b small:from-10%" />}
          {i === 0 && <p aria-hidden className="words absolute right-8 bottom-7 text-[13px] text-muted small:right-5 small:bottom-14">往下滚 ↓</p>}
          <div className="words relative space-y-6 small:space-y-4">{words}</div>
        </section>
      ))}
      <nav aria-label="这一页的几段" className={`fixed inset-x-8 bottom-5 z-20 flex items-end gap-3 text-[13px] text-ink small:inset-x-4 small:bottom-3 small:gap-1.5 ${dusk}`}>
        {parts.map(({ name }, i) => (
          <button key={name} type="button" aria-current={stop === i || undefined} onClick={() => go(i)} className={`w-28 cursor-pointer border-t-3 pt-1.5 text-left small:w-auto small:grow small:text-xs ${stop === i ? "border-you font-semibold" : "border-line text-muted hover:border-ink hover:text-ink"}`}>{name}</button>
        ))}
      </nav>
    </main>
  )
}
