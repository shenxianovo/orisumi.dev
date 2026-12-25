// The hour of the light. Whoever comes first sees it by day; every page keeps to what is chosen by hand.
export const light = { hour: 14 }
export const isNight = (hour: number) => hour < 6 || hour >= 18
