// Where the scene goes for each part of the home page, and where it keeps clear of the words. It begins by day and ends at night.
import { homeDay, startOfDay } from "../data"
import { light } from "../light"
import type { Pad } from "../world/stage"
import type { View, World } from "../world/world"

type Stop = { view: View; beside: (w: number, h: number) => Pad; above: (w: number, h: number) => Pad; enter: (world: World) => (() => void) | void }

// The words end at `words` of the width, the picture may begin before that and thins out there.
const beside = (words: number, from: number, more: Partial<Pad> = {}) => (w: number, h: number): Pad => ({
  left: w * from, top: 60, bottom: 70, right: 30, ...more,
  rooms: [{ at: [-300, -200, w * (words - 0.06), h + 200], soft: w * 0.16 }, { at: [0, h - 10, w, h + 150], soft: 110 }],
})
// In a narrow window they stand above the picture.
const above = (words = 0.46) => (w: number, h: number): Pad => ({ left: 12, right: 12, top: h * words, bottom: 70, rooms: [{ at: [0, -200, w, h * (words - 0.1)], soft: 90 }] })

const whole = (world: World, hour: number) => { world.sit(false); world.whole(); world.reset(); world.hour = hour; world.wake() }
const night = 22

export const stops: Stop[] = [
  { view: "day", beside: beside(0.38, 0.27, { top: 150, right: -70 }), above: above(0.5), enter: (world) => whole(world, light.hour) },
  {
    view: "day", beside: beside(0.36, 0.33), above: above(),
    enter(world) {
      whole(world, light.hour)
      if (world.calm) return
      // Over and over, with a while in between to see all of it.
      let still = 0
      const timer = setInterval(() => { if (world.playing) still = 0; else if (++still > 4) world.play() }, 1000)
      world.play()
      return () => clearInterval(timer)
    },
  },
  { view: "year", beside: beside(0.36, 0.33), above: above(), enter: (world) => whole(world, light.hour) },
  {
    view: "day", beside: beside(0.3, 0.3), above: above(),
    enter(world) {
      world.hour = night
      world.seek(world.binAt(startOfDay(homeDay) + 17 * 3_600_000 + 100_000)) // 23:01, as the words say
      world.sit(true)
      world.glance(innerWidth > innerHeight ? 13 : 0) // which leaves room for them
      if (!world.calm) world.live(true)
      return () => world.glance(0)
    },
  },
  { view: "day", beside: beside(0.43, 0.36, { top: 130, right: -40 }), above: above(0.66), enter: (world) => whole(world, night) },
]
