// The one page there is. Its home part is words, and behind them the scene; without them it is the scene alone.
import { useSearch } from "@tanstack/react-router"
import { lazy, Suspense, useState } from "react"
import { Home } from "./home"

const App = lazy(() => import("../App").then(({ App }) => ({ default: App }))) // with all that draws in three dimensions

export function Page() {
  const { view } = useSearch({ from: "/" })
  const [stop, setStop] = useState(0)
  // A phone gets pictures of the scene, and the scene itself once it is asked for. So does whoever cannot have it.
  const [pictures, setPictures] = useState(() => matchMedia("(max-width: 820px)").matches)
  return (
    <>
      {(view || !pictures) && <Suspense fallback={view && <p className="absolute top-3 left-8 text-xs text-muted">读取中…</p>}><App stop={view ? undefined : stop} onFail={() => setPictures(true)} /></Suspense>}
      {!view && <Home stop={stop} pictures={pictures} onStop={setStop} />}
    </>
  )
}
