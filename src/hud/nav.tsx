// The way from one view to another, and home.
import type { ReactNode } from "react"
import type { View } from "../world/world"

export const views: [View, string][] = [["day", "一天"], ["month", "一个月"], ["year", "一年"], ["apps", "应用"]]

export function Nav({ on, home, install, tight, children, onView }: { on: View; home: (className: string) => ReactNode; install: (className: string) => ReactNode; tight?: boolean; children: ReactNode; onView: (view: View) => void }) {
  const look = (chosen: boolean) => `mark border-y-3 border-t-transparent px-2.5 py-1 small:px-1.5 ${chosen ? "border-b-you font-semibold" : "border-b-transparent text-muted"}`
  return (
    <nav className="absolute top-7 right-5.5 z-20 flex items-center gap-1 text-sm small:top-2 small:right-auto small:left-2 small:gap-0.5 max-[359px]:text-xs max-[359px]:[&>.mark]:px-1">
      {children}
      {views.map(([v, name]) => <button key={v} type="button" aria-pressed={on === v} onClick={() => onView(v)} className={look(on === v)}>{name}</button>)}
      {home(`${look(false)} ml-3 small:ml-1 ${tight ? "narrow:hidden" : ""}`)}
      {install("mark ml-1 bg-you px-2.5 py-1 font-semibold text-[#17191c] narrow:hidden")}
    </nav>
  )
}
